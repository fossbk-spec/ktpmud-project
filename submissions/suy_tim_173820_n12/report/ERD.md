# ERD và Data Dictionary — CRE-HINT

| Phiên bản | Ngày | Nguồn | Ghi chú |
|---|---|---|---|
| v1 | 05/12/2026 | Báo cáo Hình 4.4, bảng 4.2 | Vẽ tay 9 bảng lõi, thiếu 9 bảng thêm sau Tuần 9 |
| **v2** | 19/12/2026 | **Sinh tự động** từ CSDL do `initDatabase()` tạo ([`database.js`](../src/backend/database.js)) bằng `PRAGMA table_info` / `foreign_key_list` / `index_list` | Khớp mã triển khai: 18 bảng, 25 khoá ngoại, 7 index phụ. Ảnh: [`ERD_v2_20261219.png`](ERD_v2_20261219.png). Lược đồ SQL: [`schema.sql`](schema.sql) |

Ngoài 18 bảng trên, CSDL production trên Turso còn bảng `users_legacy` cùng 2 trigger đồng bộ: di sản của một migration cũ đổi tên bảng `users` (khoá ngoại cũ của SQLite trỏ theo tên). Bảng này chỉ được tạo khi phát hiện khoá ngoại trỏ tới `users_legacy` (`database.js`, khối `legacyFK`), CSDL mới không có. Đây là nợ kỹ thuật: cần một migration dựng lại các bảng con để bỏ hẳn.

Dữ liệu mẫu: [`seed.js`](../src/backend/seed.js) (9 bệnh nhân giả, 1 bác sĩ, 1 nhân viên, hàng đợi hôm nay 8 lượt, 1 lượt khám đủ HIS + AI-CDSS + 3 phiên bản), danh mục ICD-10 (37 mã) và 20 cặp tương tác thuốc được nạp trong `initDatabase()`. Mã truy cập dữ liệu: [`server.js`](../src/backend/server.js) (SQL tham số hoá qua `db.prepare(...).get/all/run`), [`medications.js`](../src/backend/medications.js).

## Sơ đồ

![ERD v2](ERD_v2_20261219.png)

<details><summary>Mã Mermaid (sinh tự động)</summary>

