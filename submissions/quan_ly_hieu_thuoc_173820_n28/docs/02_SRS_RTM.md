# SRS RÚT GỌN & REQUIREMENTS TRACEABILITY MATRIX (RTM)

## 1. Mục đích và phạm vi
Mô tả yêu cầu của ứng dụng desktop quản lý hiệu thuốc cho một cơ sở; làm cơ sở truy vết từ vấn đề người dùng đến thiết kế, mã nguồn, dữ liệu và kiểm thử. Nguồn: báo cáo đồ án (mục 2.1–2.6, chương 3), README, `docs/DECISIONS.md`, `Test_Report_v1.md`.

## 2. Người dùng và vai trò
| Vai trò | Quyền theo thiết kế | Thực thi trong code |
|---|---|---|
| Quản trị viên/Chủ nhà thuốc | Toàn quyền: tài khoản, thuốc, khách, NCC, nhập hàng, báo cáo | `TaiKhoan.vaiTro`, `Auth.isAdmin()` |
| Nhân viên (ví dụ `nv01`) | Tra cứu, lập hóa đơn; không thấy Tài khoản/Báo cáo, không có nút Xóa ở màn Thuốc/Khách | Ẩn/khóa ở UI (`ManHinhChinhUI`, `QuanLyThuocJPanel`, `KhachHangJPanel`); chưa có bằng chứng DAO/service tự kiểm tra vai trò |

Lưu ý: yêu cầu ban đầu "chỉ người quản lý xem được dữ liệu" đã được điều chỉnh thành hai vai trò. Phạm vi quyền sửa/xóa của nhân viên được thể hiện qua việc ẩn/khóa nút ở giao diện.

## 3. Yêu cầu chức năng
| Mã | Yêu cầu | Ưu tiên | Trạng thái |
|---|---|---|---|
| FR-01 | Đăng nhập, đăng xuất, đổi mật khẩu | Cao | Đã làm |
| FR-02 | Phân quyền theo vai trò; cấp/xóa tài khoản | Cao | Đã làm một phần (kiểm soát chức năng quản trị ở UI) |
| FR-03 | Quản lý thuốc: thêm, sửa, xóa, tìm theo tên/mã, cảnh báo hạn dùng | Cao | Đã làm |
| FR-04 | Quản lý khách hàng: thêm/sửa/xóa, tìm theo tên/SĐT | Trung bình | Một phần |
| FR-05 | Bán hàng, lập hóa đơn, trừ tồn kho | Cao | Đã làm |
| FR-06 | Nhà cung cấp; nhập kho, cộng tồn, cập nhật hạn dùng | Cao | Đã làm |
| FR-07 | Báo cáo doanh thu – chi phí – lợi nhuận theo ngày/tháng/năm; thuốc hết hạn | Trung bình | Đã làm |

## 4. Yêu cầu phi chức năng
| Mã | Yêu cầu | Loại | Bằng chứng/Trạng thái |
|---|---|---|---|
| NFR-01 | Giao diện tiếng Việt, hiển thị đúng dấu | Yêu cầu hệ thống | TC-35 |
| NFR-02 | Giao diện tối giản, desktop app | Yêu cầu hệ thống | Khảo sát Q3; phản hồi cho rằng một số màn còn đơn giản |
| NFR-03 | Xử lý thông tin không quá 5 giây | Yêu cầu phi chức năng | Đạt |
| NFR-04 | Dữ liệu chứng từ và tồn kho nhất quán (transaction) | Thiết kế | TC-21–24, 29–30; đạt |
| NFR-05 | Kiểm tra dữ liệu đầu vào | Test Report | TC-25, 31; TC-08, 09, 18 chưa được mã nguồn chứng thực |
| NFR-06 | Chịu lỗi mất kết nối CSDL, dữ liệu bền sau khởi động lại | Test Report | TC-36, TC-37 |
| NFR-07 | Phân quyền chức năng quản trị | ADR-002 | TC-02; đạt |
| NFR-08 | Credential/PII không nằm trong repo công khai | Cần rà soát repository và lịch sử Git; báo cáo 3.3 ghi credential DB hard-code trong mã nguồn | Chưa đủ căn cứ để kết luận đạt |
| NFR-09 | Sao lưu/khôi phục kiểm chứng được | Báo cáo 3.3 ghi backup thủ công; TC-37 chỉ kiểm tra dữ liệu sau khi mở lại ứng dụng | Chưa đáp ứng backup/restore tự động |

## 5. Yêu cầu dữ liệu
Hóa đơn, Thuốc, Khách hàng, Nhà cung cấp, Phiếu nhập, Tài khoản → 8 bảng 3NF, chi tiết trong `04_DATABASE.md`.

