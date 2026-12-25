# Đặc Tả Thiết Kế API (API Specification) — ke_hoach_hoc_tap_173820_n19

- **Tệp OpenAPI 3.0.3 chuẩn:** `report/OPENAPI_SPEC.yaml`
- **Tệp cài đặt Backend:** `src/server.js` (Express.js)

---

## 1. Danh mục 27 Endpoint REST API

Hệ thống cung cấp **27 endpoint** dưới tiền tố `/api` (cùng route `GET /` trả về trang chủ `index.html`):

| Nhóm | Endpoint | Phương thức | Mục đích |
|---|---|---|---|
| **Health, Bootstrap & Sync** | `/api/health`, `/api/bootstrap`, `/api/restore` | `GET`, `POST` | Kiểm tra trạng thái, tải dữ liệu khởi tạo và khôi phục SQLite |
| **Auth** | `/api/auth/login`, `/api/auth/google` | `POST` | Đăng nhập thường (`scrypt`) và Google OAuth (`credential` token) |
| **Users & Classes** | `/api/users`, `/api/users/:id`, `/api/classes`, `/api/classes/:id` | `POST`, `PUT`, `DELETE` | Quản lý tài khoản, duyệt lớp, quản lý lớp học |
| **Groups & Tasks** | `/api/groups`, `/api/groups/:id`, `/api/groups/:id/join`, `/api/groups/:id/transfer-leader`, `/api/tasks`, `/api/tasks/:id` | `POST`, `PUT`, `DELETE` | Quản lý nhóm, tự tham gia nhóm, chuyển nhóm trưởng và Kanban |
| **Reports, Products & Grades** | `/api/reports`, `/api/reports/:id`, `/api/products`, `/api/products/:id`, `/api/grades` | `POST`, `PUT` | Nộp & chấm báo cáo tuần, sản phẩm cuối kỳ, điểm tổng kết |
| **Demo 2-Way** | `/api/demos`, `/api/demos/comments` | `POST` | Gắn link Demo và trao đổi sửa lỗi hai chiều |
| **Upload** | `/api/upload` | `POST` | Tải tối đa 10 tệp (`.docx`, `.pptx`, `.pdf`, `.xlsx`, `.zip`, `.rar`) qua Multer |

---

## 2. Chi tiết 3 Endpoint trọng tâm (Request / Response / Mã lỗi)

### 2.1. `POST /api/auth/google`
- **Mục đích:** Xác thực người dùng từ Google Identity Services. Máy chủ gửi `credential` lên Google `tokeninfo` để xác minh chữ ký và trạng thái `email_verified`, sau đó **chỉ so khớp chính xác** `email` hoặc `original_email` (bỏ khoảng trắng, không phân biệt hoa thường). Nếu khớp tài khoản trong lớp thì cho vào thẳng lớp; nếu không khớp thì tạo tài khoản chờ duyệt (`role = sinhvien`, `classId = null`, mật khẩu ngẫu nhiên).
- **Request:** `{"credential": "<Google ID token>"}`
- **Response (`200 OK`):** `{"success": true, "user": {"id": "u_...", "role": "sinhvien", "classId": "c1", "lastLogin": "2026-12-15T..."}, "token": "3a85cb8b..."}`
- **Mã lỗi:** `400` (thiếu `credential`), `401` (token sai, hết hạn, email chưa xác thực hoặc sai Client ID), `502` (không kết nối được máy chủ xác thực Google), `500` (lỗi máy chủ).

### 2.2. `POST /api/demos/comments`
- **Mục đích:** Lưu nhận xét hoặc báo cáo sửa lỗi hai chiều giữa Giảng viên và Nhóm trưởng, đồng thời cập nhật trạng thái Demo (`need_fix`, `updated`, `approved`). Yêu cầu xác thực Bearer token.
- **Request:** `{"groupId": "g_nh_m_19", "content": "Đã sửa giao diện", "actionType": "fixed_report", "newStatus": "updated"}`
- **Response (`200 OK`):** `{"success": true, "updatedAt": 1796000000000}`
- **Mã lỗi:** `400` (thiếu `groupId`/`content`, sai `groupId` hoặc nhóm chưa gắn link Demo), `401` (chưa đăng nhập hoặc token hết hạn), `403` (không phải giảng viên hoặc thành viên của nhóm), `500` (lỗi CSDL).

### 2.3. `POST /api/upload`
- **Mục đích:** Tiếp nhận tối đa 10 tệp đính kèm (`multipart/form-data`), kiểm tra whitelist đuôi tệp và giới hạn dung lượng. Yêu cầu xác thực Bearer token.
- **Response (`200 OK`):** `{"success": true, "files": [{"originalName": "BaoCao.docx", "size": 102400, "path": "/uploads/1796...-BaoCao.docx", "type": "docx"}]}`
- **Mã lỗi:** `400` (chưa chọn tệp hoặc sai định dạng cho phép), `401` (chưa đăng nhập hoặc token hết hạn), `500` (lỗi ghi đĩa).

---

## 3. Hạn chế API hiện tại (Nợ kỹ thuật đã nhận diện)
- API dữ liệu yêu cầu Bearer token và kiểm tra vai trò; token lưu trong RAM nên khởi động lại máy chủ phải đăng nhập lại; chưa phân trang (`pagination`) vì quy mô mỗi lớp dưới `100` bản ghi.
