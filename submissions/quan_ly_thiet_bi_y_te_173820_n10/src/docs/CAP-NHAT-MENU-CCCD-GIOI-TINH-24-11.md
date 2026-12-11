# Gói nâng cấp Toàn Hùng: menu và thông tin nhân viên (24/11/2026)

## Phạm vi

Bản vá áp dụng cho `toan-hung-medical-macos` đã cài **cả** bản `toan-hung-macos-cap-nhat-bo-sung-24-11-2026.zip` và bản `toan-hung-macos-cap-nhat-cccd-dang-nhap-24-11-2026.zip`.

**Không** có migration cơ sở dữ liệu mới. Không thay đổi `.env.local`, tài khoản, mật khẩu, khóa mã hóa CCCD hoặc các nghiệp vụ tồn kho.

## Những thay đổi

1. **Giới tính**: `POST/PATCH /api/users/{id}/gender` vẫn kiểm tra quyền trong `AdminController`. Khi thay đổi trường hồ sơ, backend cập nhật bằng câu lệnh riêng không tăng `users.version` (version dùng để xác thực JWT); như vậy Trưởng phòng đổi thông tin chính họ không tự vô hiệu hóa phiên đăng nhập.
2. **CCCD**: giữ `POST/PATCH /api/users/{id}/cccd`, kiểm tra đủ 12 chữ số, trùng lặp bằng cách giải mã trong khóa giao dịch, chỉ Trưởng phòng chỉnh sửa, chỉ Giám đốc được đọc đầy đủ. Kiểm tra kết quả số hàng cập nhật; không đưa giá trị CCCD vào nhật ký.
3. **Xử lý phiên hết hạn**: backend phân biệt lỗi `401` (phiên không hợp lệ) và `403` (không có quyền), trả thông báo JSON tiếng Việt. Khi gặp `401`, đăng nhập lại để lấy phiên mới. Không tăng quyền người dùng.
4. **Menu trái**: giữ nguyên danh mục và điều hướng `HashRouter` + `NavLink`. Vệt đánh dấu di chuyển tới link có `aria-current="page"`. Nút thu gọn/mở rộng trên máy tính, tooltip và nhãn ARIA. Màn hình <=850px giữ kiểu menu di động. CSS chỉ giới hạn trong thanh menu, có `prefers-reduced-motion`.

Mẫu tham khảo: [Lucian UX/UI Prompt #417](https://lucianlabs.dev/uxui-prompt/#417), MIT License © 2026 Seokwoooo. Chỉ áp dụng ý tưởng chuyển động; không sao chép mã JS điều hướng giả lập.

## Phân quyền không thay đổi

- **Giám đốc**: đọc CCCD đầy đủ; cập nhật giới tính của Giám đốc, Kế toán và Trưởng phòng VTTBYT theo quyền đã có.
- **Trưởng phòng VTTBYT**: cập nhật CCCD của **mọi nhân viên** nhưng chỉ thấy số đã che; cập nhật giới tính cho chính Trưởng phòng, Nhân viên VTTBYT, Kỹ thuật và Nhân viên phòng khám theo quyền đã có.
- **Những vai trò khác**: không được cập nhật hoặc xem đầy đủ CCCD; không được gọi API thay đổi giới tính.
- Quyền các trang và nút điều hướng khác giữ nguyên; các link không được cấp quyền vẫn bị ẩn và backend vẫn chặn truy cập không hợp lệ.

## Kiểm tra trên Mac

1. Đăng nhập Trưởng phòng, mở **Nhân viên**, lưu giới tính của chính tài khoản; tải lại trang, đăng nhập vẫn hợp lệ.
2. Cập nhật giới tính cho nhân viên trực thuộc, xác nhận dữ liệu đã thay đổi sau làm mới.
3. Cập nhật CCCD bằng 12 chữ số chưa dùng; danh sách Trưởng phòng chỉ có CCCD đã che, tài khoản Giám đốc xem toàn bộ.
4. Thử CCCD 11 chữ số hoặc trùng hồ sơ khác: phải từ chối, không làm thay đổi giá trị trước đó.
5. Đăng nhập Kế toán/nhân viên, gửi yêu cầu `POST /api/users/{id}/cccd` hoặc `.../gender` bằng Developer Tools: phải nhận 403, không đổi dữ liệu.
6. Dùng menu thay đổi 3–4 trang; vệt đánh dấu chuyển theo vị trí link hiện tại. Dùng nút thu gọn, thấy icon và tooltip; bấm **Tài khoản**, **Đăng xuất** vẫn hoạt động.
7. Thử ở chiều rộng <850px: menu di động mở/đóng như bản cũ. Thử Tab/Enter và tùy chọn hệ thống Reduce Motion.

**Nếu lúc đầu vẫn hiện 401/Forbidden**: vì token cũ có thể đã bị vô hiệu từ lần cập nhật giới tính trước, hãy **Đăng xuất rồi đăng nhập lại đúng một lần** sau khi cài vá. Nếu vẫn gặp vấn đề, mở Developer Tools → Network, chụp **status + response body** của `POST /api/users/{id}/gender` hoặc `.../cccd`, xóa token/mật khẩu/CCCD khỏi ảnh trước khi gửi hỗ trợ.

## Hạn chế kiểm tra

Đã chạy kiểm tra tĩnh/cú pháp JSX và thử luồng nâng cấp mô phỏng. Chưa build và kiểm thử tích hợp thực tế với Maven, npm, PostgreSQL, macOS ở môi trường phát triển; cần chạy thử trên máy Mac trước khi dùng chính thức.
