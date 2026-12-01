# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## Hệ thống trao đổi tài liệu học tập sinh viên — CampusShelf

| **Thuộc tính** | **Nội dung** |
|---|---|
| Tên hệ thống | CampusShelf — Hệ thống trao đổi tài liệu học tập sinh viên |
| Nhóm thực hiện | Nhóm N26 |
| Mã lớp | 173820 |
| Phiên bản tài liệu | 1.0 |
| Cơ sở xây dựng | Báo cáo dự án, User Stories, tiêu chí nghiệm thu BDD, ma trận truy vết yêu cầu (RTM), Use Case và tài liệu kiểm thử của nhóm |

# 1. Giới thiệu

## 1.1. Mục đích

Tài liệu SRS (Software Requirements Specification) mô tả các yêu cầu chức năng và phi chức năng của hệ thống CampusShelf. Tài liệu được sử dụng làm cơ sở thống nhất phạm vi phát triển, thiết kế kiến trúc, xây dựng cơ sở dữ liệu, kiểm thử và nghiệm thu sản phẩm.

SRS xác định các chức năng mà hệ thống cần cung cấp, các nhóm người dùng, những ràng buộc nghiệp vụ và tiêu chí đánh giá chất lượng. Đồng thời, tài liệu phân biệt yêu cầu được đề xuất trong báo cáo với những chức năng đã được xác nhận trong phiên bản hiện tại.

## 1.2. Phạm vi sản phẩm

CampusShelf là nền tảng hỗ trợ sinh viên đăng tin, tìm kiếm, mua, bán, trao đổi hoặc cho/tặng tài liệu học tập bản cứng. Hệ thống hướng đến việc giảm thời gian nhập thông tin tài liệu, tăng khả năng tìm kiếm theo nhu cầu và khoảng cách địa lý, đồng thời hỗ trợ giao dịch thông qua nhắn tin và đánh giá uy tín.

Các nghiệp vụ chính bao gồm:

- Quản lý tài khoản và hồ sơ cá nhân.
- Đăng, chỉnh sửa, ẩn và xóa bài đăng tài liệu.
- Tìm kiếm, lọc và sắp xếp tài liệu theo nhiều tiêu chí.
- Hỗ trợ AI bằng Gemini API để phân tích ảnh tài liệu và gợi ý tài liệu theo nội dung học phần.
- Quản lý yêu cầu trao đổi, trạng thái giao dịch và lịch sử trao đổi.
- Nhắn tin, thống nhất thời gian và địa điểm bàn giao.
- Đánh giá người dùng sau giao dịch.
- Báo cáo vi phạm, kiểm duyệt bài đăng và quản lý tài khoản dành cho Admin.

## 1.3. Bối cảnh và vấn đề

Sinh viên thường tìm kiếm và trao đổi giáo trình, bài giảng in, tài liệu tham khảo và đề thi cũ thông qua các nhóm mạng xã hội hoặc các kênh trao đổi không tập trung. Cách thức này có thể gây khó khăn khi tìm tài liệu theo môn học, tác giả, giá cả và vị trí; việc nhập thông tin bài đăng thủ công cũng tốn thời gian.

Bên cạnh đó, người dùng có thể gặp khó khăn khi đánh giá độ tin cậy của người trao đổi và thống nhất địa điểm bàn giao.

CampusShelf được đề xuất nhằm tập trung hóa thông tin tài liệu, hỗ trợ trích xuất thông tin từ ảnh bằng AI, lọc tài liệu theo tiêu chí và khoảng cách Landmark, cung cấp công cụ giao tiếp giữa hai bên và lưu lại đánh giá sau giao dịch.

## 1.4. Định nghĩa và thuật ngữ

