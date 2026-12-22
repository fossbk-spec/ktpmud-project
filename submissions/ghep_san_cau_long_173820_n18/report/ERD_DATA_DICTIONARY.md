# Thiết kế Cơ sở dữ liệu, ERD & Từ điển Dữ liệu (`ERD_DATA_DICTIONARY.md`)

> Tài liệu đối chiếu trực tiếp với `src/models.py`, `src/database.py`, `src/legacy_migration.py` và `src/seed.py` (phục vụ Câu 7, Câu 8 và sửa mâu thuẫn ERD trong báo cáo cũ theo nhận xét của giảng viên).

## 1. Khắc phục mâu thuẫn giữa báo cáo cũ và mã nguồn thực tế

- Trong bản báo cáo nháp cũ, mục ERD chỉ liệt kê 4 bảng (`users`, `courts`, `bookings`, `reviews`) và bỏ sót cột số điện thoại trên `users`, dẫn đến mâu thuẫn với yêu cầu phi chức năng `NFR-04` (*"Không hiển thị công khai số điện thoại cho đến khi yêu cầu ghép sân được duyệt"*).
- Trên thực tế, mô hình dữ liệu trong `src/models.py` gồm **8 bảng quan hệ**, trong đó bảng `users` có đầy đủ cột `phone` và `email` (đều `unique=True, index=True, nullable=True`), nhưng các serializer công khai (`user_public`, `courts_to_dicts`) không bao giờ trả hai trường này; `services.py` chỉ trả `host_phone` / `player.phone` khi `booking.trang_thai == 'approved'`.

## 2. Sơ đồ ERD (8 thực thể — khớp 100% `src/models.py`)

```mermaid
erDiagram
    USERS ||--o{ COURTS : "đăng kèo (host_id)"
    USERS ||--o{ BOOKINGS : "xin ghép (user_id)"
    COURTS ||--o{ BOOKINGS : "nhận yêu cầu (court_id)"
    BOOKINGS ||--o| PAYMENTS : "thanh toán cọc (booking_id)"
    BOOKINGS ||--o{ REVIEWS : "đánh giá chéo (booking_id)"
    COURTS ||--o{ REVIEWS : "thuộc kèo (court_id)"
    USERS ||--o{ REVIEWS : "đánh giá / được đánh giá"
    USERS ||--o{ NOTIFICATIONS : "nhận thông báo (user_id)"
    USERS ||--o{ REPORTS : "báo cáo / bị báo cáo / xử lý"
    COURTS ||--o{ REPORTS : "bị báo cáo (court_id)"
    USERS ||--o{ OTP_CODES : "mã OTP (user_id)"
```

## 3. Từ điển Dữ liệu (Data Dictionary)

### 3.1. Bảng `users`
| Cột | Kiểu dữ liệu | Ràng buộc / Mặc định | Ý nghĩa |
|---|---|---|---|
| `id` | `Integer` | `PK, Index` | Khóa chính người dùng |
| `username` | `String` | `Unique, Index, Not Null` | Tên đăng nhập (`3..30` ký tự) |
| `password` | `String` | `Not Null` | Mật khẩu băm `bcrypt` |
| `role` | `String` | `Not Null, Default 'player'` | `player \| host \| admin` |
| `email` | `String` | `Unique, Index, Nullable` | Email (ẩn công khai theo `NFR-04`) |
| `phone` | `String` | `Unique, Index, Nullable` | Số điện thoại (chỉ lộ hai chiều khi `booking.trang_thai == 'approved'`) |
| `ho_ten` | `String` | `Nullable` | Họ tên hiển thị |
| `khu_vuc_thuong_choi` | `String` | `Nullable` | Quận/Huyện thường chơi |
| `trinh_do` | `Integer` | `Not Null, Default 1` | Mức trình độ `1..5` (Newbie..Giỏi) |
| `is_active` | `Boolean` | `Not Null, Default True` | `False` khi bị Admin khóa |
| `is_verified` | `Boolean` | `Not Null, Default False` | Đã xác thực OTP hay chưa |
| `host_verified` | `Boolean` | `Not Null, Default False` | Admin đã xác thực quyền chủ sân (`UC-02`) |
| `lock_reason` | `String` | `Nullable` | Lý do khóa tài khoản |
| `diem_uy_tin` | `Float` | `Not Null, Default 0.0` | Điểm uy tín trung bình (`FR-11`) |
| `so_danh_gia` | `Integer` | `Not Null, Default 0` | Tổng số lượt được đánh giá |
| `so_bung_keo` | `Integer` | `Not Null, Default 0` | Số lần bị đánh dấu bùng kèo |
| `created_at` | `DateTime` | `Not Null, Default now_vn` | Thời điểm tạo (UTC+7) |

