# 05. ĐẶC TẢ API
# Đặc tả giao diện lập trình ứng dụng (API)

API (Application Programming Interface) là giao diện cho phép các thành phần phần mềm trao đổi dữ liệu và yêu cầu xử lý với nhau. Trong hệ thống CardioCare, Backend được xây dựng bằng FastAPI, cung cấp các API tiếp nhận thông tin đăng nhập, đăng ký tài khoản, ghi nhận sinh hiệu, xử lý cảnh báo và chuẩn hóa dữ liệu.

Dựa trên mã nguồn Backend, hệ thống hiện có 5 API chính. Các API được chia thành hai nhóm: nhóm xác thực tài khoản có kết nối với cơ sở dữ liệu PostgreSQL và nhóm API xử lý dữ liệu đang sử dụng bộ nhớ giả lập để minh họa chức năng.

## 5.1 API đăng nhập tài khoản

**Chức năng:** Tiếp nhận thông tin đăng nhập, kiểm tra tài khoản trong cơ sở dữ liệu và xác thực mật khẩu. Nếu thông tin hợp lệ, hệ thống tạo JWT (JSON Web Token) chứa tên đăng nhập và vai trò của người dùng.

* **Phương thức:** `POST`
* **Đường dẫn:** `/api/auth/login`
* **Đầu vào:** JSON gồm tên đăng nhập và mật khẩu.

**Dữ liệu yêu cầu:**

```json
{
  "username": "patient01",
  "password": "123456"
}
```

**Kết quả trả về khi thành công:**

```json
{
  "access_token": "<JWT_TOKEN>",
  "token_type": "bearer",
  "role": "PATIENT",
  "username": "patient01",
  "full_name": "patient01@example.com"
}
```

Nếu tài khoản không tồn tại, đã bị khóa hoặc mật khẩu không chính xác, API trả về mã lỗi `401 Unauthorized`. Mật khẩu được kiểm tra bằng cơ chế băm bcrypt; JWT được tạo với thuật toán HS256 và thời hạn mặc định 30 phút.

## 5.2 API đăng ký tài khoản

**Chức năng:** Tiếp nhận thông tin đăng ký, kiểm tra tên đăng nhập đã tồn tại hay chưa, mã hóa mật khẩu và lưu tài khoản mới vào PostgreSQL. Nếu người dùng không cung cấp vai trò, hệ thống mặc định gán vai trò `PATIENT`.

* **Phương thức:** `POST`
* **Đường dẫn:** `/api/auth/register`
* **Đầu vào:** Tên đăng nhập, email, mật khẩu và vai trò.

**Dữ liệu yêu cầu:**

```json
{
  "username": "patient01",
  "email": "patient01@example.com",
  "password": "123456",
  "role": "PATIENT"
}
```

**Kết quả trả về khi thành công:**

```json
{
  "status": "success",
  "message": "Đăng ký tài khoản thành công.",
  "username": "patient01",
  "email": "patient01@example.com",
  "role": "PATIENT"
}
```

API trả về mã `201 Created` khi đăng ký thành công và `400 Bad Request` nếu tên đăng nhập đã tồn tại. Trường email được kiểm tra định dạng thông qua kiểu dữ liệu `EmailStr` của Pydantic.

## 5.3 API tiếp nhận thông tin sinh hiệu

**Chức năng:** Tiếp nhận các chỉ số sinh hiệu của bệnh nhân, kiểm tra giới hạn dữ liệu đầu vào và tạo cảnh báo khi huyết áp tâm thu đạt hoặc vượt ngưỡng 160 mmHg.

* **Phương thức:** `POST`
* **Đường dẫn:** `/vitals`
* **Đầu vào:** Mã bệnh nhân, cân nặng, huyết áp, nhịp tim, mức độ phù và ghi chú.

**Dữ liệu yêu cầu:**

```json
{
  "patient_id": "BN-2026-115",
  "weight_kg": 65.5,
  "systolic_bp": 165,
  "diastolic_bp": 90,
  "heart_rate": 85,
  "edema_level": 2,
  "notes": "Theo doi sinh hieu"
}
```

**Kết quả trả về:** API trả về thông tin sinh hiệu đã tiếp nhận và danh sách cảnh báo được tạo (nếu có). Khi huyết áp tâm thu đạt ngưỡng quy định, hệ thống tạo cảnh báo loại `YELLOW_BP_HIGH` với trạng thái ban đầu là `PENDING`.

```json
{
  "status": "success",
  "message": "Da ghi nhan sinh hieu...",
  "data": {
    "id": "VS-20261205120000",
    "patient_id": "BN-2026-115",
    "weight_kg": 65.5,
    "systolic_bp": 165,
    "diastolic_bp": 90,
    "heart_rate": 85,
    "edema_level": 2,
    "recorded_at": "<TIMESTAMP>"
  },
  "alerts_triggered": [
    {
      "id": "ALT-120000",
      "patient_id": "BN-2026-115",
      "type": "YELLOW_BP_HIGH",
      "status": "PENDING"
    }
  ]
}
```

