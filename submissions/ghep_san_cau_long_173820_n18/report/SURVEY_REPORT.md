# Báo cáo Khảo sát & Phản hồi Người dùng (`SURVEY_REPORT.md`)

> Phục vụ Nhận xét 1 của giảng viên & Câu 6 (`KTPMUD_Danh_Gia_Cuoi_Ky_Do_An_v2.0.0`).
> **Bảo mật dữ liệu:** Toàn bộ cột định danh cá nhân (Họ tên/biệt danh, Email/Số điện thoại) đã được loại bỏ hoàn toàn trong tệp dữ liệu đính kèm [`survey_nhu_cau_anonymized.csv`](survey_nhu_cau_anonymized.csv). Không công khai link chỉnh sửa (`/edit`) hay link phân tích có mã truy cập (`AnalyzerToken`).

---

## 1. Khảo sát 1 — Khảo sát nhu cầu ghép sân cầu lông tại Hà Nội (trước/trong khi thiết kế)

- **Link điền form (chỉ dùng cho người tham gia):** [https://docs.google.com/forms/d/1eJXDNfF8YoB7Qq-RRGCxwijYEdgu2YAbLdOJmZ13IWQ/viewform](https://docs.google.com/forms/d/1eJXDNfF8YoB7Qq-RRGCxwijYEdgu2YAbLdOJmZ13IWQ/viewform)
- **Dữ liệu đã ẩn danh trong repo:** [`report/survey_nhu_cau_anonymized.csv`](survey_nhu_cau_anonymized.csv) (`PH-01` → `PH-15`)
- **Thời gian thu thập:** `27/09/2026` – `28/09/2026`
- **Số phản hồi:** **15 phản hồi hợp lệ**
- **Đối tượng & cách tiếp cận:** Tuyển chọn thuận tiện trong cộng đồng người chơi cầu lông tại Hà Nội: `12/15` (`80,0%`) thuộc nhóm tuổi `18–24` (học sinh/sinh viên) và `3/15` (`20,0%`) thuộc nhóm `25–34` (nhân viên văn phòng). Khu vực chơi phổ biến tập trung ở các quận nội thành: **Đống Đa**, **Thanh Xuân**, **Cầu Giấy**, **Hai Bà Trưng** và **Long Biên**.

### 1.1. Kết quả định lượng & định tính chính

| Nhóm câu hỏi | Kết quả ghi nhận (`n = 15`) |
|---|---|
| **Vai trò tham gia** | **7/15 (`46,7%`)** là người chơi vãng lai (`Player`); **4/15 (`26,7%`)** là chủ nhóm/chủ sân (`Host`); **4/15 (`26,7%`)** chỉ chơi kín với gia đình/người quen. |
| **Kênh tìm/tuyển hiện tại** | **7/7 (`100%`)** Player dùng hội nhóm Facebook/Zalo; **4/4 (`100%`)** Host đăng bài Facebook (kèm nhờ bạn bè giới thiệu). |
| **Vấn đề lớn nhất của Player (`n = 7`)** | **7/7 (`100%`)** gặp tình trạng *trôi bài đăng, khó tìm sân đúng khung giờ và khu vực*; **4/7 (`57,1%`)** gặp cảnh *trình độ bị lệch quá nhiều*; **3/7 (`42,9%`)** mất thời gian *nhắn tin xin vào nhưng chủ nhóm báo đã đủ người*. |
| **Vấn đề lớn nhất của Host (`n = 4`)** | **3/4 (`75,0%`)** gặp khó khăn *thu/chia tiền sân*; **2/4 (`50,0%`)** gặp tình trạng *bùng kèo sát giờ*; **2/4 (`50,0%`)** gặp *quá nhiều người nhắn tin xin vào cùng lúc (overbooking)*; **1/4 (`25,0%`)** phản ánh *trình độ thực tế không đúng tự nhận*. |
| **Tính năng Player ưu tiên nhất (`n = 7`)** | **7/7 (`100%`)** chọn *Lọc theo Quận/Huyện, Khung giờ*; **4/7 (`57,1%`)** chọn *Lọc theo mức trình độ*; **2/7 (`28,6%`)** chọn *Xem số slot trống thời gian thực*; **2/7 (`28,6%`)** chọn *Đánh giá sân/chủ nhóm*; **1/7 (`14,3%`)** chọn *Nhắc nhở trước giờ đánh*. |
| **Mức độ sẵn sàng dùng & đặt cọc** | **4/4 (`100%`)** Host sẵn sàng/có thể thử ứng dụng có điểm uy tín; **4/4 (`100%`)** Host ủng hộ cọc trước (2 ủng hộ hoàn toàn, 2 chọn cọc một phần). Về phía Player: **4/7 (`57,1%`)** sẵn sàng cọc 30k–50k qua app, **3/7 (`42,9%`)** chỉ muốn trả tiền mặt tại sân. |

### 1.2. Các thay đổi thiết kế & tính năng đã thực hiện từ Khảo sát 1

1. **Cho phép kèo không bắt buộc đặt cọc (`tien_coc = 0`) hoặc cọc linh hoạt (`tien_coc <= gia_thue`):** Do có `42,9%` Player chưa muốn cọc online, hệ thống không ép mọi kèo phải cọc; Host tự quyết định mức cọc khi tạo kèo (`src/routers/courts.py`).
2. **Đưa bộ lọc Quận/Huyện, Khung giờ, Trình độ và chỉ báo slot thời gian thực lên màn hình chính:** Đáp ứng đúng 3 nhu cầu đứng đầu của Player (`100%` và `57,1%`), kết hợp WebSocket `/ws` cập nhật `slot_trong` tức thời và cơ chế khóa nguyên tử `reserve_slots` chống overbooking.
3. **Bổ sung cờ cảnh báo lệch trình độ (`lech_trinh_do`) và đánh giá tiêu chí `"Trình độ thực tế đúng như hồ sơ"`:** Giải quyết trực tiếp phàn nàn của cả Host và Player về việc lệch trình độ thực tế.

---

## 2. Khảo sát 2 — Khảo sát đánh giá trải nghiệm người dùng (sau khi có bản web demo)

- **Kênh thực hiện:** Microsoft Forms (*Khảo sát đánh giá trải nghiệm người dùng* trên bản web triển khai `eclectic-eclair-a19237.netlify.app`).
- **Dữ liệu đã ẩn danh trong repo:** [`report/survey_trai_nghiem_anonymized.csv`](survey_trai_nghiem_anonymized.csv) (`Id = 1..18`, cột `Email` hoàn toàn là `anonymous` và đã được loại bỏ khỏi file CSV công khai).
- **Lưu ý bảo mật link:** Không đưa link `AnalysisPage.aspx?AnalyzerToken=...` hoặc link SharePoint cá nhân lên báo cáo, slide hoặc GitHub công khai theo đúng nhắc nhở bảo mật của giảng viên.
- **Thời gian thu thập:** `14/11/2026` – `06/12/2026`
- **Số phản hồi:** **18 phản hồi hợp lệ**
  - *Vai trò khi trải nghiệm:* **13/18 (`72,2%`)** Người chơi vãng lai; **3/18 (`16,7%`)** Người đã tạo sân; **2/18 (`11,1%`)** Người đã đặt sân.
  - *Tính năng được dùng nhiều nhất:* **Xin ghép sân** (`13/18`), **Bản đồ / vị trí** (`10/18`), **Bộ lọc tự động** (`6/18`), **Đăng kèo** (`5/18`).

### 2.1. Kết quả định lượng (thang 1–5, `n = 18`)

| Tiêu chí đánh giá | Điểm trung bình | Ghi nhận |
|---|:---:|---|
| **Đánh giá chung về sản phẩm** | **4,28 / 5,00** | `11/18` chấm `5/5`, `5/18` chấm `4/5`, `1/18` chấm `3/5`, `1/18` chấm `1/5` |
| **Giao diện, độ dễ nhìn** | **4,17 / 5,00** | Được khen *"đẹp, dễ dùng"* (`Id 11`, `14`) |
| **Tính năng hữu ích** | **4,11 / 5,00** | Giải quyết đúng nhu cầu tìm sân và tuyển người |
| **Độ dễ sử dụng** | **4,00 / 5,00** | Một số phản hồi mong muốn có hướng dẫn sử dụng / tìm nút đăng kèo rõ hơn |
| **Độ chính xác của thông tin** | **4,00 / 5,00** | Cần bổ sung thông tin chi tiết hơn (số sân cụ thể trong cụm sân) |
| **Tốc độ, độ mượt** | **4,00 / 5,00** | Phản hồi mượt trên cả desktop và mobile |
| **Cảm giác tin cậy, an toàn** | **3,94 / 5,00** | Thấp nhất trong 7 tiêu chí → thúc đẩy nâng cấp xác thực Host, ẩn SĐT & điểm uy tín |
| **Hiệu quả kết nối người chơi / sân** | **11/18 (`61,1%`)** *Có, rất hiệu quả* · **7/18 (`38,9%`)** *Một phần* | `100%` đánh giá sản phẩm có hiệu quả kết nối ở mức một phần đến rất hiệu quả |

### 2.2. Tổng hợp phản hồi định tính & các thay đổi đã làm / ưu tiên cải tiến

- **Phản hồi tích cực:** Tiện lợi, dễ dùng, dễ tìm kèo, giao diện đẹp, giải quyết đúng nhu cầu tìm sân và tuyển người (`Id 9, 10, 11, 14, 17, 18`).
- **Vấn đề chính người dùng góp ý:**
  1. Người dùng mới chưa biết cách tìm tính năng đăng kèo / thiếu hướng dẫn sử dụng (`Id 11, 17`).
  2. Bản đồ hiển thị dọc hơi nhỏ, muốn có nút phóng to toàn màn hình (`Id 17`).
  3. Cần bắt buộc/khuyến khích đặt cọc trước để tránh bùng kèo (`Id 17`), tăng độ tin cậy (`3,94/5`).
  4. Mong muốn có thêm thông tin sân số mấy trong cụm sân (`Id 17`), lọc/hiển thị giới tính slot (`Id 17`), chat & kết bạn (`Id 18`).

### Bảng kế hoạch cải tiến ưu tiên sau khảo sát

| Mức ưu tiên | Vấn đề ghi nhận từ khảo sát | Hành động đã làm / kế hoạch cải tiến | Trạng thái |
|:---:|---|---|:---:|
| **P1** | Thiếu hướng dẫn & khó tìm luồng đăng kèo cho Host (`Id 11, 17`) | Bổ sung tài khoản demo cụ thể (`thao`, `host_hung`), tách tab `Kèo của tôi` và luồng đăng ký làm Chủ sân rõ ràng trong `README.md` và giao diện | ✅ Đã cập nhật |
| **P2** | Mức tin cậy `3,94/5` & lo ngại bùng kèo nếu không cọc (`Id 17`) | Bổ sung xác thực Host bởi Admin (`host_verified`), cơ chế cọc linh hoạt (hoàn/mất cọc trước 2h), ẩn SĐT trước khi duyệt (`NFR-04`) và cảnh báo `"thường xuyên bùng kèo"` (`FR-11`) | ✅ Đã cài đặt |
| **P3** | Cần nhắc lịch chủ động trước giờ đánh | Bổ sung thông báo nhắc trước 120 phút qua WebSocket `/ws` và nút **Thêm vào lịch (`.ics`)** | ✅ Đã cài đặt |
| **P4** | Nút phóng to bản đồ toàn màn hình, ghi rõ số sân con, hiển thị tỷ lệ nam/nữ và chat nội bộ (`Id 17, 18`) | Đưa vào Backlog cải tiến ngay sau Tuần 15 (hiện có thể ghi số sân con trong trường `ghi_chu` của kèo) | ⬜ Backlog sau T15 |