### 3.2. Bảng `courts`
| Cột | Kiểu dữ liệu | Ràng buộc / Mặc định | Ý nghĩa |
|---|---|---|---|
| `id` | `Integer` | `PK, Index` | Khóa chính ca đánh / kèo |
| `host_id` | `Integer` | `FK -> users.id, Index, Not Null` | Chủ sân / chủ nhóm tạo kèo |
| `ten_san` | `String` | `Index, Not Null` | Tên sân cầu lông |
| `dia_chi` | `String` | `Nullable` | Địa chỉ cụ thể |
| `khu_vuc` | `String` | `Index, Nullable` | Quận/Huyện tại Hà Nội |
| `vi_do`, `kinh_do` | `Float` | `Nullable` | Tọa độ ghim bản đồ Leaflet |
| `ngay_choi` | `Date` | `Index, Not Null` | Ngày thi đấu |
| `gio_bat_dau`, `gio_ket_thuc` | `Time` | `Not Null` | Khung giờ bắt đầu & kết thúc |
| `trinh_min`, `trinh_max` | `Integer` | `Not Null, Default 1 / 5` | Dải trình độ yêu cầu (`1..5`) |
| `gia_thue`, `tien_coc` | `Float` | `Not Null, Default 0` | Chi phí dự kiến & tiền cọc/slot |
| `tong_slot`, `slot_trong` | `Integer` | `Not Null, Default 4` | Tổng slot và số slot trống hiện tại |
| `ghi_chu` | `Text` | `Nullable` | Loại cầu, quy định nhóm |
| `trang_thai` | `String` | `Not Null, Default 'open'` | `open \| closed \| cancelled` |
| `da_nhac_host`, `da_nhac_danh_gia` | `Boolean` | `Not Null, Default False` | Cờ chống gửi trùng nhắc nhở / mở khóa đánh giá |
| `created_at`, `updated_at` | `DateTime` | `Not Null` | Thời điểm tạo & cập nhật |

### 3.3. Bảng `bookings`
| Cột | Kiểu dữ liệu | Ràng buộc / Mặc định | Ý nghĩa |
|---|---|---|---|
| `id` | `Integer` | `PK, Index` | Khóa chính yêu cầu ghép sân |
| `user_id` | `Integer` | `FK -> users.id, Index, Not Null` | Người chơi xin tham gia |
| `court_id` | `Integer` | `FK -> courts.id, Index, Not Null` | Kèo mục tiêu |
| `so_luong` | `Integer` | `Not Null, Default 1` | Số chỗ đăng ký (`1..4`) |
| `trang_thai` | `String` | `Not Null, Default 'pending'` | `pending \| approved \| rejected \| cancelled` |
| `loi_nhan` | `String` | `Nullable` | Lời nhắn cho chủ sân |
| `da_nhac_nho` | `Boolean` | `Not Null, Default False` | Cờ đã gửi Reminder (`FR-09`) |
| `created_at`, `updated_at` | `DateTime` | `Not Null` | Thời điểm tạo & cập nhật |
| *Index đặc biệt* | `uq_booking_active` | `Unique (user_id, court_id) WHERE trang_thai IN ('pending','approved')` | Chặn bấm đúp / gửi trùng cùng một kèo |

