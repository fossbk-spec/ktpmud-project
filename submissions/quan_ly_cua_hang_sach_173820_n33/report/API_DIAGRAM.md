# Sơ đồ API – PinkBook Manager

Tài liệu này minh họa cách Frontend, REST API, lớp xác thực/nghiệp vụ và cơ sở dữ liệu giao tiếp trong PinkBook Manager. Đặc tả chi tiết endpoint, tham số và phản hồi được trình bày trong [OPENAPI.yaml](OPENAPI.yaml).

## 1. Sơ đồ tổng quan API

```mermaid
flowchart TD
    U[Người dùng] --> FE[Frontend React + Vite]
    FE -->|HTTP REST / JSON| API[Express REST API]
    API --> MW[Middleware bảo mật]
    MW -->|Kiểm tra Origin và x-app-request| ROUTE{Định tuyến API}
    ROUTE -->|GET /api/health| HEALTH[Health check]
    ROUTE -->|POST /api/register| REG[Đăng ký nhân viên]
    ROUTE -->|POST /api/login| LOGIN[Đăng nhập]
    ROUTE -->|POST /api/logout| LOGOUT[Đăng xuất]
    ROUTE -->|GET /api/state| STATE[Lấy dữ liệu ứng dụng]
    ROUTE -->|GET /api/shifts| SHIFT[Lấy lịch làm]
    ROUTE -->|POST /api/action/:action| CMD[Xử lý lệnh nghiệp vụ]
    LOGIN --> AUTH[Kiểm tra tài khoản và tạo session]
    LOGOUT --> AUTH
    STATE --> AUTH
    SHIFT --> AUTH
    CMD --> AUTH
    AUTH --> DB[(PGlite / PostgreSQL)]
    REG --> DB
    CMD --> SERVICE[Lớp nghiệp vụ và phân quyền]
    STATE --> SERVICE
    SHIFT --> SERVICE
    SERVICE --> DB
    HEALTH --> RES[Phản hồi JSON]
    DB --> RES
    RES -->|HTTP response| FE
    FE --> UI[Hiển thị kết quả]
```

## 2. Luồng đăng nhập

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as Frontend
    participant API as Express API
    participant DB as Database

    User->>FE: Nhập số điện thoại và mật khẩu
    FE->>API: POST /api/login
    Note over FE,API: Header x-app-request: nhom31
    API->>DB: Tìm tài khoản theo số điện thoại
    DB-->>API: Thông tin tài khoản
    API->>API: Kiểm tra mật khẩu và trạng thái tài khoản
    alt Thông tin hợp lệ và tài khoản hoạt động
        API->>DB: Tạo session có thời hạn
        DB-->>API: Session được lưu
        API-->>FE: 200 + cookie session HttpOnly
        FE-->>User: Hiển thị giao diện theo quyền
    else Sai thông tin hoặc tài khoản chưa được duyệt/bị khóa
        API-->>FE: 401 hoặc 403 + thông báo lỗi
        FE-->>User: Hiển thị thông báo
    end
```

## 3. Luồng lấy dữ liệu và thao tác nghiệp vụ

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as Frontend
    participant API as Express API
    participant SVC as Service / phân quyền
    participant DB as Database

    User->>FE: Mở màn hình quản lý
    FE->>API: GET /api/state (cookie session nếu có)
    API->>SVC: state(user)
    SVC->>DB: Truy vấn dữ liệu theo vai trò/quyền
    DB-->>SVC: Dữ liệu được phép xem
    SVC-->>API: Trạng thái ứng dụng
    API-->>FE: JSON response
    FE-->>User: Hiển thị dữ liệu

    User->>FE: Thực hiện thao tác (ví dụ lưu sách)
    FE->>API: POST /api/action/product.save
    Note over FE,API: Cookie session + x-app-request
    API->>SVC: command(user, action, payload)
    SVC->>SVC: Kiểm tra đăng nhập, quyền và dữ liệu
    SVC->>DB: Ghi dữ liệu trong transaction
    DB-->>SVC: Kết quả thao tác
    SVC-->>API: Kết quả nghiệp vụ
    API-->>FE: JSON response
    FE-->>User: Cập nhật giao diện / thông báo
```

## 4. Các endpoint chính

| Phương thức | Endpoint | Chức năng |
|---|---|---|
| GET | `/api/health` | Kiểm tra tình trạng API |
| POST | `/api/register` | Đăng ký tài khoản nhân viên |
| POST | `/api/login` | Đăng nhập, tạo session |
| POST | `/api/logout` | Đăng xuất, hủy session |
| GET | `/api/state` | Lấy dữ liệu ứng dụng theo quyền |
| GET | `/api/shifts` | Lấy lịch làm theo tháng |
| POST | `/api/action/:action` | Thực hiện lệnh nghiệp vụ |

**Lưu ý:** `/api/action/:action` là endpoint điều phối nhiều thao tác nghiệp vụ. Ví dụ action gồm `product.save`, `stock.receive`, `pos.sale`, `customer.save`, `shift.clock` và `order.status`. Payload và quyền thực hiện phụ thuộc từng action.

## 5. Cơ chế xác thực và xử lý lỗi

- Các request thay đổi dữ liệu phải gửi header `x-app-request: nhom31`.
- Phiên đăng nhập được truyền bằng cookie `session` với thuộc tính HttpOnly.
- Backend kiểm tra phiên, trạng thái tài khoản và quyền trước khi thực hiện nghiệp vụ.
- Dữ liệu nghiệp vụ được xử lý trong transaction của cơ sở dữ liệu.
- Một số mã phản hồi: `200` thành công, `400` dữ liệu không hợp lệ, `401` chưa xác thực/sai thông tin đăng nhập, `403` không đủ quyền, `404` không tìm thấy endpoint/tài nguyên, `409` xung đột dữ liệu, `429` vượt giới hạn yêu cầu, `500` lỗi máy chủ.

Sơ đồ được đối chiếu với các route trong `src/server/app.js` và các hàm nghiệp vụ trong `src/server/service.js`. Đặc tả endpoint chi tiết xem tại [OPENAPI.yaml](OPENAPI.yaml).
