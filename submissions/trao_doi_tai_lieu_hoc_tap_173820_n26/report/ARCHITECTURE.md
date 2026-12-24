# ARCHITECTURE — CampusShelf
## Hệ thống trao đổi tài liệu học tập sinh viên

Tài liệu kiến trúc tổng quan của đề tài Bài tập lớn môn Kỹ thuật phần mềm ứng dụng — Nhóm 26, lớp 173820. Nội dung được tổng hợp từ báo cáo Bài tập lớn kỳ 2026.1 của nhóm, đặc biệt là Chương 1, Chương 2 và Chương 6 về thiết kế kiến trúc, mô hình dữ liệu và khung REST API Gateway.

## 1. Tổng quan

- **Tên hệ thống:** CampusShelf — Hệ thống trao đổi tài liệu học tập sinh viên.
- **Đơn vị sử dụng:** Cộng đồng sinh viên Đại học Bách khoa Hà Nội.
- **Nhóm thực hiện:** Nhóm 26 — Lớp 173820.
- **Thành viên:** 173820_n26_tv1, 173820_n26_tv2, 173820_n26_tv3.
- **Giảng viên hướng dẫn:** TS. Hoàng Quang Huy.

CampusShelf được đề xuất nhằm hỗ trợ sinh viên đăng tin nhượng, mua, bán, trao đổi và tái sử dụng tài liệu học tập bản cứng. Hệ thống kết hợp tìm kiếm đa tiêu chí, lọc theo vị trí, nhắn tin hẹn gặp, đánh giá uy tín và trợ lý AI hỗ trợ trích xuất thông tin từ ảnh tài liệu.

### 1.1. Bài toán hiện tại

Theo báo cáo của nhóm, việc nhượng lại và trao đổi giáo trình, bài giảng in, tài liệu tham khảo và đề thi cũ thường diễn ra qua các hội nhóm mạng xã hội hoặc hình thức truyền miệng.

Cách thức này dẫn đến một số bất tiện:

- Thông tin tài liệu phân tán, khó tìm kiếm và đối chiếu.
- Việc nhập thông tin bài đăng thủ công tốn thời gian.
- Thiếu công cụ lọc tài liệu theo môn học, tác giả và khoảng cách địa lý.
- Khó đánh giá mức độ uy tín của người trao đổi.
- Việc thống nhất thời gian và địa điểm bàn giao chưa được quản lý tập trung.

### 1.2. Mục tiêu kiến trúc

- Tập trung thông tin tài khoản, tài liệu, bài đăng và giao dịch.
- Phân tách chức năng dành cho sinh viên và quản trị viên.
- Hỗ trợ tìm kiếm, lọc và sắp xếp tài liệu theo nhiều tiêu chí.
- Tích hợp AI để trích xuất thông tin từ ảnh bìa và gợi ý tài liệu theo đề cương.
- Hỗ trợ yêu cầu trao đổi, nhắn tin, hẹn gặp và đánh giá sau giao dịch.
- Hỗ trợ quản trị bài đăng, báo cáo vi phạm và xử lý tài khoản.
- Định hướng module hóa để có thể mở rộng và bảo trì hệ thống.

## 2. Kiến trúc tổng thể

Báo cáo đề xuất mô hình C4 gồm hai mức:

- **C1 — System Context:** Mô tả hệ thống CampusShelf, các nhóm người dùng và những dịch vụ bên ngoài có tương tác với hệ thống.
- **C2 — Container:** Phân tách kiến trúc thành các ứng dụng giao diện, API Gateway, dịch vụ nghiệp vụ, cơ sở dữ liệu, bộ nhớ đệm và hệ thống xử lý tác vụ bất đồng bộ.

Theo thiết kế trong báo cáo, kiến trúc được tổ chức thành các lớp chính:

1. **Clients:** Web SPA sử dụng ReactJS và ứng dụng di động Flutter.
2. **API Gateway:** Express/Nginx đảm nhiệm định tuyến yêu cầu, giới hạn tần suất và kiểm tra JWT.
3. **Backend Services:** Dịch vụ xác thực; dịch vụ quản lý tài liệu và AI; dịch vụ giao dịch và chat.
4. **Data Store & Messaging:** PostgreSQL, Redis và RabbitMQ.
5. **External Services:** Dịch vụ email, AI OCR và Cloudinary.

