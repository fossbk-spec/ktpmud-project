# Tài liệu Đặc tả Yêu cầu Phần mềm (SRS v1.0)

- **Dự án:** Hệ thống Quản lý Thiết bị Y tế (MEMS — Medical Equipment Management System)
- **Case study:** CS-9 (`quan_ly_thiet_bi_y_te`)
- **Nhóm:** `173820_n49` (`173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`)
- **Phiên bản:** v1.0 (bản chuẩn hóa ẩn danh trên repo công khai; báo cáo đầy đủ kèm sơ đồ xem tại [`BaoCao_QuanLyThietBiYTe_N49.docx`](BaoCao_QuanLyThietBiYTe_N49.docx))

---

## 1. Giới thiệu (Introduction)

### 1.1 Mục đích
Đặc tả chi tiết các yêu cầu chức năng (FR), yêu cầu phi chức năng (NFR), mô hình dữ liệu chuẩn 3NF, ràng buộc nghiệp vụ và ma trận truy vết cho Hệ thống Quản lý Thiết bị Y tế (MEMS).

### 1.2 Phạm vi sản phẩm
- **Trong phạm vi (In-scope):**
  - Quản lý danh mục loại thiết bị và hồ sơ chi tiết từng thiết bị y tế (Serial Number, ngày mua, hạn bảo hành, giá trị mua, trạng thái).
  - Theo dõi phân bổ, điều chuyển thiết bị giữa các khoa/phòng (`departments`).
  - Tiếp nhận và theo dõi xử lý báo cáo sự cố hỏng hóc từ cán bộ y tế.
  - Lập lịch, ghi nhận nhật ký bảo dưỡng định kỳ, sửa chữa, kiểm định (`maintenance_logs`) và chi phí sửa chữa.
  - Đính kèm hồ sơ chứng từ (`documents`: HDSD, hóa đơn, giấy kiểm định) trên Object Storage.
  - Xác thực JWT, phân quyền RBAC và xuất báo cáo thống kê/khấu hao.
- **Ngoài phạm vi (Out-of-scope):**
  - Điều khiển phần cứng thiết bị y tế từ xa.
  - Quản lý hồ sơ bệnh án điện tử (EMR/HIS) hoặc lập hóa đơn tài chính bệnh viện.

### 1.3 Thuật ngữ & Từ viết tắt
- **MEMS:** Medical Equipment Management System.
- **FR / NFR:** Functional / Non-Functional Requirement.
- **RTM:** Requirements Traceability Matrix.
- **RBAC:** Role-Based Access Control.
- **SN:** Serial Number — mã định danh vật lý duy nhất của thiết bị.

---

## 2. Mô tả tổng quan & Nhóm người dùng

| Vai trò (`role`) | Đối tượng | Quyền hạn chính |
|---|---|---|
| `ADMIN` | Quản trị viên / Trưởng khoa quản lý vật tư | Quản trị tài khoản, khoa/phòng, danh mục loại thiết bị, thêm/sửa/thanh lý thiết bị, duyệt chi phí bảo trì, xem & xuất báo cáo tổng hợp. |
| `KY_THUAT` | Nhân viên Kỹ thuật thiết bị | Tiếp nhận phiếu sự cố, lập lịch bảo trì định kỳ, cập nhật nhật ký bảo trì/kiểm định (`maintenance_logs`) và chi phí, khôi phục trạng thái thiết bị. |
| `BAC_SI` | Cán bộ Y tế / Y bác sĩ | Tra cứu thiết bị tại khoa/phòng mình quản lý, tạo phiếu báo cáo sự cố hỏng hóc theo mức ưu tiên. |

---

## 3. Các Yêu cầu Chức năng (Functional Requirements)

### 3.1 Quản trị & Xác thực
- **FR-AUTH-01:** Cho phép đăng nhập bằng tên đăng nhập/email và mật khẩu.
- **FR-AUTH-02:** Cấp phát JSON Web Token (JWT) sau khi xác thực hợp lệ để duy trì phiên làm việc phi trạng thái.
- **FR-USER-01:** `ADMIN` có quyền tạo mới, cập nhật, khóa/mở khóa và gán vai trò (`ADMIN`, `KY_THUAT`, `BAC_SI`).

