# 04. DATABASE DESIGN AND DATA DOCUMENTATION
# THIẾT KẾ CƠ SỞ DỮ LIỆU VÀ TÀI LIỆU DỮ LIỆU – CARDIOCARE

## 1. ENTITY RELATIONSHIP DIAGRAM (ERD)

ERD (Entity Relationship Diagram) là sơ đồ mô tả các thực thể dữ liệu, thuộc tính và mối quan hệ giữa chúng trong hệ thống. Sơ đồ giúp thể hiện cấu trúc dữ liệu ở mức tổng quan, hỗ trợ quá trình thiết kế, quản lý và bảo trì cơ sở dữ liệu.

Đối với CardioCare, cơ sở dữ liệu PostgreSQL được tổ chức thông qua các model SQLAlchemy. Các thực thể chính bao gồm tài khoản người dùng, hồ sơ bệnh nhân, lịch hẹn và mẫu bệnh án.

### 1.1. Sơ đồ ERD

Sơ đồ dưới đây mô tả bốn bảng được khai báo trong các model SQLAlchemy của CardioCare. Các trường có vai trò liên kết dữ liệu được thể hiện để giúp người đọc hiểu mối liên hệ nghiệp vụ giữa các thực thể.

```mermaid
erDiagram
    USERS {
        int id PK
        string username UK
        string full_name
        string email UK
        string hashed_password
        string role
        string department_or_code
        string patient_code
        string assigned_doctor
        string status
        boolean is_active
        datetime created_at
    }

    PATIENTS {
        int id PK
        string patient_code UK
        string full_name
        int age
        string gender
        string cccd
        string hf_type
        int lvef_value
        string nyha
        string status
        string doctor_in_charge
        string doctor_username
        string updated_at
        datetime created_at
    }

    APPOINTMENTS {
        int id PK
        string patient_code
        string patient_name
        string doctor_username
        string appointment_date
        string time_slot
        string reason
        string status
        datetime created_at
    }

    MEDICAL_TEMPLATES {
        int id PK
        string template_key UK
        string code
        string name
        string version
        string updated_label
        string status
        string target_group
        text ai_models_json
        text fields_json
        datetime created_at
    }
```

**Lưu ý:** Các ký hiệu PK và UK thể hiện khóa chính và trường có ràng buộc duy nhất. Các model hiện tại không khai báo khóa ngoại giữa bốn bảng. Do đó, sơ đồ không thể hiện quan hệ khóa ngoại vật lý.

### 1.2. Các liên kết dữ liệu ở mức nghiệp vụ

Mặc dù không có ràng buộc khóa ngoại được khai báo trong SQLAlchemy, hệ thống vẫn sử dụng một số trường để đối chiếu dữ liệu giữa các thực thể:

```mermaid
flowchart TD
    U["USERS<br/>Tài khoản"]
    P["PATIENTS<br/>Hồ sơ bệnh nhân"]
    A["APPOINTMENTS<br/>Lịch hẹn"]
    M["MEDICAL_TEMPLATES<br/>Mẫu bệnh án"]

    U -. "patient_code" .-> P
    U -. "doctor_username / assigned_doctor" .-> P
    P -. "patient_code" .-> A
    U -. "doctor_username" .-> A

    style U fill:#dbeafe,stroke:#3b82f6,color:#1e3a8a
    style P fill:#dcfce7,stroke:#16a34a,color:#14532d
    style A fill:#fef3c7,stroke:#d97706,color:#78350f
    style M fill:#f3e8ff,stroke:#9333ea,color:#581c87
```

Các đường nét đứt biểu thị liên kết logic được sử dụng trong xử lý nghiệp vụ, không phải quan hệ FOREIGN KEY trong cơ sở dữ liệu.

Mẫu bệnh án (`medical_templates`) được quản lý độc lập trong các model hiện tại.

## 2. DATA DICTIONARY – TỪ ĐIỂN DỮ LIỆU

Data Dictionary mô tả chi tiết các bảng và trường dữ liệu được sử dụng trong hệ thống. Nội dung bao gồm tên trường, kiểu dữ liệu, vai trò khóa và ý nghĩa của từng thuộc tính.

