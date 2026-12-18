# Báo Cáo Khảo Sát & Phản Hồi Người Dùng (Đã Ẩn Danh — `Survey_Report_Anonymized.md`)

> **Học phần:** ET3260 — Nhóm `173820_n04` (`CS-18`: Soccer Booker)  
> **Liên kết biểu mẫu khảo sát (Google Form công khai):** https://docs.google.com/forms/d/e/1FAIpQLSdLfcBChaw678zjKpSEjtpaHi8TDD0rldwikwtzFKQyCy4i1g/viewform  
> **Nguyên tắc bảo vệ dữ liệu (Zero PII):** Không thu thập họ tên thật, số điện thoại, địa chỉ cá nhân hay email định danh; toàn bộ bản ghi được mã hóa thành mã ẩn danh `RESP-01` → `RESP-10`.

---

## 1. Phương pháp khảo sát & Thiết kế mẫu

- **Đối tượng & quy mô mẫu:** `N = 10` người dùng thực tế ở vai trò **Khách đặt sân (`CLIENT`)** — là sinh viên và người chơi bóng đá phong trào tại khu vực Hà Nội (không có Chủ sân tham gia khảo sát; nhóm trình bày minh bạch quy mô mẫu nhỏ `N = 10`, không suy diễn vượt quá dữ liệu).
- **Cách tuyển chọn:** Tuyển chọn thuận tiện trong nhóm sinh viên, câu lạc bộ bóng đá phong trào khu vực Bách Khoa – Hai Bà Trưng – Cầu Giấy, đồng ý tự nguyện dùng thử sản phẩm và điền biểu mẫu ẩn danh.
- **Nhiệm vụ dùng thử (Usability Tasks):**
  1. Tìm kiếm 1 cụm sân tại Hà Nội theo tên không dấu hoặc bản đồ GPS (`/#/booking`).
  2. Xem bảng giá & chọn 1 khung giờ trống, xác nhận giữ chỗ 4 giờ và thực hiện báo chuyển khoản cọc (`/#/checkout`).
  3. Kiểm tra đơn trong lịch sử đặt sân (`/#/profile`) và thử tạo/xem tin tại bảng tin Ghép kèo (`/#/match`).
- **Bộ câu hỏi đánh giá:** Thang đo **CSAT** (1–5 sao), **NPS** (0–10 điểm), **SUS** (10 câu Likert 1–5 quy đổi thang 100), thời gian hoàn thành nhiệm vụ đặt sân (giây), trạng thái hoàn thành tác vụ (`Thành công` / `Cần hỗ trợ`), cùng 2 câu hỏi mở (*Điểm hài lòng nhất* và *Điểm cần cải thiện*).

---

## 2. Dữ liệu phản hồi đã ẩn danh (`N = 10` Client)

| Mã ẩn danh | Nhóm đối tượng | Hoàn thành tác vụ | Thời gian đặt sân | CSAT (1–5) | NPS (0–10) | Nhóm NPS | SUS (0–100) | Nhận xét / Góp ý trọng tâm (đã tóm lược, ẩn danh) |
|:---:|---|:---:|:---:|:---:|:---:|:---:|:---:|---|
| `RESP-01` | SV chơi bóng 7v7 | Có | `1p35s` | 5 | 9 | Promoter | 87.5 | Lưới 6 khung giờ trực quan, xem giá từng ca rất nhanh; mong có thêm mã VietQR tự điền số tiền. |
| `RESP-02` | SV chơi bóng 7v7 | Có | `1p42s` | 5 | 10 | Promoter | 85.0 | Giữ chỗ 4 giờ có đồng hồ đếm ngược rõ ràng, tránh bị trùng sân giờ vàng. |
| `RESP-03` | Đội phong trào | Có | `1p50s` | 4 | 9 | Promoter | 82.5 | Bản đồ GPS tìm sân quanh Bách Khoa tiện; muốn xem ảnh thực tế và mô tả mặt sân rõ hơn. |
| `RESP-04` | SV chơi bóng 5v5 | Có | `1p55s` | 4 | 8 | Passive | 77.5 | Thao tác đặt sân mượt nhưng muốn xem luôn danh sách nước uống/thuê bóng cộng vào hóa đơn cuối. |
| `RESP-05` | SV chơi bóng 7v7 | Có | `1p28s` | 5 | 10 | Promoter | 90.0 | Giao diện sáng rõ, có nút điền nhanh demo và tìm sân không dấu rất dễ dùng. |
| `RESP-06` | Đội phong trào | Có | `1p45s` | 5 | 9 | Promoter | 85.0 | Tính năng Ghép kèo có chia tiền 50/50 và lọc trình độ rất sát nhu cầu thực tế. |
| `RESP-07` | SV chơi bóng 7v7 | Có | `1p45s` | 4 | 9 | Promoter | 80.0 | Cần gửi thông báo qua Zalo/Telegram khi chủ sân duyệt cọc để khỏi phải vào web F5. |
| `RESP-08` | Người đi làm | Có | `2p00s` | 4 | 8 | Passive | 77.5 | Lịch chọn ngày ở màn nhỏ trước đó bị thiếu cột Chủ Nhật, cần mở rộng để đặt cuối tuần dễ hơn. |
| `RESP-09` | SV chơi bóng 5v5 | Có | `1p38s` | 5 | 9 | Promoter | 82.5 | Quy trình đặt cọc và xem hóa đơn lịch sử rõ ràng, minh bạch. |
| `RESP-10` | Người đi làm | Cần hỗ trợ | `2p22s` | 3 | 6 | Detractor | 65.0 | Chưa quen tìm nút đổi mật khẩu và muốn chủ sân thấy rõ ghi chú chuyển khoản cọc của mình. |

