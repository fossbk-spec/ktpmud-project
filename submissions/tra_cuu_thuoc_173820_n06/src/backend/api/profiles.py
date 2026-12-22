"""Hồ sơ người dùng thuốc, quản lý đơn thuốc đã lưu và so sánh tương tác giữa các đơn.

Luồng dùng: tạo hồ sơ -> quét từng đơn kèm profile_id (POST /api/v1/ocr/scan) -> mỗi lần quét tự đối chiếu
với các đơn trước trong hồ sơ; hoặc gọi GET /api/v1/profiles/{id}/interaction-check bất cứ lúc nào.
Nếu OCR đọc sai, sửa danh sách thuốc bằng PUT /api/v1/history/{id}/medicines (chọn đúng sản phẩm nếu cần).
"""
import json
import os

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel, Field, model_validator
from sqlalchemy import desc
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from api.ocr import profile_cross_check
from database.database import get_db
from database.models import ImageProcessingHistory, Profile
from services.medicine_postprocess import clean_medicine_names
from services.analysis_pipeline import analyze_prescription_medicines
from services.profile_service import PRESCRIPTION_TYPES, default_window_days, is_structured_result

router = APIRouter(prefix="/api/v1", tags=["Profiles & Prescription History"])


class ProfileCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120, description="Tên gọi hồ sơ (có thể là biệt danh)")
    note: str | None = Field(None, max_length=1000)


class ProfileAssign(BaseModel):
    profile_id: int | None = Field(None, description="null để bỏ đơn khỏi hồ sơ")


class MedicineEdit(BaseModel):
    prescription_name: str | None = Field(None, max_length=200)
    brand_name: str | None = None
    active_ingredient: str | None = None
    name_alternatives: list[str] = Field(default_factory=list)
    strength: str | None = None
    strength_raw: str | None = None
    dosage_form: str | None = None
    quantity: str | None = None
    quantity_unit: str | None = None
    usage: str | None = None
    note: str | None = None
    user_verified: bool = False
    skip_product_matching: bool = False
    confirmed_medicine_id: int | None = Field(
        None, gt=0, description="id sản phẩm trong CSDL nếu người dùng đã xác nhận đúng sản phẩm"
    )


    @model_validator(mode="after")
    def nonempty_medicine(self):
        if not self.confirmed_medicine_id and not any(str(getattr(self, key) or "").strip() for key in ("prescription_name", "brand_name", "active_ingredient", "strength", "dosage_form", "quantity", "usage", "note")):
            raise ValueError("Dòng thuốc không được trống hoàn toàn.")
        return self


class MedicinesUpdate(BaseModel):
    medicines: list[MedicineEdit] = Field(..., min_length=1, max_length=60)


def _profile_dict(profile, count=None):
    data = {
        "id": profile.id,
        "name": profile.name,
        "note": profile.note,
        "created_at": profile.created_at,
    }
    if count is not None:
        data["prescription_count"] = count
    return data


