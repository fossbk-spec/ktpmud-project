# C4 MODEL — HỆ THỐNG TRAO ĐỔI TÀI LIỆU HỌC TẬP SINH VIÊN

Tài liệu mô tả mô hình kiến trúc C4 của Hệ thống trao đổi tài liệu học tập sinh viên. Nội dung được xây dựng dựa trên Chương 6 của báo cáo nhóm, kết hợp với các yêu cầu chức năng và mô hình dữ liệu đã được trình bày trong tài liệu dự án.

## 1. Phạm vi và quy ước

- **System:** Hệ thống trao đổi tài liệu học tập sinh viên.
- **Primary users:** Sinh viên có nhu cầu tìm kiếm, đăng tin và trao đổi tài liệu học tập; Quản trị viên (Admin).
- **C4 Level 1:** System Context — mô tả hệ thống, các nhóm người dùng và những dịch vụ bên ngoài có liên quan.
- **C4 Level 2:** Container — mô tả các ứng dụng giao diện, API Gateway, backend services, cơ sở dữ liệu, hàng đợi xử lý và các tích hợp bên ngoài theo thiết kế của nhóm.
- **Logical Component View:** Phân nhóm chức năng nghiệp vụ bên trong hệ thống, không mặc định mỗi nhóm chức năng là một dịch vụ triển khai độc lập.
- **Logical Interaction:** Mô tả luồng tương tác logic giữa người dùng, các thành phần xử lý, cơ sở dữ liệu và dịch vụ bên ngoài.

**Lưu ý:** Báo cáo đề xuất kiến trúc gồm Web SPA, Mobile App, API Gateway, các backend service, PostgreSQL, Redis và RabbitMQ. Các công nghệ được trình bày theo thiết kế trong báo cáo; trạng thái triển khai thực tế cần được đối chiếu với mã nguồn và môi trường vận hành.

## 2. C4 Level 1 — System Context

### 2.1. Mô tả

| Thành phần | Mô tả |
|---|---|
| Sinh viên | Đăng ký, đăng nhập, xác thực tài khoản; đăng tin nhượng hoặc trao đổi tài liệu; tìm kiếm, lọc tài liệu; gửi yêu cầu trao đổi; nhắn tin, hẹn gặp và đánh giá người trao đổi. |
| Quản trị viên (Admin) | Kiểm duyệt bài đăng; tiếp nhận và xử lý báo cáo vi phạm; quản lý người dùng và xử lý tài khoản vi phạm. |
| Hệ thống trao đổi tài liệu học tập sinh viên | Nền tảng hỗ trợ trao đổi tài liệu học tập bản cứng, quản lý bài đăng, yêu cầu trao đổi, giao dịch và đánh giá uy tín; tích hợp chức năng AI hỗ trợ xử lý thông tin tài liệu. |
| Email Service (SMTP/Resend) | Gửi mã OTP phục vụ xác thực email sinh viên theo thiết kế được mô tả trong báo cáo. |
| Gemini API (Google) | Dịch vụ AI bên ngoài được sử dụng để hỗ trợ phân tích ảnh tài liệu, trích xuất thông tin và gợi ý tài liệu phù hợp theo chức năng của hệ thống. |
| Cloudinary Storage | Lưu trữ hình ảnh bìa tài liệu và cung cấp tài nguyên hình ảnh liên quan. |

### 2.2. Sơ đồ Context

```mermaid
flowchart LR
    Student["Sinh viên"]
    Admin["Quản trị viên (Admin)"]
    System["Hệ thống trao đổi tài liệu học tập sinh viên"]
    Email["Email Service<br/>(SMTP/Resend)"]
    Gemini["Gemini API (Google)"]
    Cloudinary["Cloudinary Storage"]

    Student -->|"Đăng tin, tìm kiếm,<br/>gửi yêu cầu, nhắn tin,<br/>đánh giá"| System
    System -->|"Kết quả tìm kiếm,<br/>trạng thái giao dịch"| Student

    Admin -->|"Kiểm duyệt,<br/>quản lý và xử lý vi phạm"| System
    System -->|"Thông tin bài đăng,<br/>người dùng, báo cáo"| Admin

    System -->|"Yêu cầu gửi OTP"| Email
    Email -->|"Mã OTP qua email"| Student

    System -->|"Yêu cầu AI phân tích<br/>ảnh hoặc nội dung học phần"| Gemini
    Gemini -->|"Kết quả phân tích,<br/>thông tin tài liệu hoặc gợi ý"| System

    System -->|"Tải lên và truy xuất ảnh"| Cloudinary
    Cloudinary -->|"Tài nguyên ảnh hoặc<br/>thông tin lưu trữ"| System
```

