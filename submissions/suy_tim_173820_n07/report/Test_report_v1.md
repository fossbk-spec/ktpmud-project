# TEST REPORT V1
## HỆ THỐNG QUẢN LÝ BỆNH NHÂN SUY TIM – CARDIOCARE

---

## 1. THÔNG TIN CHUNG

| Thông tin | Nội dung |
|---|---|
| Tên dự án | CardioCare – Hệ thống quản lý bệnh nhân suy tim |
| Nhóm thực hiện | N07 |
| Mã lớp | 173820 |
| Phiên bản báo cáo | Test Report v1 |
| Ngày thực hiện | 30/11/2026 |
| Người thực hiện kiểm thử | Đỗ Việt Anh |
| Phiên bản hệ thống | CardioCare v1.0 |

### 1.1. Mục đích kiểm thử

Báo cáo này được xây dựng nhằm ghi nhận quá trình kiểm thử các chức năng cơ bản của hệ thống CardioCare. Thông qua việc thực hiện các trường hợp kiểm thử, nhóm đánh giá khả năng hoạt động của hệ thống, mức độ đáp ứng yêu cầu chức năng và phát hiện những lỗi có thể phát sinh trong quá trình sử dụng.

### 1.2. Môi trường kiểm thử

| Thành phần | Môi trường |
|---|---|
| Hệ điều hành | Windows 11 |
| Trình duyệt | Microsoft Edge |
| Backend | FastAPI (Python) |
| Frontend | React, Tailwind CSS |
| Cơ sở dữ liệu | PostgreSQL 17 |
| Công cụ kiểm thử | Trình duyệt web, VS Code |

---

## 2. PHẠM VI KIỂM THỬ

Nhóm tập trung kiểm thử 5 nhóm chức năng chính của hệ thống:

| STT | Nhóm chức năng | Đối tượng sử dụng |
|---|---|---|
| 1 | Đăng nhập hệ thống | Admin, Bác sĩ, Bệnh nhân |
| 2 | Nhập chỉ số sinh hiệu | Bệnh nhân |
| 3 | Theo dõi chỉ số sinh hiệu | Bác sĩ |
| 4 | Xử lý và xem dữ liệu bệnh nhân | Bác sĩ |
| 5 | Quản lý tài khoản | Admin |

### 2.1. Phương pháp kiểm thử

- Kiểm thử chức năng (Functional Testing): Kiểm tra khả năng hoạt động của từng chức năng theo yêu cầu.
- Kiểm thử dữ liệu đầu vào (Input Validation Testing): Kiểm tra việc nhập dữ liệu hợp lệ, không hợp lệ hoặc bỏ trống.
- Kiểm thử phân quyền (Authorization Testing): Kiểm tra quyền truy cập tương ứng với từng vai trò người dùng.
- Kiểm thử giao diện (UI Testing): Kiểm tra khả năng hiển thị và thao tác trên giao diện website.

---

## 3. DANH SÁCH CÁC TRƯỜNG HỢP KIỂM THỬ

### 3.1. Kiểm thử chức năng đăng nhập

**Mục tiêu:** Kiểm tra khả năng xác thực tài khoản và truy cập hệ thống theo từng vai trò người dùng.

| Mã Test | Nội dung kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC_LOGIN_01 | Đăng nhập với tài khoản và mật khẩu hợp lệ | Đăng nhập thành công | Đăng nhập thành công | Pass |
| TC_LOGIN_02 | Đăng nhập với mật khẩu không chính xác | Hiển thị thông báo lỗi | Hiển thị thông báo lỗi | Pass |
| TC_LOGIN_03 | Đăng nhập với tài khoản không tồn tại | Không cho phép đăng nhập | Không cho phép đăng nhập | Pass |
| TC_LOGIN_04 | Yêu cầu khôi phục mật khẩu | Hiển thị form nhập thông tin | Hiển thị form nhập thông tin | Pass |

**Ảnh minh chứng:**

![Giao diện đăng nhập](screenshorts\login.png)

![Kết quả đăng nhập không hợp lệ](screenshots/login-failed.png)

![Giao diện lấy lại mật khẩu](screenshots/losspass.png)

---

### 3.2. Kiểm thử chức năng nhập chỉ số sinh hiệu (Bệnh nhân)

**Mục tiêu:** Kiểm tra khả năng nhập và lưu trữ các chỉ số sinh hiệu của bệnh nhân trên hệ thống.

| Mã Test | Nội dung kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC_VITAL_01 | Nhập đầy đủ các chỉ số sinh hiệu hợp lệ | Dữ liệu được ghi nhận thành công | Dữ liệu được ghi nhận thành công | Pass |
| TC_VITAL_02 | Bỏ trống trường dữ liệu bắt buộc | Hệ thống yêu cầu bổ sung thông tin | Hệ thống yêu cầu bổ sung thông tin | Pass |
| TC_VITAL_03 | Kiểm tra dữ liệu sau khi lưu | Hiển thị thông tin vừa nhập chính xác | Hiển thị thông tin vừa nhập chính xác | Pass |

**Ảnh minh chứng:**

![Giao diện nhập chỉ số sinh hiệu](screenshots/patient-vitals-input.png)

---

### 3.3. Kiểm thử chức năng theo dõi chỉ số sinh hiệu (Bác sĩ)

