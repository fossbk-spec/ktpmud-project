"""Nhập đơn thuốc bằng tay, gợi ý tên thuốc khi gõ và kiểm tra tương tác nhanh (không lưu).

Tất cả chạy bằng luật + CSDL, không gọi AI: phản hồi trong vài trăm mili giây.
"""
import json
import time
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from api.ocr import profile_cross_check, save_history
from api.profiles import MedicineEdit
from database.database import get_db
from database.models import Profile
from services.analysis_pipeline import analyze_prescription_medicines
from services.medicine_matching_service import load_catalog
from services.suggest_service import suggest

router = APIRouter(prefix="/api/v1", tags=["Manual entry & Suggestions"])


class ManualPrescription(BaseModel):
    medicines: list[MedicineEdit] = Field(..., min_length=1, max_length=60)
    profile_id: int | None = Field(None, description="Lưu vào hồ sơ và so sánh tương tác với các đơn cũ")
    prescription_date: str | None = Field(None, description="Ngày kê đơn dạng yyyy-mm-dd")
    note: str | None = Field(None, max_length=1000)


class QuickCheck(BaseModel):
    medicines: list[MedicineEdit] = Field(..., min_length=2, max_length=60)


def _medicine_dicts(items):
    medicines = []
    for item in items:
        medicine = item.model_dump()
        medicine.update(user_verified=True, needs_review=False, extraction_method="manual", name_status="user_entered")
        medicines.append(medicine)
    return medicines


@router.get("/drugs/suggest")
async def suggest_drugs(
    q: str = Query(..., min_length=1, max_length=80, description="Chuỗi đang gõ"),
    limit: int = Query(10, ge=1, le=30),
    db: Session = Depends(get_db),
):
    """Gợi ý khi gõ: hoạt chất trước, rồi nhóm biệt dược; chịu được gõ sai chính tả nhẹ (metphormin -> Metformin)."""
    catalog = await run_in_threadpool(load_catalog, db)
    return {"query": q, "suggestions": suggest(catalog, q, limit)}


@router.post("/interactions/analyze")
async def analyze_without_saving(body: QuickCheck, ai_explain: bool = Query(False), db: Session = Depends(get_db)):
    """Kiểm tra tương tác nhanh cho danh sách thuốc tự nhập; không lưu vào lịch sử."""
    analysis = await run_in_threadpool(analyze_prescription_medicines, db, _medicine_dicts(body.medicines), ai_explain)
    return {"success": True, **analysis}


@router.post("/prescriptions/manual", status_code=201)
async def create_manual_prescription(
    body: ManualPrescription,
    ai_explain: bool = Query(False, description="true: thêm phần giải thích bằng Qwen (chậm)"),
    db: Session = Depends(get_db),
):
    """Nhập đơn thuốc bằng tay: phân tích, lưu vào lịch sử (và hồ sơ nếu có) như một đơn quét."""
    started = time.perf_counter()

    if body.profile_id is not None and not db.get(Profile, body.profile_id):
        raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ.")
    if body.prescription_date:
        try:
            date.fromisoformat(body.prescription_date)
        except ValueError:
            raise HTTPException(status_code=422, detail="prescription_date phải có dạng yyyy-mm-dd.")

    medicines = _medicine_dicts(body.medicines)
    analysis = await run_in_threadpool(analyze_prescription_medicines, db, medicines, ai_explain)
    analysis["timings_ms"]["total_request"] = round((time.perf_counter() - started) * 1000)

    result = {
        "success": True,
        "ocr": {
            "medicines": medicines,
            "warnings": [],
            "needs_review": False,
            "user_verified": True,
            "source": "manual",
            "note": body.note,
            "prescription_date": body.prescription_date,
            "processing": {
                "mode": "manual", "method": "manual", "confidence": "high", "llm_used": False,
                "timings_ms": analysis["timings_ms"],
            },
        },
        "medicine_matching": analysis["medicine_matching"],
        "interaction_analysis": analysis["interaction_analysis"],
        "interaction_explanation": analysis["interaction_explanation"],
    }

    history = save_history(
        db=db,
        operation_type="prescription_manual",
        original_filename="manual-entry",
        content_type="application/json",
        image_path=None,
        detected_medicine_name=", ".join((m.get("prescription_name") or m.get("active_ingredient") or "Thuốc chưa xác định") for m in medicines)[:250],
        result_text=json.dumps(result, ensure_ascii=False, default=str),
        result_summary=f"Nhập tay {len(medicines)} thuốc; trạng thái tương tác: {analysis['interaction_analysis']['status']}",
        status="success",
        profile_id=body.profile_id,
        prescription_date=body.prescription_date,
        image_sha256=None,
    )
    result["history_id"] = history.id
    result["profile_id"] = body.profile_id

    if body.profile_id is not None:
        try:
            result["cross_prescription_analysis"] = await run_in_threadpool(
                profile_cross_check, db, body.profile_id, None, False
            )
        except Exception as exc:  # noqa: BLE001
            result["cross_prescription_analysis"] = {
                "success": False, "status": "unavailable",
                "message": f"Chưa so sánh được với các đơn cũ: {type(exc).__name__}",
            }
    return result
