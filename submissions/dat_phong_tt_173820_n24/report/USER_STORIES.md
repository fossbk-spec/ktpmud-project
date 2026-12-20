# USER STORIES – HỆ THỐNG STAYEASY

> Tài liệu tổng hợp 08 User Stories của dự án StayEasy, được xây dựng từ mục 4.1 và 4.2 trong báo cáo nhóm.
>
> **Lưu ý:** Story Point là ước lượng của nhóm. Các tiêu chí nghiệm thu bên dưới dùng để mô tả hành vi mong đợi. Với những tiêu chí chưa được kiểm thử hoặc chức năng chưa triển khai, không được xem là đã nghiệm thu thành công.

## 1. Tổng hợp User Stories

| Mã | Vai trò | User Story | Giá trị mang lại | Story Point |
|---|---|---|---|---:|
| US-01 | Chủ khách sạn | Là chủ khách sạn, tôi muốn đăng ký tài khoản và chờ duyệt để bắt đầu sử dụng hệ thống cho cơ sở của mình. | Kiểm soát việc tạo tài khoản chủ cơ sở. | 3 |
| US-02 | Admin | Là Admin, tôi muốn duyệt hoặc khóa tài khoản chủ cơ sở để kiểm soát chất lượng nền tảng. | Đảm bảo các tài khoản chủ cơ sở được quản lý. | 2 |
| US-03 | Chủ khách sạn | Là chủ khách sạn, tôi muốn khai báo cơ sở, loại phòng, phòng và giá để khách thấy đúng thông tin khi đặt. | Quản lý thông tin lưu trú và phòng. | 5 |
| US-04 | Chủ khách sạn | Là chủ khách sạn, tôi muốn tạo link đặt phòng riêng cho cơ sở để chia sẻ cho khách đặt trực tiếp. | Giúp khách truy cập trang đặt phòng của cơ sở. | 2 |
| US-05 | Khách hàng | Là khách hàng, tôi muốn tìm phòng trống theo ngày và số khách để chọn được phòng phù hợp. | Tìm được loại phòng đáp ứng nhu cầu. | 3 |
| US-06 | Khách hàng | Là khách hàng, tôi muốn đặt phòng và nhận mã đặt phòng để được ghi nhận đặt chỗ và tra cứu về sau. | Hoàn tất nghiệp vụ đặt phòng. | 5 |
| US-07 | Lễ tân | Là lễ tân, tôi muốn xác nhận thanh toán và thực hiện check-in/check-out để quản lý khách ra vào chính xác. | Quản lý thanh toán và lưu trú. | 3 |
| US-08 | Quản lý | Là quản lý, tôi muốn xem báo cáo doanh thu và công suất phòng để đánh giá hiệu quả kinh doanh. | Hỗ trợ theo dõi hoạt động kinh doanh. | 3 |

**Tổng Story Point: 26 SP.**

## 2. Tiêu chí nghiệm thu (Acceptance Criteria)

### US-01 – Đăng ký tài khoản chủ cơ sở

**Feature:** Đăng ký tài khoản chủ cơ sở.

**Scenario 1: Đăng ký thành công**
- **Given** người đăng ký chưa có tài khoản.
- **When** người đăng ký nhập email và mật khẩu hợp lệ rồi nhấn “Đăng ký”.
- **Then** hệ thống tạo tài khoản ở trạng thái “Chờ duyệt”.
- **And** hệ thống thông báo tài khoản đang chờ Admin xác nhận.

**Scenario 2: Email đã tồn tại**
- **Given** email đã được đăng ký trong hệ thống.
- **When** người đăng ký sử dụng email đó để đăng ký lần nữa.
- **Then** hệ thống không tạo tài khoản trùng.
- **And** hệ thống hiển thị thông báo email đã được đăng ký.

### US-02 – Admin duyệt hoặc khóa tài khoản chủ cơ sở

**Feature:** Quản lý trạng thái tài khoản chủ cơ sở.

**Scenario 1: Admin duyệt tài khoản**
- **Given** tài khoản chủ cơ sở đang ở trạng thái “Chờ duyệt”.
- **When** Admin thực hiện thao tác duyệt tài khoản.
- **Then** trạng thái tài khoản được cập nhật thành “Đã duyệt”.
- **And** tài khoản được phép sử dụng các chức năng tương ứng với quyền được cấp.

