# BÁO CÁO KHẢO SÁT NGƯỜI DÙNG — THAMTHUOC v1.1

| Thông tin | Nội dung |
|---|---|
| Đề tài | CS-10 — Hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc |
| Nhóm | 173820_n06 |
| Ngày tổng hợp | 16/12/2026 |
| Số phản hồi | 24 |
| Góp ý tự do | 6 |
| Biểu mẫu | [Google Forms — khảo sát sản phẩm](https://forms.gle/hTaw1T8yVAW5DXkh7) |
| Website | [ThamThuoc](https://thamthuoc.vercel.app/) |

## 1. Mục tiêu và phương pháp

Thu thập đánh giá trải nghiệm người dùng với hệ thống ThamThuoc (tên DrugApp được sử dụng trong biểu mẫu khảo sát), xác định các ưu điểm và vấn đề cần cải thiện. Khảo sát gồm 8 tiêu chí theo thang Likert 1–5: 1 rất không hài lòng, 2 không hài lòng, 3 bình thường, 4 hài lòng, 5 rất hài lòng; thêm một câu góp ý không bắt buộc.

Số liệu lấy từ bản tóm tắt biểu mẫu do nhóm cung cấp. Mỗi tiêu chí có 24 lượt đánh giá; 6 người gửi nội dung góp ý. Điểm trung bình là tổng điểm có trọng số chia cho 24; tỷ lệ hài lòng là tỷ lệ chọn mức 4 hoặc 5.

## 2. Kết quả định lượng

| Tiêu chí | 1 | 2 | 3 | 4 | 5 | Điểm TB / 5 | Hài lòng (4–5) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Giao diện (Dễ nhìn, dễ sử dụng) | 0 | 0 | 2 | 12 | 10 | 4,33 | 22/24 (91,7%) |
| Tra cứu thuốc (Tìm kiếm và hiển thị thông tin phù hợp) | 0 | 0 | 3 | 11 | 10 | 4,29 | 21/24 (87,5%) |
| OCR (Nhận dạng được nội dung đơn thuốc) | 0 | 0 | 5 | 13 | 6 | 4,04 | 19/24 (79,2%) |
| Đối chiếu thuốc (Xác định đúng thuốc trong cơ sở dữ liệu) | 0 | 0 | 2 | 16 | 6 | 4,17 | 22/24 (91,7%) |
| Kiểm tra tương tác (Hiển thị cảnh báo có căn cứ) | 0 | 0 | 5 | 10 | 9 | 4,17 | 19/24 (79,2%) |
| Tốc độ (Thời gian phản hồi hợp lý) | 0 | 2 | 7 | 10 | 5 | 3,75 | 15/24 (62,5%) |
| Độ tin cậy (Thông tin rõ ràng, có nguồn tham khảo) | 0 | 0 | 4 | 12 | 8 | 4,17 | 20/24 (83,3%) |
| Mức độ hài lòng (Đánh giá tổng thể) | 0 | 0 | 2 | 16 | 6 | 4,17 | 22/24 (91,7%) |

**Kết quả nổi bật:**

- Hài lòng tổng thể: **4,17/5**; 22/24 người (91,7%) chọn hài lòng hoặc rất hài lòng; 2/24 chọn bình thường, không có đánh giá mức 1–2.
- Giao diện đạt 4,33/5 (cao nhất); tra cứu thuốc đạt 4,29/5.
- OCR đạt 4,04/5; 19/24 người (79,2%) đánh giá mức 4–5.
- Tốc độ đạt 3,75/5 (thấp nhất); 15/24 người (62,5%) đánh giá mức 4–5 và 2/24 (8,3%) không hài lòng.
- Không phát sinh đánh giá mức 1 ở cả tám tiêu chí.

### Minh chứng biểu đồ khảo sát

![Biểu đồ tổng hợp của biểu mẫu do nhóm cung cấp](evidence/survey/survey_chart.webp)

Biểu đồ là ảnh tổng hợp thực tế do nhóm cung cấp, không phải hình dựng lại. Bảng số liệu và chỉ số tính toán có thể đối chiếu trong [survey_summary.csv](evidence/survey/survey_summary.csv).

## 3. Góp ý tự do (6 phản hồi)

| Mã | Nội dung góp ý | Phân loại |
|---|---|---|
| FB01 | dùng trên điện thoại khá ổn | Điểm mạnh: sử dụng trên điện thoại |
| FB02 | 1 số chữ hơi khó nhìn khi chuyển sang chế độ tối | Cần cải thiện: tương phản chế độ tối |
| FB03 | Tốc độ phản hồi khi tra cứu đơn thuốc hơi chậm 1 chút | Cần cải thiện: thời gian phản hồi đơn thuốc |
| FB04 | chụp ảnh vỏ hộp thuốc ra thông tin luôn khá tiện | Điểm mạnh: nhận diện bao bì |
| FB05 | thông tin đưa ra có vẻ đúng, nếu là thông tin đã được xác thực thì rất tốt | Cần cải thiện: nguồn và độ tin cậy cảm nhận |
| FB06 | thời gian tra cứu bằng hình ảnh nhanh nhưng tra đơn thuốc đôi khi hơi lâu tí | Cần cải thiện: tốc độ phân tích đơn |

[File góp ý đã ẩn danh](evidence/survey/survey_feedback.csv). Nội dung được ghi theo văn bản nhóm cung cấp; mã FB01–FB06 chỉ đánh số ý kiến, không phải mã người trả lời trong biểu mẫu.

## 4. Tổng hợp và hướng cải thiện

| Vấn đề / điểm mạnh | Nhận định | Hướng xử lý |
|---|---|---|
| Giao diện và trải nghiệm điện thoại | Được đánh giá tích cực; có góp ý chữ khó nhìn khi bật chế độ tối | Rà màu chữ, nền và độ tương phản; kiểm thử nhiều viewport. |
| Tra cứu thuốc, ảnh bao bì | Người dùng đánh giá tra cứu và chụp bao bì thuận tiện | Duy trì hiển thị rõ thông tin; tiếp tục cải thiện đối chiếu danh mục. |
| Tốc độ phân tích đơn | Điểm thấp nhất; hai góp ý đề cập đơn thuốc chậm | Đo thời gian xử lý theo giai đoạn, tối ưu OCR/parser/cache, hiển thị trạng thái chờ rõ. |
| Độ tin cậy | Người dùng quan tâm thông tin đã được xác thực | Làm rõ nguồn và phạm vi dữ liệu, đánh dấu thông tin thiếu; không dùng đánh giá cảm nhận thay cho thẩm định y khoa. |

Các hướng trên là đề xuất cải thiện, không khẳng định đã hoàn tất sau khảo sát. Kết quả kiểm thử chức năng và OCR xem tại [Test_Report_Final.md](Test_Report_Final.md), [RTM.md](RTM.md).

## 5. Ẩn danh và giới hạn khảo sát

- Chỉ công bố thống kê tổng hợp và 6 góp ý không chứa thông tin định danh. Không công bố tên, email, MSSV, tài khoản, ảnh đơn thuốc hoặc thông tin sức khỏe cá nhân.
- Không có dữ liệu từng phiếu trả lời; không thể kiểm tra phân bố theo nhóm người dùng, tính tương quan giữa các tiêu chí hoặc xác minh độc lập cách lấy mẫu. Không dựng dữ liệu cá nhân để bổ sung 24 phiếu giả.
- Mẫu 24 phản hồi có quy mô nhỏ; kết quả phản ánh cảm nhận của nhóm người tham gia, không đại diện cho toàn bộ người dùng.
- Độ hài lòng đối với OCR, tương tác hoặc độ tin cậy không chứng minh độ chính xác y khoa và không xác nhận đơn thuốc an toàn.
- Kết quả dùng để định hướng hoàn thiện sản phẩm, không dùng để đưa ra kết luận lâm sàng.

## 6. Kết luận

Khảo sát cho thấy mức hài lòng tổng thể tích cực (4,17/5; 91,7% mức 4–5). Giao diện và tra cứu thuốc là các điểm mạnh; tốc độ phân tích đơn, độ tương phản chế độ tối và nguồn thông tin cần tiếp tục được ưu tiên cải thiện.
