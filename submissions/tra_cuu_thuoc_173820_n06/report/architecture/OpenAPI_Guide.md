# OpenAPI / Swagger — ThamThuoc v1.1

| Thông tin | Nội dung |
|---|---|
| Nhóm | 173820_n06 |
| Ngày xuất | 16/12/2026 |
| API | FastAPI, version 2.1.0 |
| Đặc tả | OpenAPI 3.1.0, 24 đường dẫn, 28 thao tác HTTP, 12 schema thành phần |
| File đặc tả | [openapi.json](openapi.json) |
| Backend online (theo báo cáo nhóm) | https://thamthuoc-deploy.onrender.com |
| Swagger UI | https://thamthuoc-deploy.onrender.com/docs |
| OpenAPI trực tuyến | https://thamthuoc-deploy.onrender.com/openapi.json |

## 1. Nguồn đặc tả và cách tạo lại

File JSON đi kèm được xuất trực tiếp từ `GET /openapi.json` của FastAPI khi import mã nguồn backend đã dùng để chuẩn bị bộ test ngày 16/12/2026. HTTP 200 tại `/openapi.json` và `/docs` đã được kiểm tra cục bộ bằng FastAPI TestClient; JSON đọc được và mọi tham chiếu nội bộ `$ref` đều trỏ đến schema tồn tại. Môi trường xuất dùng SQLite tạm, vô hiệu hóa đọc .env và gọi mạng; không chứa dữ liệu bệnh nhân hoặc khóa API.

Từ thư mục backend, sau khi đã cài dependency và cấu hình môi trường theo README, chạy:

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Mở Swagger UI: http://127.0.0.1:8000/docs

Từ terminal khác, xuất file:

```powershell
Invoke-WebRequest http://127.0.0.1:8000/openapi.json -OutFile openapi.json
```

Để đảm bảo bản chấm đúng commit cuối, chạy lại các bước trên từ chính mã nguồn đã nộp. Bản xuất ở đây chưa xác minh SHA của website trực tuyến trùng với commit nộp cuối.

## 2. Danh sách API

| Nhóm | Method và path | Chức năng |
|---|---|---|
| System | GET /health | Kiểm tra trạng thái hệ thống và CSDL |
| Medicines | GET /medicines | Tra cứu thuốc |
| Medicines | GET /medicines/{medicine_id} | Chi tiết thuốc |
| Medicines | GET /medicines/{medicine_id}/detail-with-alternatives | Chi tiết và thuốc cùng hoạt chất |
| Medicines | GET /medicines/history/list | Lịch sử tra cứu |
| Medicines | DELETE /medicines/history/{history_id} | Xóa lịch sử tra cứu |
| Suggestions | GET /api/v1/drugs/suggest | Gợi ý khi nhập tên |
| OCR | POST /api/v1/ocr/scan | Nhận diện và phân tích ảnh đơn |
| OCR | POST /api/v1/medicines/identify-by-image | Nhận diện ảnh bao bì |
| Manual | POST /api/v1/prescriptions/manual | Nhập đơn thủ công, phân tích và lưu |
| Interaction | POST /api/v1/interactions/check | Kiểm tra theo danh sách ID sản phẩm |
| Interaction | POST /api/v1/interactions/analyze | Kiểm tra nhanh, không lưu đơn |
| Interaction | POST /api/v1/interactions/check-multiple-prescriptions | Kiểm tra tương tác liên đơn |
| History | GET /api/v1/history | Danh sách lịch sử phân tích |
| History | GET /api/v1/history/{history_id} | Chi tiết một bản ghi |
| History | GET /api/v1/history/{history_id}/image | Ảnh của bản ghi thuộc phiên |
| History | DELETE /api/v1/history/{history_id} | Xóa bản ghi phân tích |
| History | PUT /api/v1/history/{history_id}/medicines | Cập nhật danh sách thuốc |
| History | POST /api/v1/history/{history_id}/medicines/append | Thêm thuốc |
| History | POST /api/v1/history/{history_id}/reanalyze | Phân tích lại |
| History | PATCH /api/v1/history/{history_id}/profile | Gán/bỏ gán đơn vào hồ sơ |
| AI | POST /api/v1/history/{history_id}/disease-hint | Gợi ý nhóm chỉ định, không chẩn đoán |
| Profiles | GET /api/v1/profiles | Danh sách hồ sơ |
| Profiles | POST /api/v1/profiles | Tạo hồ sơ |
| Profiles | GET /api/v1/profiles/{profile_id} | Chi tiết hồ sơ |
| Profiles | PATCH /api/v1/profiles/{profile_id} | Cập nhật hồ sơ |
| Profiles | DELETE /api/v1/profiles/{profile_id} | Xóa hồ sơ |
| Profiles | GET /api/v1/profiles/{profile_id}/interaction-check | Rà soát tương tác các đơn thuộc hồ sơ |

Endpoint `GET /` là root giới thiệu API, được khai báo `include_in_schema=False` nên không được tính trong 28 thao tác.

## 3. Phiên trình duyệt và cách kiểm tra

Ứng dụng không yêu cầu đăng nhập. Tuy nhiên, các endpoint sử dụng dependency `get_db` yêu cầu header `X-Client-Token` có đúng 64 ký tự hex chữ thường. Backend lưu SHA-256 của token để phân tách bản ghi theo phiên. Đây không phải tài khoản đăng nhập hay cơ chế xác thực đầy đủ.

Token được đọc từ đối tượng Request trong `database/database.py`, nên FastAPI không tự đưa header này vào OpenAPI sinh tự động. `/health`, `/docs` và `/openapi.json` không cần token. Các API nghiệp vụ có thể trả 401 nếu thiếu/sai token. Không dùng token của người khác hoặc token thật trong repository.

Ví dụ thử cục bộ bằng PowerShell (tạo token mới riêng cho phiên thử):

```powershell
$base = "http://127.0.0.1:8000"
$token = python -c "import secrets; print(secrets.token_hex(32))"
$headers = @{"X-Client-Token" = $token}
Invoke-RestMethod "$base/health"
Invoke-RestMethod "$base/medicines?name=Paracetamol&limit=5" -Headers $headers
Invoke-RestMethod "$base/api/v1/profiles" -Headers $headers
```

Thử khai báo dữ liệu tổng hợp; không gửi đơn thuốc thật, thông tin cá nhân hoặc khóa API. API nhận ảnh dùng multipart/form-data; phần body, query/path parameter và schema request có trong JSON. Mã 400/401/404/413/422/500/503 có thể được trả tùy endpoint và trường hợp lỗi; xem mã nguồn và báo cáo test để xác định chính xác.

## 4. Giới hạn và minh chứng

- OpenAPI file giữ nguyên output FastAPI, không tự thêm schema response hoặc endpoint chưa có. Các response JSON thành công hiện chưa được định kiểu chi tiết bằng response model; cần đối chiếu API documentation và kiểm thử.
- [Đặc tả API diễn giải](api_documentation.md) và [Báo cáo kiểm thử](../Test_Report_Final.md).
- [Test OpenAPI/Health (BE01–BE02)](../../src/backend/tests/test_catalog.py), [test OCR/AI (BE30–BE40)](../../src/backend/tests/test_ocr_ai.py).
- [Log pytest](../evidence/backend/pytest_after.txt) và [RTM](../RTM.md).
- Kết quả xác nhận đặc tả được sinh từ mã, không chứng minh tất cả endpoint chạy thành công ở môi trường production. ThamThuoc chỉ hỗ trợ tra cứu và rà soát thông tin; không xác nhận sự an toàn của đơn thuốc và không thay chuyên gia y tế.
