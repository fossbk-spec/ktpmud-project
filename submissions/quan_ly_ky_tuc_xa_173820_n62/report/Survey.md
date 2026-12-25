# Khảo sát và phản hồi người dùng — Hệ thống Quản lý Ký túc xá B5 HUST

> Tài liệu này tổng hợp các con số đã có trong báo cáo nhóm. Repo chưa có bản xuất phản hồi thô; không suy diễn thêm câu trả lời từ form.

## 1. Phương pháp và nguồn dữ liệu

| Mục | Nội dung |
|---|---|
| Công cụ | [Google Forms — form khảo sát của nhóm](https://docs.google.com/forms/d/e/1FAIpQLSd9jPEZs5dIdeEsZ8IcgbMmdxeUHGLkfn-0NeppT3URvw6KVQ/viewform) |
| Mục đích | Ghi nhận trải nghiệm bản demo KTX B5, thiết bị sử dụng, trở ngại khi thao tác và chức năng được quan tâm cho phiên bản sau |
| Số người trả lời | 19 ở các câu hỏi về tài khoản, thiết bị và tính năng; câu hỏi về trở ngại có 17 câu trả lời |
| Cách tuyển chọn và thời gian | Không được ghi rõ trong bản tổng hợp đang có; vì vậy không khẳng định đây là mẫu ngẫu nhiên hoặc gán ngày thu thập cụ thể |
| Câu hỏi có số liệu tổng hợp | Vai trò tài khoản đã trải nghiệm; thiết bị; trở ngại thao tác; tính năng nâng cấp được chọn |
| Dữ liệu và quyền riêng tư | Repository có số liệu tổng hợp trong TEST_REPORT.md và report.docx, nhưng không có bản xuất phản hồi thô hay bằng chứng về cấu hình thu thập email/đồng ý tham gia. Không thể xác nhận tính ẩn danh của form chỉ từ các bảng tổng hợp |

Các số dưới đây phản ánh người tham gia trải nghiệm bản demo theo báo cáo nhóm; chúng không đại diện cho toàn bộ cư dân KTX B5. Câu chọn nhiều phương án được ghi rõ vì tổng lượt chọn có thể lớn hơn số người trả lời.

## 2. Tài khoản và thiết bị trải nghiệm

### 2.1 Tài khoản đã trải nghiệm

| Loại tài khoản | Số người | Tỷ lệ |
|---|---:|---:|
| Người quản lý | 3 | 15,8% |
| Sinh viên nội trú | 6 | 31,6% |
| Cả hai vai trò | 10 | 52,6% |
| **Tổng** | **19** | **100%** |

### 2.2 Thiết bị

| Thiết bị trải nghiệm | Số người | Tỷ lệ |
|---|---:|---:|
| Máy tính/laptop | 4 | 21,1% |
| Điện thoại di động | 7 | 36,8% |
| Cả máy tính và điện thoại | 8 | 42,1% |
| **Tổng** | **19** | **100%** |

Tính theo các nhóm thiết bị trong báo cáo, 15/19 người (78,9%) có dùng điện thoại ít nhất một phần.

## 3. Kết quả chính

### 3.1 Đánh giá bản demo

Báo cáo Word tổng hợp điểm trung bình **4,17/5 trên 8 tiêu chí**. Repo hiện không lưu điểm từng người hoặc điểm tách theo từng tiêu chí, nên không thể tái tính trung bình từ dữ liệu thô.

### 3.2 Trở ngại khi thao tác

Câu hỏi này có 17 câu trả lời và cho phép chọn nhiều vấn đề.

| Phản hồi | Lượt chọn | Tỷ lệ theo báo cáo |
|---|---:|---:|
| Không gặp lỗi hay trở ngại, thao tác mượt | 16 | 94,1% |
| Bảng dữ liệu hoặc chữ hiển thị hơi nhỏ trên điện thoại | 2 | 11,8% |
| Cần kiểm tra thêm nút bấm/điều hướng trang | 1 | 5,9% |

Các tỷ lệ có thể cộng vượt 100% do câu hỏi cho phép chọn nhiều phương án.

### 3.3 Chức năng được đề xuất

Câu hỏi có 19 câu trả lời và cho phép chọn nhiều phương án.

| Đề xuất | Lượt chọn | Tỷ lệ |
|---|---:|---:|
| Quét ảnh đồng hồ điện/nước để tự động tính tiền | 12 | 63,2% |
| Thông báo tự động qua Zalo OA hoặc email HUST | 9 | 47,4% |
| Chat giữa sinh viên và Ban Quản lý | 7 | 36,8% |
| Theo dõi thời hạn nội trú | 1 | 5,3% |
| AI lọc yêu cầu spam | 1 | 5,3% |
| Đăng ký gửi xe tháng | 1 | 5,3% |

Đây là đề xuất cho hướng phát triển; các lượt chọn không chứng minh chức năng đã được triển khai.

## 4. Hàm ý và hành động đề xuất

| Ưu tiên | Bằng chứng khảo sát | Hành động đề xuất | Trạng thái |
|---|---|---|---|
| Cao | 2/17 nêu chữ/bảng nhỏ trên điện thoại; 1/17 đề nghị kiểm tra nút/điều hướng | Rà soát cỡ chữ, độ rộng bảng, thao tác cuộn và các nút chính trên điện thoại | Đề xuất, chưa có log kiểm thử UI đầy đủ |
| Cao | 12/19 chọn đọc ảnh đồng hồ điện/nước | Đánh giá độ chính xác và quy trình người dùng xác nhận số đọc trước khi đưa vào backlog | Chưa triển khai |
| Trung bình | 9/19 chọn thông báo tự động | Đặc tả kênh, điều kiện gửi và quyền nhận thông báo cho hóa đơn/sửa chữa | Chưa triển khai |
| Sau đó | 7/19 chọn chat | Cân nhắc sau khi đánh giá khối lượng hỗ trợ, lưu trữ và phân quyền | Chưa triển khai |

## 5. Giới hạn

- Mẫu gồm 19 người trả lời; cách tuyển chọn và thời gian thu thập chưa được ghi rõ trong hồ sơ tổng hợp. Không suy rộng kết quả cho toàn KTX.
- Câu hỏi về trở ngại chỉ có 17 câu trả lời, khác với các câu có 19 câu trả lời.
- Dữ liệu thô, nguyên văn câu hỏi, câu trả lời tự do và cấu hình quyền riêng tư của form không được lưu trong repository; các kết quả trên chỉ tái hiện phần tổng hợp hiện có.
- Đây là phản hồi tự khai báo về bản demo; số liệu không thay thế phép đo hiệu năng, kiểm thử tự động hoặc kiểm thử UI có ghi log.

## 6. Minh chứng

- [TEST_REPORT.md, mục 6 — kết quả khảo sát](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md#L75)
- [report.docx — báo cáo nhóm và biểu đồ khảo sát](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/report.docx)
- [Google Forms — form khảo sát của nhóm](https://docs.google.com/forms/d/e/1FAIpQLSd9jPEZs5dIdeEsZ8IcgbMmdxeUHGLkfn-0NeppT3URvw6KVQ/viewform)