### 3.2 Quản lý Thiết bị, Danh mục & Hồ sơ chứng từ
- **FR-EQP-01:** Tìm kiếm, lọc và phân trang thiết bị theo Serial Number, Tên, Loại thiết bị, Trạng thái, Khoa/phòng.
- **FR-EQP-02:** `ADMIN` thêm mới/cập nhật thiết bị với kiểm tra tính duy nhất của `serial_number` và khóa ngoại hợp lệ.
- **FR-EQP-03:** Quản lý vòng đời trạng thái thiết bị theo Enum chuẩn duy nhất (`ACTIVE`, `MAINTENANCE`, `BROKEN`, `LIQUIDATED`); chặn chuyển ngược từ `LIQUIDATED` sang `ACTIVE`.
- **FR-EQP-04:** Ghi nhận lịch sử phân bổ/điều chuyển thiết bị giữa các khoa/phòng (`equipment_transfers`) và cảnh báo thiết bị sắp hết hạn bảo hành/kiểm định.
- **FR-DOC-01:** Đính kèm hồ sơ chứng từ thiết bị (`documents`: HDSD, hóa đơn, giấy kiểm định) lên S3/MinIO, chỉ nhận `.pdf`/`.png`/`.jpg` dung lượng ≤ 10MB.
- **FR-REP-01:** Xuất báo cáo danh sách & khấu hao thiết bị ra Excel/CSV (trả về file hợp lệ chỉ chứa dòng tiêu đề khi tập dữ liệu rỗng).

### 3.3 Báo cáo Sự cố
- **FR-INC-01:** Cán bộ y tế tạo phiếu báo sự cố cho thiết bị tại khoa/phòng mình (mô tả lỗi, mức ưu tiên: `THAP`, `TRUNG_BINH`, `KHAN_CAP`).
- **FR-INC-02:** Ngay khi phiếu sự cố được tạo thành công, trạng thái thiết bị tự động chuyển sang `BROKEN` trong cùng giao dịch (`@Transactional`).
- **FR-INC-03:** Kỹ thuật viên cập nhật tiến độ xử lý sự cố (`CHO_XU_LY` → `DANG_SUA_CHUA` → `DA_XU_LY`).

### 3.4 Lập lịch & Bảo trì
- **FR-MNT-01:** Lập lịch bảo trì/kiểm định định kỳ theo chu kỳ của từng loại thiết bị.
- **FR-MNT-02:** Kỹ thuật viên cập nhật kết quả bảo trì (`PREVENTIVE`, `REPAIR`, `INSPECTION`), chi phí và chuyển trạng thái thiết bị về `ACTIVE`.

---

## 4. Các Yêu cầu Phi Chức năng (Non-Functional Requirements)

- **NFR-PERF-01:** Thời gian phản hồi API tra cứu < 500ms với quy mô 10.000 bản ghi thiết bị.
- **NFR-PERF-02:** Hỗ trợ tối thiểu 50 người dùng thao tác đồng thời ổn định, áp dụng Optimistic Locking khi cập nhật trạng thái thiết bị.
- **NFR-SEC-01:** Truyền tải qua HTTPS / TLS 1.2+; mật khẩu băm bằng Bcrypt/Argon2.
- **NFR-SEC-02:** Kiểm soát phân quyền RBAC ở mức API (Spring Security); trả về `403 Forbidden` khi vượt quyền.
- **NFR-SEC-03:** Kiểm tra định dạng và giới hạn dung lượng tệp đính kèm (< 10MB, chỉ cho phép định dạng tài liệu/ảnh hợp lệ như `.pdf`, `.png`, `.jpg`, chặn tệp thực thi `.exe`/script).
- **NFR-MAIN-01:** Kiến trúc Modular Monolith + Layered (`Controller -> Service -> Repository`), chuẩn hóa OpenAPI 3.0.

---

## 5. Mô hình Cơ sở Dữ liệu (Chuẩn 3NF — 10 bảng chuẩn hóa & ánh xạ triển khai thực tế)

