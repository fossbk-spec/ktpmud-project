# DECISIONS — Nhóm N28 · Quản lý hiệu thuốc

> Ghi nhận hồi cứu ngày 19/12/2026 từ báo cáo, README, schema và mã nguồn; không phải biên bản họp tại thời điểm ra quyết định.

## ADR-001 — Cắt hồ sơ bệnh nhân và đăng ký VIP
- **Trạng thái:** đã áp dụng.
- **Quyết định:** KhachHang chỉ giữ maKhachHang, tenKhachHang, sdt, ghiChu; tuổi, diễn biến bệnh, cách dùng thuốc và VIP chuyển sang chưa làm.
- **Lý do:** FR-04 ưu tiên Trung bình; ưu tiên hoàn thành FR Cao.
- **Tác động:** FR-04 đáp ứng một phần; chủ tiệm vẫn phải ghi tay thông tin bệnh.
- **Căn cứ:** README và schema trong database_pharmarcy.sql.

## ADR-002 — Hai vai trò Admin / Nhân viên
- **Trạng thái:** đã áp dụng.
- **Quyết định:** thêm TaiKhoan.vaiTro; Auth.isAdmin() ẩn Tài khoản/Báo cáo và khóa nút Xóa ở một số màn hình.
- **Tác động:** kiểm soát ở UI; chưa có bằng chứng kiểm tra độc lập tại DAO/service.
- **Căn cứ:** utils/Auth.java, script SQL, TC-02.

## ADR-003 — Một hạn dùng cho mỗi mã thuốc
- **Trạng thái:** đã áp dụng, ghi nhận hạn chế.
- **Quyết định:** Thuoc.hanSD và donGiaNhap bị ghi đè khi nhập.
- **Tác động:** nhập lô mới có hạn xa hơn có thể làm mất dấu hạn của lô cũ còn tồn.
- **Hướng sửa:** bảng LoThuoc(maLo, maThuoc, hanSD, soLuongCon, donGiaNhap).

## ADR-004 — JDBC trực tiếp, không có tầng API
- **Trạng thái:** đã áp dụng.
- **Quyết định:** ứng dụng desktop gọi DAO → JDBC → SQL Server; không REST/OpenAPI.
- **Lý do:** một máy, một cửa hàng.
- **Tác động:** muốn hỗ trợ nhiều máy/chi nhánh phải dựng tầng dịch vụ.

## ADR-005 — Ghi nhận nợ bảo mật
- **Trạng thái:** cần khắc phục.
- **Căn cứ:** báo cáo đồ án mục 3.3 và Security Review.
- **Hiện trạng:** mật khẩu plaintext; chuỗi kết nối và thông tin đăng nhập SQL Server trong DatabaseConnect.getConnection(); chưa giới hạn đăng nhập sai; chưa có audit log; backup thủ công, chưa có lịch tự động.
- **Quyết định hồ sơ:** mô tả đúng hạn chế; chỉ chuyển sang hoàn thành khi có thay đổi mã và bằng chứng kiểm thử/khôi phục tương ứng.
