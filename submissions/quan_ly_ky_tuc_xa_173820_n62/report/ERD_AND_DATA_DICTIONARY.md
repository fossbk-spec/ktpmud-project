# ERD & DATA DICTIONARY — Hệ thống Quản lý Ký túc xá B5 HUST

- **Phiên bản:** `v1.0` (`2026-12-20`)
- **Nhóm:** `173820_n62` (`CS-12`)
- **Nguồn đối chiếu thực tế:** `src/backend/seedData.js`, `src/backend/store.js`, `src/backend/audit.js`, `src/backend/server.js`.
- **Lưu trữ thực tế ở MVP:** Tệp JSON nguyên tử (`data/db.json`, ghi qua file tạm `.tmp` + `fs.renameSync`) và nhật ký Audit Trail dạng JSONL (`data/audit.jsonl`), tuân thủ 100% Zero PII/PHI.

---

## 1. Sơ đồ ERD (7 thực thể cốt lõi + `audit_logs`)

```mermaid
erDiagram
    MANAGER_ACCOUNT ||--o{ REPAIRS : "tiep_nhan_xu_ly"
    MANAGER_ACCOUNT ||--o{ FEEDBACKS : "phan_hoi"
    MANAGER_ACCOUNT ||--o{ NOTICES : "dang_tai"
    ROOMS ||--o{ STUDENTS : "bo_tri_luu_tru"
    ROOMS ||--o{ BILLS : "phat_sinh_hoa_don"
    ROOMS ||--o{ REPAIRS : "bao_hong_csvc"
    STUDENTS ||--o{ REPAIRS : "gui_yeu_cau"
    STUDENTS ||--o{ FEEDBACKS : "gui_phan_anh"

    MANAGER_ACCOUNT {
        string username PK
        string password_hash "scrypt; backend-only"
        string password_salt "random 16-byte salt; backend-only"
        string email UK
        string name
        string role "manager"
    }

    ROOMS {
        string id PK "VD: B5-101..B5-306"
        int floor "1..3"
        string type "Phong 4/6/8 nguoi"
        int capacity "> 0"
        string status "Con trong | Da day | Dang bao tri"
        string assets "Danh muc CSVC"
    }

    STUDENTS {
        string mssv PK "VD: SV_DEMO_001"
        string username UK
        string password_hash "scrypt; backend-only"
        string password_salt "random 16-byte salt; backend-only"
        string name
        string className
        string room FK "nullable -> rooms.id"
        string phone
        string email UK
        string status "Dang o | Cho duyet tra phong | Da tra phong"
    }

    BILLS {
        string id PK "VD: HD1001"
        string room FK "-> rooms.id"
        string month "MM/YYYY (unique voi room)"
        number roomFee ">= 0"
        number utilFee ">= 0"
        number electricityFee "tuy chon, >= 0"
        number waterFee "tuy chon, >= 0"
        string status "Chua thanh toan | Cho xac nhan | Da thanh toan"
        string paidAt "ISO timestamp | null"
    }

    REPAIRS {
        string id PK "VD: SC001"
        string room FK "-> rooms.id"
        string asset "Thiet bi / hang muc"
        string desc "Toi thieu 10 ky tu (/api/v1)"
        string image "Base64 data URL jpg/png/webp <= 2MB"
        string reporter "Ten (MSSV)"
        string date "DD/MM/YYYY"
        string status "Dang cho | Dang xu ly | Da hoan thanh | Tu choi"
        string reply "Phan hoi BQL"
    }

    FEEDBACKS {
        string id PK "VD: PA001"
        string student "Ten (MSSV)"
        string category "FEEDBACK | COMPLAINT | CHECKOUT_REQUEST"
        string title
        string content
        string date "DD/MM/YYYY"
        string status "Cho xu ly | Da tiep nhan | Da giai quyet"
        string response "Phan hoi BQL"
    }

    NOTICES {
        string id PK "VD: TB001"
        string title
        string target "Toan bo KTX B5 | Ma phong"
        string priority "NORMAL | IMPORTANT | URGENT"
        string content
        string date "DD/MM/YYYY"
    }

    AUDIT_LOGS {
        int id PK "auto-increment"
        string timestamp "ISO-8601 UTC"
        string actor
        string role
        string action "LOGIN | RBAC_DENIED | SYNC_ROLLBACK..."
        string resource
        string outcome "SUCCESS | DENIED | FAILED"
        string detail
    }
```

---

## 2. Data Dictionary chi tiết

