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

## Quyết định kiến trúc

### Gắn mỗi lượt khám với một phiên bản biểu mẫu

Một trường bắt buộc mới có thể khiến lượt khám trước đây bị báo thiếu dữ liệu. Khi tạo lượt, API ghi mã phiên bản đang phát hành vào `visit.form_version_id`. Khi mở lại, API lấy cấu trúc theo mã đã lưu, kể cả khi phiên bản đó đã ngừng phát hành.

Vì vậy, mẫu mới chỉ áp dụng cho lượt tạo sau khi phát hành. Hệ thống phải giữ và đọc được các phiên bản cũ, còn quản trị viên phải tạo bản nháp mới khi đổi cấu trúc.

**Minh chứng** · [FR43](../RTM.md#fr43) · [Chọn mẫu khi tạo lượt](../../src/src/mvp/patients.py#L880-L924) · [Đọc lại mẫu](../../src/src/mvp/visits.py#L2024-L2038) · [Phát hành](../../src/src/mvp/admin.py#L1396-L1418) · [Khóa ngoại](../../src/database/init.sql#L3484) · [TC06](../../src/tests/test_mvp_e2e.py#L599-L654)

### Bàn giao quyền khám theo từng lượt trong hàng chờ

Hai bác sĩ có thể cùng thấy một lượt trên màn hình. Hàng chờ được truy vấn trực tiếp từ các lượt ở trạng thái `waiting`. Khi nhận lượt, một lệnh `UPDATE` có điều kiện vừa chuyển lượt sang `in_progress`, vừa ghi bác sĩ phụ trách và thời điểm nhận.

Chỉ lượt còn ở `waiting` mới được cập nhật, nên yêu cầu đến sau không ghi đè người đã nhận. Danh sách có thể đã cũ khi bác sĩ bấm nhận. Nếu đồng nghiệp đã nhận lượt, API trả `409 VISIT_ALREADY_CLAIMED` và bác sĩ cần tải lại danh sách.

**Minh chứng** · [Điều kiện nhận lượt](../SRS.md#fr49) · [API nhận lượt](../../src/api/openapi.yaml#L3484-L3546) · [Nhận và liệt kê lượt](../../src/src/mvp/visits.py#L145-L174) · [Kiểm tra quyền trên lượt](../../src/src/mvp/care.py#L82-L100)

### Lưu riêng bản xác nhận và bản đang chỉnh sửa

Khi cần đính chính, bác sĩ vẫn phải tra được nội dung đã xác nhận. Khi xác nhận lượt, HFCARE lưu bản chụp vào `visit_revision`. Để mở lại lượt, bác sĩ phải nêu lý do. Hệ thống ghi thêm một bản điều chỉnh và đưa lượt về `in_progress`. PostgreSQL chặn sửa hoặc xóa các bản lịch sử.

Bác sĩ có thể đối chiếu các lần xác nhận ngay cả khi bản làm việc đã thay đổi. Đổi lại, mỗi bản chụp tốn thêm dung lượng và bác sĩ phải xác nhận lại sau khi sửa.

**Minh chứng** · [FR50](../RTM.md#fr50) · [Ghi bản chụp](../../src/src/mvp/visits.py#L2513-L2531) · [Mở bản sửa](../../src/src/mvp/visits.py#L2579-L2685) · [Bảo vệ lịch sử](../../src/database/init.sql#L3128) · [TC04](../../src/tests/test_mvp_e2e.py#L483-L550)

### Chạy luật mô phỏng M1–M4 trong backend và tách quyết định của bác sĩ

Một gợi ý có thể lỗi thời nếu bác sĩ sửa dữ liệu trong lúc mô-đun đang chạy. Backend lưu bản chụp đầu vào và phiên bản luật cho từng lần chạy. Trước khi ghi kết quả, backend đối chiếu lại mã băm đầu vào và phiên bản luồng. Nếu một trong hai thay đổi, hệ thống đánh dấu lần chạy thất bại. Quyết định của bác sĩ được lưu riêng.

Bản demo chạy được mà không cần dịch vụ AI bên ngoài, nhưng bộ luật dùng chung tài nguyên với API. M1–M4 chỉ mô phỏng luồng hỗ trợ và chưa được thẩm định lâm sàng.

**Minh chứng** · [Điều phối và kiểm tra lại đầu vào](../../src/src/mvp/workflow.py#L822-L883) · [Luật mô phỏng](../../src/src/mvp/workflow_mock.py#L123) · [Lần chạy và quyết định](../../src/database/init.sql#L767-L812) · [Đánh giá mô phỏng](../../report/Danh-gia-AI.md#3-kết-quả-theo-module)

> **Phạm vi kiểm thử trên `7581fef`**
>
> [Báo cáo ngày 08/12/2026](../../report/Test-Report-v1.md#3-kết-quả-thực-thi) ghi nhận TC06 (PY18) và TC04 (PY16) đạt. [Đợt thử này chưa bao phủ](../../report/Test-Report-v1.md#5-lỗi-và-giới-hạn) hai yêu cầu nhận cùng một lượt đồng thời và toàn bộ quá trình chạy, chốt M1–M4 qua HTTP.