| Thuật ngữ | Ý nghĩa |
|---|---|
| CampusShelf | Hệ thống trao đổi tài liệu học tập sinh viên. |
| Sinh viên tìm tài liệu | Người tìm kiếm và gửi yêu cầu nhận tài liệu. |
| Sinh viên nhượng tài liệu | Người đăng bài và xử lý yêu cầu trao đổi đối với tài liệu của mình. |
| Admin | Quản trị viên thực hiện kiểm duyệt và xử lý vi phạm. |
| Gemini API | API AI của Google được sử dụng theo yêu cầu để hỗ trợ phân tích ảnh và nội dung. |
| Landmark | Địa điểm tham chiếu dùng để hỗ trợ tính toán hoặc lọc khoảng cách, ví dụ KTX, Nhà D3 và Thư viện. |
| Rating/Review | Điểm đánh giá và nhận xét của người dùng sau giao dịch. |
| RTM | Ma trận truy vết yêu cầu giữa yêu cầu chức năng, thiết kế và tiêu chí kiểm thử. |
| BDD | Phương pháp mô tả hành vi hệ thống thông qua các kịch bản kiểm thử. |

# 2. Người dùng và vai trò

## 2.1. Sinh viên tìm tài liệu

Sinh viên tìm tài liệu có thể:

- Đăng ký, đăng nhập và quản lý hồ sơ cá nhân.
- Tìm kiếm tài liệu theo tên, mã môn học, tác giả, loại tài liệu và các tiêu chí được hệ thống hỗ trợ.
- Lọc hoặc sắp xếp tài liệu theo khoảng cách Landmark và độ uy tín người đăng.
- Xem chi tiết bài đăng, hình ảnh, tình trạng tài liệu, mức giá và vị trí bàn giao.
- Gửi yêu cầu trao đổi hoặc nhận tài liệu.
- Hủy yêu cầu khi không còn nhu cầu.
- Nhắn tin với người đăng để thống nhất phương thức, thời gian và địa điểm bàn giao.
- Xem trạng thái và lịch sử trao đổi.
- Đánh giá người trao đổi sau khi giao dịch hoàn thành.
- Sử dụng trợ lý AI để phân tích đề cương môn học và tham khảo tài liệu được gợi ý.

## 2.2. Sinh viên nhượng tài liệu

Sinh viên nhượng tài liệu có thể:

- Đăng nhập và quản lý hồ sơ cá nhân.
- Đăng bài tài liệu với thông tin, hình ảnh, mức giá và địa điểm bàn giao.
- Sử dụng Gemini API để hỗ trợ trích xuất tên tài liệu, tác giả, nhà xuất bản và môn học từ ảnh khi chức năng AI được cấu hình.
- Kiểm tra và chỉnh sửa thông tin do AI gợi ý trước khi đăng.
- Chỉnh sửa, ẩn hoặc xóa bài đăng của mình.
- Xem các yêu cầu trao đổi đang chờ xử lý.
- Chấp nhận hoặc từ chối yêu cầu trao đổi.
- Nhắn tin và thống nhất việc bàn giao tài liệu.
- Xem đánh giá và thông tin uy tín liên quan đến tài khoản.

Một sinh viên có thể đồng thời đóng vai trò người tìm tài liệu và người nhượng tài liệu tùy theo giao dịch.

## 2.3. Quản trị viên (Admin)

Admin có trách nhiệm:

- Quản lý tài khoản người dùng.
- Khóa hoặc xử lý tài khoản vi phạm, tài khoản giả mạo hoặc spam.
- Kiểm duyệt bài đăng tài liệu.
- Phát hiện và gỡ bỏ bài đăng sai quy định.
- Tiếp nhận, xem xét và xử lý báo cáo vi phạm từ sinh viên.
- Theo dõi thông tin bài đăng, tài khoản và báo cáo phục vụ công tác quản trị.

## 2.4. Ma trận quyền truy cập

