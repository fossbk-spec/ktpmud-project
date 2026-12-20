# ERD v1.1 — khớp `database_pharmarcy.sql` (commit 5e1742e)

Hình: `docs/ERD_v1.1.png` (nguồn Graphviz: `docs/ERD_v1.1.dot`).

```mermaid
erDiagram
  KhachHang ||--o{ HoaDon : "ON DELETE SET NULL"
  HoaDon ||--|{ ChiTietHoaDon : "ON DELETE CASCADE"
  Thuoc ||--o{ ChiTietHoaDon : ""
  Thuoc ||--o{ ChiTietPhieuNhap : ""
  PhieuNhap ||--|{ ChiTietPhieuNhap : "ON DELETE CASCADE"
  NhaCungCap ||--o{ PhieuNhap : "ON DELETE SET NULL"
  KhachHang { nvarchar maKhachHang PK }
  HoaDon { nvarchar maHoaDon PK  nvarchar maKhachHang FK  int tongTien  nvarchar hinhThucThanhToan }
  ChiTietHoaDon { nvarchar maHoaDon PK  nvarchar maThuoc PK  int soLuongBan  int thanhTien }
  Thuoc { nvarchar maThuoc PK  int soLuongTon  int donGia  int donGiaNhap  date hanSD }
  PhieuNhap { nvarchar maPhieuNhap PK  nvarchar maNhaCungCap FK  bigint tongTien }
  ChiTietPhieuNhap { nvarchar maPhieuNhap PK  nvarchar maThuoc PK  int soLuongNhap  bigint thanhTien }
  NhaCungCap { nvarchar maNhaCungCap PK }
  TaiKhoan { nvarchar tenDangNhap PK  nvarchar matKhau  nvarchar vaiTro }
```

## Khác biệt giữa bảng dữ liệu trong báo cáo (mục 2.7) và schema triển khai

| Mục | Báo cáo | Schema thực tế |
|---|---|---|
| `Thuoc` giá bán | `donGiaBan` | `donGia` |
| `HoaDon.tongTien`, `ChiTietHoaDon.thanhTien` | bigint | int |
| `HoaDon.hinhThucThanhToan` | không có | nvarchar(max) NOT NULL |
| `TaiKhoan.vaiTro` | không có | nvarchar(20) NOT NULL |
| Quy tắc ON DELETE | không nêu | CASCADE cho bảng chi tiết, SET NULL cho khách hàng / nhà cung cấp |
