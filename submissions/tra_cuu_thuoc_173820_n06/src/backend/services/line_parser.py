"""Đọc đơn thuốc KHÔNG theo bố cục bảng bằng luật + từ điển (không dùng AI).

Chạy sau `table_parser`. Nhận diện dòng thuốc nhờ: số thứ tự ("1.", "2)", "Rp/"), hàm lượng (500mg, 325 +37.5),
hoặc tên khớp từ điển thuốc/hoạt chất trong CSDL (kể cả sai chính tả nhẹ do OCR). Mỗi thuốc là một "khối" gồm dòng tên
và các dòng sau nó (số lượng, cách dùng, ghi chú) cho tới thuốc kế tiếp hoặc phần cuối đơn.

Ví dụ nhận được:
    1. Metformin 500mg                 SL: 60 viên
       Ngày uống 2 lần, mỗi lần 1 viên
    Meloxicam 7.5mg x 30 viên
    Sáng 1 viên, chiều 1 viên
    Rp/ 1) Paracetamol 500mg  20 viên
        Uống 2 viên/lần, ngày 3 lần
Mọi giá trị lấy nguyên văn từ chữ trên đơn; không thêm đơn vị, không suy ra dạng bào chế.
"""
from __future__ import annotations

import re
import unicodedata
from typing import Any

try:
    from .medicine_postprocess import canonicalize_usage_text, fold, format_schedule, parse_schedule
    from .table_parser import (
        _COUNT_UNITS,
        _STRENGTH,
        _HAS_UNIT,
        _is_footer,
        _parse_quantity,
        _split_quantity_cells,
        _usage_kind,
        find_strength,
        parse_name_text,
    )
except ImportError:  # chạy trực tiếp ngoài package
    from medicine_postprocess import canonicalize_usage_text, fold, format_schedule, parse_schedule
    from table_parser import (
        _COUNT_UNITS,
        _STRENGTH,
        _HAS_UNIT,
        _is_footer,
        _parse_quantity,
        _split_quantity_cells,
        _usage_kind,
        find_strength,
        parse_name_text,
    )

_NUMBERING = re.compile(r"^\s*(?:rp\s*[/.:]?\s*)?(\d{1,2})\s*[.)\-:/]\s*(?=\S)", re.I)
_BULLET = re.compile(r"^\s*[-•*+]\s+(?=[^\W\d_])")
_QTY_LABELED = re.compile(
    r"(?:\b(?:sl|s\.l|số lượng|so luong|slg)\b\s*[:=.]?\s*|[x×]\s*)(\d{1,4})\s*([^\W\d_]{1,5})?", re.I
)
_QTY_TAIL = re.compile(
    r"(\d{1,4})\s*(viên|vien|gói|goi|ống|ong|chai|lọ|lo|tuýp|tuyp|hộp|hop|vỉ|vi|ml|g)\s*[.;]?\s*$", re.I
)
_NON_DRUG_PREFIX = (
    "ho va ten", "ho ten", "tuoi", "gioi tinh", "dia chi", "chan doan", "ma so", "so dien thoai", "benh vien",
    "phong kham", "bac si", "ngay", "khoa", "doi tuong", "sinh hieu", "mach", "huyet ap", "nhiet do", "can nang",
    "so the", "bhyt", "ma benh", "icd", "loi dan", "tai kham", "ghi chu", "toa thuoc", "don thuoc", "ky ten",
)
# Ký tự lạ do OCR (ő, ǎ, ȯ...): chữ tiếng Việt chỉ dùng các dấu thanh/mũ/móc/râu chuẩn.
_VN_MARKS = {"\u0300", "\u0301", "\u0303", "\u0309", "\u0323", "\u0302", "\u0306", "\u031b"}


def text_quality(text: str) -> dict[str, Any]:
    """Đánh giá nhanh độ "sạch" của văn bản OCR: tỷ lệ ký tự lạ và tỷ lệ dòng nhiều chữ cái."""
    letters = odd = 0
    lines = [ln for ln in (text or "").splitlines() if ln.strip()]
    for ch in text or "":
        if not ch.isalpha():
            continue
        letters += 1
        decomposed = unicodedata.normalize("NFD", ch)
        if any(unicodedata.combining(m) and m not in _VN_MARKS for m in decomposed[1:]):
            odd += 1
    ratio = odd / letters if letters else 1.0
    level = "good" if ratio < 0.015 else "fair" if ratio < 0.05 else "poor"
    if letters < 30 or len(lines) < 3:
        level = "poor"
    return {"level": level, "garbled_ratio": round(ratio, 4), "letters": letters, "lines": len(lines)}


