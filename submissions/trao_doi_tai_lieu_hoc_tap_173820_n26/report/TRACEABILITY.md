# REQUIREMENTS TRACEABILITY MATRIX (RTM)

## Hệ thống trao đổi tài liệu học tập sinh viên — CampusShelf, Nhóm N26

## 1. Mục đích

Ma trận truy vết yêu cầu (Requirements Traceability Matrix — RTM) liên kết yêu cầu chức năng, yêu cầu phi chức năng với User Story, Use Case, module kiến trúc, bảng dữ liệu và kịch bản kiểm thử của hệ thống CampusShelf.

RTM giúp nhóm theo dõi quá trình hiện thực hóa yêu cầu, xác định những yêu cầu chưa có thành phần thiết kế hoặc kiểm thử tương ứng, đồng thời hỗ trợ kiểm soát phạm vi và nghiệm thu sản phẩm.

Chuỗi truy vết chính:

`Requirement ID → User Story → Use Case → Module → Data Schema → Test Case`

Trong đó:

- **Forward Traceability:** Truy vết từ yêu cầu đến User Story, Use Case, module, schema và kịch bản kiểm thử.
- **Backward Traceability:** Truy vết từ module, bảng dữ liệu hoặc Test Case về yêu cầu gốc để xác định mục đích và phạm vi tương ứng.
- Các mã Test Case trong tài liệu này được lấy từ `Test_Report_v1(2).md`, gồm TC-01 đến TC-35. Trạng thái được ghi theo kết quả của Test Report v1 ngày 30/11/2026, không suy diễn rằng các yêu cầu ngoài phạm vi kiểm thử đã được nghiệm thu.

## 2. Ma trận truy vết yêu cầu

### 2.1. Yêu cầu chức năng

| Mã yêu cầu | User Story | Use Case / nghiệp vụ | Module thiết kế | Schema / bảng dữ liệu | Test Case thực tế |
|---|---|---|---|---|---|
| FR-AUTH-01 | US-01, US-02 | Đăng ký, đăng nhập, xác thực tài khoản | Auth Service / Auth Module | `USER` | TC-02, TC-03, TC-04, TC-05, TC-06, TC-08 — Pass |
| FR-AUTH-02 | US-03 | Quản lý hồ sơ cá nhân | Auth Service / User Module | `USER` | TC-07, TC-21 — Pass |
| FR-AUTH-03 | US-13 | Đánh giá uy tín sau giao dịch | Rating Module / Trade & Chat Service | `USER`, `REVIEWS`, `TRANSACTIONS` | TC-27, TC-28 — Pass |
| FR-POST-01 | US-04 | Đăng tin tài liệu | Book & AI Service / Post Module | `BOOKS`, `BOOK_POSTS`* | TC-09, TC-10, TC-11 — Pass |
| FR-POST-02 | US-05 | Chỉnh sửa, ẩn, hiện hoặc xóa bài đăng | Post Management Module | `BOOKS`, `BOOK_POSTS`* | TC-13, TC-14 — Pass |
| FR-POST-03 | US-17 | Báo cáo vi phạm bài đăng | Report / Admin Module | Chưa xác định bảng báo cáo riêng trong Data Dictionary | TC-30, TC-31 — Pass |
| FR-SRCH-01 | US-06, US-07 | Tìm kiếm tài liệu và xem chi tiết | Search Module | `BOOKS`, `BOOK_POSTS`* | TC-09, TC-13 — Pass |
| FR-SRCH-02 | US-06 | Lọc tài liệu theo tiêu chí | Search / Filter Module | `BOOKS`, `BOOK_POSTS`* | TC-11 — Pass |
| FR-SRCH-03 | US-06 | Sắp xếp kết quả theo giá và khoảng cách | Search Module | `BOOKS`, `BOOK_POSTS`* | TC-11, TC-12 — Pass |
| FR-TXN-01 | US-08, US-09, US-10, US-12 | Gửi, chấp nhận, từ chối, hủy và theo dõi yêu cầu trao đổi | Transaction Module | `EXCHANGE_REQUESTS`, `TRANSACTIONS` | TC-17, TC-18, TC-19, TC-20 — Pass |
| FR-TXN-02 | US-11 | Nhắn tin và thống nhất thời gian, địa điểm bàn giao | Chat / Messaging Module | `MESSAGES`, `MEETINGS`, `TRANSACTIONS` | TC-22, TC-23, TC-24, TC-25, TC-26 — Pass |
| FR-TXN-03 | US-13, US-14 | Xác nhận hoàn tất và xem lịch sử trao đổi | Transaction / Rating Module | `TRANSACTIONS`, `EXCHANGE_REQUESTS`, `REVIEWS` | TC-17, TC-20, TC-27 — Pass cho các luồng liên quan; chưa có test riêng xác nhận đầy đủ lịch sử US-14 |
| FR-AI-01 | US-04 | Phân tích ảnh bìa/trang đầu, trích xuất thông tin tài liệu | Book & AI Service / AI Service | `BOOKS`, `BOOK_POSTS`* | TC-16 — Pass đối với nhánh chưa cấu hình AI; AI thật chưa được kiểm thử |
| FR-AI-02 | Chưa có User Story riêng trong danh mục 17 US | Phân tích đề cương và gợi ý tài liệu phù hợp | Book & AI Service / AI Service | `BOOKS`, `BOOK_POSTS`* | TC-16 — Pass đối với nhánh gợi ý không sử dụng AI thật; chưa xác nhận chất lượng gợi ý bằng AI |
| FR-ADM-01 | US-16 | Kiểm duyệt, ẩn, gỡ hoặc khôi phục bài đăng vi phạm | Admin Module / Post Management Module | `USER`, `BOOKS`, `BOOK_POSTS`* | TC-30, TC-31, TC-32 — Pass |
| FR-ADM-02 | US-15, US-17 | Quản lý, khóa/mở khóa tài khoản; xử lý báo cáo | Admin Module / Auth Service | `USER`; bảng báo cáo riêng chưa được xác định trong Data Dictionary | TC-29, TC-30, TC-31, TC-33, TC-34 — Pass |

