"""Phân tích một danh sách thuốc (từ OCR, nhập tay hoặc người dùng sửa): khớp CSDL -> hoạt chất -> tương tác -> tóm tắt.

Dùng chung cho quét ảnh, nhập tay và sửa kết quả quét để mọi đường vào cho kết quả giống nhau. Toàn bộ là luật + CSDL;
Qwen chỉ giải thích thêm khi được bật rõ ràng (LLM_EXPLAIN=1 hoặc tham số `ai_explain`).
"""
from __future__ import annotations

import time
from typing import Any

from .drug_interaction_service import analyze_drug_interactions
from .interaction_summary import build_explanation, risk_level
from .medicine_matching_service import load_catalog, match_prescription_medicines
from .processing_mode import llm_explain_enabled


def analyze_prescription_medicines(
    db,
    medicines: list[dict[str, Any]],
    ai_explain: bool | None = None,
    catalog: dict | None = None,
) -> dict[str, Any]:
    timings: dict[str, int] = {}

    started = time.perf_counter()
    catalog = catalog or load_catalog(db)
    matching = match_prescription_medicines(db, medicines, catalog=catalog)
    timings["match"] = round((time.perf_counter() - started) * 1000)

    started = time.perf_counter()
    interaction = analyze_drug_interactions(db, matching)
    timings["interactions"] = round((time.perf_counter() - started) * 1000)

    explanation = build_explanation(interaction)
    interaction["risk_level"] = risk_level(interaction)
    interaction["summary"] = explanation["summary"]

    if llm_explain_enabled(ai_explain):
        started = time.perf_counter()
        try:
            from .ai_service import explain_drug_interactions

            ai = explain_drug_interactions(interaction)
            if ai.get("status") not in ("unavailable", None) and ai.get("explanation"):
                explanation = {**explanation, "status": "ai_assisted", "ai_explanation": ai["explanation"]}
        except Exception:  # noqa: BLE001 - AI lỗi không được làm hỏng kết quả luật
            pass
        timings["ai_explain"] = round((time.perf_counter() - started) * 1000)

    return {
        "medicine_matching": matching,
        "interaction_analysis": interaction,
        "interaction_explanation": explanation,
        "timings_ms": timings,
    }