### 2.3. Diễn giải

Sơ đồ Context xác định hệ thống là trung tâm xử lý nghiệp vụ trao đổi tài liệu học tập giữa các sinh viên.

- **Sinh viên:** Sử dụng hệ thống để đăng tin, tìm kiếm tài liệu, gửi yêu cầu trao đổi, nhắn tin, thống nhất địa điểm bàn giao và đánh giá người trao đổi sau giao dịch.
- **Quản trị viên:** Thực hiện các nghiệp vụ kiểm duyệt bài đăng, tiếp nhận báo cáo vi phạm và quản lý tài khoản.
- **Email Service:** Hỗ trợ gửi mã OTP phục vụ xác thực email.
- **Gemini API:** Hỗ trợ xử lý nội dung bằng AI, bao gồm phân tích ảnh tài liệu và gợi ý tài liệu theo chức năng được mô tả trong báo cáo.
- **Cloudinary Storage:** Hỗ trợ lưu trữ và truy xuất ảnh bìa tài liệu.

Hệ thống tập trung vào việc trao đổi tài liệu bản cứng và bàn giao trực tiếp giữa sinh viên. Báo cáo không xác định hệ thống là nền tảng logistics hoặc cổng thanh toán trung gian có chức năng giữ tiền và hoàn tiền.

## 3. C4 Level 2 — Container

### 3.1. Container được xác định trong tài liệu

| Container / hệ thống | Công nghệ được nêu trong báo cáo | Trách nhiệm |
|---|---|---|
| Web Single-Page App (SPA) | ReactJS | Cung cấp giao diện cho sinh viên sử dụng trên máy tính và giao diện quản trị viên. |
| Mobile App | Flutter | Cung cấp giao diện di động cho sinh viên, hỗ trợ chụp ảnh tài liệu và nhắn tin. |
| API Gateway | Express / Nginx | Định tuyến request, giới hạn tần suất truy cập và kiểm tra JWT theo thiết kế. |
| Auth Service | Node.js | Xử lý đăng ký, đăng nhập, xác thực OTP và thông tin tài khoản. Báo cáo đề cập việc mã hóa số điện thoại bằng AES-256. |
| Book & AI Service | Python / FastAPI | Quản lý bài đăng tài liệu, tích hợp Gemini API để hỗ trợ xử lý thông tin tài liệu và tính toán cự ly dựa trên Landmark. |
| Trade & Chat Service | Node.js / Socket.io | Quản lý yêu cầu và trạng thái giao dịch, nhắn tin thời gian thực và cập nhật điểm uy tín. |
| PostgreSQL | PostgreSQL | Lưu trữ dữ liệu quan hệ về người dùng, tài liệu, bài đăng, yêu cầu trao đổi, giao dịch, tin nhắn và đánh giá. |
| Redis Cache | Redis | Hỗ trợ cache danh mục, quản lý session và giới hạn tần suất truy cập theo thiết kế. |
| RabbitMQ Message Broker | RabbitMQ | Hỗ trợ xử lý hàng đợi bất đồng bộ cho thông báo đẩy và tác vụ AI OCR theo thiết kế. |
| Email Service | SMTP/Resend | Gửi email xác thực tài khoản. |
| Gemini API | Google Gemini API | Hỗ trợ phân tích ảnh và nội dung, trích xuất thông tin tài liệu và gợi ý tài liệu phù hợp. |
| Cloudinary Storage | Cloudinary | Lưu trữ và cung cấp hình ảnh bìa tài liệu. |

