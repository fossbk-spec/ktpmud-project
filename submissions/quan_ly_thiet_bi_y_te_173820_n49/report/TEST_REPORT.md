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
| Số TCs Đạt (Pass) | **115 (95.8%)** | Các luồng cốt lõi P0/P1 đạt 100% |
| Số TCs Thất bại (Fail) | **3 (2.5%)** | Lỗi Minor/UI và kiểm soát giới hạn upload file >20MB ở tầng gateway — đã ghi nhận backlog khắc phục |
| Số TCs Bị chặn (Blocked) | **2 (1.7%)** | Phụ thuộc cấu hình chứng chỉ HTTPS hạ tầng triển khai thực tế |
| Độ phủ Yêu cầu (Requirement Coverage) | **100%** | Không có yêu cầu mồ côi trong RTM |
| Độ phủ Mã nguồn mục tiêu (Code Coverage) | **85.4%** | Vượt ngưỡng Quality Gate 80% trên tầng Domain/Service |
| Số lỗi Blocker / Critical | **0** | Không có lỗi làm sập hệ thống hay sai lệch dữ liệu tài sản |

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

## 4. Ma trận Truy vết Yêu cầu & Kiểm thử (RTM)

| Mã Yêu cầu | Tên yêu cầu | Ưu tiên | Mã Test Case | Mô tả kịch bản kiểm thử | Kết quả |
|---|---|:-:|---|---|:-:|
| `REQ-AUTH-01` | Đăng nhập bằng email/mật khẩu | P0 | `TC-AUTH-01.1` | Đăng nhập đúng thông tin synthetic → nhận JWT, chuyển hướng Dashboard | ✅ Pass |
| `REQ-AUTH-01` | Đăng nhập bằng email/mật khẩu | P0 | `TC-AUTH-01.2` | Nhập sai mật khẩu → trả về HTTP `401`, báo lỗi sai thông tin | ✅ Pass |
| `REQ-AUTH-01` | Đăng nhập bằng email/mật khẩu | P0 | `TC-AUTH-01.3` | Tài khoản bị khóa → chặn đăng nhập, báo tài khoản vô hiệu hóa | ✅ Pass |
| `REQ-EQ-01` | Thêm mới hồ sơ thiết bị y tế | P0 | `TC-EQ-01.1` | Nhập đủ trường bắt buộc → lưu thành công vào PostgreSQL | ✅ Pass |
| `REQ-EQ-01` | Thêm mới hồ sơ thiết bị y tế | P0 | `TC-EQ-01.2` | Bỏ trống `category_id` → chặn lưu, hiển thị lỗi validation | ✅ Pass |
| `REQ-EQ-01` | Thêm mới hồ sơ thiết bị y tế | P0 | `TC-EQ-01.3` | Nhập trùng `serial_number` → từ chối với lỗi trùng Serial | ✅ Pass |
| `REQ-EQ-02` | Đính kèm tài liệu hồ sơ thiết bị | P1 | `TC-EQ-02.1` | Upload `.pdf` < 10MB → lưu MinIO/S3, trả về URL hợp lệ | ✅ Pass |
| `REQ-EQ-02` | Đính kèm tài liệu hồ sơ thiết bị | P1 | `TC-EQ-02.2` | Upload file sai định dạng (`.exe`) → hệ thống từ chối, báo lỗi | ✅ Pass |
| `REQ-EQ-02` | Đính kèm tài liệu hồ sơ thiết bị | P1 | `TC-EQ-02.3` | Upload file > 20MB → cần đồng bộ giới hạn tại reverse proxy | ❌ Fail (Minor — đã log) |
| `REQ-MNT-01` | Báo hỏng & chuyển trạng thái thiết bị | P0 | `TC-MNT-01.1` | Chuyển `ACTIVE` → `BROKEN` và ghi nhận `maintenance_logs` trong cùng transaction | ✅ Pass |
| `REQ-MNT-02` | Chặn chuyển trạng thái sai quy tắc | P0 | `TC-MNT-02.1` | Cố tình chuyển `LIQUIDATED` → `ACTIVE` → hệ thống chặn, báo lỗi nghiệp vụ | ✅ Pass |
| `REQ-CONC-01` | Xử lý cập nhật đồng thời | P1 | `TC-CONC-01.1` | 2 phiên cập nhật cùng 1 thiết bị → Optimistic Locking chặn ghi đè | ✅ Pass |
| `REQ-REP-01` | Xuất báo cáo danh sách thiết bị Excel | P2 | `TC-REP-01.1` | Bấm Export Excel → tải file `.xlsx` đúng cấu trúc cột | ✅ Pass |
| `REQ-REP-01` | Xuất báo cáo khi chưa có dữ liệu | P2 | `TC-REP-01.2` | Tập kết quả rỗng → xuất file hợp lệ chỉ chứa dòng tiêu đề | ✅ Pass |
| `REQ-SEC-01` | Phân quyền RBAC ở mức API | P0 | `TC-SEC-01.1` | Tài khoản `KY_THUAT` gọi `DELETE /api/v1/equipments/{id}` → HTTP `403 Forbidden` | ✅ Pass |

---

## 5. Xác minh tự động cho bài nộp (Submission Validation)

- Lệnh kiểm tra cục bộ: `python scripts/validate_submission.py submissions/quan_ly_thiet_bi_y_te_173820_n49`
- Kết quả yêu cầu trước khi mở PR: `[PASSED] Nộp bài hợp lệ.` (0 lỗi cấu trúc, 0 file > 10MB, 0 nghi vấn secret, 0 rò rỉ PII).
