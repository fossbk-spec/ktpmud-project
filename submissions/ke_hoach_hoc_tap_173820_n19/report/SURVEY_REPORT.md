# Báo Cáo Khảo Sát & Phản Hồi Người Dùng — ke_hoach_hoc_tap_173820_n19

- **Đề tài:** Hệ thống Quản lý Tiến độ Project Môn KTPMUD (CS-8: `ke_hoach_hoc_tap`)
- **Mã nhóm:** `173820_n19`
- **Dữ liệu nguồn đã ẩn danh:** `report/survey_responses_anonymized.csv`

---

## 1. Phương pháp & Thiết kế khảo sát

- **Đối tượng khảo sát:** Sinh viên và người dùng thử nghiệm thực tế trên hệ thống `https://ktpm-gwde.onrender.com` (gồm Nhóm trưởng, Thành viên nhóm và Khách tham quan / Sinh viên lớp khác).
- **Cỡ mẫu & Thời gian thu thập:** **`n = 11`** phản hồi hợp lệ, thu thập qua Google Form từ `2026-11-14` đến `2026-12-15`.
- **Phân bổ vai trò trải nghiệm:**
  - Nhóm trưởng (Team Leader): **`6`** (`54.5%`)
  - Thành viên nhóm (Member): **`3`** (`27.3%`)
  - Khách tham quan / Sinh viên môn khác: **`2`** (`18.2%`)
- **Nhiệm vụ dùng thử:** Người tham gia đăng nhập hệ thống (tài khoản mẫu hoặc Google OAuth), thử thao tác trên bảng Kanban, theo dõi % đóng góp cá nhân, xem/nộp báo cáo tuần và nộp sản phẩm cuối kỳ.
- **Bảo vệ dữ liệu & Ẩn danh:** Biểu mẫu không thu thập họ tên thật, MSSV hay email cá nhân của người trả lời. Dữ liệu xuất ra chỉ giữ lại mã phản hồi ẩn danh (`R01`–`R11`), ngày trả lời và nội dung đánh giá.

---

## 2. Kết quả định lượng (Thang điểm 1–5)

| Câu hỏi / Tiêu chí đánh giá | Điểm TB | Thấp nhất | Cao nhất | Phân bổ điểm |
|---|---:|---:|---:|---|
| **C2:** Đăng nhập & Nhận diện tài khoản | **4.45** | 4 | 5 | 5đ (5), 4đ (6) |
| **C3:** Bảng công việc Kanban & Phân công nhiệm vụ | **4.27** | 3 | 5 | 5đ (4), 4đ (6), 3đ (1) |
| **C4:** Đo lường tiến độ & Tự động tính % đóng góp | **4.27** | 4 | 5 | 5đ (3), 4đ (8) |
| **C5:** Nộp báo cáo tiến độ tuần & Đính kèm tài liệu | **4.36** | 3 | 5 | 5đ (5), 4đ (5), 3đ (1) |
| **C6:** Nộp sản phẩm nghiệm thu cuối kỳ | **4.18** | 3 | 5 | 5đ (4), 4đ (5), 3đ (2) |
| **C7:** Giao diện & Tính trực quan | **4.09** | 3 | 5 | 5đ (2), 4đ (8), 3đ (1) |
| **C8:** Tốc độ phản hồi & Tính ổn định | **4.18** | 3 | 5 | 5đ (3), 4đ (7), 3đ (1) |
| **C10:** Đánh giá mức độ hài lòng chung | **4.36** | 4 | 5 | 5đ (4), 4đ (7) |

