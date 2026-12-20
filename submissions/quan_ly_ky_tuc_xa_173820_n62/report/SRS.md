# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## Hệ thống quản lý ký túc xá B5 HUST

| Thuộc tính | Nội dung |
|---|---|
| Tên hệ thống | Hệ thống quản lý ký túc xá B5 HUST |
| Nhóm thực hiện | Nhóm 62 |
| Mã lớp | 173820 |
| Giảng viên hướng dẫn | ThS. Hoàng Quang Huy |
| Phiên bản tài liệu | 1.0 — Tổng hợp từ báo cáo và slide được cung cấp |
| Cơ sở yêu cầu | Báo cáo BTL, user stories, RTM, use case và slide demo |

## 1. Giới thiệu

### 1.1. Mục đích

Tài liệu SRS mô tả các yêu cầu chức năng và phi chức năng của hệ thống quản lý KTX B5 HUST. Tài liệu được dùng làm cơ sở thống nhất phạm vi, thiết kế, kiểm thử và truy vết yêu cầu.

### 1.2. Phạm vi sản phẩm

Hệ thống hỗ trợ quản lý tập trung các nghiệp vụ:

- Tài khoản và phân quyền người dùng.
- Thông tin sinh viên và chỗ ở.
- Phòng ở và cơ sở vật chất.
- Yêu cầu sửa chữa và phản ánh.
- Hóa đơn và thu phí bằng mã VietQR.
- Dashboard, báo cáo và bảng tin/thông báo.

### 1.3. Bối cảnh và vấn đề

Theo khảo sát của nhóm, KTX B5 đang quản lý thông tin bằng giấy tờ và Excel; các sự cố cơ sở vật chất được tiếp nhận qua Zalo. Nhóm đề xuất hệ thống trực tuyến để tập trung thông tin, hỗ trợ tiếp nhận và theo dõi yêu cầu.

## 2. Người dùng và vai trò

### 2.1. Cán bộ quản lý tòa nhà B5

Có trách nhiệm:

- Quản lý tài khoản và thông tin sinh viên.
- Nhập dữ liệu sinh viên từ Excel.
- Quản lý phòng và cơ sở vật chất.
- Tiếp nhận, xử lý yêu cầu sửa chữa và phản ánh.
- Lập hóa đơn, kiểm tra và xác nhận khoản thu.
- Xem Dashboard, thống kê và đăng thông báo.

### 2.2. Sinh viên nội trú

Có thể:

- Đăng nhập và quản lý thông tin cá nhân.
- Tra cứu thông tin phòng.
- Xem thông báo.
- Gửi yêu cầu sửa chữa kèm ảnh.
- Gửi phản ánh/khiếu nại.
- Xem hóa đơn và thanh toán bằng mã QR.
- Gửi yêu cầu đăng ký trả phòng.

### 2.3. Ma trận quyền truy cập

| Chức năng | Cán bộ quản lý | Sinh viên |
|---|---|---|
| Dashboard KPI và biểu đồ | Toàn quyền | Không hiển thị |
| Quản lý phòng và CSVC | Thêm, sửa, xóa/cập nhật | Không hiển thị |
| Quản lý tài khoản và nhập Excel | Quản lý, cấp tài khoản | Chỉ xem và sửa hồ sơ cá nhân |
| Gửi báo hỏng và phản ánh | Tiếp nhận, duyệt, xử lý | Gửi yêu cầu, đính kèm ảnh |
| Hóa đơn và thanh toán | Lập/duyệt/xác nhận hóa đơn | Xem hóa đơn, thanh toán QR |
| Bảng tin | Đăng và quản lý | Xem thông báo |

## 3. Yêu cầu chức năng

Các yêu cầu dưới đây được chuẩn hóa theo 12 User Stories và ma trận RTM trong báo cáo.

### FR-01 — Nhập tự động danh sách sinh viên từ Excel

- **Tác nhân:** Cán bộ quản lý.
- **Mô tả:** Cho phép tải lên file danh sách sinh viên từ Excel; hệ thống xử lý dữ liệu để quản lý sinh viên, bố trí phòng và cấp tài khoản.
- **Định dạng được yêu cầu:** `.xlsx`, `.xls`, `.csv`.
- **Mục tiêu hiệu năng được nêu:** Nạp 100+ không quá 3 giây với file 100 dòng.
- **Kết quả mong đợi:** Danh sách sinh viên được nhập và lưu vào hệ thống.

### FR-02 — Gửi yêu cầu sửa chữa kèm hình ảnh

- **Tác nhân:** Sinh viên nội trú.
- **Mô tả:** Cho phép sinh viên chọn phòng, mô tả sự cố và chụp/đính kèm ảnh hiện trạng cơ sở vật chất.
- **Kết quả mong đợi:** Yêu cầu được lưu và chuyển đến cán bộ quản lý để tiếp nhận.

### FR-03 — Thanh toán hóa đơn qua VietQR