### 2.1. Bảng USERS – Quản lý tài khoản

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | Integer | PK, Index | Mã tài khoản |
| username | String(50) | Unique, Not Null, Index | Tên đăng nhập |
| full_name | String(120) | Nullable | Họ tên người dùng |
| email | String(100) | Unique, Not Null, Index | Địa chỉ email |
| hashed_password | String(255) | Not Null | Mật khẩu đã băm |
| role | String(20) | Not Null | Vai trò người dùng |
| department_or_code | String(120) | Nullable | Khoa hoặc mã liên quan |
| patient_code | String(50) | Nullable, Index | Mã bệnh nhân liên quan |
| assigned_doctor | String(120) | Nullable | Bác sĩ phụ trách |
| status | String(30) | Default: Hoạt động | Trạng thái tài khoản |
| is_active | Boolean | Default: True | Trạng thái kích hoạt |
| created_at | DateTime | Default: UTC now | Thời điểm tạo tài khoản |

### 2.2. Bảng PATIENTS – Hồ sơ bệnh nhân

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | Integer | PK, Index | Mã bản ghi |
| patient_code | String(50) | Unique, Not Null, Index | Mã bệnh nhân |
| full_name | String(120) | Not Null | Họ tên bệnh nhân |
| age | Integer | Default: 60 | Tuổi |
| gender | String(20) | Default: Nam | Giới tính |
| cccd | String(50) | Nullable | Số căn cước công dân |
| hf_type | String(20) | Default: HFrEF | Phân nhóm suy tim |
| lvef_value | Integer | Default: 35 | Giá trị LVEF |
| nyha | String(20) | Default: II | Phân độ NYHA |
| status | String(30) | Default: Chờ khám | Trạng thái khám |
| doctor_in_charge | String(120) | Nullable | Bác sĩ phụ trách |
| doctor_username | String(50) | Nullable, Index | Tên tài khoản bác sĩ |
| updated_at | String(50) | Nullable | Thời điểm cập nhật dạng chuỗi |
| created_at | DateTime | Default: UTC now | Thời điểm tạo hồ sơ |

### 2.3. Bảng APPOINTMENTS – Quản lý lịch hẹn

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | Integer | PK, Index | Mã lịch hẹn |
| patient_code | String(50) | Not Null, Index | Mã bệnh nhân |
| patient_name | String(120) | Nullable | Tên bệnh nhân |
| doctor_username | String(50) | Not Null, Index | Tài khoản bác sĩ |
| appointment_date | String(30) | Not Null | Ngày hẹn |
| time_slot | String(50) | Not Null | Khung giờ khám |
| reason | String(255) | Nullable | Lý do khám |
| status | String(30) | Default: Chờ xác nhận | Trạng thái lịch hẹn |
| created_at | DateTime | Default: UTC now | Thời điểm tạo lịch |

### 2.4. Bảng MEDICAL_TEMPLATES – Quản lý mẫu bệnh án

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | Integer | PK, Index | Mã bản ghi |
| template_key | String(80) | Unique, Not Null, Index | Khóa định danh mẫu |
| code | String(60) | Not Null, Index | Mã mẫu bệnh án |
| name | String(200) | Not Null | Tên mẫu |
| version | String(30) | Default: v1.0 | Phiên bản mẫu |
| updated_label | String(40) | Nullable | Thông tin ngày cập nhật |
| status | String(30) | Default: Đang áp dụng | Trạng thái mẫu |
| target_group | String(200) | Nullable | Nhóm đối tượng áp dụng |
| ai_models_json | Text | Nullable | Danh sách mô hình AI dạng JSON |
| fields_json | Text | Nullable | Danh sách trường dữ liệu dạng JSON |
| created_at | DateTime | Default: UTC now | Thời điểm tạo mẫu |

## 3. DATABASE SCHEMA – LƯỢC ĐỒ CƠ SỞ DỮ LIỆU

CardioCare sử dụng PostgreSQL làm hệ quản trị cơ sở dữ liệu và SQLAlchemy để định nghĩa các model, ánh xạ đối tượng Python với các bảng trong cơ sở dữ liệu.

### 3.1. Cấu trúc schema

Các bảng được định nghĩa trong tệp `cadiocare-backend/models.py`:

- `users`: Lưu trữ thông tin tài khoản, thông tin xác thực và vai trò.
- `patients`: Lưu trữ thông tin hồ sơ bệnh nhân và một số thông tin liên quan đến tình trạng suy tim.
- `appointments`: Lưu trữ thông tin lịch hẹn giữa bệnh nhân và bác sĩ.
- `medical_templates`: Lưu trữ các mẫu bệnh án và cấu hình trường dữ liệu.

Các trường có kiểu dữ liệu và giá trị mặc định được khai báo trực tiếp trong SQLAlchemy model. Một số trường được đánh dấu chỉ mục nhằm hỗ trợ truy vấn.

### 3.2. Ràng buộc và chỉ mục