\* **Lưu ý tên bảng:** Data Dictionary trong báo cáo ghi `BOOK_POSTS`, trong khi một số phần mô tả kiến trúc ghi `BOOKS_POSTS`. Cần thống nhất tên bảng với ERD, migration và mã nguồn trước khi chốt RTM.

**Lưu ý về mapping:** Một User Story có thể liên quan đến nhiều yêu cầu; một yêu cầu cũng có thể cần nhiều Test Case. Trạng thái Pass trong bảng phản ánh kết quả được ghi trong Test Report v1 cho kịch bản tương ứng, không có nghĩa toàn bộ yêu cầu đã được kiểm thử đầy đủ.

### 2.2. Yêu cầu phi chức năng

Bảng RTM gốc trong Chương 5 của báo cáo xác định hai yêu cầu phi chức năng có liên kết trực tiếp với User Story, Use Case, module và tiêu chí kiểm thử.

| Mã yêu cầu | Loại | Mô tả yêu cầu | User Story | Use Case theo RTM gốc | Module thiết kế | Test Case / bằng chứng thực tế |
|---|---|---|---|---|---|---|
| REQ-NFR-01 | Hiệu năng | Thời gian xử lý ảnh bìa bằng AI OCR không quá 5 giây | US-04 | `UC-Post` | AI Service | TC-16 chỉ kiểm tra nhánh chưa cấu hình khóa AI; chưa có số liệu benchmark AI thật |
| REQ-NFR-02 | Hiệu năng | Thời gian phản hồi API tìm kiếm không quá 1,5 giây trong điều kiện 500 CCU | US-06 | `UC-Search` | Search Module | TC-09, TC-11, TC-12 kiểm tra chức năng tìm kiếm; chưa có load test 500 CCU hoặc số liệu thời gian phản hồi |