| Chức năng | Sinh viên | Admin |
|---|---|---|
| Đăng ký, đăng nhập | Có | Đăng nhập bằng tài khoản quản trị |
| Xem và sửa hồ sơ cá nhân | Hồ sơ của mình | Theo quyền quản trị được cấp |
| Đăng, sửa, ẩn, xóa tài liệu | Bài đăng của mình | Kiểm duyệt, gỡ hoặc xử lý bài vi phạm |
| Tìm kiếm và xem tài liệu | Có | Phục vụ kiểm duyệt khi cần |
| Gửi và xử lý yêu cầu trao đổi | Có; xử lý yêu cầu liên quan đến tài liệu của mình | Không phải nghiệp vụ trao đổi thông thường |
| Nhắn tin và hẹn gặp | Có, trong phạm vi trao đổi | Không phải nghiệp vụ quản trị mặc định |
| Đánh giá sau giao dịch | Có, theo điều kiện giao dịch | Không thực hiện thay người dùng |
| Báo cáo vi phạm | Gửi báo cáo | Tiếp nhận và xử lý |
| Quản lý tài khoản | Không quản lý tài khoản người khác | Có |
| Kiểm duyệt bài đăng | Không có quyền quản trị | Có |
| Truy cập dữ liệu quản trị | Không | Có theo quyền được cấp |

# 3. Yêu cầu chức năng

Các yêu cầu chức năng được nhóm theo sáu phân hệ nghiệp vụ trong báo cáo: tài khoản và đánh giá, quản lý bài đăng, tìm kiếm và lọc, quản lý giao dịch, trợ lý AI và quản trị.

## 3.1. FR-01 — Quản lý tài khoản và hồ sơ cá nhân

- **Tác nhân:** Sinh viên.
- **Mô tả:** Hệ thống hỗ trợ đăng ký, đăng nhập và quản lý thông tin tài khoản. Người dùng có thể cập nhật hồ sơ cá nhân và quản lý thông tin liên hệ theo chức năng được cung cấp.
- **Yêu cầu chi tiết:**
  - Đăng ký tài khoản bằng email theo quy trình của hệ thống.
  - Đăng nhập bằng thông tin tài khoản hợp lệ.
  - Cập nhật thông tin cá nhân.
  - Hỗ trợ bảo vệ thông tin liên hệ, bao gồm yêu cầu ẩn số điện thoại cá nhân.
  - Hỗ trợ xác thực tài khoản theo cơ chế được cấu hình.
- **Kết quả mong đợi:** Người dùng có tài khoản để truy cập các chức năng dành cho sinh viên.
- **Cơ sở đối chiếu:** US-01, US-02, US-03; phân hệ FR-AUTH.

## 3.2. FR-02 — Đăng và quản lý bài đăng tài liệu

- **Tác nhân:** Sinh viên nhượng tài liệu.
- **Mô tả:** Hệ thống cho phép sinh viên tạo và quản lý các bài đăng trao đổi tài liệu học tập bản cứng.
- **Yêu cầu chi tiết:**
  - Tạo bài đăng mới.
  - Cung cấp thông tin tài liệu, hình ảnh, môn học, loại tài liệu, mức giá và địa điểm bàn giao.
  - Chỉnh sửa thông tin bài đăng do mình tạo.
  - Ẩn hoặc xóa bài đăng khi không còn nhu cầu trao đổi.
  - Hỗ trợ tải ảnh bìa hoặc trang đầu tài liệu.
  - Cho phép kiểm tra và chỉnh sửa thông tin do AI hỗ trợ trích xuất trước khi xác nhận đăng bài.
  - Gửi báo cáo đối với bài đăng vi phạm.
- **Kết quả mong đợi:** Bài đăng được tạo hoặc cập nhật để người dùng khác có thể tìm kiếm theo trạng thái hiển thị.
- **Cơ sở đối chiếu:** US-04, US-05; phân hệ FR-POST.

## 3.3. FR-03 — Tìm kiếm, lọc và xem chi tiết tài liệu

- **Tác nhân:** Sinh viên tìm tài liệu.
- **Mô tả:** Hệ thống cung cấp chức năng tra cứu tài liệu theo từ khóa và các tiêu chí phù hợp với nhu cầu của sinh viên.
- **Yêu cầu chi tiết:**
  - Tìm kiếm theo tên tài liệu hoặc từ khóa.
  - Lọc theo mã môn học, tác giả và loại tài liệu.
  - Hỗ trợ tiêu chí mức giá, độ uy tín và phương thức trao đổi theo chức năng được thiết kế.
  - Hỗ trợ tìm kiếm hoặc sắp xếp theo khoảng cách Landmark.
  - Hiển thị danh sách kết quả theo tiêu chí đã chọn.
  - Hiển thị chi tiết bài đăng, hình ảnh, tình trạng tài liệu, mức giá và địa điểm.