def _vocab_hit(name: str, index: Any) -> str:
    """'exact' | 'near' | '' : tên có trong từ điển thuốc/hoạt chất của CSDL không."""
    key = fold(name)
    if index is None or len(key) < 4:
        return ""
    try:
        lookup = index.lookup(name)
    except Exception:  # noqa: BLE001
        return ""
    if getattr(lookup, "exact_key", None):
        return "exact"
    return "near" if getattr(lookup, "suggestions", None) else ""


def _letters(text: str) -> int:
    return len(re.findall(r"[^\W\d_]", text or ""))


# Dòng tiêu đề phòng khám/hành chính: giờ làm việc, số điện thoại, mã số dài. Không bao giờ là dòng thuốc.
_ADMIN_LINE = re.compile(r"\b\d{1,2}\s*[:h]\s*\d{2}\b|\b(?:dt|đt|sdt|tel|hotline)\s*[:.]|\d{8,}", re.I)


def _looks_administrative(text: str) -> bool:
    return bool(_ADMIN_LINE.search(text or "")) or "gio lam viec" in fold(text)


def _header_candidate(line: str, index: Any) -> dict[str, Any] | None:
    """Nếu `line` là dòng tên thuốc: trả về {rest, numbered, hit, has_strength}; không thì None."""
    cells = [c.strip() for c in line.split("\t") if c.strip()]
    if not cells:
        return None
    first = cells[0]
    key = fold(canonicalize_usage_text(first))
    if key.startswith(_NON_DRUG_PREFIX) or _is_footer(fold(line)):
        return None
    if _usage_kind(cells) in ("sentence", "schedule", "note"):
        return None
    numbered = _NUMBERING.match(first)
    if not numbered and _looks_administrative(first):
        return None

    numbered = _NUMBERING.match(first)
    rest = first[numbered.end():] if numbered else first
    rest = _BULLET.sub("", rest).strip()
    if _letters(rest) < 3:
        return None

    _s, raw_strength, pos = find_strength(rest)
    name_part = rest[:pos] if pos is not None else rest
    name_part = re.split(r"[,;:]", name_part)[0].strip(" -.")
    hit = _vocab_hit(re.split(r"[(\s]", name_part.strip())[0], index) if name_part else ""
    if not hit and len(name_part.split()) > 1:
        hit = _vocab_hit(name_part, index)

    has_strength = raw_strength is not None
    if numbered and (has_strength or hit or _letters(name_part) >= 4):
        return {"rest": rest, "cells": cells, "numbered": True, "hit": hit, "has_strength": has_strength}
    if has_strength and _letters(name_part) >= 3:
        return {"rest": rest, "cells": cells, "numbered": False, "hit": hit, "has_strength": True}
    # Dòng không đánh số, không hàm lượng: chỉ tin từ điển khi CẢ cụm tên (ngắn gọn) khớp, không chỉ từ đầu tiên.
    # Nếu không, tên phòng khám/dòng chữ dài bắt đầu bằng một từ có trong CSDL ("Hoàn My co ...") thành thuốc.
    if hit == "exact" and len(fold(name_part)) >= 5 and len(name_part.split()) <= 4:
        whole = _vocab_hit(name_part, index) if len(name_part.split()) > 1 else hit
        if whole == "exact":
            return {"rest": rest, "cells": cells, "numbered": False, "hit": hit, "has_strength": False}
    return None


def _after_strength(text: str) -> str:
    """Phần chữ sau hàm lượng: để tìm số lượng ở đuôi mà không nhầm "5g" trong "18,5g" thành số lượng."""
    for match in _STRENGTH.finditer(text or ""):
        raw = match.group(0)
        if _HAS_UNIT.search(raw) or re.search(r"[+/]", raw):
            return text[match.end():]
    return text or ""


