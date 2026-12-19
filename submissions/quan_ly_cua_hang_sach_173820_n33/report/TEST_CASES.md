# Test Cases – PinkBook Manager

**Lưu ý trạng thái:** bảng này là bộ ca kiểm thử nghiệm thu. Chỉ những ca có kết quả chạy và log gắn với commit cụ thể mới được xem là đã Passed. `tests/runtime.test.js` hiện có luồng kiểm thử tích hợp đăng nhập, duyệt nhân viên, phân ca/chấm công, tạo/cập nhật khách hàng, tạo sách, nhập kho, bán hàng và kiểm tra tồn/điểm; cần chạy lại trên commit bàn giao và lưu log.

| ID | Phân hệ | Tiền điều kiện / dữ liệu | Các bước | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|---|
| TC-01 | Đăng nhập | Tài khoản hợp lệ đã active | Gửi POST /api/login đúng thông tin | HTTP 200, có cookie session, trả đúng vai trò | Có trong runtime test; chạy lại commit cuối |
| TC-02 | Đăng nhập | Sai mật khẩu hoặc tài khoản chưa duyệt | Đăng nhập | Không tạo phiên; trả lỗi 401/403 phù hợp | Có một phần trong runtime test; bổ sung sai mật khẩu |
| TC-03 | Phân quyền | Đăng nhập nhân viên | Gọi action chỉ owner được phép (ví dụ price.save) | Backend từ chối HTTP 403; dữ liệu không đổi | Cần chạy và lưu log |
| TC-04 | Quản lý nhân viên | Tài khoản nhân viên mới | Đăng ký, thử đăng nhập trước duyệt, owner duyệt, đăng nhập lại | Trước duyệt bị từ chối; sau duyệt đăng nhập được | Có trong runtime test; chạy lại |
| TC-05 | Quản lý sách | Owner và danh mục hợp lệ | Tạo sách mới qua product.save | Sách được lưu và xuất hiện trong state | Có trong runtime test; chạy lại |
| TC-06 | Thể loại | Owner | Tạo/cập nhật thể loại hợp lệ | Thể loại lưu đúng; dữ liệu không hợp lệ bị từ chối | Cần chạy |
| TC-07 | Giá sách | Owner và nhân viên | Owner cập nhật giá; nhân viên gọi cùng action | Owner thành công; nhân viên bị từ chối | Có kiểm tra owner trong runtime test; kiểm tra âm cần chạy |
| TC-08 | Nhập kho | Sách active, vị trí kho tồn tại | Ghi nhận nhập số lượng N | Tồn kho tăng đúng N | Có trong runtime test; chạy lại |
| TC-09 | Bán vượt tồn | Sách có tồn thấp hơn số lượng đặt | Bán số lượng lớn hơn tồn khả dụng | Backend từ chối, tồn không âm, không phát sinh giao dịch dở dang | Cần chạy |
| TC-10 | Bán hàng | Sách có tồn đủ | Thực hiện pos.sale | Hóa đơn tạo thành công, tồn giảm đúng số lượng | Có trong runtime test; chạy lại |
| TC-11 | Hủy hóa đơn | Hóa đơn ở trạng thái có thể hủy theo nghiệp vụ | Thực hiện thao tác hủy từ giao diện/API hiện hành | Trạng thái và tồn kho được xử lý nhất quán theo thiết kế | Cần xác minh luồng hiện hành; không đánh dấu đạt trước khi chạy |
| TC-12 | Khách hàng | Hồ sơ khách hợp lệ | Tạo và cập nhật customer.save | Hồ sơ lưu đúng; số điện thoại trùng bị từ chối | Có trong runtime test; chạy lại |
| TC-13 | Điểm thành viên | Khách thành viên có giao dịch đủ điều kiện | Bán hàng và kiểm tra customer_points | Điểm phát sinh đúng quy tắc hiện thực; gắn đúng khách | Có kiểm tra điểm phát sinh trong runtime test; trường hợp đổi điểm cần chạy |
| TC-14 | Chấm công | Nhân viên active, ca hợp lệ trong ngày | Owner phân ca; nhân viên chấm công vào/ra | Lịch hiển thị đúng; check_in/check_out được lưu | Có trong runtime test; chạy lại |
| TC-15 | Thống kê | Có giao dịch và dữ liệu kho | Mở báo cáo, đối chiếu số liệu nguồn | Tổng số liệu khớp dữ liệu giao dịch trong khoảng lọc | Cần chạy |
| TC-16 | Sao lưu/khôi phục | Database thử nghiệm có dữ liệu tổng hợp | Backup, tạo DB đích, restore và đối chiếu | Dữ liệu sau khôi phục khớp bản sao lưu | Cần chạy |

## Mẫu ghi nhận kết quả chạy
- Commit SHA:
- Ngày/giờ:
- Node.js:
- Hệ điều hành:
- Lệnh:
- Kết quả tổng: Passed / Failed / Skipped
- Log hoặc ảnh minh chứng:
- Người thực hiện:

Không điền kết quả giả định. Cập nhật trạng thái từng ca sau khi thực thi.