Đây là kiến trúc được mô tả trong báo cáo thiết kế. Không mặc định rằng tất cả các thành phần đều đã được triển khai thành các dịch vụ độc lập trong phiên bản mã nguồn hiện tại.

## 3. Các nhóm chức năng

Hệ thống được chia thành sáu nhóm chức năng chính.

| Nhóm chức năng | Mã yêu cầu | Chức năng chính |
|---|---|---|
| 1. Tài khoản và đánh giá | FR-AUTH | Đăng ký, đăng nhập, quản lý hồ sơ và đánh giá uy tín |
| 2. Quản lý bài đăng | FR-POST | Tạo, sửa, ẩn, xóa bài đăng và báo cáo vi phạm |
| 3. Tìm kiếm và lọc | FR-SRCH | Tìm kiếm, lọc và sắp xếp tài liệu |
| 4. Quản lý giao dịch | FR-TXN | Gửi yêu cầu trao đổi, chấp nhận/từ chối, chat và hoàn tất giao dịch |
| 5. Trợ lý AI | FR-AI | Trích xuất thông tin từ ảnh tài liệu và gợi ý theo đề cương |
| 6. Quản trị và kiểm duyệt | FR-ADM | Kiểm duyệt bài đăng, xử lý báo cáo và quản lý tài khoản vi phạm |

## 4. Vai trò và trách nhiệm

| Vai trò | Trách nhiệm |
|---|---|
| Sinh viên tìm tài liệu | Tìm kiếm và lọc tài liệu; xem chi tiết bài đăng; gửi yêu cầu trao đổi; nhắn tin, hẹn gặp và đánh giá người trao đổi |
| Sinh viên nhượng tài liệu | Đăng ảnh và thông tin tài liệu; sử dụng AI hỗ trợ nhập liệu; chỉnh sửa hoặc ẩn bài đăng; chấp nhận hoặc từ chối yêu cầu trao đổi |
| Quản trị viên (Admin) | Kiểm duyệt nội dung; xử lý báo cáo vi phạm; gỡ bài đăng không phù hợp; quản lý và khóa tài khoản vi phạm |

Một sinh viên có thể vừa tìm tài liệu vừa nhượng tài liệu. Hai vai trò này là các nhóm hành vi nghiệp vụ, không nhất thiết là hai loại tài khoản riêng biệt.

### 4.1. Nguyên tắc phân quyền

- Sinh viên chỉ thực hiện các thao tác được cho phép trên tài khoản, bài đăng và giao dịch của mình.
- Người nhượng tài liệu có quyền quyết định chấp nhận hoặc từ chối yêu cầu gửi đến bài đăng của mình.
- Người tham gia giao dịch được sử dụng chức năng trao đổi và nhắn tin theo quyền được cấp.
- Chức năng kiểm duyệt, xử lý báo cáo và quản lý tài khoản vi phạm dành cho Admin.
- API Gateway được thiết kế để hỗ trợ kiểm tra JWT và giới hạn tần suất yêu cầu.

Các nguyên tắc trên mô tả quyền nghiệp vụ theo báo cáo. Cách kiểm tra quyền cụ thể cần được đối chiếu với mã nguồn thực tế.

## 5. Thành phần và trách nhiệm

