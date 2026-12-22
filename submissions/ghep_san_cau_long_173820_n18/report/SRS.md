# Đặc tả Yêu cầu Phần mềm — SRS (`SRS.md`)

> Hệ thống: **Badminton Connect** (`CS-16`, `ghep_san_cau_long_173820_n18`)  
> Tài liệu chuẩn hóa theo góp ý của giảng viên và đối chiếu trực tiếp với mã nguồn `src/`.

## 1. Khảo sát hiện trạng & phân tích giải pháp tương tự

### 1.1. Thực trạng tìm kiếm & ghép sân cầu lông tại Hà Nội
- Hiện tại, phần lớn người chơi cầu lông vãng lai và các chủ sân/chủ nhóm cố định tại Hà Nội kết nối qua các nhóm Facebook cộng đồng hoặc nhóm chat Zalo.
- **Các bất cập thực tế ghi nhận:**
  1. *Thông tin phân mảnh, trôi bài nhanh:* Bài đăng tuyển người mới liên tục đẩy bài cũ xuống dưới, người tìm sân phải đọc thủ công từng bài để đối chiếu địa điểm, giờ chơi và mức giá.
  2. *Thiếu bộ lọc có cấu trúc:* Nhóm mạng xã hội không hỗ trợ lọc đồng thời theo Quận/Huyện, khung giờ, dải trình độ (`Newbie` → `Giỏi`), số slot còn trống hay hiển thị trực quan trên bản đồ khu vực Hà Nội.
  3. *Khó kiểm soát tình trạng "bùng kèo" & nhận quá số người:* Không có bộ đếm chỗ trống nguyên tử (dễ nhận dư người khi nhiều người nhắn tin cùng lúc) và thiếu hồ sơ điểm uy tín để sàng lọc người chơi hay hủy sát giờ.

### 1.2. So sánh với giải pháp tương tự

| Tiêu chí | Nhóm Facebook / Zalo cộng đồng | Nền tảng đặt sân theo khung giờ (vd. Alobo `datlich.alobo.vn`) | Badminton Connect (Nhóm 18) |
|---|---|---|---|
| **Mục tiêu chính** | Rao tin tự do, trao đổi cộng đồng | Đặt thuê nguyên sân theo giờ với chủ cụm sân kinh doanh | **Ghép người chơi vãng lai** vào các ca đánh còn thiếu slot |
| **Lọc theo trình độ & khu vực** | Thủ công, không có bộ lọc chuẩn | Chủ yếu lọc địa điểm / cụm sân trống | Lọc theo Quận/Huyện, ngày, khung giờ, trình độ (`1..5`), giá & từ khóa không dấu |
| **Bản đồ tương tác** | Không có | Có vị trí cụm sân | Bản đồ Leaflet + OpenStreetMap hiển thị ghim giờ chơi & khoảng cách |
| **Chống nhận quá slot (Overbooking)** | Phụ thuộc chủ nhóm chốt tay | Khóa lịch thuê nguyên sân | Khóa nguyên tử ở tầng DB (`UPDATE ... WHERE slot_trong >= n`) |
| **Đánh giá uy tín & chống bùng kèo** | Không có hệ thống chấm điểm | Tập trung đánh giá cơ sở vật chất sân | Đánh giá chéo **Host ↔ Player**, cờ `bung_keo`, nhãn `"Uy tín"` / cảnh báo |
| **Bảo vệ SĐT cá nhân** | Thường công khai SĐT trong bài viết/bình luận | Liên hệ qua số hotline cụm sân | Ẩn SĐT công khai; chỉ lộ hai chiều sau khi yêu cầu ghép được duyệt (`NFR-04`) |

## 2. Phân loại tác nhân (Actors)

1. **Người chơi vãng lai (`player`):** Tìm kiếm/lọc kèo, xem bản đồ, gửi yêu cầu ghép sân, theo dõi trạng thái duyệt, hủy đặt chỗ, đánh giá chủ sân sau trận, báo cáo vi phạm.
2. **Chủ nhóm / Chủ sân (`host`):** Cần được Admin xác thực (`host_verified=True`) trước khi đăng kèo; tạo/sửa/đóng/mở lại/hủy kèo; xem hồ sơ + điểm uy tín của người xin ghép để duyệt hoặc từ chối; đánh giá người chơi sau trận.
3. **Quản trị viên (`admin`):** Xác thực/thu hồi quyền chủ sân, khóa/mở khóa tài khoản vi phạm, tiếp nhận và xử lý báo cáo vi phạm (`resolved`/`dismissed`), hủy kèo vi phạm, theo dõi thống kê hệ thống.

## 3. Yêu cầu Chức năng (`FR-01` → `FR-11` & Quản trị)

