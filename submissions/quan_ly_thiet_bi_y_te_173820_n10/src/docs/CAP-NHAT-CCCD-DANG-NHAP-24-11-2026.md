# Cập nhật giao diện đăng nhập và CCCD — 24/11/2026

## Thay đổi

1. Trang **đăng nhập** có nền phía ngoài màu `#FFFFFF`, chỉ ở trang này; không đổi các trang khác.
2. Nhãn nổi khi gõ, viền nổi khi focus, con mắt hiện/ẩn mật khẩu, lỗi tiếng Việt có hiệu ứng rung, nút hiển thị trạng thái đang xác thực và dấu tích sau **xác thực API thật**. Đăng nhập vẫn dùng mã nhân viên và mật khẩu qua `/api/auth/login`, giữ nguyên chuyển trang theo vai trò và đổi mật khẩu lần đầu. Người bật **Giảm chuyển động** trên macOS sẽ không thấy hiệu ứng rung/quay.
3. **CCCD** có thể để trống khi tạo mới; Trưởng phòng VTTBYT có nút **Cập nhật CCCD** tại mọi hồ sơ, kể cả Giám đốc/Kế toán/Trưởng phòng và tài khoản khóa. Người này chỉ thấy CCCD cũ dạng `********1234`; Giám đốc thấy toàn bộ, các vai trò khác không thấy trường CCCD qua API.
4. CCCD cập nhật phải gồm **đúng 12 chữ số**, duy nhất trên **tất cả các tài khoản** (kể cả cũ hoặc bị khóa). Giữ mã nhân viên, mật khẩu, vai trò và các dữ liệu nghiệp vụ khác. Nhập trống trong biểu mẫu không thay đổi giá trị cũ. API hỗ trợ `POST/PATCH /api/users/{id}/cccd`, yêu cầu đăng nhập với vai trò `VTTB_HEAD`.
5. Dữ liệu vẫn mã hóa bằng khóa `IDENTITY_KEY` cũ; **không có migration/database schema mới**. Khi ghi, backend kiểm tra trùng bằng giải mã trong bộ nhớ và khóa giao dịch PostgreSQL, không ghi số vào audit hoặc lỗi. Cập nhật không tăng `users.version` để không làm đăng xuất tài khoản khi thông tin hồ sơ thay đổi.

## Kiểm tra chức năng sau khi cập nhật

- **Trang đăng nhập:** nền trắng bên ngoài, thẻ đăng nhập nằm giữa. Thử tab vào từng ô; nhãn đi lên, viền nổi; bấm con mắt. Nhập sai: hiện thông báo và ô rung. Nhập đúng: nút có dấu tích rồi đi tới trang phù hợp. Bật Reduce Motion trong macOS > Accessibility > Display để kiểm tra không rung.
- **Trưởng phòng:** Nhân viên > Cập nhật CCCD ở các vai trò khác nhau. Kiểm tra chỉ thấy `********xxxx`. Gõ 12 chữ số mới, lưu và tải lại. Thử 11 chữ số hoặc giá trị trùng một nhân viên khác: phải báo lỗi. Để trống và lưu: không thay đổi.
- **Giám đốc:** Nhân viên > xem CCCD đầy đủ, nhưng không có nút cập nhật CCCD (theo quyền của tài liệu mới).
- **Kế toán / VTTBYT staff / kỹ thuật viên / nhân viên phòng:** Không có quyền gọi API `POST /users/{id}/cccd` hay xem đầy đủ CCCD.
- **Thông tin đăng nhập:** Sau Trưởng phòng cập nhật CCCD của một nhân viên, mật khẩu và mã nhân viên của người đó vẫn dùng được; không cần đăng nhập lại nếu đang có phiên hoạt động.
- **Nhật ký:** thấy sự kiện `UPDATE_USER_CCCD` với người sửa, thời gian, ID tài khoản; không thấy CCCD gốc hoặc mới.

## Tệp đã chỉnh

- `frontend/src/App.jsx`
- `frontend/src/style.css`
- `frontend/src/pages/Employees.jsx`
- `backend/src/main/java/vn/toanhung/medical/AdminController.java`
- `backend/src/main/java/vn/toanhung/medical/Repositories.java`
- `backend/src/main/java/vn/toanhung/medical/Support.java`

## Lưu ý triển khai

Bản vá nhằm áp dụng lên bản macOS **đã cập nhật đến gói bổ sung 24/11**. Gói cập nhật gọi `SAO-LUU-MAC.command` trước khi chép mã nguồn và build lại. Không tự xóa cơ sở dữ liệu, tài khoản hay tệp `.env.local`.

Bước kiểm tra nguồn trong môi trường tạo gói gồm parse JSX, đọc mã tuyến API và kiểm tra script Bash. **Chưa thực hiện build Maven/React và thử với PostgreSQL thực tế trên macOS**; chỉ vận hành với dữ liệu thật sau khi test các trường hợp ở trên.
