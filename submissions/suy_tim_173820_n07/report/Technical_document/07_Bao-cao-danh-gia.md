# 07. BÁO CÁO ĐÁNH GIÁ KẾT QUẢ VÀ ĐỀ XUẤT CẢI TIẾN

## 7.1. Đánh giá kết quả hệ thống

Sau quá trình phân tích, thiết kế, xây dựng và kiểm thử, nhóm đã hoàn thiện hệ thống CardioCare – nền tảng web hỗ trợ quản lý bệnh nhân suy tim.

### 7.1.1. Kết quả đạt được

Hệ thống đã xây dựng được các chức năng chính phục vụ ba nhóm người dùng gồm Admin, Doctor và Patient.

Các kết quả nổi bật:

- **Quản lý tài khoản:** Hỗ trợ đăng nhập và phân chia giao diện, chức năng theo vai trò người dùng.
- **Quản lý thông tin bệnh nhân:** Hỗ trợ lưu trữ và hiển thị thông tin liên quan đến bệnh nhân.
- **Theo dõi sức khỏe:** Hỗ trợ ghi nhận và theo dõi các chỉ số sức khỏe theo những chức năng đã triển khai.
- **Quản lý lịch khám:** Hỗ trợ các thao tác liên quan đến lịch hẹn và lịch khám.
- **Trao đổi thông tin:** Hỗ trợ thông báo và chia sẻ thông tin giữa các nhóm người dùng theo phạm vi chức năng hiện có.

### 7.1.2. Đánh giá ưu điểm

- Giao diện được xây dựng theo hướng trực quan, dễ tiếp cận.
- Hệ thống có sự phân chia chức năng theo từng vai trò người dùng.
- Các thành phần Backend, Frontend và cơ sở dữ liệu được tổ chức riêng biệt.
- Hỗ trợ tập trung một số thông tin liên quan đến quá trình quản lý và theo dõi bệnh nhân.
- Có tài liệu kiểm thử và hình ảnh minh chứng cho các chức năng đã thực hiện.

### 7.1.3. Hạn chế

Bên cạnh các kết quả đạt được, hệ thống vẫn còn một số hạn chế:

- Chưa được triển khai và đánh giá trong môi trường bệnh viện thực tế.
- Dữ liệu sử dụng trong quá trình phát triển và kiểm thử chủ yếu là dữ liệu giả lập (Synthetic Data).
- Chưa có phản hồi thực tế từ bác sĩ, bệnh nhân và nhân viên y tế.
- Một số chức năng và quy trình quản lý vẫn cần được hoàn thiện, kiểm tra thêm.
- Chưa đánh giá đầy đủ hiệu năng, khả năng mở rộng và mức độ an toàn khi vận hành trên quy mô lớn.

## 7.2. Dữ liệu khảo sát và phân tích phản hồi người dùng

### 7.2.1. Tình trạng thu thập dữ liệu

Trong phạm vi thực hiện dự án, nhóm chưa có điều kiện tiếp cận và thu thập khảo sát thực tế từ các nhóm người dùng mục tiêu, bao gồm:

- Bác sĩ.
- Bệnh nhân.
- Nhân viên y tế.

Do đó, nhóm chưa có dữ liệu khảo sát thực tế đã ẩn danh để thực hiện thống kê và phân tích phản hồi người dùng.

Các đánh giá trong tài liệu này chủ yếu dựa trên quá trình phát triển, kiểm thử chức năng và tự đánh giá của nhóm. Nhóm không sử dụng dữ liệu khảo sát giả định thay thế cho phản hồi thực tế.

### 7.2.2. Định hướng khảo sát trong tương lai

Trong các giai đoạn phát triển tiếp theo, nhóm dự kiến thu thập ý kiến từ người dùng mục tiêu để đánh giá:

- Mức độ dễ sử dụng của giao diện.
- Mức độ phù hợp của các chức năng với quy trình làm việc.
- Khả năng tra cứu và theo dõi thông tin bệnh nhân.
- Mức độ hữu ích của chức năng thông báo và quản lý lịch khám.
- Những khó khăn và nhu cầu bổ sung trong quá trình sử dụng.

Các phản hồi sau khi thu thập sẽ được ẩn danh trước khi tổng hợp và phân tích.

## 7.3. Danh sách đề xuất cải tiến

Dựa trên kết quả phát triển và kiểm thử, nhóm đề xuất một số hướng cải tiến cho CardioCare trong tương lai:

| STT | Hạng mục | Đề xuất cải tiến | Mức độ ưu tiên |
|---|---|---|---|
| 1 | Giao diện | Tiếp tục tối ưu bố cục, khả năng hiển thị trên điện thoại và máy tính bảng. | Trung bình |
| 2 | Theo dõi sức khỏe | Bổ sung biểu đồ trực quan để hỗ trợ quan sát sự thay đổi của các chỉ số sức khỏe theo thời gian. | Cao |
| 3 | Cảnh báo | Hoàn thiện cơ chế cảnh báo khi các chỉ số sức khỏe vượt ngưỡng được cấu hình phù hợp. | Cao |
| 4 | Quản lý lịch khám | Cải thiện chức năng tìm kiếm, lọc và quản lý lịch hẹn. | Trung bình |
| 5 | Thông báo | Bổ sung khả năng quản lý trạng thái đã đọc và chưa đọc của thông báo. | Trung bình |
| 6 | Bảo mật | Hoàn thiện cơ chế xác thực, kiểm soát quyền truy cập và bảo vệ dữ liệu người dùng. | Cao |
| 7 | Hiệu năng | Tối ưu truy vấn cơ sở dữ liệu và tốc độ phản hồi của hệ thống. | Trung bình |
| 8 | Đánh giá người dùng | Tổ chức khảo sát thực tế với bác sĩ, bệnh nhân và nhân viên y tế để xác định nhu cầu cải tiến. | Cao |

Trên đây là các đề xuất phát triển trong tương lai nếu có các kế hoạch mở rộng dự án, các chức năng trên chưa được triển khai hoàn chỉnh trong phiên bản hiện tại.

## 7.4. Kết luận

CardioCare đã đạt được mục tiêu xây dựng một nền tảng web hỗ trợ quản lý thông tin và theo dõi bệnh nhân suy tim ở mức độ của một dự án học tập. Hệ thống đã hình thành các chức năng cơ bản, có phân chia vai trò người dùng và được kiểm tra thông qua quá trình kiểm thử.

Tuy nhiên, do chưa được triển khai trong môi trường y tế thực tế và chưa thu thập được phản hồi từ người dùng mục tiêu, kết quả đánh giá hiện tại chủ yếu phản ánh góc độ kỹ thuật và quá trình phát triển của nhóm. Các đề xuất cải tiến sẽ là cơ sở để tiếp tục hoàn thiện hệ thống trong những giai đoạn tiếp theo.