**Mục tiêu:** Kiểm tra khả năng hiển thị, theo dõi và tra cứu các chỉ số sinh hiệu đã được ghi nhận từ bệnh nhân

| Mã Test | Nội dung kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC_TRACK_01 | Bác sĩ truy cập chức năng theo dõi chỉ số | Hiển thị dữ liệu sinh hiệu của bệnh nhân | Hiển thị dữ liệu sinh hiệu của bệnh nhân | Pass |
| TC_TRACK_02 | Kiểm tra biểu đồ theo dõi chỉ số | Biểu đồ thể hiện dữ liệu tương ứng | Biểu đồ thể hiện dữ liệu tương ứng | Pass |
| TC_TRACK_03 | Kiểm tra dashboard khi có cảnh báo | Hiển thị cảnh báo | Hiển thị cảnh báo | Pass |

**Ảnh minh chứng:**

![Giao diện theo dõi chỉ số sinh hiệu](screenshots\doctor-vitals-tracking.png)

---

### 3.4. Kiểm thử chức năng xử lý dữ liệu (Bác sĩ)

**Mục tiêu:** Kiểm tra khả năng truy cập, xem và xử lý thông tin bệnh nhân của tài khoản bác sĩ.

| Mã Test | Nội dung kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC_DOCTOR_01 | Bác sĩ theo dõi trạng thái đồng bộ thông tin | Hiển thị các trạng thái chuẩn hóa | Hiển thị các trạng thái chuẩn hóa | Pass |

**Ảnh minh chứng:**

![Giao diện xử lý dữ liệu](screenshots/doctor-data-processing.png)

---

### 3.5. Kiểm thử chức năng quản lý tài khoản (Admin)

**Mục tiêu:** Kiểm tra khả năng quản lý tài khoản người dùng và phân quyền của quản trị viên.

| Mã Test | Nội dung kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC_ADMIN_01 | Admin truy cập danh sách tài khoản | Hiển thị danh sách tài khoản người dùng | Hiển thị danh sách tài khoản người dùng | Pass |
| TC_ADMIN_02 | Admin đổi mật khẩu | Tài khoản được đổi mật khẩu | Tài khoản được đổi mật khẩu | Pass |
| TC_ADMIN_03 | Admin khóa tài khoản | Tài khoản bị khóa | Tài khoản bị khóa | Pass |
| TC_ADMIN_04 | Admin mở khóa tài khoản | Tài khoản được mở khóa | Tài khoản được mở khóa | Pass |

**Ảnh minh chứng:**

![Giao diện quản lý tài khoản Admin](screenshots/admin-accounts.png)

![Giao diện cập nhật mật khẩu tài khoản](screenshots\admin-password-edit.png)

---

## 4. TỔNG HỢP KẾT QUẢ KIỂM THỬ

Sau khi hoàn thành các trường hợp kiểm thử, nhóm tiến hành thống kê và đánh giá kết quả.

| Chỉ tiêu | Số lượng |
|---|---:|
| Tổng số Test Case | 15 |
| Số Test Case Pass | 15 |
| Số Test Case Fail | 0 |
| Số Test Case Pending | 0 |
| Tỷ lệ Pass trên các Test Case đã thực hiện | 100% |


---

## 5. CÁC LỖI PHÁT HIỆN VÀ HƯỚNG KHẮC PHỤC

Trong quá trình kiểm thử, chưa ghi nhận lỗi trong phạm vi các chức năng đã kiểm thử.

---

## 6. ĐÁNH GIÁ CHUNG

Thông qua quá trình kiểm thử, nhóm tiến hành đánh giá khả năng hoạt động của các chức năng chính trong hệ thống CardioCare, bao gồm đăng nhập, nhập chỉ số sinh hiệu của bệnh nhân, theo dõi chỉ số sinh hiệu, xử lý dữ liệu dành cho bác sĩ và quản lý tài khoản dành cho quản trị viên.

Các trường hợp kiểm thử đã thực hiện cho thấy những chức năng được kiểm tra đáp ứng kết quả mong đợi. Những chức năng chưa hoàn tất kiểm thử sẽ tiếp tục được đánh giá trong quá trình phát triển và hoàn thiện hệ thống.

Do phạm vi của phiên bản Test Report v1 tập trung vào các chức năng cơ bản, một số khía cạnh như hiệu năng, bảo mật chuyên sâu và khả năng chịu tải chưa được đánh giá đầy đủ.

---

## 7. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Test Report v1 là tài liệu ghi nhận kết quả kiểm thử ban đầu của hệ thống CardioCare. Thông qua các trường hợp kiểm thử đã xây dựng, nhóm có cơ sở đánh giá hoạt động của các chức năng chính và xác định những nội dung cần tiếp tục cải thiện.

Trong các phiên bản tiếp theo, nhóm định hướng mở rộng phạm vi kiểm thử, bổ sung kiểm thử tự động cho các thành phần Backend và Frontend, tăng cường kiểm thử tích hợp giữa các chức năng và đánh giá mức độ bao phủ kiểm thử của mã nguồn.

Báo cáo sẽ tiếp tục được cập nhật dựa trên quá trình hoàn thiện và phát triển hệ thống.

---

**Nhóm thực hiện: N07**

**Dự án: CardioCare – Hệ thống quản lý bệnh nhân suy tim**

**Phiên bản tài liệu: Test Report v1**