| Mã | Tên chức năng | Mô tả yêu cầu | Trạng thái cài đặt trong `src/` |
|---|---|---|---|
| **FR-01** | Đăng ký / Đăng nhập & OTP | Đăng ký bằng Username + Email hoặc SĐT; xác thực OTP 6 số (hết hạn 5 phút, tối đa 5 lần nhập sai); đăng nhập bằng Username/Email/SĐT; giới hạn 5 lần sai trong 10 phút; quên & đặt lại mật khẩu. | ✅ Logic/JWT/bcrypt/OTP hash đã cài đặt; 🟡 gửi SMS/Email đang **giả lập** (`OTP_DEV_MODE=1`). |
| **FR-02** | Quản lý hồ sơ | Cập nhật họ tên, SĐT, email, khu vực thường chơi, tự đánh giá trình độ (`1: Newbie` → `5: Giỏi`), đổi mật khẩu, gửi yêu cầu nâng cấp làm Chủ sân. | ✅ Đã cài đặt (`routers/users.py`). |
| **FR-03** | Lịch sử tham gia | Xem danh sách kèo đã tạo (`GET /api/host/courts`) và lịch sử các lượt xin ghép sân (`GET /api/my-bookings`). | ✅ Đã cài đặt. |
| **FR-04** | Tạo ca vãng lai (Host) | Chủ sân đã xác thực tạo kèo với tên sân, địa chỉ, quận/huyện, tọa độ bản đồ, ngày/giờ chơi, trình độ Min–Max, tổng slot, chi phí/người, tiền cọc, ghi chú. | ✅ Đã cài đặt (`routers/courts.py`). |
| **FR-05** | Quản lý yêu cầu tham gia (Host) | Host xem danh sách yêu cầu kèm hồ sơ, cảnh báo lệch trình độ, điểm uy tín; thực hiện **Duyệt** hoặc **Từ chối** (hoàn slot + hoàn cọc). | ✅ Đã cài đặt (`routers/bookings.py`). |
| **FR-06** | Cập nhật trạng thái kèo | Host đóng kèo (`closed` — hiển thị *"Đã đủ người"*), mở lại (`reopen`), hủy kèo (`cancel` — hoàn cọc và báo Player), hoặc sửa kèo khi còn tối thiểu 2 tiếng trước giờ chơi. | ✅ Đã cài đặt (`rules.EDIT_LOCK_HOURS = 2`). |
| **FR-07** | Tìm kiếm & lọc nâng cao | Lọc theo Quận/Huyện, ngày, khung giờ (`from_time`–`to_time`), trình độ, giá tối đa, trạng thái còn chỗ, sắp xếp và tìm từ khóa không phân biệt dấu. | ✅ Đã cài đặt (`GET /api/courts`). |
| **FR-08** | Đăng ký ghép sân | Player gửi yêu cầu tham gia (1..4 slot/lượt), kèm lời nhắn và phương thức thanh toán cọc nếu kèo có cọc; hệ thống trừ slot và thông báo cho Host. | ✅ Ghép sân/trừ slot đã cài đặt; 🟡 cổng thanh toán cọc đang **giả lập**. |
| **FR-09** | Quản lý lịch chơi & nhắc lịch | Theo dõi trạng thái (`pending`/`approved`/`rejected`/`cancelled`), hủy đặt chỗ (hoàn cọc nếu trước ≥ 2 giờ), nhắc lịch trước 120 phút, xuất tệp `.ics`. | ✅ Trong app + WebSocket `/ws` + `.ics` đã cài đặt; ⬜ SMS/Email/Push ngoại tuyến chưa làm. |
| **FR-10** | Đánh giá chéo sau trận | Mở khóa sau khi trận kết thúc (`ket_thuc <= now`); mỗi người đánh giá 1 lần/booking; Host chấm `thai_do`, `trinh_do_thuc_te`, `bung_keo`; Player chấm `chat_luong_san`, `nhiet_tinh`, `minh_bach_chi_phi`. | ✅ Đã cài đặt (`routers/reviews.py`). |
| **FR-11** | Tính điểm uy tín & nhãn | Tính trung bình điểm các lượt đánh giá (`bung_keo` tính 1.0 điểm); gắn nhãn `"Uy tín"` (≥ 3 lượt và ≥ 4.0đ) hoặc `"Tài khoản thường xuyên bùng kèo"` (≥ 2 lần và ≥ 25%). | ✅ Đã cài đặt (`services.recalc_reputation`, `rules.reputation_label`). |
| **ADM-01** | Quản trị & xử lý báo cáo | Người dùng gửi báo cáo vi phạm (`POST /api/reports`); Admin xác thực/thu hồi Host, khóa/mở khóa tài khoản, xử lý báo cáo, xem thống kê. | ✅ Đã cài đặt (`routers/reports.py`, `routers/admin.py`). |

