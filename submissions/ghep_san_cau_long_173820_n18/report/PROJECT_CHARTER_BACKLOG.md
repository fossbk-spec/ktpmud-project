# Project Charter, Backlog & Quản lý thay đổi (`PROJECT_CHARTER_BACKLOG.md`)

> Phục vụ Hồ sơ SDLC (Mục III), Câu 1, Câu 3 và Câu 10 trong `KTPMUD_Danh_Gia_Cuoi_Ky_Do_An_v2.0.0`.

## 1. Project Charter & Phạm vi MVP

- **Tên dự án:** Badminton Connect — Nền tảng kết nối và ghép nhóm người chơi cầu lông ở Hà Nội (`CS-16`, `ghep_san_cau_long_173820_n18`).
- **Mục tiêu cốt lõi:** Giải quyết bài toán kết nối cung – cầu giữa người có sân cố định thiếu người chơi (`Host`) và người chơi vãng lai (`Player`) theo khu vực, khung giờ và trình độ tại Hà Nội; minh bạch chi phí và giảm rủi ro bùng kèo, đặt trùng chỗ.
- **Tác nhân hệ thống:** Người chơi vãng lai (`player`), Chủ nhóm / Chủ sân (`host`), Quản trị viên (`admin`).
- **Ràng buộc dự án:**
  - Triển khai thực tế trên kiến trúc tách biệt Frontend (Netlify) – Backend (Render) và hỗ trợ chạy cục bộ bằng một lệnh `uvicorn main:app --reload`.
  - Tuân thủ nguyên tắc Zero PII/PHI trên repository công khai: toàn bộ dữ liệu demo trong `src/seed.py` là dữ liệu tổng hợp (synthetic), không lộ số điện thoại/email công khai trước khi duyệt ghép sân (`NFR-04`).

## 2. Product Backlog & Tiêu chí nghiệm thu (Acceptance Criteria)

