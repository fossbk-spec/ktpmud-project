# User Stories — ThamThuoc

> ThamThuoc v1.0 — Nhóm 6 (202414334, 202414030). Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

## Danh sách và tiêu chí chấp nhận
| ID | Tên | User story | Acceptance criteria |
| --- | --- | --- | --- |
| US01 | Tra cứu | Là người dùng, tôi muốn tìm thuốc theo tên để tiếp cận thông tin. | Có thể tìm thuốc theo tên; phản hồi rõ khi không thực hiện được. |
| US02 | Chi tiết | Là người dùng, tôi muốn xem thông tin thuốc để đọc thông tin tham khảo. | Có thể xem thông tin thuốc; phản hồi rõ khi không thực hiện được. |
| US03 | Bao bì | Là người dùng, tôi muốn tải ảnh bao bì để tìm tên thuốc. | Có thể tải ảnh bao bì; phản hồi rõ khi không thực hiện được. |
| US04 | Cùng hoạt chất | Là người dùng, tôi muốn xem sản phẩm cùng hoạt chất để tham khảo danh mục. | Có thể xem sản phẩm cùng hoạt chất; phản hồi rõ khi không thực hiện được. |
| US05 | Quét đơn | Là người dùng, tôi muốn tải ảnh đơn để trích xuất danh sách. | Có thể tải ảnh đơn; phản hồi rõ khi không thực hiện được. |
| US06 | Nhập tay | Là người dùng, tôi muốn nhập đơn thủ công để không phụ thuộc ảnh. | Có thể nhập đơn thủ công; phản hồi rõ khi không thực hiện được. |
| US07 | Tương tác | Là người dùng, tôi muốn kiểm tra tương tác để nhận cảnh báo. | Có thể kiểm tra tương tác; phản hồi rõ khi không thực hiện được. |
| US08 | Hồ sơ | Là người dùng, tôi muốn tạo hồ sơ để tổ chức đơn. | Có thể tạo hồ sơ; phản hồi rõ khi không thực hiện được. |
| US09 | Lịch sử | Là người dùng, tôi muốn xem lịch sử để tra cứu lại. | Có thể xem lịch sử; phản hồi rõ khi không thực hiện được. |
| US10 | Gợi ý | Là người dùng, tôi muốn nhận gợi ý tên để giảm nhập sai. | Có thể nhận gợi ý tên; phản hồi rõ khi không thực hiện được. |
| US11 | Xác nhận | Là người dùng, tôi muốn xác nhận tên thuốc để giảm sai đối chiếu. | Có thể xác nhận tên thuốc; phản hồi rõ khi không thực hiện được. |
| US12 | Chọn sản phẩm | Là người dùng, tôi muốn chọn ứng viên để tránh tự gán sai hãng. | Có thể chọn ứng viên; phản hồi rõ khi không thực hiện được. |
| US13 | Hoạt chất | Là người dùng, tôi muốn xác nhận hoạt chất để kiểm tra dữ liệu. | Có thể xác nhận hoạt chất; phản hồi rõ khi không thực hiện được. |
| US14 | Sửa đơn | Là người dùng, tôi muốn sửa thông tin thuốc để đính chính OCR. | Có thể sửa thông tin thuốc; phản hồi rõ khi không thực hiện được. |
| US15 | Phân tích lại | Là người dùng, tôi muốn chạy lại phân tích để cập nhật cảnh báo. | Có thể chạy lại phân tích; phản hồi rõ khi không thực hiện được. |
| US16 | Nhiều đơn | Là người dùng, tôi muốn chọn nhiều đơn để kiểm tra tương tác chéo. | Có thể chọn nhiều đơn; phản hồi rõ khi không thực hiện được. |
| US17 | Đổi tên | Là người dùng, tôi muốn đổi tên hồ sơ để dễ phân biệt. | Có thể đổi tên hồ sơ; phản hồi rõ khi không thực hiện được. |
| US18 | Gán đơn | Là người dùng, tôi muốn gán đơn vào hồ sơ để quản lý tập trung. | Có thể gán đơn vào hồ sơ; phản hồi rõ khi không thực hiện được. |
| US19 | Xóa lịch sử | Là người dùng, tôi muốn xóa bản ghi để quản lý lịch sử. | Có thể xóa bản ghi; phản hồi rõ khi không thực hiện được. |
| US20 | Lỗi | Là người dùng, tôi muốn nhận thông báo lỗi để biết cách thử lại. | Có thể nhận thông báo lỗi; phản hồi rõ khi không thực hiện được. |

## INVEST
Independent: tách theo mục tiêu; Negotiable: chi tiết UI có thể điều chỉnh; Valuable: mỗi story có lợi ích; Estimable: phạm vi đủ rõ; Small: chia theo thao tác; Testable: có tiêu chí chấp nhận và BDD. Các story phụ thuộc dữ liệu/đơn đã tạo cần fixture kiểm thử riêng.

Xem [BDD](BDD_Scenarios.md).
