# Hợp đồng API — mã nguồn nền
API JSON cùng origin, phiên qua cookie do server cấp. Không dùng farmId từ client làm căn cứ cấp quyền; actor lấy từ phiên. Bản mô tả theo routes và service của source cũ, không khẳng định khớp bản triển khai đa loài.
| Method | Path | Đầu vào / chức năng |
|---|---|---|
| POST | /api/register | farmCode, farmName, fullName, username, password; đăng ký |
| POST | /api/login | farmCode, username, password; đăng nhập |
| POST | /api/logout | JSON object; vô hiệu phiên |
| GET | /api/state | Cookie; trả state theo quyền |
| POST | /api/action | revision và action {type,payload}; cập nhật nghiệp vụ |
| POST | /api/staff | revision và trường nhân viên; sửa theo quyền |
| POST | /api/password | Mật khẩu cũ/mới, phiên hiện tại |
| POST | /api/worker-password | Đổi mật khẩu nhân viên theo quyền chủ trại |
| GET | /api/sample | Dữ liệu mẫu để trình diễn |
| POST | /api/sample-login | code; yêu cầu server cấu hình secret |
| POST | /api/sample-action | revision, action, cookie chỉnh mẫu |
| POST | /api/sample-logout | Kết thúc chỉnh mẫu |
## RPC action
Ví dụ JSON minh họa (không gửi đến server sản xuất):
```json
{"revision":1,"action":{"type":"task.toggle","payload":{"id":"demo-task-id"}}}
```
Danh sách action chi tiết và trường payload kiểm tra trong src/farm/model.mjs, operations.mjs, supplies.mjs. Các nhóm gồm đàn/chuồng, kho, sức khỏe, cho ăn, nhân viên, chấm công, tài chính, duyệt, lịch, cấu hình và sao lưu. ID phải tồn tại trong trại, validate miền giá trị; nhân viên bị hạn chế đàn được giao.
Response có data, revision và thông tin phiên tùy route; revision tăng khi cập nhật thành công. Không phải mọi thao tác được phép với mọi actor.
Mã lỗi: 400 input không hợp lệ; 401 chưa đăng nhập; 403 không có quyền/nguồn không hợp lệ; 404 tài nguyên không tồn tại; 409 revision cũ hoặc xung đột; 415 content type; 429 giới hạn thử; 503 chưa cấu hình dịch vụ. Lỗi JSON gồm message, mode tùy route. Cần kiểm chứng hợp đồng qua HTTP phiên bản triển khai.