- **Kết quả mong đợi:** Sinh viên tìm được tài liệu phù hợp và có đủ thông tin cần thiết để cân nhắc gửi yêu cầu trao đổi.
- **Cơ sở đối chiếu:** US-06, US-07; phân hệ tìm kiếm và lọc.

## 3.4. FR-04 — Quản lý yêu cầu trao đổi và giao dịch

- **Tác nhân:** Sinh viên tìm tài liệu và sinh viên nhượng tài liệu.
- **Mô tả:** Hệ thống hỗ trợ các bước từ gửi yêu cầu nhận tài liệu đến xử lý yêu cầu, thống nhất bàn giao và hoàn thành giao dịch.
- **Yêu cầu chi tiết:**
  - Sinh viên tìm tài liệu gửi yêu cầu trao đổi đối với bài đăng phù hợp.
  - Người nhượng tài liệu có thể chấp nhận hoặc từ chối yêu cầu.
  - Người dùng theo dõi trạng thái yêu cầu và giao dịch.
  - Hỗ trợ hủy yêu cầu khi người dùng không còn nhu cầu, theo điều kiện nghiệp vụ.
  - Hai bên có thể trao đổi để thống nhất thời gian và địa điểm bàn giao.
  - Hệ thống lưu thông tin giao dịch và lịch sử trao đổi.
  - Hỗ trợ xác nhận hoàn thành giao dịch theo luồng nghiệp vụ.
- **Kết quả mong đợi:** Trạng thái yêu cầu và giao dịch được cập nhật để các bên theo dõi.
- **Cơ sở đối chiếu:** US-08, US-09, US-10, US-12, US-14; phân hệ Transaction.

## 3.5. FR-05 — Trợ lý AI sử dụng Gemini API

- **Tác nhân:** Sinh viên tìm tài liệu và sinh viên nhượng tài liệu.
- **Dịch vụ ngoài:** Gemini API (Google).
- **Mô tả:** Hệ thống tích hợp AI để giảm thao tác nhập dữ liệu thủ công và hỗ trợ tìm tài liệu phù hợp.
- **Yêu cầu chi tiết:**
  - Cho phép người nhượng tài liệu tải ảnh bìa hoặc trang đầu tài liệu lên.
  - Gửi ảnh đến chức năng AI sử dụng Gemini API để hỗ trợ trích xuất thông tin.
  - Hỗ trợ nhận diện các trường thông tin như tên tài liệu, tác giả, nhà xuất bản và môn học theo nội dung ảnh.
  - Hiển thị kết quả để người dùng kiểm tra và chỉnh sửa.
  - Cho phép sinh viên nhập hoặc dán đề cương, nội dung học phần.
  - Phân tích nội dung học phần để gợi ý tài liệu liên quan theo chức năng được thiết kế.
  - Xử lý trường hợp không nhận diện được thông tin hoặc dịch vụ AI không khả dụng.
- **Kết quả mong đợi:** Người dùng nhận được thông tin trích xuất hoặc gợi ý tài liệu để tham khảo; thông tin do AI đưa ra không mặc nhiên được coi là chính xác nếu chưa được kiểm tra.
- **Yêu cầu hiệu năng liên quan:** Báo cáo RTM đặt mục tiêu thời gian xử lý AI trong khoảng 2–5 giây; tiêu chí chi tiết cần được xác định trong kế hoạch kiểm thử.
- **Cơ sở đối chiếu:** US-04; chức năng Trợ lý AI và yêu cầu FR-05 trong RTM.

## 3.6. FR-06 — Nhắn tin, hẹn gặp và theo dõi giao dịch