def _quantity_from(name_text: str, header_cells: list[str], body_lines: list[list[str]]) -> tuple[str | None, str | None]:
    """Số lượng từ các ô cuối hàng ("30" "Viên"), nhãn "SL:/x" hoặc đuôi "30 viên"."""
    quantity, unit = _parse_quantity(header_cells)
    if quantity:
        return quantity, unit
    for text in [name_text] + list(header_cells) + [" ".join(c) for c in body_lines]:
        match = _QTY_LABELED.search(text)
        if match:
            return match.group(1), _COUNT_UNITS.get(fold(match.group(2) or ""))
    tail = _QTY_TAIL.search(_after_strength(name_text))
    if tail:
        return tail.group(1), _COUNT_UNITS.get(fold(tail.group(2)))
    for cells in body_lines[:2]:  # dòng riêng chỉ có số lượng: "60 viên"
        if len(cells) == 1:
            only = _QTY_TAIL.fullmatch(cells[0].strip())
            if only:
                return only.group(1), _COUNT_UNITS.get(fold(only.group(2)))
    return None, None


def parse_generic_prescription(text: str, index: Any = None) -> dict[str, Any]:
    """Trả về {"medicines": [...], "confident": bool, "blocks": n}. Luôn trả danh sách tìm được (kể cả khi chưa tự tin)."""
    lines = [ln.rstrip() for ln in (text or "").splitlines() if ln.strip()]
    blocks: list[dict[str, Any]] = []
    current: dict[str, Any] | None = None

    for line in lines:
        key = fold(line)
        if blocks and _is_footer(key):
            break
        header = _header_candidate(line, index)
        if header:
            current = {**header, "body": []}
            blocks.append(current)
        elif current is not None:
            current["body"].append([c.strip() for c in line.split("\t") if c.strip()])

    medicines: list[dict[str, Any]] = []
    for block in blocks:
        cells = block["cells"]
        rest = block["rest"]
        name_text = rest
        header_cells = cells[1:]
        quantity, unit = _quantity_from(name_text, header_cells, block["body"][:3])

        after = _after_strength(name_text)
        qty_tail = _QTY_TAIL.search(after)
        if qty_tail:  # "Metformin 500mg 60 viên": bỏ đuôi số lượng khỏi chuỗi tên
            name_text = name_text[: len(name_text) - len(after) + qty_tail.start()].rstrip()
        labeled = _QTY_LABELED.search(name_text)
        if labeled:
            name_text = name_text[: labeled.start()].rstrip(" -:")
        parsed = parse_name_text(name_text)
        name = parsed["prescription_name"]
        if len(fold(name)) < 3:
            continue

        sentences, schedule, note = [], {}, None
        for body in block["body"]:
            kind = _usage_kind(body)
            joined = " ".join(_split_quantity_cells(body)[0])
            if kind == "sentence":
                sentences.append(joined)
            elif kind == "schedule":
                for label, dose in parse_schedule(joined).items():
                    schedule.setdefault(label, dose)
            elif kind == "note":
                note = re.sub(r"^[^:：]*[:：]?", "", body[0], count=1).strip() or note
            elif not sentences and not schedule and _letters(joined) >= 3 and re.search(
                r"\b(uống|dùng|bôi|nhỏ|xịt|ngậm|tiêm|ngày|lần|sáng|trưa|chiều|tối|trước|sau)\b",
                canonicalize_usage_text(joined), re.I,
            ):
                sentences.append(joined)  # dòng cách dùng không bắt đầu bằng "Ngày uống/Uống"

        usage = format_schedule(schedule) or (" ".join(sentences).strip() or None)
        medicines.append({
            **parsed,
            "dosage_form": "Viên" if unit == "viên" else None,
            "quantity": quantity,
            "quantity_unit": unit,
            "quantity_inferred": False,
            "usage": usage,
            "note": note,
            "extraction_method": "lines",
            "name_hit": block["hit"] or None,
            "_section": "\n".join([rest] + [" ".join(b) for b in block["body"]]),
        })

    complete = [m for m in medicines if m["quantity"] or m["usage"]]
    anchored = [m for m, b in zip(medicines, blocks) if b["numbered"] or b["has_strength"] or b["hit"] == "exact"]
    confident = bool(medicines) and len(complete) >= max(1, round(0.7 * len(medicines))) and len(anchored) == len(medicines)
    return {"medicines": medicines, "confident": confident, "blocks": len(blocks)}


