# 02. SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM – CARDIOCARE

## 1. GIỚI THIỆU

### 1.1. Mục đích tài liệu

Tài liệu này mô tả các yêu cầu chức năng và phi chức năng của hệ thống quản lý bệnh nhân suy tim CardioCare. Tài liệu xác định phạm vi hoạt động, đối tượng sử dụng, các chức năng chính và những yêu cầu mà hệ thống cần đáp ứng.

SRS là cơ sở để nhóm phát triển thống nhất phạm vi sản phẩm, tổ chức thiết kế, triển khai và kiểm thử hệ thống. Các yêu cầu được trình bày theo hướng mô tả hành vi mong muốn của hệ thống, làm căn cứ đánh giá mức độ đáp ứng của sản phẩm.

### 1.2. Phạm vi hệ thống

CardioCare là hệ thống web hỗ trợ quản lý thông tin và theo dõi dữ liệu sức khỏe của bệnh nhân suy tim. Hệ thống hướng đến việc hỗ trợ ba nhóm người dùng chính: quản trị viên, bác sĩ và bệnh nhân.

Các chức năng trọng tâm bao gồm:

- Xác thực người dùng và quản lý phiên đăng nhập.
- Quản lý tài khoản người dùng dành cho quản trị viên.
- Tiếp nhận thông tin sức khỏe do bệnh nhân cung cấp.
- Hỗ trợ bác sĩ theo dõi và xử lý dữ liệu sức khỏe của bệnh nhân.
- Hiển thị chức năng và giao diện phù hợp với vai trò người dùng.

Hệ thống được xây dựng dưới dạng ứng dụng web, sử dụng dữ liệu mô phỏng phục vụ quá trình phát triển và kiểm thử.

### 1.3. Thuật ngữ và viết tắt

| Thuật ngữ | Ý nghĩa |
|---|---|
| SRS | Software Requirements Specification – Đặc tả yêu cầu phần mềm |
| Admin | Quản trị viên hệ thống |
| Doctor | Bác sĩ |
| Patient | Bệnh nhân |
| JWT | JSON Web Token – Cơ chế tạo và xác thực token |
| UI | User Interface – Giao diện người dùng |
| FR | Functional Requirement – Yêu cầu chức năng |
| NFR | Non-functional Requirement – Yêu cầu phi chức năng |

## 2. MÔ TẢ TỔNG QUAN

### 2.1. Bối cảnh hệ thống

CardioCare được định hướng là một ứng dụng web hỗ trợ quản lý dữ liệu sức khỏe của bệnh nhân suy tim. Hệ thống cung cấp môi trường để bệnh nhân nhập thông tin sức khỏe, bác sĩ theo dõi và xử lý dữ liệu, đồng thời quản trị viên quản lý tài khoản người dùng.

Hệ thống hoạt động theo mô hình phân quyền giao diện dựa trên vai trò tài khoản. Mỗi nhóm người dùng được cung cấp các chức năng tương ứng với nhiệm vụ của mình.

### 2.2. Đối tượng sử dụng

**a. Quản trị viên (Admin)**

- Đăng nhập vào hệ thống bằng tài khoản được cấp.
- Theo dõi danh sách tài khoản người dùng.
- Thực hiện các thao tác quản lý tài khoản được hệ thống hỗ trợ.
- Thay đổi mật khẩu tài khoản khi cần thiết.

**b. Bác sĩ (Doctor)**

- Đăng nhập vào hệ thống.
- Truy cập khu vực chức năng dành cho bác sĩ.
- Theo dõi dữ liệu sức khỏe do bệnh nhân cung cấp.
- Xem xét và xử lý thông tin sức khỏe phục vụ công tác theo dõi bệnh nhân.

**c. Bệnh nhân (Patient)**

- Đăng nhập vào hệ thống.
- Truy cập khu vực chức năng dành cho bệnh nhân.
- Nhập và gửi thông tin sức khỏe cá nhân.
- Theo dõi các thông tin được hệ thống cung cấp cho tài khoản của mình.

### 2.3. Môi trường hoạt động

- **Nền tảng:** Ứng dụng web.
- **Frontend:** React, Tailwind CSS và Lucide Icons.
- **Backend:** Python FastAPI.
- **Cơ sở dữ liệu:** PostgreSQL.
- **ORM:** SQLAlchemy.
- **Xác thực:** JWT và bcrypt.
- **Trình duyệt:** Các trình duyệt web hiện đại, ưu tiên Microsoft Edge và Google Chrome.

### 2.4. Giả định và ràng buộc

- Người dùng cần có tài khoản hợp lệ để truy cập các chức năng yêu cầu đăng nhập.
- Các thao tác quản lý và theo dõi dữ liệu phụ thuộc vào vai trò tài khoản.
- Người dùng cần có kết nối mạng và trình duyệt web để sử dụng hệ thống.
- Dữ liệu sử dụng trong quá trình phát triển và kiểm thử là dữ liệu mô phỏng, không đại diện cho hồ sơ bệnh án thực tế.
- Hệ thống hỗ trợ quản lý và theo dõi thông tin, không thay thế hoạt động chẩn đoán hoặc quyết định điều trị của bác sĩ.