### 3.2. Sơ đồ Container

```mermaid
flowchart TB
    Student["Sinh viên"]
    Admin["Quản trị viên"]

    subgraph Clients["Tầng giao diện"]
        Web["Web SPA<br/>ReactJS"]
        Mobile["Mobile App<br/>Flutter"]
    end

    Gateway["API Gateway<br/>Express / Nginx"]

    subgraph Services["Tầng dịch vụ backend"]
        Auth["Auth Service<br/>Node.js"]
        BookAI["Book & AI Service<br/>Python / FastAPI"]
        TradeChat["Trade & Chat Service<br/>Node.js / Socket.io"]
    end

    subgraph Data["Tầng dữ liệu và xử lý bất đồng bộ"]
        DB[("PostgreSQL")]
        Redis[("Redis Cache")]
        MQ[["RabbitMQ Message Broker"]]
    end

    subgraph External["Hệ thống bên ngoài"]
        Email["Email Service<br/>SMTP/Resend"]
        Gemini["Gemini API<br/>(Google)"]
        Cloudinary["Cloudinary Storage"]
    end

    Student --> Web
    Student --> Mobile
    Admin --> Web

    Web -->|"API request"| Gateway
    Mobile -->|"API request"| Gateway

    Gateway --> Auth
    Gateway --> BookAI
    Gateway --> TradeChat

    Auth --> DB
    BookAI --> DB
    TradeChat --> DB

    Gateway -.-> Redis
    Auth --> Email
    BookAI --> Gemini
    BookAI --> Cloudinary

    Auth -.-> MQ
    BookAI -.-> MQ
    TradeChat -.-> MQ
```

**Ghi chú:** Sơ đồ thể hiện kiến trúc theo thiết kế của nhóm. Các đường kết nối đến Redis và RabbitMQ biểu diễn phương án tích hợp được đề xuất, không phải xác nhận rằng tất cả dịch vụ đã được cấu hình hoặc triển khai thực tế.

### 3.3. Diễn giải

Kiến trúc Container được chia thành các nhóm chính:

1. **Tầng giao diện:** Web SPA và Mobile App cung cấp các phương thức truy cập hệ thống cho sinh viên; Web SPA đồng thời phục vụ quản trị viên.
2. **Tầng trung gian:** API Gateway tiếp nhận và định tuyến yêu cầu đến các dịch vụ backend. Theo thiết kế, thành phần này còn hỗ trợ giới hạn tần suất truy cập và kiểm tra JWT.
3. **Tầng dịch vụ nghiệp vụ:** Auth Service xử lý xác thực tài khoản; Book & AI Service quản lý bài đăng và tích hợp Gemini API; Trade & Chat Service xử lý yêu cầu trao đổi, giao dịch và nhắn tin.
4. **Tầng dữ liệu và xử lý bất đồng bộ:** PostgreSQL lưu trữ dữ liệu nghiệp vụ; Redis hỗ trợ cache và session; RabbitMQ hỗ trợ xử lý tác vụ bất đồng bộ theo thiết kế.
5. **Tầng tích hợp bên ngoài:** Email Service phục vụ xác thực email; Gemini API hỗ trợ các chức năng AI; Cloudinary Storage lưu trữ hình ảnh tài liệu.

Gemini API là dịch vụ AI bên ngoài được gọi từ thành phần nghiệp vụ phù hợp, không phải một microservice do nhóm tự xây dựng.

## 4. Logical Component View — Nhóm chức năng bên trong hệ thống

Báo cáo mô tả các nghiệp vụ của hệ thống theo sáu phân hệ chức năng. Việc phân nhóm nhằm thể hiện trách nhiệm logic, không khẳng định mỗi phân hệ là một dịch vụ triển khai độc lập.

### 4.1. Các nhóm chức năng