| Thành phần | Công nghệ được nêu trong báo cáo | Trách nhiệm theo thiết kế |
|---|---|---|
| Web Client | ReactJS, Web SPA | Giao diện tìm kiếm, đăng tin, giao dịch và quản trị |
| Mobile Client | Flutter | Giao diện di động, hỗ trợ chụp ảnh tài liệu và chat |
| API Gateway | Express / Nginx | Định tuyến request, Rate Limiting và kiểm tra JWT |
| Auth Service | Node.js | Đăng ký, đăng nhập, xác thực OTP và xử lý thông tin tài khoản |
| Book & AI Service | Python / FastAPI | Quản lý bài đăng, tích hợp AI OCR và tính toán khoảng cách Landmark |
| Trade & Chat Service | Node.js / Socket.io | Quản lý trạng thái giao dịch, chat thời gian thực và cập nhật uy tín |
| Database | PostgreSQL | Lưu dữ liệu tài khoản, tài liệu, bài đăng, yêu cầu trao đổi, giao dịch, tin nhắn và đánh giá |
| Cache | Redis | Lưu cache danh mục, Session và hỗ trợ Rate Limiting |
| Message Broker | RabbitMQ | Xử lý tác vụ bất đồng bộ, thông báo đẩy và tác vụ AI OCR |
| Email Service | SMTP / Resend | Gửi email chứa mã OTP xác thực tài khoản |
| AI OCR Engine | Dịch vụ/mô hình AI bên ngoài | Trích xuất thông tin tài liệu từ ảnh và hỗ trợ gợi ý tài liệu |
| Cloudinary Storage | Cloudinary | Lưu trữ ảnh bìa và hình ảnh tài liệu |

**Lưu ý:** Danh sách công nghệ trên được lấy từ mô hình C4 C2 trong báo cáo. Việc sử dụng đồng thời các thành phần này trong môi trường triển khai thực tế cần được xác nhận bằng mã nguồn, cấu hình và môi trường chạy.

## 6. Luồng nghiệp vụ chính

### 6.1. Đăng tin tài liệu có hỗ trợ AI

1. Sinh viên đăng nhập vào hệ thống.
2. Chọn chức năng đăng tin và tải ảnh bìa hoặc trang đầu tài liệu.
3. Hệ thống chuyển ảnh đến dịch vụ AI OCR theo thiết kế.
4. Dịch vụ AI trả về thông tin được trích xuất như tên tài liệu, tác giả, nhà xuất bản hoặc môn học.
5. Sinh viên kiểm tra và chỉnh sửa thông tin nếu cần.
6. Sinh viên bổ sung mô tả, tình trạng tài liệu, giá và thông tin điểm hẹn.
7. Hệ thống lưu thông tin tài liệu và bài đăng.
8. Bài đăng được hiển thị để người dùng khác tìm kiếm theo trạng thái và quyền truy cập phù hợp.

AI đóng vai trò hỗ trợ nhập liệu; sinh viên vẫn cần kiểm tra thông tin được trích xuất trước khi đăng.

### 6.2. Tìm kiếm và trao đổi tài liệu

1. Sinh viên nhập từ khóa hoặc chọn các tiêu chí tìm kiếm.
2. Hệ thống tìm tài liệu theo tên, môn học, tác giả, loại tài liệu và các bộ lọc được hỗ trợ.
3. Người dùng xem chi tiết bài đăng, tình trạng tài liệu, mức giá và vị trí.
4. Người tìm gửi yêu cầu trao đổi đến người đăng.
5. Người đăng chấp nhận hoặc từ chối yêu cầu.
6. Hai bên sử dụng chức năng nhắn tin để thống nhất thời gian và địa điểm bàn giao.
7. Khi giao dịch hoàn tất, trạng thái giao dịch được cập nhật và các bên có thể đánh giá nhau theo quy tắc nghiệp vụ.

Hệ thống tập trung hỗ trợ kết nối và bàn giao trực tiếp giữa sinh viên, không quản lý dịch vụ vận chuyển liên tỉnh.

### 6.3. Chat và hẹn gặp

1. Người dùng mở cuộc trao đổi liên quan đến giao dịch.
2. Hai bên gửi tin nhắn để thống nhất phương thức bàn giao.
3. Hai bên thống nhất thời gian và địa điểm gặp.
4. Hệ thống lưu thông tin cuộc hẹn theo mô hình dữ liệu được thiết kế.
5. Trạng thái giao dịch được cập nhật theo các bước nghiệp vụ.

Trong kiến trúc đề xuất, Trade & Chat Service sử dụng Socket.io để hỗ trợ nhắn tin thời gian thực. Khả năng vận hành thực tế cần được xác nhận qua triển khai và kiểm thử.