**Scenario 2: Admin khóa tài khoản**
- **Given** tài khoản chủ cơ sở đang hoạt động.
- **When** Admin thực hiện thao tác khóa tài khoản.
- **Then** hệ thống cập nhật trạng thái tài khoản thành “Đã khóa”.
- **And** tài khoản bị hạn chế đăng nhập hoặc sử dụng các chức năng theo chính sách hệ thống.

### US-03 – Khai báo cơ sở, loại phòng, phòng và giá

**Feature:** Quản lý thông tin cơ sở lưu trú.

**Scenario 1: Khai báo thông tin hợp lệ**
- **Given** chủ khách sạn đã đăng nhập và có quyền quản lý cơ sở.
- **When** chủ khách sạn nhập đầy đủ thông tin hợp lệ của cơ sở, loại phòng, phòng và giá.
- **Then** hệ thống lưu thông tin tương ứng.
- **And** thông tin được hiển thị đúng trên trang cơ sở.

**Scenario 2: Dữ liệu không hợp lệ**
- **Given** chủ khách sạn đang nhập thông tin cơ sở hoặc phòng.
- **When** chủ khách sạn bỏ trống trường bắt buộc hoặc nhập dữ liệu không hợp lệ.
- **Then** hệ thống hiển thị thông báo lỗi tương ứng.
- **And** không lưu dữ liệu không hợp lệ.

### US-04 – Tạo link đặt phòng riêng cho cơ sở

**Feature:** Chia sẻ trang đặt phòng của cơ sở.

**Scenario 1: Truy cập link đặt phòng**
- **Given** cơ sở đã được tạo và có đường dẫn đặt phòng.
- **When** khách hàng truy cập đường dẫn của cơ sở.
- **Then** hệ thống hiển thị trang thông tin và chức năng tìm phòng của đúng cơ sở.

**Scenario 2: Đường dẫn không hợp lệ**
- **Given** khách hàng truy cập một đường dẫn cơ sở không tồn tại hoặc không hợp lệ.
- **When** hệ thống xử lý yêu cầu.
- **Then** hệ thống thông báo không tìm thấy cơ sở hoặc hiển thị trang lỗi phù hợp.

### US-05 – Tìm phòng trống theo ngày và số khách

**Feature:** Tìm kiếm phòng còn trống.

**Scenario 1: Có phòng phù hợp**
- **Given** cơ sở đang mở đặt phòng và có phòng phù hợp trong khoảng ngày được chọn.
- **When** khách hàng nhập ngày nhận phòng, ngày trả phòng và số lượng khách hợp lệ.
- **Then** hệ thống hiển thị các loại phòng đáp ứng điều kiện tìm kiếm.

**Scenario 2: Không có phòng trống**
- **Given** cơ sở không còn phòng phù hợp trong khoảng ngày được chọn.
- **When** khách hàng thực hiện tìm kiếm.
- **Then** hệ thống thông báo không có phòng phù hợp.

**Scenario 3: Ngày hoặc số khách không hợp lệ**
- **Given** khách hàng đang nhập điều kiện tìm kiếm.
- **When** ngày trả phòng không sau ngày nhận phòng, ngày nhận phòng ở quá khứ hoặc số khách không hợp lệ.
- **Then** hệ thống thông báo lỗi và yêu cầu khách hàng điều chỉnh thông tin.

### US-06 – Đặt phòng và nhận mã đặt phòng

**Feature:** Đặt phòng trực tuyến.

**Scenario 1: Đặt phòng thành công**
- **Given** cơ sở còn phòng loại “Deluxe” trống từ ngày 10/10 đến ngày 12/10.
- **When** khách hàng chọn loại phòng “Deluxe”, nhập họ tên và số điện thoại hợp lệ, sau đó nhấn “Xác nhận đặt phòng”.
- **Then** hệ thống tạo đơn đặt phòng ở trạng thái “Chờ thanh toán”.
- **And** hệ thống hiển thị mã đặt phòng.
- **And** phòng được giữ trong thời gian quy định.

**Scenario 2: Phòng vừa được khách khác giữ**
- **Given** phòng cuối cùng của loại “Deluxe” vừa được khách khác giữ chỗ.
- **When** khách hàng tiếp tục xác nhận đặt phòng.
- **Then** hệ thống thông báo phòng vừa được đặt và yêu cầu chọn phòng khác.
- **And** hệ thống không tạo đơn đặt phòng cho yêu cầu không còn phòng.

**Scenario 3: Không còn phòng trống**
- **Given** cơ sở hết phòng trong khoảng ngày khách hàng chọn.
- **When** khách hàng tìm phòng.
- **Then** hệ thống thông báo không có phòng phù hợp.

