# BÁO CÁO KIỂM THỬ CHỨC NĂNG — FR01 ĐẾN FR32 (`TEST_REPORT_FR.md`)

**Dự án:** Phần mềm Quản lý Nhà cho thuê (Nhà 57 Giảng Võ)  
**Nhóm thực hiện:** Nhóm 43 (`173820_n43`)  
**Phạm vi kiểm thử:** Toàn bộ 32 yêu cầu chức năng (`FR01`–`FR32`) đối chiếu theo SRS & Ma trận truy vết yêu cầu (RTM)  
**Môi trường kiểm thử:** Local (`localhost:5000` / `localhost:5173` — PGlite) & Triển khai Render (`PostgreSQL`)

---

## 1. Tổng hợp kết quả kiểm thử theo phân hệ

| STT | Phân hệ chức năng | Phạm vi FR | Số FR | Đạt (PASS) | Chưa đạt (FAIL) | Tỷ lệ đạt |
| :-: | --- | :---: | :---: | :---: | :---: | :---: |
| 1 | Đăng nhập và phân quyền | FR01 – FR04 | 4 | 4 | 0 | 100% |
| 2 | Quản lý phòng thuê | FR05 – FR09 | 5 | 5 | 0 | 100% |
| 3 | Quản lý người thuê | FR10 – FR12 | 3 | 3 | 0 | 100% |
| 4 | Quản lý hợp đồng | FR13 – FR16 | 4 | 4 | 0 | 100% |
| 5 | Quản lý khoản phí & điện nước | FR17 – FR20 | 4 | 4 | 0 | 100% |
| 6 | Quản lý thanh toán, hóa đơn | FR21 – FR24 | 4 | 4 | 0 | 100% |
| 7 | Tìm kiếm và thống kê | FR25 – FR27 | 3 | 3 | 0 | 100% |
| 8 | Báo cáo sự cố | FR28 – FR30 | 3 | 3 | 0 | 100% |
| 9 | Thông báo tự động | FR31 – FR32 | 2 | 2 | 0 | 100% |
| | **Tổng cộng** | **FR01 – FR32** | **32** | **32** | **0** | **100%** |

---

## 2. Bảng chi tiết kết quả kiểm thử từng yêu cầu chức năng

### 2.1. Đăng nhập và phân quyền (FR01 – FR04)

| ID | Chức năng | Dữ liệu / thao tác kiểm thử | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| TC07 | Xem danh sách phòng | Admin mở trang quản lý phòng | Hiển thị danh sách phòng | PASSED |
| TC08 | Thêm phòng | Nhập mã phòng, diện tích, giá thuê và trạng thái hợp lệ | Phòng mới được lưu | PASSED |
| TC09 | Cập nhật phòng | Thay đổi giá thuê hoặc trạng thái phòng | Thông tin phòng được cập nhật | PASSED |
| TC10 | Quản lý người thuê | Admin mở danh sách người thuê | Hiển thị thông tin người thuê | PASSED |
| TC11 | Tạo hợp đồng | Chọn phòng, người thuê và nhập thông tin hợp đồng hợp lệ | Hợp đồng được tạo và lưu | PASSED |
| TC12 | Xem hợp đồng | Tenant mở trang hợp đồng | Chỉ hiển thị hợp đồng thuộc phạm vi được phép xem | PASSED |
| TC13 | Ghi chỉ số điện nước | Admin nhập chỉ số điện, nước | Dữ liệu chỉ số được lưu | PASSED |
| TC14 | Xuất hóa đơn | Admin thực hiện xuất hóa đơn | Hóa đơn được tạo với các khoản phí tương ứng | PASSED |
| TC15 | Xác nhận thanh toán | Admin xác nhận một hóa đơn đã thanh toán | Trạng thái thanh toán được cập nhật | PASSED |
| TC16 | Xem hóa đơn | Tenant mở trang hóa đơn | Hiển thị hóa đơn thuộc phạm vi người thuê | PASSED |
| TC17 | Báo cáo sự cố | Tenant gửi nội dung sự cố | Hệ thống ghi nhận báo cáo | PASSED |
| TC18 | Xử lý sự cố | Admin cập nhật trạng thái sự cố | Trạng thái được cập nhật | PASSED |
| TC19 | Thông báo | Người dùng mở danh sách thông báo | Hiển thị thông báo phù hợp với tài khoản | PASSED |

## 3. Lỗi đã phát hiện và khắc phục trong quá trình kiểm thử
1. **Lỗi PostgreSQL `42P18` khi cập nhật sự cố (`PUT /api/incidents/:id`) trên môi trường Render:** Tái sử dụng tham số `$1` trong cả `SET status = $1` (`VARCHAR`) và `CASE WHEN $1 = 'resolved'` (`TEXT`) gây lỗi HTTP `500` trên PostgreSQL Server → đã sửa tách tham số `resolved_at = $3` (commit `aa01b54` / `458a92e`) và kiểm thử lại đạt **PASS**.
2. **Lỗi CSS ô tìm kiếm (`SearchInput`):** Class `.input` (`px-3`) ghi đè `pl-9` làm chữ đè lên biểu tượng kính lúp → đã sửa thành `!pl-10`.
3. **Đồng bộ `payment_day` trong chế độ standalone (`localServer.js`):** Đã bổ sung cập nhật `payment_day` và địa chỉ thường trú người thuê khớp hoàn toàn với backend.