**Lưu ý:** Chương 2 của báo cáo còn nêu các chỉ tiêu phi chức năng khác, gồm tìm kiếm và lọc không quá 3 giây, AI không quá 10 giây, hỗ trợ ít nhất 500 CCU, API p95 không quá 500 ms, Chat không quá 1 giây, độ sẵn sàng 99,5%, sao lưu 24 giờ/lần, RPO không quá 24 giờ và RTO không quá 2 giờ.

Các chỉ tiêu trên cần được quản lý bổ sung trong RTM nếu nhóm muốn truy vết đầy đủ toàn bộ NFR. Không nên tự gộp các ngưỡng khác nhau thành một chỉ tiêu duy nhất khi chưa thống nhất yêu cầu nghiệm thu.

Test Report v1 cũng ghi nhận các tiêu chí về xác thực API, phân quyền tài nguyên, kiểm tra đầu vào, giới hạn đăng nhập sai, vô hiệu hóa token, bảo vệ SĐT và header phản hồi cơ bản. Những tiêu chí này có bằng chứng ở mức kịch bản API nhưng không thay thế cho kiểm thử hiệu năng hoặc bảo mật chuyên sâu.

## 3. Danh mục User Story

Danh mục dưới đây tổng hợp 17 User Story trong Chương 3 của báo cáo.

| ID | Tên User Story | Vai trò | Test Case liên quan |
|---|---|---|---|
| US-01 | Đăng ký tài khoản bằng email sinh viên HUST | Sinh viên | TC-02, TC-03 |
| US-02 | Đăng nhập hệ thống bằng Email/SSO | Sinh viên | TC-03, TC-04, TC-05, TC-06, TC-08 |
| US-03 | Cập nhật thông tin cá nhân và ẩn số điện thoại | Sinh viên | TC-07, TC-21 |
| US-04 | Tải ảnh tài liệu để AI trích xuất thông tin | Sinh viên nhượng tài liệu | TC-09, TC-10, TC-16 |
| US-05 | Chỉnh sửa hoặc xóa tài liệu đã đăng | Sinh viên nhượng tài liệu | TC-13, TC-14 |
| US-06 | Tìm kiếm và lọc tài liệu theo tên, mã môn học hoặc khoảng cách Landmark | Sinh viên tìm tài liệu | TC-09, TC-11, TC-12 |
| US-07 | Xem chi tiết bài đăng tài liệu | Sinh viên tìm tài liệu | TC-13 |
| US-08 | Gửi yêu cầu trao đổi hoặc nhận tài liệu | Sinh viên tìm tài liệu | TC-17, TC-18, TC-20 |
| US-09 | Chấp nhận hoặc từ chối yêu cầu trao đổi | Sinh viên nhượng tài liệu | TC-17, TC-18, TC-19, TC-20 |
| US-10 | Xem trạng thái yêu cầu trao đổi | Sinh viên | TC-18, TC-19, TC-20 |
| US-11 | Nhắn tin thời gian thực với người trao đổi | Sinh viên | TC-22, TC-23, TC-24, TC-25, TC-26 |
| US-12 | Hủy yêu cầu trao đổi khi không còn nhu cầu | Sinh viên | TC-19 |
| US-13 | Chấm điểm và đánh giá người trao đổi sau giao dịch | Sinh viên | TC-27, TC-28 |
| US-14 | Xem lịch sử trao đổi | Sinh viên | Chưa có test case riêng xác nhận đầy đủ chức năng lịch sử |
| US-15 | Quản lý tài khoản và khóa tài khoản vi phạm | Admin | TC-29, TC-33, TC-34 |
| US-16 | Kiểm duyệt và gỡ bài đăng vi phạm | Admin | TC-30, TC-31, TC-32 |
| US-17 | Xử lý báo cáo vi phạm từ người dùng | Admin | TC-30, TC-31 |

**Khoảng trống cần bổ sung:** Chức năng FR-AI-02 — phân tích đề cương môn học để gợi ý tài liệu — chưa có User Story riêng trong danh mục trên. Nên bổ sung User Story và tiêu chí nghiệm thu BDD nếu chức năng này vẫn thuộc phạm vi sản phẩm.

