# Thiết Kế Cơ Sở Dữ Liệu, ERD & Data Dictionary (`ERD_Data_Dictionary.md`)

> **Học phần:** ET3260 — Nhóm `173820_n04` (`CS-18`: Soccer Booker)  
> **Hệ quản trị CSDL:** PostgreSQL 16 (Neon Serverless — Singapore `ap-southeast-1`, SSL required)  
> **Phiên bản Schema:** `V1`–`V10` (`src/demo_backend/sql/V1__soccer_booker_demo_schema.sql` → `V10__complex_media_and_owner_cleanup.sql`)  
> **Mục đích:** Bảo vệ thiết kế ERD, từ điển dữ liệu, toàn vẹn giao dịch, index hiệu năng và bảo mật dữ liệu (phục vụ Câu 7 & Câu 8).

---

## 1. Sơ đồ ERD triển khai thực tế (`V1`–`V10`)

```mermaid
erDiagram
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : assigned_to
    users ||--o| pitch_owner_profiles : has_profile
    users ||--o{ owner_bank_accounts : configures
    users ||--o{ pitch_complexes : owns
    pitch_complexes ||--o{ pitches : contains
    pitch_complexes ||--o{ venue_services : offers
    pitches ||--o{ pitch_weekly_slots : priced_by
    time_slots ||--o{ pitch_weekly_slots : defines
    pitches ||--o{ pitch_slot_blocks : blocked_on
    time_slots ||--o{ pitch_slot_blocks : blocks
    users ||--o{ bookings : creates
    pitches ||--o{ bookings : booked_for
    time_slots ||--o{ bookings : scheduled_at
    bookings ||--o{ booking_status_history : logs_status
    bookings ||--o{ booking_deposit_reports : has_deposit_reports
    bookings ||--o{ booking_services : includes_services
    venue_services ||--o{ booking_services : snapshotted_in
    bookings ||--o| reviews : reviewed_by
    pitches ||--o{ reviews : receives
    pitches ||--o{ comments : discussed_on
    bookings ||--o{ financial_entries : generates
    users ||--o{ match_posts : publishes
    match_posts ||--o{ match_post_comments : receives
    users ||--o{ audit_logs : performs
```

---

## 2. Từ điển dữ liệu các bảng trọng yếu (Data Dictionary)

