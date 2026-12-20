# ERD, DATA DICTIONARY & DATABASE ARTIFACTS

## 1. Tổng quan
CSDL Pharmacy trên SQL Server, chuẩn hóa 3NF, gồm 8 bảng: Thuoc, KhachHang, NhaCungCap, HoaDon, ChiTietHoaDon, PhieuNhap, ChiTietPhieuNhap, TaiKhoan. ERD chi tiết ở `ERD.md`, nguồn Graphviz ở `ERD_v1.1.dot`.

## 2. Quan hệ dữ liệu
```mermaid
erDiagram
  KhachHang ||--o{ HoaDon : "ON DELETE SET NULL"
  HoaDon ||--|{ ChiTietHoaDon : "ON DELETE CASCADE"
  Thuoc ||--o{ ChiTietHoaDon : "được bán"
  Thuoc ||--o{ ChiTietPhieuNhap : "được nhập"
  PhieuNhap ||--|{ ChiTietPhieuNhap : "ON DELETE CASCADE"
  NhaCungCap ||--o{ PhieuNhap : "ON DELETE SET NULL"
  TaiKhoan { nvarchar tenDangNhap PK }
```
TaiKhoan độc lập, không có FK tới bảng nghiệp vụ.

## 3. Data dictionary tóm tắt
- Thuoc: maThuoc PK nvarchar(20), tenThuoc nvarchar(100), soLuongTon int, donViTinh nvarchar(10), donGiaBan/donGiaNhap int, hanSD date, thanhPhan/congDung nvarchar(max).
- KhachHang: maKhachHang PK nvarchar(20), tenKhachHang nvarchar(100), sdt nvarchar(20), ghiChu nvarchar(max) NULL.
- NhaCungCap: maNhaCungCap PK nvarchar(20), tenNhaCungCap nvarchar(100), sdt nvarchar(20), diaChi nvarchar(max).
- HoaDon: maHoaDon PK nvarchar(20), ngayLap datetime, maKhachHang FK NULL, tongTien, hinhThucThanhToan.
- ChiTietHoaDon: PK ghép (maHoaDon, maThuoc), cả hai là FK; soLuongBan, thanhTien.
- PhieuNhap: maPhieuNhap PK, ngayLap datetime, maNhaCungCap FK NULL, tongTien bigint.
- ChiTietPhieuNhap: PK ghép (maPhieuNhap, maThuoc), cả hai là FK; soLuongNhap, thanhTien.
- TaiKhoan: tenDangNhap PK nvarchar(20), matKhau nvarchar(20), vaiTro nvarchar(20).

Lưu ý: tên/kiểu cột ở trên là mô tả theo tài liệu và script được lưu trong thư mục nộp; khi có khác biệt, script SQL triển khai là nguồn quyết định. ERD.md ghi nhận một số khác biệt giữa báo cáo và schema (ví dụ donGia, kiểu tổng tiền, hinhThucThanhToan, vaiTro).

## 4. Ràng buộc nghiệp vụ
| Ràng buộc | Cách kiểm soát / bằng chứng |
|---|---|
| Mã thuốc/khách/tên đăng nhập không trùng | Khóa chính và kiểm tra ứng dụng; TC-06, TC-10 |
| Số lượng bán/nhập phải dương | Kiểm tra UI; TC-25, TC-31 |
| Không bán vượt tồn | Kiểm tra trước khi ghi; TC-24 |
| Không mất lịch sử chứng từ | FK và cảnh báo xóa; TC-13 |
| Hạn dùng đã qua không được nhập | UI theo mô tả UC-06; cần đối chiếu mã nguồn khi nghiệm thu |

## 5. Toàn vẹn, hiệu năng, bảo mật
- Lập hóa đơn: ghi HoaDon, ChiTietHoaDon và trừ tồn Thuoc trong một transaction; lỗi thì rollback. Phiếu nhập tương tự, cộng tồn.
- Truy cập đồng thời: hồ sơ mô tả cập nhật tồn có điều kiện soLuongTon >= số lượng bán và kiểm tra số dòng ảnh hưởng.
- Index: khóa chính; hồ sơ ghi quy mô một cửa hàng chưa cần index bổ sung.
- Phân quyền Admin/Nhân viên hiện kiểm soát chủ yếu ở UI; chưa có bằng chứng DAO/service tự kiểm tra quyền.
- Mật khẩu plaintext và credential DB hard-code được ghi nhận trong báo cáo bảo mật; chưa có audit log, lockout và backup tự động. Không đưa credential thật vào repo.

## 6. Trade-off và hướng cải tiến
- Thêm LoThuoc(maLo, maThuoc, hanSD, soLuongCon, donGiaNhap) để quản lý hạn theo lô.
- Lưu snapshot đơn giá bán trong ChiTietHoaDon.
- Bổ sung CHECK constraints và kiểm tra quyền tại tầng xử lý.
- Bổ sung backup/restore có diễn tập, audit log, giới hạn đăng nhập sai.
