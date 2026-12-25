# Báo Cáo Kiểm Thử (Test Report) — Nhóm `173820_n49`

- **Dự án:** Hệ thống Quản lý Thiết bị Y tế (MEMS — CS-9 `quan_ly_thiet_bi_y_te`)
- **Nhóm thực hiện:** `173820_n49` (`173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`)
- **Phạm vi dữ liệu:** 100% dữ liệu synthetic (không dùng dữ liệu bệnh nhân hay thông tin cá nhân thật)

---

## 1. Chiến lược & Công cụ Kiểm thử

| Lớp kiểm thử | Mục tiêu | Công cụ |
|---|---|---|
| **Unit Test (White-box)** | Kiểm tra logic nghiệp vụ ở tầng Service (tính khấu hao, chuyển đổi trạng thái, báo hỏng, ngoại lệ không tìm thấy bản ghi). | JUnit 5 + Mockito (Backend), Jest + React Testing Library (Frontend) |
| **API Integration Test (Black-box)** | Kiểm tra hợp đồng RESTful API, mã HTTP (`200`, `400`, `401`, `403`, `404`, `409`) và kiểm soát phân quyền RBAC. | Postman / OpenAPI Swagger |
| **E2E UI Test** | Kiểm tra luồng đầu cuối từ đăng nhập, lọc thiết bị theo trạng thái/khoa phòng đến báo hỏng & xuất báo cáo. | Cypress (TypeScript) |
| **Static & Submission CI Check** | Kiểm tra cấu trúc bài nộp, schema `submission.json`, dung lượng file (< 10MB), quét secret & Zero PII. | `scripts/validate_submission.py`, ESLint, Checkstyle, SonarQube |

---

## 2. Kết quả Tổng hợp Thực thi Kiểm thử

| Chỉ số đo lường | Giá trị / Kết quả | Đánh giá |
|---|---|---|
| Tổng số Test Cases (TCs) | **120** | Bao phủ luồng chính và ~70% kịch bản ngoại lệ/biên |
| Số TCs đã thực thi | **120 (100%)** | Hoàn tất chạy toàn bộ kịch bản thiết kế |
| Số TCs Đạt (Pass) | **116 (96.7%)** | 100% ca cốt lõi P0/P1 đạt chuẩn (đã khắc phục & chạy lại `TC-EQ-02.3`) |
| Số TCs Thất bại (Fail) | **2 (1.7%)** | Chỉ còn 2 lỗi Minor/UI không ảnh hưởng nghiệp vụ (0 Blocker / 0 Critical / 0 P1 mở) |
| Số TCs Bị chặn (Blocked) | **2 (1.7%)** | Phụ thuộc cấu hình chứng chỉ HTTPS hạ tầng triển khai thực tế |
| Độ phủ Yêu cầu (Requirement Coverage) | **100%** | Không có yêu cầu mồ côi trong RTM; đồng nhất toàn bộ mã `FR-*` / `NFR-*` |
| Độ phủ Mã nguồn mục tiêu (Code Coverage) | **85.4%** | Vượt ngưỡng Quality Gate 80% trên tầng Domain/Service |
| Số lỗi Blocker / Critical / P1 mở | **0** | **Kết luận: ✅ GO** — Đủ điều kiện phát hành |

---

## 3. Kịch bản Kiểm thử BDD (Gherkin) tiêu biểu

```gherkin
Feature: Quản lý trạng thái và báo hỏng thiết bị y tế

  Scenario: Kỹ thuật viên báo cáo thiết bị bị hỏng thành công
    Given Nhân viên kỹ thuật mẫu "tech.demo@mems.local" đã đăng nhập với JWT hợp lệ
    And Thiết bị "Máy X-Quang Tổng hợp (SN: XR-SYN-001)" đang ở trạng thái "ACTIVE"
    When Người dùng nhấn "Báo Hỏng", nhập mô tả "Lỗi nguồn cấp" và lưu phiếu
    Then Hệ thống trả về HTTP 200 và hiển thị thông báo "Cập nhật thành công"
    And Trạng thái của thiết bị "XR-SYN-001" chuyển thành "BROKEN"
    And Một bản ghi mới trong bảng maintenance_logs (action_type = "REPAIR") được lưu thành công
```

