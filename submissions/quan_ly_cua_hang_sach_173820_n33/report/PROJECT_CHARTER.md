# Project Charter – PinkBook Manager

## 1. Thông tin dự án
- **Tên:** PinkBook Manager – Hệ thống quản lý cửa hàng sách.
- **Mã bài:** CS-11 – `quan_ly_cua_hang_sach`.
- **Mục tiêu:** xây dựng ứng dụng web hỗ trợ cửa hàng sách quản lý sách, tồn kho, nhập hàng, bán hàng, khách hàng/thành viên, nhân viên, ca làm và thống kê.
- **Người dùng chính:** chủ cửa hàng/quản lý và nhân viên; khách hàng là đối tượng có hồ sơ thành viên hoặc tài khoản mua hàng tùy luồng nghiệp vụ.

## 2. Bối cảnh và vấn đề
Quản lý bằng sổ sách hoặc bảng tính rời rạc khiến việc tra cứu sách, theo dõi tồn kho, kiểm soát giao dịch và tổng hợp hoạt động mất thời gian, dễ sai lệch. Dự án tập trung dữ liệu nghiệp vụ vào một ứng dụng web thống nhất.

## 3. Mục tiêu có thể nghiệm thu
1. Người dùng có thể đăng nhập/đăng xuất và hệ thống phân biệt vai trò.
2. Người có quyền có thể quản lý danh mục sách, thể loại và giá.
3. Hệ thống ghi nhận nhập kho và bán tại quầy, cập nhật số lượng tồn.
4. Hệ thống quản lý khách hàng/thành viên và điểm tích lũy theo nghiệp vụ hiện thực.
5. Chủ cửa hàng quản lý tài khoản nhân viên, phân ca; nhân viên thực hiện chấm công.
6. Người dùng được cấp quyền có thể xem dữ liệu thống kê phù hợp.
7. Có tài liệu cài đặt, kiểm thử và mã nguồn để bàn giao.

## 4. Phạm vi MVP
**Trong phạm vi**
- Xác thực, phiên đăng nhập, vai trò và quyền.
- Quản lý sách, thể loại, giá và vị trí/kho.
- Nhập hàng, bán hàng tại quầy, hóa đơn/đơn hàng và cập nhật tồn kho.
- Quản lý khách hàng/thành viên, điểm tích lũy.
- Quản lý nhân viên, ca làm và chấm công.
- Thống kê và nhật ký thao tác ở mức ứng dụng.

**Ngoài phạm vi MVP**
- Đồng bộ nhiều chi nhánh theo thời gian thực.
- Tích hợp thiết bị/máy quét mã vạch chuyên dụng.
- Cổng thanh toán trực tuyến và hệ thống giao vận độc lập.
- Kế toán, hóa đơn điện tử và ERP chuyên sâu.

## 5. Các bên liên quan và trách nhiệm
- **Chủ cửa hàng/quản lý:** sử dụng nghiệp vụ quản trị, duyệt nhân viên, quản lý kho và theo dõi hoạt động.
- **Nhân viên:** thực hiện các thao tác được cấp quyền như tra cứu, bán hàng và chấm công.
- **Nhóm phát triển:** phân tích yêu cầu, thiết kế, lập trình, kiểm thử, viết tài liệu và bàn giao.
- **Giảng viên:** đánh giá mức đáp ứng yêu cầu học phần và chất lượng hồ sơ.

## 6. Giả định và ràng buộc
- Ứng dụng web chạy bằng Node.js `>=22.12.0`; frontend React/Vite, backend Express.
- Cơ sở dữ liệu mặc định PGlite; có thể cấu hình PostgreSQL qua `DATABASE_URL`.
- Dữ liệu demo là dữ liệu tổng hợp, không đại diện khách hàng thật.
- Các tiêu chí hiệu năng và khả năng mở rộng cần được đánh giá trong môi trường triển khai cụ thể.

## 7. Rủi ro chính
| Rủi ro | Tác động | Biện pháp |
|---|---|---|
| Dữ liệu kho không nhất quán | Sai tồn kho, ảnh hưởng bán hàng | Giao dịch nguyên tử, ràng buộc số lượng không âm, kiểm thử luồng nhập/bán |
| Phân quyền sai | Người dùng truy cập vượt quyền | Kiểm tra quyền ở backend và kiểm thử từng vai trò |
| Môi trường triển khai khác local | Ứng dụng không khởi động hoặc lỗi kết nối DB | Tách cấu hình môi trường, kiểm thử build và smoke test trên môi trường đích |
| Tài liệu lệch mã nguồn | Khó nghiệm thu/bảo trì | Đối chiếu tài liệu với source trước mỗi lần bàn giao |

## 8. Tiêu chí hoàn thành
MVP được xem là sẵn sàng bàn giao khi các luồng cốt lõi hoạt động, kiểm thử trên commit bàn giao đã chạy và lưu bằng chứng, hướng dẫn cài đặt rõ ràng, không chứa bí mật/dữ liệu cá nhân trong repository. Các chức năng chưa có bằng chứng phải được ghi rõ là chưa xác minh.
