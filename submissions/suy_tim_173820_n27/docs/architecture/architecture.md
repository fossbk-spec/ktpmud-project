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

Thiết lập cục bộ dùng một API và một CSDL. Bốn module hỗ trợ chạy trong backend với dữ liệu mô phỏng. [OpenAPI](../../src/api/openapi.yaml)

## C3. Thành phần backend

Sơ đồ dựa trên Hình 3.17 của báo cáo HFCARE.

```mermaid
flowchart LR
    W["Ứng dụng web<br/>HTML, CSS, JavaScript<br/>Ba vai trò; gọi API theo quyền"]
    subgraph B["Backend API và nghiệp vụ · Python / FastAPI"]
        A["Tiếp nhận HTTP và lắp ghép ứng dụng<br/>app.py: create_app()<br/>Đăng ký router dưới /api/v1"]
        X["Xác thực và quyền truy cập<br/>auth.py, permissions.py, care.py<br/>Phiên, quyền hiệu lực và phạm vi hồ sơ / lượt"]
        V["Hồ sơ và lượt khám<br/>patients.py, visits.py<br/>Tiếp nhận, hàng chờ, nhập và xác nhận lượt"]
        Q["Quản trị hệ thống<br/>admin.py<br/>Tài khoản, phiên bản mẫu, trạng thái hồ sơ và nhật ký"]
        M["Hỗ trợ M1–M4<br/>workflow.py và mô-đun phụ trợ<br/>Luật mô phỏng, lần chạy, cảnh báo và quyết định"]
        A -->|Router xác thực| X
        A -->|Router hồ sơ và lượt| V
        A -->|Router quản trị| Q
        A -->|Router workflow| M
    end
    D[("PostgreSQL<br/>Dữ liệu nghiệp vụ, phiên bản, kết quả và nhật ký")]
    W -->|HTTPS / JSON| A
    X -->|SQL / psycopg| D
    V -->|SQL / psycopg| D
    Q -->|SQL / psycopg| D
    M -->|SQL / psycopg| D
```

`db.py` cung cấp kết nối và tiện ích dùng chung; `audit.py` ghi nhật ký.

## C4. Mã nguồn thành phần hỗ trợ M1–M4

Sơ đồ dựa trên Hình 3.18 của báo cáo HFCARE. Phạm vi là phần hỗ trợ mô phỏng trong backend.

```mermaid
flowchart TB
    P["post_run() · workflow.py<br/>POST …/workflow/{module}/runs<br/>Điều phối một lần chạy mô-đun"]
    A["Kiểm tra truy cập · workflow.py<br/>workflow_principal(), check_role(), access()"]
    B["Kiểm tra điều kiện chạy · workflow.py<br/>compare_version(), state(), upstream()"]
    C["Chuẩn bị đầu vào · workflow.py<br/>make_snapshot(): dữ liệu, phiên bản, input_hash"]
    D["Nhận diện yêu cầu gửi lại · workflow.py<br/>replay(), remember(): Idempotency-Key"]
    E["Lưu trữ và dấu vết · workflow.py<br/>load(), save(), audit(): đọc/ghi qua psycopg"]
    F["Luật và kiểm tra đầu ra<br/>workflow_mock.py, workflow_schema.py<br/>run_module(), validate(): luật mô phỏng M1–M4"]
    P -->|Depends / gọi| A
    P -->|Gọi| B
    P -->|Gọi| C
    P -->|Gọi| D
    P -->|Gọi| E
    P -->|Gọi| F
```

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

Lượt khám lưu ID phiên bản biểu mẫu đã dùng. Tệp khởi tạo nạp một bản phát hành `v2.1`. Các bảng quyền, nhật ký và kết quả chi tiết nằm trong schema. [SQL khởi tạo](../../src/database/init.sql)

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

Quản trị viên có thể tạo bản nháp từ một phiên bản, nhập hai số cho nhãn mới rồi phát hành. API giữ cấu trúc dữ liệu của phiên bản gốc ngay cả khi đổi số chính. [Đặc tả yêu cầu](../SRS.md)