## 4. Danh mục module

Các module được tổng hợp từ mô hình kiến trúc và phân hệ chức năng trong báo cáo.

| Module | Phạm vi trách nhiệm | Yêu cầu liên quan | Test Case tiêu biểu |
|---|---|---|---|
| Auth Service / Auth Module | Đăng ký, đăng nhập, xác thực và quản lý tài khoản | FR-AUTH-01, FR-AUTH-02 | TC-02 đến TC-08 |
| User / Rating Module | Hồ sơ, điểm uy tín và đánh giá người dùng | FR-AUTH-02, FR-AUTH-03 | TC-07, TC-21, TC-27, TC-28 |
| Book & AI Service | Quản lý tài liệu, bài đăng và chức năng AI | FR-POST-01, FR-POST-02, FR-AI-01, FR-AI-02 | TC-09, TC-10, TC-13, TC-14, TC-16 |
| Post Management Module | Tạo, chỉnh sửa, ẩn và xóa bài đăng | FR-POST-01, FR-POST-02 | TC-09 đến TC-14 |
| Search / Filter Module | Tìm kiếm, lọc và sắp xếp kết quả | FR-SRCH-01, FR-SRCH-02, FR-SRCH-03 | TC-09, TC-11, TC-12, TC-13 |
| Transaction Module | Quản lý yêu cầu trao đổi và trạng thái giao dịch | FR-TXN-01, FR-TXN-03 | TC-17 đến TC-20 |
| Chat / Messaging Module | Nhắn tin và trao đổi thông tin bàn giao | FR-TXN-02 | TC-22 đến TC-26 |
| Rating Module | Ghi nhận đánh giá sau giao dịch | FR-AUTH-03, FR-TXN-03 | TC-27, TC-28 |
| Admin Module | Kiểm duyệt bài đăng, quản lý tài khoản và xử lý vi phạm | FR-POST-03, FR-ADM-01, FR-ADM-02 | TC-29 đến TC-34 |

Tên module trong bảng là tên chuẩn hóa theo trách nhiệm logic để phục vụ truy vết. Không được hiểu rằng mọi module trên đã được triển khai thành một dịch vụ độc lập.

## 5. Danh mục schema được nhắc trong RTM

Các bảng dưới đây lấy từ Data Dictionary ở Chương 6 của báo cáo.

| Schema / bảng dữ liệu | Ý nghĩa ở mức khái niệm | Yêu cầu liên quan | Test Case liên quan |
|---|---|---|---|
| `USER` | Thông tin người dùng, email, mật khẩu đã băm, điểm uy tín và trạng thái tài khoản | FR-AUTH-01, FR-AUTH-02, FR-AUTH-03, FR-ADM-02 | TC-02 đến TC-08, TC-21, TC-27 đến TC-29, TC-33, TC-34 |
| `BOOKS` | Thông tin tài liệu như tên, tác giả, nhà xuất bản và danh mục | FR-POST-01, FR-SRCH-01, FR-SRCH-02, FR-AI-01, FR-AI-02 | TC-09 đến TC-14, TC-16 |
| `BOOK_POSTS` | Bài đăng tài liệu, chủ sở hữu, mô tả, tình trạng và trạng thái bài đăng | FR-POST-01, FR-POST-02, FR-POST-03, FR-SRCH-01, FR-ADM-01 | TC-09 đến TC-14, TC-30 đến TC-32 |
| `EXCHANGE_REQUESTS` | Yêu cầu trao đổi, người yêu cầu, bài đăng liên quan và trạng thái yêu cầu | FR-TXN-01, FR-TXN-03 | TC-17 đến TC-20 |
| `TRANSACTIONS` | Giao dịch được tạo từ yêu cầu trao đổi, trạng thái và thời gian hoàn thành | FR-TXN-01, FR-TXN-03, FR-AUTH-03 | TC-17, TC-20, TC-27 |
| `MESSAGES` | Nội dung tin nhắn, người gửi, người nhận và trạng thái đọc | FR-TXN-02 | TC-23, TC-24 |
| `MEETINGS` | Thời gian và địa điểm hẹn bàn giao tài liệu | FR-TXN-02 | TC-22 |
| `REVIEWS` | Điểm đánh giá, nhận xét, người đánh giá và người được đánh giá | FR-AUTH-03, FR-TXN-03 | TC-27, TC-28 |

