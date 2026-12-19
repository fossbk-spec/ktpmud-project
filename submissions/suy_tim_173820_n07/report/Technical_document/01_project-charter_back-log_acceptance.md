# 1. PROJECT CHARTER, PRODUCT BACKLOG VÀ ACCEPTANCE CRITERIA
## HỆ THỐNG QUẢN LÝ BỆNH NHÂN SUY TIM – CARDIOCARE

---

# 1.1. PROJECT CHARTER

## 1.1.1. Tổng quan dự án

CardioCare là hệ thống quản lý bệnh nhân suy tim được xây dựng dưới dạng website hướng đến việc ứng dụng công nghệ thông tin vào hoạt động quản lý thông tin bệnh nhân và theo dõi các chỉ số sức khỏe.

Hệ thống cung cấp giao diện và các chức năng tương ứng với ba nhóm người dùng chính: Admin quản lý, bác sĩ và bệnh nhân. Thông qua đó, CardioCare hỗ trợ quản lý tài khoản, ghi nhận thông tin sức khỏe và giúp bác sĩ theo dõi dữ liệu do bệnh nhân cung cấp.

Dự án được thực hiện với mục đích học tập, thực hành quy trình phát triển phần mềm và xây dựng một sản phẩm phần mềm. Dữ liệu sử dụng trong quá trình phát triển và kiểm thử là dữ liệu mô phỏng, không phải dữ liệu bệnh án thực tế của bệnh nhân.

| Thông tin | Nội dung |
|---|---|
| Tên dự án | CardioCare |
| Tên đầy đủ | Hệ thống quản lý bệnh nhân suy tim CardioCare|
| Nhóm thực hiện | Nhóm 07 |
| Mã lớp | 173820 |
| Loại sản phẩm | Website phần mềm |
| Mục đích | Học tập và thực hành phát triển phần mềm |
| Đối tượng sử dụng | Admin, bác sĩ, bệnh nhân |
| Trạng thái | Đã hoàn tất xây dựng website và thực hiện kiểm thử |

## 1.1.2. Bối cảnh và vấn đề cần giải quyết

Việc quản lý thông tin bệnh nhân và theo dõi các chỉ số sức khỏe là một phần quan trọng trong quá trình chăm sóc người mắc bệnh suy tim. Nếu thông tin được lưu trữ rời rạc, việc tra cứu và theo dõi dữ liệu có thể gặp khó khăn.

CardioCare được xây dựng nhằm minh họa cách một hệ thống Web có thể hỗ trợ tập trung thông tin và phân chia các chức năng quản lý theo vai trò người dùng. Hệ thống tạo điều kiện để bệnh nhân cung cấp thông tin sức khỏe, đồng thời hỗ trợ bác sĩ theo dõi và xử lý dữ liệu trên giao diện quản lý.

## 1.1.3. Mục tiêu dự án

Dự án hướng đến các mục tiêu sau:

- Xây dựng Website phục vụ việc quản lý thông tin bệnh nhân suy tim.
- Cung cấp chức năng đăng nhập và quản lý tài khoản người dùng.
- Phân chia giao diện và chức năng theo các vai trò Admin, bác sĩ và bệnh nhân.
- Hỗ trợ bệnh nhân nhập các chỉ số sức khỏe.
- Hỗ trợ bác sĩ theo dõi và xử lý thông tin sức khỏe của bệnh nhân.
- Xây dựng Backend API và cơ sở dữ liệu phục vụ hoạt động của ứng dụng.
- Thực hiện kiểm thử các chức năng chính và ghi nhận kết quả.
- Xây dựng tài liệu kỹ thuật nhằm mô tả quá trình phân tích, thiết kế, phát triển và đánh giá sản phẩm.

## 1.1.4. Phạm vi MVP

MVP (Minimum Viable Product) là phiên bản sản phẩm tối thiểu có các chức năng cốt lõi cần thiết để thể hiện mục tiêu chính của dự án.

Đối với CardioCare, phạm vi MVP tập trung vào các nhóm chức năng sau:

**a. Xác thực và truy cập hệ thống**

- Người dùng đăng nhập bằng thông tin tài khoản.
- Hệ thống kiểm tra thông tin đăng nhập.
- Giao diện cung cấp quyền truy cập và chức năng tương ứng với vai trò người dùng.

**b. Quản lý tài khoản**