- **Tác nhân:** Sinh viên tìm tài liệu và sinh viên nhượng tài liệu.
- **Mô tả:** Hệ thống cung cấp kênh trao đổi nội bộ để hai bên thống nhất cách thức bàn giao.
- **Yêu cầu chi tiết:**
  - Nhắn tin giữa hai người tham gia giao dịch.
  - Hỗ trợ trao đổi về thời gian và địa điểm gặp mặt.
  - Lưu nội dung tin nhắn theo thiết kế dữ liệu.
  - Hỗ trợ theo dõi trạng thái giao dịch liên quan.
  - Hỗ trợ xác nhận hoàn thành và chuyển sang bước đánh giá khi đủ điều kiện.
- **Kết quả mong đợi:** Hai bên có thể trao đổi thông tin phục vụ giao nhận tài liệu.
- **Cơ sở đối chiếu:** US-10, US-11, US-14; phân hệ Chat/Transaction.

## 3.7. FR-07 — Đánh giá uy tín sau giao dịch

- **Tác nhân:** Sinh viên.
- **Mô tả:** Hệ thống cho phép người dùng đánh giá người trao đổi sau khi giao dịch hoàn thành.
- **Yêu cầu chi tiết:**
  - Cho phép chấm điểm từ 1 đến 5 sao.
  - Cho phép viết nhận xét về trải nghiệm trao đổi.
  - Lưu đánh giá gắn với giao dịch theo thiết kế dữ liệu.
  - Hỗ trợ tính toán hoặc hiển thị điểm uy tín và tỷ lệ thành công theo thiết kế.
- **Kết quả mong đợi:** Thông tin đánh giá được lưu lại và hỗ trợ người dùng tham khảo độ tin cậy của đối tác.
- **Cơ sở đối chiếu:** US-13; phân hệ FR-AUTH/Rating.

## 3.8. FR-08 — Quản trị tài khoản và kiểm duyệt nội dung

- **Tác nhân:** Admin.
- **Mô tả:** Hệ thống cung cấp các chức năng quản trị để duy trì chất lượng nội dung và xử lý hành vi vi phạm.
- **Yêu cầu chi tiết:**
  - Xem và quản lý danh sách tài khoản.
  - Khóa hoặc xử lý tài khoản giả mạo, spam hoặc vi phạm.
  - Kiểm duyệt bài đăng tài liệu.
  - Gỡ bỏ hoặc xử lý bài đăng sai quy định.
  - Tiếp nhận báo cáo vi phạm từ sinh viên.
  - Xem thông tin liên quan để đưa ra quyết định xử lý.
- **Kết quả mong đợi:** Admin có thể thực hiện nghiệp vụ kiểm soát nội dung và tài khoản theo quyền quản trị.
- **Cơ sở đối chiếu:** US-15 và mô tả vai trò Admin trong báo cáo.

# 4. Yêu cầu phi chức năng

Các yêu cầu phi chức năng dưới đây được tổng hợp từ RTM của nhóm. Đây là mục tiêu hoặc tiêu chí cần kiểm chứng, không phải khẳng định rằng phiên bản hiện tại đã đạt tất cả các chỉ tiêu.

## 4.1. NFR-01 — Hiệu năng (Performance)

- Thời gian xử lý tìm kiếm và AI hướng tới khoảng 2–5 giây theo RTM.
- Hệ thống được đặt mục tiêu hỗ trợ khoảng 500 người dùng đồng thời.
- Cần đo thời gian phản hồi của API tìm kiếm trong điều kiện tải.
- Cần đo thời gian xử lý ảnh bằng AI khi Gemini API đã được cấu hình.
- Kết quả kiểm thử phải ghi nhận môi trường, số lượng người dùng đồng thời và cách tính thời gian phản hồi.

**Tiêu chí kiểm chứng đề xuất theo RTM:** Thực hiện kiểm thử tải 500 người dùng và đo thời gian phản hồi. Không kết luận đạt nếu chưa có kết quả đo thực tế.

## 4.2. NFR-02 — Bảo mật (Security)