### 6.4. Quản trị và xử lý vi phạm

1. Sinh viên gửi báo cáo đối với bài đăng hoặc tài khoản có dấu hiệu vi phạm.
2. Admin truy cập chức năng quản trị để xem xét báo cáo.
3. Admin kiểm tra nội dung và quyết định xử lý theo quy tắc của hệ thống.
4. Admin có thể gỡ bài đăng hoặc xử lý tài khoản vi phạm.
5. Trạng thái bài đăng hoặc tài khoản được cập nhật để hệ thống áp dụng các quyền tương ứng.

## 7. Mô hình dữ liệu ở mức khái niệm

Theo Chương 6 của báo cáo, mô hình dữ liệu gồm tám nhóm thực thể chính:

| Tên bảng / thực thể | Vai trò |
|---|---|
| `USERS` | Lưu thông tin tài khoản, mã sinh viên, email, mật khẩu đã băm, điểm uy tín và trạng thái |
| `BOOKS` | Lưu thông tin tài liệu như tên, tác giả, nhà xuất bản và thể loại |
| `BOOK_POSTS` | Lưu bài đăng, tài liệu liên quan, người đăng, mô tả, tình trạng và trạng thái |
| `EXCHANGE_REQUESTS` | Lưu yêu cầu trao đổi, người yêu cầu, bài đăng liên quan, nội dung và trạng thái |
| `TRANSACTIONS` | Lưu giao dịch phát sinh từ yêu cầu trao đổi và thời điểm tạo/hoàn tất |
| `MESSAGES` | Lưu người gửi, người nhận, giao dịch liên quan, nội dung và trạng thái đã đọc |
| `MEETINGS` | Lưu giao dịch liên quan, người tạo, thời gian, địa điểm và trạng thái cuộc hẹn |
| `REVIEWS` | Lưu giao dịch, người đánh giá, người được đánh giá, điểm số và nhận xét |

Theo ERD, các bảng liên kết với nhau thông qua khóa chính và khóa ngoại. Ví dụ, bài đăng liên kết với tài liệu và người đăng; yêu cầu trao đổi liên kết với bài đăng và người yêu cầu; giao dịch liên kết với yêu cầu trao đổi; tin nhắn, cuộc hẹn và đánh giá liên kết với giao dịch hoặc người dùng tương ứng.

### 7.1. Lưu ý về tên bảng

Trong phần mô tả thực thể, báo cáo sử dụng tên `USER` và `BOOKS_POSTS` ở một số vị trí; trong ERD và Data Dictionary, các tên thể hiện là `USERS` và `BOOK_POSTS`. Tài liệu kiến trúc này sử dụng `USERS` và `BOOK_POSTS` theo ERD/Data Dictionary, nhưng tên chính thức trong mã nguồn và CSDL phải được đối chiếu trước khi chốt bản nộp.

## 8. Yêu cầu chất lượng và bảo mật

Báo cáo đề xuất các tiêu chí phi chức năng sau. Đây là mục tiêu thiết kế, không phải bằng chứng rằng hệ thống đã đạt các ngưỡng tương ứng.

| Nhóm | Tiêu chí trong báo cáo |
|---|---|
| Hiệu năng | Thời gian tìm kiếm và lọc không quá 3 giây |
| Hiệu năng | Thời gian AI bóc tách ảnh không quá 10 giây |
| Hiệu năng | Hỗ trợ ít nhất 500 người dùng đồng thời |
| Hiệu năng | Độ trễ API nghiệp vụ p95 không quá 500 ms; chat không quá 1 giây |
| Độ tin cậy | Độ sẵn sàng dịch vụ tối thiểu 99,5% |
| Khôi phục | Sao lưu 24 giờ/lần; RPO không quá 24 giờ; RTO không quá 2 giờ |
| Toàn vẹn dữ liệu | Bảo đảm tính toàn vẹn dữ liệu giao dịch |
| Bảo mật dữ liệu | Băm mật khẩu bằng bcrypt/Argon2; mã hóa dữ liệu nhạy cảm theo thiết kế |
| Bảo mật truyền thông | Sử dụng HTTPS/TLS và WSS cho các luồng giao tiếp tương ứng |
| Xác thực và phân quyền | RBAC qua JWT; thời hạn Access Token không quá 15 phút |
| Khả năng sử dụng | Các thao tác tạo tin và gửi yêu cầu nên thực hiện trong 3–4 bước |
| Tương thích | Hỗ trợ giao diện Desktop, Tablet và Mobile |
| Bảo trì và mở rộng | Tách biệt frontend, backend, API và AI Service; hướng tới khả năng mở rộng tải |