| Nhóm chức năng | Trách nhiệm chính |
|---|---|
| Xác thực và quản lý tài khoản | Đăng ký, đăng nhập, xác thực email, cập nhật thông tin cá nhân và quản lý trạng thái tài khoản. |
| Quản lý bài đăng tài liệu | Đăng, sửa, xóa hoặc ẩn bài đăng; nhập thông tin tài liệu; tải ảnh và quản lý trạng thái bài đăng. |
| Tìm kiếm và lọc tài liệu | Tìm kiếm theo từ khóa, môn học, tác giả, mức giá, khoảng cách và các tiêu chí được mô tả trong yêu cầu. |
| Liên hệ, nhắn tin và giao dịch | Gửi, chấp nhận hoặc từ chối yêu cầu trao đổi; nhắn tin; thống nhất thời gian và địa điểm bàn giao; cập nhật trạng thái giao dịch. |
| Đánh giá uy tín và quản trị | Đánh giá sau giao dịch; kiểm duyệt bài đăng; xử lý báo cáo vi phạm; quản lý tài khoản. |
| Hỗ trợ thông minh bằng AI | Sử dụng Gemini API để hỗ trợ trích xuất thông tin từ ảnh tài liệu và phân tích nội dung học phần nhằm gợi ý tài liệu phù hợp. |

### 4.2. Sơ đồ phân nhóm chức năng

```mermaid
flowchart TB
    System["Hệ thống trao đổi tài liệu học tập sinh viên"]

    System --> Account["1. Xác thực và<br/>quản lý tài khoản"]
    System --> Posts["2. Quản lý bài đăng<br/>tài liệu"]
    System --> Search["3. Tìm kiếm và lọc<br/>tài liệu"]
    System --> Trade["4. Liên hệ, nhắn tin<br/>và giao dịch"]
    System --> Trust["5. Đánh giá uy tín<br/>và quản trị"]
    System --> AI["6. Hỗ trợ thông minh<br/>bằng Gemini API"]

    Account --> A1["Đăng ký / Đăng nhập"]
    Account --> A2["Xác thực email"]
    Account --> A3["Quản lý tài khoản"]

    Posts --> P1["Đăng / Sửa / Xóa tin"]
    Posts --> P2["Tải ảnh tài liệu"]
    Posts --> P3["Quản lý trạng thái tin"]

    Search --> S1["Tìm kiếm / Lọc"]
    Search --> S2["Xem chi tiết tài liệu"]
    Search --> S3["Gợi ý tài liệu"]

    Trade --> T1["Gửi / Xử lý yêu cầu"]
    Trade --> T2["Nhắn tin"]
    Trade --> T3["Hẹn gặp / Bàn giao"]

    Trust --> R1["Đánh giá sau giao dịch"]
    Trust --> R2["Kiểm duyệt bài đăng"]
    Trust --> R3["Xử lý báo cáo vi phạm"]

    AI --> I1["Phân tích ảnh tài liệu"]
    AI --> I2["Trích xuất thông tin"]
    AI --> I3["Phân tích đề cương,<br/>gợi ý tài liệu"]
```

## 5. Logical Interaction — Luồng tương tác được mô tả theo kiến trúc

### 5.1. Luồng đăng bài tài liệu có hỗ trợ Gemini API

Sơ đồ dưới đây minh họa luồng logic dựa trên chức năng và kiến trúc được mô tả trong báo cáo. Các bước cần được đối chiếu với luồng triển khai thực tế trước khi sử dụng làm bằng chứng kỹ thuật.

```mermaid
sequenceDiagram
    actor SV as Sinh viên
    participant UI as Web/Mobile App
    participant GW as API Gateway
    participant BA as Book & AI Service
    participant CL as Cloudinary Storage
    participant GM as Gemini API
    participant DB as PostgreSQL

    SV->>UI: Chọn ảnh và nhập thông tin tài liệu
    UI->>GW: Gửi yêu cầu đăng bài
    GW->>BA: Chuyển yêu cầu đến dịch vụ bài đăng

    BA->>CL: Tải ảnh tài liệu
    CL-->>BA: Trả thông tin tài nguyên ảnh

    BA->>GM: Gửi yêu cầu phân tích ảnh
    GM-->>BA: Trả thông tin được trích xuất

    BA-->>UI: Hiển thị thông tin nhận diện
    SV->>UI: Kiểm tra và chỉnh sửa thông tin
    UI->>GW: Gửi thông tin bài đăng đã xác nhận
    GW->>BA: Chuyển dữ liệu bài đăng
    BA->>DB: Lưu thông tin bài đăng
    DB-->>BA: Trả kết quả lưu
    BA-->>GW: Trả kết quả xử lý
    GW-->>UI: Thông báo kết quả
    UI-->>SV: Hiển thị trạng thái đăng bài
```