```mermaid
erDiagram
  users {
    INTEGER id PK
    TEXT full_name
    TEXT email UK
    TEXT password
    TEXT role
    DATETIME created_at
  }
  patients {
    INTEGER id PK
    INTEGER user_id FK, UK
    TEXT patient_code UK
    TEXT date_of_birth
    TEXT gender
    TEXT phone
    TEXT address
    DATETIME created_at
  }
  vitals {
    INTEGER id PK
    INTEGER user_id FK
    REAL weight
    INTEGER systolic
    INTEGER diastolic
    INTEGER heart_rate
    INTEGER spo2
    INTEGER dyspnea
    INTEGER edema
    INTEGER chest_pain
    DATETIME created_at
    INTEGER visit_id FK
    INTEGER recorded_by FK
  }
  visits {
    INTEGER id PK
    INTEGER patient_id FK
    INTEGER doctor_id FK
    TEXT visit_date
    TEXT specialty
    TEXT reason
    TEXT room
    INTEGER queue_number
    TEXT status
    TEXT exam_notes
    TEXT test_instruction
    TEXT result_due_at
    TEXT result_method
    TEXT result_text
    TEXT prescription
    TEXT follow_up_at
    DATETIME created_at
    DATETIME called_at
    DATETIME started_at
    DATETIME completed_at
    TEXT result_status
    DATETIME published_at
    INTEGER result_version
    TEXT priority
    TEXT icd_code
    TEXT icd_description
    TEXT soap_subjective
    TEXT soap_objective
    TEXT soap_assessment
    TEXT soap_plan
    DATETIME signed_at
    TEXT signature_hash
  }
  notifications {
    INTEGER id PK
    INTEGER user_id FK
    TEXT title
    TEXT message
    TEXT type
    DATETIME read_at
    DATETIME created_at
  }
  hospital_data {
    INTEGER id PK
    INTEGER visit_id FK
    TEXT source_system
    DATETIME received_at
    TEXT payload_json
    TEXT validation_status
    TEXT missing_fields
    TEXT validation_errors
    TEXT duplicate_check
  }
  ai_support {
    INTEGER id PK
    INTEGER visit_id FK
    INTEGER hospital_data_id FK
    TEXT input_summary
    TEXT missing_data
    TEXT diagnosis
    TEXT lab_test
    TEXT treatment
    TEXT med_safety
    TEXT review_status
    TEXT doctor_feedback
    TEXT confirmed_plan
    DATETIME created_at
    DATETIME reviewed_at
  }
  ai_block_reviews {
    INTEGER id PK
    INTEGER ai_support_id FK
    TEXT block
    TEXT decision
    TEXT final_text
    TEXT reject_reason
    INTEGER reviewed_by FK
    DATETIME reviewed_at
  }
  visit_versions {
    INTEGER id PK
    INTEGER visit_id FK
    INTEGER version_no
    TEXT exam_notes
    TEXT result_text
    TEXT prescription
    TEXT follow_up_at
    TEXT result_status
    INTEGER saved_by FK
    DATETIME created_at
    TEXT prescription_items_json
  }
  prescription_items {
    INTEGER id PK
    INTEGER visit_id FK
    TEXT drug_name
    TEXT dose
    TEXT slots
    INTEGER duration_days
    TEXT instructions
    INTEGER sort_order
  }
  patient_medications {
    INTEGER id PK
    INTEGER patient_id FK
    INTEGER visit_id FK
    INTEGER prescribed_by FK
    TEXT drug_name
    TEXT dose
    TEXT slots
    TEXT instructions
    TEXT start_date
    TEXT end_date
    TEXT status
    TEXT stopped_at
    DATETIME created_at
  }
  medication_doses {
    INTEGER id PK
    INTEGER medication_id FK
    INTEGER patient_id FK
    TEXT dose_date
    TEXT slot
    TEXT status
    TEXT skip_reason
    TEXT note
    DATETIME recorded_at
  }
  result_templates {
    INTEGER id PK
    TEXT name
    TEXT exam_notes
    TEXT result_text
    TEXT prescription
    INTEGER usage_count
    INTEGER created_by FK
    DATETIME created_at
  }
  doctor_schedules {
    INTEGER id PK
    INTEGER doctor_id FK
    INTEGER day_of_week
    TEXT start_time
    TEXT end_time
    INTEGER max_patients
    INTEGER is_active
    DATETIME created_at
  }
  schedule_overrides {
    INTEGER id PK
    INTEGER doctor_id FK
    TEXT override_date
    INTEGER is_available
    TEXT reason
    DATETIME created_at
  }
  lab_orders {
    INTEGER id PK
    INTEGER visit_id FK
    TEXT test_name
    TEXT test_code
    TEXT urgency
    TEXT status
    TEXT result_text
    TEXT notes
    INTEGER ordered_by FK
    DATETIME ordered_at
    DATETIME completed_at
  }
  icd10_codes {
    INTEGER id PK
    TEXT code UK
    TEXT description_vi
    TEXT description_en
    TEXT category
  }
  drug_interactions {
    INTEGER id PK
    TEXT drug_a
    TEXT drug_b
    TEXT severity
    TEXT description_vi
    TEXT recommendation_vi
  }
  users ||--o| patients : "user_id"
  users ||--o{ vitals : "user_id"
  users |o--o{ vitals : "recorded_by"
  visits |o--o{ vitals : "visit_id"
  users |o--o{ visits : "doctor_id"
  users ||--o{ visits : "patient_id"
  users ||--o{ notifications : "user_id"
  visits ||--o{ hospital_data : "visit_id"
  hospital_data |o--o{ ai_support : "hospital_data_id"
  visits ||--o{ ai_support : "visit_id"
  users |o--o{ ai_block_reviews : "reviewed_by"
  ai_support ||--o{ ai_block_reviews : "ai_support_id"
  users |o--o{ visit_versions : "saved_by"
  visits ||--o{ visit_versions : "visit_id"
  visits ||--o{ prescription_items : "visit_id"
  users |o--o{ patient_medications : "prescribed_by"
  visits |o--o{ patient_medications : "visit_id"
  users ||--o{ patient_medications : "patient_id"
  users ||--o{ medication_doses : "patient_id"
  patient_medications ||--o{ medication_doses : "medication_id"
  users |o--o{ result_templates : "created_by"
  users ||--o{ doctor_schedules : "doctor_id"
  users ||--o{ schedule_overrides : "doctor_id"
  users |o--o{ lab_orders : "ordered_by"
  visits ||--o{ lab_orders : "visit_id"
```
</details>