- Admin truy cập khu vực quản lý tài khoản.
- Hiển thị danh sách tài khoản.
- Hỗ trợ các thao tác quản lý tài khoản được triển khai trong ứng dụng, bao gồm thao tác chỉnh sửa thông tin tài khoản và mật khẩu theo giao diện hiện có.

**c. Nhập thông tin sức khỏe**

- Bệnh nhân truy cập chức năng nhập chỉ số sức khỏe.
- Hệ thống tiếp nhận thông tin được cung cấp thông qua biểu mẫu.
- Dữ liệu được xử lý theo cơ chế lưu trữ của phiên bản ứng dụng.

**d. Theo dõi và xử lý thông tin sức khỏe**

- Bác sĩ truy cập khu vực theo dõi thông tin sức khỏe.
- Hiển thị dữ liệu sức khỏe của bệnh nhân.
- Hỗ trợ các thao tác xử lý dữ liệu được cung cấp trong giao diện bác sĩ.

## 1.1.5. Các chức năng hướng đến phát triển

Các chức năng được đội ngũ định hướng phát triển tiếp theo nếu mở rộng quy mô và khả năng của dự án:

- Chẩn đoán bệnh hoặc đưa ra quyết định điều trị tự động thay thế bác sĩ.
- Kết nối trực tiếp với thiết bị y tế để tự động thu thập chỉ số sức khỏe.
- Tích hợp với hệ thống quản lý bệnh viện thực tế.
- Triển khai thương mại và sử dụng như một hệ thống y tế chính thức.

## 1.1.6. Các nhóm người dùng cốt lõi

| Nhóm | Vai trò và trách nhiệm |
|---|---|
| Admin/Phòng CNTT của bệnh viện| Quản lý tài khoản người dùng và thực hiện các thao tác quản trị được hệ thống hỗ trợ. |
| Bác sĩ | Theo dõi và xử lý thông tin sức khỏe của bệnh nhân thông qua giao diện bác sĩ. |
| Bệnh nhân | Đăng nhập và cung cấp các chỉ số sức khỏe thông qua hệ thống. |
| Nhóm phát triển N07 | Phân tích yêu cầu, thiết kế, lập trình, kiểm thử, xây dựng tài liệu và quản lý dự án.|

## 1.1.7. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | React |
| Giao diện | Tailwind CSS |
| Biểu tượng giao diện | Lucide Icons |
| Backend | FastAPI |
| ORM | SQLAlchemy |
| Cơ sở dữ liệu | PostgreSQL |
| Xử lý mật khẩu | bcrypt |
| Cơ chế xác thực | JWT |

## 1.1.8. Sản phẩm bàn giao

Các sản phẩm dự kiến và được xây dựng trong quá trình thực hiện dự án bao gồm:

- Mã nguồn ứng dụng CardioCare.
- Giao diện Web dành cho các nhóm người dùng.
- Backend API phục vụ các chức năng của hệ thống.
- Cơ sở dữ liệu phục vụ lưu trữ thông tin.
- Tài liệu phân tích và thiết kế hệ thống.
- Tài liệu kiểm thử và đánh giá.
- Hướng dẫn cài đặt và chạy ứng dụng.
- Báo cáo tổng kết quá trình thực hiện dự án.

## 1.1.9. Tiêu chí đánh giá thành công

Dự án được đánh giá dựa trên các tiêu chí:

- Các chức năng cốt lõi trong phạm vi MVP được triển khai.
- Người dùng có thể sử dụng các chức năng tương ứng với vai trò của mình.
- Các thao tác nhập và theo dõi thông tin sức khỏe hoạt động theo thiết kế của hệ thống.
- Các chức năng chính được kiểm thử và có ghi nhận kết quả.
- Mã nguồn và tài liệu dự án được tổ chức rõ ràng, thuận tiện cho việc kiểm tra và bảo trì.


---

# 1.2. PRODUCT BACKLOG – DANH SÁCH CHỨC NĂNG

## 1.2.1. Tổng quan

Product Backlog là danh sách các chức năng và yêu cầu được xác định cho sản phẩm CardioCare. Danh sách này được sử dụng để quản lý phạm vi phát triển, xác định mức độ ưu tiên và theo dõi tình trạng thực hiện các chức năng.

Các mục trong Product Backlog được chia thành những nhóm chức năng chính tương ứng với phạm vi MVP của hệ thống.

## 1.2.2. Danh sách Product Backlog