- Hệ thống phải phân biệt quyền của sinh viên và Admin.
- Chỉ người có quyền mới được truy cập các chức năng quản trị.
- Người dùng chỉ được sửa hoặc xóa bài đăng thuộc quyền quản lý của mình, trừ thao tác quản trị được cấp phép.
- Hệ thống phải có cơ chế xác thực tài khoản.
- Thông tin cá nhân, bao gồm số điện thoại, cần được bảo vệ theo yêu cầu hồ sơ người dùng.
- Mật khẩu phải được xử lý an toàn; cách lưu trữ và xác minh mật khẩu cần được kiểm tra trong triển khai.
- Các yêu cầu trái quyền phải bị từ chối.

**Tiêu chí kiểm chứng theo RTM:** Kiểm tra phân quyền Admin và kiểm tra cách bảo vệ thông tin xác thực.

## 4.3. NFR-03 — Khả năng mở rộng (Scalability)

- Kiến trúc cần hỗ trợ bổ sung chức năng mới mà không phải thay đổi toàn bộ hệ thống.
- Các nhóm nghiệp vụ tài khoản, bài đăng, tìm kiếm, giao dịch và AI cần có ranh giới trách nhiệm rõ ràng.
- Thiết kế dữ liệu cần hỗ trợ mở rộng số lượng người dùng, tài liệu và giao dịch.
- Cần có khả năng kiểm tra, đánh giá và cải thiện hiệu năng khi quy mô dữ liệu tăng.

**Tiêu chí kiểm chứng theo RTM:** Đánh giá khả năng bổ sung module và mở rộng cơ sở dữ liệu.

## 4.4. NFR-04 — Khả năng sử dụng và tương thích giao diện (Usability)

- Giao diện cần rõ ràng, trực quan và phù hợp với các nhóm người dùng.
- Các chức năng đăng tin, tìm kiếm, gửi yêu cầu và nhắn tin cần có luồng thao tác dễ hiểu.
- Giao diện cần hỗ trợ hiển thị trên thiết bị di động theo định hướng responsive.
- Các thông báo thành công hoặc lỗi cần giúp người dùng hiểu kết quả thao tác.
- Kết quả AI cần được hiển thị để người dùng kiểm tra trước khi sử dụng cho bài đăng.

**Tiêu chí kiểm chứng theo RTM:** Kiểm tra hiển thị trên thiết bị di động và đánh giá trải nghiệm người dùng.

## 4.5. NFR-05 — Tính ổn định và an toàn dữ liệu (Reliability)

- Hệ thống cần hướng tới khả năng hoạt động ổn định.
- Dữ liệu tài khoản, bài đăng, yêu cầu trao đổi, giao dịch, tin nhắn và đánh giá phải được lưu trữ nhất quán.
- Các thao tác cập nhật trạng thái giao dịch cần tránh tạo ra dữ liệu mâu thuẫn.
- Cần có cơ chế sao lưu và phục hồi dữ liệu phù hợp với môi trường triển khai.
- Khi dịch vụ bên ngoài như Gemini API hoặc dịch vụ email không khả dụng, hệ thống cần xử lý lỗi phù hợp thay vì giả định yêu cầu đã thành công.

**Tiêu chí kiểm chứng theo RTM:** Kiểm tra sao lưu và phục hồi dữ liệu sau sự cố. Tần suất sao lưu và mục tiêu phục hồi cụ thể cần được nhóm thống nhất vì RTM chưa nêu thông số định lượng.

# 5. Quy tắc nghiệp vụ và ràng buộc

