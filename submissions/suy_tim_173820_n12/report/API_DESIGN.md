# Thiết kế API — CRE-HINT

Hợp đồng đầy đủ: [`openapi.yaml`](openapi.yaml) (OpenAPI 3.0.3, 55 thao tác). Danh sách path trong spec được so tự động với các `app.get/post/put/delete` trong [`server.js`](../src/backend/server.js) và khớp 55/55; spec hợp lệ theo `openapi-spec-validator`. Xem nhanh: dán tệp vào https://editor.swagger.io.

## Quy ước chung

| Chủ đề | Quy ước | Ghi chú tự đánh giá |
|---|---|---|
| URI | Danh từ số nhiều theo tài nguyên: `/api/visits`, `/api/visits/{id}`, tài nguyên con `/api/visits/{id}/lab-orders` | Hành động nghiệp vụ dùng động từ con (`/check-in`, `/publish`, `/call`) vì là chuyển trạng thái, không phải CRUD |
| Phương thức | GET đọc; POST tạo hoặc chuyển trạng thái; PUT thay nội dung; DELETE xoá | Chưa dùng PATCH; một số PUT thực chất là cập nhật một phần |
| Định dạng | JSON, khoá request camelCase; response lượt khám trả nguyên tên cột snake_case | Không nhất quán camelCase/snake_case giữa các response (nợ kỹ thuật) |
| Xác thực | `Authorization: Bearer <JWT>`; 401 thiếu/sai token, 403 sai vai trò | Mọi route trừ health/register/login |
| Lỗi | `{ "message": "..." }` tiếng Việt; 400 dữ liệu sai, 404 không có, 409 xung đột trạng thái, 500 lỗi server | Chưa có mã lỗi máy đọc được (`code`) |
| Idempotency | Ghi liều thuốc, duyệt khối AI, lịch bác sĩ theo thứ, ngày nghỉ: upsert theo khoá tự nhiên. Tiếp nhận: gọi lần hai trả 409. Công bố: gọi lại không hỏng dữ liệu nhưng tạo thêm phiên bản và thông báo | Chưa hỗ trợ header `Idempotency-Key` |
| Phân trang | Chưa có; giới hạn cứng (thông báo 30, lịch hẹn 50, ICD-10 20) | Cần `?limit&cursor` cho `/api/patients` khi dữ liệu lớn |
| Phiên bản | Chưa đánh số; thay đổi phá vỡ sẽ đi `/api/v2` | SPA và API deploy cùng nhau nên chưa cần |

## Ba endpoint được bảo vệ chi tiết

### 1. `POST /api/visits/{id}/check-in` — tiếp nhận, đo sinh hiệu, cấp số

- **Vì sao POST trên tài nguyên con:** đây là chuyển trạng thái `registered → waiting` kèm tạo bản ghi `vitals`, không phải thay toàn bộ lượt khám (PUT) hay sửa một trường (PATCH).
- **Request:**
  ```json
  { "doctorId": 1, "room": "Phòng khám Tim mạch 01",
    "vitals": { "weight": 62, "systolic": 135, "diastolic": 85, "heartRate": 88, "spo2": 96, "dyspnea": true } }
  ```
- **Response 200:** `{ "visit": { "id": 12, "status": "waiting", "queue_number": 1, "doctor_id": 1, "peopleAhead": 0, ... } }`
- **Lỗi:** 400 sinh hiệu sai hoặc thiếu bác sĩ; 401; 403 không phải nhân viên y tế; 404 không có lượt; **409 lượt đã tiếp nhận** (kể cả khi hai quầy bấm cùng lúc, nhờ `UPDATE ... WHERE status = 'registered'`).
- **Mã:** [server.js#L557](../src/backend/server.js#L557) · **Bảng:** `visits`, `vitals` · **Test:** TC-API-06, TC-API-07, TC-02, TC-07.

### 2. `GET /api/visits/mine` — bệnh nhân xem lượt khám (Privacy Gate)

- **Vì sao `/mine` thay vì `/api/visits?patientId=`:** danh tính lấy từ token, không nhận tham số; bệnh nhân không thể đổi id để xem lượt của người khác (tránh IDOR).
- **Response 200:** mảng `PatientVisit`; khi `result_status = draft` các trường `exam_notes`, `result_text`, `prescription`, `follow_up_at` là `null`, `prescription_items` rỗng. Có `queue_number`, `peopleAhead`, `doctor_name`.
- **Lỗi:** 401, 403 (vai trò khác bệnh nhân).
- **Mã:** [server.js#L314](../src/backend/server.js#L314), `publicVisit` [#L58](../src/backend/server.js#L58) · **Bảng:** `visits`, `prescription_items`, `users` · **Test:** TC-API-08, TC-06.

### 3. `PUT /api/visits/{id}/ai-review/{block}` — bác sĩ duyệt một khối gợi ý AI

- **Vì sao PUT:** thay quyết định của bác sĩ cho một khối (`diagnosis | lab_test | treatment | med_safety`), gọi lại với cùng nội dung cho cùng kết quả: idempotent theo `UNIQUE(ai_support_id, block)` + `ON CONFLICT DO UPDATE`.
- **Request:** `{ "decision": "rejected", "text": "Theo dõi thêm", "reason": "Huyết áp ổn định" }`; `edited` cần `text`; `rejected` cần `text` và `reason`; `edited` với nội dung giống hệt gợi ý được lưu thành `accepted`.
- **Response 200:** `{ aiSupport: { review_status: "pending|accepted|adjusted|rejected", ... }, blockReviews: [...] }`. Văn bản gốc của AI không bị ghi đè.
- **Lỗi:** 400 khối hoặc quyết định sai, thiếu lý do; 403; 404 chưa chạy AI.
- **Mã:** [server.js#L454](../src/backend/server.js#L454) · **Bảng:** `ai_support`, `ai_block_reviews` · **Test:** TC-API-09, TC-04.

### (Thêm) `PUT /api/patients/{userId}/profile` — ví dụ lỗi thiết kế đã sửa

Bản trước không gắn `authenticateToken`: bất kỳ ai biết `userId` (số tăng dần) đều sửa được ngày sinh, điện thoại, địa chỉ của bệnh nhân. Sửa ở PR #2: cần token, vai trò `patient|doctor|receptionist`, bệnh nhân chỉ sửa được hồ sơ của mình (403). Test hồi quy TC-API-04.

## Khớp với mô hình dữ liệu

| Tài nguyên API | Bảng | Ghi chú |
|---|---|---|
| `/api/visits/*` | `visits` (+ `vitals`, `visit_versions`, `notifications`) | Lượt khám là trục trung tâm, khớp ERD |
| `/api/visits/{id}/ai-*` | `hospital_data`, `ai_support`, `ai_block_reviews` | Một lượt có thể chạy AI nhiều lần; API luôn làm việc với lần mới nhất |
| `/api/medications/*` | `patient_medications`, `medication_doses` | Bệnh nhân chỉ thấy phác đồ đã công bố |
| `/api/patients/*` | `users` + `patients` | `userId` trong path là `users.id`, không phải `patients.id` (dễ nhầm, đã ghi trong spec) |