| ID | Hạng mục / User Story | Mức ưu tiên | Trạng thái (Tuần 15) | Tiêu chí nghiệm thu chính (Acceptance Criteria) |
|---|---|:---:|:---:|---|
| BL-01 | Đăng ký, đăng nhập, OTP & chống dò mật khẩu (`FR-01`) | Cao | ✅ Đã cài đặt (gửi OTP giả lập) | Tài khoản bắt buộc có Email hoặc SĐT hợp lệ; mật khẩu băm `bcrypt`; không tự đăng ký quyền `admin`; OTP 6 số lưu HMAC-SHA256, hết hạn 5 phút, khóa sau 5 lần sai; khóa tạm sau 5 lần đăng nhập sai trong 10 phút. |
| BL-02 | Quản lý hồ sơ & xác thực chủ sân (`FR-02`, `FR-03`, `UC-02`) | Cao | ✅ Đã cài đặt | Cập nhật họ tên, SĐT, khu vực, trình độ (`1..5`); hồ sơ công khai ẩn `phone`/`email`; người dùng muốn đăng kèo phải gửi yêu cầu và được Admin xác thực (`host_verified=True`). |
| BL-03 | Tạo, sửa, đóng/mở lại và hủy kèo (`FR-04`, `FR-06`, `UC-02`) | Cao | ✅ Đã cài đặt | Chặn ngày/giờ trong quá khứ; chặn `tien_coc > gia_thue`; khóa sửa kèo khi còn dưới 2 tiếng (`EDIT_LOCK_HOURS = 2`); hủy kèo tự hoàn cọc và thông báo cho người chơi giữ chỗ. |
| BL-04 | Tìm kiếm, lọc đa tiêu chí & bản đồ tương tác (`FR-07`, `US-01`, `NFR-01`) | Cao | ✅ Đã cài đặt | Lọc theo quận/huyện, ngày, khung giờ, trình độ nằm trong `[trinh_min, trinh_max]`, giá tối đa; tìm từ khóa không phân biệt dấu (`strip_accents`); ghim tọa độ Leaflet/OpenStreetMap. |
| BL-05 | Xin ghép sân & chống Overbooking (`FR-08`, `US-02`, `NFR-03`, `UC-01`) | Rất cao | ✅ Đã cài đặt | Cập nhật `slot_trong` bằng SQL `UPDATE ... WHERE slot_trong >= n` nguyên tử; chỉ mục duy nhất `uq_booking_active` chặn gửi trùng; khi hết chỗ trả HTTP `409` (*"Đã kín chỗ!"*). |
| BL-06 | Duyệt/từ chối yêu cầu & ẩn/lộ SĐT (`FR-05`, `NFR-04`) | Cao | ✅ Đã cài đặt | Chỉ chủ kèo được duyệt/từ chối; từ chối trả lại slot và hoàn cọc; SĐT hai bên chỉ lộ khi `booking.trang_thai == 'approved'`. |
| BL-07 | Thanh toán cọc giữ chỗ (`UC-01`) | Trung bình | 🟡 Giả lập | Lưu bản ghi `Payment` (`momo`/`vnpay`/`bank`), hoàn cọc khi hủy trước ≥ 2 giờ hoặc Host từ chối/hủy kèo, giữ cọc khi hủy sát giờ; chưa nối Webhook cổng thanh toán thật. |
| BL-08 | Đánh giá chéo & điểm uy tín (`FR-10`, `FR-11`, `US-03`) | Cao | ✅ Đã cài đặt | Chỉ mở khóa sau `ket_thuc <= now`; mỗi người chỉ đánh giá 1 lần/booking (`uq_review_once`); tự tính `diem_uy_tin`, gán nhãn `"Uy tín"` hoặc cảnh báo `"Tài khoản thường xuyên bùng kèo"`. |
| BL-09 | Thông báo realtime, nhắc lịch & xuất lịch `.ics` (`FR-09`, `NFR-01`) | Trung bình | 🟡 Đã làm in-app/WS/`.ics`; chưa làm SMS/Push | Đẩy `court_update` và `notification` qua WebSocket `/ws`; tác vụ nền nhắc trước 120 phút (`REMINDER_BEFORE_MINUTES = 120`); xuất `.ics`. |
| BL-10 | Quản trị viên & xử lý báo cáo vi phạm (`Admin`) | Trung bình | ✅ Đã cài đặt | Xác thực/thu hồi quyền chủ sân, khóa/mở khóa tài khoản (chặn cả JWT cũ), xử lý báo cáo (`resolved`/`dismissed`), thống kê `/api/admin/stats`. |

## 3. Nhật ký Quản lý thay đổi (Change Log — phục vụ Câu 3 BKT-3)

### Thay đổi 1: Nâng cấp kiến trúc từ bản MVP 3 bảng đơn giản sang mô hình 8 bảng + phân quyền phía máy chủ + tự động chuyển đổi dữ liệu
- **So với kế hoạch ban đầu:** Phiên bản thử nghiệm ban đầu chỉ có 3 bảng (`users`, `courts`, `bookings`), lưu lựa chọn vai trò Player/Host ở trình duyệt và cho phép chỉnh sửa không kiểm tra chặt chẽ quyền sở hữu/xác thực.
- **Nguyên nhân:** Khi đối chiếu với yêu cầu phân tích thiết kế (`FR-01`..`FR-11`, `NFR-03`, `NFR-04`, `UC-02`) và rà soát rủi ro bảo mật, bản 3 bảng không lưu được mã OTP, giao dịch cọc, đánh giá chéo, thông báo nhắc lịch, báo cáo vi phạm và dễ bị giả mạo vai trò từ phía client.
- **Tác động:**
  - *Kiến trúc & CSDL:* Mở rộng `src/models.py` từ 3 bảng lên 8 bảng (`users`, `courts`, `bookings`, `payments`, `reviews`, `notifications`, `reports`, `otp_codes`), bổ sung `src/security.py` kiểm tra JWT/role ở tầng server (`require_verified_host`, `require_admin`).
  - *Tương thích ngược:* Viết `src/legacy_migration.py` (kèm unit test `test_legacy_migration.py`) tự động sao lưu file `badminton.db` cũ thành `.bak` và chuyển toàn bộ user/password/court/booking sang lược đồ mới mà không mất dữ liệu.
  - *Tiến độ:* Cần thêm thời gian viết `legacy_migration.py` và đồng bộ lại tài liệu báo cáo/ERD (khoảng trống tài liệu cũ chỉ ghi 4 bảng đã được khắc phục ở bản nộp cuối).