## Các nhóm thực thể

| Nhóm | Bảng | Vai trò |
|---|---|---|
| Danh tính | `users`, `patients` | Một tài khoản cho mọi vai trò; `patients` 1–0..1 với `users` (UNIQUE `user_id`) giữ hồ sơ hành chính và mã BNxxxx |
| Lượt khám | `visits`, `vitals`, `notifications` | `visits` là trục trung tâm: trạng thái, hàng đợi, kết luận hiện tại; `vitals` gắn với lượt khám và người đo |
| Hỗ trợ chuyên môn | `hospital_data`, `ai_support`, `ai_block_reviews` | Dữ liệu HIS mô phỏng → gợi ý AI (giữ nguyên văn) → quyết định của bác sĩ theo từng khối |
| Lịch sử kết luận | `visit_versions` | Bản chụp bất biến mỗi lần lưu nháp / khôi phục / công bố |
| Thuốc | `prescription_items`, `patient_medications`, `medication_doses` | Đơn theo lượt khám → phác đồ đang dùng của bệnh nhân → từng liều |
| Vận hành | `doctor_schedules`, `schedule_overrides`, `lab_orders`, `result_templates` | Lịch bác sĩ, chỉ định xét nghiệm, mẫu kết quả |
| Danh mục | `icd10_codes`, `drug_interactions` | Dữ liệu tham chiếu, nạp sẵn |

## Cardinality chính

- `users` 1 — 0..1 `patients`; `users` (bệnh nhân) 1 — N `visits`; `users` (bác sĩ) 0..1 — N `visits` (`doctor_id` NULL khi chưa tiếp nhận).
- `visits` 1 — N `vitals` (thường 1 lần đo khi tiếp nhận), 1 — N `visit_versions`, 1 — N `prescription_items`, 1 — N `hospital_data` → 1 — N `ai_support` → 1 — 0..4 `ai_block_reviews` (UNIQUE `ai_support_id, block`).
- `patient_medications` 1 — N `medication_doses`, tối đa 1 bản ghi cho mỗi (thuốc, ngày, buổi).

## Xử lý lịch sử dữ liệu

| Dữ liệu | Cách giữ lịch sử |
|---|---|
| Kết luận, đơn thuốc của lượt khám | `visits` giữ bản hiện tại, `visit_versions` giữ mọi bản cũ (gồm đơn thuốc dạng JSON); khôi phục tạo phiên bản mới, không xoá |
| Gợi ý AI | `ai_support` giữ nguyên văn gợi ý; quyết định của bác sĩ ở `ai_block_reviews` (`final_text`, `reject_reason`, `reviewed_by`, `reviewed_at`) |
| Phác đồ thuốc | Đơn mới không xoá đơn cũ: `patient_medications.status` → `stopped`, `stopped_at`; nhật ký liều cũ giữ nguyên |
| Sinh hiệu | Chỉ thêm, không sửa; mỗi lần đo là một hàng có `recorded_by` |
| Trạng thái lượt khám | Mốc thời gian `called_at`, `started_at`, `completed_at`, `published_at`, `signed_at` |

## Quan hệ được bảo vệ: `visits` → `prescription_items` → `patient_medications` → `medication_doses`

Đây là chỗ dễ bất nhất nhất của hệ thống: bác sĩ có thể sửa đơn sau khi bệnh nhân đã bắt đầu đánh dấu liều.

