# Báo cáo khảo sát người dùng: DietCare (nhóm 05, lớp 173820)

| Thông tin | Nội dung |
|---|---|
| Mục đích | Khảo sát nhu cầu ở giai đoạn xác định yêu cầu, làm căn cứ chọn phạm vi MVP |
| Công cụ | Google Forms, 22 câu (câu 14 gồm 12 mục chấm điểm 1 đến 5) |
| Link phiếu | https://docs.google.com/forms/d/e/1FAIpQLScc_shB8TRQzB7M6WQy8igFx7BNh3i9gcEjjrUnNxsAlrUQ1g/viewform |
| Thời gian thu | 02/10/2026 đến 19/10/2026 |
| Cỡ mẫu | **N = 32** phản hồi hợp lệ |
| Dữ liệu đã ẩn danh | [`KhaoSat_AnDanh.csv`](KhaoSat_AnDanh.csv) (mã R01 đến R32, chỉ giữ ngày, bỏ giờ gửi) |

## 1. Phương pháp

- **Đối tượng và cách tuyển chọn:** chọn mẫu thuận tiện. Nhóm gửi link form vào nhóm chat của lớp học; người trả lời là các bạn trong lớp tự nguyện tham gia. Không có phần thưởng.
- **Cơ cấu mẫu:** 30/32 sinh viên (27 sinh viên năm 3, 4 năm 4), 1 người đi làm, 1 học sinh. 17/32 ở nhà trọ, 11/32 ở cùng gia đình, 3/32 ở ký túc xá.
- **Nhiệm vụ:** người trả lời chỉ điền phiếu về thói quen và nhu cầu, **chưa dùng thử sản phẩm** (ở thời điểm khảo sát sản phẩm chưa có).
- **Bảo vệ dữ liệu:** form không thu email, họ tên hay MSSV; không hỏi bệnh lý hay chỉ số sức khỏe cá nhân. Trước khi đưa lên GitHub, nhóm bỏ cột giờ gửi và đánh mã R01 đến R32. Phiếu không có câu xác nhận đồng ý riêng; việc tham gia là tự nguyện và ẩn danh.
- **Phỏng vấn sâu:** nhóm **không thực hiện**. Kết quả chỉ dựa trên khảo sát online.
- **Cách tính:** tỉ lệ = số người chọn / 32 (câu chọn nhiều đáp án thì tổng có thể vượt 100%). Với câu 14, điểm trung bình tính trên số người có trả lời mục đó; "mức cần" là tỉ lệ chọn 4 hoặc 5.

## 2. Kết quả định lượng

### 2.1. Thói quen và khó khăn hiện tại

| Câu hỏi | Kết quả chính (N = 32) |
|---|---|
| C5. Mức quan tâm dinh dưỡng | Bình thường 14 (43,8%); Khá quan tâm 10 (31,3%); Ít quan tâm 6 (18,8%); Rất quan tâm 1 (3,1%) |
| C6. Hình thức ăn bữa chính (nhiều lựa chọn) | Tự nấu 25 (78,1%); Quán ăn ngoài 22 (68,8%); Ăn cùng gia đình 10 (31,3%) |
| C8. Bỏ bữa | Thỉnh thoảng 17 (53,1%); Thường xuyên 9 (28,1%); Không 4 (12,5%) |
| C9. Mục tiêu (nhiều lựa chọn) | Ăn lành mạnh hơn 26 (81,3%); Duy trì cân nặng 10 (31,3%); Tăng cân 9 (28,1%); Tăng cơ 9 (28,1%); Giảm cân 8 (25,0%) |
| C10. Đang theo dõi lượng ăn | Chưa bao giờ 10 (31,3%); Từng thử nhưng bỏ 10 (31,3%); Thỉnh thoảng 8 (25,0%); Thường xuyên 4 (12,5%) |
| C11. Cách tra cứu (nhiều lựa chọn) | Google, website 15 (46,9%); Không dùng cách nào 11 (34,4%); Ghi chú điện thoại 9 (28,1%); Ứng dụng dinh dưỡng 3 (9,4%) |
| C12. Khó khăn (nhiều lựa chọn) | Khó duy trì thói quen 17 (53,1%); Khó ước lượng khẩu phần 11 (34,4%); Nhập liệu mất thời gian 8 (25,0%); Khó tìm dữ liệu món Việt 7 (21,9%); Không tin độ chính xác 5 (15,6%); Lo quyền riêng tư 4 (12,5%) |

### 2.2. Mức cần thiết của tính năng (C14, thang 1 đến 5)

| Tính năng | n | Điểm TB | Chọn mức 4-5 |
|---|---:|---:|---:|
| Tự động tính tổng năng lượng và dưỡng chất trong ngày | 31 | 3,90 | 24 (77,4%) |
| Gợi ý món ăn phù hợp với mục tiêu | 31 | 3,77 | 24 (77,4%) |
| So sánh lượng ăn với mục tiêu cá nhân | 31 | 3,90 | 21 (67,7%) |
| Thông báo khi vượt ngưỡng | 31 | 3,71 | 20 (64,5%) |
| Tự thêm món hoặc nhập từ nhãn dinh dưỡng | 31 | 3,55 | 19 (61,3%) |
| Xem lịch sử theo ngày, tuần, tháng | 31 | 3,58 | 19 (61,3%) |
| Tìm món theo tên hoặc nhóm thực phẩm | 31 | 3,61 | 18 (58,1%) |
| Tra cứu món Việt kèm calo, dưỡng chất | 31 | 3,48 | 16 (51,6%) |
| Nhắc nhở ghi bữa ăn | 31 | 3,45 | 15 (48,4%) |
| Xem biểu đồ, xuất báo cáo PDF | 31 | 3,23 | 14 (45,2%) |
| Quét mã vạch; Người thân được ủy quyền | 1 | không kết luận | mục thêm sau khi đa số đã trả lời |