Các ràng buộc được khai báo trong source code bao gồm:

- Khóa chính (`Primary Key`): Trường `id` của cả bốn bảng.
- Ràng buộc duy nhất (`Unique`): `users.username`, `users.email`, `patients.patient_code` và `medical_templates.template_key`.
- Ràng buộc không được để trống (`Not Null`): Các trường bắt buộc được khai báo trong từng model.
- Chỉ mục (`Index`): Được khai báo trên một số trường thường được sử dụng để tìm kiếm hoặc đối chiếu dữ liệu.

Các model hiện tại không khai báo `ForeignKey`, do đó các trường mã bệnh nhân và tài khoản bác sĩ được sử dụng để đối chiếu ở mức xử lý nghiệp vụ.

## 4. DATABASE MIGRATION – QUẢN LÝ THAY ĐỔI CƠ SỞ DỮ LIỆU

Database Migration là quá trình quản lý những thay đổi trong cấu trúc cơ sở dữ liệu khi hệ thống được phát triển và bảo trì.

### 4.1. Cơ chế khởi tạo cơ sở dữ liệu

Trong CardioCare, việc khởi tạo cơ sở dữ liệu được thực hiện thông qua SQLAlchemy. Hàm `init_database()` trong `main.py` sử dụng `Base.metadata.create_all(bind=engine)` để tạo các bảng chưa tồn tại.

Ngoài ra, các bảng `patients`, `appointments` và `medical_templates` được gọi tạo riêng với tùy chọn `checkfirst=True` nhằm kiểm tra sự tồn tại trước khi tạo.

### 4.2. Cơ chế cập nhật schema

Trong quá trình khởi động, hệ thống kiểm tra các cột hiện có của bảng `users`. Nếu phát hiện một số cột cần thiết chưa tồn tại, chương trình sử dụng lệnh SQL `ALTER TABLE` để bổ sung.

Các cột được kiểm tra bổ sung gồm:

- `full_name`
- `department_or_code`
- `patient_code`
- `assigned_doctor`
- `status`

### 4.3. Công cụ quản lý migration

Trong source code hiện tại, chưa tìm thấy cấu hình hoặc lịch sử migration bằng Alembic. Cơ chế khởi tạo và cập nhật schema đang được thực hiện trực tiếp thông qua SQLAlchemy và các câu lệnh SQL trong quá trình khởi động backend.

Vì vậy, dự án chưa có hệ thống quản lý phiên bản migration độc lập để theo dõi lịch sử thay đổi schema.

## 5. STORAGE STRUCTURE – DỮ LIỆU LƯU TRỮ PHÍA FRONTEND

Ngoài PostgreSQL, CardioCare sử dụng LocalStorage trên trình duyệt để quản lý một số dữ liệu nghiệp vụ phía frontend.

Các cấu trúc này được định nghĩa trong tệp `cadiocare-frontend/src/utils/cadiocareStorage.ts`.

| Storage Key | Mục đích lưu trữ |
|---|---|
| cadiocare_5_1_appointments | Dữ liệu lịch hẹn |
| cadiocare_5_1_vitals | Dữ liệu sinh hiệu |
| cadiocare_shared_alerts | Dữ liệu cảnh báo dùng chung |
| cadiocare_5_2_published_results | Kết quả được công bố |
| cadiocare_5_3_care_plan | Kế hoạch chăm sóc |
| cadiocare_5_4_notifications | Thông báo bệnh nhân |
| cadiocare_audit_logs | Nhật ký hoạt động |
| cadiocare_heart_failure_patients | Dữ liệu hồ sơ bệnh nhân phía frontend |

Các cấu trúc LocalStorage được tổ chức thông qua những TypeScript interface như `AppointmentItem`, `PatientVitalSubmission`, `SharedAlertItem`, `PatientNotificationItem`, `AuditLogEntry` và `HeartFailurePatientRecord`.

Đây là các cấu trúc dữ liệu phía frontend, không phải các bảng PostgreSQL được khai báo trong SQLAlchemy.

## 6. SAMPLE DATA – DỮ LIỆU MẪU

Dữ liệu mẫu được sử dụng nhằm phục vụ quá trình phát triển, chạy thử và kiểm thử các chức năng của CardioCare. Dữ liệu cần tuân thủ cấu trúc schema thực tế và không chứa thông tin nhận dạng cá nhân (PII) hoặc thông tin sức khỏe cá nhân có thể xác định một người (PHI).

### 6.1. Nguyên tắc xây dựng dữ liệu mẫu

