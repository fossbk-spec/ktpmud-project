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
        number monthlyFee "tuy chon, >= 0; mac dinh 800000 khi tra ra API"
    }

    STUDENTS {
        string mssv PK "VD: SV_DEMO_001"
        string username UK
        string password_hash "scrypt; backend-only"
        string password_salt "random 16-byte salt; backend-only"
        string name
        string className
        string room FK "-> rooms.id; chuoi rong khi da tra phong (API tra ve null)"
        string phone
        string email UK
        string status "Dang o | Cho duyet tra phong | Da tra phong"
    }

    BILLS {
        string id PK "VD: HD1001 (seed) | HD-YYYYMM-B5xxx (tao qua API)"
        string room FK "-> rooms.id"
        string month "MM/YYYY (duy nhat theo room khi tao qua POST /bills)"
        number roomFee ">= 0"
        number utilFee ">= 0"
        number electricityFee "tuy chon, >= 0"
        number waterFee "tuy chon, >= 0"
        string status "Chua thanh toan | Cho xac nhan | Da thanh toan"
        string paidAt "ISO timestamp | null; chi dat khi duyet qua PATCH /bills/:id/status"
    }

    REPAIRS {
        string id PK "VD: SC001"
        string room FK "-> rooms.id"
        string asset "Thiet bi / hang muc"
        string desc "Toi thieu 10 ky tu (/api/v1)"
        string image "Base64 data URL jpg/png/webp; chuoi <= 2MB"
        string reporter "Ten (MSSV)"
        string date "D/M/YYYY (locale vi-VN, khong dem so 0)"
        string status "Dang cho | Dang xu ly | Da hoan thanh | Tu choi"
        string reply "Phan hoi BQL"
    }

    FEEDBACKS {
        string id PK "VD: PA001"
        string student "Ten (MSSV)"
        string category "FEEDBACK | COMPLAINT | CHECKOUT_REQUEST (tuy chon, mac dinh FEEDBACK)"
        string title
        string content
        string date "D/M/YYYY (locale vi-VN, khong dem so 0)"
        string status "Cho xu ly | Da tiep nhan | Da giai quyet"
        string response "Phan hoi BQL"
    }

    NOTICES {
        string id PK "VD: TB001"
        string title
        string target "Toan bo KTX B5 | Ma phong"
        string priority "NORMAL | IMPORTANT | URGENT (tuy chon, mac dinh NORMAL)"
        string content
        string date "D/M/YYYY (locale vi-VN, khong dem so 0)"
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
| `managerAccount` (1 object ở `store.db`) | `username` | 1–N với xử lý sửa chữa, phản ánh, bảng tin (quan hệ khái niệm, chưa lưu khóa ngoại) | `password_hash` dùng scrypt cùng salt riêng; mật khẩu/hash/salt không được gửi về client. Email reset tự động chưa cấu hình. | `/api/v1/auth/*` |
| `rooms` (array, 18 bản ghi seed) | `id` (`B5-101`..`B5-306`) | 1–N với `students`, `bills`, `repairs` | `capacity > 0` và `capacity >= current_occupancy` (kiểm tra ở `PUT /rooms/:id`); `monthlyFee >= 0`; `status` tự đồng bộ `Đã đầy`/`Còn trống` qua `sortAndSyncRoomsStudents()` (trừ `Đang bảo trì`). | `room_id`, `room_name`, `current_occupancy`, `monthly_fee`, `facilities_note`, `status` (`AVAILABLE`/`FULL`/`MAINTENANCE`) |
| `students` (array, 100 bản ghi seed) | `mssv` (`SV_DEMO_001`..`100`) | N–1 với `rooms` qua `room` | `username`, `email` không trùng; email đúng regex; SĐT 10 số bắt đầu bằng `0`; không vượt `room.capacity` (các kiểm tra này áp dụng ở `/api/v1/students/import`); password hash/salt chỉ lưu ở backend. | `student_id`, `full_name`, `class_name`, `room_id`, `stay_status`; **không trả mật khẩu/hash/salt** |
| `bills` (array, 3 bản ghi seed) | `id` (`HD1001`..) | N–1 với `rooms` qua `room` | Cặp `(room, billing_period)` là **duy nhất** khi tạo qua `POST /bills` (`HTTP 409` nếu trùng); mọi khoản phí `>= 0`; tổng tiền VietQR `> 0`; SV chỉ được chuyển `Chưa thanh toán` → `Chờ xác nhận`, **cấm** tự đổi sang `Đã thanh toán` (`HTTP 403`). | `bill_id`, `room_id`, `billing_period` (`YYYY-MM`), `room_fee`, `electricity_fee`, `water_fee`, `total_amount`, `payment_status` (`UNPAID`/`PENDING_VERIFY`/`PAID`) |
| `repairs` (array, 2 bản ghi seed) | `id` (`SC001`..) | N–1 với `rooms` qua `room` | `description` tối thiểu 10 ký tự (`/api/v1`); ảnh chỉ nhận `jpeg`/`jpg`/`png`/`webp` (`HTTP 415`), chuỗi data URL tối đa 2 MB (`HTTP 413`; dung lượng ảnh thực tế nhỏ hơn do base64); đóng phiếu `DONE` bắt buộc `manager_reply >= 5` ký tự. | `repair_id`, `room_id`, `category`, `description`, `image_data`, `status` (`NEW`/`IN_PROGRESS`/`DONE`/`REJECTED`), `manager_reply` |
| `feedbacks` (array, 1 bản ghi seed) | `id` (`PA001`..) | Tham chiếu `student` (tên + MSSV) | `category` thuộc `FEEDBACK` / `COMPLAINT` / `CHECKOUT_REQUEST` (bản ghi seed không có `category`, API mặc định `FEEDBACK`); `title`, `content` không rỗng; phản hồi của sinh viên được lọc theo MSSV ở cả API đồng bộ và REST API. | `feedback_id`, `category`, `title`, `content`, `status` (`PENDING`/`REVIEWED`/`RESOLVED`), `manager_reply` |
| `notices` (array, 1 bản ghi seed) | `id` (`TB001`..) | Đăng bởi `manager` | `priority` thuộc `NORMAL` / `IMPORTANT` / `URGENT`; `target` là toàn tòa hoặc mã phòng. Hiện `GET /notices` trả toàn bộ thông báo, chưa lọc theo `target`. | `notice_id`, `title`, `content`, `target_scope`, `priority` |
| `audit_logs` (`data/audit.jsonl`) | `id` (tăng dần) | Ghi độc lập append-only | Tối đa 1.000 bản ghi gần nhất giữ trong RAM; lưu bền vững dạng JSONL; chỉ `manager` được đọc/xuất CSV (`HTTP 403` với SV). | `/api/audit-logs`, `/api/audit-logs/export` |

**Định dạng ngày:** các trường `date` được sinh bằng `toLocaleDateString('vi-VN')` nên có dạng `D/M/YYYY` (ví dụ `5/1/2026`), không đệm số 0. Dữ liệu seed dùng dạng `DD/MM/YYYY`.

**Credential và backup:** API dữ liệu thông thường loại bỏ mật khẩu, hash và salt. Endpoint backup toàn bộ chỉ dành cho quản lý và giữ `password_hash`/`password_salt` để restore đăng nhập; file backup cần được bảo vệ như bí mật.

---

## 3. Bảo vệ thiết kế quan hệ & Trade-off

### 3.1 Quan hệ trọng tâm: `ROOMS (1) ──< (N) STUDENTS` & `ROOMS (1) ──< (N) BILLS`
- **Tránh dư thừa & bất nhất:** Trạng thái `Đã đầy` / `Còn trống` và sĩ số `current_occupancy` **không** lưu cứng để tránh lệch giữa hai bảng khi thêm/chuyển/trả phòng; thay vào đó `sortAndSyncRoomsStudents()` trong `src/backend/store.js` luôn tính lại sĩ số từ các bản ghi `students` có `status === 'Đang ở'`. Tương tự, `bills` gắn theo `room` và `billing_period` (một hóa đơn/phòng/tháng khi tạo qua API) giúp tránh xuất trùng công nợ cho từng sinh viên cùng phòng.
- **Lịch sử & truy vết:** Các sự kiện sau được ghi nối tiếp (append-only) vào `data/audit.jsonl`, không bị ghi đè khi `db.json` thay đổi: đăng nhập (thành công/thất bại), đổi mật khẩu, yêu cầu quên mật khẩu, từ chối RBAC (kể cả sinh viên tự duyệt hóa đơn qua sync), đồng bộ dữ liệu của quản lý/sinh viên, nhập sinh viên (thành công/rollback), khôi phục và đặt lại dữ liệu. Hóa đơn được duyệt qua `PATCH /bills/:id/status` lưu mốc `paidAt` (ISO UTC), nhưng thao tác này hiện **chưa** có bản ghi audit riêng; tương tự các thao tác ghi khác của REST v1 (tạo hóa đơn, sửa phòng, xử lý sửa chữa, đăng thông báo).
- **Trade-off hiện tại (MVP JSON vs RDBMS):**
  - *Ưu điểm:* Không cần cài đặt DBMS ngoài, chạy 1 lệnh `npm start` trên Node.js 18+, ghi file nguyên tử (`.tmp` + `renameSync`), sao lưu/khôi phục JSON tức thì, xử lý 100 SV rất nhanh.
  - *Hạn chế (nợ kỹ thuật):* Chưa có index B-Tree, chưa có khóa hàng (row-level locking) cho nhiều tiến trình ghi đồng thời, `repairs.reporter` và `feedbacks.student` hiện lưu chuỗi `"Tên (MSSV)"` thay vì FK `student_id` chuẩn hóa hoàn toàn — cần tách khóa ngoại thật và chuyển sang SQLite/PostgreSQL khi mở rộng nhiều tòa nhà.

### 3.2 Phạm vi áp dụng của các ràng buộc

JSON không có ràng buộc ở mức CSDL, nên các ràng buộc được kiểm tra trong code ở từng đường ghi dữ liệu:

| Ràng buộc | Được kiểm tra ở | Không kiểm tra ở |
|---|---|---|
| `students.email` / `mssv` không trùng, định dạng email/SĐT, phòng đủ chỗ | `POST /api/v1/students/import` | `PUT /api/sync` (quản lý) |
| `capacity >= sĩ số`, `monthlyFee >= 0` | `PUT /api/v1/rooms/:id` | `PUT /api/sync` (quản lý) |
| `(room, billing_period)` duy nhất, phí `>= 0` | `POST /api/v1/bills` | `PUT /api/sync` (quản lý) |
| `students.room` tồn tại trong `rooms` | — | `sortAndSyncRoomsStudents()` tự tạo phòng 6 người nếu mã phòng chưa có, thay vì báo lỗi |
| `bills.paidAt` | `PATCH /api/v1/bills/:id/status` | `PUT /api/sync` (đổi trạng thái không đặt `paidAt`) |

Khi chuyển sang RDBMS, các ràng buộc này nên chuyển thành `UNIQUE`, `CHECK` và `FOREIGN KEY` để áp dụng thống nhất cho mọi đường ghi.