_FORM_KEYWORDS = (
    "viên nén bao phim", "viên bao phim", "viên nén", "viên nang mềm", "viên nang", "viên sủi", "viên ngậm",
    "thuốc tiêm", "dung dịch tiêm", "dung dịch uống", "dung dịch nhỏ mắt", "thuốc nhỏ mắt", "siro", "sirô",
    "hỗn dịch", "bột pha", "cốm", "gel", "kem", "mỡ", "thuốc xịt", "thuốc đặt",
)
# Bao bì ngoại nhập thường ghi dạng bào chế bằng tiếng Anh.
_FORM_ENGLISH = (
    ("film coated tablet", "Viên nén bao phim"), ("film-coated tablet", "Viên nén bao phim"),
    ("coated tablet", "Viên nén bao phim"), ("chewable tablet", "Viên nén nhai"),
    ("soft capsule", "Viên nang mềm"), ("capsule", "Viên nang"), ("tablet", "Viên nén"),
    ("oral suspension", "Hỗn dịch uống"), ("syrup", "Siro"), ("injection", "Thuốc tiêm"),
    ("eye drops", "Thuốc nhỏ mắt"), ("cream", "Kem"), ("ointment", "Thuốc mỡ"),
)

# Từ chung in trên hộp thuốc, KHÔNG phải tên thuốc (so khớp sau fold: bỏ dấu, hạ chữ thường).
# Có "thuoc" để lỗi OCR kiểu "THUÓC" cũng bị loại.
_PACKAGE_GENERIC = frozenset("""
thuoc ban theo don rx dung dich uong tiem nho mat vien nen bao phim nang mem sui ngam goi ong chai lo tuyp hop vi
box of blister blisters strip strips x film coated tablet tablets capsule capsules vial vials bottle tube sachet
mg g mcg ml iu per each contains contain store below keep out reach children manufactured by for use only
sdk so lo han dung hsd nsx sx ngay san xuat cong ty co phan tnhh nhap khau bo y te giay phep luu hanh
chi dinh chong chi dinh lieu cach dung bao quan nhiet do khong qua dem ve huong dan su
msd pfizer sanofi novartis roche gsk bayer abbott astrazeneca merck
""".split())


def _is_generic_phrase(phrase: str) -> bool:
    words = fold(phrase).split()
    return not words or all(w in _PACKAGE_GENERIC for w in words)


def _has_vn_diacritics(word: str) -> bool:
    return any(ord(ch) > 127 for ch in unicodedata.normalize("NFC", word)) and fold(word) != word.lower()


def _guess_unverified_brand(lines: list[str]) -> tuple[str | None, str | None]:
    """Khi từ điển không nhận ra tên: đoán (thương hiệu, hoạt chất) từ cấu trúc hộp thuốc.

    Mẫu phổ biến: dòng "ARCOXIA 90 mg" rồi dòng "(etoricoxib 90 mg)". Hoạt chất là chữ trong ngoặc đơn,
    thương hiệu là các từ không-phổ-thông ngay trước ngoặc (cùng dòng hoặc dòng trên). Kết quả chỉ là GỢI Ý
    chưa được xác minh bằng CSDL nên luôn kèm needs_review.
    """
    for i, line in enumerate(lines):
        m = re.search(r"\(([^()]{4,60})\)", line)
        if not m:
            continue
        inner = m.group(1)
        _s, _raw, pos = find_strength(inner)
        active_txt = (inner[:pos] if pos is not None else inner).strip(" ,.;-")
        if len(fold(active_txt)) < 5 or _is_generic_phrase(active_txt) or _has_vn_diacritics(active_txt):
            continue
        before = line[:m.start()]
        if not re.search(r"[^\W\d_]{4,}", before) and i > 0:
            before = lines[i - 1]
        words = [w for w in re.findall(r"[^\W\d_][^\W\d_\-']*", before)
                 if len(w) >= 4 and not _is_generic_phrase(w) and not _has_vn_diacritics(w)]
        brand = words[-1] if words else None
        return brand, active_txt
    return None, None


_BRAND_TAIL_SKIP = _PACKAGE_GENERIC | frozenset("dung dich thuoc tiem bot pha thanh treo hon dich vien nen nang cap sirô siro goi".split())