| Thực thể (JSON key / API) | Khóa chính (PK) | Khóa ngoại / Quan hệ | Ràng buộc nghiệp vụ & Validation | Ánh xạ API `/api/v1` |
|---|---|---|---|---|
| `managerAccount` (1 object ở `store.db`) | `username` | 1–N với xử lý sửa chữa, phản ánh, bảng tin | `password_hash` dùng scrypt cùng salt riêng; mật khẩu/hash/salt không được gửi về client. Email reset tự động chưa cấu hình. | `/api/v1/auth/*` |
| `rooms` (array, 18 bản ghi seed) | `id` (`B5-101`..`B5-306`) | 1–N với `students`, `bills`, `repairs` | `capacity > 0` và `capacity >= current_occupancy`; `status` tự đồng bộ `Đã đầy`/`Còn trống` qua `sortAndSyncRoomsStudents()` (trừ `Đang bảo trì`). | `room_id`, `room_name`, `current_occupancy`, `monthly_fee`, `facilities_note`, `status` (`AVAILABLE`/`FULL`/`MAINTENANCE`) |
| `students` (array, 100 bản ghi seed) | `mssv` (`SV_DEMO_001`..`100`) | N–1 với `rooms` qua `room` | `username`, `email` không trùng; email đúng regex; SĐT 10 số bắt đầu bằng `0` (khi truyền qua `/api/v1/students/import`); không vượt `room.capacity`; password hash/salt chỉ lưu ở backend. | `student_id`, `full_name`, `class_name`, `room_id`, `stay_status`; **không trả mật khẩu/hash/salt** |
| `bills` (array, 3 bản ghi seed) | `id` (`HD1001`..) | N–1 với `rooms` qua `room` | Cặp `(room, billing_period)` là **duy nhất** (`HTTP 409` nếu trùng); mọi khoản phí `>= 0`; tổng tiền VietQR `> 0`; SV chỉ được chuyển `Chưa thanh toán` → `Chờ xác nhận`, **cấm** tự đổi sang `Đã thanh toán` (`HTTP 403`). | `bill_id`, `room_id`, `billing_period` (`YYYY-MM`), `room_fee`, `electricity_fee`, `water_fee`, `total_amount`, `payment_status` (`UNPAID`/`PENDING_VERIFY`/`PAID`) |
| `repairs` (array, 2 bản ghi seed) | `id` (`SC001`..) | N–1 với `rooms` qua `room` | `description` tối thiểu 10 ký tự (`/api/v1`); ảnh chỉ nhận `jpeg`/`jpg`/`png`/`webp` (`HTTP 415`), tối đa 2 MB (`HTTP 413`); đóng phiếu `DONE` bắt buộc `manager_reply >= 5` ký tự. | `repair_id`, `room_id`, `category`, `description`, `image_data`, `status` (`NEW`/`IN_PROGRESS`/`DONE`/`REJECTED`), `manager_reply` |
| `feedbacks` (array, 1 bản ghi seed) | `id` (`PA001`..) | Tham chiếu `student` (tên + MSSV) | `category` thuộc `FEEDBACK` / `COMPLAINT` / `CHECKOUT_REQUEST`; `title`, `content` không rỗng; phản hồi của sinh viên được lọc theo MSSV ở cả API đồng bộ và REST API. | `feedback_id`, `category`, `title`, `content`, `status` (`PENDING`/`REVIEWED`/`RESOLVED`), `manager_reply` |

| `notices` (array, 1 bản ghi seed) | `id` (`TB001`..) | Đăng bởi `manager` | `priority` thuộc `NORMAL` / `IMPORTANT` / `URGENT`; `target` là toàn tòa hoặc mã phòng. | `notice_id`, `title`, `content`, `target_scope`, `priority` |
| `audit_logs` (`data/audit.jsonl`) | `id` (tăng dần) | Ghi độc lập append-only | Tối đa 1.000 bản ghi gần nhất giữ trong RAM; lưu bền vững dạng JSONL; chỉ `manager` được đọc/xuất CSV (`HTTP 403` với SV). | `/api/audit-logs`, `/api/audit-logs/export` |

---

**Credential và backup:** API dữ liệu thông thường loại bỏ mật khẩu, hash và salt. Endpoint backup toàn bộ chỉ dành cho quản lý và giữ `password_hash`/`password_salt` để restore đăng nhập; file backup cần được bảo vệ như bí mật.

## 3. Bảo vệ thiết kế quan hệ & Trade-off

### 3.1 Quan hệ trọng tâm: `ROOMS (1) ──< (N) STUDENTS` & `ROOMS (1) ──< (N) BILLS`
- **Tránh dư thừa & bất nhất:** Trạng thái `Đã đầy` / `Còn trống` và sĩ số `current_occupancy` **không** lưu cứng để tránh lệch giữa hai bảng khi thêm/chuyển/trả phòng; thay vào đó `sortAndSyncRoomsStudents()` trong `src/backend/store.js` luôn tính lại sĩ số từ các bản ghi `students` có `status === 'Đang ở'`. Tương tự, `bills` gắn theo `room` và `billing_period` (duy nhất 1 hóa đơn/phòng/tháng) giúp tránh xuất trùng công nợ cho từng sinh viên cùng phòng.
- **Lịch sử & truy vết:** Thao tác nhạy cảm (import lỗi/rollback, đăng nhập sai, từ chối RBAC, duyệt hóa đơn, khôi phục dữ liệu) được ghi nối tiếp (append-only) vào `data/audit.jsonl`, không bị ghi đè khi `db.json` thay đổi. Hóa đơn đã thanh toán lưu mốc `paidAt` (ISO UTC).
- **Trade-off hiện tại (MVP JSON vs RDBMS):**
  - *Ưu điểm:* Không cần cài đặt DBMS ngoài, chạy 1 lệnh `npm start` trên Node.js 18+, ghi file nguyên tử (`.tmp` + `renameSync`), sao lưu/khôi phục JSON tức thì, xử lý 100 SV rất nhanh.
  - *Hạn chế (nợ kỹ thuật):* Chưa có index B-Tree, chưa có khóa hàng (row-level locking) cho nhiều tiến trình ghi đồng thời, `repairs.reporter` và `feedbacks.student` hiện lưu chuỗi `"Tên (MSSV)"` thay vì FK `student_id` chuẩn hóa hoàn toàn — cần tách khóa ngoại thật và chuyển sang SQLite/PostgreSQL khi mở rộng nhiều tòa nhà.
