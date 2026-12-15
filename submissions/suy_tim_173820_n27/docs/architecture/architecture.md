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

Bản tóm tắt Hình 3.17 trong báo cáo.

```mermaid
flowchart LR
    W["Ứng dụng web<br/>Ba vai trò"]
    subgraph B["Backend API và nghiệp vụ · Python / FastAPI"]
        A["Router FastAPI<br/>app.py · /api/v1"]
        X["Xác thực và phân quyền"]
        V["Hồ sơ và lượt khám"]
        Q["Quản trị hệ thống"]
        M["M1–M4<br/>Luật mô phỏng"]
        A -->|Router xác thực| X
        A -->|Router hồ sơ và lượt| V
        A -->|Router quản trị| Q
        A -->|Router workflow| M
    end
    D[("PostgreSQL")]
    W -->|HTTPS / JSON| A
    X -->|SQL / psycopg| D
    V -->|SQL / psycopg| D
    Q -->|SQL / psycopg| D
    M -->|SQL / psycopg| D
```

Dùng chung: `db.py` (kết nối), `audit.py` (nhật ký).

## C4. Mã nguồn thành phần hỗ trợ M1–M4

Bản tóm tắt Hình 3.18: điều phối mô-đun trong `workflow.py`.

```mermaid
flowchart TB
    P["Điều phối lần chạy<br/>post_run()"]
    A["Kiểm tra quyền"]
    B["Kiểm tra điều kiện chạy"]
    C["Chụp dữ liệu đầu vào<br/>make_snapshot()"]
    D["Nhận diện yêu cầu gửi lại"]
    E["Lưu kết quả và nhật ký"]
    F["Luật mô phỏng và kiểm tra đầu ra"]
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

## Quyết định kiến trúc: Giữ phiên bản biểu mẫu theo lượt khám

Mỗi lượt khám lưu ID phiên bản biểu mẫu đã dùng. Khi quản trị viên phát hành mẫu mới, mẫu mới chỉ áp dụng cho các lượt tạo sau đó. Nhờ vậy, dữ liệu của lượt cũ vẫn được đọc theo đúng cấu trúc lúc nhập. Đổi lại, hệ thống phải lưu và hỗ trợ đọc các phiên bản cũ.

Minh chứng: [FR43](../RTM.md#fr43) · [Khóa ngoại của lượt khám](../../src/database/init.sql#L3484) · [Ca kiểm thử TC06](../../src/tests/test_mvp_e2e.py#L599).
