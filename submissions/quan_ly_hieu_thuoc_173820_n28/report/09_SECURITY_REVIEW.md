# SECURITY REVIEW — HIỆN TRẠNG THEO BÁO CÁO ĐỒ ÁN

## 1. Phạm vi và căn cứ
Rà soát tài liệu bảo mật của ứng dụng desktop Java Swing + JDBC + SQL Server. Nội dung dưới đây phản ánh **hiện trạng được mô tả trong mục 3.3 của báo cáo đồ án và bảng kiểm thử 3.1**, không phải xác nhận đã khắc phục các rủi ro. Đây không phải penetration test.

## 2. Hiện trạng được báo cáo ghi nhận

| Hạng mục | Hiện trạng | Bằng chứng / giới hạn |
|---|---|---|
| Đăng nhập và phân quyền | Có `Auth.user`, `Auth.isAdmin()`; vai trò Admin/Nhân viên được dùng để ẩn/khóa chức năng quản trị trên giao diện Swing | TC-02 kiểm tra tài khoản nhân viên và chức năng quản trị bị ẩn/khóa. Chưa có bằng chứng kiểm soát quyền độc lập ở tầng DAO/service. |
| SQL injection | Các câu lệnh truy vấn/cập nhật tài khoản trong `TaiKhoanDAO` dùng `PreparedStatement` tham số hóa | Báo cáo mục 3.3; không suy rộng kết luận này thành mọi câu truy vấn trong toàn bộ ứng dụng nếu chưa rà mã nguồn. |
| Mật khẩu | Mật khẩu lưu và đối chiếu trực tiếp dưới dạng chuỗi trong bảng `TaiKhoan`; chưa băm | Báo cáo mục 3.3. Đây là rủi ro cần ưu tiên khắc phục. |
| Thông tin kết nối CSDL | Chuỗi kết nối và thông tin đăng nhập SQL Server Pharmacy đặt trực tiếp trong `DatabaseConnect.getConnection()` | Báo cáo mục 3.3. Không đưa credential thật vào hồ sơ hoặc repository. |
| Kiểm tra phiên đăng nhập | `Auth.isAdmin()` có kiểm tra `Auth.user != null` (đối chiếu mã nguồn `utils/Auth.java`); quyền chỉ chặn ở giao diện, DAO không kiểm tra vai trò | `utils/Auth.java`. |
| Giới hạn đăng nhập sai | Chưa giới hạn số lần đăng nhập sai | Báo cáo mục 3.3. |
| Audit log | Chưa có audit log | Báo cáo mục 3.3. |
| Sao lưu | Chưa có sao lưu tự động định kỳ; hiện backup thủ công trên SQL Server | Báo cáo mục 3.3. TC-37 chỉ xác nhận dữ liệu còn sau khi đóng/mở ứng dụng, không chứng minh đã diễn tập backup/restore. |
| Xử lý mất kết nối | Ứng dụng thông báo lỗi và không văng khi mất kết nối | TC-36. |

## 3. Kết quả kiểm thử liên quan trong báo cáo
- **TC-02:** đăng nhập bằng tài khoản nhân viên; các chức năng chỉ dành cho quản lý bị ẩn/khóa.
- **TC-03:** nhập đúng tên đăng nhập nhưng sai mật khẩu; hệ thống báo lỗi và chặn đăng nhập. TC-03 không phải test phân quyền.
- **TC-36:** tắt dịch vụ SQL Server rồi thao tác lưu; ứng dụng bắt ngoại lệ và giữ ổn định.
- **TC-37:** lập hóa đơn, đóng và mở lại ứng dụng; dữ liệu vẫn còn. Đây là kiểm tra tính bền dữ liệu, không phải kiểm thử quy trình sao lưu/khôi phục.

## 4. Rủi ro còn tồn tại và khuyến nghị
1. **Cao – Mật khẩu plaintext:** chuyển sang thuật toán băm mật khẩu chuyên dụng có salt (ví dụ BCrypt hoặc Argon2id), cập nhật luồng tạo/đổi/đăng nhập và có kế hoạch migrate dữ liệu cũ.
2. **Cao – Credential hard-code:** chuyển chuỗi kết nối và thông tin đăng nhập DB sang cấu hình cục bộ ngoài repository; không commit bí mật.
3. **Cao – Phân quyền chỉ ở UI:** kiểm tra quyền tại tầng xử lý dữ liệu/DAO hoặc service trước thao tác nhạy cảm; không coi ẩn nút là biện pháp bảo vệ đầy đủ.
4. **Trung bình – Phiên đăng nhập:** kiểm tra vai trò ở tầng DAO/service (kiểm tra null trong `Auth.isAdmin()` đã có).
5. **Trung bình – Brute force:** giới hạn số lần đăng nhập sai và thời gian khóa phù hợp.
6. **Trung bình – Truy vết:** bổ sung audit log cho thao tác quan trọng, không ghi mật khẩu/credential.
7. **Cao – Khôi phục dữ liệu:** thiết lập lịch backup và kiểm thử restore định kỳ; lưu bằng chứng thời điểm và kết quả.

## 5. Kết luận
Theo báo cáo đồ án, ứng dụng đã có kiểm soát chức năng quản trị ở giao diện, sử dụng `PreparedStatement` trong `TaiKhoanDAO` và xử lý lỗi mất kết nối. Tuy nhiên, mật khẩu chưa băm, credential CSDL còn hard-code, chưa có giới hạn đăng nhập sai, audit log và backup tự động. Vì vậy **không được mô tả các hạng mục này là đã hoàn thành** trong README, backlog hoặc phiếu bảo mật cho đến khi có mã nguồn và minh chứng kiểm thử xác nhận.
