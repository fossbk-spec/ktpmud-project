# Thiết kế dữ liệu HFCARE

- `patient` lưu thông tin định danh. `visit` gắn bệnh nhân, người tạo và phiên bản biểu mẫu. Các phiên bản khác nhau của một hồ sơ khám được quản lý qua `visit_revision`.
- `form_template`, `form_version`, `form_section` và `form_field` mô tả phiên bản, nhóm và trường. `field_definition` và `field_option` định nghĩa kiểu dữ liệu và lựa chọn.
- `visit_value` lưu câu trả lời. Huyết áp tâm thu, tâm trương và tâm thu khi đứng trên biểu mẫu v2 dùng các trường số của lượt khám. Dữ liệu lặp như danh sách thuốc, dị ứng và lần đo theo tư thế có bảng riêng.
- `app_user`, `user_session`, `role_permission` và `audit_log` lưu tài khoản, phiên, quyền và nhật ký. Các bảng workflow lưu quyết định và kết quả hỗ trợ theo lượt.
- Nhãn như `v2.1` nhận diện phiên bản biểu mẫu. Cấu trúc dữ liệu được kế thừa từ bản gốc khi tạo bản nháp. Lượt khám hiện có vẫn gắn với ID phiên bản ban đầu.

[ERD](architecture/architecture.md#erd-hồ-sơ-lượt-khám-và-biểu-mẫu) · [Schema SQL](../../../src/database/init.sql) · [SRS](SRS-v1.0.md)