def _get_profile(db, profile_id):
    profile = db.get(Profile, profile_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ.")
    return profile


def _medicine_names(record):
    try:
        data = json.loads(record.result_text or "")
        return [m.get("prescription_name") for m in (data.get("ocr") or {}).get("medicines", [])]
    except (TypeError, ValueError, AttributeError):
        return []


# ---------------------------------------------------------------- hồ sơ
@router.post("/profiles", status_code=201)
def create_profile(body: ProfileCreate, db: Session = Depends(get_db)):
    if not body.name.strip():
        raise HTTPException(status_code=422, detail="Tên hồ sơ không được để trống.")
    profile = Profile(name=body.name.strip(), note=body.note)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return _profile_dict(profile, 0)


@router.patch("/profiles/{profile_id}")
def update_profile(profile_id: int, body: ProfileCreate, db: Session = Depends(get_db)):
    profile = _get_profile(db, profile_id)
    if not body.name.strip():
        raise HTTPException(status_code=422, detail="Tên hồ sơ không được để trống.")
    profile.name = body.name.strip()
    profile.note = body.note
    db.commit()
    db.refresh(profile)
    return _profile_dict(profile)


@router.get("/profiles")
def list_profiles(db: Session = Depends(get_db)):
    profiles = db.query(Profile).order_by(Profile.id).all()
    counts = {}
    for (pid,) in db.query(ImageProcessingHistory.profile_id).filter(
        ImageProcessingHistory.profile_id.isnot(None),
        ImageProcessingHistory.operation_type.in_(PRESCRIPTION_TYPES),
    ):
        counts[pid] = counts.get(pid, 0) + 1
    return [_profile_dict(p, counts.get(p.id, 0)) for p in profiles]


@router.get("/profiles/{profile_id}")
def get_profile(profile_id: int, db: Session = Depends(get_db)):
    profile = _get_profile(db, profile_id)
    records = (
        db.query(ImageProcessingHistory)
        .filter(ImageProcessingHistory.profile_id == profile_id, ImageProcessingHistory.operation_type.in_(PRESCRIPTION_TYPES))
        .order_by(desc(ImageProcessingHistory.id))
        .all()
    )
    return {
        **_profile_dict(profile, len(records)),
        "prescriptions": [
            {
                "history_id": r.id,
                "filename": r.original_filename,
                "status": r.status,
                "created_at": r.created_at,
                "prescription_date": r.prescription_date,
                "medicines": _medicine_names(r),
                "has_image": bool(r.image_path and os.path.isfile(r.image_path)),
            }
            for r in records
        ],
    }


@router.delete("/profiles/{profile_id}")
def delete_profile(
    profile_id: int,
    delete_histories: bool = Query(
        False, description="true: xóa luôn các đơn (và ảnh) của hồ sơ; false: chỉ gỡ đơn khỏi hồ sơ"
    ),
    db: Session = Depends(get_db),
):
    profile = _get_profile(db, profile_id)
    records = (
        db.query(ImageProcessingHistory)
        .filter(ImageProcessingHistory.profile_id == profile_id)
        .all()
    )
    for record in records:
        if delete_histories:
            if record.image_path and os.path.isfile(record.image_path):
                try:
                    os.remove(record.image_path)
                except OSError:
                    pass
            db.delete(record)
        else:
            record.profile_id = None
    db.delete(profile)
    db.commit()
    return {"success": True, "deleted_histories": len(records) if delete_histories else 0}


@router.patch("/history/{history_id}/profile")
def assign_history_to_profile(history_id: int, body: ProfileAssign, db: Session = Depends(get_db)):
    record = db.get(ImageProcessingHistory, history_id)
    if not record:
        raise HTTPException(status_code=404, detail="Không tìm thấy lịch sử.")
    if record.operation_type not in PRESCRIPTION_TYPES:
        raise HTTPException(status_code=400, detail="Chỉ gán được đơn thuốc (quét ảnh hoặc nhập tay) vào hồ sơ.")
    if body.profile_id is not None:
        _get_profile(db, body.profile_id)
    record.profile_id = body.profile_id
    db.commit()
    return {"success": True, "history_id": history_id, "profile_id": record.profile_id}


@router.get("/profiles/{profile_id}/interaction-check")
async def check_profile_interactions(
    profile_id: int,
    days: int | None = Query(
        None, ge=0, le=3650,
        description="Chỉ so sánh đơn trong N ngày gần nhất (theo ngày kê đơn nếu đọc được, không thì ngày quét). "
                    "0 = tất cả. Mặc định theo CROSS_CHECK_DAYS (90).",
    ),
    explain: bool = Query(False, description="true: thêm phần giải thích bằng Qwen (chậm). Mặc định tóm tắt do luật sinh."),
    db: Session = Depends(get_db),
):
    _get_profile(db, profile_id)
    return await run_in_threadpool(profile_cross_check, db, profile_id, days, explain)


# ---------------------------------------------------------------- sửa kết quả quét
@router.put("/history/{history_id}/medicines")
async def update_history_medicines(
    history_id: int,
    body: MedicinesUpdate = Body(...),
    explain: bool = Query(False, description="true: thêm phần giải thích bằng Qwen (chậm)"),
    db: Session = Depends(get_db),
):
    """Người dùng sửa danh sách thuốc (tên, hàm lượng, số lượng, sản phẩm đúng...) sau khi quét.

    Hệ thống khớp lại với CSDL, tính lại tương tác của đơn này và lưu đè kết quả của lịch sử đó
    (đánh dấu user_verified). Các so sánh liên đơn về sau sẽ dùng danh sách đã sửa.
    """
    record = db.get(ImageProcessingHistory, history_id)
    if not record:
        raise HTTPException(status_code=404, detail="Không tìm thấy lịch sử.")
    if record.operation_type not in PRESCRIPTION_TYPES or record.status != "success" or not is_structured_result(record):
        raise HTTPException(status_code=400, detail="Chỉ sửa được kết quả quét đơn thuốc đã xử lý thành công.")

    data = json.loads(record.result_text)
    medicines = []
    old_rows = [clean_medicine_names(row) for row in data.get("ocr", {}).get("medicines", [])]
    for item in body.medicines:
        medicine = clean_medicine_names(item.model_dump())
        def same_row(old):
            return all((old.get(k) or None) == (v or None) for k, v in medicine.items() if k != "user_verified")
        old = next((row for row in old_rows if same_row(row)), None)
        if old is not None:
            medicine = {**old, **medicine, "user_verified": bool(old.get("user_verified"))}
        else:
            # Editing is not evidence that the entire OCR row was checked.
            medicine.update(needs_review=True, extraction_method="user", user_verified=False)
            # Retain OCR warnings for edited rows where identity can be traced.
            previous = next((row for row in old_rows if row.get("prescription_name") == medicine.get("prescription_name")), None)
            if previous:
                for key in ("review_reasons", "needs_review", "name_status"):
                    if key in previous:
                        medicine[key] = previous[key]
        medicines.append(medicine)

    analysis = await run_in_threadpool(analyze_prescription_medicines, db, medicines, explain)

    matching = analysis["medicine_matching"]
    interaction = analysis["interaction_analysis"]
    explanation = analysis["interaction_explanation"]

    data["ocr"]["medicines"] = medicines
    # Old OCR warnings describe the pre-edit snapshot.
    data["ocr"]["warnings"] = [f"Thuốc thứ {i}: chưa được đối chiếu với đơn gốc." for i, m in enumerate(medicines, 1) if m.get("needs_review") and not m.get("user_verified")]
    data["ocr"]["needs_review"] = any(m.get("needs_review") for m in medicines)
    data["ocr"]["user_verified"] = all(m["user_verified"] for m in medicines)
    data["medicine_matching"] = matching
    data["interaction_analysis"] = interaction
    data["interaction_explanation"] = explanation

    record.result_text = json.dumps(data, ensure_ascii=False, default=str)
    record.result_summary = (
        f"Đã chỉnh sửa bởi người dùng; {len(medicines)} thuốc; trạng thái tương tác: {interaction['status']}"
    )
    db.commit()

    data["history_id"] = history_id
    return data


@router.post('/history/{history_id}/reanalyze')
async def reanalyze_history(history_id: int, db: Session = Depends(get_db)):
    record = db.get(ImageProcessingHistory, history_id)
    if not record or record.operation_type not in PRESCRIPTION_TYPES or record.status != 'success' or not is_structured_result(record):
        raise HTTPException(status_code=400, detail='Không thể phân tích lại đơn thuốc này.')
    data = json.loads(record.result_text)
    medicines = data.get('ocr', {}).get('medicines', [])
    if not isinstance(medicines, list) or not medicines:
        raise HTTPException(status_code=400, detail='Đơn thuốc chưa có danh sách thuốc.')
    medicines = [clean_medicine_names(m) for m in medicines]
    data["ocr"]["medicines"] = medicines
    analysis = await run_in_threadpool(analyze_prescription_medicines, db, medicines, False)
    for key in ('medicine_matching', 'interaction_analysis', 'interaction_explanation'):
        data[key] = analysis[key]
    data.pop('cross_prescription_analysis', None)
    data['history_id'] = history_id
    record.result_text = json.dumps(data, ensure_ascii=False, default=str)
    record.result_summary = f'Đã phân tích lại; {len(medicines)} thuốc'
    db.commit()
    return data


@router.post('/history/{history_id}/medicines/append')
async def append_history_medicine(history_id: int, item: MedicineEdit, db: Session = Depends(get_db)):
    record = db.get(ImageProcessingHistory, history_id)
    if not record or record.operation_type not in PRESCRIPTION_TYPES or record.status != 'success' or not is_structured_result(record):
        raise HTTPException(status_code=400, detail='Invalid prescription history')
    data = json.loads(record.result_text)
    medicines = data['ocr'].get('medicines')
    if not isinstance(medicines, list) or len(medicines) >= 60:
        raise HTTPException(status_code=400, detail='Invalid medicine list or limit of 60 reached')
    if not item.confirmed_medicine_id:
        raise HTTPException(status_code=422, detail='Select a catalog product first')
    medicine = clean_medicine_names(item.model_dump())
    medicine.update(user_verified=True, needs_review=False, extraction_method='user', skip_product_matching=False)
    medicines = [*medicines, medicine]
    medicines = [clean_medicine_names(m) for m in medicines]
    data["ocr"]["medicines"] = medicines
    analysis = await run_in_threadpool(analyze_prescription_medicines, db, medicines, False)
    data['ocr']['medicines'] = medicines
    data['ocr']['needs_review'] = any(m.get('needs_review', not m.get('user_verified', False)) for m in medicines)
    data['ocr']['user_verified'] = all(m.get('user_verified', False) for m in medicines)
    for key in ('medicine_matching', 'interaction_analysis', 'interaction_explanation'):
        data[key] = analysis[key]
    data.pop('cross_prescription_analysis', None)
    record.result_text = json.dumps(data, ensure_ascii=False, default=str)
    record.result_summary = f'Updated prescription: {len(medicines)} medicines'
    db.commit()
    data['history_id'] = history_id
    return data