- **Tác nhân:** Sinh viên nội trú.
- **Mô tả:** Sinh mã VietQR theo hóa đơn, bao gồm số tiền và nội dung chuyển khoản.
- **Kết quả mong đợi:** Sinh viên có thể quét mã bằng ứng dụng ngân hàng và thực hiện thanh toán.
- **Ghi chú:** Tạo mã QR không đồng nghĩa với việc hệ thống tự động xác nhận tiền đã vào tài khoản.

### FR-04 — Xét duyệt thanh toán và đối soát công nợ

- **Tác nhân:** Cán bộ quản lý.
- **Mô tả:** Cho phép kiểm tra giao dịch sinh viên đã chuyển khoản, xác nhận trạng thái hóa đơn và theo dõi công nợ.
- **Kết quả mong đợi:** Trạng thái hóa đơn và dữ liệu thu phí được cập nhật.
- **Giới hạn hiện tại:** Báo cáo nêu ban quản lý vẫn đối soát thủ công; chưa kết nối API ngân hàng.

### FR-05 — Phân quyền vai trò (RBAC)

- **Tác nhân:** Người dùng hệ thống.
- **Mô tả:** Phân tách quyền giữa cán bộ quản lý và sinh viên.
- **Kết quả mong đợi:** Sinh viên không thể truy cập các chức năng chỉ dành cho quản lý; quản lý có quyền sử dụng các chức năng quản trị.

### FR-06 — Hỗ trợ khôi phục quyền truy cập tài khoản

- **Tác nhân:** Sinh viên hoặc cán bộ quản lý.
- **Mô tả yêu cầu:** Cung cấp quy trình an toàn để khôi phục quyền truy cập tài khoản.
- **Hiện trạng trong mã nguồn:** Người dùng đã đăng nhập có thể đổi mật khẩu sau khi nhập mật khẩu hiện tại. Email reset tự động chưa được cấu hình; màn hình/API hướng dẫn liên hệ Ban Quản lý và không tiết lộ email có tài khoản hay không.
- **Khoảng trống:** Chưa có reset token, thời hạn token hoặc xác minh qua email; yêu cầu đầy đủ về tự phục vụ chưa được đáp ứng.

### FR-07 — Quản lý hồ sơ và đăng ký trả phòng

- **Tác nhân:** Sinh viên nội trú.
- **Mô tả:** Cho phép xem thông tin lưu trú cá nhân, cập nhật thông tin và gửi yêu cầu xin trả phòng trực tuyến.
- **Kết quả mong đợi:** Yêu cầu trả phòng được gửi để cán bộ quản lý xem xét và xử lý.

### FR-08 — Quản lý phòng và cơ sở vật chất

- **Tác nhân:** Cán bộ quản lý.
- **Mô tả:** Cho phép xem, thêm, sửa và xóa thông tin phòng; cập nhật tình trạng phòng và danh mục cơ sở vật chất.
- **Trạng thái phòng được nêu:** Trống, Đầy, Bảo trì.
- **Kết quả mong đợi:** Thông tin phòng và CSVC được cập nhật.

### FR-09 — Điều phối và cập nhật tiến độ sửa chữa

- **Tác nhân:** Cán bộ quản lý.
- **Mô tả:** Xem danh sách yêu cầu, kiểm tra nội dung và ảnh, tiếp nhận và cập nhật trạng thái xử lý.
- **Trạng thái xử lý được nêu trong use case:** Đã tiếp nhận, đang xử lý, hoàn thành.
- **Kết quả mong đợi:** Trạng thái yêu cầu được lưu để sinh viên theo dõi; luồng use case có bước gửi thông báo.

### FR-10 — Gửi và giải quyết phản ánh nội trú

- **Tác nhân:** Sinh viên nội trú và cán bộ quản lý.
- **Mô tả:** Sinh viên gửi phản ánh/khiếu nại về an ninh, vệ sinh hoặc sinh hoạt; cán bộ quản lý tiếp nhận và giải quyết.
- **Kết quả mong đợi:** Phản ánh được ghi nhận và xử lý.

### FR-11 — Dashboard thống kê và xuất báo cáo

- **Tác nhân:** Cán bộ quản lý.
- **Mô tả:** Cung cấp biểu đồ, chỉ số tổng quan và khả năng xuất dữ liệu KTX ra Excel/CSV.
- **Kết quả mong đợi:** Cán bộ quản lý theo dõi được tình hình vận hành và xuất dữ liệu báo cáo.

### FR-12 — Đăng tải và theo dõi bảng tin KTX

- **Tác nhân:** Cán bộ quản lý và sinh viên.
- **Mô tả:** Cán bộ quản lý đăng thông báo chung cho tòa nhà hoặc gửi đến phòng cụ thể; sinh viên xem nội dung thông báo.
- **Kết quả mong đợi:** Thông báo được hiển thị tới đúng nhóm người dùng.

## 4. Yêu cầu phi chức năng

> Các tiêu chí dưới đây là yêu cầu và cách kiểm chứng được nêu trong báo cáo. Không coi là kết quả đã đạt nếu chưa có số liệu đo hoặc biên bản kiểm thử.

### NFR-01 — Hiệu năng (Performance Efficiency)