### 5.2. Diễn giải

- Sinh viên sử dụng giao diện Web hoặc Mobile để tải ảnh và nhập thông tin tài liệu.
- Yêu cầu được định tuyến qua API Gateway đến Book & AI Service theo kiến trúc đề xuất.
- Book & AI Service sử dụng Cloudinary Storage để lưu trữ ảnh và Gemini API để hỗ trợ phân tích ảnh, trích xuất thông tin tài liệu.
- Sinh viên kiểm tra và chỉnh sửa thông tin nhận diện trước khi xác nhận đăng bài.
- Thông tin bài đăng được lưu vào PostgreSQL.
- Kết quả xử lý được trả về giao diện để thông báo cho sinh viên.

Sơ đồ trên là luồng logic minh họa. Cần kiểm tra mã nguồn để xác định ảnh được gửi trực tiếp đến Gemini API hay thông qua đường dẫn Cloudinary, cũng như xác định thứ tự xử lý thực tế.

### 5.3. Luồng xác thực tài khoản

1. Sinh viên gửi yêu cầu đăng ký hoặc đăng nhập từ giao diện.
2. API Gateway định tuyến yêu cầu đến Auth Service.
3. Auth Service xử lý thông tin tài khoản và quy trình xác thực.
4. Trong quy trình xác thực email, hệ thống sử dụng Email Service để gửi mã OTP.
5. Kết quả xác thực được phản hồi về giao diện người dùng.

Báo cáo đề cập JWT tại API Gateway và mã hóa số điện thoại bằng AES-256 trong Auth Service. Cơ chế lưu trữ token, thời hạn token, thuật toán băm mật khẩu và cấu hình bảo mật thực tế cần được đối chiếu với mã nguồn hoặc tài liệu triển khai.

### 5.4. Luồng yêu cầu trao đổi và nhắn tin

1. Sinh viên chọn tài liệu và gửi yêu cầu trao đổi.
2. Yêu cầu được chuyển đến dịch vụ nghiệp vụ thông qua API Gateway.
3. Trade & Chat Service xử lý trạng thái yêu cầu, việc chấp nhận hoặc từ chối và thông tin giao dịch.
4. Dữ liệu liên quan được lưu trong cơ sở dữ liệu.
5. Khi yêu cầu được xử lý, hai bên có thể nhắn tin để thống nhất thời gian và địa điểm bàn giao.
6. Sau khi giao dịch hoàn thành, người dùng có thể đánh giá và nhận xét về người trao đổi.

Báo cáo đề xuất Node.js và Socket.io cho Trade & Chat Service để hỗ trợ nhắn tin thời gian thực. Cần xác minh cơ chế giao tiếp này đã được triển khai hay mới dừng ở mức thiết kế.

## 6. Ranh giới hệ thống và tích hợp

