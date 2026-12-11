# Nâng cấp hệ thống – bản 11/2026

Dựa trên tài liệu **Nâng cấp hệ thống.docx** (3 trang). Không dùng Docker; React + Spring Boot + PostgreSQL, giữ nguyên các module nghiệp vụ của bản cũ.

## 8 nội dung đã sửa

1. **Bố cục đổi mật khẩu**: trường hiện tại nằm giữa hàng đầu; trường mới và xác nhận ở hai cột bên dưới. Trên màn hình hẹp tự xếp dọc. Nút con mắt vẫn có ở cả ba ô.
2. **Xóa chú thích chứa tên tài khoản** trên màn hình đổi mật khẩu lần đầu (ví dụ `Tài khoản truongphong001…`). Không hiển thị mã tài khoản dạng lời nhắc ở đây.
3. **Xóa mô tả dưới tiêu đề trang** trên toàn bộ các module bằng cách thay đổi component `Page` chung. Không xóa nội dung nghiệp vụ hoặc hướng dẫn trong các form chi tiết.
4. **Màu trạng thái/phê duyệt**: `Đã duyệt`, `Hoàn tất`, `Đã nhận`, nút duyệt/cấp quyền/xác nhận có màu xanh lá; `Từ chối` màu đỏ; `Chờ duyệt` màu vàng để không nhầm với đã duyệt.
5. **Ảnh đại diện**: hiển thị cạnh tên người dùng trên thanh trên cùng, trong hồ sơ và danh sách nhân viên. Giám đốc/Trưởng phòng VTTBYT được cập nhật ảnh trong phần Nhân viên theo phạm vi quyền. Chỉ JPEG/PNG ≤2 MB, tối đa 2048 × 2048. Ảnh và metadata được lưu trong **PostgreSQL** để theo bản sao lưu database; GET/POST đều phải xác thực và kiểm tra quyền.
6. **Menu trái xanh lá đậm**, mục đang chọn làm nổi bật; vẫn hỗ trợ menu trượt trên di động.
7. **Mật khẩu ban đầu nhân viên tối thiểu 4 ký tự**, bao gồm cấp mới và cấp lại; bắt buộc đổi sang mật khẩu **ít nhất 12 ký tự** trước khi truy cập nghiệp vụ. Bổ sung tạm khóa đăng nhập 15 phút sau 5 lần sai liên tiếp cho mỗi mã nhân viên. **Tài khoản Giám đốc tạo lần đầu bởi script vẫn phải có mật khẩu ít nhất 12 ký tự** để bảo vệ quá trình khởi tạo.
8. **Tự điền theo phê duyệt**: khi Trưởng phòng chọn một mã tuyển dụng đã được Giám đốc duyệt và chưa sử dụng, các trường mã nhân viên, họ tên, chức danh, vai trò tự điền và chỉ đọc. Server tiếp tục đối chiếu dữ liệu này với phiếu đã duyệt khi tạo tài khoản.

## Nâng cấp dữ liệu

Flyway chạy migration `V2__staff_avatars.sql`, chỉ thêm cột `users.avatar_version` và bảng `user_avatars`. **Không xóa/tạo lại user, thiết bị, vật tư, phân công, phiếu, lịch sử, khóa mã hóa hay dữ liệu đang có.** Không có mật khẩu mẫu hoặc phòng/nhân viên mẫu được thêm vào.

Tệp `.env.local`, thư mục `data/secure-uploads/`, database, ảnh và nhật ký được giữ nguyên. Ảnh đại diện nằm trong PostgreSQL, backup database sẽ chứa cả ảnh.

## Kiểm thử sau nâng cấp (phải thực hiện trên máy thật)

- [ ] Chạy cài đặt lại bằng `bash CAI-DAT-MAC.command`, xem Flyway V2 hoàn tất, rồi chạy `bash CHAY-MAC.command`.
- [ ] Đăng nhập bằng tài khoản cũ: vẫn vào được, giữ nguyên dữ liệu, menu phù hợp vai trò.
- [ ] Đăng nhập nhân viên cấp tạm với mật khẩu 4 ký tự, chỉ được đổi mật khẩu; mật khẩu mới 11 ký tự phải bị từ chối, 12+ ký tự hợp lệ.
- [ ] Nhập sai 5 lần, xác nhận bị chặn tạm thời (không thử khóa tài khoản đang làm việc thật).
- [ ] Đổi mật khẩu: đúng bố cục desktop và mobile; nút mắt hiện/ẩn đúng giá trị.
- [ ] Không còn dòng chú thích ngay dưới tiêu đề các trang và dòng nhắc `Tài khoản ...` ở màn đổi mật khẩu lần đầu.
- [ ] Tải JPEG/PNG hợp lệ và thử file quá 2 MB/định dạng khác; kiểm tra ảnh cạnh tên và ở danh sách.
- [ ] Nhân viên thường không thể gọi API upload ảnh của người khác; Giám đốc/Trưởng phòng có quyền theo vai trò.
- [ ] Tạo phiếu tuyển dụng → Giám đốc duyệt → Trưởng phòng chọn phiếu → các ô mã, họ tên, chức danh, vai trò điền sẵn → tạo nhân viên.
- [ ] Phiếu chưa duyệt/từ chối/đã dùng không xuất hiện trong danh sách chọn; API từ chối dữ liệu bị sửa sai.
- [ ] Phê duyệt, từ chối, sửa chữa, cấp vật tư và báo cáo Excel vẫn hoạt động với vai trò liên quan.

> Trong môi trường tạo bản phát hành này, mã frontend đã qua kiểm tra cú pháp JSX và CSS; shell script đã qua `bash -n`. **Chưa thể chạy npm build/Maven tests/PostgreSQL tích hợp** vì môi trường kiểm tra không tải được dependency. Cần chạy checklist trên macOS trước khi dùng dữ liệu thật.