**Các điểm cần xác minh:**

- Báo cáo không xác định rõ bảng riêng để lưu báo cáo vi phạm. Không tự tạo tên bảng trong RTM nếu chưa có trong thiết kế dữ liệu chính thức.
- Tài nguyên ảnh được lưu qua Cloudinary theo kiến trúc; không có cơ sở để khẳng định Cloudinary tương ứng với một bảng quan hệ cụ thể.
- Tên bảng bài đăng cần được thống nhất giữa `BOOK_POSTS` trong Data Dictionary và `BOOKS_POSTS` trong một số phần mô tả khác.
- Cần đối chiếu schema với ERD, Data Dictionary và mã nguồn trước khi nghiệm thu.
- Các test API cho thấy hành vi bên ngoài theo Test Report; không đồng nghĩa từng bảng dữ liệu đã được kiểm tra trực tiếp.

## 6. Danh mục Test Case

Các mã TC dưới đây lấy từ bộ test API được mô tả trong `Test_Report_v1(2).md`. Báo cáo ghi nhận 35 test case, đều Pass trong lần kiểm thử ngày 30/11/2026.

| Test ID | Mục tiêu kiểm thử | Yêu cầu liên quan | Kết quả trong Test Report v1 |
|---|---|---|---|
| TC-01 | Kiểm tra tình trạng hệ thống qua `/api/health` | Kiểm tra hoạt động API | Pass |
| TC-02 | Kiểm tra đăng ký với tên, email và mật khẩu không hợp lệ | FR-AUTH-01 | Pass |
| TC-03 | Kiểm tra đăng ký, đăng nhập đúng/sai và email trùng | FR-AUTH-01 | Pass |
| TC-04 | Kiểm tra giới hạn đăng nhập sai liên tiếp | FR-AUTH-01; NFR-04 trong Test Report | Pass |
| TC-05 | Kiểm tra đăng xuất và sử dụng lại token cũ | FR-AUTH-01; NFR-05 trong Test Report | Pass |
| TC-06 | Kiểm tra truy cập hồ sơ cá nhân khi chưa đăng nhập | FR-AUTH-01; NFR-01 trong Test Report | Pass |
| TC-07 | Kiểm tra cập nhật hồ sơ và dữ liệu không hợp lệ | FR-AUTH-02 | Pass |
| TC-08 | Kiểm tra đổi mật khẩu, mật khẩu cũ và mật khẩu mới | FR-AUTH-01 | Pass |
| TC-09 | Kiểm tra đăng tài liệu hợp lệ, tìm theo tên và thiếu tên | FR-POST-01, FR-SRCH-01 | Pass |
| TC-10 | Kiểm tra loại, tình trạng, hình thức, giá và yêu cầu không có token | FR-POST-01 | Pass |
| TC-11 | Kiểm tra lọc tài liệu và sắp xếp giá tăng dần | FR-SRCH-02, FR-SRCH-03 | Pass |
| TC-12 | Kiểm tra sắp xếp tài liệu theo khoảng cách | FR-SRCH-03 | Pass |
| TC-13 | Kiểm tra quyền xem tin ẩn, `mine=1`, ID không tồn tại và hiện lại tin | FR-POST-02, FR-SRCH-01 | Pass |
| TC-14 | Kiểm tra quyền sửa/xóa bài và thao tác sau khi xóa | FR-POST-02 | Pass |
| TC-15 | Kiểm tra tạo, liệt kê, đóng nhu cầu tìm tài liệu và quyền xử lý | Luồng nhu cầu tìm tài liệu | Pass |
| TC-16 | Kiểm tra gợi ý theo đề cương và nhận diện ảnh khi chưa cấu hình khóa AI | FR-AI-01, FR-AI-02 | Pass trong cấu hình không dùng AI thật |
| TC-17 | Kiểm tra luồng gửi, chấp nhận và hoàn tất yêu cầu trao đổi | FR-TXN-01, FR-TXN-03 | Pass |
| TC-18 | Kiểm tra yêu cầu với tài liệu không tồn tại/đã ẩn và quyền xử lý | FR-TXN-01 | Pass |
| TC-19 | Kiểm tra từ chối, xử lý lại và hủy yêu cầu trao đổi | FR-TXN-01 | Pass |
| TC-20 | Kiểm tra nhiều người cùng yêu cầu một tài liệu và xử lý xung đột | FR-TXN-01, FR-TXN-03 | Pass |
| TC-21 | Kiểm tra quyền hiển thị SĐT theo trạng thái ẩn và chấp nhận trao đổi | FR-AUTH-02; NFR-06 trong Test Report | Pass |
| TC-22 | Kiểm tra đề xuất, xác nhận và hủy lịch hẹn | FR-TXN-02 | Pass |
| TC-23 | Kiểm tra gửi tin nhắn, tin trống và quyền đọc hội thoại | FR-TXN-02 | Pass |
| TC-24 | Kiểm tra hội thoại, số tin chưa đọc và đánh dấu đã đọc | FR-TXN-02 | Pass |
| TC-25 | Kiểm tra thông báo và thao tác đọc tất cả | FR-TXN-02 | Pass |
| TC-26 | Kiểm tra mở kết nối SSE với token sai và token đúng | FR-TXN-02 | Pass đối với xác thực và mở kết nối |
| TC-27 | Kiểm tra điều kiện đánh giá, thang điểm và đánh giá trùng | FR-AUTH-03, FR-TXN-03 | Pass |
| TC-28 | Kiểm tra trang đánh giá của người dùng tồn tại/không tồn tại | FR-AUTH-03 | Pass |
| TC-29 | Kiểm tra quyền xem danh sách người dùng quản trị | FR-ADM-02 | Pass |
| TC-30 | Kiểm tra báo cáo vi phạm, báo cáo trùng và quản trị viên gỡ bài | FR-POST-03, FR-ADM-01, FR-ADM-02 | Pass |
| TC-31 | Kiểm tra báo cáo bài không tồn tại, báo cáo chung và thao tác xử lý không hợp lệ | FR-POST-03, FR-ADM-01, FR-ADM-02 | Pass |
| TC-32 | Kiểm tra gỡ/khôi phục tài liệu và quyền quản trị | FR-ADM-01 | Pass |
| TC-33 | Kiểm tra khóa/mở khóa tài khoản và token cũ | FR-ADM-02; NFR-05 trong Test Report | Pass |
| TC-34 | Kiểm tra tổng quan quản trị và các trường hợp khóa tài khoản | FR-ADM-02 | Pass |
| TC-35 | Kiểm tra API không tồn tại, trang chủ và header `X-Content-Type-Options` | NFR-07 trong Test Report | Pass |