| Tích hợp | Hướng giao tiếp được mô tả | Ghi chú |
|---|---|---|
| Email Service (SMTP/Resend) | Hệ thống gửi yêu cầu để dịch vụ email gửi mã OTP | Phục vụ xác thực email sinh viên. |
| Gemini API (Google) | Hệ thống gửi yêu cầu phân tích ảnh hoặc nội dung; Gemini API trả về kết quả xử lý | Hỗ trợ trích xuất thông tin tài liệu và gợi ý tài liệu phù hợp theo chức năng của hệ thống. |
| Cloudinary Storage | Hệ thống tải lên và truy xuất tài nguyên ảnh | Lưu trữ ảnh bìa tài liệu và các tài nguyên hình ảnh liên quan. |
| Redis Cache | Các thành phần liên quan đọc/ghi dữ liệu cache hoặc sử dụng chức năng hỗ trợ session, rate limiting | Báo cáo chưa cung cấp cấu hình kết nối và chính sách cache chi tiết. |
| RabbitMQ Message Broker | Các dịch vụ gửi và nhận tác vụ qua hàng đợi | Được đề xuất cho thông báo đẩy và tác vụ AI OCR bất đồng bộ. |
| Ngân hàng / đơn vị vận chuyển | Không được mô tả là các tích hợp nghiệp vụ của hệ thống | Hệ thống tập trung vào việc sinh viên tự thỏa thuận và bàn giao tài liệu trực tiếp; không mô tả cổng thanh toán trung gian hoặc dịch vụ logistics được tích hợp. |

## 7. Những thông tin kiến trúc cần xác minh

Dựa trên nội dung báo cáo, cần phân biệt giữa kiến trúc được đề xuất và những cấu hình đã được kiểm chứng trong sản phẩm.

- **Trạng thái triển khai:** Chưa thể khẳng định tất cả container và tích hợp đã hoạt động trong môi trường thực tế chỉ dựa trên sơ đồ kiến trúc.
- **Cơ sở dữ liệu:** Báo cáo đề xuất PostgreSQL và mô tả các thực thể như USER, BOOK, BOOKS_POSTS, EXCHANGE_REQUESTS, TRANSACTIONS, MESSAGES, MEETINGS và REVIEWS. Cần đối chiếu với schema hoặc migration thực tế.
- **Bảo mật:** Báo cáo đề cập JWT, AES-256 và OTP, nhưng chưa mô tả đầy đủ quy trình quản lý khóa, lưu mật khẩu, thời hạn token, phân quyền và bảo vệ dữ liệu trong truyền tải.
- **Giao tiếp giữa các thành phần:** Chưa có đặc tả đầy đủ về endpoint, request/response, mã lỗi và giao thức nội bộ.
- **Xử lý bất đồng bộ:** Cần xác minh RabbitMQ đã được tích hợp hay mới là phương án kiến trúc đề xuất.
- **Thông báo thời gian thực:** Báo cáo nêu Socket.io và hàng đợi thông báo; cần kiểm tra cơ chế nào thực sự được sử dụng.
- **Gemini API:** Cần xác định mô hình Gemini cụ thể, cách gửi ảnh hoặc nội dung, cấu trúc kết quả trả về, xử lý lỗi và giới hạn sử dụng. Báo cáo chưa nêu rõ tên model hoặc cấu hình API.
- **Cloudinary Storage:** Cần kiểm tra cách tải ảnh, quản lý URL, quyền truy cập và cơ chế xóa tài nguyên khi bài đăng bị xóa.
- **Vận hành:** Cần đối chiếu cấu hình triển khai, sao lưu, giám sát và khôi phục dữ liệu với mã nguồn hoặc tài liệu thực tế.

Không nên tự bổ sung endpoint, cấu hình máy chủ, lịch sao lưu hay thông số kỹ thuật chưa được xác nhận vào tài liệu kiến trúc như thể chúng đã tồn tại trong sản phẩm.

## 8. Nguồn đối chiếu

- **Báo cáo Word/PDF:** Chương 2 — Phạm vi và yêu cầu hệ thống.
- **Chương 4:** Mô hình hóa chức năng và phân luồng dữ liệu.
- **Chương 5:** Ma trận truy vết yêu cầu.
- **Chương 6.1:** Mô hình hóa kiến trúc theo C4 Model (C1 và C2).
- **Chương 6.2:** Thiết kế cơ sở dữ liệu và mô hình ERD.

Tài liệu này trình bày lại kiến trúc hệ thống theo cấu trúc C4 nhằm làm rõ ranh giới hệ thống, các nhóm người dùng, container, chức năng nghiệp vụ và các tích hợp bên ngoài. Những luồng được diễn giải thêm ở mức logic cần được đối chiếu với mã nguồn hoặc môi trường triển khai trước khi xem là bằng chứng kỹ thuật.