| ID | Nhóm chức năng | Mô tả yêu cầu | Ưu tiên | Trạng thái |
|---|---|---|---|---|
| PB-01 | Authentication | Người dùng có thể đăng nhập vào hệ thống bằng tài khoản đã được cấp. | High | Đã kiểm thử |
| PB-02 | Authentication | Hệ thống kiểm tra thông tin đăng nhập và thông báo khi thông tin không hợp lệ. | High | Đã kiểm thử |
| PB-03 | Authentication | Hỗ trợ luồng xử lý quên mật khẩu theo chức năng hiện có. | Medium | Đã kiểm thử |
| PB-04 | User Management | Admin có thể truy cập và xem danh sách tài khoản người dùng. | High | Đã kiểm thử |
| PB-05 | User Management | Admin có thể thực hiện thao tác chỉnh sửa mật khẩu tài khoản theo chức năng được cung cấp. | High | Đã kiểm thử |
| PB-06 | Health Monitoring | Bệnh nhân có thể truy cập biểu mẫu nhập chỉ số sức khỏe. | High | Đã kiểm thử |
| PB-07 | Health Monitoring | Hệ thống tiếp nhận thông tin sức khỏe do bệnh nhân cung cấp. | High | Đã kiểm thử |
| PB-08 | Health Monitoring | Bác sĩ có thể theo dõi dữ liệu sức khỏe của bệnh nhân. | High | Đã kiểm thử |
| PB-09 | Health Monitoring | Bác sĩ có thể thực hiện các thao tác xử lý dữ liệu sức khỏe được hỗ trợ. | High | Đã kiểm thử |
| PB-10 | Authorization | Hệ thống cung cấp giao diện và chức năng tương ứng với vai trò người dùng. | High | Đã kiểm thử |
| PB-11 | Testing | Thực hiện kiểm thử các chức năng chính của hệ thống. | High | Đã thực hiện |
| PB-12 | Documentation | Xây dựng tài liệu phân tích, thiết kế và hướng dẫn sử dụng hệ thống. | Medium | Đang hoàn thiện |

**Quy ước ưu tiên:**

- High: Chức năng quan trọng, thuộc phạm vi cốt lõi của MVP.
- Medium: Chức năng hỗ trợ hoặc có mức độ ưu tiên thấp hơn chức năng cốt lõi.
- Low: Chức năng cải tiến, có thể xem xét trong các phiên bản tiếp theo.

**Quy ước trạng thái:**

- Đã kiểm thử: Chức năng đã có trong phạm vi kiểm thử được ghi nhận.
- Đã thực hiện: Công việc đã được tiến hành, có thể cần bổ sung bằng chứng hoặc hoàn thiện tài liệu.
- Đang hoàn thiện: Công việc vẫn đang được nhóm thực hiện.

## 1.2.3. Phân nhóm Product Backlog

**Nhóm 1 – Authentication**

Bao gồm các yêu cầu liên quan đến đăng nhập, kiểm tra thông tin tài khoản và luồng quên mật khẩu. Đây là nhóm chức năng giúp người dùng truy cập hệ thống.

**Nhóm 2 – User Management**

Bao gồm các chức năng quản lý tài khoản dành cho Admin, trong đó có xem danh sách tài khoản và thao tác chỉnh sửa mật khẩu.

**Nhóm 3 – Health Monitoring**

Đây là nhóm chức năng cốt lõi của CardioCare, tập trung vào việc tiếp nhận thông tin sức khỏe từ bệnh nhân và hỗ trợ bác sĩ theo dõi, xử lý dữ liệu.

**Nhóm 4 – Authorization**

Bao gồm các yêu cầu liên quan đến vai trò người dùng và quyền truy cập. Việc hiển thị giao diện theo vai trò cần được phân biệt với việc kiểm tra quyền thực tế tại Backend.

**Nhóm 5 – Testing và Documentation**

Bao gồm các hoạt động kiểm thử, ghi nhận kết quả và xây dựng tài liệu kỹ thuật phục vụ việc đánh giá sản phẩm.

## 1.2.4. Định hướng phát triển Product Backlog

Sau khi hoàn thiện các chức năng cốt lõi, nhóm đã xem xét bổ sung các yêu cầu sau trong những phiên bản tiếp theo:

- Hoàn thiện và tăng cường kiểm soát quyền truy cập tại Backend.
- Bổ sung các chức năng quản lý hồ sơ bệnh nhân nếu phù hợp với thiết kế hệ thống.
- Mở rộng chức năng quản lý lịch hẹn và lịch khám.
- Cải thiện khả năng theo dõi lịch sử dữ liệu sức khỏe.
- Bổ sung các kiểm thử tự động và đánh giá chất lượng phần mềm.

Các nội dung này là định hướng phát triển, chưa phải là những chức năng đã hoàn thành của phiên bản MVP hiện tại.

---

# 1.3. ACCEPTANCE CRITERIA – TIÊU CHÍ CHẤP NHẬN

## 1.3.1. Mục đích

Acceptance Criteria là tập hợp các điều kiện cụ thể mà một chức năng cần đáp ứng để được xem là đạt yêu cầu. Các tiêu chí này được sử dụng làm cơ sở xây dựng test case, thực hiện kiểm thử và đánh giá kết quả của từng chức năng.

Đối với CardioCare, các tiêu chí chấp nhận được xây dựng dựa trên những chức năng thuộc phạm vi MVP, tập trung vào đăng nhập, quản lý tài khoản và theo dõi thông tin sức khỏe.

## 1.3.2. Tiêu chí chấp nhận theo chức năng

### AC-01: Đăng nhập hệ thống

Liên kết Product Backlog: PB-01, PB-02.

Điều kiện chấp nhận:

- Người dùng có thể nhập thông tin tài khoản vào biểu mẫu đăng nhập.
- Hệ thống tiếp nhận và kiểm tra thông tin đăng nhập.
- Khi thông tin hợp lệ, người dùng có thể truy cập hệ thống.
- Khi thông tin không hợp lệ, hệ thống không cho phép đăng nhập thành công và hiển thị thông báo phù hợp.
- Giao diện sau đăng nhập phải phù hợp với vai trò người dùng.

### AC-02: Xử lý quên mật khẩu

Liên kết Product Backlog: PB-03.

Điều kiện chấp nhận:

- Người dùng có thể truy cập giao diện quên mật khẩu.
- Các trường thông tin được hiển thị rõ ràng.
- Hệ thống phản hồi phù hợp khi người dùng thực hiện thao tác.
- Chỉ nghiệm thu luồng khôi phục mật khẩu hoàn chỉnh khi đã xác minh được xử lý thực tế, không chỉ dựa trên sự tồn tại của giao diện.

### AC-03: Xem danh sách tài khoản

Liên kết Product Backlog: PB-04.

Điều kiện chấp nhận:

- Admin có thể truy cập khu vực quản lý tài khoản.
- Hệ thống hiển thị danh sách tài khoản theo dữ liệu hiện có.
- Thông tin tài khoản được trình bày rõ ràng.
- Người dùng không thuộc vai trò quản trị không được thực hiện thao tác quản trị trái quyền.

### AC-04: Chỉnh sửa mật khẩu tài khoản

Liên kết Product Backlog: PB-05.

Điều kiện chấp nhận:

- Admin có thể truy cập chức năng chỉnh sửa mật khẩu theo quyền được cấp.
- Hệ thống tiếp nhận thông tin cần thiết cho thao tác.
- Hệ thống kiểm tra dữ liệu đầu vào theo quy tắc được triển khai.
- Sau khi thao tác thành công, kết quả phải được phản ánh phù hợp.
- Nếu thao tác thất bại, hệ thống phải thông báo hoặc xử lý lỗi phù hợp.

### AC-05: Bệnh nhân nhập chỉ số sức khỏe

Liên kết Product Backlog: PB-06, PB-07.

Điều kiện chấp nhận:

- Bệnh nhân có thể truy cập biểu mẫu nhập thông tin sức khỏe.
- Các trường dữ liệu được hiển thị rõ ràng.
- Người dùng có thể nhập và gửi thông tin theo chức năng được cung cấp.
- Hệ thống kiểm tra các trường dữ liệu theo quy tắc đã triển khai.
- Khi dữ liệu được tiếp nhận thành công, hệ thống thông báo kết quả phù hợp.
- Khi dữ liệu không hợp lệ hoặc thao tác thất bại, hệ thống xử lý và thông báo phù hợp.

### AC-06: Bác sĩ theo dõi dữ liệu sức khỏe

Liên kết Product Backlog: PB-08.

Điều kiện chấp nhận:

- Bác sĩ có thể truy cập giao diện theo dõi thông tin sức khỏe.
- Hệ thống hiển thị dữ liệu bệnh nhân theo dữ liệu hiện có.
- Thông tin được trình bày rõ ràng, thuận tiện cho việc theo dõi.
- Hệ thống xử lý phù hợp khi chưa có dữ liệu để hiển thị.

### AC-07: Bác sĩ xử lý dữ liệu sức khỏe

Liên kết Product Backlog: PB-09.

Điều kiện chấp nhận:

- Bác sĩ có thể truy cập các thao tác xử lý dữ liệu được hệ thống hỗ trợ.
- Thông tin cần xử lý được hiển thị phù hợp.
- Hệ thống tiếp nhận thao tác và phản hồi kết quả.
- Dữ liệu sau khi xử lý phải được phản ánh theo cơ chế hoạt động thực tế của ứng dụng.
- Các thao tác không được hỗ trợ trong phiên bản hiện tại không thuộc phạm vi nghiệm thu.

### AC-08: Truy cập theo vai trò người dùng

Liên kết Product Backlog: PB-10.

Điều kiện chấp nhận:

- Hệ thống nhận biết các vai trò người dùng được hỗ trợ.
- Người dùng được hiển thị giao diện và chức năng tương ứng với vai trò.
- Các thao tác cần bảo vệ phải được kiểm tra quyền tại Backend.
- Người dùng không đủ quyền không được thực hiện thao tác trái quyền.
- Việc ẩn hoặc hiện chức năng trên giao diện không được xem là bằng chứng duy nhất cho khả năng phân quyền an toàn.

### AC-09: Kiểm thử và ghi nhận kết quả

Liên kết Product Backlog: PB-11.

Điều kiện chấp nhận:

- Các chức năng chính có test case tương ứng.
- Mỗi test case có mô tả đầu vào, bước thực hiện và kết quả mong đợi.
- Kết quả thực tế được ghi nhận sau khi thực hiện kiểm thử.
- Test case được đánh dấu Pass hoặc Fail dựa trên kết quả thực tế.
- Các lỗi phát hiện trong quá trình kiểm thử được ghi nhận để xem xét và khắc phục.

### AC-10: Tài liệu dự án

Liên kết Product Backlog: PB-12.

Điều kiện chấp nhận:

- Tài liệu mô tả đúng chức năng và kiến trúc của phiên bản CardioCare đang được bàn giao.
- Nội dung tài liệu nhất quán với mã nguồn và kết quả kiểm thử.
- Các sơ đồ, bảng biểu và mô tả kỹ thuật có thể đọc và đối chiếu.
- Những chức năng chưa triển khai không được mô tả như chức năng đã hoàn thành.

## 1.3.3. Nguyên tắc đánh giá kết quả nghiệm thu

Một chức năng được xem là đáp ứng tiêu chí chấp nhận khi:

1. Chức năng tồn tại trong phiên bản mã nguồn được đánh giá.
2. Các điều kiện chấp nhận tương ứng được đáp ứng.
3. Kết quả kiểm thử thực tế phù hợp với kết quả mong đợi.
4. Không còn lỗi nghiêm trọng làm ảnh hưởng đến hoạt động chính của chức năng.
5. Có bằng chứng kiểm thử hoặc kết quả thực hiện để đối chiếu khi cần thiết.

Trường hợp chức năng chỉ có giao diện nhưng chưa xác minh được xử lý phía Backend hoặc cơ chế lưu trữ, chức năng đó cần được đánh dấu là chưa nghiệm thu đầy đủ.

## 1.3.4. Mối liên hệ giữa Backlog và Acceptance Criteria

Mỗi mục trong Product Backlog được liên kết với một hoặc nhiều tiêu chí chấp nhận. Điều này giúp nhóm xác định rõ chức năng cần xây dựng và điều kiện để đánh giá chức năng đó.

| Product Backlog | Tiêu chí chấp nhận |
|---|---|
| PB-01, PB-02 | AC-01 |
| PB-03 | AC-02 |
| PB-04 | AC-03 |
| PB-05 | AC-04 |
| PB-06, PB-07 | AC-05 |
| PB-08 | AC-06 |
| PB-09 | AC-07 |
| PB-10 | AC-08 |
| PB-11 | AC-09 |
| PB-12 | AC-10 |

Bảng liên kết này là cơ sở để tiếp tục xây dựng Requirements Traceability Matrix (RTM) trong tài liệu tiếp theo.