### 3.4. Bảng `payments`
| Cột | Kiểu dữ liệu | Ràng buộc / Mặc định | Ý nghĩa |
|---|---|---|---|
| `id` | `Integer` | `PK, Index` | Khóa chính giao dịch cọc |
| `booking_id` | `Integer` | `FK -> bookings.id, Unique, Not Null` | Quan hệ 1-1 với Booking |
| `so_tien` | `Float` | `Not Null` | Tổng tiền cọc (`tien_coc * so_luong`) |
| `phuong_thuc` | `String` | `Not Null` | `momo \| vnpay \| bank` (giả lập) |
| `trang_thai` | `String` | `Not Null, Default 'paid'` | `paid \| refunded \| forfeited` |
| `ma_giao_dich` | `String` | `Unique, Not Null` | Mã giao dịch duy nhất (`TXN...`) |
| `created_at`, `updated_at` | `DateTime` | `Not Null` | Thời điểm tạo & cập nhật |

### 3.5. Bảng `reviews`
| Cột | Kiểu dữ liệu | Ràng buộc / Mặc định | Ý nghĩa |
|---|---|---|---|
| `id` | `Integer` | `PK, Index` | Khóa chính đánh giá |
| `booking_id` | `Integer` | `FK -> bookings.id, Not Null` | Lượt tham gia được đánh giá |
| `court_id` | `Integer` | `FK -> courts.id, Not Null` | Kèo tương ứng |
| `reviewer_id`, `reviewee_id` | `Integer` | `FK -> users.id, Not Null` (`reviewee_id` có `Index`) | Người đánh giá và người được đánh giá |
| `loai` | `String` | `Not Null` | `host_to_player \| player_to_host` |
| `thai_do`, `trinh_do_thuc_te` | `Integer` | `Nullable` | Tiêu chí Host chấm Player (`1..5`) |
| `bung_keo` | `Boolean` | `Not Null, Default False` | Cờ bùng kèo (`diem` tự tính `1.0`) |
| `chat_luong_san`, `nhiet_tinh`, `minh_bach_chi_phi` | `Integer` | `Nullable` | Tiêu chí Player chấm Host (`1..5`) |
| `diem` | `Float` | `Not Null` | Điểm tổng hợp của lượt đánh giá |
| `binh_luan` | `Text` | `Nullable` | Nhận xét thêm |
| `created_at` | `DateTime` | `Not Null` | Thời điểm đánh giá |
| *Ràng buộc duy nhất* | `uq_review_once` | `UniqueConstraint(booking_id, reviewer_id)` | Mỗi bên chỉ đánh giá tối đa 1 lần/booking |

### 3.6. Các bảng hỗ trợ (`notifications`, `reports`, `otp_codes`)
- **`notifications`**: `id (PK)`, `user_id (FK, Index)`, `loai`, `tieu_de`, `noi_dung`, `court_id`, `booking_id`, `da_doc (Default False)`, `created_at`.
- **`reports`**: `id (PK)`, `reporter_id (FK)`, `target_user_id (FK, Nullable)`, `court_id (FK, Nullable)`, `ly_do`, `mo_ta`, `trang_thai (Default 'open')`, `ghi_chu_admin`, `handled_by (FK, Nullable)`, `created_at`, `handled_at`.
- **`otp_codes`**: `id (PK)`, `user_id (FK, Index)`, `kenh (phone|email)`, `dinh_danh`, `ma_hash (HMAC-SHA256)`, `het_han`, `so_lan_sai (Default 0)`, `da_dung (Default False)`, `created_at`.

## 4. Phân tích quan hệ trọng tâm, lịch sử dữ liệu & đánh đổi (Câu 7 & Câu 8)