### 5.1 6 bảng lõi & 4 bảng nghiệp vụ bổ sung (đồng bộ SRS & bản chạy thực tế `src/database.sql`)
1. `users (id PK UUID, full_name, email UNIQUE, password_hash, role, department_id FK NULL, is_active BOOLEAN DEFAULT true, created_at)` — *đã bổ sung `password_hash`, `department_id` và `is_active` (hỗ trợ khóa tài khoản `TC-AUTH-01.3`).*
2. `departments (id PK SERIAL, name, floor_location)`
3. `equipment_categories (id PK SERIAL, code UNIQUE, name, maint_cycle_months)`
4. `equipments (id PK UUID, category_id FK NOT NULL, department_id FK NULL ON DELETE SET NULL, name, serial_number UNIQUE, status CHECK(ACTIVE|MAINTENANCE|BROKEN|LIQUIDATED), purchase_date, warranty_expiry, cost, version INT DEFAULT 0, created_at)` — *chốt `department_id` cho phép `NULL` khi thiết bị mới nhập kho trung tâm chưa phân bổ về khoa (khớp `TC_NULL_01`).*
5. `maintenance_logs (id PK UUID, equipment_id FK, technician_id FK, action_type, description, repair_cost, log_date)`
6. `documents (id PK UUID, equipment_id FK, doc_type, file_name, file_url, uploaded_at)`
7. `incidents (id PK UUID, equipment_id FK, reported_by FK, priority, status, description, created_at)` — *Phiếu báo sự cố (`FR-INC-01..03`), ánh xạ sang bảng `work_orders` trong `src/database.sql`.*
8. `equipment_transfers (id PK BIGINT, code UNIQUE, eq_id FK, from_dept, to_dept, reason, status, created_by, approved_by, created_at)` — *Lịch sử điều chuyển khoa/phòng (`FR-EQP-04`).*
9. `audit_logs (id PK BIGINT, log_time, username, action_text, log_type)` — *Nhật ký truy vết thao tác hệ thống (Audit Trail / OWASP A09), ánh xạ sang `activity_logs` trong `src/database.sql`.*
10. `consumables (id PK VARCHAR, name, category, stock, min_threshold, unit, price)` — *Kho vật tư tiêu hao & định mức tồn kho tối thiểu (đồng bộ bản demo MEMS Pro trong `src/database.sql`).*

> **Kiểm chứng mã nguồn SQL thực tế:**
> - Flyway migration chuẩn hóa 10 bảng (PostgreSQL): [`../src/db/V1__init_schema.sql`](../src/db/V1__init_schema.sql) và [`../src/db/seed_data.sql`](../src/db/seed_data.sql)
> - Lược đồ MySQL 18 bảng chạy trực tiếp cho web app MEMS Pro: [`../src/database.sql`](../src/database.sql)

---

## 6. Danh mục API Chính (RESTful / OpenAPI 3.0)

| Phương thức | Endpoint chuẩn SRS (OpenAPI 3.0) | Endpoint triển khai trong `src/` | Mô tả | Vai trò được phép |
|---|---|---|---|---|
| `POST` | `/api/v1/auth/login` | `POST /api/auth/login` | Đăng nhập và nhận JWT | Công khai |
| `GET` | `/api/v1/equipments` | `GET /api/state` | Tra cứu/lọc/phân trang thiết bị | `ADMIN`, `KY_THUAT`, `BAC_SI` |
| `POST` | `/api/v1/equipments` | `POST /api/equipment` | Thêm mới hồ sơ thiết bị | `ADMIN` (`DIRECTOR`, `MANAGER`) |
| `PUT` | `/api/v1/equipments/{id}/status` | `PUT /api/equipment/:id` | Cập nhật thông tin/trạng thái thiết bị | `ADMIN`, `KY_THUAT` |
| `DELETE` | `/api/v1/equipments/{id}` | `DELETE /api/equipment/:id` | Thanh lý / xóa mềm thiết bị | `ADMIN` (`DIRECTOR`) |
| `POST` | `/api/v1/incidents` | `POST /api/equipment/:id/report-broken` | Tạo phiếu báo cáo sự cố (chuyển `BROKEN`) | `ADMIN`, `KY_THUAT`, `BAC_SI` |
| `POST` | `/api/v1/maintenance-logs` | `POST /api/work-orders` & `PATCH /api/work-orders/:woId/status` | Ghi nhận & nghiệm thu bảo trì/kiểm định | `ADMIN`, `KY_THUAT` |
| `POST` | `/api/v1/equipment-transfers` | `POST /api/transfers` & `PATCH /api/transfers/:id/status` | Lập & phê duyệt điều chuyển thiết bị | `ADMIN`, `MANAGER`, `BAC_SI` |
| `POST` | `/api/v1/equipments/{id}/documents` | `POST /api/compliance` & `/api/warranties` | Lưu hồ sơ chứng từ / giấy kiểm định | `ADMIN`, `KY_THUAT` |
| `GET` | `/api/v1/reports/export` | `exportEquipmentCSV()` (`src/public/index.html`) | Xuất báo cáo danh sách thiết bị `.csv`/`.xlsx` | `ADMIN` (`DIRECTOR`, `MANAGER`) |