## 6. Test case
37 TC thủ công, 37 Pass, 0 Fail. Danh sách đầy đủ, dữ liệu vào và kết quả: xem `report/Test_Report_v1.md`. Không chép lại ở đây để tránh hai bản lệch nhau.

## 7. RTM
Tham chiếu mục theo thân báo cáo: UC = 2.5; đặc tả UC = 2.6; bảng dữ liệu = 2.7.x; giao diện = 2.8.x; mẫu biểu = 2.9.x.

| Vấn đề người dùng | Yêu cầu | Thiết kế | Mã nguồn / bảng | Test case |
|---|---|---|---|---|
| Nhân viên/người lạ vào nhầm chức năng quản trị | FR-01, FR-02 | UC 2.5.1, 2.5.8; đặc tả UC-02; bảng 2.7.9; giao diện 2.8.1, 2.8.9 | `utils/Auth.java`, `ManHinhChinhUI`, `TaiKhoanDAO`; bảng `TaiKhoan` | TC-01…TC-06 |
| Khó kiểm soát danh mục, giá, hạn dùng thủ công | FR-03 | UC 2.5.2; UC-03; bảng 2.7.6; giao diện 2.8.3 | `QuanLyThuocJPanel`, DAO thuốc; bảng `Thuoc` | TC-07…TC-16 |
| Khó tra cứu hồ sơ/lịch sử mua của khách | FR-04 | UC 2.5.4; UC-04; bảng 2.7.3; giao diện 2.8.5 | `KhachHangJPanel`, DAO khách; bảng `KhachHang` | TC-17…TC-20 |
| Bán hàng sai tồn khi ghi tay | FR-05 | UC 2.5.3; UC-05; bảng 2.7.5, 2.7.8; giao diện 2.8.4; mẫu biểu 2.9.1 | `HoaDonDAO`; bảng `HoaDon`, `ChiTietHoaDon`, `Thuoc` | TC-21…TC-27 |
| Nhập kho/cộng tồn thiếu chính xác | FR-06 | UC 2.5.5, 2.5.6; UC-06; bảng 2.7.2, 2.7.4, 2.7.7; giao diện 2.8.6, 2.8.7; mẫu biểu 2.9.2 | `PhieuNhapDAO`; bảng `NhaCungCap`, `PhieuNhap`, `ChiTietPhieuNhap`, `Thuoc` | TC-28…TC-31 |
| Khó tổng hợp doanh thu, chi phí, lợi nhuận | FR-07 | UC 2.5.7; UC-07; giao diện 2.8.8 | Truy vấn từ `HoaDon`, `PhieuNhap`, `Thuoc` | TC-32…TC-34 |
| Lỗi tiếng Việt, mất kết nối, mất dữ liệu | NFR-01, 06 | Luồng JDBC `DatabaseConnect` | `utils/DatabaseConnect.java`, SQL Server | TC-35…TC-37 |

## 8. Hai chuỗi truy vết đầy đủ (Câu 2)

**Chuỗi A – Bán hàng & tồn kho (FR-05)**
Vấn đề: ghi tay làm sai tồn và tiền → Yêu cầu: FR-05 "lập hóa đơn, trừ tồn kho" → US-04 (AC1–AC5, file `01`) → Thiết kế: UC-05 (lưu `HoaDon`, `ChiTietHoaDon`, trừ `Thuoc` trong một giao dịch; vượt tồn → báo lỗi; lỗi → rollback) → Mã/DB: `HoaDonDAO` (transaction), 3 bảng → Test: TC-21 (bán 3 `TM001`: 30.000, tồn 50→47), TC-22 (tổng 45.000), TC-23 (biên: bán đúng tồn), TC-24 (vượt tồn 1 → không lưu, tồn giữ nguyên) → Demo: kịch bản 1 (`06`).
*Kết quả:* đã kiểm thử đủ luồng bán hàng, rollback và tồn kho.

**Chuỗi B – Phân quyền (FR-01/02)**
Vấn đề: người không có quyền vào chức năng quản trị → FR-01/02 → US-01 → UC-02, thêm `TaiKhoan.vaiTro` → `Auth.isAdmin()` ẩn nút Tài khoản/Báo cáo, khóa nút Xóa → TC-01, TC-02, TC-03 → Demo: đăng nhập `hello` và `nv01`.
*Kết quả:* quyền chức năng quản trị được ẩn/khóa ở giao diện; báo cáo chưa chứng minh kiểm tra quyền độc lập ở tầng DAO/service.

## 9. Kết luận truy vết
Các FR-01 đến FR-07 có liên kết tới thiết kế và test case như bảng RTM. Một số NFR bảo mật (credential, backup/restore) chưa có minh chứng đáp ứng; cần giữ trạng thái chưa hoàn thành thay vì kết luận không còn khoảng trống.
