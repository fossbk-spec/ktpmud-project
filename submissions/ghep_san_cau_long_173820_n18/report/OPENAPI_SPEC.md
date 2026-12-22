# Đặc tả API & Thiết kế RESTful / OpenAPI (`OPENAPI_SPEC.md`)

> Tài liệu đối chiếu trực tiếp từ mã nguồn FastAPI `src/main.py`, `src/schemas.py` và `src/routers/*.py` (phục vụ Nhận xét 4 của giảng viên & Câu 9 `KTPMUD_Danh_Gia_Cuoi_Ky_Do_An_v2.0.0`).
> - **Swagger UI trực tuyến:** `https://badminton-backend-xlwc.onrender.com/docs` (hoặc `http://127.0.0.1:8000/docs` khi chạy cục bộ)
> - **OpenAPI JSON tự sinh bởi FastAPI:** `/openapi.json`

## 1. Bảng tổng hợp các API chính

| Nhóm | Phương thức & URI | Chức năng | Xác thực & Phân quyền | Mã trạng thái chính | Nguồn |
|---|---|---|---|---|---|
| **Hệ thống** | `GET /api/health` | Kiểm tra trạng thái server | Công khai | `200` | `main.py` |
| **Hệ thống** | `WS /ws?token=...` | Đẩy cập nhật `court_update` và `notification` thời gian thực | Công khai (cập nhật slot) / JWT (thông báo riêng) | `101` | `main.py`, `realtime.py` |
| **Danh mục** | `GET /api/meta` | Lấy danh mục trình độ, quận/huyện, phương thức TT, chính sách, cờ `otp_demo` | Công khai | `200` | `routers/courts.py` |
| **Tài khoản** | `POST /api/register` | Đăng ký tài khoản (`player` / `host`, chặn `admin`) và phát mã OTP | Công khai | `200`, `400`, `429` | `routers/auth.py` |
| **Tài khoản** | `POST /api/auth/verify-otp` | Xác thực OTP kích hoạt tài khoản và cấp JWT | Công khai | `200`, `400`, `404` | `routers/auth.py` |
| **Tài khoản** | `POST /api/auth/resend-otp` | Gửi lại mã OTP (cooldown 30s) | Công khai | `200`, `400`, `429` | `routers/auth.py` |
| **Tài khoản** | `POST /api/login` | Đăng nhập (Username/Email/SĐT), giới hạn 5 lần sai/10 phút | Công khai | `200`, `400`, `403`, `429` | `routers/auth.py` |
| **Tài khoản** | `POST /api/auth/forgot-password` / `reset-password` | Xin OTP quên mật khẩu & đặt lại mật khẩu | Công khai | `200`, `400`, `403`, `404`, `429` | `routers/auth.py` |
| **Hồ sơ** | `GET /api/users/me`, `PUT /api/users/me` | Xem & cập nhật hồ sơ cá nhân (`trinh_do`, `khu_vuc_thuong_choi`, liên hệ) | Bearer JWT | `200`, `400`, `401` | `routers/users.py` |
| **Hồ sơ** | `POST /api/users/me/change-password`, `request-host` | Đổi mật khẩu; gửi yêu cầu nâng cấp làm Chủ sân chờ Admin duyệt | Bearer JWT | `200`, `400`, `401` | `routers/users.py` |
| **Hồ sơ** | `GET /api/users/{user_id}` | Xem hồ sơ công khai + điểm uy tín + đánh giá gần đây (ẩn `phone`/`email`) | Bearer JWT | `200`, `401`, `404` | `routers/users.py` |
| **Kèo / Sân** | `GET /api/courts` | Tìm kiếm, lọc đa tiêu chí & phân trang (`limit`, `offset`) danh sách kèo | Tùy chọn JWT | `200`, `400` | `routers/courts.py` |
| **Kèo / Sân** | `GET /api/courts/{court_id}` | Chi tiết kèo (`host_phone` chỉ trả khi là chủ kèo, admin hoặc đã duyệt) | Tùy chọn JWT | `200`, `404` | `routers/courts.py` |
| **Kèo / Sân** | `POST /api/courts`, `PUT /api/courts/{id}` | Tạo kèo & sửa kèo (khóa sửa < 2h trước giờ chơi) | `host` đã xác thực (`host_verified`) | `200`, `400`, `403`, `409` | `routers/courts.py` |
| **Kèo / Sân** | `POST /api/courts/{id}/close`, `reopen`, `cancel` | Đóng/mở lại/hủy kèo | Chủ kèo hoặc Admin | `200`, `400`, `403` | `routers/courts.py` |
| **Kèo / Sân** | `GET /api/host/courts`, `GET /api/courts/{id}/requests` | Danh sách kèo của tôi & danh sách người xin ghép kèm uy tín | Host / Chủ kèo hoặc Admin | `200`, `403`, `404` | `routers/courts.py` |
| **Ghép sân** | `POST /api/bookings` | Xin ghép sân (trừ slot nguyên tử chống Overbooking, ghi nhận cọc giả lập) | Bearer JWT (không phải `admin`/chủ kèo) | `200`, `400`, `401`, `403`, `404`, `409` | `routers/bookings.py` |
| **Ghép sân** | `GET /api/my-bookings`, `DELETE /api/bookings/{id}` | Xem lịch chơi (`host_phone` ẩn nếu chưa duyệt) & hủy đơn (hoàn cọc ≥ 2h) | Bearer JWT (chính chủ đơn) | `200`, `400`, `401`, `404`, `409` | `routers/bookings.py` |
| **Ghép sân** | `POST /api/bookings/{id}/approve`, `reject` | Host duyệt hoặc từ chối yêu cầu (từ chối trả slot + hoàn cọc) | Chủ kèo | `200`, `403`, `404`, `409` | `routers/bookings.py` |
| **Ghép sân** | `GET /api/host/requests` | Tất cả yêu cầu gửi tới các kèo của Host (`?status=pending\|all`) | `host` | `200`, `403` | `routers/bookings.py` |
| **Đánh giá** | `GET /api/reviews/pending`, `POST /api/reviews` | Lấy lượt chờ đánh giá sau trận & gửi đánh giá chéo | Người tham gia trận đã kết thúc | `200`, `400`, `403`, `404`, `409` | `routers/reviews.py` |
| **Thông báo** | `GET /api/notifications`, `POST .../read`, `read-all` | Danh sách thông báo & đánh dấu đã đọc | Bearer JWT | `200`, `401`, `404` | `routers/notifications.py` |
| **Báo cáo** | `POST /api/reports` | Gửi báo cáo vi phạm (chống báo trùng & tự báo mình) | Bearer JWT | `200`, `400`, `404`, `409` | `routers/reports.py` |
| **Quản trị** | `GET /api/admin/stats`, `users`, `courts`, `reports` | Thống kê & tra cứu người dùng, kèo, báo cáo | `admin` (`require_admin`) | `200`, `403` | `routers/admin.py` |
| **Quản trị** | `POST /api/admin/users/{id}/verify-host\|revoke-host\|lock\|unlock`, `POST /api/admin/reports/{id}/resolve` | Xác thực chủ sân, khóa/mở khóa tài khoản, xử lý báo cáo vi phạm | `admin` (`require_admin`) | `200`, `400`, `403`, `404`, `409` | `routers/admin.py` |