- Chỉ sử dụng thông tin giả lập, không sao chép dữ liệu của cá nhân hoặc bệnh nhân thật.
- Sử dụng mã định danh giả lập để phân biệt các bản ghi.
- Không sử dụng số căn cước, số điện thoại hoặc địa chỉ thật.
- Email minh họa sử dụng miền dành riêng cho ví dụ như `example.invalid`.
- Không đưa mật khẩu dạng văn bản thuần hoặc token xác thực vào tài liệu.
- Các chỉ số sức khỏe chỉ phục vụ minh họa cấu trúc dữ liệu, không có giá trị chẩn đoán.

### 6.2. Dữ liệu mẫu bảng USERS

| id | username | email | role | status | is_active |
|---|---|---|---|---|---|
| 1 | admin_demo | admin@example.invalid | ADMIN | Hoạt động | True |
| 2 | doctor_demo | doctor@example.invalid | DOCTOR | Hoạt động | True |
| 3 | patient_demo | patient@example.invalid | PATIENT | Hoạt động | True |

*Trường `hashed_password` cần được tạo bằng cơ chế băm mật khẩu của ứng dụng khi khởi tạo dữ liệu kiểm thử; không sử dụng mật khẩu thật.*

### 6.3. Dữ liệu mẫu bảng PATIENTS

| id | patient_code | full_name | age | hf_type | lvef_value | nyha | status |
|---|---|---|---:|---|---:|---|---|
| 1 | DEMO-BN-001 | Bệnh nhân giả lập 001 | 60 | HFrEF | 35 | II | Chờ khám |
| 2 | DEMO-BN-002 | Bệnh nhân giả lập 002 | 65 | HFpEF | 55 | II | Đang khám |

Các trường `cccd`, `doctor_in_charge` và `doctor_username` có thể được để trống hoặc sử dụng dữ liệu giả lập phù hợp khi kiểm thử.

### 6.4. Dữ liệu mẫu bảng APPOINTMENTS

| id | patient_code | doctor_username | appointment_date | time_slot | status |
|---|---|---|---|---|---|
| 1 | DEMO-BN-001 | doctor_demo | 2026-12-20 | 09:00 - 09:30 | Chờ xác nhận |
| 2 | DEMO-BN-002 | doctor_demo | 2026-12-21 | 10:00 - 10:30 | Đã xác nhận |

### 6.5. Dữ liệu mẫu bảng MEDICAL_TEMPLATES

| id | template_key | code | name | version | status |
|---|---|---|---|---|---|
| 1 | demo-template-001 | DEMO-HF-01 | Mẫu theo dõi suy tim giả lập | v1.0 | Đang áp dụng |
| 2 | demo-template-002 | DEMO-HF-02 | Mẫu đánh giá sức khỏe giả lập | v1.0 | Bản nháp |

### 6.6. Dữ liệu mẫu LocalStorage

Dữ liệu phía frontend có thể được khởi tạo bằng các đối tượng giả lập theo những interface đã định nghĩa:

- `PatientVitalSubmission`: Chứa mã bệnh nhân giả lập, thời điểm ghi nhận và các chỉ số sinh hiệu minh họa.
- `SharedAlertItem`: Chứa loại cảnh báo, mức độ, trạng thái và nội dung thông báo giả lập.
- `PatientNotificationItem`: Chứa thông tin thông báo dành cho bệnh nhân giả lập.
- `AuditLogEntry`: Chứa vai trò, thao tác và nội dung nhật ký minh họa.
- `AppointmentItem`: Chứa thông tin lịch hẹn giả lập.

Các dữ liệu này được sử dụng để minh họa cấu trúc lưu trữ phía trình duyệt, không được xem là các bản ghi thuộc bảng PostgreSQL.

## 7. KẾT LUẬN

Cấu trúc dữ liệu CardioCare kết hợp giữa PostgreSQL, SQLAlchemy và LocalStorage phía frontend. PostgreSQL quản lý các bảng dữ liệu chính gồm tài khoản, hồ sơ bệnh nhân, lịch hẹn và mẫu bệnh án; trong khi LocalStorage hỗ trợ lưu trữ một số dữ liệu nghiệp vụ phục vụ hoạt động của giao diện.

Việc phân biệt rõ các nguồn lưu trữ giúp mô tả chính xác kiến trúc dữ liệu, hỗ trợ bảo trì và làm cơ sở cho việc mở rộng hệ thống trong các phiên bản tiếp theo.

---

**Kết thúc tài liệu thiết kế cơ sở dữ liệu – CardioCare**