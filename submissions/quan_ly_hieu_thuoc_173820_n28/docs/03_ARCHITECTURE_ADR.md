# KIẾN TRÚC C4/UML & ADR

## 1. C4 – System Context
```mermaid
flowchart LR
  A[Chủ nhà thuốc / Quản trị viên]
  B[Nhân viên bán hàng / Dược sĩ]
  S[Ứng dụng quản lý hiệu thuốc - Java Swing desktop]
  D[(SQL Server - CSDL Pharmacy)]
  A -->|quản lý thuốc, nhập hàng, báo cáo, tài khoản| S
  B -->|tra cứu, lập hóa đơn| S
  S -->|JDBC| D
```
Không có tích hợp cổng thanh toán, cloud, máy quét mã vạch, máy in nhiệt hay REST API ở phiên bản này.

## 2. C4 – Container / Component
```mermaid
flowchart LR
  subgraph APP[Ứng dụng desktop Java – com.pharmarcy]
    M[main: Pharmarcy]
    UI[ui: màn hình Swing + FlatLaf]
    MD[model: Thuốc, Hóa đơn, Khách hàng...]
    DAO[dao: HoaDonDAO, PhieuNhapDAO, TaiKhoanDAO...]
    UT[utils: DatabaseConnect, Auth]
  end
  M --> UI
  UI --> MD
  UI --> DAO
  DAO --> MD
  DAO --> UT
  UI --> UT
  DAO -->|JDBC, PreparedStatement| DB[(SQL Server)]
```
- UI: đăng nhập, màn hình chính, thuốc, bán hàng, khách hàng, NCC, nhập hàng, báo cáo, tài khoản.
- Model: đối tượng thực thể.
- DAO: truy cập dữ liệu; thao tác nhiều bảng dùng transaction.
- Utils: kết nối CSDL và phiên đăng nhập.
- Kiến trúc phân lớp Presentation/Business/Data; nghiệp vụ hiện nằm chủ yếu ở UI + model + DAO, chưa có service riêng.

## 3. UML – Trình tự lập hóa đơn (UC-05)
```mermaid
sequenceDiagram
  actor NV as Nhân viên
  participant UI as Màn hình Bán hàng
  participant DAO as HoaDonDAO
  participant DB as SQL Server
  NV->>UI: chọn khách, thêm thuốc + số lượng
  UI->>UI: kiểm tra SL > 0, SL <= tồn; tính thành tiền, tổng tiền
  NV->>UI: lập hóa đơn
  UI->>DAO: luuHoaDonTransaction(...)
  DAO->>DB: INSERT HoaDon; INSERT ChiTietHoaDon; UPDATE Thuoc
  alt thành công
    DAO->>DB: COMMIT
    DAO-->>UI: thành công
  else lỗi
    DAO->>DB: ROLLBACK
    DAO-->>UI: thất bại, tồn kho giữ nguyên
  end
```

## 4. ADR
Các ADR được ghi nhận hồi cứu ngày 19/12/2026 từ báo cáo, README, schema và mã nguồn; không phải biên bản họp tại thời điểm quyết định.

| ADR | Quyết định | Lý do | Tác động / nợ kỹ thuật |
|---|---|---|---|
| 001 | Cắt hồ sơ bệnh nhân và VIP; KhachHang chỉ giữ mã, tên, SĐT, ghi chú | FR-04 ưu tiên Trung bình; ưu tiên FR Cao | FR-04 một phần; chủ tiệm vẫn ghi tay thông tin bệnh |
| 002 | Hai vai trò Admin/Nhân viên qua TaiKhoan.vaiTro và Auth.isAdmin() | Cần nhân viên đứng quầy | Kiểm soát ở UI; chưa có bằng chứng kiểm tra độc lập ở DAO/service |
| 003 | Một hanSD và donGiaNhap mỗi mã thuốc, ghi đè khi nhập | Đơn giản, đúng tiến độ | Có thể mất dấu hạn lô cũ còn tồn; hướng sửa là bảng LoThuoc |
| 004 | DAO → JDBC → SQL Server, không có REST/OpenAPI | Một máy, một cửa hàng | Chưa hỗ trợ nhiều máy/chi nhánh nếu không dựng tầng dịch vụ |

## 5. Hai thay đổi lớn so với kế hoạch
1. Cắt VIP/hồ sơ bệnh do giới hạn thời gian và ưu tiên FR Cao; FR-04 chỉ đáp ứng một phần.
2. Bổ sung phân quyền Admin/Nhân viên để nhân viên đứng quầy; thêm vaiTro và điều chỉnh UI.