- **Nếu chỉ có một bảng đơn thuốc** gắn với lượt khám, mỗi lần bác sĩ sửa nháp sẽ làm thay đổi hoặc mất các liều bệnh nhân đã ghi (liều trỏ vào một dòng thuốc vừa bị xoá/đổi liều), và bệnh nhân có thể thấy đơn chưa công bố.
- **Thiết kế hiện tại** tách hai khái niệm: `prescription_items` là **đơn nháp của lượt khám** (bác sĩ sửa tự do, có trong `visit_versions`), `patient_medications` là **phác đồ đã công bố** được sao chép tại thời điểm `publish`. `medication_doses` chỉ trỏ vào `patient_medications`, nên sửa nháp không ảnh hưởng nhật ký.
- Sự lặp lại `drug_name, dose, slots` giữa hai bảng là **dư thừa có chủ đích** (bản chụp tại thời điểm công bố, giống hoá đơn chụp giá tại lúc bán), không phải vi phạm 3NF về mặt nghiệp vụ.
- Ràng buộc: `UNIQUE(medication_id, dose_date, slot)` + `ON CONFLICT DO UPDATE` làm thao tác ghi liều idempotent; `CHECK(slot ...)`, `CHECK(status IN ('taken','skipped'))`; truy vấn ghi liều có `AND patient_id = ?` để bệnh nhân không ghi vào thuốc của người khác (test `TC-API-10`).
- Công bố chạy trong một giao dịch: dừng phác đồ cũ + thêm phác đồ mới + lưu phiên bản cùng thành công hoặc cùng rollback (`TC-API-11`).

## Trade-off và hạn chế tự nhận

- `vitals.user_id`, `visits.patient_id` trỏ vào `users` thay vì `patients`: đơn giản hoá truy vấn theo token (`req.user.id`), đổi lại CSDL không tự chặn việc gán lượt khám cho tài khoản không phải bệnh nhân (kiểm tra ở tầng API).
- Ngày lưu dạng `TEXT` ISO (`YYYY-MM-DD`), giờ do SQLite sinh theo UTC; phía giao diện hiển thị giờ Việt Nam.
- `slots` lưu chuỗi phân tách dấu phẩy (vi phạm 1NF nhẹ) vì chỉ có 4 giá trị cố định và luôn đọc cùng nhau.
- Không có cột `deleted_at`; `ON DELETE CASCADE` từ `users` sẽ xoá toàn bộ dữ liệu y tế của bệnh nhân. Hệ thống chưa có chức năng xoá tài khoản nên chưa phát sinh, nhưng cần đổi sang xoá mềm trước khi dùng thật.
- `visits` có 32 cột gom nhiều giai đoạn (tiếp nhận, kết luận, SOAP, chữ ký); có thể tách `visit_results` khi mở rộng.

## Data dictionary (sinh tự động)

### users

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| full_name | TEXT |  | ✓ |  |  |
| email | TEXT | UQ |  |  |  |
| password | TEXT |  | ✓ |  |  |
| role | TEXT |  | ✓ |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

Ràng buộc: CHECK(role IN ('patient', 'doctor', 'receptionist'))

### patients

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| user_id | INTEGER | FK,UQ | ✓ |  | users(id) ON DELETE CASCADE |
| patient_code | TEXT | UQ |  |  |  |
| date_of_birth | TEXT |  |  |  |  |
| gender | TEXT |  |  |  |  |
| phone | TEXT |  |  |  |  |
| address | TEXT |  |  |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

### vitals

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| user_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| weight | REAL |  | ✓ |  |  |
| systolic | INTEGER |  | ✓ |  |  |
| diastolic | INTEGER |  | ✓ |  |  |
| heart_rate | INTEGER |  | ✓ |  |  |
| spo2 | INTEGER |  | ✓ |  |  |
| dyspnea | INTEGER |  | ✓ | 0 |  |
| edema | INTEGER |  | ✓ | 0 |  |
| chest_pain | INTEGER |  | ✓ | 0 |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |
| visit_id | INTEGER | FK |  |  | visits(id) ON DELETE SET NULL |
| recorded_by | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |

### visits

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| patient_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| doctor_id | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |
| visit_date | TEXT |  | ✓ |  |  |
| specialty | TEXT |  | ✓ |  |  |
| reason | TEXT |  | ✓ |  |  |
| room | TEXT |  |  |  |  |
| queue_number | INTEGER |  |  |  |  |
| status | TEXT |  | ✓ | 'registered' |  |
| exam_notes | TEXT |  |  |  |  |
| test_instruction | TEXT |  |  |  |  |
| result_due_at | TEXT |  |  |  |  |
| result_method | TEXT |  |  |  |  |
| result_text | TEXT |  |  |  |  |
| prescription | TEXT |  |  |  |  |
| follow_up_at | TEXT |  |  |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |
| called_at | DATETIME |  |  |  |  |
| started_at | DATETIME |  |  |  |  |
| completed_at | DATETIME |  |  |  |  |
| result_status | TEXT |  | ✓ | 'draft' |  |
| published_at | DATETIME |  |  |  |  |
| result_version | INTEGER |  | ✓ | 1 |  |
| priority | TEXT |  |  | 'normal' |  |
| icd_code | TEXT |  |  |  |  |
| icd_description | TEXT |  |  |  |  |
| soap_subjective | TEXT |  |  |  |  |
| soap_objective | TEXT |  |  |  |  |
| soap_assessment | TEXT |  |  |  |  |
| soap_plan | TEXT |  |  |  |  |
| signed_at | DATETIME |  |  |  |  |
| signature_hash | TEXT |  |  |  |  |

Ràng buộc: CHECK(status IN ('registered', 'waiting', 'called', 'in_progress', 'waiting_result', 'completed', 'absent')) · CHECK(priority IN ('emergency', 'urgent', 'normal'))

### notifications

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| user_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| title | TEXT |  | ✓ |  |  |
| message | TEXT |  | ✓ |  |  |
| type | TEXT |  | ✓ | 'info' |  |
| read_at | DATETIME |  |  |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

### hospital_data

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| visit_id | INTEGER | FK | ✓ |  | visits(id) ON DELETE CASCADE |
| source_system | TEXT |  | ✓ |  |  |
| received_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |
| payload_json | TEXT |  | ✓ |  |  |
| validation_status | TEXT |  | ✓ | 'valid' |  |
| missing_fields | TEXT |  |  |  |  |
| validation_errors | TEXT |  |  |  |  |
| duplicate_check | TEXT |  |  |  |  |

### ai_support

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| visit_id | INTEGER | FK | ✓ |  | visits(id) ON DELETE CASCADE |
| hospital_data_id | INTEGER | FK |  |  | hospital_data(id) ON DELETE SET NULL |
| input_summary | TEXT |  | ✓ |  |  |
| missing_data | TEXT |  |  |  |  |
| diagnosis | TEXT |  |  |  |  |
| lab_test | TEXT |  |  |  |  |
| treatment | TEXT |  |  |  |  |
| med_safety | TEXT |  |  |  |  |
| review_status | TEXT |  | ✓ | 'pending' |  |
| doctor_feedback | TEXT |  |  |  |  |
| confirmed_plan | TEXT |  |  |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |
| reviewed_at | DATETIME |  |  |  |  |

### ai_block_reviews

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| ai_support_id | INTEGER | FK | ✓ |  | ai_support(id) ON DELETE CASCADE |
| block | TEXT |  | ✓ |  |  |
| decision | TEXT |  | ✓ |  |  |
| final_text | TEXT |  | ✓ |  |  |
| reject_reason | TEXT |  |  |  |  |
| reviewed_by | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |
| reviewed_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

Ràng buộc: UNIQUE(ai_support_id, block) · CHECK(block IN ('diagnosis', 'lab_test', 'treatment', 'med_safety')) · CHECK(decision IN ('accepted', 'edited', 'rejected'))

### visit_versions

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| visit_id | INTEGER | FK | ✓ |  | visits(id) ON DELETE CASCADE |
| version_no | INTEGER |  | ✓ |  |  |
| exam_notes | TEXT |  |  |  |  |
| result_text | TEXT |  |  |  |  |
| prescription | TEXT |  |  |  |  |
| follow_up_at | TEXT |  |  |  |  |
| result_status | TEXT |  | ✓ |  |  |
| saved_by | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |
| prescription_items_json | TEXT |  |  |  |  |