- Thời gian chuyển trang mục tiêu: không quá 100 ms.
- Nạp file Excel 100 sinh viên: không quá 3,0 giây.
- Cách kiểm chứng được đề xuất: dùng Chrome DevTools, đo chuyển trang 10 lần và lấy trung bình; thử nhập file 100 dòng, lặp 5 lần.

### NFR-02 — Khả năng tương thích (Compatibility)

- Đọc các định dạng `.xlsx`, `.xls`, `.csv`.
- Giữ đúng dữ liệu và font tiếng Việt khi nhập.
- Mã QR tương thích chuẩn Napas 247.
- Kiểm tra quét mã bằng MB Bank và ít nhất một ứng dụng ngân hàng khác.

### NFR-03 — Khả năng sử dụng (Usability)

- Giao diện responsive trên Desktop, Tablet và Mobile.
- Không vỡ bố cục hoặc xuất hiện cuộn ngang khi sử dụng trên điện thoại.
- Nhận diện màu đỏ theo định hướng HUST.

### NFR-04 — Độ tin cậy (Reliability)

- Sao lưu dữ liệu hằng ngày và có thể khôi phục.
- Dùng transaction cho thao tác quan trọng như lập hóa đơn và nhập Excel hàng loạt.
- Nếu thao tác thất bại, dữ liệu không được lưu dở dang.
- Có hộp thoại xác nhận trước khi xóa dữ liệu.

### NFR-05 — Bảo mật (Security)

- Phân quyền RBAC giữa cán bộ quản lý và sinh viên.
- Mật khẩu được che khi nhập.
- Có thể đổi mật khẩu sau khi xác thực mật khẩu hiện tại; nếu quên mật khẩu, hệ thống hướng dẫn liên hệ Ban Quản lý. Email reset tự động chưa cấu hình.
- Người dùng sinh viên không được truy cập trực tiếp chức năng quản lý.

## 5. Quy tắc nghiệp vụ và ràng buộc

1. Hệ thống có hai vai trò chính: `manager` và `student`.
2. Chức năng quản trị phòng, CSVC, tài khoản và Dashboard chỉ dành cho cán bộ quản lý.
3. Sinh viên chỉ gửi yêu cầu sửa chữa/ phản ánh cho dữ liệu lưu trú của mình theo quyền được cấp.
4. Mã VietQR chứa số tiền và nội dung thanh toán theo hóa đơn.
5. Ban quản lý phải kiểm tra giao dịch chuyển khoản trước khi xác nhận thu tiền theo quy trình hiện được mô tả.
6. Đăng ký trả phòng cần được cán bộ quản lý xét duyệt.
7. Yêu cầu sửa chữa cần có trạng thái để theo dõi quá trình xử lý.

## 6. Dữ liệu liên quan

Các thực thể/bảng dữ liệu được nêu trong RTM:

- `students`
- `managerAccount`
- `rooms`
- `repairs`
- `bills`
- `feedbacks`
- `notices`

Tài liệu nguồn chưa cung cấp schema chi tiết, kiểu dữ liệu, quan hệ khóa hoặc ràng buộc toàn vẹn ở mức CSDL.

## 7. Giới hạn và nội dung ngoài phạm vi đã xác nhận

- Tự động đối soát ngân hàng bằng API: hướng phát triển, chưa được xác nhận là đã triển khai.
- Thông báo thời gian thực khi hóa đơn hoặc yêu cầu sửa chữa đổi trạng thái: hướng phát triển.
- Xử lý vi phạm nội trú và tính điện/nước chi tiết: hướng phát triển.
- Mở rộng cho nhiều tòa nhà: hướng phát triển.
- Quét ảnh đồng hồ điện/nước và chat trực tiếp: là các đề xuất được người khảo sát quan tâm cho phiên bản tiếp theo, không mặc định là chức năng hiện tại.

## 8. Tiêu chí nghiệm thu tổng quát

Một yêu cầu chỉ nên được xác nhận hoàn thành khi có đủ:

1. Chức năng tương ứng trên hệ thống/demo.
2. Kết quả thực hiện theo luồng chính.
3. Kết quả kiểm thử hoặc bằng chứng thao tác.
4. Không vi phạm phân quyền và các yêu cầu phi chức năng liên quan.

Tham khảo danh sách kiểm thử trong [`TEST_REPORT.md`](./TEST_REPORT.md) và ma trận truy vết trong [`TRACEABILITY.md`](./TRACEABILITY.md).

## 9. Ánh xạ mã Use Case

Mã Use Case thống nhất theo định dạng UC-xx (UC-01..UC-12), tương ứng 1-1 với FR-01..FR-12.
Bảng đặc tả Use Case chi tiết đã được đánh lại mã theo danh sách này.

| FR | UC | Ghi chú |
|---|---|---|
| FR-05 | UC-05 | Bao gồm luồng đăng nhập/đăng xuất |
| FR-06 | UC-06 | Đổi mật khẩu; hướng dẫn liên hệ BQL khi quên |
| FR-03 | UC-03 | Sinh viên thanh toán VietQR |
| FR-04 | UC-04 | Quản lý xác nhận thu tiền, đối soát |
| FR-11 | UC-11 | Dashboard và xuất báo cáo |
| FR-12 | UC-12 | Bảng tin (tách khỏi UC-11) |