**Lưu ý về trạng thái kiểm thử:** Test Report v1 ghi nhận 35 Pass, 0 Fail và 0 Chưa chạy. TC-16 chỉ xác nhận nhánh không có khóa AI; TC-26 chỉ xác nhận xác thực và mở kết nối SSE. Không dùng hai kết quả này để kết luận AI thật đã hoạt động chính xác hoặc sự kiện SSE đã được đẩy tức thời đến trình duyệt.

Các mã NFR-01 đến NFR-10 trong Test Report là mã của bảng kiểm thử phi chức năng, không được mặc định đồng nhất với `REQ-NFR-01` và `REQ-NFR-02` trong RTM gốc.

## 7. Độ bao phủ truy vết theo thiết kế và kiểm thử

| Thành phần | Số lượng | Ghi chú |
|---|---:|---|
| Yêu cầu chức năng theo mã FR | 16 | Gồm 3 FR-AUTH, 3 FR-POST, 3 FR-SRCH, 3 FR-TXN, 2 FR-AI và 2 FR-ADM |
| Yêu cầu phi chức năng được ánh xạ trực tiếp trong bảng RTM gốc | 2 | REQ-NFR-01 và REQ-NFR-02 |
| User Stories | 17 | US-01 đến US-17 |
| Use Case có mã trong bảng RTM gốc | 4 | `UC-Login`, `UC-Post`, `UC-Search`, `UC-Trade` |
| Module logic được chuẩn hóa trong tài liệu này | 9 | Có thể có nhiều module liên quan đến cùng một yêu cầu |
| Bảng dữ liệu trong Data Dictionary | 8 | `USER`, `BOOKS`, `BOOK_POSTS`, `EXCHANGE_REQUESTS`, `TRANSACTIONS`, `MESSAGES`, `MEETINGS`, `REVIEWS` |
| Test Case trong Test Report v1 | 35 | TC-01 đến TC-35 |
| Test Case được báo cáo Pass | 35 | Theo kết quả Test Report ngày 30/11/2026 |
| Test Case được báo cáo Fail | 0 | Theo kết quả Test Report ngày 30/11/2026 |
| Test Case được báo cáo chưa chạy | 0 | Theo kết quả Test Report ngày 30/11/2026 |

