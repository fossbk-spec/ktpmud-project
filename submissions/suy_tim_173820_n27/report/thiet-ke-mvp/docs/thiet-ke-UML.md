# Thiết kế luồng HFCARE

Nhân viên y tế tạo hồ sơ, mở lượt và ghi sinh hiệu. Sau khi gửi, lượt nằm trong hàng chờ cho đến khi bác sĩ nhận. Bác sĩ nhập dữ liệu, xem lại các trường bắt buộc rồi xác nhận. API lưu bản xác nhận và khóa lượt cho đến khi mở một bản sửa theo quyền.

Quản trị viên chọn biểu mẫu gốc và nhập số phiên bản cho bản nháp. API sao chép các phần, trường và cấu trúc dữ liệu của bản gốc. Khi phát hành, API chuyển bản đang dùng sang lưu trữ và áp dụng phiên bản mới cho các lượt tạo sau đó.

[Sequence tiếp nhận và xác nhận](architecture/architecture.md#luồng-tiếp-nhận-và-xác-nhận) · [Thiết kế dữ liệu](thiet-ke-du-lieu.md) · [OpenAPI](../../../src/api/openapi.yaml)
