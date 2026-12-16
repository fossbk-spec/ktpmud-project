# Đặc Tả Thiết Kế API (API Specification) — ke_hoach_hoc_tap_173820_n19

- **Tệp OpenAPI 3.0.3 chuẩn:** `report/OPENAPI_SPEC.yaml`
- **Tệp cài đặt Backend:** `src/server.js` (Express.js)

---

## 1. Danh mục các nhóm Endpoint chính

| Nhóm | Endpoint tiêu biểu | Phương thức | Mục đích |
|---|---|---|---|
| **Bootstrap & Sync** | `/api/bootstrap`, `/api/restore` | `GET`, `POST` | Tải dữ liệu đồng bộ và tự khôi phục SQLite |
| **Auth** | `/api/auth/login`, `/api/auth/google` | `POST` | Đăng nhập thường và Google OAuth tự đối chiếu lớp |
| **Users & Classes** | `/api/users`, `/api/users/:id`, `/api/classes` | `POST`, `PUT`, `DELETE` | Quản lý tài khoản, duyệt lớp, xóa tài khoản |
| **Groups & Tasks** | `/api/groups`, `/api/tasks`, `/api/tasks/:id` | `POST`, `PUT`, `DELETE` | Quản lý nhóm dự án và bảng Kanban |
| **Reports & Grades** | `/api/reports`, `/api/products`, `/api/grades` | `POST`, `PUT` | Nộp & chấm báo cáo tuần, sản phẩm, điểm tổng kết |
| **Demo 2-Way** | `/api/demos`, `/api/demos/comments` | `POST` | Gắn link Demo và trao đổi sửa lỗi hai chiều |
| **Upload** | `/api/upload` | `POST` | Tải tệp `.docx`, `.pptx`, `.pdf`, `.xlsx` qua Multer |

---

## 2. Chi tiết 3 Endpoint trọng tâm (Request / Response / Mã lỗi)

### 2.1. `POST /api/auth/google`
- **Mục đích:** Xác thực người dùng từ Google Identity Services, tự đối chiếu với danh sách lớp đã import theo thứ tự: `original_email`/`email` → tiền tố/`mssv` → họ tên chuẩn hóa (`normalizeName`). Nếu khớp tài khoản trong lớp, ghi nhận `last_login` và cho vào thẳng lớp; nếu chưa khớp, tạo tài khoản chờ duyệt.
- **Request:** `{"email": "user1@example.com", "name": "Nguyen Van A"}`
- **Response (`200 OK`):** `{"success": true, "user": {"id": "u_...", "role": "sinhvien", "classId": "c1", "lastLogin": "2026-12-15T..."}}`
- **Mã lỗi:** `400` (thiếu email), `500` (lỗi truy vấn CSDL).

### 2.2. `POST /api/demos/comments`
- **Mục đích:** Lưu nhận xét hoặc báo cáo sửa lỗi hai chiều giữa Giảng viên và Nhóm trưởng, đồng thời cập nhật trạng thái Demo (`need_fix`, `updated`, `approved`).
- **Request:** `{"groupId": "g_nh_m_19", "authorId": "u3", "authorRole": "nhomt", "content": "Đã sửa giao diện", "actionType": "fixed_report", "newStatus": "updated"}`
- **Response (`200 OK`):** `{"success": true, "updatedAt": 1796000000000}`
- **Mã lỗi:** `400` (thiếu `groupId` hoặc `content`), `500` (lỗi CSDL).

### 2.3. `POST /api/upload`
- **Mục đích:** Tiếp nhận tối đa 10 tệp đính kèm (`multipart/form-data`), kiểm tra whitelist đuôi tệp và giới hạn dung lượng.
- **Response (`200 OK`):** `{"success": true, "files": [{"originalName": "BaoCao.docx", "size": 102400, "path": "/uploads/1796...-BaoCao.docx", "type": "docx"}]}`
- **Mã lỗi:** `400` (chưa chọn tệp hoặc sai định dạng cho phép), `500` (lỗi ghi đĩa).

---

## 3. Hạn chế API hiện tại (Nợ kỹ thuật đã nhận diện)
- Các endpoint CRUD nội bộ chưa áp dụng JWT middleware phía server và chưa phân trang (`pagination`) vì quy mô dữ liệu mỗi lớp dưới `100` bản ghi. Đây là hạng mục ưu tiên nâng cấp khi mở rộng hệ thống ra quy mô toàn trường.