### 2.3. Kỳ vọng về cách dùng

| Câu hỏi | Kết quả chính (N = 32) |
|---|---|
| C15. Cách ghi bữa ưa thích | Chụp ảnh món ăn 19 (59,4%); Tìm và chọn từ danh sách 11 (34,4%, gồm 1 người chọn "món thường dùng"); Quét mã vạch 1 (3,1%) |
| C16. Thời gian sẵn sàng mỗi ngày | Dưới 1 phút 9 (28,1%); 1 đến 3 phút 12 (37,5%); 3 đến 5 phút 7 (21,9%); trên 5 phút 1; không muốn ghi 2 |
| C17. Kênh nhắc nhở | Thông báo trên ứng dụng, web 24 (75,0%); Zalo 9 (28,1%); Email 5 (15,6%) |
| C18. Nền tảng | Cả web và di động 14 (43,8%); Chỉ di động 13 (40,6%); Chỉ web 2 (6,3%) |
| C19. Lo ngại khi lưu dữ liệu | Không lo 15 (46,9%); Hơi lo 7; Khá lo 7; Rất lo 1 (tổng có lo ngại 15, 46,9%) |
| C20. Sẵn sàng dùng thử | Có thể 19 (59,4%); Chắc chắn có 6 (18,8%); Chưa chắc 6 (18,8%) |
| C21. Mô hình | Miễn phí 15 (46,9%); Miễn phí cơ bản, trả phí nâng cao 11 (34,4%) |

### 2.4. Định tính (C22)

9/32 người có ghi góp ý; 7 người ghi "không có". Hai góp ý có nội dung: "dễ thao tác là được" và "nên làm app".

## 3. Nhóm đã dùng kết quả khảo sát thế nào

| Phát hiện | Quyết định trong DietCare | Trạng thái |
|---|---|---|
| 77,4% cần tự động tính tổng dinh dưỡng; 67,7% cần so với mục tiêu | Nhật ký tự cộng calo, đạm, tinh bột, chất béo theo bữa và so với kế hoạch cá nhân | Đã làm |
| 77,4% cần gợi ý món | Trang "Hôm nay ăn gì?" gợi ý theo calo còn lại của bữa | Đã làm |
| 64,5% cần cảnh báo vượt ngưỡng | Trang Cảnh báo dinh dưỡng | Đã làm |
| 65,6% chỉ chịu dành tối đa 3 phút; 34,4% khó ước lượng khẩu phần | Khẩu phần quen thuộc (1 bát, 1 đĩa), món gần đây, chép bữa hôm qua, tìm không dấu | Đã làm |
| 21,9% khó tìm dữ liệu món Việt; 61,3% cần tự thêm món | Kho 176 thực phẩm Việt, tách thành phần món, người dùng tự thêm món | Đã làm |
| 84,4% muốn dùng trên di động | Giao diện điện thoại, cài như ứng dụng (PWA) thay cho app native | Đã làm |
| 46,9% có lo ngại về dữ liệu | Không thu dữ liệu thừa, mật khẩu băm bcrypt, xóa vĩnh viễn tài khoản | Đã làm |
| 59,4% muốn ghi bữa bằng chụp ảnh | Đã thử OCR nhãn dinh dưỡng, độ chính xác trên ảnh thật thấp nên không đưa vào bản cuối | Chưa làm |
| 75% muốn nhắc nhở qua thông báo ứng dụng | Chưa có nhắc nhở | Chưa làm |

## 4. Backlog cải tiến ưu tiên

| Ưu tiên | Cải tiến | Căn cứ | Ước lượng |
|:---:|---|---|---|
| 1 | Khảo sát dùng thử sau khi có sản phẩm: giao 3 nhiệm vụ (lập kế hoạch, ghi 1 bữa, xem báo cáo), đo thời gian ghi một bữa và điểm SUS; mời thêm người ngoài lớp và người lớn tuổi | Khảo sát hiện tại chỉ đo nhu cầu, mẫu gần như toàn sinh viên năm 3 | 1 tuần |
| 2 | Nhắc nhở ghi bữa bằng thông báo đẩy của PWA theo khung giờ ăn | C17: 75% chọn thông báo trên ứng dụng; C12: 53,1% khó duy trì thói quen | 1 sprint |
| 3 | Ghi bữa bằng ảnh: bắt đầu từ ảnh nhãn dinh dưỡng đã có bộ đánh giá, chỉ bật khi độ chính xác đạt ngưỡng nhóm đặt ra | C15: 59,4% thích chụp ảnh | 2 sprint, cần nghiên cứu |
| 4 | Biểu đồ xu hướng theo tuần, tháng | C14: 61,3% cần xem lịch sử | 1 sprint |

## 5. Giới hạn

- Mẫu thuận tiện, nhỏ và đồng nhất (93,8% sinh viên, phần lớn năm 3), không đại diện cho người cao tuổi hay người có bệnh nền, là một nhóm người dùng đích. Các tỉ lệ chỉ dùng để định hướng, không suy rộng.
- Đây là khảo sát nhu cầu trước khi làm, chưa phải đánh giá sau khi dùng thử, nên chưa đo được mức hài lòng với sản phẩm thật.
- Hai mục của câu 14 (quét mã vạch, ủy quyền người thân) chỉ có 1 phản hồi nên không kết luận.
