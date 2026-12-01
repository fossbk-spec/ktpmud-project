# Kiến trúc HFCARE

## C1. Ngữ cảnh hệ thống

```mermaid
flowchart LR
    N["Nhân viên y tế"] -->|"Tiếp nhận, ghi sinh hiệu, gửi lượt"| H["HFCARE"]
    D["Bác sĩ"] -->|"Nhận lượt, ghi dữ liệu, xem lại và xác nhận"| H
    A["Quản trị viên"] -->|"Quản lý tài khoản, quyền, biểu mẫu và nhật ký"| H
```

## C2. Container

```mermaid
flowchart LR
    U["Nhân viên y tế, bác sĩ, quản trị viên"] --> W["Web SPA<br/>HTML, CSS, JavaScript"]
    W -->|"HTTP / JSON"| A["API FastAPI<br/>Xác thực, lượt khám, biểu mẫu và quản trị"]
    A -->|"SQL"| P[("PostgreSQL")]
    A --> R["Quy tắc hỗ trợ mô phỏng<br/>Chạy trong backend"]
```

Thiết lập cục bộ dùng một API và một CSDL. Bốn module hỗ trợ chạy trong backend với dữ liệu mô phỏng. [OpenAPI](../../../../src/api/openapi.yaml)

## ERD. Hồ sơ, lượt khám và biểu mẫu

```mermaid
erDiagram
    patient ||--o{ visit : "có"
    app_user ||--o{ visit : "tạo"
    form_template ||--o{ form_version : "có"
    form_version ||--o{ form_section : "gồm"
    form_section ||--o{ form_field : "chứa"
    field_definition ||--o{ form_field : "định nghĩa"
    form_version ||--o{ visit : "áp dụng cho"
    visit ||--o{ visit_value : "ghi nhận"
    field_definition ||--o{ visit_value : "định kiểu"
    visit ||--o{ visit_revision : "lưu bản xác nhận"
    visit ||--o| ai_workflow : "có luồng hỗ trợ"
```

Lượt khám lưu ID phiên bản biểu mẫu đã dùng. Tệp khởi tạo nạp một bản phát hành `v2.1`. Các bảng quyền, nhật ký và kết quả chi tiết nằm trong schema. [SQL khởi tạo](../../../../src/database/init.sql)

## Luồng tiếp nhận và xác nhận

```mermaid
sequenceDiagram
    actor N as Nhân viên y tế
    participant API as HFCARE API
    participant DB as PostgreSQL
    actor B as Bác sĩ
    N->>API: Tạo hồ sơ và mở lượt khám
    API->>DB: Gắn phiên bản biểu mẫu đang phát hành
    N->>API: Lưu sinh hiệu và gửi vào hàng chờ
    B->>API: Nhận lượt và lưu dữ liệu khám
    B->>API: Xem lại và xác nhận
    API->>DB: Kiểm tra dữ liệu bắt buộc và lưu bản xác nhận
```

Quản trị viên có thể tạo bản nháp từ một phiên bản, nhập hai số cho nhãn mới rồi phát hành. API giữ cấu trúc dữ liệu của phiên bản gốc ngay cả khi đổi số chính. [Đặc tả yêu cầu](../SRS-v1.0.md)
