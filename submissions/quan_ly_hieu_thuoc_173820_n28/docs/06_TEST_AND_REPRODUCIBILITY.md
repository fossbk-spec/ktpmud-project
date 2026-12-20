# TEST REPORT & KHẢ NĂNG TÁI LẬP (Câu 4)

## 1. Môi trường
Windows 11; JDK 26; SQL Server 2025 Express; Microsoft JDBC Driver 12.6.1 (jre11); FlatLaf 3.7.1; Apache NetBeans/Maven. Mỗi người chạy CSDL cục bộ riêng trên cùng bản mã.

## 2. Kết quả
Biên bản cũ ghi 37/37 Pass. Sau rà soát tĩnh mã nguồn, 4 ca TC-08, TC-09, TC-18, TC-27 được chuyển sang *Chưa xác minh / cần chạy lại*; 33 ca còn lại vẫn là kết quả ghi nhận cũ, chưa có log/ảnh độc lập để tái xác minh. Danh sách đầy đủ ở `report/Test_Report_v1.md`.

| Nhóm | TC | Số TC | Pass theo biên bản cũ | Cần xác minh lại |
|---|---|---:|---:|
| Đăng nhập & tài khoản | 01–06 | 6 | 6 | 0 |
| Thuốc & cảnh báo hạn | 07–16 | 10 | 8 | 2 (08, 09) |
| Khách hàng | 17–20 | 4 | 3 | 1 (18) |
| Bán hàng & hóa đơn | 21–27 | 7 | 6 | 1 (27) |
| NCC & nhập hàng | 28–31 | 4 | 4 | 0 |
| Báo cáo | 32–34 | 3 | 3 | 0 |
| Độ bền & dữ liệu | 35–37 | 3 | 3 | 0 |
| **Tổng** | | **37** | **33** | **4** |

Rà soát tĩnh mã nguồn: TC-08, TC-09, TC-18 và TC-27 chưa được mã nguồn chứng thực; chi tiết và rủi ro được ghi ở từng ca trong `report/Test_Report_v1.md`. Đây chưa phải kết quả chạy lại; cần kiểm thử trực tiếp, lưu ảnh/log vào `report/evidence/` trước khi xác nhận Pass/Fail. Chưa có thư mục evidence hoặc log độc lập để tái xác minh toàn bộ kết quả.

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