1. Hệ thống tập trung vào việc trao đổi tài liệu học tập bản cứng, bao gồm sách giáo trình, bài giảng in, tài liệu tham khảo và đề thi cũ.
2. Người dùng có thể đăng tài liệu để bán, trao đổi hoặc cho/tặng theo các phương thức mà hệ thống hỗ trợ.
3. Người dùng phải đăng nhập khi thực hiện các thao tác yêu cầu xác thực, chẳng hạn tạo bài đăng, gửi yêu cầu trao đổi hoặc đánh giá.
4. Người dùng chỉ được chỉnh sửa hoặc xóa bài đăng của mình, trừ các thao tác kiểm duyệt được cấp cho Admin.
5. Người tìm tài liệu gửi yêu cầu đến bài đăng phù hợp; người nhượng tài liệu có thể chấp nhận hoặc từ chối yêu cầu.
6. Trạng thái yêu cầu và giao dịch cần được quản lý để người dùng theo dõi tiến trình trao đổi.
7. Việc đánh giá người trao đổi gắn với giao dịch sau khi hoàn thành theo quy trình nghiệp vụ.
8. Kết quả trích xuất từ Gemini API là dữ liệu hỗ trợ; người dùng cần có khả năng kiểm tra và chỉnh sửa trước khi xác nhận thông tin bài đăng.
9. Tính năng AI chỉ hỗ trợ trích xuất siêu dữ liệu và gợi ý tài liệu, không thay thế việc xác minh nội dung tài liệu.
10. Hai bên tự thỏa thuận địa điểm bàn giao, ưu tiên các địa điểm công cộng phù hợp như thư viện, cổng trường hoặc khu vực KTX.
11. Hệ thống không quản lý vận chuyển liên tỉnh và không tích hợp đơn vị giao hàng bên thứ ba trong phạm vi được xác định.
12. Hệ thống không đóng vai trò trung gian giữ tiền, xử lý hoàn tiền hoặc vận hành cổng thanh toán trực tuyến phức tạp.
13. Hệ thống không phải nền tảng đọc sách điện tử toàn văn và không cung cấp chức năng quản lý DRM.
14. Admin có quyền xử lý bài đăng hoặc tài khoản vi phạm theo phạm vi quản trị được cấp.

# 6. Dữ liệu liên quan

Theo thiết kế cơ sở dữ liệu trong báo cáo, các thực thể chính bao gồm:

| Thực thể | Ý nghĩa |
|---|---|
| `USER` | Lưu thông tin tài khoản người dùng và dữ liệu phục vụ quản lý uy tín. |
| `BOOKS` / `BOOK` | Lưu thông tin tài liệu học tập. |
| `BOOKS_POSTS` | Quản lý bài đăng trao đổi tài liệu. |
| `EXCHANGE_REQUESTS` | Lưu yêu cầu trao đổi của người dùng đối với bài đăng. |
| `TRANSACTIONS` | Quản lý quá trình trao đổi giữa các bên. |
| `MESSAGES` | Lưu nội dung trao đổi giữa người dùng. |
| `MEETINGS` | Lưu thời gian và địa điểm hẹn gặp để bàn giao. |
| `REVIEWS` | Lưu điểm đánh giá và nhận xét sau giao dịch. |

Các thực thể trên phản ánh mô hình dữ liệu được mô tả trong báo cáo kiến trúc. Tên bảng, trường dữ liệu, kiểu dữ liệu, khóa chính, khóa ngoại và ràng buộc cụ thể cần được đối chiếu với schema thực tế của phiên bản sản phẩm.

# 7. Giới hạn và nội dung ngoài phạm vi

## 7.1. Ngoài phạm vi sản phẩm

Các nội dung sau không thuộc phạm vi được xác định trong báo cáo:

- Quản lý vận chuyển logistics hoặc giao hàng liên tỉnh.
- Tích hợp đơn vị vận chuyển bên thứ ba.
- Cổng thanh toán trực tuyến đóng vai trò trung gian giữ tiền hoặc xử lý hoàn tiền.
- Nền tảng đọc toàn văn sách điện tử.
- Quản lý bản quyền số DRM.

## 7.2. Giới hạn triển khai cần lưu ý

Theo tài liệu kiểm thử phiên bản v1 của nhóm:

- Chức năng nhận diện ảnh bìa và trích xuất thông tin bằng AI thật chưa nằm trong phạm vi kiểm thử hoàn chỉnh do cần cấu hình khóa Gemini API.
- Gửi email xác thực thật đang tắt theo thiết kế của phiên bản được kiểm thử.
- Kiểm thử hiệu năng và tải lớn chưa thuộc phạm vi kiểm thử v1 được ghi nhận.
- Giao diện người dùng chưa có đầy đủ kiểm thử tự động và kiểm thử thủ công theo kịch bản trong tài liệu kiểm thử.
- Môi trường triển khai và đặc tính lưu trữ của môi trường miễn phí cần được xem xét khi đánh giá tính ổn định và khả năng lưu giữ dữ liệu.

Những giới hạn trên mô tả tình trạng kiểm thử được ghi nhận, không có nghĩa các chức năng đó bị loại bỏ khỏi yêu cầu mục tiêu của sản phẩm.

# 8. Tiêu chí nghiệm thu tổng quát

Một yêu cầu chỉ nên được xác nhận hoàn thành khi có bằng chứng phù hợp với nội dung yêu cầu và phạm vi phiên bản đang nghiệm thu.

| Nhóm yêu cầu | Tiêu chí nghiệm thu |
|---|---|
| Tài khoản | Đăng ký, đăng nhập và cập nhật hồ sơ theo luồng được hỗ trợ; xử lý trường hợp thông tin không hợp lệ. |
| Bài đăng | Tạo, chỉnh sửa, ẩn hoặc xóa bài đăng theo quyền sở hữu; kiểm tra thông tin và hình ảnh tài liệu. |
| Tìm kiếm | Trả về kết quả phù hợp với từ khóa và tiêu chí lọc được hỗ trợ. |
| Giao dịch | Gửi, chấp nhận, từ chối hoặc hủy yêu cầu theo điều kiện nghiệp vụ; cập nhật trạng thái nhất quán. |
| Nhắn tin và hẹn gặp | Hai bên có thể trao đổi thông tin và theo dõi nội dung liên quan đến giao dịch theo chức năng được triển khai. |
| Đánh giá | Chỉ cho phép đánh giá theo điều kiện nghiệp vụ; lưu và hiển thị kết quả đúng giao dịch. |
| Trợ lý AI | Khi đã cấu hình Gemini API, kiểm tra ảnh đầu vào, thông tin trích xuất, khả năng chỉnh sửa kết quả và xử lý lỗi dịch vụ. |
| Quản trị | Admin thực hiện được nghiệp vụ quản lý tài khoản, kiểm duyệt bài đăng và xử lý báo cáo; sinh viên không truy cập trái quyền. |
| Hiệu năng | Có số liệu đo trong môi trường kiểm thử với tải và dữ liệu được xác định. |
| Ổn định và dữ liệu | Có bằng chứng kiểm tra tính nhất quán dữ liệu và các cơ chế sao lưu, phục hồi thuộc phạm vi nghiệm thu. |

Bằng chứng nghiệm thu nên gồm kết quả test, log thực thi, ảnh chụp màn hình hoặc bản ghi thao tác phù hợp. Không sử dụng tiêu chí dự kiến như bằng chứng cho kết quả đã đạt.

# 9. Tài liệu đối chiếu

Các tài liệu liên quan dùng để đối chiếu SRS gồm:

1. **Báo cáo dự án CampusShelf:** Chương 1 — Tổng quan đề tài; Chương 2 — Phân loại yêu cầu đa tầng.
2. **User Stories và tiêu chí nghiệm thu BDD:** Chương 3, các US-01 đến US-15.
3. **Mô hình Use Case và DFD:** Chương 4.
4. **Ma trận truy vết yêu cầu (RTM):** Chương 5, gồm các yêu cầu FR, NFR và tiêu chí kiểm thử liên quan.
5. **Thiết kế kiến trúc và cơ sở dữ liệu:** Chương 6, gồm C4 Model, ERD và Data Dictionary.
6. **Giao diện hệ thống:** Chương 7, gồm đăng ký, đăng nhập, trang chủ, khám phá, trợ lý AI và giao diện quản trị.
7. **Tài liệu kiểm thử phiên bản v1:** `Test_Report_v1.md` và `Test_Report_CampusShelf_theo_form_nhom_tham_khao.md` trong tài liệu dự án.
