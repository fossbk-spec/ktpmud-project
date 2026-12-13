# Mô hình C4 của hệ thống Quản lý thiết bị y tế

**Nhóm** `173820_n37` · **MSSV** `202414086`, `202414055`, `202414331`

## C1. Ngữ cảnh hệ thống

```mermaid
flowchart LR
  S["Nhân viên khoa"] -->|"Tra cứu, báo hỏng, xác nhận bàn giao"| App["Hệ thống Quản lý thiết bị y tế"]
  T["Kỹ thuật viên"] -->|"Sửa chữa, bảo trì và kiểm định"| App
  M["Cán bộ quản lý"] -->|"Theo dõi thiết bị, xử lý tài sản và kho theo quyền"| App
  A["Quản trị viên"] -->|"Quản lý tài khoản, quyền và danh mục"| App
```

Các vai trò trong sơ đồ là vai trò của bản đồ án. Dữ liệu trình diễn là dữ liệu giả lập. Dự án không thu thập hồ sơ bệnh án.

## C2. Các container ứng dụng

```mermaid
flowchart LR
  User["Người dùng"] --> UI["Web UI · React và TypeScript"]
  subgraph System["Hệ thống Quản lý thiết bị y tế"]
    UI -->|"REST JSON và Bearer token"| GW["API Gateway · Spring Cloud Gateway MVC"]
    GW -->|"Định tuyến UI và API"| API["Backend nghiệp vụ · Spring Boot"]
    API -->|"JDBC, giao dịch, Flyway"| DB[("PostgreSQL")]
  end
```

Gateway chuyển tiếp yêu cầu, backend chịu trách nhiệm xác thực, kiểm tra quyền, phạm vi khoa và giao dịch nghiệp vụ. Bundle online đặt tệp giao diện tĩnh trong ứng dụng backend. Render chạy Gateway và backend ở hai dịch vụ, còn Neon lưu dữ liệu PostgreSQL. Thay bản chạy ứng dụng giữ nguyên cơ sở dữ liệu đã cấu hình.
