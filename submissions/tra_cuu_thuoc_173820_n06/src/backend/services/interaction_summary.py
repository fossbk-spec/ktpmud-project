"""Tóm tắt kết quả tương tác bằng luật (không dùng AI): nhanh, ổn định, luôn bám sát dữ liệu đã tra cứu.

Mức rủi ro (risk_level), từ cao xuống thấp:
  contraindicated  có cặp chống chỉ định theo QĐ 5948/QĐ-BYT
  caution          tờ hướng dẫn có nhắc đích danh cặp thuốc, hoặc trùng hoạt chất giữa các thuốc
  incomplete       chưa kiểm tra hết các thuốc trong đơn (thiếu hoạt chất) và chưa thấy cảnh báo nào
  none_found       đã kiểm tra mọi thuốc, không thấy cảnh báo trong dữ liệu hiện có (KHÔNG có nghĩa là an toàn)
  unavailable      chưa đủ thuốc/hoạt chất để kiểm tra
"""
from __future__ import annotations

from typing import Any


def _short(text: str | None, limit: int = 220) -> str:
    text = " ".join((text or "").split())
    return text if len(text) <= limit else text[: limit - 1].rstrip() + "…"


def risk_level(analysis: dict[str, Any]) -> str:
    if any(x.get("severity") == "contraindicated" for x in analysis.get("interactions", [])):
        return "contraindicated"
    if analysis.get("interactions"):
        return "caution"
    if analysis.get("caution_pairs") or analysis.get("duplicate_ingredients") or analysis.get("therapeutic_duplicates"):
        return "caution"
    if not analysis.get("checked_pairs"):
        return "unavailable"
    coverage = analysis.get("coverage") or {}
    if analysis.get("not_analyzed_medicines") or (coverage and not coverage.get("complete")):
        return "incomplete" if coverage.get("medicines_analyzed", 0) >= 1 else "unavailable"
    if analysis.get("status") in ("completed", "partial", "no_records_found"):
        return "none_found"
    return "unavailable"


_HEADLINES = {
    "contraindicated": "Phát hiện cặp thuốc có cảnh báo tương tác.",
    "caution": "Có thông tin cần thận trọng khi dùng phối hợp.",
    "incomplete": "Chưa kiểm tra được hết các thuốc trong đơn; chưa thấy cảnh báo ở phần đã kiểm tra.",
    "none_found": "Không thấy cảnh báo trong dữ liệu hiện có (không đồng nghĩa với an toàn).",
    "unavailable": "Chưa đủ thông tin hoạt chất để kiểm tra tương tác.",
}
_RECOMMENDATION = {
    "contraindicated": "Không nên dùng chung các thuốc này khi chưa có chỉ định của bác sĩ hoặc dược sĩ.",
    "caution": "Hỏi bác sĩ hoặc dược sĩ trước khi dùng phối hợp các thuốc này.",
    "incomplete": "Bổ sung hoạt chất cho thuốc chưa kiểm tra (chọn đúng sản phẩm hoặc nhập hoạt chất) rồi kiểm tra lại.",
    "none_found": "Danh mục tương tác của hệ thống không đầy đủ; vẫn nên hỏi dược sĩ khi dùng nhiều thuốc.",
    "unavailable": "Nhập hoặc xác nhận tên thuốc/hoạt chất để hệ thống kiểm tra.",
}
_LEVEL_TEXT = {"avoid": "mục 'không nên phối hợp'", "caution": "mục 'thận trọng'", "unrated": "chưa phân loại mức độ"}


def build_summary(analysis: dict[str, Any]) -> dict[str, Any]:
    level = risk_level(analysis)
    bullets: list[str] = []

    for item in analysis.get("interactions", []):
        extra = _short(item.get("recommendation") or item.get("description"), 180)
        flag = " (hoạt chất chưa chắc chắn, cần xác nhận)" if item.get("needs_confirmation") else ""
        bullets.append(
            f"{item['ingredient_a']} + {item['ingredient_b']}: cảnh báo ({item.get('source') or 'CSDL'}){flag}."
            + (f" {extra}" if extra else "")
        )

    for item in analysis.get("caution_pairs", []):
        mention = item["mentions"][0]
        bullets.append(
            f"{item['ingredient_a']} ↔ {item['ingredient_b']}: tờ hướng dẫn của {mention['in_leaflet_of']} nhắc đến "
            f"{mention['mentions']} ({_LEVEL_TEXT.get(item['level'], item['level'])}). “{_short(mention['excerpt'], 200)}”"
        )

    for item in analysis.get("duplicate_ingredients", []):
        names = ", ".join(str(m.get("medicine_name")) for m in item.get("medicines", []))
        bullets.append(f"Trùng hoạt chất {item['ingredient']} ở nhiều thuốc: {names}.")

    for item in analysis.get("therapeutic_duplicates", []):
        bullets.append(f"{item['ingredient_a']} + {item['ingredient_b']}: {item['description']}")

    for item in analysis.get("not_analyzed_medicines", []):
        bullets.append(f"Chưa kiểm tra {item['medicine_name']}: chưa xác định được hoạt chất.")

    coverage = analysis.get("coverage") or {}
    scope = analysis.get("data_scope") or {}
    scope_text = (
        f"Đã xác định hoạt chất cho {coverage.get('medicines_analyzed', 0)}/{coverage.get('medicines_total', 0)} thuốc. " +
        (f"Dữ liệu: {scope['interaction_records']} bản ghi tương tác và ghi chú trong tờ hướng dẫn " if 'interaction_records' in scope else "Chưa xác định số bản ghi tương tác trong lần rà soát này. ") +
        "(nếu đã nạp); chỉ có một số quy tắc nhóm giới hạn, không bao phủ toàn bộ."
    )
    return {
        "risk_level": level,
        "headline": ("Chưa có cặp thuốc nào được kiểm tra tương tác." if level == "unavailable" and not analysis.get("checked_pairs") else _HEADLINES[level]),
        "bullets": bullets,
        "recommendation": _RECOMMENDATION[level],
        "scope": scope_text,
        "disclaimer": "Chỉ mang tính tham khảo, không thay thế tư vấn của bác sĩ hoặc dược sĩ.",
    }


def build_explanation(analysis: dict[str, Any]) -> dict[str, Any]:
    """Cùng cấu trúc với `interaction_explanation` cũ để giao diện hiện có vẫn dùng được."""
    summary = build_summary(analysis)
    paragraph = " ".join([summary["headline"], *summary["bullets"], summary["recommendation"]])
    return {
        "status": "rule_based",
        "explanation": paragraph,
        "summary": summary,
        "source_based": True,
    }