### 8.1. Các điểm cần kiểm chứng

- Xác nhận các thuật toán và cơ chế mã hóa được triển khai thực tế, không chỉ được mô tả trong tài liệu.
- Kiểm thử phân quyền trên các API, bao gồm quyền sở hữu bài đăng và quyền truy cập dữ liệu giao dịch.
- Đo hiệu năng tìm kiếm, API, chat và AI trong điều kiện kiểm thử phù hợp.
- Xác minh cơ chế sao lưu và khôi phục dữ liệu.
- Kiểm tra khả năng xử lý đồng thời, giới hạn tần suất và độ ổn định của các dịch vụ.

## 9. Hạn chế và hướng phát triển

Theo phạm vi và định hướng trong báo cáo, hệ thống có các giới hạn sau:

- Không quản lý vận chuyển hoặc giao hàng liên tỉnh thông qua đơn vị logistics bên thứ ba.
- Không xây dựng cổng thanh toán trực tuyến phức tạp; việc thanh toán chi phí trao đổi do hai bên tự thỏa thuận và thực hiện trực tiếp.
- Không xây dựng nền tảng đọc sách điện tử toàn văn hoặc hệ thống quản lý bản quyền số. AI tập trung vào việc trích xuất siêu dữ liệu phục vụ tìm kiếm và đăng tin.
- Kiến trúc C4 mô tả các dịch vụ độc lập ở mức thiết kế; mức độ triển khai thực tế của từng dịch vụ cần được xác minh riêng.
- Các yêu cầu về tải, độ trễ, độ sẵn sàng và khôi phục cần có kết quả kiểm thử hoặc bằng chứng vận hành để kết luận đã đạt.

Các hướng phát triển có thể tiếp tục tập trung vào việc hoàn thiện tích hợp AI, tối ưu tìm kiếm theo vị trí, tăng độ tin cậy của giao dịch, nâng cao kiểm duyệt và hoàn thiện khả năng mở rộng, giám sát hệ thống.

## 10. Liên kết demo và triển khai

Báo cáo ban đầu mô tả mô hình kiến trúc và các dịch vụ liên quan nhưng không cung cấp một đường dẫn demo có thể xác nhận trực tiếp trong phần kiến trúc được đối chiếu.

Để bổ sung mục này khi chốt tài liệu, cần sử dụng đường dẫn thực tế của nhóm:

- **Repository:** https://ktpmud-hethongtraodoitailieusinhvienv3.onrender.com/.
- **Hướng dẫn cài đặt và chạy:** Tham chiếu README của repository.
- **Kết quả kiểm thử:** Tham chiếu `TEST_REPORT.md`.

## 11. Tài liệu liên quan

- **Báo cáo Bài tập lớn CampusShelf:** Nguồn yêu cầu, nghiệp vụ và thiết kế kiến trúc ban đầu.
- **`C4_MODEL.md`:** Mô hình C4, các thành phần và tương tác giữa hệ thống với dịch vụ bên ngoài.
- **`SRS.md`:** Đặc tả yêu cầu chức năng và phi chức năng.
- **`TRACEABILITY.md`:** Ma trận truy vết yêu cầu, User Story và Test Case.
- **`TEST_REPORT.md`:** Phạm vi kiểm thử, kết quả thực thi và các giới hạn đã xác định.
- **ERD / Data Dictionary:** Mô tả thực thể, thuộc tính và quan hệ dữ liệu.

