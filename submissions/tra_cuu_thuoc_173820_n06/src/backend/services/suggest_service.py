"""Gợi ý tên thuốc/hoạt chất khi người dùng gõ (autocomplete) trên danh mục đã nạp trong bộ nhớ: không gọi AI, vài ms.

Thứ tự ưu tiên: khớp chính xác > khớp tiền tố > từ nào đó bắt đầu bằng chuỗi gõ > gần đúng (sai chính tả nhẹ).
Hoạt chất xếp trước biệt dược ở cùng mức. Mỗi gợi ý kèm hoạt chất, các hàm lượng và số sản phẩm để giao diện hiển thị.
"""
from __future__ import annotations

from bisect import bisect_left
from typing import Any

try:
    from .ingredient_names import fold, skeleton, alias_key, explicit_aliases
    from .medicine_postprocess import max_name_distance, ocr_distance
except ImportError:  # chạy trực tiếp ngoài package
    from ingredient_names import fold, skeleton, alias_key, explicit_aliases
    from medicine_postprocess import max_name_distance, ocr_distance

_UNIT_WORDS = {"mg", "g", "mcg", "ml", "iu", "ui"}


def _display_base(name: str) -> str:
    words = []
    for word in str(name or "").split():
        if any(ch.isdigit() for ch in word) or fold(word) in _UNIT_WORDS:
            break
        words.append(word)
    return " ".join(words) or str(name or "").strip()


def build_index(catalog: dict[str, Any]) -> dict[str, Any]:
    groups: dict[str, dict[str, Any]] = {}
    ingredients_by = catalog["ingredients_by_medicine"]

    for entry in catalog["entries"]:
        base = entry["base"]
        if not base:
            continue
        medicine = entry["medicine"]
        group = groups.setdefault(base, {
            "key": base, "text": _display_base(medicine["name"]), "kind": "product",
            "product_count": 0, "strengths": [], "ingredients": [], "product_ids": [],
        })
        group["product_count"] += 1
        strength = (medicine.get("strength") or "").strip()
        if strength and strength not in group["strengths"] and len(group["strengths"]) < 8:
            group["strengths"].append(strength)
        for name in ingredients_by.get(medicine["id"], {}).values():
            if name not in group["ingredients"] and len(group["ingredients"]) < 3:
                group["ingredients"].append(name)
        if len(group["product_ids"]) < 5:
            group["product_ids"].append(medicine["id"])

    items: list[dict[str, Any]] = list(groups.values())
    for key, display in catalog["known_ingredients"].items():
        items.append({"key": key, "text": display, "kind": "ingredient", "product_count": 0,
                      "strengths": [], "ingredients": [display], "product_ids": []})

    items.sort(key=lambda item: (item["key"], item["kind"] != "ingredient"))
    keys = [item["key"] for item in items]

    word_items: dict[str, list[int]] = {}
    for position, item in enumerate(items):
        for word in item["key"].split():
            if len(word) >= 3:
                word_items.setdefault(word, []).append(position)
    words = sorted(word_items)

    by_length: dict[tuple[int, str], list[int]] = {}
    for position, key in enumerate(keys):
        by_length.setdefault((len(key), key[:1]), []).append(position)

    aliases = {}
    for position, item in enumerate(items):
        if explicit_aliases(item["key"]):
            aliases.setdefault(alias_key(item["key"]), []).append(position)
    return {"aliases": aliases, "items": items, "keys": keys, "words": words, "word_items": word_items, "by_length": by_length}


def _index(catalog: dict[str, Any]) -> dict[str, Any]:
    if catalog.get("suggest_index") is None:
        catalog["suggest_index"] = build_index(catalog)
    return catalog["suggest_index"]


def _public(item: dict[str, Any], match: str) -> dict[str, Any]:
    return {
        "text": item["text"],
        "kind": item["kind"],
        "match": match,
        "ingredients": item["ingredients"],
        "strengths": item["strengths"],
        "product_count": item["product_count"],
        "product_ids": item["product_ids"],
    }


def suggest(catalog: dict[str, Any], query: str, limit: int = 10) -> list[dict[str, Any]]:
    q = " ".join(fold(query).split())
    if not q:
        return []

    index = _index(catalog)
    items, keys = index["items"], index["keys"]
    ranked: dict[int, tuple[float, str]] = {}

    start = bisect_left(keys, q)
    for position in range(start, min(start + 400, len(keys))):
        key = keys[position]
        if not key.startswith(q):
            break
        ranked[position] = (0.0 if key == q else 1.0, "exact" if key == q else "prefix")

    for position in index["aliases"].get(alias_key(q), ()):
        ranked.setdefault(position, (0.5, "alias"))

    if len(q) >= 2 and " " not in q:
        words = index["words"]
        first = bisect_left(words, q)
        for word_pos in range(first, min(first + 300, len(words))):
            word = words[word_pos]
            if not word.startswith(q):
                break
            for position in index["word_items"][word][:50]:
                ranked.setdefault(position, (2.0, "word"))

    if len(ranked) < limit and len(q) >= 4:
        limit_distance = max_name_distance(len(q))
        span = int(limit_distance)
        for length in range(len(q) - span, len(q) + span + 1):
            for position in index["by_length"].get((length, q[:1]), ()):
                if position in ranked:
                    continue
                distance = ocr_distance(q, keys[position], cap=limit_distance)
                if distance <= limit_distance:
                    ranked[position] = (3.0 + distance, "fuzzy")

    ordered = sorted(
        ranked.items(),
        key=lambda kv: (
            kv[1][0],
            items[kv[0]]["kind"] != "ingredient",
            -items[kv[0]]["product_count"],
            len(items[kv[0]]["key"]),
            items[kv[0]]["key"],
        ),
    )
    return [_public(items[position], match) for position, (_rank, match) in ordered[:limit]]
