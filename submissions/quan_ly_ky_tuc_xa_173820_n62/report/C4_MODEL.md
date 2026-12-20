# C4 MODEL — Hệ thống quản lý ký túc xá B5 HUST

Tài liệu mô tả mô hình kiến trúc C4 của hệ thống quản lý KTX B5 HUST. Các sơ đồ Mermaid có thể hiển thị trực tiếp trên GitHub.

## 1. Phạm vi và quy ước

- **System:** Hệ thống quản lý KTX B5 HUST.
- **Primary users:** Sinh viên nội trú và cán bộ quản lý tòa nhà B5.
- **C4 Level 1:** System Context — hệ thống, người dùng và hệ thống bên ngoài.
- **C4 Level 2:** Container — Web App SPA và Database cùng các tích hợp bên ngoài.
- **Logical interaction:** Luồng API Gateway, Backend Service, Database và Notification Service được thể hiện riêng theo sơ đồ tuần tự trong báo cáo.

> Lưu ý: Sơ đồ tuần tự có các thành phần API Gateway, Backend Service và Notification Service. Tuy nhiên, sơ đồ C4 mức C2 chỉ mô tả Web App SPA và Database. Vì vậy, không nên hiểu các thành phần trong sơ đồ tuần tự là các dịch vụ triển khai độc lập đã được xác nhận.

## 2. C4 Level 1 — System Context

### 2.1. Mô tả

| Thành phần | Mô tả |
|---|---|
| Sinh viên nội trú | Đăng nhập, xem/cập nhật thông tin cá nhân, tra cứu phòng, gửi báo hỏng, gửi phản ánh, xem hóa đơn và thông báo |
| Cán bộ quản lý KTX B5 | Quản lý tài khoản, sinh viên, phòng, CSVC, sửa chữa, hóa đơn, thống kê và bảng tin |
| Hệ thống quản lý KTX B5 | Web App HTML5/JavaScript và dữ liệu hệ thống |
| VietQR | Sinh ảnh mã QR theo số tiền và nội dung thanh toán |
| FormSubmit | Gửi email phục vụ khôi phục mật khẩu |
| Ngân hàng | Tiếp nhận khoản chuyển khoản; báo cáo thể hiện việc đối soát do ban quản lý thực hiện thủ công |

### 2.2. Sơ đồ Context

```mermaid
flowchart LR
    Student["Sinh viên nội trú<br/>Người dùng vai trò student"]
    Manager["Cán bộ quản lý KTX B5<br/>Người dùng vai trò manager"]

    System["HỆ THỐNG QUẢN LÝ KTX B5 HUST<br/>Web App HTML5 / JavaScript<br/>Tài khoản, phòng, sửa chữa, phản ánh,<br/>hóa đơn và thông báo"]

    VietQR["VietQR<br/>Sinh ảnh mã QR"]
    FormSubmit["FormSubmit<br/>Gửi email khôi phục mật khẩu"]
    Bank["Bank / Ngân hàng<br/>Nhận chuyển khoản"]

    Student -->|"Đăng nhập, tra cứu phòng,<br/>báo sửa chữa, phản ánh,<br/>xem và trả phí"| System
    Manager -->|"Quản lý tài khoản, phòng,<br/>xử lý yêu cầu, thu phí,<br/>xem thống kê và đăng tin"| System

    System -->|"Yêu cầu ảnh QR<br/>(số tiền, nội dung)"| VietQR
    System -->|"POST email khôi phục"| FormSubmit
    Student -->|"Chuyển khoản theo QR"| Bank
    Manager -.->|"Đối soát thủ công;<br/>chưa có API ngân hàng"| Bank
```

## 3. C4 Level 2 — Container

### 3.1. Container được xác định trong tài liệu

| Container / hệ thống | Công nghệ hoặc giao tiếp được nêu | Trách nhiệm |
|---|---|---|
| Web App (SPA) | HTML5, JavaScript | Giao diện, nghiệp vụ và phân quyền `student` / `manager` |
| Database | Không nêu công nghệ cụ thể | Lưu trữ dữ liệu; Web App đọc/ghi |
| VietQR | GET ảnh QR với số tiền và nội dung | Sinh ảnh mã QR thanh toán |
| FormSubmit | POST fetch phục vụ email khôi phục | Gửi email khôi phục mật khẩu |
| CDN thư viện | Tải script, CSS, font | Cung cấp tài nguyên giao diện |

### 3.2. Sơ đồ Container

```mermaid
flowchart TB
    Student["Sinh viên nội trú<br/>Trình duyệt / điện thoại"]
    Manager["Cán bộ quản lý KTX B5<br/>Trình duyệt máy tính"]

    subgraph KTX["Hệ thống quản lý KTX B5"]
        Web["Web App (SPA)<br/>HTML5, JavaScript<br/>Giao diện + nghiệp vụ<br/>RBAC: student / manager"]
        DB[("DATABASE<br/>Kho dữ liệu")]
        Web <-->|"Đọc / ghi"| DB
    end

    VietQR["VietQR<br/>Sinh ảnh QR"]
    FormSubmit["FormSubmit<br/>Gửi email khôi phục"]
    CDN["CDN thư viện<br/>Script, CSS, font"]

    Student -->|"Xem phòng, hóa đơn,<br/>gửi yêu cầu"| Web
    Manager -->|"Quản lý, thu phí,<br/>đăng thông báo"| Web

    Web -->|"GET ảnh QR<br/>(số tiền, nội dung)"| VietQR
    Web -->|"POST fetch<br/>(email khôi phục)"| FormSubmit
    Web -->|"Tải tài nguyên giao diện"| CDN
```

## 4. Logical Component View — Nhóm chức năng bên trong Web App

