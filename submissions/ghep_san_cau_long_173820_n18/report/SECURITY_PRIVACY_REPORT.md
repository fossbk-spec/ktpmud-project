# Báo cáo Đánh giá Bảo mật, Quyền riêng tư & Kiểm soát AI (`SECURITY_PRIVACY_REPORT.md`)

> Tài liệu bổ sung cho PR #64 (`submissions/ghep_san_cau_long_173820_n18/`) theo câu hỏi phản biện số 2.
> Tuân thủ nguyên tắc Zero PII/PHI: không đưa MSSV, họ tên đầy đủ, email cá nhân, mật khẩu thật hay API key lên repository công khai.

---

## 1. Đánh giá rủi ro bảo mật & quyền riêng tư của sản phẩm

### 1.1. Rủi ro lớn nhất: Lộ thông tin liên hệ cá nhân (PII — số điện thoại, email) & Lạm dụng quyền tạo kèo giả mạo
- **Bối cảnh nghiệp vụ:** Nền tảng kết nối người chơi cầu lông vãng lai và chủ sân. Nếu hiển thị công khai số điện thoại hoặc email của người tạo kèo (`Host`) và người xin ghép (`Player`) trên danh sách tìm kiếm hoặc API công khai, bất kỳ người lạ hay bot nào đều có thể thu thập (scrape) thông tin liên hệ để làm phiền hoặc lừa đảo. Đồng thời, nếu tài khoản thường tự nâng quyền `admin` hoặc tự đăng kèo thu tiền cọc mà không qua kiểm duyệt sẽ phát sinh rủi ro lừa đảo.
- **Biện pháp đã áp dụng & minh chứng trong mã nguồn:**
  1. **Ẩn thông tin liên hệ theo trạng thái duyệt (`NFR-04`):**
     - `src/services.py::user_public` (dòng 83–93) và `courts_to_dicts` (dòng 135–156) không bao giờ trả trường `phone` hoặc `email` trong dữ liệu công khai.
     - `src/routers/courts.py::get_court` (dòng 113–125) chỉ trả `host_phone` khi `current_user` là chủ kèo, `admin`, hoặc có `booking.trang_thai == "approved"`.
     - `src/services.py::serialize_my_booking` (dòng 184) và `serialize_request` (dòng 197) chỉ trả `host_phone` / `player["phone"]` khi `trang_thai == "approved"`.
     - `src/routers/users.py::get_public_profile` (dòng 96–110) bắt buộc đăng nhập (`get_current_user`) và chỉ trả `user_public(user)` (không có `phone`/`email`).
  2. **Kiểm soát phân quyền phía máy chủ (`RBAC`) & Xác thực chủ sân (`UC-02`):**
     - `src/routers/auth.py::register` (dòng 48–50) chặn đăng ký `role` ngoài `("player", "host")` (không cho tự đăng ký `admin`).
     - `src/security.py::require_verified_host` (dòng 87–96) và `require_admin` (dòng 81–84) kiểm tra quyền ở tầng server từ JWT đã giải mã.
     - `src/security.py::_load_user` (dòng 54–62) kiểm tra `user.is_active` mỗi lần gọi API, giúp chặn ngay cả JWT còn hạn nếu tài khoản bị Admin khóa.
  3. **Kiểm chứng tự động:** `src/tests/test_api.py::test_profile_update_and_privacy`, `test_booking_approve_flow_and_phone_privacy`, `test_unverified_host_cannot_create_court`, `test_player_cannot_create_court`, `test_admin_lock_and_unlock_user`.

### 1.2. Các rủi ro bảo mật khác đã xử lý & giới hạn tồn tại

| Hạng mục rủi ro | Biện pháp đã cài đặt (Minh chứng `src/`) | Giới hạn còn lại (đã công khai) |
|---|---|---|
| **Dò mật khẩu & lộ mật khẩu gốc** | Băm mật khẩu bằng `bcrypt` (giới hạn 72 byte) trong `src/security.py::hash_password`; giới hạn đăng nhập sai kiểu cửa sổ trượt trong `src/ratelimit.py` (`5` lần/10 phút theo `IP+username`, `30` lần/10 phút theo `IP` tại `src/routers/auth.py` dòng 131–142). | Bộ đếm `FailureLimiter` lưu trong bộ nhớ 1 tiến trình (khởi động lại sẽ xóa); đổi mật khẩu chưa thu hồi JWT cũ trước khi hết hạn (`720` phút). |
| **Lộ mã OTP & brute-force OTP** | Mã OTP 6 số chỉ lưu bản băm `HMAC-SHA256` trong bảng `otp_codes` (`src/rules.py::hash_otp`, `check_otp`), hết hạn 5 phút, gửi lại tối thiểu 30s, khóa mã sau `5` lần nhập sai (`src/routers/auth.py::_consume_otp`). | Chế độ `OTP_DEV_MODE=1` trả `otp_demo` trong API để thử nghiệm không cần SMS/Email; đổi SĐT/email ở hồ sơ chưa bắt xác thực OTP lại. |
| **Tấn công XSS trên giao diện** | Sử dụng hàm thoát ký tự HTML `esc()` trong `src/frontend/common.js` (dòng 101–102) khi render dữ liệu người dùng nhập vào DOM. | Phụ thuộc bản đồ/tìm địa chỉ OpenStreetMap/Nominatim từ trình duyệt. |
| **Rò rỉ bí mật / PII trên repo công khai** | Loại `.env`, `badminton.db`, `*.bak` khỏi Git bằng `src/.gitignore`; thay MSSV trong `submission.json` bằng mã `173820_n18_tv1`, `173820_n18_tv2`; ẩn danh hoàn toàn 2 file CSV khảo sát trong `report/`. | Trong `src/security.py` (dòng 15) có `SECRET_KEY` mặc định cho môi trường dev; khi triển khai thật bắt buộc cấu hình biến môi trường `SECRET_KEY` và `ADMIN_PASSWORD`. |

---

## 2. Đánh giá rủi ro & kiểm soát khi sử dụng AI trong dự án

- **Khai báo đầy đủ:** Xem nhật ký chi tiết công cụ, mô hình (`Claude (Anthropic)`, `Gemini`, `Antigravity`), prompt tóm tắt, đầu ra đã sửa/loại bỏ và người chịu trách nhiệm trong [`AI_USAGE.md`](../AI_USAGE.md).
- **Các lỗi thực tế của AI đã được nhóm phát hiện và tự sửa khi rà soát:**
  1. *Lỗi SQL locking trên SQLite:* AI ban đầu gợi ý `SELECT ... FOR UPDATE` (không được SQLite hỗ trợ theo dòng); nhóm chuyển sang `UPDATE ... WHERE slot_trong >= n` nguyên tử (`src/services.py::reserve_slots`) + `PRAGMA journal_mode=WAL` (`src/database.py`).
  2. *Rủi ro XSS ở bản nháp Frontend:* Mã gợi ý ban đầu chèn chuỗi trực tiếp vào `innerHTML`; nhóm đã chuẩn hóa thoát chuỗi qua `esc()` (`src/frontend/common.js`).
  3. *Kiểm soát thông tin nhạy cảm & số liệu:* Rà soát và loại bỏ số liệu không nguồn, gỡ link chỉnh sửa/token Google Form & Microsoft Forms khỏi báo cáo/slide và ẩn danh hoàn toàn dữ liệu khảo sát.