Số lượng trên phản ánh các thành phần trong tài liệu và kết quả kiểm thử được báo cáo, **không phải tỷ lệ bao phủ kiểm thử toàn bộ yêu cầu**. Để kết luận một yêu cầu đã được bao phủ đầy đủ, cần đối chiếu tiêu chí nghiệm thu của yêu cầu với kịch bản, kết quả và bằng chứng tương ứng.

## 8. Điểm chưa nhất quán và đề xuất xử lý

### 8.1. Use Case trong RTM chưa bao phủ toàn bộ nghiệp vụ

Bảng RTM gốc mới ánh xạ các Use Case `UC-Login`, `UC-Post`, `UC-Search` và `UC-Trade`. Những nghiệp vụ như đánh giá uy tín, lịch sử trao đổi, AI gợi ý tài liệu và quản trị vi phạm chưa có mã Use Case riêng trong bảng truy vết được trình bày.

**Đề xuất:** Đối chiếu danh sách Use Case trong Chương 4 với RTM; bổ sung mã UC cho các nghiệp vụ còn thiếu và dùng cùng một hệ mã trong toàn bộ báo cáo.

### 8.2. FR-AI-02 chưa có User Story riêng

Báo cáo mô tả chức năng phân tích đề cương môn học để gợi ý tài liệu, nhưng danh mục 17 User Stories chưa có một US riêng tương ứng rõ ràng.

**Đề xuất:** Bổ sung User Story và kịch bản Given–When–Then cho việc nhập đề cương, nhận gợi ý, trường hợp không có kết quả và trường hợp Gemini API gặp lỗi.

### 8.3. Phân biệt mã Test Case trong RTM và Test Report

RTM ban đầu sử dụng TC-01 đến TC-20 làm danh mục test case đề xuất. Test Report v1 sử dụng TC-01 đến TC-35 cho các kịch bản API thực tế. Hai bộ mã có ý nghĩa khác nhau; không thể ghép chúng chỉ dựa vào số thứ tự.

**Đề xuất:** Sử dụng TC-01 đến TC-35 theo Test Report v1 làm danh mục kiểm thử API hiện tại. Khi bổ sung benchmark, kiểm thử AI thật, giao diện hoặc kiểm thử bảo mật, cần tạo mã riêng hoặc mở rộng bộ test theo quy ước thống nhất của nhóm.

### 8.4. Các chỉ tiêu NFR chưa được truy vết đầy đủ

Bảng RTM gốc ánh xạ hai NFR về hiệu năng. Các chỉ tiêu về độ sẵn sàng, RPO/RTO, bảo mật, khả năng sử dụng và mở rộng được mô tả ở Chương 2 nhưng chưa có liên kết đầy đủ đến Test Case trong bảng RTM.

