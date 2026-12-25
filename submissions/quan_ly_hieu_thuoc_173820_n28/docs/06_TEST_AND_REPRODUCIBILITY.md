# TEST REPORT & KHẢ NĂNG TÁI LẬP (Câu 4)

## 1. Môi trường
Windows 11; JDK 26; SQL Server 2025 Express; Microsoft JDBC Driver 12.6.1 (jre11); FlatLaf 3.7.1; Apache NetBeans/Maven. Mỗi người chạy CSDL cục bộ riêng trên cùng bản mã.

## 2. Kết quả
Sau khi chạy lại TC-08, TC-09, TC-18 và TC-27 trên ứng dụng, người thực hiện xác nhận cả bốn ca đều đạt kết quả mong đợi. Tổng hợp hiện tại: 37/37 Pass, 0 Fail, 0 ca chưa xác minh. Chi tiết ở `report/Test_Report_v1.md`.

| Nhóm | TC | Số TC | Pass | Cần xác minh lại |
|---|---|---:|---:|
| Đăng nhập & tài khoản | 01–06 | 6 | 6 | 0 |
| Thuốc & cảnh báo hạn | 07–16 | 10 | 10 | 0 |
| Khách hàng | 17–20 | 4 | 4 | 0 |
| Bán hàng & hóa đơn | 21–27 | 7 | 7 | 0 |
| NCC & nhập hàng | 28–31 | 4 | 4 | 0 |
| Báo cáo | 32–34 | 3 | 3 | 0 |
| Độ bền & dữ liệu | 35–37 | 3 | 3 | 0 |
| **Tổng** | | **37** | **37** | **0** |

Bốn ca TC-08, TC-09, TC-18 và TC-27 đã được người thực hiện xác nhận chạy lại và Pass. Ảnh/log riêng cho lần chạy lại chưa được đính kèm trong `report/evidence/`; nếu cần tăng khả năng tái lập, nhóm nên bổ sung minh chứng.

## 3. Quy trình cài đặt và chạy
```bash
git clone https://github.com/tranvan130106-hub/ktpmud-project.git
cd ktpmud-project
git checkout submit/quan_ly_hieu_thuoc-173820_n28
cd submissions/quan_ly_hieu_thuoc_173820_n28
```
1. Trong SSMS chạy `database_pharmarcy.sql`, sau đó `danh sách tài khoản.sql`.
2. Cấu hình SQL Server/TCP-IP và xác thực phù hợp môi trường. Không đưa mật khẩu thật vào tài liệu hoặc repo; chuỗi kết nối hiện được báo cáo là viết trong DatabaseConnect.
3. Mở Maven project bằng NetBeans; chạy `com.pharmarcy.main.Pharmarcy` hoặc `mvn package`.
4. Đăng nhập bằng tài khoản mô phỏng được tạo từ script SQL.

## 4. Kịch bản tái hiện
- Bán hàng: nạp dữ liệu → đăng nhập → chọn Khách mẫu 01, TM001 × 3 → kiểm tra tổng 30.000 và tồn 50 → 47 (TC-21/22).
- Nhập hàng: chọn NCC mẫu A, TM001 × 10 giá 7.000 → kiểm tra tổng và tồn (TC-29/30).
- Báo cáo: sau bán/nhập, đối chiếu doanh thu, chi phí, lợi nhuận theo ngày/tháng/năm (TC-32/33).

## 5. CI và kiểm thử tự động
Hồ sơ hiện xác nhận test thủ công. Chưa có log JUnit, coverage hoặc ảnh CI trong tài liệu được cung cấp; không kết luận các mục này đã chạy/pass nếu thiếu minh chứng.

## 6. Giới hạn
Ứng dụng một máy/một cơ sở, không REST API; một hạn dùng/mã thuốc; phụ thuộc JDK 26 và SQL Server Express; credential DB được báo cáo là hard-code trong mã nguồn.