| Bảng | Khóa chính (PK) | Khóa ngoại (FK) | Cột cốt lõi & Ràng buộc chính | Ghi chú nghiệp vụ & Lịch sử |
|---|---|---|---|---|
| `users` | `user_id` | — | `email` (`UNIQUE`), `password_hash` (bcrypt), `full_name`, `phone`, `status` (`user_status`: `ACTIVE`, `SUSPENDED`, `CLOSED`) | `V10` chuyển `owner@soccerbooker.vn` sang `CLOSED` mà vẫn bảo toàn toàn vẹn FK lịch sử. |
| `roles`, `user_roles` | `role_id` / `(user_id, role_id)` | `user_id → users`, `role_id → roles` | `code` (enum `role_code`: `CLIENT`, `PITCH_OWNER`) | Hỗ trợ phân quyền RBAC nhiều vai trò. |
| `pitch_complexes` | `complex_id` | `owner_user_id → users` | `complex_name`, `address_line`, `district`, `province`, `latitude`, `longitude`, `description` (`V10`), `image_url` (`V10`) | `owner_user_id` là neo chống IDOR cho mọi truy vấn Chủ sân. |
| `pitches` | `pitch_id` | `complex_id → pitch_complexes` | `pitch_name`, `pitch_type` (`5v5`, `7v7`, `11v11`), `deposit_amount` (`>= 0`), `status` (`ACTIVE`, `INACTIVE`) | Xóa mềm bằng `status = 'INACTIVE'` để không làm hỏng lịch sử đơn cũ. |
| `time_slots` | `time_slot_id` | — | `slot_name`, `start_time`, `end_time` (`CHECK end_time > start_time`) | Chuẩn hóa 6 khung giờ `06:00–22:00` dùng chung toàn hệ thống. |
| `pitch_weekly_slots` | `pitch_weekly_slot_id` | `pitch_id → pitches`, `time_slot_id → time_slots` | `day_of_week` (`1..7`), `price` (`>= 0`), `is_active`, `UNIQUE (pitch_id, day_of_week, time_slot_id)` | Tách giá ngày thường (`1..5`) và cuối tuần (`6..7`) theo từng ca. |
| `pitch_slot_blocks` | `slot_block_id` | `pitch_id → pitches`, `time_slot_id → time_slots`, `created_by → users` | `block_date`, `reason`, `UNIQUE (pitch_id, block_date, time_slot_id)` | Khóa/mở ca bảo trì từ `FieldSchedulePage`. |
| `bookings` | `booking_id` | `client_user_id → users`, `pitch_id → pitches`, `time_slot_id → time_slots`, `bank_account_id → owner_bank_accounts` | `booking_code` (`UNIQUE`), `booking_date`, `status`, `pitch_price`, `deposit_amount`, `bank_*_snapshot`, `client_note`, `expires_at` | **Lưu snapshot giá sân & thông tin STK tại thời điểm đặt** để tránh bất nhất khi chủ sân đổi giá/STK về sau. |
| `booking_status_history` | `booking_status_history_id` | `booking_id → bookings`, `changed_by → users` | `old_status`, `new_status`, `reason`, `changed_at` | Lưu đầy đủ vết chuyển trạng thái đơn (`WAITING_FOR_DEPOSIT` → `CONFIRMED` → `COMPLETED` / `CANCELLED` / `EXPIRED`). |
| `booking_deposit_reports` | `deposit_report_id` | `booking_id → bookings`, `reported_by → users` | `reported_amount`, `client_message`, `status`, `created_at` | Lưu báo cáo chuyển khoản cọc và ghi chú khách gửi cho chủ sân đối soát. |
| `venue_services` (`V7`–`V8`) | `service_id` | `complex_id → pitch_complexes` | `name`, `description`, `price` (`>= 0`), `unit`, `status` (`ACTIVE`/`INACTIVE`) | Danh mục dịch vụ riêng từng cụm sân (nước uống, bóng, áo pít, trọng tài). |
| `booking_services` (`V9`) | `booking_service_id` | `booking_id → bookings`, `service_id → venue_services` | `service_name`, `unit`, `unit_price`, `quantity` (`> 0`), `total_price` | **Snapshot giá dịch vụ tại thời điểm đặt/chốt hóa đơn**, tránh lệch doanh thu cũ khi chủ sân sửa bảng giá dịch vụ. |
| `reviews`, `comments` | `review_id` / `comment_id` | `booking_id → bookings`, `pitch_id → pitches`, `client_user_id` / `author_user_id → users` | `rating` (`1..5`), `content`, `target_type`/`target_id` (`comments`); `UNIQUE (booking_id)` trên `reviews` | Ràng buộc mỗi đơn `COMPLETED` chỉ được đánh giá đúng 1 lần. |
| `financial_entries`, `audit_logs` | `financial_entry_id` / `audit_log_id` | `owner_user_id`/`actor_user_id → users`, `booking_id → bookings` | `entry_type`, `amount`, `description`; `action`, `entity_type`, `entity_id` | Sổ thu chi và nhật ký kiểm toán thao tác hệ thống. |
| `match_posts`, `match_post_comments` (`V5`) | `post_id` / `comment_id` | `author_user_id → users`, `post_id → match_posts` | `pitch_type`, `skill_level`, `cost_split`, `contact_phone`, `status` (`OPEN`/`MATCHED`/`CLOSED`) | Lưu bảng tin ghép kèo và bình luận nhận kèo. |

---

## 3. Phân tích Toàn vẹn, Hiệu năng & Bảo mật Dữ liệu (Câu 7 & Câu 8)