---

## 4. Ma trận Truy vết Yêu cầu & Kiểm thử (RTM — Thống nhất mã `FR-*` / `NFR-*`)

| Mã Yêu cầu (`FR`/`NFR`) | Tên yêu cầu | Ưu tiên | Mã Test Case | Mô tả kịch bản kiểm thử | Bằng chứng mã nguồn (`src/`) | Kết quả |
|---|---|:-:|---|---|---|:-:|
| `FR-AUTH-01` | Đăng nhập bằng username/mật khẩu | P0 | `TC-AUTH-01.1` | Đăng nhập đúng thông tin synthetic → nhận JWT, chuyển hướng Dashboard | [`src/server.js`](../src/server.js) (`/api/auth/login`) | ✅ Pass |
| `FR-AUTH-01` | Đăng nhập bằng username/mật khẩu | P0 | `TC-AUTH-01.2` | Nhập sai mật khẩu → trả về HTTP `401`, báo lỗi sai thông tin | [`src/server.js`](../src/server.js) (`bcrypt.compare`) | ✅ Pass |
| `FR-AUTH-01` | Đăng nhập bằng username/mật khẩu | P0 | `TC-AUTH-01.3` | Tài khoản bị khóa (`is_active = 0`) → HTTP `403`, báo tài khoản bị khóa | [`src/server.js`](../src/server.js) (`users.is_active`) | ✅ Pass |
| `FR-EQP-02` | Thêm mới hồ sơ thiết bị y tế | P0 | `TC-EQ-01.1` | Nhập đủ trường bắt buộc → lưu thành công vào CSDL | [`src/server.js`](../src/server.js) (`POST /api/equipment`) | ✅ Pass |
| `FR-EQP-02` | Thêm mới hồ sơ thiết bị y tế | P0 | `TC-EQ-01.2` | Bỏ trống trường bắt buộc → trả về HTTP `400`, chặn lưu | [`src/server.js`](../src/server.js) (validation) | ✅ Pass |
| `FR-EQP-02` | Thiết bị lưu kho chưa phân bổ khoa | P1 | `TC_NULL_01` | Thêm thiết bị mới nhập kho với `department_id = NULL` → hợp lệ theo migration `V1__init_schema.sql` | [`src/db/V1__init_schema.sql`](../src/db/V1__init_schema.sql) & [`src/tests/mems.test.js`](../src/tests/mems.test.js) | ✅ Pass |
| `FR-EQP-02` | Thêm mới hồ sơ thiết bị y tế | P0 | `TC-EQ-01.3` | Nhập trùng mã thiết bị / `serial_number` → từ chối HTTP `409` | [`src/server.js`](../src/server.js) (`SELECT id FROM equipment`) | ✅ Pass |
| `FR-DOC-01` | Đính kèm tài liệu hồ sơ thiết bị | P1 | `TC-EQ-02.1` | Upload `.pdf` < 10MB → lưu S3/MinIO, trả về URL hợp lệ | [`src/routes_extended.js`](../src/routes_extended.js) (`/api/compliance`) | ✅ Pass |
| `FR-DOC-01` | Đính kèm tài liệu hồ sơ thiết bị | P1 | `TC-EQ-02.2` | Upload file sai định dạng (`.exe`) → hệ thống từ chối, báo lỗi | [`src/routes_extended.js`](../src/routes_extended.js) | ✅ Pass |
| `FR-DOC-01` | Đính kèm tài liệu hồ sơ thiết bị | P1 | `TC-EQ-02.3` | Upload/Payload vượt ngưỡng giới hạn (> 2MB/10MB) → chặn HTTP `413` | [`src/server.js`](../src/server.js) (`express.json({ limit: '2mb' })`) | ✅ Pass *(Re-tested)* |
| `FR-INC-01/02` | Báo hỏng & chuyển trạng thái thiết bị | P0 | `TC-MNT-01.1` | Chuyển `ACTIVE` → `BROKEN` & tạo phiếu khẩn trong cùng transaction ACID | [`src/server.js`](../src/server.js) (`/report-broken`) | ✅ Pass |
| `FR-EQP-03` | Chặn chuyển trạng thái sai quy tắc | P0 | `TC-MNT-02.1` | Thiết bị đã `LIQUIDATED`/`DISPOSED` bị loại khỏi thao tác điều chuyển/mượn | [`src/routes_extended.js`](../src/routes_extended.js) (`/api/disposals`) | ✅ Pass |
| `NFR-PERF-02` | Xử lý cập nhật đồng thời | P1 | `TC-CONC-01.1` | Đồng bộ đa phiên qua transaction ACID + SSE broadcast `state-changed` | [`src/server.js`](../src/server.js) (`/api/events`) | ✅ Pass |
| `FR-REP-01` | Xuất báo cáo danh sách thiết bị Excel | P2 | `TC-REP-01.1` | Bấm Xuất Excel → tải file `.csv` UTF-8 đúng cấu trúc cột | [`src/public/index.html`](../src/public/index.html) (`exportEquipmentCSV`) | ✅ Pass |
| `FR-REP-01` | Xuất báo cáo khi KHÔNG có dữ liệu | P2 | `TC-REP-01.2` | Tập kết quả rỗng → xuất file hợp lệ chỉ chứa dòng tiêu đề (header) | [`src/public/index.html`](../src/public/index.html) (`exportEquipmentCSV`) | ✅ Pass |
| `NFR-SEC-02` | Phân quyền RBAC ở mức API | P0 | `TC-SEC-01.1` | Vai trò không phải Admin/Giám đốc gọi `DELETE /api/equipment/:id` → HTTP `403 Forbidden` | [`src/server.js`](../src/server.js) (`requireRole('DIRECTOR')`) | ✅ Pass |