**Scenario 4: Tra cứu đơn đặt phòng**
- **Given** khách hàng đã có mã đặt phòng.
- **When** khách hàng nhập mã đặt phòng và số điện thoại tương ứng.
- **Then** hệ thống hiển thị thông tin đơn nếu thông tin tra cứu khớp.
- **And** hệ thống không tiết lộ thông tin đơn nếu thông tin xác thực không khớp.

### US-07 – Xác nhận thanh toán và check-in/check-out

**Feature:** Quản lý thanh toán và trạng thái lưu trú.

**Scenario 1: Xác nhận thanh toán thành công**
- **Given** đơn đặt phòng đang ở trạng thái “Chờ thanh toán” và giao dịch hợp lệ đang chờ xác nhận.
- **When** nhân viên có quyền thực hiện xác nhận thanh toán.
- **Then** hệ thống cập nhật trạng thái thanh toán.
- **And** đơn đặt phòng được chuyển sang trạng thái tương ứng theo quy trình nghiệp vụ.

**Scenario 2: Người không có quyền xác nhận**
- **Given** tài khoản không có quyền quản lý thanh toán của cơ sở.
- **When** tài khoản gửi yêu cầu xác nhận thanh toán.
- **Then** hệ thống từ chối thao tác.
- **And** trạng thái thanh toán và đơn đặt phòng không bị thay đổi.

**Scenario 3: Check-in**
- **Given** đơn đặt phòng đã đủ điều kiện nhận phòng.
- **When** nhân viên thực hiện check-in.
- **Then** hệ thống cập nhật trạng thái lưu trú thành đã nhận phòng.

**Scenario 4: Check-out**
- **Given** khách đang ở trạng thái đã nhận phòng.
- **When** nhân viên thực hiện check-out.
- **Then** hệ thống cập nhật trạng thái lưu trú thành đã trả phòng.

### US-08 – Xem báo cáo doanh thu và công suất phòng

**Feature:** Báo cáo hoạt động kinh doanh.

**Scenario 1: Xem báo cáo theo khoảng thời gian**
- **Given** hệ thống có dữ liệu đặt phòng và thanh toán trong khoảng thời gian được chọn.
- **When** quản lý chọn khoảng thời gian và yêu cầu xem báo cáo.
- **Then** hệ thống tổng hợp doanh thu và công suất phòng theo dữ liệu hiện có.
- **And** hệ thống hiển thị kết quả tương ứng với khoảng thời gian đã chọn.

**Scenario 2: Không có dữ liệu**
- **Given** không có dữ liệu đặt phòng hoặc thanh toán trong khoảng thời gian được chọn.
- **When** quản lý xem báo cáo.
- **Then** hệ thống hiển thị trạng thái không có dữ liệu.
- **And** không hiển thị số liệu doanh thu hoặc công suất phòng sai lệch.

## 3. Phân tích INVEST cho US-06

| Tiêu chí | Phân tích |
|---|---|
| **I – Independent** | Có thể tách nghiệp vụ đặt phòng khỏi thanh toán và check-in/check-out. |
| **N – Negotiable** | Thời gian giữ chỗ và một số quy tắc đặt phòng có thể được thống nhất, điều chỉnh theo yêu cầu. |
| **V – Valuable** | Tạo đơn đặt phòng, đáp ứng nghiệp vụ cốt lõi của hệ thống. |
| **E – Estimable** | Nhóm ước lượng độ phức tạp là 5 Story Point. |
| **S – Small** | Phạm vi có thể chia nhỏ và triển khai trong một Sprint phù hợp. |
| **T – Testable** | Có thể kiểm thử qua các kịch bản đặt phòng thành công, hết phòng và phòng vừa được giữ. |

## 4. Ghi chú về phạm vi và trạng thái triển khai

- US-01 đến US-07 mô tả các nghiệp vụ tài khoản, quản lý cơ sở, tìm kiếm, đặt phòng và vận hành.
- US-08 mô tả chức năng báo cáo doanh thu và công suất phòng. Theo phạm vi triển khai được ghi nhận trong README/báo cáo hiện tại, chức năng báo cáo thống kê chưa được triển khai; vì vậy không trình bày US-08 là chức năng đã hoàn thành.
- Các kịch bản nghiệm thu trong tài liệu là tiêu chí mong đợi. Chỉ đánh dấu **PASS/Đạt** khi có kết quả kiểm thử thực tế và minh chứng tương ứng.
- Cần đối chiếu nội dung này với mã nguồn và Test Report trước khi nộp bản cuối cùng.