### prescription_items

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| visit_id | INTEGER | FK | ✓ |  | visits(id) ON DELETE CASCADE |
| drug_name | TEXT |  | ✓ |  |  |
| dose | TEXT |  |  |  |  |
| slots | TEXT |  | ✓ |  |  |
| duration_days | INTEGER |  |  |  |  |
| instructions | TEXT |  |  |  |  |
| sort_order | INTEGER |  | ✓ | 0 |  |

### patient_medications

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| patient_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| visit_id | INTEGER | FK |  |  | visits(id) ON DELETE SET NULL |
| prescribed_by | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |
| drug_name | TEXT |  | ✓ |  |  |
| dose | TEXT |  |  |  |  |
| slots | TEXT |  | ✓ |  |  |
| instructions | TEXT |  |  |  |  |
| start_date | TEXT |  | ✓ |  |  |
| end_date | TEXT |  |  |  |  |
| status | TEXT |  | ✓ | 'active' |  |
| stopped_at | TEXT |  |  |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

Ràng buộc: CHECK(status IN ('active', 'stopped'))

### medication_doses

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| medication_id | INTEGER | FK | ✓ |  | patient_medications(id) ON DELETE CASCADE |
| patient_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| dose_date | TEXT |  | ✓ |  |  |
| slot | TEXT |  | ✓ |  |  |
| status | TEXT |  | ✓ |  |  |
| skip_reason | TEXT |  |  |  |  |
| note | TEXT |  |  |  |  |
| recorded_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

Ràng buộc: UNIQUE(medication_id, dose_date, slot) · CHECK(slot IN ('morning', 'noon', 'afternoon', 'evening')) · CHECK(status IN ('taken', 'skipped'))

### result_templates

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| name | TEXT |  | ✓ |  |  |
| exam_notes | TEXT |  |  |  |  |
| result_text | TEXT |  |  |  |  |
| prescription | TEXT |  |  |  |  |
| usage_count | INTEGER |  | ✓ | 0 |  |
| created_by | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

### doctor_schedules

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| doctor_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| day_of_week | INTEGER |  | ✓ |  |  |
| start_time | TEXT |  | ✓ |  |  |
| end_time | TEXT |  | ✓ |  |  |
| max_patients | INTEGER |  | ✓ | 20 |  |
| is_active | INTEGER |  | ✓ | 1 |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

Ràng buộc: CHECK(day_of_week BETWEEN 0 AND 6)

### schedule_overrides

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| doctor_id | INTEGER | FK | ✓ |  | users(id) ON DELETE CASCADE |
| override_date | TEXT |  | ✓ |  |  |
| is_available | INTEGER |  | ✓ | 0 |  |
| reason | TEXT |  |  |  |  |
| created_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |

### lab_orders

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| visit_id | INTEGER | FK | ✓ |  | visits(id) ON DELETE CASCADE |
| test_name | TEXT |  | ✓ |  |  |
| test_code | TEXT |  |  |  |  |
| urgency | TEXT |  | ✓ | 'routine' |  |
| status | TEXT |  | ✓ | 'ordered' |  |
| result_text | TEXT |  |  |  |  |
| notes | TEXT |  |  |  |  |
| ordered_by | INTEGER | FK |  |  | users(id) ON DELETE SET NULL |
| ordered_at | DATETIME |  |  | CURRENT_TIMESTAMP |  |
| completed_at | DATETIME |  |  |  |  |

Ràng buộc: CHECK(urgency IN ('routine', 'urgent', 'stat')) · CHECK(status IN ('ordered', 'in_progress', 'completed', 'cancelled'))

### icd10_codes

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| code | TEXT | UQ | ✓ |  |  |
| description_vi | TEXT |  | ✓ |  |  |
| description_en | TEXT |  |  |  |  |
| category | TEXT |  |  |  |  |

### drug_interactions

| Cột | Kiểu | Khoá | NOT NULL | Mặc định | Tham chiếu |
|---|---|---|---|---|---|
| id | INTEGER | PK | ✓ |  |  |
| drug_a | TEXT |  | ✓ |  |  |
| drug_b | TEXT |  | ✓ |  |  |
| severity | TEXT |  | ✓ |  |  |
| description_vi | TEXT |  | ✓ |  |  |
| recommendation_vi | TEXT |  |  |  |  |

Ràng buộc: CHECK(severity IN ('high', 'moderate', 'low'))