## 2. Phân tích & bảo vệ thiết kế cho các endpoint trọng tâm (Câu 9)

### 2.1. `GET /api/courts` — Tìm kiếm, lọc đa tiêu chí & phân trang
- **Thiết kế URI & Tham số:** Tài nguyên số nhiều `/api/courts`, lọc bằng query params chuẩn REST (`q`, `district`, `date`, `from_time`, `to_time`, `skill`, `max_price`, `only_available`, `include_past`, `sort`, `limit`, `offset`). Hỗ trợ `limit` tối đa `200` (`max(min(limit, 200), 1)`) và `offset >= 0`.
- **Bảo mật & Validation:** Nếu `date`/`from_time`/`to_time` sai định dạng trả `400`; mặc định ẩn kèo đã hủy (`trang_thai != "cancelled"`) và kèo đã kết thúc; **không bao giờ trả `host_phone` hoặc `email` trong danh sách**.
- **Ví dụ Request:**
  `GET /api/courts?district=Hai%20B%C3%A0%20Tr%C6%B0ng&only_available=true&limit=20&offset=0`
- **Ví dụ Response (`200 OK`):**
  ```json
  {
    "so_luong": 1,
    "tong": 1,
    "data": [
      {
        "id": 1,
        "ten_san": "Sân cầu lông Bách Khoa",
        "khu_vuc": "Hai Bà Trưng",
        "ngay_choi": "2026-12-17",
        "gio_bat_dau": "19:00",
        "gio_ket_thuc": "21:00",
        "trinh_min": 2,
        "trinh_max": 4,
        "trinh_do": "Từ Trung bình - Yếu đến Khá",
        "trang_thai_hien_thi": "open",
        "nhan_trang_thai": "Đang mở",
        "gia_thue": 60000.0,
        "tien_coc": 20000.0,
        "tong_slot": 6,
        "slot_trong": 4,
        "host": { "id": 2, "username": "host_hung", "diem_uy_tin": 4.6, "nhan_uy_tin": "trusted" },
        "is_owner": false,
        "my_booking": null
      }
    ]
  }
  ```

