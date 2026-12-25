# Database, Migrations & Data Privacy – PinkBook Manager

## 1. Schema hiện có

Schema khởi tạo nằm tại `src/server/schema.sql`. Các bảng hiện có gồm:

- Tài khoản và phiên: `users`, `sessions`.
- Danh mục và kho: `categories`, `suppliers`, `locations`, `products`, `stock`.
- Giao dịch: `carts`, `boms`, `orders`, `vouchers`, `movements`.
- Vận hành: `audit`, `settings`, `work_shifts`, `customer_points`.

ERD và mô tả trường dữ liệu được duy trì tại `ERD.md` và `DATA_DICTIONARY.md`.

## 2. Cách khởi tạo hiện tại

Theo `src/server/index.js` và `src/server/seed.js`:

1. Server mở PGlite hoặc PostgreSQL qua adapter `src/server/db.js`.
2. Hàm `initialize()` đọc và thực thi toàn bộ `schema.sql`.
3. Nếu database chưa có tài khoản, seed tạo tài khoản quản lý, danh mục, vị trí, nhà cung cấp và dữ liệu demo.
4. Dữ liệu demo hiện gồm bốn đầu sách minh họa và lượng tồn kho khởi tạo; bộ test gọi `initialize(..., { demo: false })` để không nạp sách mẫu.

## 3. Trạng thái migration

**Khoảng trống hiện tại:** repository có schema bootstrap dạng `CREATE TABLE IF NOT EXISTS`, nhưng chưa có thư mục migration được đánh số, bảng theo dõi phiên bản migration hoặc migration runner. Script `migrate:data-local` là script chuyển dữ liệu local, không phải hệ thống quản lý phiên bản schema.

Vì vậy, không mô tả dự án là đã có migration versioning. Trước khi mở rộng schema hoặc triển khai nhiều môi trường, nhóm cần:

1. Chọn công cụ/runner migration và lưu migration SQL theo thứ tự, ví dụ `001_initial_schema.sql`, `002_add_...`.
2. Ghi nhận phiên bản đã áp dụng trong bảng `schema_migrations`.
3. Chạy migration trong transaction khi DB hỗ trợ; kiểm tra tương thích PGlite/PostgreSQL.
4. Không sửa migration đã áp dụng; tạo migration mới cho thay đổi tiếp theo.
5. Kiểm thử nâng cấp từ schema phiên bản trước và backup/restore trước khi chạy production.

`schema.sql` hiện tại là nguồn bootstrap thực tế. Không tự động coi file migration đề xuất là đã được áp dụng bởi ứng dụng.

## 4. Dữ liệu mẫu và phân loại dữ liệu

Dữ liệu seed trong `src/server/seed.js` có các danh mục, vị trí kho, nhà cung cấp và bốn sách minh họa như Nhà Giả Kim, Đắc Nhân Tâm, Clean Code và Dế Mèn Phiêu Lưu Ký. Đây là dữ liệu phục vụ demo, không phải dữ liệu khảo sát hay dữ liệu khách hàng được xác minh là có thật.

| Trường / nhóm dữ liệu | Phân loại | Cách xử lý |
|---|---|---|
| `users.name`, `phone`, `email`, `dob`, `address` | PII – thông tin định danh/liên hệ | Chỉ dùng dữ liệu giả trong demo; hạn chế quyền truy cập; không đưa bản sao production lên Git. |
| `orders.recipient`, `phone`, `address`, `notes` | PII trong giao dịch | Ẩn danh trước khi chia sẻ log, ảnh, CSV hoặc báo cáo. |
| `sessions.token` và digest phiên | Bí mật xác thực | Không xuất ra log hoặc tài liệu; thu hồi phiên khi cần. |
| `users.password` | Dữ liệu xác thực nhạy cảm | Chỉ lưu hash; tuyệt đối không xuất hash/mật khẩu vào báo cáo. |
| `audit.before_data`, `after_data` | Có thể chứa PII | Lọc/che trường nhạy cảm trước khi xuất audit. |
| Dữ liệu sức khỏe (PHI) | Không thuộc phạm vi nghiệp vụ nhà sách | Không thu thập; nếu vô tình xuất hiện trong phản hồi khảo sát/tệp đính kèm thì phải loại bỏ trước khi công khai. |

## 5. Bộ dữ liệu mẫu an toàn

Khi chụp ảnh hoặc xuất dữ liệu phục vụ kiểm định, chỉ dùng dữ liệu tổng hợp, ví dụ:

| Entity | Giá trị minh họa |
|---|---|
| Nhân viên | `Nhân viên Demo A` |
| Số điện thoại | `09XXXXXXXX` (placeholder, không phải số liên hệ) |
| Khách hàng | `Khách Demo 001` |
| Sách | `BK-DEMO-001 – Sách kiểm thử` |
| Nhà cung cấp | `Nhà cung cấp Demo` |
| Địa chỉ | `Địa chỉ giả lập` |

Không dùng số điện thoại thật của thành viên, khách hàng, giảng viên hoặc người khảo sát trong dữ liệu minh chứng.

## 6. Rủi ro cần xử lý trước triển khai công khai

Mã seed hiện có giá trị mật khẩu mặc định dự phòng và ghi thông tin đăng nhập ra console/tệp first-login. Đây là rủi ro vận hành nếu giữ nguyên trên môi trường công khai. Trước khi triển khai thật, cần bỏ mật khẩu mặc định trong source, bắt buộc cấu hình bí mật qua biến môi trường/secret manager, không in mật khẩu ra log và buộc đổi mật khẩu khởi tạo. Không đưa thông tin đăng nhập hoặc file first-login vào Git.

## 7. Kiểm tra trước khi nộp

- [ ] Chỉ có dữ liệu synthetic trong seed và ảnh minh chứng.
- [ ] Không có file `.env`, token, mật khẩu hoặc backup database thật.
- [ ] Không có PII/PHI trong log, CSV, ảnh hoặc file khảo sát công khai.
- [ ] Đã xác nhận migration/schema với phiên bản code bàn giao.
- [ ] Đã kiểm thử backup/restore trên database thử nghiệm.
