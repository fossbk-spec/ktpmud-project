# API Documentation — ThamThuoc v1.0

> ThamThuoc v1.0 — Nhóm 173820_n06. Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

Base URL local: `http://127.0.0.1:8000`; cloud: `https://thamthuoc-deploy.onrender.com`. Swagger: `/docs`, OpenAPI: `/openapi.json`. Danh sách dưới đây tổng hợp từ các bản mã nguồn được cung cấp, chưa đối chiếu OpenAPI của bản deploy cuối.

## 1. Danh sách endpoint
| Method | Path | Handler | Module |
| --- | --- | --- | --- |
| DELETE | `/api/v1/history/{history_id}` | delete_image_processing_history | ocr.py |
| DELETE | `/api/v1/profiles/{profile_id}` | delete_profile | profiles.py |
| DELETE | `/medicines/history/{history_id}` | delete_search_history | drug.py |
| GET | `/api/v1/drugs/suggest` | suggest_drugs | entry.py |
| GET | `/api/v1/history` | get_image_processing_history | ocr.py |
| GET | `/api/v1/history/{history_id}` | get_image_processing_history_detail | ocr.py |
| GET | `/api/v1/history/{history_id}/image` | get_image_processing_history_image | ocr.py |
| GET | `/api/v1/profiles` | list_profiles | profiles.py |
| GET | `/api/v1/profiles/{profile_id}` | get_profile | profiles.py |
| GET | `/api/v1/profiles/{profile_id}/interaction-check` | check_profile_interactions | profiles.py |
| GET | `/medicines` | get_medicines | drug.py |
| GET | `/medicines/history/list` | get_search_history | drug.py |
| GET | `/medicines/{medicine_id}` | get_medicine | drug.py |
| GET | `/medicines/{medicine_id}/detail-with-alternatives` | get_medicine_detail_with_alternatives | drug.py |
| PATCH | `/api/v1/history/{history_id}/profile` | assign_history_to_profile | profiles.py |
| PATCH | `/api/v1/profiles/{profile_id}` | update_profile | profiles.py |
| POST | `/api/v1/history/{history_id}/medicines/append` | append_history_medicine | profiles.py |
| POST | `/api/v1/history/{history_id}/reanalyze` | reanalyze_history | profiles.py |
| POST | `/api/v1/interactions/analyze` | analyze_without_saving | entry.py |
| POST | `/api/v1/interactions/check` | check_drug_interactions | interactions.py |
| POST | `/api/v1/interactions/check-multiple-prescriptions` | check_multiple_prescriptions | ocr.py |
| POST | `/api/v1/medicines/identify-by-image` | identify_medicine_by_image | ocr.py |
| POST | `/api/v1/ocr/scan` | scan_prescription | ocr.py |
| POST | `/api/v1/prescriptions/manual` | create_manual_prescription | entry.py |
| POST | `/api/v1/profiles` | create_profile | profiles.py |
| PUT | `/api/v1/history/{history_id}/medicines` | update_history_medicines | profiles.py |
| GET | `/health` | health check | main.py |

## 2. Tham số theo mã nguồn
### DELETE /api/v1/history/{history_id}

```python
delete_image_processing_history(history_id: int, db: Session=Depends(get_db))
```

### DELETE /api/v1/profiles/{profile_id}

```python
delete_profile(profile_id: int, delete_histories: bool=Query(False, description='true: xóa luôn các đơn (và ảnh) của hồ sơ; false: chỉ gỡ đơn khỏi hồ sơ'), db: Session=Depends(get_db))
```

### DELETE /medicines/history/{history_id}

```python
delete_search_history(history_id: int, db: Session=Depends(get_db))
```

### GET /api/v1/drugs/suggest

```python
suggest_drugs(q: str=Query(..., min_length=1, max_length=80, description='Chuỗi đang gõ'), limit: int=Query(10, ge=1, le=30), db: Session=Depends(get_db))
```

### GET /api/v1/history

```python
get_image_processing_history(skip: int=0, limit: int=20, operation_type: str=None, db: Session=Depends(get_db))
```

### GET /api/v1/history/{history_id}

```python
get_image_processing_history_detail(history_id: int, db: Session=Depends(get_db))
```

### GET /api/v1/history/{history_id}/image

```python
get_image_processing_history_image(history_id: int, db: Session=Depends(get_db))
```

### GET /api/v1/profiles

```python
list_profiles(db: Session=Depends(get_db))
```

### GET /api/v1/profiles/{profile_id}

```python
get_profile(profile_id: int, db: Session=Depends(get_db))
```

### GET /api/v1/profiles/{profile_id}/interaction-check

```python
check_profile_interactions(profile_id: int, days: int | None=Query(None, ge=0, le=3650, description='Chỉ so sánh đơn trong N ngày gần nhất (theo ngày kê đơn nếu đọc được, không thì ngày quét). 0 = tất cả. Mặc định theo CROSS_CHECK_DAYS (90).'), explain: bool=Query(False, description='true: thêm phần giải thích bằng Qwen (chậm). Mặc định tóm tắt do luật sinh.'), db: Session=Depends(get_db))
```