- **Cách phê duyệt & kiểm soát:** Hai thành viên thống nhất phạm vi nâng cấp trước khi viết test tích hợp; mọi thay đổi được kiểm chứng qua `test_legacy_migration.py` (5 unit test) và `test_api.py`.

### Thay đổi 2: Tách bạch các tích hợp bên thứ ba (SMS/Email OTP, Webhook MoMo/VNPay, Push ngoại tuyến) thành lớp giả lập có điểm mở rộng rõ ràng
- **So với kế hoạch ban đầu:** Tài liệu phân tích ban đầu mô tả xác thực OTP SMS/Email, thanh toán cọc qua ví điện tử và nhắc lịch đẩy như các tính năng tích hợp trực tiếp.
- **Nguyên nhân:** Trong phạm vi đồ án môn học (nhóm 2 thành viên, 15 tuần) và môi trường deploy miễn phí (Render/Netlify), việc đăng ký tài khoản doanh nghiệp/merchant với cổng thanh toán thật và nhà mạng SMS vượt quá điều kiện triển khai thực tế và dễ phát sinh rủi ro lộ khóa API trên repository công khai.
- **Tác động:**
  - *Phạm vi & Kiến trúc:* Giữ nguyên toàn bộ luồng nghiệp vụ, kiểm tra hợp lệ và trạng thái dữ liệu trong `services.py` (`issue_otp`, `create_booking`, `settle_payment`, `notify`) và bật cờ cấu hình `OTP_DEV_MODE=1` cho môi trường demo; đánh dấu rõ phần **Giả lập / Chưa tích hợp** trong `README.md`, `src/README.md`, báo cáo và slide.
  - *Chất lượng:* Đảm bảo 100% luồng nghiệp vụ vẫn chạy thông suốt, có thể kiểm thử tự động và dễ thay thế bằng SDK/Webhook thật ở một điểm duy nhất trong `services.py`.
- **Cách phê duyệt & kiểm soát:** Cập nhật minh bạch bảng "Đã làm / Giả lập / Chưa làm" theo góp ý review của giảng viên để không gây hiểu nhầm giữa phần đã cài đặt và phần mô phỏng.

## 4. Backlog cải tiến sau Tuần 15

1. **Ưu tiên 1 (Bảo mật & Đồng bộ tài liệu):** Cập nhật báo cáo `.docx`/`.pptx` theo số liệu khảo sát ẩn danh thực tế; cấu hình thu hồi JWT khi đổi mật khẩu và yêu cầu OTP khi đổi SĐT/email ở hồ sơ.
2. **Ưu tiên 2 (Tích hợp cổng ngoài):** Thay thế `services.issue_otp` bằng nhà cung cấp Email/SMS thực tế (`OTP_DEV_MODE=0`), tích hợp MoMo/VNPay Sandbox Webhook kèm xác thực chữ ký HMAC.
3. **Ưu tiên 3 (Mở rộng hạ tầng):** Chuyển SQLite sang PostgreSQL khi chạy đa worker trên cloud; bổ sung Redis pub/sub cho WebSocket `/ws` và bộ đếm `ratelimit.py`.
