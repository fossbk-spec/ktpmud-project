# Product Backlog – PinkBook Manager

Backlog này được tổng hợp từ phạm vi MVP trong README và yêu cầu trong SRS. Mức ưu tiên: **P0** bắt buộc cho luồng cốt lõi; **P1** quan trọng; **P2** mở rộng. Tiêu chí chấp nhận là điều kiện nghiệm thu đề xuất, cần đối chiếu với phiên bản triển khai cuối.

| ID | Epic / User story | Ưu tiên | Tiêu chí chấp nhận |
|---|---|---:|---|
| PB-01 | Là người dùng, tôi muốn đăng nhập/đăng xuất để truy cập đúng tài khoản | P0 | Đăng nhập đúng tạo phiên; sai thông tin không tạo phiên; đăng xuất vô hiệu phiên |
| PB-02 | Là quản lý, tôi muốn duyệt/khóa tài khoản nhân viên | P0 | Nhân viên chưa duyệt hoặc bị khóa không đăng nhập được |
| PB-03 | Là quản lý/nhân viên được cấp quyền, tôi muốn tra cứu và quản lý sách | P0 | Tìm kiếm theo mã/tên; dữ liệu lưu được; người không có quyền bị từ chối |
| PB-04 | Là quản lý, tôi muốn quản lý thể loại và giá bán | P1 | Thể loại hợp lệ được lưu; chỉ vai trò có quyền mới sửa giá |
| PB-05 | Là quản lý, tôi muốn quản lý vị trí và số lượng tồn | P0 | Tồn kho theo sách/vị trí; số lượng không âm |
| PB-06 | Là quản lý, tôi muốn nhập hàng | P0 | Phiếu nhập hợp lệ làm tăng tồn kho đúng số lượng; có thể truy vết giao dịch |
| PB-07 | Là nhân viên được phép, tôi muốn tạo hóa đơn bán tại quầy | P0 | Không bán vượt tồn; giao dịch thành công trừ tồn; lỗi thì không ghi nhận dở dang |
| PB-08 | Là khách hàng, tôi muốn tạo và quản lý giỏ hàng/đơn hàng | P1 | Giỏ hàng gắn với tài khoản; đơn lưu thông tin nhận hàng và trạng thái |
| PB-09 | Là quản lý/nhân viên, tôi muốn quản lý hồ sơ khách hàng | P1 | Tra cứu/cập nhật hồ sơ; không cho trùng số điện thoại |
| PB-10 | Là khách thành viên, tôi muốn tích lũy điểm khi mua hàng đủ điều kiện | P1 | Điểm được tính theo quy tắc đã cấu hình/hiện thực và gắn đúng khách |
| PB-11 | Là quản lý, tôi muốn phân ca cho nhân viên | P1 | Ca hợp lệ gắn đúng nhân viên/ngày; không tạo ca trùng theo khóa nghiệp vụ |
| PB-12 | Là nhân viên, tôi muốn chấm công vào/ra | P1 | Chỉ nhân viên chấm công cho ca của mình; lưu thời điểm vào/ra |
| PB-13 | Là quản lý, tôi muốn xem thống kê | P1 | Chỉ số hiển thị theo khoảng thời gian và dữ liệu nguồn; quyền được kiểm tra |
| PB-14 | Là quản lý, tôi muốn sao lưu/khôi phục dữ liệu | P2 | Bản sao lưu có thể khôi phục trong môi trường thử nghiệm |
| PB-15 | Là nhóm phát triển, tôi muốn có kiểm thử tự động và hướng dẫn chạy | P0 | `npm test` chạy được trên môi trường Node phù hợp; README mô tả đúng lệnh |

## Definition of Done
- Mã nguồn được review và đặt đúng nhánh.
- Không commit bí mật hoặc dữ liệu cá nhân.
- Có tiêu chí chấp nhận và ít nhất một ca kiểm thử liên quan.
- Kết quả kiểm thử được ghi trung thực; không đánh dấu Passed khi chưa chạy trên commit tương ứng.
- Tài liệu được cập nhật cùng thay đổi chức năng.
