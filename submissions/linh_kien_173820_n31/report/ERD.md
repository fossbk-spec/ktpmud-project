# ERD – Component Lab (CS-23)

- Nhóm: 173820_n31
- Nguồn đối chiếu: [schema.sql](../src/server/schema.sql), [service.js](../src/server/service.js).
- Phiên bản tài liệu: 20/12/2026.
- Cơ sở dữ liệu: PGlite/PostgreSQL; 14 bảng.

## Sơ đồ thực thể – quan hệ

```mermaid
erDiagram
    USERS |o--o{ SESSIONS : user_id
    USERS ||--o| CARTS : user_id
    USERS |o--o{ BOMS : user_id
    USERS |o--o{ ORDERS : user_id
    USERS |o--o{ VOUCHERS : created_by
    USERS |o--o{ MOVEMENTS : actor
    USERS |o--o{ AUDIT : actor
    CATEGORIES ||--o{ PRODUCTS : category_id
    PRODUCTS ||--o{ STOCK : product_id
    LOCATIONS ||--o{ STOCK : location_id
    SUPPLIERS |o--o{ VOUCHERS : supplier_id
    ORDERS |o--o{ VOUCHERS : order_id
    VOUCHERS |o--o{ VOUCHERS : reference_id
    VOUCHERS |o--o{ MOVEMENTS : voucher_id
    PRODUCTS |o--o{ MOVEMENTS : product_id
    LOCATIONS |o--o{ MOVEMENTS : location_id

    USERS {
        int id PK
        text email UK
        text name
        text password
        text role
        boolean active
        jsonb permissions
        text phone
        text address
        int version
        timestamptz created_at
    }
    SESSIONS {
        text token PK
        int user_id FK
        timestamptz expires_at
    }
    CATEGORIES {
        int id PK
        text name UK
        jsonb attributes
        boolean active
    }
    SUPPLIERS {
        int id PK
        text name
        text phone
        text email
        text address
        boolean active
    }
    LOCATIONS {
        int id PK
        text name UK
        boolean active
    }
    PRODUCTS {
        int id PK
        text sku UK
        text name
        int category_id FK
        numeric price
        text unit
        text description
        text image
        text datasheet
        text pinout
        jsonb specs
        boolean active
    }
    STOCK {
        int product_id PK, FK
        int location_id PK, FK
        int quantity
    }
    CARTS {
        int user_id PK, FK
        jsonb lines
    }
    BOMS {
        int id PK
        int user_id FK
        text name
        text notes
        jsonb lines
        timestamptz updated_at
    }
    ORDERS {
        int id PK
        int user_id FK
        text request_key
        text request_hash
        text status
        text recipient
        text phone
        text address
        text notes
        jsonb lines
        numeric total
        jsonb history
        boolean paid
        timestamptz created_at
        timestamptz completed_at
    }
    VOUCHERS {
        int id PK
        text type
        text status
        int supplier_id FK
        int order_id FK
        int reference_id FK
        text reason
        jsonb lines
        int created_by FK
        timestamptz created_at
        timestamptz confirmed_at
    }
    MOVEMENTS {
        int id PK
        int voucher_id FK
        int product_id FK
        int location_id FK
        int delta
        int balance
        int actor FK
        timestamptz created_at
    }
    AUDIT {
        int id PK
        int actor FK
        text action
        text entity
        jsonb before_data
        jsonb after_data
        timestamptz created_at
    }
    SETTINGS {
        int id PK
        text store_name
        text phone
        text address
        int low_stock
    }
```

## Từ điển thực thể

| Bảng | Vai trò |
|---|---|
| users | Tài khoản khách hàng, nhân viên, chủ cửa hàng; quyền và trạng thái. |
| sessions | Phiên đăng nhập và thời hạn; lưu giá trị băm của token. |
| categories | Danh mục linh kiện và cấu hình thuộc tính kỹ thuật. |
| suppliers | Thông tin nhà cung cấp. |
| locations | Vị trí lưu kho. |
| products | Linh kiện, mã SKU, giá, thông số, ảnh và tài liệu kỹ thuật. |
| stock | Số lượng tồn vật lý theo cặp linh kiện – vị trí. |
| carts | Giỏ hàng của người dùng. |
| boms | Danh sách vật tư theo dự án của người dùng. |
| orders | Đơn COD, thông tin nhận hàng, giá tại thời điểm đặt, lịch sử và trạng thái. |
| vouchers | Phiếu nhập, xuất, xuất bán, điều chỉnh, chuyển kho. |
| movements | Nhật ký thay đổi tồn theo phiếu, linh kiện, vị trí, người thao tác. |
| audit | Nhật ký hành động trước/sau và người thực hiện. |
| settings | Cấu hình cửa hàng và ngưỡng tồn thấp, một bản ghi id = 1. |

## Ràng buộc và quy tắc nghiệp vụ

- PK: khóa chính; FK: khóa ngoại; UK: giá trị duy nhất. Khóa chính ghép của stock là (product_id, location_id).
- products.category_id bắt buộc; carts.user_id là PK kiêm FK. Các FK còn lại cho phép NULL theo DDL (tầng nghiệp vụ kiểm tra các trường hợp bắt buộc).
- Tên danh mục, tên vị trí, mã SKU và email tài khoản là duy nhất.
- orders có UNIQUE(user_id, request_key); một yêu cầu đặt hàng không được tạo lại thành đơn mới nếu cùng khóa và cùng nội dung.
- Chỉ mục duy nhất có điều kiện one_sale_per_order hạn chế mỗi đơn có tối đa một phiếu loại sale.
- Giá sản phẩm, tồn vật lý và ngưỡng tồn thấp không âm; mã trạng thái đơn, loại và trạng thái phiếu được giới hạn bằng CHECK.
- Khi đặt hàng, lượng giữ được tính từ lines của các đơn pending hoặc confirmed; tồn khả dụng = tồn vật lý - lượng giữ. Không có bảng reservations riêng.
- Phiếu nháp chưa thay đổi tồn. Xác nhận phiếu cập nhật stock, ghi movements và audit trong giao dịch.
- Các trường lines của carts, boms, orders, vouchers lưu JSONB, không phải bảng chi tiết quan hệ; product_id/location_id bên trong được kiểm tra bởi tầng nghiệp vụ, không phải khóa ngoại SQL trực tiếp. Đơn hàng lưu snapshot SKU, tên, đơn vị, giá và số lượng để bảo toàn lịch sử.
- Sơ đồ chỉ mô tả các quan hệ FK trực tiếp trong schema.sql; settings độc lập.
- Mật khẩu lưu dưới dạng băm có salt, không phải văn bản thuần; không đưa mật khẩu, token phiên hoặc thông tin cá nhân thật vào minh chứng công khai.

## Minh chứng đối chiếu

- [Schema cơ sở dữ liệu](../src/server/schema.sql)
- [Xử lý nghiệp vụ](../src/server/service.js)
- [Bảo mật](../src/server/security.js)
- [Báo cáo kiểm thử](TEST_REPORT.md)