Báo cáo chia hệ thống thành sáu nhóm chức năng. Sơ đồ dưới đây thể hiện cách phân nhóm nghiệp vụ, không khẳng định mỗi nhóm là một microservice hoặc một tiến trình triển khai riêng.

```mermaid
flowchart TB
    Web["Web App — KTX B5 HUST"]

    Web --> Auth["1. Xác thực & Tài khoản"]
    Web --> Student["2. Quản lý sinh viên & Chỗ ở"]
    Web --> Room["3. Quản lý phòng & CSVC"]
    Web --> Repair["4. Sửa chữa & Phản ánh"]
    Web --> Billing["5. Hóa đơn & Thu phí"]
    Web --> Report["6. Báo cáo & Bảng tin"]

    Auth --> A1["Đăng nhập / đăng xuất"]
    Auth --> A2["Khôi phục mật khẩu"]

    Student --> S1["Quản lý hồ sơ"]
    Student --> S2["Nhập danh sách sinh viên"]
    Student --> S3["Đăng ký trả phòng"]

    Room --> R1["Tra cứu phòng"]
    Room --> R2["Cập nhật phòng và CSVC"]
    Room --> R3["Theo dõi tình trạng phòng"]

    Repair --> M1["Gửi báo hỏng kèm ảnh"]
    Repair --> M2["Tiếp nhận và cập nhật trạng thái"]
    Repair --> M3["Gửi phản ánh / khiếu nại"]

    Billing --> B1["Lập hóa đơn"]
    Billing --> B2["Tạo mã VietQR"]
    Billing --> B3["Xác nhận / đối soát khoản thu"]

    Report --> D1["Dashboard và thống kê"]
    Report --> D2["Xuất dữ liệu"]
    Report --> D3["Đăng thông báo"]
```

## 5. Logical Sequence — Luồng tương tác được thể hiện trong báo cáo

Sơ đồ tuần tự của báo cáo mô tả các thành phần: Sinh viên, API Gateway, Backend Service, Database, Notification Service và phía người dùng nhận thông báo.

```mermaid
sequenceDiagram
    actor Student as Sinh viên
    participant Gateway as API Gateway
    participant Backend as Backend Service
    participant DB as Database
    participant Notify as Notification Service

    Student->>Gateway: Gửi yêu cầu (đăng nhập / nghiệp vụ)
    Gateway->>Backend: Chuyển tiếp yêu cầu
    Backend->>DB: Kiểm tra hoặc truy vấn dữ liệu
    DB-->>Backend: Trả dữ liệu / kết quả
    Backend-->>Gateway: Kết quả xử lý
    Gateway-->>Student: Phản hồi giao diện

    opt Khi nghiệp vụ cần thông báo
        Backend->>Notify: Gửi yêu cầu thông báo
        Notify-->>Student: Thông báo trạng thái
    end
```

### 5.1. Diễn giải

- Sinh viên gửi yêu cầu từ giao diện Web App.
- Yêu cầu được mô tả đi qua API Gateway và Backend Service.
- Backend Service trao đổi dữ liệu với Database.
- Khi cần thông báo, luồng tuần tự thể hiện Notification Service gửi thông tin tới sinh viên.
- Báo cáo chưa cung cấp đặc tả API, giao thức nội bộ, công nghệ triển khai hoặc cấu hình cụ thể của các thành phần này.

## 6. Ranh giới hệ thống và tích hợp

| Tích hợp | Hướng giao tiếp được tài liệu mô tả | Ghi chú |
|---|---|---|
| VietQR | Web App gửi yêu cầu GET ảnh QR kèm số tiền và nội dung | Không đồng nghĩa với việc hệ thống tự xác nhận giao dịch ngân hàng |
| FormSubmit | Web App gửi POST/fetch để gửi email khôi phục | Dùng trong luồng khôi phục mật khẩu |
| CDN | Web App tải script, CSS và font | Dịch vụ ngoài |
| Ngân hàng | Sinh viên chuyển khoản; ban quản lý kiểm tra giao dịch | Báo cáo ghi rõ chưa kết nối API ngân hàng |

## 7. Triển khai thực tế trong thư mục `src/`

Ngoài bản demo SPA tĩnh triển khai trên Vercel được mô tả trong `report/report.docx` (lưu `localStorage`), mã nguồn cục bộ trong `src/` triển khai đầy đủ backend Node.js >= 18 không dùng thư viện ngoài:

- **HTTP Server:** `src/backend/server.js` (module chuẩn `node:http`, chỉ phục vụ tĩnh từ `src/frontend/`).
- **Business & Storage:** `src/backend/store.js` (`KTXStore`), lưu JSON nguyên tử (`data/db.json`) và dữ liệu synthetic `src/backend/seedData.js`.
- **Audit Trail:** `src/backend/audit.js` (`AuditLogger`), ghi JSONL (`data/audit.jsonl`) và xuất CSV UTF-8 BOM.
- **API:** Hỗ trợ đồng thời `/api/*` (cho `src/frontend/index.html`) và REST API `/api/v1/*` dùng chung `KTXStore` và xác thực Bearer session token.
- **Chưa triển khai ở mức production:** Cơ sở dữ liệu quan hệ PostgreSQL/MySQL, băm mật khẩu chậm có muối (`scrypt`/`bcrypt`), webhook ngân hàng tự động và dịch vụ thông báo thời gian thực.

## 8. Nguồn đối chiếu

- Báo cáo Word: Chương 3.10 — Sơ đồ tuần tự; Chương 3.11 — Sơ đồ luồng dữ liệu; Chương 3.12 — Sơ đồ C4.
- Slide PDF: các trang trình bày sơ đồ tuần tự, DFD mức 0/mức 1 và C4 mức C1/C2.