---

## 3. Tổng hợp chỉ số định lượng & định tính

| Chỉ số | Mục tiêu ban đầu | Kết quả đo được (`N = 10`) | Đánh giá |
|---|:---:|:---:|---|
| **Tỷ lệ hoàn thành tác vụ (Task Completion Rate)** | `≥ 85%` | **`90.0%` (`9/10`)** | Đạt mục tiêu |
| **Thời gian đặt sân trung bình** | `< 2 phút 30 giây` | **`1 phút 48 giây` (`108s`)** | Đạt mục tiêu |
| **Điểm hài lòng (CSAT)** | `≥ 4.0 / 5.0` (`≥ 80%`) | **`4.40 / 5.0` (`90.0%` hài lòng 4–5★)** | Đạt mục tiêu |
| **Chỉ số sẵn sàng giới thiệu (NPS)** | `≥ +40%` | **`+60.0%`** (`7` Promoters, `2` Passives, `1` Detractor) | Đạt mục tiêu |
| **Điểm khả dụng hệ thống (SUS)** | `≥ 75 / 100` | **`81.25 / 100`** (mức *Tốt / Rất tốt*) | Đạt mục tiêu |

- **Phản hồi tích cực nổi bật:** Lưới 6 khung giờ minh bạch giá, cơ chế giữ chỗ 4 giờ chống trùng lịch, bản đồ GPS Hà Nội và bảng tin Ghép kèo sát thực tế.
- **Vấn đề người dùng chỉ ra:** (1) Lịch chọn ngày bị cắt cột Chủ Nhật; (2) Chưa thấy dịch vụ đi kèm cộng vào hóa đơn cuối và ghi chú chuyển khoản cọc chưa hiển thị phía Chủ sân; (3) Ảnh và mô tả thực tế của từng cụm sân chưa hiển thị từ DB; (4) Chưa có mã VietQR động và thông báo đẩy qua Zalo/Telegram.

---

## 4. Backlog cải tiến theo thứ tự ưu tiên (Từ phản hồi khảo sát)

| Ưu tiên | Hạng mục cải tiến | Nguồn phản hồi | Trạng thái đến `10/12/2026` | Bằng chứng triển khai |
|:---:|---|---|---:|---|
| **P0 (Cao nhất)** | Sửa lỗi lịch chọn ngày thiếu cột Chủ Nhật (`CN`) trên màn hình đặt sân | `RESP-08` | **Đã hoàn thành** | `DateSelector.tsx`, `DateSelector.css`, `DateSelector.test.tsx` (commit `8a0ed8f`) |
| **P0 (Cao nhất)** | Đồng bộ dịch vụ đặt trước vào hóa đơn Chủ sân, hiển thị ghi chú xác nhận cọc & tách doanh thu sân/dịch vụ | `RESP-04`, `RESP-10` | **Đã hoàn thành** | `V9__booking_services.sql`, `compat.routes.js`, `SettleInvoiceModal.tsx`, `OrdersPage.tsx` (commits `1f91918`, `8a0ed8f`) |
| **P1 (Cao)** | Lưu và hiển thị ảnh thực tế + mô tả từng cụm sân từ PostgreSQL; mở trang Đánh giá & Phản hồi phía Chủ sân | `RESP-03` | **Đã hoàn thành** | `V10__complex_media_and_owner_cleanup.sql`, `VenueCard.tsx`, `BookingField.tsx`, `AdminFeedbackPage.tsx` (commit `e3120af`) |
| **P2 (Trung bình)** | Tích hợp sinh mã VietQR động chứa sẵn số tiền cọc & mã đơn đối soát | `RESP-01` | **Lộ trình sau Tuần 15** | Ghi nhận tại Mục 5.2 báo cáo & Slide thuyết trình (`43` trang) |
| **P2 (Trung bình)** | Cảnh báo đa kênh tức thời qua Telegram/Zalo khi duyệt cọc hoặc sắp hết hạn giữ chỗ 4h | `RESP-07` | **Lộ trình sau Tuần 15** | Ghi nhận tại Mục 5.2 báo cáo & Slide thuyết trình (`43` trang) |
