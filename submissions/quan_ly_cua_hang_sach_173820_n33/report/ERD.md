# ERD – PinkBook Manager

Sơ đồ được dựng từ `src/server/schema.sql`. Các trường JSONB như `lines`, `history`, `specs` là cấu trúc linh hoạt lưu trong cột, không phải bảng quan hệ riêng.

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : has
  USERS ||--o{ ORDERS : places
  USERS ||--o{ WORK_SHIFTS : assigned
  USERS ||--o{ AUDIT : acts
  USERS ||--o{ VOUCHERS : creates
  USERS ||--o| CARTS : owns
  USERS ||--o{ BOMS : saves
  USERS ||--o| CUSTOMER_POINTS : earns
  CATEGORIES ||--o{ PRODUCTS : classifies
  PRODUCTS ||--o{ STOCK : stored
  LOCATIONS ||--o{ STOCK : contains
  PRODUCTS ||--o{ MOVEMENTS : changes
  LOCATIONS ||--o{ MOVEMENTS : records
  SUPPLIERS ||--o{ VOUCHERS : supplies
  ORDERS ||--o{ VOUCHERS : fulfilled_by
  VOUCHERS ||--o{ MOVEMENTS : generates
  VOUCHERS ||--o{ VOUCHERS : references

  USERS {
    int id PK
    string phone UK
    string email UK
    string name
    string password
    string role
    boolean active
    jsonb permissions
    string address
    int version
    timestamptz created_at
  }
  SESSIONS {
    string token PK
    int user_id FK
    timestamptz expires_at
  }
  CATEGORIES {
    int id PK
    string name UK
    jsonb attributes
    boolean active
  }
  SUPPLIERS {
    int id PK
    string name
    string phone
    string email
    string address
    boolean active
  }
  LOCATIONS {
    int id PK
    string name UK
    boolean active
  }
  PRODUCTS {
    int id PK
    string sku UK
    string name
    int category_id FK
    numeric price
    string unit
    string description
    string image
    string datasheet
    string pinout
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
    string name
    string notes
    jsonb lines
    timestamptz updated_at
  }
  ORDERS {
    int id PK
    int user_id FK
    string request_key
    string request_hash
    string status
    string recipient
    string phone
    string address
    string notes
    jsonb lines
    numeric total
    jsonb history
    boolean paid
    timestamptz created_at
    timestamptz completed_at
  }
  VOUCHERS {
    int id PK
    string type
    string status
    int supplier_id FK
    int order_id FK
    int reference_id FK
    string reason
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
    string action
    string entity
    jsonb before_data
    jsonb after_data
    timestamptz created_at
  }
  SETTINGS {
    int id PK
    string store_name
    string phone
    string address
    int low_stock
  }
  WORK_SHIFTS {
    int id PK
    int employee_id FK
    date work_date
    string shift
    time starts_at
    time ends_at
    string task
    timestamptz check_in
    timestamptz check_out
    numeric credit
  }
  CUSTOMER_POINTS {
    int customer_id PK, FK
    int points
  }
```

**Lưu ý:** `settings` là bảng cấu hình cửa hàng độc lập (khóa chính cố định bằng 1). `stock` có khóa chính kép `(product_id, location_id)`. Một số liên kết trong nghiệp vụ được lưu trong JSONB nên không thể hiện thành khóa ngoại vật lý.