## 3. YÊU CẦU CHỨC NĂNG (FUNCTIONAL REQUIREMENTS)

### 3.1. Nhóm chức năng xác thực và quản lý phiên đăng nhập

**FR-01 – Đăng nhập hệ thống**

Hệ thống phải cho phép người dùng đăng nhập bằng thông tin tài khoản đã được cấp. Người dùng cần cung cấp tên đăng nhập và mật khẩu để truy cập vào hệ thống.

**FR-02 – Kiểm tra thông tin đăng nhập**

Hệ thống phải kiểm tra tính hợp lệ của thông tin đăng nhập. Quá trình xác thực cần đối chiếu thông tin tài khoản, trạng thái hoạt động và mật khẩu. Nếu thông tin không hợp lệ, hệ thống phải từ chối đăng nhập và thông báo lỗi phù hợp.

**FR-03 – Quản lý phiên đăng nhập**

Sau khi đăng nhập thành công, hệ thống phải tạo và duy trì thông tin phiên đăng nhập để người dùng có thể tiếp tục sử dụng các chức năng được cấp quyền. Thông tin xác thực cần được quản lý thông qua cơ chế token.

**FR-04 – Truy cập chức năng theo vai trò**

Hệ thống phải xác định vai trò của người dùng sau khi đăng nhập và hiển thị khu vực chức năng tương ứng với vai trò đó. Các nhóm chức năng dành cho Admin, Doctor và Patient cần được phân biệt rõ ràng.

### 3.2. Nhóm chức năng quản lý tài khoản

**FR-05 – Xem danh sách tài khoản**

Hệ thống phải cung cấp cho Admin chức năng xem danh sách tài khoản người dùng. Thông tin tài khoản cần được hiển thị theo cấu trúc rõ ràng để hỗ trợ việc quản lý.

**FR-06 – Thay đổi mật khẩu tài khoản**

Hệ thống phải cho phép Admin thực hiện thao tác thay đổi mật khẩu của tài khoản người dùng thông qua giao diện quản lý tài khoản. Hệ thống cần kiểm tra dữ liệu đầu vào trước khi thực hiện thao tác.

### 3.3. Nhóm chức năng nhập và quản lý dữ liệu sức khỏe

**FR-07 – Nhập thông tin sức khỏe của bệnh nhân**

Hệ thống phải cung cấp cho Patient giao diện nhập thông tin sức khỏe cá nhân. Người dùng có thể điền các chỉ số sức khỏe theo những trường dữ liệu mà hệ thống hỗ trợ.

**FR-08 – Kiểm tra dữ liệu sức khỏe đầu vào**

Hệ thống phải kiểm tra dữ liệu do bệnh nhân

# 02. REQUIREMENTS TRACEABILITY MATRIX (RTM)
# MA TRẬN TRUY VẾT YÊU CẦU – CARDIOCARE

## 1. MỤC ĐÍCH

Ma trận truy vết yêu cầu (Requirements Traceability Matrix – RTM) được sử dụng để liên kết các yêu cầu được xác định trong tài liệu SRS với chức năng tương ứng trong hệ thống và các trường hợp kiểm thử.

RTM giúp theo dõi mức độ hiện thực hóa yêu cầu, xác định những chức năng đã được kiểm thử và phát hiện các yêu cầu chưa có đủ bằng chứng đánh giá.

Trong phạm vi dự án CardioCare, ma trận được xây dựng dựa trên các yêu cầu đặc tả và đối chiếu với sản phẩm hiện có cùng Test Report v1.

## 2. QUY ƯỚC TRẠNG THÁI

| Trạng thái | Ý nghĩa |
|---|---|
| Đã triển khai | Có chức năng tương ứng trong sản phẩm |
| Đã kiểm thử | Có trường hợp kiểm thử và kết quả được ghi nhận |
| Cần đối chiếu | Cần kiểm tra thêm mã nguồn hoặc kết quả kiểm thử |
| Chưa triển khai | Chưa có chức năng tương ứng trong sản phẩm |
| Chưa kiểm thử | Chưa có bằng chứng kiểm thử phù hợp |

Lưu ý: Trạng thái triển khai và trạng thái kiểm thử là hai tiêu chí độc lập. Một chức năng có thể đã được triển khai nhưng chưa có đủ bằng chứng kiểm thử.

## 3. MA TRẬN TRUY VẾT YÊU CẦU CHỨC NĂNG