## 4. Yêu cầu Phi chức năng (`NFR-01` → `NFR-04`)

- **NFR-01 (Hiệu năng & Thời gian thực):** Lọc/tìm kiếm danh sách sân phản hồi nhanh (< 1 giây với dữ liệu vừa/nhỏ); biến động `slot_trong` và thông báo mới được đẩy tức thời qua WebSocket `/ws` (`realtime.py`).
- **NFR-02 (Tính khả dụng):** Giao diện thiết kế Mobile-First Responsive (`frontend/style.css`), thao tác từ trang chủ đến gửi yêu cầu ghép sân tối đa ≤ 3 bước chạm.
- **NFR-03 (Toàn vẹn dữ liệu & Xử lý đồng thời):** Khóa luồng cập nhật chỗ trống bằng câu lệnh nguyên tử `UPDATE courts SET slot_trong = slot_trong - n WHERE id = :id AND trang_thai = 'open' AND slot_trong >= :n` kết hợp chỉ mục duy nhất `uq_booking_active` trên `(user_id, court_id)` để ngăn triệt để overbooking và gửi trùng.
- **NFR-04 (Bảo mật & Quyền riêng tư liên hệ):** Mật khẩu băm `bcrypt`; API bảo vệ bằng Bearer JWT (`HS256`); **cột `phone` và `email` trên bảng `users` tuyệt đối không trả về trong API công khai** — số điện thoại hai bên chỉ hiển thị sau khi `booking.trang_thai == 'approved'`.

## 5. User Stories & Tiêu chí nghiệm thu chính

- **US-01 (Tìm sân nhanh):** *Là người chơi vãng lai, tôi muốn lọc kèo theo Quận, ngày và khung giờ để tìm nhanh sân phù hợp sau giờ làm.* → **AC:** Kết quả khớp bộ lọc không dấu, trả về `trang_thai_hien_thi` chính xác, đồng bộ ghim trên bản đồ Leaflet.
- **US-02 (Chống lố chỗ):** *Là chủ sân và người chơi, tôi muốn biết chính xác số slot còn lại và không bị nhận dư người khi hai người cùng bấm vào slot cuối.* → **AC:** Chỉ một request giữ được slot cuối, các request đến sau nhận HTTP `409` (*"Đã kín chỗ!"*), `slot_trong >= 0` luôn được bảo toàn.
- **US-03 (Sàng lọc uy tín):** *Là chủ sân, tôi muốn xem điểm uy tín và số lần bùng kèo của người xin ghép trước khi duyệt.* → **AC:** Màn hình chi tiết yêu cầu của Host hiển thị `diem_uy_tin`, `so_danh_gia`, `so_bung_keo`, `nhan_uy_tin_text` và cờ `lech_trinh_do`.

## 6. Đặc tả Use Case & Luồng dữ liệu (DFD)

### 6.1. Use Case trọng tâm
- **UC-01 (Đăng ký ghép sân):** *Tác nhân:* Player. *Tiền điều kiện:* Đã đăng nhập, kèo `open`, `slot_trong >= so_luong`, chưa có booking active/rejected cho kèo này. *Luồng chính:* Chọn kèo → chọn số slot & phương thức cọc (nếu `tien_coc > 0`) → trừ slot nguyên tử → tạo Booking `pending` → ghi Payment giả lập → thông báo Host + đẩy `/ws`. *Ngoại lệ:* Hết chỗ đồng thời → rollback, trả `409 "Đã kín chỗ!"`.
- **UC-02 (Tạo ca vãng lai):** *Tác nhân:* Host đã xác thực (`host_verified=True`). *Tiền điều kiện:* Đã đăng nhập với quyền `host` và được Admin xác thực. *Luồng chính:* Nhập thông tin sân, tọa độ, ngày/giờ, trình độ Min–Max, slot, giá/cọc → lưu `Court` → đẩy `/ws`. *Ngoại lệ:* Ngày giờ quá khứ hoặc `gio_ket_thuc <= gio_bat_dau` → HTTP `400`.

### 6.2. Luồng dữ liệu DFD
- **DFD mức 0:** Ba tác nhân (`Player`, `Host`, `Admin`) trao đổi yêu cầu và nhận kết quả với tiến trình trung tâm **Hệ thống Badminton Connect**.
- **DFD mức 1:** Phân rã thành 4 luồng xử lý gắn với 8 kho dữ liệu thực tế trong `models.py`: (1) Xác thực & Hồ sơ (`users`, `otp_codes`), (2) Quản lý Sân & Tìm kiếm (`courts`), (3) Ghép sân, Khóa slot & Cọc (`bookings`, `payments`, `notifications`), (4) Đánh giá uy tín & Quản trị (`reviews`, `reports`).
