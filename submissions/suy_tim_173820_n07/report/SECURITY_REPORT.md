# BÁO CÁO ĐÁNH GIÁ BẢO MẬT (SECURITY REPORT)
## HỆ THỐNG QUẢN LÝ BỆNH NHÂN SUY TIM – CARDIOCARE

**Nhóm thực hiện:** N07  
**Mã lớp:** 173820  
**Phiên bản hệ thống:** CardioCare v1.0  
**Phạm vi tài liệu:** Đánh giá bảo mật ở mức dự án học phần  
**Tài liệu liên quan:** Test Report v1

---

## 1. GIỚI THIỆU

### 1.1. Mục đích

Báo cáo này ghi nhận việc xem xét các vấn đề bảo mật cơ bản của hệ thống CardioCare. Mục tiêu là nhận diện những cơ chế bảo vệ đã được xây dựng, đánh giá một số điểm cần chú ý trong mã nguồn và đề xuất hướng cải thiện phù hợp với phạm vi của dự án học phần.

CardioCare là hệ thống web hỗ trợ quản lý thông tin bệnh nhân suy tim, theo dõi chỉ số sinh hiệu và quản lý hoạt động của các nhóm người dùng. Do hệ thống có xử lý thông tin tài khoản và dữ liệu sức khỏe mô phỏng, việc xem xét xác thực, phân quyền và lưu trữ dữ liệu là cần thiết.

### 1.2. Phạm vi đánh giá

Báo cáo tập trung vào các nội dung:

- Xác thực tài khoản và quản lý phiên đăng nhập.
- Phân quyền theo vai trò admin, bác sĩ và bệnh nhân.
- Cách xử lý mật khẩu và token.
- Kiểm soát dữ liệu đầu vào ở một số API.
- Cách lưu trữ dữ liệu ở phía trình duyệt.
- Một số cấu hình và thực hành bảo vệ thông tin trong quá trình phát triển.

Báo cáo chưa phải kết quả kiểm định bảo mật chuyên nghiệp, chưa bao gồm kiểm thử xâm nhập toàn diện, đánh giá chịu tải hoặc chứng nhận tuân thủ tiêu chuẩn an toàn thông tin y tế.

### 1.3. Cơ sở thực hiện

Việc đánh giá được xây dựng từ:

- Mã nguồn dự án Cardio Care
- Nội dung Test Report v1.
- Thông tin mô tả về công nghệ và phạm vi sử dụng được mô tả trong file README.


---

## 2. TỔNG QUAN CÁC THÀNH PHẦN LIÊN QUAN ĐẾN BẢO MẬT

### 2.1. Kiến trúc hệ thống

CardioCare được xây dựng theo mô hình ứng dụng web gồm:

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| Frontend | React, Tailwind CSS | Hiển thị giao diện và tiếp nhận thao tác người dùng |
| Backend | FastAPI | Cung cấp API và xử lý yêu cầu |
| ORM | SQLAlchemy | Hỗ trợ thao tác với cơ sở dữ liệu |
| Cơ sở dữ liệu | PostgreSQL | Lưu trữ thông tin tài khoản và dữ liệu hệ thống |
| Xác thực | JWT | Tạo token cho phiên đăng nhập |
| Băm mật khẩu | bcrypt | Băm mật khẩu trước khi lưu trữ |

### 2.2. Các nhóm dữ liệu cần được bảo vệ

Trong phạm vi hệ thống, các nhóm dữ liệu cần được quan tâm gồm:

- Thông tin định danh và thông tin tài khoản người dùng.
- Thông tin phân loại vai trò và trạng thái tài khoản.
- Hồ sơ bệnh nhân và chỉ số sinh hiệu.
- Lịch hẹn, cảnh báo và thông tin theo dõi.
- Thông tin xác thực và dữ liệu phục vụ phiên đăng nhập.

Dữ liệu sử dụng trong quá trình trình diễn và kiểm thử là dữ liệu giả lập, không sử dụng hồ sơ bệnh án hoặc thông tin cá nhân thật.

---

## 3. CÁC CƠ CHẾ BẢO MẬT ĐƯỢC GHI NHẬN

### 3.1. Xác thực người dùng

Backend có API đăng nhập, thực hiện tìm kiếm tài khoản, kiểm tra trạng thái hoạt động và xác minh mật khẩu. Khi thông tin đăng nhập hợp lệ, hệ thống tạo JWT chứa thông tin định danh người dùng và vai trò.