### GET /medicines

```python
get_medicines(skip: int=Query(0, ge=0), limit: int=Query(100, ge=1, le=1000), name: Optional[str]=Query(None, description='Tìm theo tên thuốc hoặc hoạt chất'), db: Session=Depends(get_db))
```

### GET /medicines/history/list

```python
get_search_history(skip: int=Query(0, ge=0), limit: int=Query(50, ge=1, le=500), db: Session=Depends(get_db))
```

### GET /medicines/{medicine_id}

```python
get_medicine(medicine_id: int, db: Session=Depends(get_db))
```

### GET /medicines/{medicine_id}/detail-with-alternatives

```python
get_medicine_detail_with_alternatives(medicine_id: int, db: Session=Depends(get_db))
```

### PATCH /api/v1/history/{history_id}/profile

```python
assign_history_to_profile(history_id: int, body: ProfileAssign, db: Session=Depends(get_db))
```

### PATCH /api/v1/profiles/{profile_id}

```python
update_profile(profile_id: int, body: ProfileCreate, db: Session=Depends(get_db))
```

### POST /api/v1/history/{history_id}/medicines/append

```python
append_history_medicine(history_id: int, item: MedicineEdit, db: Session=Depends(get_db))
```

### POST /api/v1/history/{history_id}/reanalyze

```python
reanalyze_history(history_id: int, db: Session=Depends(get_db))
```

### POST /api/v1/interactions/analyze

```python
analyze_without_saving(body: QuickCheck, ai_explain: bool=Query(False), db: Session=Depends(get_db))
```

### POST /api/v1/interactions/check

```python
check_drug_interactions(payload: InteractionCheckRequest, db: Session=Depends(get_db))
```

### POST /api/v1/interactions/check-multiple-prescriptions

```python
check_multiple_prescriptions(history_ids: list[int]=Body(..., embed=True), db: Session=Depends(get_db))
```

### POST /api/v1/medicines/identify-by-image

```python
identify_medicine_by_image(file: UploadFile=File(...), db: Session=Depends(get_db))
```

### POST /api/v1/ocr/scan

```python
scan_prescription(file: UploadFile=File(...), profile_id: int | None=Form(None, description='Hồ sơ người dùng thuốc: nếu có, đơn được lưu vào hồ sơ và so sánh tương tác với các đơn cũ.'), llm: str | None=Form(None, description='Chế độ AI: off (mặc định, chỉ luật + từ điển) | fallback (AI khi văn bản quá lỗi) | on (luôn dùng AI, chậm).'), ai_explain: bool | None=Form(None, description='true: thêm phần giải thích bằng Qwen (chậm). Mặc định giải thích do luật sinh.'), db: Session=Depends(get_db))
```

### POST /api/v1/prescriptions/manual

```python
create_manual_prescription(body: ManualPrescription, ai_explain: bool=Query(False, description='true: thêm phần giải thích bằng Qwen (chậm)'), db: Session=Depends(get_db))
```

### POST /api/v1/profiles

```python
create_profile(body: ProfileCreate, db: Session=Depends(get_db))
```

### PUT /api/v1/history/{history_id}/medicines

```python
update_history_medicines(history_id: int, body: MedicinesUpdate=Body(...), explain: bool=Query(False, description='true: thêm phần giải thích bằng Qwen (chậm)'), db: Session=Depends(get_db))
```

## 3. Ví dụ sử dụng
```powershell
$base = "http://127.0.0.1:8000"
Invoke-RestMethod "$base/health"
Invoke-RestMethod "$base/medicines?name=paracetamol"
Invoke-RestMethod "$base/api/v1/drugs/suggest?q=para"
```
```http
POST /api/v1/profiles
Content-Type: application/json

{"name":"Ho so demo"}
```
```http
POST /api/v1/interactions/check-multiple-prescriptions
Content-Type: application/json

{"history_ids":[1,2]}
```
ID chỉ là ví dụ, cần thay bằng ID thử nghiệm thực tế. Scan và identify sử dụng multipart/form-data với trường `file`. Không gửi ảnh bệnh nhân thật.

## 4. Xử lý phản hồi
HTTP 2xx: thành công; 404: tài nguyên không tồn tại nếu handler quy định; 422: lỗi validation FastAPI; 5xx: lỗi xử lý/dịch vụ. Schema và mã cụ thể xem Swagger. Không giả định mọi endpoint có cùng envelope JSON. Không có xác thực hoàn chỉnh trên demo.


## Bổ sung về bản v1.1

Các API nghiệp vụ dùng header `X-Client-Token` với token ngẫu nhiên của phiên trình duyệt; không cần tài khoản đăng nhập, nhưng yêu cầu token hợp lệ theo chính sách backend. `/health`, `/docs`, `/openapi.json` có thể dùng để kiểm tra và xem hợp đồng API. Xem [OpenAPI của mã nguồn thử nghiệm](openapi.json) và [hướng dẫn](OpenAPI_Guide.md) để đối chiếu hợp đồng hiện tại; mẫu v1.0 phía trên có tính lịch sử. Không đưa token thực vào tài liệu công khai.