API trả về mã `201 Created` khi tiếp nhận dữ liệu thành công. Các trường đầu vào được kiểm tra giới hạn bằng Pydantic, chẳng hạn cân nặng phải lớn hơn 20 kg và nhỏ hơn 300 kg; nhịp tim nằm trong khoảng từ 30 đến 220 bpm.

**Lưu ý triển khai:** Dữ liệu sinh hiệu và cảnh báo của API này hiện được lưu trong các cấu trúc dữ liệu giả lập trên bộ nhớ, không được ghi vào PostgreSQL. Chức năng gửi sự kiện RabbitMQ cũng mới được mô phỏng bằng hàm ghi thông tin ra màn hình.

## 5.4 API xác nhận xử lý cảnh báo

**Chức năng:** Cho phép xác nhận một cảnh báo đã được bác sĩ tiếp nhận xử lý. Khi tìm thấy mã cảnh báo, hệ thống cập nhật trạng thái thành `ACKNOWLEDGED`, đồng thời ghi nhận mã bác sĩ và thời điểm xử lý.

* **Phương thức:** `PUT`
* **Đường dẫn:** `/alerts/{id}/acknowledge`
* **Tham số đường dẫn:** `id` – mã cảnh báo cần xác nhận.
* **Tham số truy vấn:** `doctor_id` – mã bác sĩ, mặc định là `DOC-2026-001`.

**Ví dụ yêu cầu:**

```http
PUT /alerts/ALT-901/acknowledge
```

**Kết quả trả về khi thành công:**

```json
{
  "status": "success",
  "message": "Da xac nhan xu ly canh bao ALT-901",
  "data": {
    "id": "ALT-901",
    "patient_id": "BN-2026-115",
    "status": "ACKNOWLEDGED",
    "handled_by_doctor_id": "DOC-2026-001",
    "handled_at": "<TIMESTAMP>"
  },
  "redis_cache_status": "refreshed"
}
```

API trả về mã `404 Not Found` nếu không tìm thấy mã cảnh báo tương ứng. Khi xử lý thành công, bộ đếm cảnh báo đang hoạt động trong bộ nhớ giả lập cũng được giảm đi nếu giá trị lớn hơn 0.

**Lưu ý triển khai:** Trạng thái cảnh báo và bộ đếm Redis trong API này đều đang được mô phỏng bằng cấu trúc dữ liệu trong bộ nhớ, chưa sử dụng cơ sở dữ liệu PostgreSQL hoặc dịch vụ Redis thực tế.

## 5.5 API chuẩn hóa dữ liệu

**Chức năng:** Tiếp nhận gói dữ liệu thô, xác định nguồn dữ liệu và ánh xạ một số trường thông tin sang cấu trúc dữ liệu thống nhất. API được thiết kế để minh họa bước chuẩn hóa dữ liệu đầu vào từ các hệ thống khác nhau.

* **Phương thức:** `POST`
* **Đường dẫn:** `/etl/normalize`
* **Đầu vào:** Hệ thống nguồn, mã bệnh nhân, mã lần khám và dữ liệu thô.

**Dữ liệu yêu cầu:**

```json
{
  "source_system": "HIS_EMR",
  "patient_id": "BN-2026-115",
  "encounter_id": "ENC-001",
  "raw_data": {
    "age": 65,
    "nyha": 2,
    "lvef": 35,
    "sys_bp": 130,
    "dia_bp": 80,
    "nt_pro_bnp": 1850,
    "egfr": 55,
    "potassium": 4.4
  }
}
```

**Kết quả trả về:** API trả về các trường dữ liệu đã được ánh xạ sang tên thống nhất, chẳng hạn tuổi bệnh nhân, phân độ NYHA, phân suất tống máu thất trái, huyết áp và một số chỉ số xét nghiệm.

```json
{
  "status": "success",
  "message": "Da hoan tat chuan hoa du lieu...",
  "normalized_payload": {
    "patient_id": "BN-2026-115",
    "encounter_id": "ENC-001",
    "source_system": "HIS_EMR",
    "patient_age": 65,
    "nyha_class": 2,
    "lvef_percent": 35.0,
    "systolic_bp_sitting": 130,
    "diastolic_bp_sitting": 80,
    "nt_pro_bnp_pg_ml": 1850,
    "egfr_ml_min_173m2": 55.0,
    "serum_potassium_mmol_1": 4.4,
    "etl_status": "SUCCESS_NORMALIZED"
  }
}
```

API trả về mã `200 OK` khi xử lý thành công. Các giá trị đầu vào được lấy từ đối tượng `raw_data`; nếu thiếu một số trường, chương trình sử dụng giá trị mặc định được khai báo trong mã nguồn.