Ở phía frontend, thông tin phiên đăng nhập được sử dụng để xác định giao diện tương ứng với vai trò người dùng. Khi đăng xuất, một số thông tin phiên được xóa khỏi bộ nhớ lưu trữ của trình duyệt.

### 3.2. Băm mật khẩu

Mã nguồn backend sử dụng thư viện bcrypt để tạo giá trị băm mật khẩu trước khi lưu vào trường dữ liệu dành cho mật khẩu. Đây là cách tiếp cận phù hợp hơn so với lưu mật khẩu trực tiếp dưới dạng văn bản thông thường.

Tuy nhiên, việc sử dụng bcrypt trong một hàm xử lý chưa đủ để kết luận toàn bộ luồng tài khoản đều được bảo vệ nhất quán. Cần rà soát các luồng đăng ký, quản lý tài khoản và dữ liệu lưu phía trình duyệt để bảo đảm không phát sinh cách lưu trữ khác.

### 3.3. Token đăng nhập

Hệ thống có cơ chế tạo JWT và thiết lập thời hạn cho token. Token được sử dụng ở frontend để duy trì trạng thái đăng nhập.

Qua xem xét mã nguồn backend , nhóm chức năng tạo token đã xuất hiện, nhưng chưa bổ sung cơ chế xác minh token được áp dụng đồng nhất cho các API nghiệp vụ được xem xét. Vì vậy, việc tạo JWT chưa đủ là bằng chứng rằng mọi API đã được bảo vệ bằng xác thực.

### 3.4. Kiểm tra dữ liệu đầu vào

Một số schema của backend sử dụng Pydantic để khai báo kiểu dữ liệu và giới hạn giá trị, ví dụ như các trường chỉ số sinh hiệu có ràng buộc về khoảng giá trị. Cách làm này hỗ trợ phát hiện dữ liệu không đúng định dạng hoặc nằm ngoài giới hạn đã khai báo.

---

## 4. ĐÁNH GIÁ CÁC KHÍA CẠNH BẢO MẬT

### 4.1. Đánh giá xác thực

| Nội dung | Nhận xét từ mã nguồn | Đánh giá |
|---|---|---|
| Kiểm tra tài khoản khi đăng nhập | Có kiểm tra tài khoản và trạng thái hoạt động | Đã có cơ chế cơ bản |
| Xác minh mật khẩu | Có sử dụng hàm kiểm tra mật khẩu với bcrypt | Đã có cơ chế cơ bản; cần rà soát tính nhất quán |
| Tạo token | Có tạo JWT với thời hạn | Đã có cơ chế tạo token |
| Xác minh token trên API nghiệp vụ | Chưa áp dụng đồng nhất trong các API được xem xét | Cần cải thiện trong các phiên bản sau|

### 4.2. Đánh giá phân quyền

Giao diện CardioCare có phân nhánh hiển thị theo vai trò như bệnh nhân, bác sĩ và admin. Đây là cách tổ chức giao diện giúp người dùng tiếp cận các chức năng tương ứng.

Phân quyền ở giao diện không thay thế cho kiểm tra quyền tại backend. Thông qua xem xét các API nghiệp vụ trong mã nguồn, chưa có cơ chế kiểm tra vai trò người dùng được áp dụng đồng nhất trước khi xử lý yêu cầu.

Do đó, mức độ phân quyền ở phía máy chủ là nội dung cần cải thiện, thay vì kết luận rằng việc ẩn hoặc hiện trang trên frontend đã bảo đảm an toàn.

### 4.3. Đánh giá lưu trữ dữ liệu phía trình duyệt

Frontend sử dụng localStorage để lưu một số thông tin phục vụ phiên đăng nhập và hoạt động của giao diện. Cách triển khai này thuận tiện cho một bản mô phỏng và trình diễn chức năng.

Tuy nhiên, các thao tác có ảnh hưởng đến dữ liệu cần được xác minh ở backend trong hệ thống triển khai thực tế.

---

## 5. PHƯƠNG PHÁP VÀ PHẠM VI KIỂM THỬ

### 5.1. Phương pháp đánh giá

Báo cáo sử dụng hai nguồn đánh giá:

1. **Xem xét tĩnh mã nguồn:** đọc các thành phần xác thực, tạo token, xử lý dữ liệu đầu vào, lưu trữ frontend và các API liên quan.
2. **Tham chiếu kiểm thử chức năng:** sử dụng Test Report v1 để xác định những chức năng đã được nhóm kiểm thử trong môi trường dự án.


### 5.2. Danh sách nội dung đánh giá bảo mật

| STT | Nội dung đánh giá | Phương pháp | Kết quả ghi nhận |
|---|---|---|---|
| 1 | Cơ chế đăng nhập | Xem xét mã nguồn | Có xử lý xác thực tài khoản và mật khẩu |
| 2 | Băm mật khẩu | Xem xét mã nguồn | Có sử dụng bcrypt |
| 3 | Tạo JWT | Xem xét mã nguồn | Có tạo token và thời hạn |
| 4 | Xác minh token trên API | Xem xét các API được cung cấp | Chưa áp dụng đồng nhất |
| 5 | Phân quyền theo vai trò | Xem xét frontend và backend | Có phân nhánh giao diện; kiểm tra quyền backend cần cải thiện |
| 6 | Kiểm tra dữ liệu đầu vào | Xem xét schema API | Có ràng buộc dữ liệu ở một số trường |
| 7 | Lưu trữ phía trình duyệt | Xem xét mã nguồn frontend | Có sử dụng localStorage; cần giới hạn dữ liệu nhạy cảm lưu tại đây |


---

## 6. HẠN CHẾ VÀ HƯỚNG CẢI THIỆN

### 6.1. Hạn chế được ghi nhận

Qua phạm vi đánh giá, hệ thống có một số hạn chế:

- Cơ chế xác thực token chưa thể hiện đồng nhất trên các API nghiệp vụ được xem xét.
- Việc phân quyền chủ yếu thể hiện rõ ở luồng giao diện; kiểm tra quyền ở backend cần hoàn thiện.
- Một số dữ liệu nghiệp vụ được lưu ở phía trình duyệt, phù hợp với mục đích mô phỏng nhưng chưa phù hợp để làm cơ chế bảo vệ dữ liệu cho hệ thống triển khai thực tế.
- Chưa thực hiện kiểm thử bảo mật chuyên sâu.
### 6.2. Đề xuất cải thiện

| STT | Nội dung | Hướng cải thiện |
|---|---|---|
| 1 | Xác thực API | Bổ sung cơ chế xác minh JWT ở backend cho các API cần bảo vệ |
| 2 | Phân quyền | Kiểm tra vai trò và quyền sở hữu dữ liệu trước khi xử lý yêu cầu |
| 3 | Mật khẩu | Duy trì cơ chế băm mật khẩu nhất quán trong mọi luồng tài khoản |
| 4 | Lưu trữ frontend | Hạn chế lưu dữ liệu nhạy cảm ở trình duyệt |
| 5 | Cấu hình | Tách thông tin cấu hình nhạy cảm khỏi mã nguồn |
| 6 | Dữ liệu đầu vào | Bổ sung kiểm tra dữ liệu ở backend cho các API nghiệp vụ |
| 7 | Kiểm thử | Xây dựng thêm test case bảo mật và kiểm thử tự động |
---

## 7. KẾT LUẬN

Báo cáo đã xem xét một số cơ chế bảo mật cơ bản của CardioCare dựa trên mã nguồn và tài liệu kiểm thử chức năng hiện có. Hệ thống đã có những thành phần nền tảng như xử lý đăng nhập, tạo JWT, sử dụng bcrypt và kiểm tra một số dữ liệu đầu vào.

Bên cạnh đó, việc xác minh token và kiểm tra quyền ở backend, quản lý dữ liệu phía trình duyệt vẫn là những nội dung cần tiếp tục cải thiện. Các nhận xét về bảo mật được được thực hiện ở mức xem xét mã nguồn và tài liệu hiện có.

Nhìn chung, quá trình đánh giá đã giúp nhóm nhận thức rõ hơn vai trò của bảo mật trong quy trình phát triển phần mềm, đồng thời xác định được những nội dung cần ưu tiên nếu tiếp tục phát triển CardioCare ở những phiên bản tiếp theo.

---

**Nhóm thực hiện:** N07  
**Dự án:** CardioCare – Hệ thống quản lý bệnh nhân suy tim  
**Tài liệu:** Security Report