| Mã yêu cầu | Nội dung yêu cầu | Chức năng/module liên quan | Bằng chứng kiểm thử | Trạng thái |
|---|---|---|---|---|
| FR-01 | Đăng nhập hệ thống | Authentication / Login | Kiểm thử đăng nhập | Đã kiểm thử |
| FR-02 | Kiểm tra thông tin đăng nhập | Backend Authentication | Kiểm thử đăng nhập thành công và thất bại | Đã kiểm thử |
| FR-03 | Quản lý phiên đăng nhập | Authentication / Session | Cần đối chiếu riêng với hành vi duy trì phiên | Cần đối chiếu |
| FR-04 | Truy cập chức năng theo vai trò | Role-based UI | Kiểm thử giao diện theo vai trò | Đã kiểm thử |
| FR-05 | Xem danh sách tài khoản | Admin / Account Management | Kiểm thử quản lý tài khoản Admin | Đã kiểm thử |
| FR-06 | Thay đổi mật khẩu tài khoản | Admin / Password Management | Kiểm thử thay đổi mật khẩu | Đã kiểm thử |
| FR-07 | Nhập thông tin sức khỏe bệnh nhân | Patient / Health Data Input | Kiểm thử nhập dữ liệu sức khỏe | Đã kiểm thử |
| FR-08 | Kiểm tra dữ liệu sức khỏe đầu vào | Patient / Input Validation | Kiểm thử dữ liệu đầu vào | Cần đối chiếu chi tiết |
| FR-09 | Tiếp nhận thông tin sức khỏe | Health Data Management | Kiểm thử chức năng nhập và tiếp nhận dữ liệu | Đã kiểm thử |
| FR-10 | Theo dõi dữ liệu sức khỏe bệnh nhân | Doctor / Health Data Monitoring | Kiểm thử theo dõi dữ liệu | Đã kiểm thử |
| FR-11 | Xử lý thông tin sức khỏe | Doctor / Data Processing | Kiểm thử xử lý dữ liệu | Đã kiểm thử |

## 4. MA TRẬN TRUY VẾT YÊU CẦU PHI CHỨC NĂNG

| Mã yêu cầu | Nội dung yêu cầu | Thành phần liên quan | Cách đánh giá | Trạng thái |
|---|---|---|---|---|
| NFR-01 | Tính dễ sử dụng | Frontend / UI | Kiểm tra giao diện và thao tác người dùng | Đã đánh giá cơ bản |
| NFR-02 | Tính nhất quán giao diện | Frontend / UI Components | Kiểm tra cách trình bày các màn hình | Đã đánh giá cơ bản |
| NFR-03 | Khả năng tương thích trình duyệt | Frontend | Kiểm tra trên trình duyệt hỗ trợ | Đã kiểm tra cơ bản |
| NFR-04 | Kiểm tra tính hợp lệ dữ liệu | Frontend / Backend Validation | Kiểm tra dữ liệu đầu vào | Cần đối chiếu chi tiết |
| NFR-05 | Tính nhất quán dữ liệu | Backend / Storage | Đối chiếu dữ liệu trước và sau thao tác | Cần đối chiếu |
| NFR-06 | Bảo vệ mật khẩu | Backend / Password Hashing | Kiểm tra cơ chế băm mật khẩu | Đã triển khai |
| NFR-07 | Xác thực người dùng | Backend / JWT | Kiểm tra cơ chế tạo và xác minh token | Cần cải thiện |
| NFR-08 | Phân biệt vai trò người dùng | Frontend / Role Management | Kiểm tra giao diện theo vai trò và quyền truy cập | Đã triển khai một phần |
| NFR-09 | Khả năng bảo trì | Source Code Structure | Đánh giá cấu trúc mã nguồn | Đã đánh giá cơ bản |
| NFR-10 | Khả năng mở rộng | System Architecture | Đánh giá kiến trúc và cách tổ chức thành phần | Đã đánh giá cơ bản |

## 5. TỔNG HỢP KẾT QUẢ TRUY VẾT

Qua quá trình đối chiếu yêu cầu với sản phẩm và tài liệu kiểm thử, có thể nhận thấy các chức năng trọng tâm của CardioCare tập trung vào xác thực người dùng, quản lý tài khoản, nhập dữ liệu sức khỏe và hỗ trợ bác sĩ theo dõi, xử lý dữ liệu.

Các chức năng chính đã có trường hợp kiểm thử tương ứng trong Test Report v1. Tuy nhiên, một số yêu cầu phi chức năng liên quan đến bảo mật, xác thực và phân quyền vẫn cần được đánh giá sâu hơn.

Đặc biệt, việc phân biệt giao diện theo vai trò chưa đủ để kết luận toàn bộ API backend đã được bảo vệ bằng cơ chế phân quyền tương ứng. Tương tự, việc sử dụng JWT trong quá trình đăng nhập không đồng nghĩa với việc mọi API đều xác minh token trước khi xử lý yêu cầu.

Do đó, kết quả truy vết cần được xem xét trên cả hai phương diện: mức độ triển khai chức năng và mức độ đáp ứng yêu cầu thông qua kiểm thử.

## 6. KẾT LUẬN

RTM đã cung cấp mối liên hệ giữa các yêu cầu trong SRS, chức năng của sản phẩm và hoạt động kiểm thử. Ma trận giúp nhóm theo dõi phạm vi đã hiện thực hóa, xác định những yêu cầu cần kiểm tra bổ sung và làm cơ sở cho việc hoàn thiện hệ thống.

RTM cần được cập nhật khi yêu cầu thay đổi,sau khi chức năng được bổ sung hoặc kết quả kiểm thử được điều chỉnh.