### Tính năng được đánh giá hữu ích nhất (Câu 9 — chọn nhiều đáp án)
| Tính năng | Số lượt chọn | Tỷ lệ |
|---|---:|---:|
| Bảng Kanban kéo thả trực quan & phân chia công việc rõ ràng | 7 / 11 | **63.6%** |
| Tự động tính toán % đóng góp minh bạch giữa các thành viên | 7 / 11 | **63.6%** |
| Đăng nhập tiện lợi bằng tài khoản Google cá nhân | 7 / 11 | **63.6%** |
| Nộp và xem lại các file báo cáo tuần (`.docx`, `.pptx`, `.pdf`) | 7 / 11 | **63.6%** |
| Nộp link GitHub / Demo và tài liệu sản phẩm cuối kỳ | 5 / 11 | **45.5%** |

---

## 3. Phân tích định tính & Các vấn đề phát hiện

- **Phản hồi tích cực:** `100%` người dùng (`11/11`) đánh giá mức độ hài lòng chung đạt từ `4/5` đến `5/5` (TB `4.36/5`). Các tính năng cốt lõi (Kanban, tự tính % đóng góp, đăng nhập Google, báo cáo tuần) đều đạt mức đồng thuận cao (`63.6%`).
- **Điểm cần cải thiện nhìn từ dữ liệu:**
  1. **C7 — Giao diện & Tính trực quan (`4.09/5`)** là tiêu chí có điểm trung bình thấp nhất trong khảo sát; cần giảm bớt chi tiết trang trí rườm rà và hiển thị thông tin rõ ràng hơn.
  2. **C6 — Sản phẩm cuối kỳ (`4.18/5`, có 2 phiếu `3/5`)**: Người dùng chỉ có mục nộp sản phẩm cuối kỳ mà thiếu kênh để giảng viên theo dõi bản chạy thử (Demo) và trao đổi sửa lỗi liên tục giữa kỳ.
  3. **C8 — Tốc độ & Tính ổn định (`4.18/5`, có 1 phiếu `3/5`)** và **C5 (`1` phiếu `3/5`)**: Thời điểm giữa tháng 11 có hiện tượng tự reload trang khi đồng bộ ngầm và người dùng phải tải file `.docx` về máy mới xem được nội dung.
- **Góp ý mở (Câu 11):** Đa số phản hồi trả lời `"không"` hoặc để trống (`R06`, `R07`, `R10`), có `1` phản hồi ghi `"có"` (`R08`) nhưng chưa mô tả chi tiết — cho thấy cần bổ sung câu hỏi gợi mở cụ thể hơn ở các đợt khảo sát sau.

---

## 4. Backlog 3 cải tiến ưu tiên từ phản hồi người dùng

| Ưu tiên | Vấn đề xuất phát từ khảo sát | Hành động cải tiến | Trạng thái & Bằng chứng |
|:---:|---|---|---|
| **P1** | **C7 (`4.09/5`) & C5:** Giao diện nhiều icon gây rối và phải tải file báo cáo về máy để đọc | Tối giản giao diện sang chữ thuần (bỏ toàn bộ icon minh họa) và bổ sung trình **xem trực tiếp `.docx`, `.pdf`, `.xlsx` ngay trên web** vẫn giữ nút tải về | **Đã hoàn thành** (commits `81ee170`, `df9928d`) |
| **P2** | **C6 (`4.18/5`):** Thiếu nơi theo dõi link chạy thử và trao đổi sửa đổi thường xuyên trước hạn cuối kỳ | Xây dựng mục mới **Sản phẩm Demo (`demo.html`)** với bảng `demos` và `demo_comments` cho phép Giảng viên và Nhóm trưởng phản hồi hai chiều | **Đã hoàn thành** (commits `b07c0c1`, `ba42a0a`) |
| **P3** | **C8 (`4.18/5`) & C2:** Ổn định đồng bộ, bỏ reload lặp, hỗ trợ import Excel linh hoạt & tăng tốc truy vấn DB | Sửa vòng lặp reload (`dece948`), hỗ trợ import Excel thiếu email & ghép tài khoản Google chờ duyệt (`ce66fdc`), bổ sung `CREATE INDEX` SQLite | **Đã hoàn thành** |
