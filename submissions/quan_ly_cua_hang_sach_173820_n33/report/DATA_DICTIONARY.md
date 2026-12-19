# Data Dictionary – PinkBook Manager

Nguồn dữ liệu: `src/server/schema.sql`. Kiểu dữ liệu bên dưới theo PostgreSQL/PGlite.

| Bảng | Trường | Kiểu | Ràng buộc / ý nghĩa |
|---|---|---|---|
| users | id | SERIAL | PK |
| users | phone | VARCHAR(20) | UNIQUE, NOT NULL; số điện thoại đăng nhập/định danh |
| users | email | TEXT | UNIQUE, nullable |
| users | name | TEXT | NOT NULL; họ tên |
| users | dob | DATE | ngày sinh, nullable |
| users | password | TEXT | NOT NULL; giá trị băm mật khẩu |
| users | role | TEXT | CHECK: customer/employee/owner |
| users | active | BOOLEAN | NOT NULL, mặc định TRUE |
| users | permissions | JSONB | danh sách quyền |
| users | address | TEXT | địa chỉ, mặc định rỗng |
| users | version | INTEGER | phiên bản dữ liệu, mặc định 1 |
| users | created_at | TIMESTAMPTZ | thời điểm tạo |
| sessions | token | TEXT | PK; digest của token phiên |
| sessions | user_id | INTEGER | FK users.id, xóa user thì xóa phiên |
| sessions | expires_at | TIMESTAMPTZ | thời điểm hết hạn |
| categories | id | SERIAL | PK |
| categories | name | TEXT | UNIQUE, NOT NULL |
| categories | attributes | JSONB | thuộc tính động của thể loại |
| categories | active | BOOLEAN | trạng thái hoạt động |
| suppliers | id | SERIAL | PK |
| suppliers | name | TEXT | NOT NULL |
| suppliers | phone/email/address | TEXT | thông tin liên hệ; mặc định rỗng |
| suppliers | active | BOOLEAN | trạng thái hoạt động |
| locations | id | SERIAL | PK |
| locations | name | TEXT | UNIQUE, NOT NULL; vị trí lưu kho |
| locations | active | BOOLEAN | trạng thái hoạt động |
| products | id | SERIAL | PK |
| products | sku | TEXT | UNIQUE, NOT NULL; mã sách |
| products | name | TEXT | NOT NULL |
| products | category_id | INTEGER | FK categories.id |
| products | price | NUMERIC(14,0) | giá bán, CHECK >= 0 |
| products | unit | TEXT | đơn vị, mặc định cuốn |
| products | description/image/datasheet/pinout | TEXT | mô tả và liên kết tài liệu/hình ảnh |
| products | specs | JSONB | thuộc tính kỹ thuật linh hoạt |
| products | active | BOOLEAN | trạng thái kinh doanh |
| stock | product_id/location_id | INTEGER | PK kép; FK products.id và locations.id |
| stock | quantity | INTEGER | NOT NULL, CHECK >= 0 |
| carts | user_id | INTEGER | PK, FK users.id |
| carts | lines | JSONB | các dòng giỏ hàng |
| boms | id | SERIAL | PK |
| boms | user_id | INTEGER | FK users.id, nullable khi xóa user |
| boms | name/notes | TEXT | tên và ghi chú |
| boms | lines | JSONB | các dòng danh sách lưu |
| boms | updated_at | TIMESTAMPTZ | thời điểm cập nhật |
| orders | id | SERIAL | PK |
| orders | user_id | INTEGER | FK users.id, nullable |
| orders | request_key/request_hash | TEXT | khóa chống gửi trùng và dấu vết nội dung yêu cầu |
| orders | status | TEXT | pending/confirmed/shipped/delivering/completed/cancelled/rejected |
| orders | recipient/phone/address/notes | TEXT | thông tin nhận hàng |
| orders | lines/history | JSONB | chi tiết đơn và lịch sử trạng thái |
| orders | total | NUMERIC(16,0) | tổng tiền |
| orders | paid | BOOLEAN | trạng thái thanh toán |
| orders | created_at/completed_at | TIMESTAMPTZ | thời điểm tạo/hoàn tất |
| vouchers | id | SERIAL | PK |
| vouchers | type | TEXT | in/out/sale/adjust/transfer |
| vouchers | status | TEXT | draft/confirmed |
| vouchers | supplier_id/order_id/reference_id | INTEGER | FK tới suppliers/orders/vouchers |
| vouchers | reason | TEXT | lý do |
| vouchers | lines | JSONB | chi tiết phiếu |
| vouchers | created_by | INTEGER | FK users.id |
| vouchers | created_at/confirmed_at | TIMESTAMPTZ | thời điểm tạo/xác nhận |
| movements | id | SERIAL | PK |
| movements | voucher_id/product_id/location_id/actor | INTEGER | FK voucher/product/location/user |
| movements | delta/balance | INTEGER | biến động và số dư sau biến động |
| movements | created_at | TIMESTAMPTZ | thời điểm ghi nhận |
| audit | id | SERIAL | PK |
| audit | actor | INTEGER | FK users.id |
| audit | action/entity | TEXT | hành động và đối tượng |
| audit | before_data/after_data | JSONB | dữ liệu trước/sau |
| audit | created_at | TIMESTAMPTZ | thời điểm ghi nhật ký |
| settings | id | INTEGER | PK, CHECK id=1 |
| settings | store_name/phone/address | TEXT | thông tin cửa hàng |
| settings | low_stock | INTEGER | ngưỡng cảnh báo, CHECK >= 0 |
| work_shifts | id | SERIAL | PK |
| work_shifts | employee_id | INTEGER | FK users.id |
| work_shifts | work_date | DATE | ngày làm |
| work_shifts | shift | TEXT | morning/afternoon/full |
| work_shifts | starts_at/ends_at | TIME | thời gian ca |
| work_shifts | task | TEXT | nhiệm vụ |
| work_shifts | check_in/check_out | TIMESTAMPTZ | thời điểm chấm công |
| work_shifts | credit | NUMERIC(3,1) | công ghi nhận |
| customer_points | customer_id | INTEGER | PK, FK users.id |
| customer_points | points | INTEGER | NOT NULL, CHECK >= 0 |

## Chỉ mục và ràng buộc đáng chú ý
- Unique: users.phone, users.email, categories.name, locations.name, products.sku.
- Khóa kép stock(product_id, location_id).
- Index: orders.status, movements.created_at, products.category_id, users.phone, work_shifts(employee_id, work_date).
- Partial unique index: mỗi order chỉ có tối đa một voucher type=sale.
- JSONB được dùng cho thuộc tính linh hoạt và các dòng giao dịch.