### 4.1. Quan hệ `Courts` ↔ `Bookings` ↔ `Payments` và cách tránh bất nhất
- **Quyết định thiết kế:** Bảng `courts` lưu trường `slot_trong` thay vì mỗi lần hiển thị phải chạy `SUM(so_luong)` trên `bookings`.
- **Tránh bất nhất dữ liệu (Inconsistency):**
  1. Mọi thao tác giữ chỗ (`reserve_slots`), trả chỗ (`release_slots`) và sửa tổng slot (`update_court`) đều dùng câu lệnh SQL `UPDATE` nguyên tử kèm điều kiện (`WHERE trang_thai = 'open' AND slot_trong >= n`), kết hợp cùng một transaction với `INSERT bookings` và `INSERT payments`. Nếu bước thanh toán cọc hoặc tạo booking lỗi (`IntegrityError`), toàn bộ transaction rollback nên `slot_trong` không bao giờ lệch hoặc âm.
  2. Chuyển trạng thái booking (`transition`) dùng `UPDATE ... WHERE id = :id AND trang_thai IN (...)` để tránh lỗi hoàn slot 2 lần nếu Host từ chối cùng thời điểm Player tự hủy.
  3. Partial unique index `uq_booking_active` cho phép người chơi đặt lại nếu trước đó đã tự hủy (`cancelled`), nhưng chặn tuyệt đối việc tồn tại 2 booking đang giữ chỗ (`pending`/`approved`) cho cùng `(user_id, court_id)`.
- **Trade-off:** Giảm chi phí join/aggregate khi đọc danh sách kèo (`GET /api/courts`), đổi lại toàn bộ code cập nhật `bookings` bắt buộc đi qua `services.py` (không sửa tay `slot_trong` trực tiếp).

### 4.2. Xử lý lịch sử dữ liệu, Migration & Backup
- **Không xóa cứng dữ liệu lịch sử:** Kèo hoặc đơn đặt chỗ bị hủy giữ nguyên bản ghi với `trang_thai = 'cancelled'` (phục vụ thống kê, đối chiếu hoàn/mất cọc `refunded`/`forfeited` và lịch sử đánh giá). Các kèo đã qua ngày vẫn giữ trong DB để mở khóa đánh giá chéo sau trận và tính `diem_uy_tin` tích lũy trên `users`.
- **Chuyển đổi dữ liệu & sao lưu tự động (`database.py` + `legacy_migration.py`):** Khi `init_db()` phát hiện file `badminton.db` cấu trúc cũ (có bảng `courts` nhưng chưa có cột `host_id`), hệ thống tự động đổi tên file cũ thành `badminton.db.legacy-<YYYYMMDD-HHMMSS>.bak` trước khi tạo 8 bảng mới và import dữ liệu sang cấu trúc mới (giữ nguyên `id` và mật khẩu băm `bcrypt`).
- **Cấu hình toàn vẹn & đồng thời SQLite (`database.py`):** Bật `PRAGMA foreign_keys=ON`, `PRAGMA journal_mode=WAL` và `PRAGMA busy_timeout=30000`.
- **Phương án Backup/Restore:** Dữ liệu demo chạy SQLite có thể sao lưu nóng bằng `sqlite3 badminton.db ".backup backup.db"` (hoặc copy kèm `-wal`/`-shm` khi dừng tiến trình); khi chuyển sang PostgreSQL trên cloud sử dụng `pg_dump` / snapshot tự động của nhà cung cấp.

## 5. Dữ liệu mẫu tổng hợp — Synthetic (`src/seed.py`)

- Toàn bộ dữ liệu trong `seed.py` hoàn toàn là dữ liệu mô phỏng phục vụ kiểm thử (`Zero PII/PHI`):
  - Tài khoản mẫu: `host_hung`, `host_lan` (`host`), `thao`, `nam`, `minh`, `linh`, `quang` (`player`), `admin` (`admin`), sử dụng SĐT giả định dạng `09123456xx` và email `@example.com` / `@badminton.local`.
  - 6 kèo sắp tới + 3 kèo đã kết thúc tại Hà Nội (Hai Bà Trưng, Thanh Xuân, Cầu Giấy, Nam Từ Liêm, Long Biên, Hà Đông) kèm dữ liệu mẫu cho cả 3 trạng thái booking, thanh toán cọc giả lập và đánh giá chéo (bao gồm mẫu tài khoản `"Uy tín"` cho `host_lan` và cảnh báo `"thường xuyên bùng kèo"` cho `quang`).
