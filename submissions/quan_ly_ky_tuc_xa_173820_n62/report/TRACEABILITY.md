# REQUIREMENTS TRACEABILITY MATRIX (RTM)

## Hệ thống quản lý ký túc xá B5 HUST — Nhóm 62

## 1. Mục đích

Ma trận truy vết liên kết yêu cầu chức năng với User Story, Use Case, module, bảng dữ liệu và Test Case. Cấu trúc mapping dưới đây được giữ theo bảng RTM trong báo cáo dự án.

Chuỗi truy vết:

`Requirement ID → User Story → Use Case → Module → Data Schema → Test Case`

## 2. Ma trận truy vết

| Mã yêu cầu | User Story | Use Case theo RTM | Module | Schema / bảng dữ liệu | Test Case |
|---|---|---|---|---|---|
| FR-01 | US-01 — Nhập tự động sinh viên từ Excel | UC-01 — Nhập tự động danh sách sinh viên | Student Management | `students`, `rooms` | TC-01 |
| FR-02 | US-02 — Báo hỏng CSVC kèm ảnh | UC-02 — Báo hỏng thiết bị và gửi ảnh | Maintenance | `repairs` | TC-02 |
| FR-03 | US-03 — Thanh toán tiền phòng qua VietQR | UC-03 — Thanh toán hóa đơn VietQR | Billing & Payment | `bills` | TC-03 |
| FR-04 | US-04 — Xét duyệt thanh toán và đối soát công nợ | UC-04 — Xét duyệt thu tiền và đối soát | Revenue & Audit | `bills` | TC-04 |
| FR-05 | US-05 — Phân quyền vai trò bảo mật RBAC | UC-05 — Kiểm soát phân quyền RBAC | Auth & Access Control | `managerAccount`, `students` | TC-05 |
| FR-06 | US-06 — Khôi phục quyền truy cập | UC-06 — Đổi mật khẩu / hướng dẫn liên hệ khi quên mật khẩu | Account Recovery | `students`, `managerAccount` (credential hash/salt backend-only) | TC-06 |
| FR-07 | US-07 — Quản lý hồ sơ và đăng ký trả phòng | UC-07 — Quản lý hồ sơ và đăng ký trả phòng | Student Profile & Checkout | `students`, `rooms` | TC-07 |
| FR-08 | US-08 — Quản lý phòng và danh mục CSVC | UC-08 — Quản lý phòng và danh mục CSVC | Room & Asset Management | `rooms` | TC-08 |
| FR-09 | US-09 — Điều phối và cập nhật tiến độ sửa chữa | UC-09 — Điều phối và cập nhật tiến độ sửa chữa | Maintenance | `repairs` | TC-09 |
| FR-10 | US-10 — Gửi và giải quyết phản ánh nội trú | UC-10 — Gửi và giải quyết phản ánh nội trú | Feedback Management | `feedbacks` | TC-10 |
| FR-11 | US-11 — Thống kê Dashboard và xuất báo cáo Excel | UC-11 — Thống kê Dashboard và xuất Excel | Dashboard & Reporting | `rooms`, `students`, `repairs`, `bills` | TC-11 |
| FR-12 | US-12 — Đăng tải và theo dõi bảng tin KTX | UC-12 — Đăng tải và theo dõi bảng tin | Notice Board | `notices` | TC-12 |

## 3. Danh mục User Story

| ID | Tên User Story | Vai trò |
|---|---|---|
| US-01 | Nhập tự động sinh viên từ Excel | Cán bộ quản lý |
| US-02 | Báo hỏng thiết bị cơ sở vật chất kèm ảnh hiện trạng | Sinh viên nội trú |
| US-03 | Thanh toán tiền phòng qua mã VietQR động | Sinh viên nội trú |
| US-04 | Xét duyệt thanh toán và đối soát công nợ | Cán bộ quản lý |
| US-05 | Phân quyền vai trò bảo mật (RBAC) | Cán bộ quản lý |
| US-06 | Khôi phục quyền truy cập tài khoản | Người dùng hệ thống |
| US-07 | Quản lý hồ sơ và đăng ký trả phòng | Sinh viên nội trú |
| US-08 | Quản lý phòng và danh mục CSVC | Cán bộ quản lý |
| US-09 | Điều phối và cập nhật tiến độ sửa chữa | Cán bộ quản lý |
| US-10 | Gửi và giải quyết phản ánh nội trú | Sinh viên nội trú |
| US-11 | Thống kê Dashboard và xuất báo cáo Excel | Cán bộ quản lý |
| US-12 | Đăng tải và theo dõi bảng tin KTX | Cán bộ quản lý |

## 4. Danh mục module