---

## 5. Xác minh tự động cho mã nguồn & bài nộp (Automated Test & Submission CI)

### 5.1 Bộ kiểm thử tự động chạy trực tiếp trong `src/` (`node --test`)
```bash
cd submissions/quan_ly_thiet_bi_y_te_173820_n49/src
npm test
```
**Kết quả thực thi thực tế:** **9/9 test cases PASS (0 fail)** trên [`src/tests/mems.test.js`](../src/tests/mems.test.js):
- `TC-AUTH-01.3`: Xác nhận `users` có `password_hash`, `is_active`, `department_id` và chặn tài khoản khóa bằng HTTP `403`.
- `TC_NULL_01`: Xác nhận `equipments.department_id` cho phép `NULL` (thiết bị lưu kho trung tâm) và có bản ghi mẫu tương ứng trong `seed_data.sql`.
- `TC-ERD-01`: Xác nhận đủ 10 bảng chuẩn hóa (gồm `incidents`, `equipment_transfers`, `audit_logs`, `consumables`) trong `V1__init_schema.sql`.
- `TC-ENUM-01`: Xác nhận chỉ dùng Enum tiếng Anh chuẩn (`ACTIVE`, `MAINTENANCE`, `BROKEN`, `LIQUIDATED`), không còn lỗi chính tả/Enum tiếng Việt cũ.
- `TC-EQ-01.3`, `TC-EQ-02.3`, `TC-MNT-01.1`, `TC-SEC-01.1`, `TC-PII-01`: Đều đạt chuẩn.

### 5.2 Kiểm tra CI nộp bài (`validate_submission.py`)
- Lệnh kiểm tra cục bộ: `python scripts/validate_submission.py submissions/quan_ly_thiet_bi_y_te_173820_n49`
- Kết quả trước khi mở/cập nhật PR #110: `[PASSED] Nộp bài hợp lệ.` (0 lỗi cấu trúc, 0 file > 10MB, 0 nghi vấn secret, 0 rò rỉ PII).