### 2.2. `POST /api/bookings` — Đăng ký ghép sân, chống Overbooking & Idempotency
- **Thiết kế HTTP & Phân quyền:** Tạo mới tài nguyên đặt chỗ qua `POST /api/bookings` với Bearer JWT (`get_current_user`). Chặn `admin` (`403`) và chủ kèo tự đặt kèo của mình (`400`).
- **Validation & Chống gửi trùng (Idempotency):**
  - Kiểm tra `1 <= so_luong_slot <= 4` (`400`), phương thức cọc hợp lệ (`momo`/`vnpay`/`bank`) nếu `tien_coc > 0` (`400`).
  - Chặn gửi trùng nếu đã có booking `pending`/`approved`/`rejected` trên cùng kèo (`409`) và bảo vệ ở tầng DB bằng partial unique index `uq_booking_active`.
  - Xử lý tranh chấp đồng thời: nếu hai người bấm cùng lúc vào slot cuối, hàm `reserve_slots` chỉ cho một request thắng; request sau nhận `409 Conflict` (`{"detail": "Đã kín chỗ!"}`).
- **Ví dụ Request:**
  ```json
  { "court_id": 1, "so_luong_slot": 1, "loi_nhan": "Mình trình độ trung bình, xin ghép 1 slot.", "phuong_thuc": "momo" }
  ```
- **Ví dụ Response (`200 OK`) & Lỗi (`409 Conflict`):**
  ```json
  {
    "thong_bao": "Đã gửi yêu cầu tham gia Sân cầu lông Bách Khoa! Chủ sân sẽ xem xét và phản hồi cho bạn.",
    "booking_id": 15,
    "trang_thai": "pending",
    "slot_con_lai": 3,
    "thanh_toan": { "so_tien": 20000.0, "phuong_thuc": "momo", "trang_thai": "paid", "ma_giao_dich": "TXN261216..." },
    "lech_trinh_do": false
  }
  ```
  ```json
  { "detail": "Đã kín chỗ!" }
  ```

### 2.3. `POST /api/courts` — Chủ sân tạo ca vãng lai (`UC-02`)
- **Phân quyền:** Dùng dependency `require_verified_host` (`security.py`): `player` hoặc `host` chưa được Admin xác thực đều bị chặn bằng `403 Forbidden`.
- **Validation (`_clean_court_payload`):** Chặn ngày giờ quá khứ (`400`), `gio_ket_thuc <= gio_bat_dau` (`400`), `trinh_min > trinh_max` (`400`), `tien_coc > gia_thue` (`400`), thiếu một trong hai tọa độ `vi_do`/`kinh_do` (`400`).

### 2.4. `POST /api/reviews` & `POST /api/admin/reports/{report_id}/resolve`
- **`POST /api/reviews`:** Chỉ người chơi có booking `approved` hoặc chủ sân của trận đó mới được đánh giá (`403` cho người ngoài); chỉ mở khi trận đã kết thúc (`400` nếu chưa kết thúc); chặn đánh giá lặp bằng `UniqueConstraint(booking_id, reviewer_id)` (`409`).
- **`POST /api/admin/reports/{report_id}/resolve`:** Yêu cầu `require_admin` (`403` cho người thường); chỉ xử lý báo cáo đang `open` (`409` nếu đã xử lý trước đó); thực hiện các hành động (`hủy kèo`, `khóa tài khoản`) và thông báo người báo cáo trong cùng transaction.