| Module | Phạm vi |
|---|---|
| Student Management | Nhập và quản lý dữ liệu sinh viên |
| Maintenance | Tiếp nhận, theo dõi và cập nhật yêu cầu sửa chữa |
| Billing & Payment | Hóa đơn và thanh toán VietQR |
| Revenue & Audit | Xét duyệt khoản thu và đối soát công nợ |
| Auth & Access Control | Đăng nhập và phân quyền |
| Account Recovery | Đổi mật khẩu sau xác thực; hướng dẫn liên hệ Ban Quản lý nếu quên mật khẩu |
| Student Profile & Checkout | Hồ sơ cá nhân và đăng ký trả phòng |
| Room & Asset Management | Quản lý phòng và cơ sở vật chất |
| Feedback Management | Tiếp nhận phản ánh/khiếu nại |
| Dashboard & Reporting | Thống kê và xuất báo cáo |
| Notice Board | Đăng và xem thông báo |

## 5. Danh mục schema được nhắc trong RTM

| Schema | Ý nghĩa ở mức khái niệm |
|---|---|
| `students` | Dữ liệu sinh viên |
| `managerAccount` | Tài khoản cán bộ quản lý |
| `rooms` | Dữ liệu phòng ở |
| `repairs` | Dữ liệu yêu cầu sửa chữa |
| `bills` | Dữ liệu hóa đơn |
| `feedbacks` | Dữ liệu phản ánh/khiếu nại |
| `notices` | Dữ liệu thông báo |

> Báo cáo không cung cấp định nghĩa cột hoặc quan hệ khóa của các bảng. Không suy diễn schema vật lý từ tên bảng.

## 6. Danh mục Test Case

| Test ID | Mục tiêu kiểm thử | Yêu cầu liên quan |
|---|---|---|
| TC-01 | Kiểm tra nhập danh sách sinh viên từ Excel | FR-01 |
| TC-02 | Kiểm tra gửi báo hỏng kèm ảnh | FR-02 |
| TC-03 | Kiểm tra tạo và sử dụng mã VietQR | FR-03 |
| TC-04 | Kiểm tra xét duyệt thanh toán và đối soát | FR-04 |
| TC-05 | Kiểm tra phân quyền giữa quản lý và sinh viên | FR-05 |
| TC-06 | Kiểm tra đổi mật khẩu và thông báo chung khi quên mật khẩu | FR-06 |
| TC-07 | Kiểm tra hồ sơ sinh viên và đăng ký trả phòng | FR-07 |
| TC-08 | Kiểm tra quản lý phòng và CSVC | FR-08 |
| TC-09 | Kiểm tra cập nhật trạng thái sửa chữa | FR-09 |
| TC-10 | Kiểm tra gửi và xử lý phản ánh nội trú | FR-10 |
| TC-11 | Kiểm tra Dashboard và xuất báo cáo | FR-11 |
| TC-12 | Kiểm tra đăng và xem thông báo | FR-12 |

## 7. Độ bao phủ truy vết theo thiết kế

| Thành phần | Số lượng được thể hiện trong RTM |
|---|---:|
| Functional Requirements | 12 |
| User Stories | 12 |
| Use Case IDs trong RTM | 12 |
| Module mapping | 12 dòng mapping |
| Test Case IDs | 12 |

Đây là độ bao phủ của **tài liệu thiết kế/ma trận RTM**, không phải tỷ lệ test case đã chạy thành công.

## 8. Điểm không nhất quán cần xử lý

Trong báo cáo có sự khác nhau giữa mã Use Case của bảng RTM và bảng đặc tả Use Case chi tiết:

- Bảng RTM ánh xạ FR-01 đến FR-12 với UC-01 đến UC-12 theo các nghiệp vụ trong ma trận.
- Bảng đặc tả use case chi tiết trình bày UC01 đến UC11 theo một thứ tự/nhóm nghiệp vụ khác; ví dụ UC01 là đăng nhập/đăng xuất, UC02 là khôi phục mật khẩu, UC03 là tra cứu phòng, UC10 là lập hóa đơn và xác nhận thu tiền, UC11 là báo cáo/thống kê và bảng tin.
- Vì vậy, mã UC trong RTM không khớp hoàn toàn với mã UC trong bảng đặc tả chi tiết.
- FR-06 mô tả yêu cầu nghiệp vụ; triển khai hiện tại chưa có email reset tự động. TC-06 chưa có kết quả chạy được ghi nhận trong bộ kiểm thử tự động hiện có.

**Đề xuất trước khi nộp bản cuối:**

1. Chọn một danh sách UC chuẩn duy nhất.
2. Đánh lại mã UC trong bảng đặc tả hoặc cập nhật RTM để hai phần thống nhất.
3. Tách rõ UC Dashboard/Reporting và UC Notice Board nếu muốn giữ hai yêu cầu FR-11, FR-12 riêng biệt.
4. Cập nhật lại liên kết UC trong sơ đồ use case, bảng đặc tả và test report.
5. Giữ nguyên các mã FR, US và TC nếu nhóm đã dùng chúng trong các phần khác của báo cáo.

## 9. Liên kết tài liệu

- [`SRS.md`](./SRS.md) — Mô tả FR-01 đến FR-12.
- [`TEST_REPORT.md`](./TEST_REPORT.md) — Mục tiêu và trạng thái kiểm thử.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Nhóm module và thành phần hệ thống.
- [`C4_MODEL.md`](./C4_MODEL.md) — Mô hình Context/Container.