### 3.1. Vì sao thiết kế tránh được bất nhất dữ liệu (Trade-off Snapshot vs Normalize)
- Quan hệ `bookings` ↔ `booking_services` ↔ `venue_services` (và `bookings` ↔ `owner_bank_accounts` / `pitch_weekly_slots`): dù dữ liệu danh mục được chuẩn hóa (3NF) ở `venue_services`, `pitch_weekly_slots`, `owner_bank_accounts`, hệ thống **chủ động lưu snapshot** (`pitch_price`, `bank_*_snapshot`, `service_name`, `unit_price`, `total_price`) trên bảng giao dịch `bookings` và `booking_services`.
- *Lý do:* Nếu chủ sân tăng giá khung giờ hay đổi giá nước uống tuần sau, hóa đơn và báo cáo doanh thu các tháng trước **không bị sai lệch hồi tố**.

### 3.2. Chống Race Condition (Double-Booking) ở tầng CSDL
- Ràng buộc cứng trong `V1__soccer_booker_demo_schema.sql`:
  ```sql
  CREATE UNIQUE INDEX IF NOT EXISTS uq_booking_reserved_slot
    ON bookings (pitch_id, booking_date, time_slot_id)
    WHERE status IN ('PENDING', 'WAITING_FOR_DEPOSIT', 'CONFIRMED', 'COMPLETED', 'NO_SHOW');
  ```
- Kết hợp Transaction (`withTransaction`) trong `POST /player/bookings` và `POST /bookings`: khi 10 request đặt cùng 1 khung giờ tới đồng thời, PostgreSQL chỉ cho phép đúng 1 bản ghi `INSERT` thành công (`201`), 9 request còn lại gặp mã lỗi `23505` và được map sạch sang HTTP `409 Conflict` (đã chứng minh tự động bởi `TC-BOOK-03` trong `src/demo_backend/tests/api.test.js`).
- Khi đơn bị hủy (`CANCELLED`), từ chối (`REJECTED`) hoặc hết hạn 4 giờ (`EXPIRED`), Partial Unique Index tự động không còn áp dụng cho bản ghi đó nên slot được giải phóng ngay mà **không cần xóa dòng dữ liệu lịch sử**.

### 3.3. Index tối ưu truy vấn (`V1`, `V4`, `V5`, `V7`, `V9`)
- `ix_bookings_pitch_date_status (pitch_id, booking_date, status)` & `ix_pitches_complex (complex_id)`: tăng tốc truy vấn lưới trống `GET /player/venues/:id/availability` (1 RTT duy nhất).
- `ix_bookings_expiry (expires_at) WHERE status IN ('PENDING', 'WAITING_FOR_DEPOSIT')`: partial index cho tác vụ quét hết hạn giữ chỗ 4 giờ (`bookingExpiryJob.js`).
- `ix_complexes_owner (owner_user_id)`, `ix_deposit_reports_booking (booking_id, created_at DESC)`, `idx_booking_services_booking (booking_id)`: tối ưu lọc đơn, ghi chú cọc và tổng hợp doanh thu Chủ sân.

### 3.4. Phân quyền, Bảo mật & Backup/Restore
- **Parameterized Queries 100%:** Toàn bộ truy vấn dùng placeholder `$1, $2, ...` của `pg`, triệt tiêu SQL Injection.
- **Anti-IDOR tại tầng SQL:** Mọi endpoint `/admin/*` đều `JOIN pitch_complexes pc ... WHERE pc.owner_user_id = $userId`, chặn tuyệt đối truy cập chéo giữa `owner_bk@` và `owner2@`.
- **Backup & Restore trên Neon PostgreSQL:** Neon cung cấp sẵn Point-in-Time Recovery (PITR) và database branching tức thời, kết hợp bộ migration có phiên bản `V1`–`V10` (`src/demo_backend/sql/`) cho phép tái tạo toàn bộ schema và dữ liệu mẫu sạch trên bất kỳ PostgreSQL 15/16 nào bằng lệnh `npm run db:setup`.
