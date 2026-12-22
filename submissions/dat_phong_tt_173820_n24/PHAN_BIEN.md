# PHẢN BIỆN BÀI NỘP CUỐI KỲ – NHÓM N24

**Dự án:** StayEasy – Website đặt phòng trực tuyến  
**Nhóm:** N24  
**Pull Request:** [PR #73](https://github.com/fossbk-spec/ktpmud-project/pull/73)

---

## Câu 1. Phân tích ba tuyến HTTP và mức độ đáp ứng yêu cầu thay thế REST API

Theo phương án thay thế đã được giảng viên chấp thuận, nhóm sử dụng các tuyến HTTP thực tế của ứng dụng Django để phân tích thay cho việc xây dựng REST API riêng.

### 1.1. Tuyến tìm kiếm phòng trống

- **URI:** `/h/<slug:slug>/availability/`
- **Phương thức:** GET.
- **Chức năng:** Cho phép khách hàng tìm kiếm phòng trống theo khách sạn, ngày nhận phòng, ngày trả phòng và số lượng khách.
- **Đầu vào:** Dữ liệu được tiếp nhận từ `request.GET`.
- **Validation:** Sử dụng `SearchForm` để kiểm tra ngày nhận phòng, ngày trả phòng và số lượng khách.
- **Xử lý nghiệp vụ:** Kiểm tra khách sạn có đang mở chức năng đặt phòng hay không, loại phòng có hoạt động hay không, sức chứa và tình trạng phòng trống.
- **Phản hồi:** Trả về trang kết quả tìm kiếm hoặc hiển thị lỗi nếu dữ liệu không hợp lệ.
- **Minh chứng:** `src/bookings/urls.py`, `src/bookings/views.py`, `src/bookings/forms.py`.

### 1.2. Tuyến đặt phòng

- **URI:** `/h/<slug:slug>/book/`
- **Phương thức:** GET và POST.
- **Chức năng:** Hiển thị biểu mẫu và tiếp nhận yêu cầu đặt phòng.
- **Đầu vào:** Ngày nhận phòng, ngày trả phòng, số lượng khách, loại phòng và thông tin khách hàng.
- **Validation:** Sử dụng `SearchForm` và `GuestForm`; kiểm tra loại phòng thuộc đúng khách sạn, trạng thái hoạt động và sức chứa.
- **Xử lý nghiệp vụ:** Khi khách hàng gửi yêu cầu POST hợp lệ, hệ thống gọi `create_booking()` để tạo thông tin đặt phòng.
- **Kiểm soát đặt trùng:** Sử dụng transaction và `select_for_update()` trong quá trình xử lý dữ liệu đặt phòng.
- **Phản hồi:** Nếu thành công, hệ thống cấp quyền truy cập phiên cho mã đặt phòng và chuyển hướng đến trang chi tiết; nếu thất bại, hiển thị thông báo phù hợp.
- **Minh chứng:** `src/bookings/urls.py`, `src/bookings/views.py`, `src/bookings/forms.py`, `src/bookings/services.py`.

### 1.3. Tuyến xác nhận thanh toán

- **URI:** `/manage/payments/<int:pk>/confirm/`
- **Phương thức:** POST.
- **Chức năng:** Cho phép nhân viên có quyền phù hợp xác nhận thanh toán.
- **Đầu vào:** Mã thanh toán được truyền qua URL.
- **Kiểm soát truy cập:** Yêu cầu đăng nhập và kiểm tra quyền truy cập khách sạn, vai trò người dùng.
- **Xử lý nghiệp vụ:** Kiểm tra trạng thái thanh toán, trạng thái đặt phòng và thời hạn giữ phòng. Sử dụng transaction và khóa bản ghi khi cập nhật.
- **Phản hồi:** Nếu hợp lệ, hệ thống cập nhật trạng thái thanh toán và đặt phòng; nếu không hợp lệ, từ chối xử lý và chuyển hướng kèm thông báo.
- **Minh chứng:** `src/payments/urls.py`, `src/payments/views.py`.

### 1.4. Mức độ đáp ứng yêu cầu thay thế

Ba tuyến trên cho phép nhóm phân tích các nội dung tương ứng với yêu cầu ban đầu:

- URI và phương thức HTTP.
- Dữ liệu đầu vào và validation.
- Quy trình nghiệp vụ và tương tác với cơ sở dữ liệu.
- Kết quả phản hồi và xử lý lỗi.
- Xác thực, phân quyền và kiểm soát truy cập.
- Kiểm thử và liên kết với mã nguồn thực tế.

Nhóm xác nhận StayEasy sử dụng các tuyến xử lý HTTP của Django Views, không có REST API độc lập trong phiên bản mã nguồn được kiểm tra. Nhóm thực hiện phương án thay thế theo sự chấp thuận của giảng viên, không tự nhận hệ thống có Swagger, OpenAPI hoặc JSON API.

**Minh chứng kiểm thử:**
- `src/bookings/tests.py`: kiểm thử tổng tiền, giữ phòng, chống đặt trùng, phòng bảo trì, hết hạn giữ phòng, tra cứu và luồng đặt phòng.
- `src/payments/tests.py`: hiện chưa có bộ kiểm thử thanh toán độc lập.

---

## Câu 2. Rủi ro bảo mật lớn nhất và cách nhóm xử lý

### 2.1. Rủi ro lớn nhất

Theo đánh giá của nhóm, rủi ro đáng chú ý nhất của StayEasy là truy cập trái phép thông tin đặt phòng hoặc thực hiện thao tác quản lý thanh toán khi người dùng không có đủ quyền.

Hệ thống lưu trữ thông tin khách hàng, dữ liệu đặt phòng và trạng thái thanh toán. Nếu việc kiểm soát truy cập không chặt chẽ, người dùng có thể xem thông tin không thuộc quyền của mình hoặc thực hiện thao tác vượt quá thẩm quyền.

### 2.2. Biện pháp nhóm đã triển khai

**Thứ nhất, kiểm soát truy cập thông tin đặt phòng:**

Hệ thống kiểm tra quyền truy cập phiên tương ứng với mã đặt phòng. Chức năng tra cứu yêu cầu thông tin đối chiếu để hạn chế việc truy cập trái phép.

Minh chứng: `src/bookings/views.py`.

**Thứ hai, kiểm soát quyền nhân viên:**

Các chức năng quản lý và xác nhận thanh toán yêu cầu đăng nhập, đồng thời kiểm tra quyền truy cập khách sạn và vai trò phù hợp.

Minh chứng: `src/payments/views.py`.

**Thứ ba, bảo vệ tính toàn vẹn dữ liệu đặt phòng:**

Hệ thống sử dụng transaction và `select_for_update()` trong quá trình xử lý đặt phòng nhằm hạn chế tình trạng nhiều yêu cầu đồng thời đặt cùng một phòng.

Minh chứng: `src/bookings/services.py`.

**Thứ tư, kiểm soát thao tác thanh toán:**

Các thao tác báo đã thanh toán và xác nhận thanh toán được giới hạn bằng phương thức POST. Hệ thống kiểm tra trạng thái thanh toán, trạng thái đặt phòng và thời hạn giữ phòng trước khi xử lý.

Minh chứng: `src/payments/views.py`.

### 2.3. Hạn chế còn tồn tại

Nhóm chưa thực hiện kiểm thử xâm nhập hoặc kiểm toán bảo mật độc lập. Ngoài ra, bộ kiểm thử thanh toán chuyên biệt chưa được xây dựng đầy đủ.

Nhóm không khẳng định hệ thống đã loại bỏ toàn bộ rủi ro bảo mật. Các biện pháp trên là những kiểm soát đã được triển khai trong phạm vi mã nguồn hiện tại.

### 2.4. Hướng cải thiện

- Bổ sung kiểm thử phân quyền cho từng vai trò người dùng.
- Kiểm thử các trường hợp truy cập trái phép thông tin đặt phòng.
- Bổ sung kiểm thử chuyên biệt cho quy trình thanh toán.
- Rà soát cấu hình bảo mật khi triển khai thực tế.
- Kiểm tra việc quản lý thông tin bí mật và dữ liệu cá nhân.
- Thực hiện kiểm thử bảo mật chuyên sâu trước khi đưa hệ thống vào sử dụng thực tế.

**Minh chứng bổ sung:** Nhóm trình bày chi tiết hơn tại `report/BAO_CAO_BAO_MAT_VA_DANH_GIA_AI.md`.

---

## Câu 3. Thống nhất mã thành viên và bảo đảm ẩn danh

Nhóm đã chỉnh sửa mã thành viên trong file `submission.json` theo định dạng thống nhất:

- `173820_n24_tv1`
- `173820_n24_tv2`
- `173820_n24_tv3`

Nhóm xin phép được bổ sung bảng đối chiếu giữa mã thành viên trên GitHub với họ tên và MSSV thật vào file PDF Bài kiểm tra 3 nộp riêng trên MS Teams để giảng viên thuận tiện kiểm tra và đối chiếu.

---

## Kết luận

Nhóm N24 đã trình bày phương án phân tích các tuyến HTTP Django theo phương án thay thế được giảng viên chấp thuận, đánh giá rủi ro bảo mật của hệ thống và thống nhất mã thành viên theo yêu cầu ẩn danh.

Nhóm cam kết các nội dung trả lời được đối chiếu với mã nguồn, tài liệu và kết quả kiểm thử thực tế trong Pull Request #73.