# Checklist kiểm thử nghiệp vụ (bản macOS không Docker)

Trước tiên chạy trình cài đặt, khởi động bằng `CHAY-MAC.command` và kiểm tra `http://localhost:8080`. Mỗi mục nên được kiểm tra qua UI và qua API để xác nhận kiểm soát quyền ở backend. Sử dụng **dữ liệu kiểm thử trong CSDL thử nghiệm riêng**; không tạo dữ liệu giả trong môi trường bàn giao.

- [ ] Cài đặt bằng script, kiểm tra React được phục vụ qua Spring Boot tại `http://localhost:8080`; các URL `/#/devices`, `/#/rooms` mở được sau khi đăng nhập.
- [ ] Khởi động lại bằng script không yêu cầu chạy Docker/Nginx/Vite, không xóa CSDL/tệp đã tải.
- [ ] CSDL trống tạo **chỉ 1** tài khoản Giám đốc; lần đầu bắt buộc đổi mật khẩu; khởi động lại không sinh thêm tài khoản.
- [ ] Giám đốc đăng nhập, tạo Kế toán và Trưởng phòng VTTBYT. Mã nhân viên trùng / đã khóa không được tái sử dụng.
- [ ] Trưởng phòng tạo phòng, ca, gửi yêu cầu tuyển nhân viên; khi chưa phê duyệt không thể tạo; khi đã phê duyệt chỉ dùng một lần.
- [ ] Trưởng phòng tạo phân công chính; thử hai khoảng thời gian trùng nhau phải bị từ chối.
- [ ] Nhân viên phòng gửi yêu cầu hỗ trợ phòng khác; trước duyệt không thấy dữ liệu phòng đó; sau duyệt được đúng khoảng thời gian; hết hạn mất quyền.
- [ ] Kế toán đối chiếu chứng từ thiết bị; VTTBYT không thể nhận vượt số lượng xác nhận (thử hai yêu cầu đồng thời).
- [ ] Tạo thiết bị tại kho; điều chuyển sang phòng; mở lịch sử thấy nơi đi/đến, người ghi, thời gian và lý do.
- [ ] Tải lên tệp PDF/JPG/DOCX được phép; nhân viên không có quyền không tải được; tệp HTML/SVG phải bị từ chối.
- [ ] Tạo lô vật tư nhập tồn đầu; không cho nhập âm, lô trùng; tồn kho đúng theo vị trí.
- [ ] Phòng yêu cầu 50 đơn vị; đề xuất 2 lô; Trưởng phòng duyệt 40; xuất 35; phòng xác nhận 30: tồn kho giảm 35, tồn phòng tăng 30, hàng chờ nhận 5.
- [ ] Dùng vật tư cùng ca hai lần: lần đầu 10, sửa thành 12, hệ thống chỉ giảm tổng cộng 12 (không giảm thêm 12).
- [ ] Kết thúc ca, gọi API ghi dùng phải bị chặn; gửi yêu cầu sửa có lý do, Trưởng phòng duyệt, số cũ/mới có trong nhật ký.
- [ ] Thử ghi lô không đủ tồn tại phòng phải bị từ chối; thử số lượng âm phải bị từ chối.
- [ ] Báo hỏng thiết bị, đánh dấu khẩn: phiếu ưu tiên trên danh sách; VTTBYT đề xuất, Trưởng phòng duyệt, VTTBYT giao, kỹ thuật làm, phòng xác nhận.
- [ ] Thiết lập chu kỳ bảo dưỡng/kiểm định, phân công kỹ thuật, hoàn tất; sự kiện và hạn tiếp theo được ghi trong thiết bị.
- [ ] Xuất Excel với Giám đốc có quyền xem CCCD và chi phí; xuất với Kế toán không có CCCD; với VTTBYT không có CCCD/chi phí; kỹ thuật chỉ được xuất dữ liệu được giao khi được cấp quyền.
- [ ] Khóa tài khoản nghỉ việc và xác nhận không đăng nhập được; các phiếu/ca/nhật ký lịch sử không biến mất.
- [ ] Thử đăng nhập / xem / sửa / xuất ngoài vai trò bằng `curl` trực tiếp, không dựa vào trạng thái nút trên giao diện.
- [ ] Kiểm tra desktop, tablet và điện thoại (320px/375px/768px/1440px), menu, biểu mẫu, bảng cuộn ngang, tệp tải về.
- [ ] Khôi phục thử backup CSDL + tệp đính kèm + khóa CCCD trên môi trường thử riêng.


## Kiểm thử phần nâng cấp 11/2026

Xem đầy đủ danh sách ở `NANG-CAP-11-2026.md`. Trọng tâm là giữ dữ liệu khi Flyway V2 chạy, tải/hiển thị ảnh có quyền, mật khẩu cấp tạm 4 ký tự buộc đổi 12 ký tự, tự điền thông tin đã duyệt, màu trạng thái rõ và responsive.


---
## Kiểm thử đợt sửa đổi 23/11/2026

Thực hiện đủ checklist trong `SUA-DOI-11-2026.md`: phân nhiều ca không trùng (cả qua đêm), đồng nghiệp cùng phòng, chỉ xem số vật tư tiêu hao hôm nay theo phòng, quyền 403 với API tồn kho, hỗ trợ theo ngày, màu nút và giao diện sidebar.

## Checklist bổ sung 24/11/2026

- [ ] Nút Xem chi tiết / Xử lý đỏ, Đang sử dụng xanh; thao tác Khóa phòng và Kết thúc dạng ô van đỏ.
- [ ] Trang đăng nhập nền tối Catppuccin; Duyệt/Từ chối cách nhau, menu responsive.
- [ ] Lọc đồng thời phòng và ca; kết thúc phân công qua hộp thoại Quay lại / Đồng ý.
- [ ] Chọn khu vực gợi ý hoặc nhập khu vực mới khi thêm phòng.
- [ ] Hai danh mục mặt hàng/lô cuộn dọc và ngang với hơn bốn dòng.
- [ ] Giới tính xuất hiện trên form nhân sự, hồ sơ tài khoản và danh sách đồng nghiệp; dữ liệu cũ có thể cập nhật.
- [ ] Nhân viên phòng khám chỉ xem số vật tư theo lô/phòng thuộc quyền trên ngày hôm nay/quá khứ, không gọi API kho.
- [ ] Đầu ngày = cuối ngày trước, ngoại trừ giao dịch mới; 80 + 50 − 40 = 90.
- [ ] Trang Vật tư tiêu hao giữ ghi dùng và xin sửa ca đóng nhưng bỏ bảng nhật ký trùng lặp.