**Đề xuất:** Bổ sung mã NFR riêng, tiêu chí đo lường, môi trường kiểm thử và bằng chứng nghiệm thu cho từng chỉ tiêu. Không xem các chỉ tiêu trong bảng yêu cầu là kết quả đã đạt.

### 8.5. Tên bảng dữ liệu chưa thống nhất

Data Dictionary sử dụng `BOOK_POSTS`, trong khi một số phần kiến trúc ghi `BOOKS_POSTS`.

**Đề xuất:** Chọn tên chuẩn theo schema thực tế, sau đó cập nhật ERD, Data Dictionary, C4, RTM và mã nguồn để thống nhất.

### 8.6. Chưa có bảng dữ liệu báo cáo vi phạm được định danh

FR-POST-03 và FR-ADM-02 cần lưu hoặc xử lý báo cáo vi phạm, nhưng danh mục Data Dictionary được trình bày chưa xác định rõ một bảng riêng cho dữ liệu báo cáo.

**Đề xuất:** Kiểm tra thiết kế hiện tại. Nếu chức năng cần lưu báo cáo, bổ sung thực thể và quan hệ vào ERD/Data Dictionary; không tự xem bảng đó đã tồn tại khi chưa có bằng chứng.

### 8.7. Phân biệt kết quả kiểm thử API với trạng thái hoàn thành chức năng

Test Report v1 ghi nhận Gemini API thật chưa được kiểm thử hoàn chỉnh do cần cấu hình khóa API; gửi email xác thực thật cũng đang tắt. Ngoài ra, kiểm thử giao diện, hiệu năng và bảo mật chuyên sâu chưa nằm trong phạm vi báo cáo.

**Đề xuất:** Giữ trạng thái Pass cho các test đã chạy đúng theo phạm vi của chúng. Với chức năng chưa được kiểm thử thật, ghi rõ `NOT RUN`, `BLOCKED` hoặc `CHƯA KIỂM THỬ` theo tình trạng thực tế. Không đánh dấu toàn bộ yêu cầu là hoàn thành chỉ vì các test API hiện có đều Pass.

### 8.8. Chưa xác nhận đầy đủ bằng chứng kiểm thử

Test Report nêu `report/evidence/` là vị trí dự kiến lưu ảnh minh chứng, nhưng yêu cầu xác nhận thư mục có ảnh thực tế trước khi nộp.

**Đề xuất:** Kiểm tra thư mục bằng chứng, đối chiếu với lần chạy `npm test` và chỉ đưa ảnh đã xác minh vào bộ hồ sơ nộp.

## 9. Liên kết tài liệu

Các nguồn nội bộ dùng để đối chiếu ma trận:

- **Báo cáo dự án CampusShelf**
  - Chương 2: Phân loại yêu cầu, phạm vi, FR và NFR.
  - Chương 3: Danh mục 17 User Stories và tiêu chí nghiệm thu BDD.
  - Chương 4: Mô hình Use Case và DFD.
  - Chương 5: Ma trận truy vết yêu cầu gốc.
  - Chương 6: C4 Model, ERD và Data Dictionary.
- **SRS:** Đặc tả yêu cầu chức năng, phi chức năng và phạm vi hệ thống.
- **C4 Model:** Mô tả Context và Container theo kiến trúc của nhóm.
- **`Test_Report_v1(2).md`:** Trạng thái thực thi, kết quả của 35 test case và phạm vi kiểm thử v1.
- **`src/test/api.test.js`:** Bộ test API được Test Report xác định là nguồn của 35 test case.
- **`package.json`:** Cấu hình lệnh `npm test` và các phụ thuộc dự án.
- **ERD / Data Dictionary:** Xác nhận tên bảng, quan hệ và cấu trúc dữ liệu.
- **BDD:** Xác nhận các kịch bản nghiệp vụ và điều kiện nghiệm thu.
- **`report/evidence/`:** Vị trí dự kiến lưu ảnh minh chứng kết quả kiểm thử; cần xác minh trước khi nộp.
