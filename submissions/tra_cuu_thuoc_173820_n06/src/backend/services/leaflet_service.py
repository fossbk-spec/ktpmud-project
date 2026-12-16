"""Tầng tham khảo: đối chiếu ghi chú tương tác trong tờ hướng dẫn sử dụng (bảng ingredient_interaction_notes).

Khi tờ hướng dẫn của hoạt chất A nhắc ĐÍCH DANH hoạt chất B (hoặc ngược lại), trả về đoạn trích nguyên văn kèm mức
ngữ cảnh suy từ tiêu đề đứng trước đoạn đó ("Không nên phối hợp" / "Thận trọng"...). Đây KHÔNG phải kết luận lâm sàng và
không thay cho QĐ 5948; chưa xử lý được các tên nhóm thuốc ("thuốc kháng viêm không steroid", "thuốc lợi tiểu").
"""
from __future__ import annotations

import re
from typing import Any

from sqlalchemy import text

try:
    from .ingredient_names import skeleton
except ImportError:  # chạy trực tiếp ngoài package
    from ingredient_names import skeleton

SOURCE_LABEL = "Tờ hướng dẫn sử dụng (dữ liệu crawl, chưa được thẩm định)"
GENERIC_TOKENS = {
    "acid", "vitamin", "natri", "sodium", "kali", "potassium", "calci", "calcium", "clorid", "chloride",
    "sulfat", "sulfate", "hydroxid", "oxid", "oxide", "dung", "dich", "nuoc", "and", "with",
}
# Chỉ coi là tiêu đề mức độ khi cụm từ kết thúc bằng dấu ":" ("Không nên phối hợp:", "Thận trọng khi phối hợp:");
# nhắc rải rác trong câu ("cần theo dõi nồng độ lithium") không phải tiêu đề.
_AVOID = re.compile(
    r"(?:không nên phối hợp|chống chỉ định|tránh (?:dùng|phối hợp)|không được (?:dùng|phối hợp)|không dùng chung|không phối hợp)[^:.\n]{0,40}:",
    re.I,
)
_CAUTION = re.compile(r"(?:thận trọng|cần lưu ý|lưu ý|cân nhắc)[^:.\n]{0,40}:", re.I)
_WORD = re.compile(r"[^\W\d_]+")


def distinctive_tokens(name: str) -> list[str]:
    tokens = [t for t in skeleton(name).split() if len(t) >= 5 and t not in GENERIC_TOKENS]
    return tokens


def has_notes_table(db) -> bool:
    row = db.execute(
        text("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'ingredient_interaction_notes'")
    ).fetchone()
    return row is not None


def fetch_notes(db, keys: list[str]) -> dict[str, list[tuple[str, str]]]:
    if not keys or not has_notes_table(db):
        return {}
    marks = ", ".join(f":k{i}" for i in range(len(keys)))
    rows = db.execute(
        text(f"SELECT ingredient_key, ingredient_name, note FROM ingredient_interaction_notes WHERE ingredient_key IN ({marks})"),
        {f"k{i}": key for i, key in enumerate(keys)},
    ).fetchall()
    notes: dict[str, list[tuple[str, str]]] = {}
    for key, name, note in rows:
        notes.setdefault(key, []).append((name, note))
    return notes


def _context_level(note: str, position: int) -> str:
    window = note[max(0, position - 1500):position]
    avoid = [m.start() for m in _AVOID.finditer(window)]
    caution = [m.start() for m in _CAUTION.finditer(window)]
    last_avoid = avoid[-1] if avoid else -1
    last_caution = caution[-1] if caution else -1
    if last_avoid < 0 and last_caution < 0:
        return "unrated"
    return "avoid" if last_avoid > last_caution else "caution"


def find_mentions(notes: list[tuple[str, str]], other_name: str, max_hits: int = 1) -> list[dict[str, Any]]:
    tokens = distinctive_tokens(other_name)
    if not tokens:
        return []
    hits: list[dict[str, Any]] = []
    for ingredient_name, note in notes:
        words = [(m.start(), m.end(), skeleton(m.group(0))) for m in _WORD.finditer(note)]
        present = {w[2] for w in words}
        if not all(t in present for t in tokens):
            continue
        index = next(i for i, w in enumerate(words) if w[2] == tokens[0])
        position = words[index][0]
        start = words[max(0, index - 14)][0]
        end = words[min(len(words) - 1, index + 26)][1]
        excerpt = ("… " if start > 0 else "") + note[start:end].strip() + (" …" if end < len(note) else "")
        hits.append({"excerpt": excerpt, "level": _context_level(note, position)})
        if len(hits) >= max_hits:
            break
    return hits


def find_leaflet_pairs(db, pairs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Cho các cặp CHƯA có trong QĐ 5948: tìm cặp mà tờ hướng dẫn của một bên nhắc đích danh bên kia."""
    names = {p["ingredient_a"] for p in pairs} | {p["ingredient_b"] for p in pairs}
    keys = sorted({skeleton(n) for n in names})
    notes_by_key = fetch_notes(db, keys)
    if not notes_by_key:
        return []

    found: list[dict[str, Any]] = []
    for pair in pairs:
        a, b = pair["ingredient_a"], pair["ingredient_b"]
        mentions = []
        for holder, other in ((a, b), (b, a)):
            for hit in find_mentions(notes_by_key.get(skeleton(holder), []), other):
                mentions.append({"in_leaflet_of": holder, "mentions": other, **hit})
        if not mentions:
            continue
        order = {"avoid": 0, "caution": 1, "unrated": 2}
        level = min((m["level"] for m in mentions), key=lambda lv: order[lv])
        pair["leaflet_mention"] = True
        found.append({
            "ingredient_a": a,
            "ingredient_b": b,
            "status": "leaflet_mention",
            "level": level,
            "mentions": mentions,
            "source": SOURCE_LABEL,
            "ingredient_confidence": pair.get("ingredient_confidence"),
            "needs_confirmation": bool(pair.get("needs_confirmation")),
            "message": (
                "Tờ hướng dẫn sử dụng nhắc đến phối hợp này. Đây là thông tin tham khảo chưa phân loại mức độ; "
                "hãy hỏi bác sĩ hoặc dược sĩ trước khi dùng chung."
            ),
        })
    return found