def _manufacturer_hint(name: str | None, text: str, index: Any) -> str | None:
    """Tên hãng in trên hộp giúp chọn đúng sản phẩm khi CSDL có nhiều sản phẩm cùng tên + hàm lượng.

    Tên trong CSDL hay có dạng "Dimedrol 10mg/1ml Pharbaco". Lấy các từ đuôi (sau tên, bỏ số/đơn vị/từ chung)
    của mọi sản phẩm cùng tên; nếu ĐÚNG MỘT từ đuôi xuất hiện trong chữ OCR thì đó là gợi ý hãng.
    """
    if not name or index is None or not getattr(index, "records", None):
        return None
    key = fold(name)
    if len(key) < 4:
        return None
    text_flat = fold(text).replace(" ", "")
    hits: set[str] = set()
    for record in index.records:
        brand_key = fold(getattr(record, "brand", "") or "")
        if not brand_key.startswith(key + " "):
            continue
        for token in brand_key[len(key):].split():
            if len(token) >= 5 and token.isalpha() and token not in _BRAND_TAIL_SKIP and token in text_flat:
                hits.add(token)
    return next(iter(hits)) if len(hits) == 1 else None


def identify_package_traditional(text: str, index: Any = None) -> dict[str, Any]:
    """Nhận diện thuốc từ chữ trên bao bì bằng từ điển CSDL (không dùng AI).

    Quét mọi cụm 1-3 từ chữ cái; ưu tiên cụm dài khớp chính xác tên thuốc/hoạt chất, rồi khớp gần đúng.
    Bỏ qua từ chung in trên hộp ("Thuốc bán theo đơn", "Box of 3 blisters"...), vì khớp gần đúng với chúng
    cho ra thuốc không liên quan. Nếu từ điển không nhận ra tên, đoán thương hiệu theo cấu trúc hộp và đánh
    dấu chưa xác minh. Trả về cùng các khóa với luồng AI cũ, kèm `candidates` để người dùng chọn.
    """
    lines = [ln for ln in (text or "").splitlines() if ln.strip()]
    best: list[tuple[int, str, str, int]] = []   # (điểm, cụm, loại khớp, số dòng)
    seen: set[str] = set()

    for line_no, line in enumerate(lines):
        words = re.findall(r"[^\W\d_][^\W\d_\-']*", line)
        for size in (3, 2, 1):
            for i in range(0, len(words) - size + 1):
                phrase = " ".join(words[i:i + size])
                key = fold(phrase)
                if len(key) < 4 or key in seen or _is_generic_phrase(phrase):
                    continue
                hit = _vocab_hit(phrase, index)
                if not hit:
                    continue
                # Khớp gần đúng chỉ đáng tin với từ đủ dài và không chứa từ chung.
                if hit == "near" and (len(key) < 5 or any(w in _PACKAGE_GENERIC for w in key.split())):
                    continue
                seen.add(key)
                score = (3 if hit == "exact" else 1) * 10 + size * 3 - line_no * 0.1
                best.append((int(score * 10), phrase, hit, line_no))

    best.sort(key=lambda item: (-item[0], item[3]))
    candidates = [phrase for _score, phrase, _hit, _line in best[:6]]

    strength, strength_raw, _pos = find_strength(" ".join(lines))
    lowered = (text or "").lower()
    form = next((f.capitalize() for f in _FORM_KEYWORDS if f in lowered), None)
    if form is None:
        form = next((vn for en, vn in _FORM_ENGLISH if en in lowered), None)
    name = candidates[0] if candidates else None

    brand = active = None
    warnings: list[str] = []
    name_source = "dictionary" if name else None
    if name and index is not None:
        key = fold(name)
        if key in getattr(index, "active_exact", {}):
            active = name
        elif key in getattr(index, "brand_exact", {}):
            brand = name

    if not name:
        guess_brand, guess_active = _guess_unverified_brand(lines)
        if guess_brand or guess_active:
            name = guess_brand or guess_active
            brand = guess_brand
            active = guess_active
            name_source = "ocr_unverified"
            if guess_active and index is not None and fold(guess_active) in getattr(index, "active_exact", {}):
                active = guess_active
            candidates = [c for c in (guess_brand, guess_active) if c]
            warnings.append(
                f"Tên '{name}' đọc từ chữ trên bao bì nhưng chưa có trong danh mục thuốc; hãy kiểm tra lại."
            )
        else:
            warnings.append("Không nhận ra tên thuốc trên bao bì; hãy gõ tên thuốc để tìm.")

    manufacturer_hint = _manufacturer_hint(name, text, index) if name_source == "dictionary" else None

    return {
        "prescription_name": name,
        "brand_name": brand,
        "active_ingredient": active,
        "strength": strength,
        "strength_raw": strength_raw,
        "dosage_form": form,
        "manufacturer_hint": manufacturer_hint,
        "candidates": candidates,
        "extraction_method": "dictionary",
        "name_source": name_source,
        "needs_review": True,
        "warnings": warnings,
    }