# Báo cáo Review Chéo (Peer Review) — Nhóm 24 (`173820_n24`)

- **Nhóm thực hiện review:** Nhóm 18 (`173820_n18` — Đề tài `CS-16`: Nền tảng kết nối và ghép nhóm người chơi cầu lông ở Hà Nội)
- **Nhóm được review:** Nhóm 24 (`173820_n24` — Đề tài `CS-19`: *Hệ thống đặt phòng trực tuyến cho khách sạn, nhà nghỉ và homestay — StayEasy*)
- **Đối tượng kiểm tra:**
  - Website triển khai thực tế: [https://dat-phongtt.onrender.com/](https://dat-phongtt.onrender.com/) (kiểm tra ngày 17/12/2026)
  - Pull Request trên `fossbk-spec/ktpmud-project`: [PR #73 (`submit/dat_phong_tt_173820_n24`)](https://github.com/fossbk-spec/ktpmud-project/pull/73)

---

## 1. Tổng quan & Điểm mạnh ghi nhận

1. **Sản phẩm đã triển khai trực tuyến thật (Live Deployment):**
   - Website **StayEasy** hoạt động ổn định tại `https://dat-phongtt.onrender.com/` (Python/Django + Gunicorn + WhiteNoise trên Render, CSDL PostgreSQL Neon).
   - Các trang công khai (`/accounts/login/`, `/accounts/register/`, `/bookings/lookup/`) trả về `HTTP 200 OK`, giao diện Bootstrap 5.3.3 sạch sẽ, hỗ trợ responsive và menu điều hướng rõ ràng.
2. **Kiến trúc mã nguồn Django tổ chức tốt & có chiều sâu nghiệp vụ:**
   - Mã nguồn trong `src/` tách rõ 4 phân hệ nghiệp vụ: `accounts/` (tài khoản, giới thiệu/phê duyệt chủ cơ sở, audit), `hotels/` (quản lý cơ sở lưu trú, loại phòng, tạo phòng hàng loạt, phân quyền `HotelMembership` trong `hotels/permissions.py`), `bookings/` (tìm phòng trống, giữ chỗ 15 phút trong `bookings/services.py` và lệnh dọn giữ chỗ `expire_holds.py`), `payments/` (tạo mã thanh toán `payments/vietqr.py` và xác nhận thanh toán).
   - Có lệnh nạp dữ liệu mẫu (`hotels/management/commands/seed_demo.py`) và bộ kiểm thử tự động cho luồng đặt phòng (`bookings/tests.py`, 125 dòng).
3. **Bảo mật web cơ bản được cấu hình đầy đủ:**
   - Form đăng nhập/đăng ký sử dụng `csrfmiddlewaretoken` của Django; phản hồi HTTP bật `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy: same-origin` và `HttpOnly/SameSite=Lax` cho cookie phiên.
4. **Cấu trúc `README.md` rõ ràng:**
   - Đầy đủ 6 mục theo mẫu của môn học, có sơ đồ kiến trúc Mermaid, bảng phạm vi `Đã làm / Đang làm / Chưa làm / Ngoài phạm vi` và hướng dẫn chạy từng bước trên Windows PowerShell.

---

## 2. Các vấn đề phát hiện & Góp ý cải thiện (theo mức độ ưu tiên)

### 2.1. Luồng trải nghiệm & Tài khoản demo trên bản deploy (Ưu tiên cao)
1. **Trang chủ `/` bắt buộc đăng nhập (`302 -> /accounts/login/?next=/`):**
   - *Hiện trạng quan sát được:* Khi truy cập trực tiếp `https://dat-phongtt.onrender.com/` chưa đăng nhập, máy chủ chuyển hướng `302 Found` về `/accounts/login/?next=/`. Tiêu đề trang đăng nhập cũng ghi *"Dành cho Chủ cơ sở, Quản lý và Lễ tân"*.
   - *Mâu thuẫn với `README.md`:* Kịch bản 1 trong `README.md` mô tả *"Khách tìm kiếm phòng: Truy cập trang chủ → chọn cơ sở lưu trú → nhập ngày nhận phòng và trả phòng → xem danh sách phòng trống"*.
   - *Đề xuất:* Cho phép khách vãng lai truy cập công khai trang chủ `/`, trang chi tiết cơ sở lưu trú và tìm phòng trống mà không cần đăng nhập; chỉ yêu cầu đăng nhập ở các đường dẫn quản trị (`/dashboard/...`).
2. **Thiếu tài khoản demo cụ thể trong `README.md` và trang đăng nhập:**
   - *Hiện trạng:* `README.md` có nhắc chạy `python manage.py seed_demo` ở môi trường cục bộ nhưng chưa liệt kê tên đăng nhập/mật khẩu mẫu cho từng vai trò (Chủ cơ sở, Lễ tân, Quản trị viên) để người chấm hoặc nhóm review chéo có thể đăng nhập trải nghiệm trực tiếp `/dashboard/hotels/11/` trên bản deploy Render.
   - *Đề xuất:* Bổ sung bảng tài khoản demo (dữ liệu synthetic) ngay cạnh link web trong `README.md` và báo cáo.

### 2.2. Tuân thủ quy ước đặt tên file & quy định repo công khai (Ưu tiên cao)
- Trong PR #73 có một số tệp vi phạm quy ước đặt tên của `CONTRIBUTING.md` / `HUONG_DAN_NOP_BAI.md` (*không dấu, không khoảng trắng, không ghi họ tên thật vào tên file*):
  1. `slides/N24_24_Phạm-Minh-Tiến_25_Nguyễn-Thế-Vũ_58_Phan-Xuân-Sơn (1) (1) (1).pptx` → Chứa **họ tên đầy đủ của thành viên**, dấu tiếng Việt và khoảng trắng. Cần đổi thành tên không dấu, không họ tên (ví dụ `slides/slide_bao_ve_n24.pptx`).
  2. `report/Báo cáo final_v1.docx` và `report/Sơ đồ C1 C2.drawio` → Chứa dấu tiếng Việt và khoảng trắng. Nên đổi thành `report/bao_cao_cuoi_ky.docx` và `report/so_do_c1_c2.drawio`.
  3. `report/screenshot-01.png.jpg` → Bị trùng 2 đuôi mở rộng `.png.jpg` và không khớp với đường dẫn `report/screenshot-01.png` được dẫn trong `README.md`.

### 2.3. Kiểm thử tự động & Hồ sơ Bài kiểm tra 3 (Ưu tiên trung bình)
1. **Độ phủ test giữa các app chưa đồng đều:**
   - App `bookings/tests.py` đã có 125 dòng kiểm thử, nhưng `accounts/tests.py`, `hotels/tests.py` và `payments/tests.py` hiện mới chỉ là tệp khung 3 dòng mặc định của Django.
   - *Đề xuất:* Bổ sung unit/integration test cho phân quyền `HotelMembership` (tránh chủ cơ sở A sửa dữ liệu cơ sở B), luồng xác nhận thanh toán VietQR và luồng giữ chỗ đồng thời khi 2 khách đặt phòng cuối cùng.
2. **Hoàn thiện hồ sơ Bài kiểm tra 3 trên PR:**
   - Bảng tiến độ Tuần 11–15 trong `README.md` hiện mới dừng ở Tuần 12 (`🚧`) và Tuần 13–15 còn `⬜`; chưa có `AI_USAGE.md`, bảng phân công/đóng góp, đặc tả API/RTM và báo cáo khảo sát người dùng ẩn danh theo yêu cầu nộp cuối kỳ.

---

## 3. Kết luận đánh giá chéo

Nhóm 24 đã xây dựng được một sản phẩm web Django hoàn chỉnh về mặt kiến trúc phân hệ (Accounts – Hotels – Bookings – Payments), có tính năng thực tế tốt (giữ chỗ 15 phút, VietQR, phân quyền theo cơ sở) và đã deploy chạy thật trên Render. Nếu khắc phục kịp thời 3 điểm chính — **(1) mở trang chủ công khai cho khách tìm phòng, (2) bổ sung tài khoản demo cụ thể, và (3) đổi tên các file chứa họ tên/dấu tiếng Việt trong PR #73 cùng bổ sung hồ sơ BKT-3** — sản phẩm và bài nộp của nhóm sẽ hoàn thiện và đạt chuẩn rất tốt.
