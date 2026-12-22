# ERD v2 (20/12/2026): khớp `src/database/schema.sql`

- **v1** (`src/database/ERD_Diet_Control_7_Tables.drawio.png`, Tuần 4 - 7): 7 bảng lõi users, foods, meals, meal_items, goals, alerts, reports.
- **v2** (file này, ảnh: [`ERD_v2.png`](ERD_v2.png)): đủ **15 bảng** đang chạy trên bản online. Nguồn chuẩn là `src/database/schema.sql`; các cột thêm sau được ghi bằng `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` ở cuối file để CSDL cũ nâng cấp không mất dữ liệu.

```mermaid
erDiagram
  users ||--o| profiles : "có 1 hồ sơ"
  users ||--o| goals : "có 1 mục tiêu"
  users ||--o{ meals : "ghi"
  meals ||--o{ meal_items : "gồm"
  foods ||--o{ meal_items : "được ghi trong"
  foods ||--o{ food_portions : "có khẩu phần"
  foods ||--o{ food_components : "là món ghép (dish_id)"
  foods ||--o{ food_components : "là thành phần (component_id)"
  users |o--o{ foods : "tự thêm (created_by)"
  users ||--o{ alerts : "nhận"
  users ||--o{ reports : "tạo"
  users |o--o{ audit_logs : "được ghi"
  users ||--o| plans : "theo 1 lộ trình"
  plans ||--o{ plan_logs : "ngày hoàn thành"
  users ||--o{ weight_logs : "ghi cân nặng"
  users ||--o{ delegations : "ủy quyền (owner)"
  users ||--o{ delegations : "được ủy quyền (delegate)"

  users {
    uuid user_id PK
    varchar email UK
    varchar password_hash
    int token_version
  }
  profiles {
    uuid profile_id PK
    uuid user_id FK,UK
    int age
    decimal height
    decimal weight
    varchar activity_level
    varchar goal_type
    varchar chronotype
    jsonb meal_schedule
  }
  foods {
    uuid food_id PK
    varchar name
    varchar category
    decimal serving_size
    decimal calories
    decimal carbs
    decimal protein
    decimal fat
    boolean is_verified
    uuid created_by FK
  }
  food_portions {
    uuid portion_id PK
    uuid food_id FK
    varchar unit_name
    decimal grams
    boolean is_default
  }
  food_components {
    uuid dish_id PK,FK
    uuid component_id PK,FK
    decimal grams
  }
  meals {
    uuid meal_id PK
    uuid user_id FK
    varchar meal_type
    date date
    varchar slot
    decimal total_calories
  }
  meal_items {
    uuid item_id PK
    uuid meal_id FK
    uuid food_id FK
    decimal quantity
    varchar unit
    varchar portion_label
  }
  goals {
    uuid goal_id PK
    uuid user_id FK,UK
    decimal target_calories
  }
  alerts {
    uuid alert_id PK
    uuid user_id FK
    varchar type
    boolean is_read
  }
  reports {
    uuid report_id PK
    uuid user_id FK
    date start_date
    date end_date
  }
  audit_logs {
    uuid log_id PK
    uuid user_id FK
    varchar action_type
    timestamp timestamp
  }
  plans {
    uuid plan_id PK
    uuid user_id FK,UK
    varchar type
  }
  plan_logs {
    uuid log_id PK
    uuid plan_id FK
    date completed_date
  }
  weight_logs {
    uuid log_id PK
    uuid user_id FK
    date log_date
    decimal weight
  }
  delegations {
    uuid delegation_id PK
    uuid owner_user_id FK
    uuid delegate_user_id FK
  }
```

## Ràng buộc nghiệp vụ thể hiện trong schema

| Ràng buộc | Cách thể hiện |
|---|---|
| Mỗi người một hồ sơ, một mục tiêu, một lộ trình | `UNIQUE(user_id)` ở profiles, goals, plans |
| Mỗi ngày ghi một cân nặng; mỗi ngày đánh dấu lộ trình một lần | `UNIQUE(user_id, log_date)`, `UNIQUE(plan_id, completed_date)` |
| Không xóa món đang có trong nhật ký | `meal_items.food_id ... ON DELETE RESTRICT` |
| Xóa tài khoản thì xóa toàn bộ dữ liệu cá nhân | `ON DELETE CASCADE` từ users sang profiles, meals, goals, alerts, reports, plans, weight_logs |
| Giữ nhật ký thao tác khi tài khoản bị xóa | `audit_logs.user_id ... ON DELETE SET NULL` |
| Khối lượng, dinh dưỡng không âm | `CHECK (quantity > 0)`, `CHECK (total_calories >= 0)`... |
| Món tự thêm chỉ người tạo thấy | `foods.created_by`; truy vấn luôn lọc `created_by IS NULL OR created_by = <người dùng>` |

## Quan hệ được chọn để bảo vệ: foods, food_portions, food_components, meal_items

Giá trị dinh dưỡng chỉ lưu **một lần** trong `foods` (theo khẩu phần chuẩn `serving_size`). `food_portions` chỉ lưu số gram của "1 bát", "1 ổ"; `food_components` chỉ lưu số gram của từng thành phần trong món ghép. Khi ghi bữa, `meal_items` lưu số gram thực ăn và nhãn khẩu phần, còn calo được tính lại từ `foods`. Nhờ vậy sửa số liệu một món thì mọi khẩu phần, món ghép đều đúng theo, không có hai nơi lưu cùng một con số.

Đánh đổi: `meals.total_*` là cột tổng nhóm **cố ý lưu thêm** để trang nhật ký và báo cáo đọc nhanh; hàm `recalcMeal` tính lại cột này trong cùng transaction mỗi khi thêm hoặc xóa món (`src/api-gateway/src/routes/diary.js`).

## Những chỗ còn thiếu

- `meals` chưa có ràng buộc duy nhất `(user_id, date, slot)`; hai yêu cầu thêm món gửi cùng lúc vào một bữa chưa có có thể tạo hai dòng bữa ăn. Hướng sửa: unique index một phần và `INSERT ... ON CONFLICT`.
- Từ điển dữ liệu `report/dac-ta/Data_Dictionary.md` mới mô tả 8 bảng đầu; 7 bảng thêm sau được mô tả trong file này và comment của `schema.sql`.
