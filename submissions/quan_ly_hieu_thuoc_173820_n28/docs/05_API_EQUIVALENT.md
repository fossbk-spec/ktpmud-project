# TÀI LIỆU TƯƠNG ĐƯƠNG API – DAO/JDBC (Câu 9)

## 1. Tuyên bố
Sản phẩm là ứng dụng desktop Java Swing gọi DAO → JDBC → SQL Server. Không có REST controller, endpoint, OpenAPI/Swagger hay API test. Tài liệu mô tả hợp đồng thao tác nội bộ thay thế.

**Trạng thái duyệt:** theo hồ sơ nhóm, nhóm đã gửi email xin giảng viên duyệt phương án thay thế; TS. Hoàng Quang Huy đồng ý. Email được nêu là bằng chứng trong báo cáo nhóm.

## 2. Hợp đồng thao tác nội bộ

### A. Lập hóa đơn – HoaDonDAO.luuHoaDonTransaction(...)
- Đầu vào: mã hóa đơn, ngày lập, mã khách, hình thức thanh toán, danh sách (maThuoc, soLuongBan, thanhTien), tổng tiền.
- Validation: số lượng > 0; không vượt tồn; thuốc tồn tại; có ít nhất một dòng; tổng bằng tổng thành tiền.
- Thành công: ghi HoaDon, ChiTietHoaDon, trừ Thuoc.soLuongTon và COMMIT.
- Thất bại: ROLLBACK, tồn giữ nguyên.
- Ví dụ TC-21: TM001 × 3, tổng 30.000, tồn 50 → 47. TC-24: TM002 × 6 khi tồn 5 bị từ chối, không lưu.

### B. Lập phiếu nhập – PhieuNhapDAO.lapPhieuNhapTransaction(...)
- Đầu vào: mã phiếu, ngày lập, mã NCC, danh sách thuốc, số lượng, đơn giá nhập, hạn dùng, tổng tiền.
- Validation: NCC/thuốc tồn tại; số lượng > 0; đơn giá không âm; hạn dùng chưa qua.
- Thành công: ghi PhieuNhap, ChiTietPhieuNhap, cộng tồn, cập nhật hanSD/donGiaNhap, COMMIT.
- Thất bại: ROLLBACK. Ví dụ TC-30: TM001 × 10 @7.000 và TM002 × 5 @18.000, tổng 160.000.

### C. Xóa phiếu nhập – PhieuNhapDAO.xoaPhieuNhapTransaction(...)
Điều chỉnh tồn theo các dòng chi tiết rồi xóa chứng từ trong một transaction; rollback khi lỗi; không cho xóa nếu làm tồn kho âm.

## 3. Ánh xạ yếu tố API
| Yếu tố | Tương đương trong ứng dụng |
|---|---|
| URI/HTTP method | Tên phương thức DAO |
| Request/response | Tham số và giá trị trả về/ngoại lệ |
| Status code | Thông báo lỗi UI |
| Auth/authorization | Auth.isAdmin() điều khiển chức năng UI; chưa xác nhận kiểm tra tại DAO/service |
| Idempotency | Khóa chính chặn mã chứng từ trùng |
| Pagination/versioning | Không áp dụng |

## 4. API tương lai (chưa triển khai)
Nếu dựng tầng dịch vụ: POST /api/v1/invoices; POST /api/v1/purchase-receipts; DELETE /api/v1/purchase-receipts/{id}. Cần xác thực, phân quyền phía server, validation server-side, idempotency key và pagination.
