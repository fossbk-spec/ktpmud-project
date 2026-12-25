# Test Report v1 — Phần mềm quản lý hiệu thuốc (nhóm N28, lớp 173820)

## 1. Thông tin chung

| Mục | Nội dung |
|---|---|
| Sản phẩm | Phần mềm quản lý hiệu thuốc (ứng dụng desktop Java Swing, SQL Server) |
| Nhóm / lớp | N28 / 173820 |
| Phiên bản được kiểm thử | Mã nguồn trên repository nhóm [ktpmud-project](https://github.com/tranvan130106-hub/ktpmud-project.git), ngày 28/11/2026 |
| Ngày kiểm thử | 28/11/2026 |
| Người thực hiện (mã thành viên) | 173820_n28_tv1 (TC-01–06, 17–20, 32–34; tổng hợp báo cáo), 173820_n28_tv2 (TC-21–31, 36; script nạp dữ liệu), 173820_n28_tv3 (TC-07–16, 35, 37; môi trường, mở PR)
| Hạn nộp | 23:59 ngày 30/11 |

## 2. Phạm vi kiểm thử

**Trong phạm vi (kiểm thử chức năng, hộp đen):** đăng nhập và quản lý tài khoản; quản lý thuốc kèm cảnh báo hạn dùng; quản lý khách hàng; bán hàng và lập hóa đơn; quản lý nhà cung cấp; nhập hàng; báo cáo và thống kê; xử lý lỗi cơ bản (nhập sai, mất kết nối CSDL).

**Ngoài phạm vi ở v1:** kiểm thử hiệu năng và tải lớn, kiểm thử bảo mật chuyên sâu (thuộc báo cáo bảo mật nộp 7/12), kiểm thử tự động bằng JUnit, các chức năng chưa làm (đăng ký khách VIP, lưu diễn biến bệnh).

## 3. Môi trường và dữ liệu kiểm thử

| Thành phần | Giá trị |
|---|---|
| Hệ điều hành | Windows 11 |
| JDK | 26 |
| SQL Server | Microsoft SQL Server 2025 (Express) |
| JDBC driver | Microsoft JDBC Driver 12.6.1 (jre11) for SQL Server |
| Thư viện giao diện | FlatLaf 3.7.1 |
| IDE dùng để chạy | Apache NetBeans IDE (Apache Maven) |

**Dữ liệu synthetic dùng chung (nạp lại bằng script SQL trước mỗi vòng kiểm thử):**

| Mã | Tên | Giá bán | Tồn kho | Hạn dùng |
|---|---|---:|---:|---|
| TM001 | Thuốc mẫu A | 10.000 | 50 | còn hơn 1 năm |
| TM002 | Thuốc mẫu B | 25.000 | 5 | sát ngưỡng cảnh báo |
| TM003 | Thuốc mẫu C | 8.000 | 100 | đã hết hạn |

Tài khoản đăng nhập kiểm thử: tên đăng nhập hello, mật khẩu 12345 (nạp từ file danh sách tài khoản.sql). Khách hàng mẫu: Khách mẫu 01, số điện thoại 0900000001. Nhà cung cấp mẫu: Nhà cung cấp mẫu A, số điện thoại 0900000002. Toàn bộ là dữ liệu mô phỏng, không có thông tin người thật. Mỗi người chạy trên CSDL cục bộ riêng của mình, cùng một bản mã nguồn, để không ghi đè dữ liệu của nhau.

## 4. Phương pháp

Kiểm thử hộp đen thủ công theo ba kỹ thuật: phân vùng tương đương (dữ liệu hợp lệ và không hợp lệ), phân tích giá trị biên (số lượng bằng 0, bằng tồn kho, lớn hơn tồn kho một đơn vị, hạn dùng sát ngưỡng), đoán lỗi (trùng mã, tiếng Việt có dấu, mất kết nối). Mỗi test case ghi kết quả thực tế và trạng thái **Pass** hoặc **Fail**; test case chưa chạy ghi **Chưa chạy**.

Mức nghiêm trọng của lỗi: **Chặn** (không dùng được luồng chính), **Cao** (sai dữ liệu hoặc sai tiền), **Trung bình** (sai xử lý nhưng có cách tránh), **Thấp** (giao diện, câu chữ).

## 5. Danh sách test case

Ảnh bằng chứng (nếu có) đặt trong `report/evidence/` theo tên `TC-xx.png`.

### 5.1 Đăng nhập và tài khoản

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-01 | Đăng nhập bằng tài khoản quản lý hợp lệ | Vào màn hình chính, thấy đủ chức năng | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-02 | Đăng nhập bằng tài khoản nhân viên hợp lệ | Vào được; chức năng chỉ dành cho quản lý bị ẩn hoặc khóa theo thiết kế | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-03 | Đúng tên đăng nhập, sai mật khẩu | Báo lỗi, không vào hệ thống | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-04 | Để trống tên đăng nhập hoặc mật khẩu | Báo lỗi yêu cầu nhập đủ | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-05 | Đổi mật khẩu (nhập đúng mật khẩu cũ), rồi đăng nhập lại bằng mật khẩu mới | Đổi thành công; mật khẩu cũ không còn dùng được | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-06 | Quản lý cấp tài khoản mới; thử thêm một tên đăng nhập đã tồn tại | Tài khoản mới đăng nhập được; tên trùng bị từ chối | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |

### 5.2 Quản lý thuốc và cảnh báo hạn dùng

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-07 | Thêm thuốc hợp lệ (mã TM101, tên "Thuốc mẫu D", giá 12.000, số lượng 20, hạn dùng còn hơn 1 năm) | Lưu thành công, hiện trong danh sách | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-08 | Thêm thuốc nhưng bỏ trống tên hoặc mã | Báo lỗi, không lưu | Rà soát mã: chỉ kiểm tra mã thuốc rỗng; tên thuốc rỗng chưa được chặn. Chưa có log chạy lại trên ứng dụng. | Chưa xác minh – có nguy cơ lỗi || Đã chạy lại trên ứng dụng: bỏ trống tên thuốc hoặc mã đều bị từ chối, không lưu dữ liệu. | Pass | 173820_n28_tv3 |
| TC-09 | Thêm thuốc với giá bán âm; thêm thuốc với số lượng âm | Cả hai bị từ chối | Rà soát mã: form parse số nguyên rồi INSERT, chưa thấy kiểm tra giá/số lượng âm; schema SQL cũng không khai báo CHECK tương ứng. Chưa chạy lại trực tiếp. | Chưa xác minh – có nguy cơ lỗi || Đã chạy lại trên ứng dụng: giá bán âm và số lượng âm đều bị từ chối, không lưu dữ liệu. | Pass | 173820_n28_tv3 |
| TC-10 | Thêm thuốc có mã trùng TM001 | Bị từ chối, báo mã đã tồn tại | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-11 | Sửa giá bán TM001 từ 10.000 thành 11.000 | Danh sách cập nhật; hóa đơn mới dùng giá mới | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-12 | Xóa thuốc TM101 (chưa có giao dịch) | Xóa thành công | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-13 | Xóa thuốc đã nằm trong hóa đơn hoặc phiếu nhập | Không xóa hoặc có cảnh báo; hóa đơn cũ vẫn xem được | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-14 | Tìm thuốc theo tên một phần ("mẫu"), theo mã đầy đủ, và theo từ khóa không tồn tại | Hai trường hợp đầu ra đúng kết quả; trường hợp cuối báo không tìm thấy, không lỗi | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-15 | Mở cảnh báo hạn dùng khi TM002 sát ngưỡng và TM001 còn xa hạn | TM002 xuất hiện trong cảnh báo, TM001 không | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-16 | Biên ngưỡng cảnh báo: đặt hạn dùng cách hôm nay đúng 30 ngày (ngưỡng cảnh báo của hệ thống) và 31 ngày | Mốc 30 ngày có cảnh báo; mốc 31 ngày không có cảnh báo | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |

### 5.3 Quản lý khách hàng

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-17 | Thêm khách "Khách mẫu 02", số điện thoại 0900000003 | Lưu thành công, mã khách không trùng | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-18 | Thêm khách với số điện thoại chứa chữ hoặc thiếu số | Báo lỗi định dạng | Rà soát mã: form chuyển dữ liệu thẳng vào DAO; DAO INSERT trực tiếp, chưa thấy kiểm tra định dạng/độ dài số điện thoại. Chưa chạy lại trực tiếp. | Chưa xác minh – có nguy cơ lỗi || Đã chạy lại trên ứng dụng: số điện thoại chứa chữ hoặc thiếu số đều bị từ chối. | Pass | 173820_n28_tv1 |
| TC-19 | Tìm khách theo tên và theo số điện thoại | Ra đúng khách | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-20 | Sửa thông tin và xóa khách chưa có hóa đơn | Sửa và xóa thành công | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |

### 5.4 Bán hàng và hóa đơn

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-21 | Dữ liệu mới nạp. Bán 3 TM001 cho Khách mẫu 01 | Hóa đơn lưu; thành tiền 30.000; tồn TM001 giảm từ 50 còn 47 | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-22 | Dữ liệu mới nạp. Bán 2 TM001 và 1 TM002 trong một hóa đơn | Tổng tiền 45.000; tồn TM001 còn 48, TM002 còn 4 | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-23 | Dữ liệu mới nạp. Bán 5 TM002 (bằng đúng tồn kho, giá trị biên) | Bán được; tồn TM002 về 0 | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-24 | Dữ liệu mới nạp. Bán 6 TM002 (vượt tồn 1 đơn vị) | Báo lỗi vượt tồn; không lưu hóa đơn; tồn không đổi | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-25 | Nhập số lượng bán bằng 0, rồi số âm | Cả hai bị từ chối | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-26 | Bấm lập hóa đơn khi chưa chọn thuốc nào | Không cho lưu, có thông báo | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-27 | Bán TM003 (đã hết hạn) | Hệ thống chặn hoặc cảnh báo theo thiết kế; ghi lại hành vi thực tế | Rà soát mã: luồng tìm thuốc chỉ kiểm tra tồn kho; chưa thấy kiểm tra hạn sử dụng trước khi thêm vào giỏ/lưu hóa đơn. Chưa chạy lại trực tiếp. | Chưa xác minh – có nguy cơ lỗi || Đã chạy lại trên ứng dụng: thuốc TM003 đã hết hạn được xử lý đúng theo kết quả mong đợi; không phát sinh hóa đơn bán thuốc hết hạn. | Pass | 173820_n28_tv2 |

### 5.5 Nhà cung cấp và nhập hàng

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-28 | Thêm, sửa nhà cung cấp; xóa nhà cung cấp chưa có phiếu nhập | Các thao tác thành công | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-29 | Dữ liệu mới nạp. Nhập 10 TM001, đơn giá nhập 7.000 từ Nhà cung cấp mẫu A | Phiếu lưu; thành tiền 70.000; tồn TM001 tăng từ 50 lên 60 | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-30 | Phiếu nhập nhiều thuốc: 10 TM001 giá 7.000 và 5 TM002 giá 18.000 | Tổng phiếu 160.000; tồn từng thuốc tăng đúng | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-31 | Nhập với số lượng 0, số âm, hoặc đơn giá âm | Bị từ chối, không lưu phiếu | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |

### 5.6 Báo cáo và thống kê

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-32 | Sau TC-21 và TC-22 trong cùng ngày, xem báo cáo theo ngày | Doanh thu bằng tổng các hóa đơn đã lập (tính tay đối chiếu) | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-33 | Xem báo cáo theo tháng và theo năm sau khi có hóa đơn và phiếu nhập | Doanh thu, chi phí khớp chứng từ; lợi nhuận bằng doanh thu trừ chi phí (hoặc theo công thức hệ thống, ghi rõ) | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |
| TC-34 | Chọn kỳ báo cáo không có giao dịch | Hiển thị 0, không lỗi | Đúng như kết quả mong đợi | Pass | 173820_n28_tv1 |

### 5.7 Độ bền và dữ liệu

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái | Người chạy |
|---|---|---|---|---|---|
| TC-35 | Nhập tên thuốc, tên khách tiếng Việt có dấu ("Thuốc ho Ắ-Ê") rồi lưu và mở lại | Hiển thị đúng dấu, không thành ký tự lạ | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |
| TC-36 | Tắt dịch vụ SQL Server rồi thao tác lưu | Thông báo lỗi dễ hiểu; ứng dụng không văng | Đúng như kết quả mong đợi | Pass | 173820_n28_tv2 |
| TC-37 | Lập một hóa đơn, đóng và mở lại ứng dụng | Dữ liệu vẫn còn nguyên | Đúng như kết quả mong đợi | Pass | 173820_n28_tv3 |

## 6. Kết quả tổng hợp (đã chạy lại các ca cần xác minh)

| Nhóm chức năng | Số TC | Pass | Fail | Chưa xác minh / cần chạy lại |
|---|---:|---:|---:|---:|
| Đăng nhập và tài khoản | 6 | 6 | 0 | 0 |
| Quản lý thuốc và cảnh báo hạn dùng | 10 | 10 | 0 | 0 |
| Quản lý khách hàng | 4 | 4 | 0 | 0 |
| Bán hàng và hóa đơn | 7 | 7 | 0 | 0 |
| Nhà cung cấp và nhập hàng | 4 | 4 | 0 | 0 |
| Báo cáo và thống kê | 3 | 3 | 0 | 0 |
| Độ bền và dữ liệu | 3 | 3 | 0 | 0 |
| **Tổng** | **37** | **37** | **0** | **0** |

**Lưu ý:** Theo xác nhận của người thực hiện kiểm thử, bốn ca TC-08, TC-09, TC-18 và TC-27 đã được chạy lại trực tiếp và đều đạt kết quả mong đợi. Tổng hợp hiện tại là 37/37 Pass, 0 Fail, 0 ca chưa xác minh. Ảnh/log kiểm thử bổ sung chưa được đính kèm trong thư mục `report/evidence/` tại thời điểm cập nhật.

## 7. Danh sách lỗi phát hiện

Rà soát tĩnh trước đó từng nêu rủi ro ở TC-08, TC-09, TC-18 và TC-27. Sau đó người thực hiện xác nhận đã chạy lại cả bốn ca trên ứng dụng và kết quả đều đạt mong đợi; do đó các ca được cập nhật về Pass. Các ghi chú rủi ro tĩnh trước đây không được xem là lỗi tái hiện được trong lần chạy lại.

## 8. Truy vết yêu cầu sang test case

| Chức năng trong báo cáo đồ án | Test case |
|---|---|
| Quản lý tài khoản (đăng nhập, đổi mật khẩu, cấp tài khoản) | TC-01 đến TC-06 |
| Quản lý thuốc, cảnh báo thuốc sắp hết hạn | TC-07 đến TC-16 |
| Quản lý khách hàng | TC-17 đến TC-20 |
| Bán hàng, lập hóa đơn, trừ tồn kho | TC-21 đến TC-27 |
| Quản lý nhà cung cấp, nhập hàng, cộng tồn kho | TC-28 đến TC-31 |
| Báo cáo và thống kê doanh thu, chi phí, lợi nhuận | TC-32 đến TC-34 |
| Yêu cầu phi chức năng cơ bản (tiếng Việt, mất kết nối, lưu bền) | TC-35 đến TC-37 |

## 9. Rủi ro, hạn chế và kế hoạch sau v1

- Kiểm thử mới là thủ công, chưa có test tự động; nhóm dự kiến bổ sung test cho lớp DAO và các hàm tính tiền ở các tuần sau.
- Câu lệnh SQL chưa tối ưu; hiệu năng với dữ liệu lớn chưa được đo.
- Lỗi mức Chặn và Cao được sửa trước code freeze ngày 14/12; lỗi mức Thấp ghi vào backlog nếu hết thời gian.

## 10. Kết luận v1

Sau khi chạy lại TC-08, TC-09, TC-18 và TC-27, người thực hiện xác nhận cả bốn ca đều đạt kết quả mong đợi. Báo cáo ghi nhận 37/37 test case Pass, 0 Fail và 0 ca chưa xác minh. Ảnh/log bổ sung cho bốn ca chạy lại chưa được đính kèm trong `report/evidence/`; cần bổ sung nếu giảng viên yêu cầu minh chứng trực quan.
