# Trả Lời Câu Hỏi Phản Biện — Nhóm 49 (`173820_n49`) — CS-9 (`quan_ly_thiet_bi_y_te`)

- **Lớp:** `173820` | **Nhóm:** `N49` (`173820_n49`)
- **Thành viên:** `173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`
- **Pull Request:** https://github.com/fossbk-spec/ktpmud-project/pull/110
- **Ngày nộp phản biện:** `2026-12-25`

---

## Câu 1. Xác nhận tình trạng đăng ký/phân công trong lớp và đề xuất xử lý phần review chéo

- **Thành viên phụ trách:** `173820_n49_tv2`
- **Pull Request đối chiếu:** https://github.com/fossbk-spec/ktpmud-project/pull/110 (`submissions/quan_ly_thiet_bi_y_te_173820_n49/`)

### 1. Xác nhận tình trạng đăng ký & phân công của Nhóm 49 (`173820_n49`)

- **Tình trạng đăng ký đề tài trong lớp `173820`:** Nhóm `173820_n49` (gồm 3 thành viên `173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`) đã đăng ký và được giảng viên phê duyệt đề tài **CS-9 — Hệ thống Quản lý Thiết bị Y tế (`quan_ly_thiet_bi_y_te`)**.
  - **Minh chứng:** `feedback/quan_ly_thiet_bi_y_te_nhom49.md` (cập nhật 10/11/2026 xác nhận duyệt CS-9 theo issue #24), PR #26 (`feat: them CS-9 quan_ly_thiet_bi_y_te (de nhom49 de xuat)`) và `submission.json` trong PR #110.
- **Nguyên nhân nằm ngoài bảng phân công 25 nhóm và mới nộp mẫu `ReviewCheo_Nxx.md`:**
  - Nhóm xin **thẳng thắn nhận sơ suất của mình** trong quá trình quản lý tiến độ nộp PR trên GitHub: sau khi **PR #1** (mở ngày 20/09/2026) bị đóng sau đợt góp ý và bổ sung slug `CS-9`, nhóm đã chậm mở Pull Request mới đạt chuẩn cấu trúc (đến ngày 19/12/2026 nhóm mới mở **PR #110** ở trạng thái CI xanh).
  - Chính vì sơ suất chậm mở PR mới đúng thời điểm tổng hợp danh sách nên Nhóm 49 không có mặt trong bảng phân công 25 nhóm của lớp, dẫn đến tại hạn nộp 20/12 nhóm mới kịp chuẩn bị tệp khung mẫu `report/review_cheo/ReviewCheo_Nxx.md` để chờ xác nhận nhóm được review.

### 2. Đề xuất cách xử lý phần Review chéo & minh chứng đã khắc phục

- **Đề xuất của nhóm:** Do sơ suất xuất phát từ phía nhóm, Nhóm 49 đề xuất được thực hiện **review chéo cho Nhóm 37 (`173820_n37`)** — cùng đề tài **CS-9: Hệ thống Quản lý Thiết bị Y tế (`MedEquip`)** (PR #102) — đúng như phân công ban đầu của giảng viên.
- **Hành động khắc phục đã hoàn thiện trong đợt phản biện:**
  1. Nhóm đã trực tiếp xem video demo ứng dụng web thực tế của Nhóm 37 (`https://ktpmud-demo.onrender.com`) và thực hiện bài đánh giá chi tiết, khách quan theo góc nhìn người dùng (nêu rõ các phân hệ quan sát được, điểm mạnh, góp ý cụ thể về UX chọn quyền, Việt hóa nhãn nhật ký, vệ sinh dữ liệu mẫu/Zero PII và mở rộng kịch bản demo các vai trò).
  2. Nhóm đã nộp báo cáo review chéo đúng đường dẫn quy định tại **`submissions/quan_ly_thiet_bi_y_te_173820_n49/report/ReviewCheo_N37.md`**, gỡ bỏ tệp khung mẫu `report/review_cheo/ReviewCheo_Nxx.md` và cập nhật lại `README.md` trên cùng nhánh PR #110.
- **Cam kết bổ sung:** Trường hợp giảng viên cần chỉ định hoặc phân công thêm một nhóm khác ngoài Nhóm 37, Nhóm 49 sẵn sàng tiếp nhận và hoàn thành bổ sung ngay theo hướng dẫn của giảng viên.

---

## Câu 2. Truy vết một khẳng định quan trọng trong báo cáo tới minh chứng trong PR #110

- **Thành viên phụ trách:** `173820_n49_tv3`
- **Pull Request đối chiếu:** https://github.com/fossbk-spec/ktpmud-project/pull/110 (`submissions/quan_ly_thiet_bi_y_te_173820_n49/`, commit `a158ec6`)

### 1. Khẳng định quan trọng được chọn

> **Khẳng định (Yêu cầu cốt lõi P0 — `FR-INC-01` & `FR-INC-02`):**
> *"Khi cán bộ y tế hoặc nhân sự có thẩm quyền tạo phiếu báo cáo sự cố hỏng hóc cho một thiết bị y tế, hệ thống tự động chuyển trạng thái thiết bị sang `BROKEN` và tạo mới phiếu bảo trì/sự cố mức khẩn cấp (`CRITICAL`) trong cùng một giao dịch cơ sở dữ liệu (ACID transaction — đảm bảo tính nguyên tử, tự động `rollback` nếu có lỗi), đồng thời ghi nhật ký truy vết và đồng bộ thời gian thực tới các phiên đang kết nối."*

**Vị trí khẳng định trong tài liệu nộp bài:**
- `README.md` (Mục 1, dòng 17; Mục 4.3, dòng 101).
- `report/SRS_v1.0.md` (Mục 3.3 `FR-INC-01`, `FR-INC-02`, dòng 61–64; Mục 6, dòng 112).
- `report/TEST_REPORT.md` (Mục 3 kịch bản BDD Gherkin, dòng 37–47; Mục 4 Ma trận RTM `TC-MNT-01.1`, dòng 65).

### 2. Bảng truy vết đầu-cuối (End-to-End Traceability) tới minh chứng trong PR #110

| Chặng trong vòng đời | Tệp minh chứng trong PR #110 | Vị trí cụ thể & Nội dung kiểm chứng | Commit liên quan |
|---|---|---|---|
| **1. Đặc tả yêu cầu (SRS)** | `report/SRS_v1.0.md` | Dòng 62–63 (`FR-INC-01`, `FR-INC-02`): quy định báo sự cố và tự động chuyển trạng thái thiết bị sang `BROKEN` trong cùng giao dịch. Dòng 112: ánh xạ `POST /api/v1/incidents` → `POST /api/equipment/:id/report-broken`. | `4382a07`, `37ce5cc` |
| **2. Thiết kế CSDL & Migration** | `src/db/V1__init_schema.sql`<br>`src/db/seed_data.sql`<br>`src/database.sql` | • `V1__init_schema.sql` dòng 44–57 (`equipments` có `CHECK (status IN ('ACTIVE','MAINTENANCE','BROKEN','LIQUIDATED'))`) & dòng 64–77 (`incidents` có `priority`, `incident_status`, `equipment_id FK`).<br>• `seed_data.sql` dòng 34 & 39–40: bản ghi mẫu `SN-2025-00103` trạng thái `BROKEN` gắn phiếu `INC-2612-001` (`CRITICAL`).<br>• `database.sql` (bản MySQL chạy thực tế): bảng `equipment` (dòng 17–31, index `idx_equipment_status`), `work_orders` (dòng 33–45) và `activity_logs` (dòng 58–66). | `37ce5cc`, `f3e971d` |
| **3. Mã nguồn Backend (API & ACID Transaction)** | `src/server.js` | Endpoint `POST /api/equipment/:id/report-broken` (**dòng 670–705**):<br>• Xác thực & phân quyền: `requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR')` (dòng 670).<br>• Mở giao dịch: `await connection.beginTransaction()` (dòng 676).<br>• Kiểm tra thiết bị tồn tại; nếu không có → `rollback()` và trả HTTP `404` (dòng 677–681).<br>• Chuyển trạng thái thiết bị: `UPDATE equipment SET status = 'BROKEN' WHERE id = ?` (dòng 683).<br>• Tạo phiếu khẩn cấp: `INSERT INTO work_orders (..., priority, status, ...) VALUES (..., 'CRITICAL', 'PENDING', ...)` (dòng 685–693).<br>• Ghi nhật ký truy vết trong cùng connection giao dịch: `addActivityLog(connection, ..., 'ALERT')` (dòng 695).<br>• Xác nhận giao dịch & đồng bộ SSE: `await connection.commit()` (dòng 696), gọi `broadcastStateChanged('equipment-broken', ...)` (dòng 79–89, 697). Nếu có lỗi bất kỳ → `await connection.rollback()` (dòng 699–701) và `connection.release()` (dòng 703). | `37ce5cc` |
| **4. Giao diện Frontend gọi API** | `src/public/index.html` | • Hàm `reportEquipmentBroken(idx)` (**dòng 1623–1637**): gửi `POST /equipment/${encodeURIComponent(i.id)}/report-broken` kèm mô tả lỗi, nhận lại state mới từ MySQL và cập nhật giao diện (`applyServerState`, `renderAll`).<br>• Phiếu vừa tạo hiển thị trên bảng Kanban (`renderKanban()`, dòng 1709–1739) để Kỹ sư tiếp nhận/nghiệm thu (`advanceWO()`, dòng 1741–1753 gọi `PATCH /api/work-orders/:woId/status`). | `37ce5cc` |
| **5. Kiểm thử & Ma trận RTM** | `report/TEST_REPORT.md`<br>`src/tests/mems.test.js` | • `TEST_REPORT.md` dòng 65: ánh xạ `FR-INC-01/02` → `TC-MNT-01.1` → `src/server.js` (`/report-broken`).<br>• `src/tests/mems.test.js` **dòng 55–61** (`test('TC-MNT-01.1: ...')`): kiểm chứng tự động sự tồn tại của endpoint, lệnh `UPDATE equipment SET status = 'BROKEN'`, mức `'CRITICAL'/'PENDING'`, `beginTransaction()` và `commit()`. | `37ce5cc`, `f3e971d` |

---

## Câu 3. Tự đánh giá mức độ đạt / chưa đạt yêu cầu Bài kiểm tra 3 (kèm minh chứng trong PR #110)

- **Thành viên phụ trách:** `173820_n49_tv1`
- **Pull Request đối chiếu:** https://github.com/fossbk-spec/ktpmud-project/pull/110 (`submissions/quan_ly_thiet_bi_y_te_173820_n49/`, commit `a158ec6`)

### 1. Bảng tổng hợp tự đánh giá

| STT | Hạng mục yêu cầu Bài kiểm tra 3 | Tự đánh giá | Minh chứng trong PR #110 |
|:---:|---|:---:|---|
| 1 | Cấu trúc thư mục cô lập, `submission.json`, `README.md` đủ 6 mục & CI xanh | Đạt | `submission.json`, `README.md`, commit `4382a07`, `f3e971d` |
| 2 | Ẩn danh thông tin cá nhân, tuân thủ Zero PII/PHI, giới hạn tệp `< 10MB` | Đạt | `submission.json`, `report/SECURITY_AND_AI_EVALUATION.md`, `src/db/seed_data.sql`, `src/public/index.html`, commit `4382a07`, `86090f1`, `a158ec6` |
| 3 | Khai báo minh bạch AI (`AI_USAGE.md`) & đánh giá bảo mật/rủi ro AI | Đạt | `AI_USAGE.md`, `report/SECURITY_AND_AI_EVALUATION.md`, commit `140c191` |
| 4 | Bộ báo cáo, SRS v1.0, slide bản cuối & link Demo Web / Hướng dẫn sử dụng | Đạt cơ bản | `report/BaoCao_QuanLyThietBiYTe_N49.docx`, `report/BaoCao_DanhGiaCuoiKy_CS9_N49.docx`, `report/SRS_v1.0.md`, `slides/Slide_QuanLyThietBiYTe_N49.pptx`, `DEMO_VIDEO.md`, commit `042e849` |
| 5 | Bài Review chéo nhóm (`report/ReviewCheo_N37.md`) | Đã bổ sung trong đợt phản biện *(chưa đạt ở mốc 20/12)* | `report/ReviewCheo_N37.md` (thay thế mẫu `ReviewCheo_Nxx.md`, cập nhật cùng `README.md`) |
| 6 | Mã nguồn triển khai, CSDL/Migration & khả năng tái lập (`src/`) | Đạt một phần | `src/server.js`, `src/routes_extended.js`, `src/database.sql`, `src/db/V1__init_schema.sql`, `src/docker-compose.yml`, commit `37ce5cc`, `f3e971d` |
| 7 | Kiểm thử tự động, báo cáo kiểm thử (`TEST_REPORT.md`) & bằng chứng đo lường | Đạt một phần | `src/tests/mems.test.js`, `report/TEST_REPORT.md` |

### 2. Các phần ĐÃ ĐẠT yêu cầu Bài kiểm tra 3

1. **Cấu trúc nộp bài cô lập và CI kiểm tra tự động đạt:**
   - PR #110 chỉ thay đổi duy nhất 1 thư mục `submissions/quan_ly_thiet_bi_y_te_173820_n49/`, đúng quy ước `<case_study_slug>_<ma_nhom>`.
   - **Minh chứng:** `submission.json` điền đúng `case_study_slug: "quan_ly_thiet_bi_y_te"`, `case_study_id: "CS-9"`, `group_code: "173820_n49"`, `scenario: "khong_ap_dung"`; `README.md` có đủ 6 mục bắt buộc theo `CONTRIBUTING.md`; CI `scripts/validate_submission.py` trả về `[PASSED]` (0 lỗi cấu trúc, 0 secret, không có tệp vượt 10MB: báo cáo `.docx` 4.76 MB, slide `.pptx` 8.63 MB).

2. **Ẩn danh thông tin cá nhân và tuân thủ Zero PII/PHI trên repo công khai:**
   - Đã khắc phục toàn bộ góp ý từ PR #1 (`feedback/quan_ly_thiet_bi_y_te_nhom49.md`): gỡ bỏ link OneDrive cá nhân chứa tên/MSSV, gỡ họ tên thật/MSSV/email/điểm số trong toàn bộ tệp Markdown, `submission.json`, báo cáo `.docx` và slide `.pptx` (bao gồm metadata XML), đồng thời thay tên hiển thị mặc định trong giao diện `src/public/index.html` (dòng 176, 255) thành `Kỹ sư Y sinh MEMS`.
   - **Minh chứng:** `submission.json` (dùng mã ẩn danh `173820_n49_tv1..3`), `report/SECURITY_AND_AI_EVALUATION.md` (Phần A.1), `src/db/seed_data.sql` (100% tài khoản/thiết bị synthetic `*.demo@mems.local`, `SN-2025-00101..00105`), `src/.env.example`, và các commit `4382a07`, `86090f1`, `a158ec6`.

3. **Minh bạch sử dụng AI (`AI_USAGE.md`) và đánh giá bảo mật/AI:**
   - `AI_USAGE.md` khai báo đầy đủ các công cụ/nhà cung cấp/mô hình đã dùng (`AI-01` ChatGPT, `AI-02` Google Gemini, `AI-03` Google Antigravity), thành viên & thời điểm sử dụng, nhiệm vụ hỗ trợ, mô tả prompt không chứa dữ liệu nhạy cảm, đầu ra đã dùng/sửa đổi/loại bỏ, cách kiểm chứng, 5 hạn chế thực tế của AI đã phát hiện và người chịu trách nhiệm cuối cùng từng hạng mục.
   - **Minh chứng:** `AI_USAGE.md` (112 dòng, commit `140c191`) và `report/SECURITY_AND_AI_EVALUATION.md` (đối chiếu OWASP Top 10 `A01, A02, A03, A04, A05, A09` và đánh giá rủi ro AI).

4. **Hồ sơ báo cáo, SRS, slide, mã nguồn chạy được và liên kết Demo/HDSD:**
   - Có đủ báo cáo tổng hợp (`report/BaoCao_QuanLyThietBiYTe_N49.docx`), báo cáo đánh giá cuối kỳ (`report/BaoCao_DanhGiaCuoiKy_CS9_N49.docx`), đặc tả `report/SRS_v1.0.md`, slide `slides/Slide_QuanLyThietBiYTe_N49.pptx`, mã nguồn ứng dụng web chạy được trong `src/` (`server.js`, `routes_extended.js`, `database.sql`, `public/index.html`, `public/extended.js`, `docker-compose.yml`, `render.yaml`) cùng Flyway SQL migration `src/db/V1__init_schema.sql` & `src/db/seed_data.sql`.
   - Đã gắn link thư mục Google Drive chứa Demo Web/Video Demo và link Google Docs Hướng dẫn sử dụng Web.
   - **Minh chứng:** `README.md` (dòng 20–21, 96–97), `DEMO_VIDEO.md` (dòng 5–6), và các commit `042e849`, `37ce5cc`, `f3e971d`, `86090f1`.

5. **Báo cáo Review chéo Nhóm 37 (đã hoàn thiện bổ sung trong đợt phản biện 25/12):**
   - Nhóm thẳng thắn nhìn nhận tại mốc hạn nộp 20/12 (commit `a158ec6`), phần này mới là tệp khung mẫu `report/review_cheo/ReviewCheo_Nxx.md` do sơ suất mở PR muộn nên bị lỡ bảng phân công. Trong đợt cập nhật phản biện, nhóm đã trực tiếp xem video demo sản phẩm **MedEquip** của **Nhóm 37 (`173820_n37`)**, hoàn thiện báo cáo review chéo đúng đường dẫn `report/ReviewCheo_N37.md`, xóa tệp mẫu `ReviewCheo_Nxx.md` và cập nhật `README.md`.
   - **Minh chứng:** `report/ReviewCheo_N37.md`, `README.md` (Mục 2 & Mục 5 Tuần 14).

### 3. Các phần CHƯA ĐẠT TRỌN VẸN cần tiếp tục hoàn thiện

1. **Chưa đồng nhất hoàn toàn giữa kiến trúc tham chiếu trong tài liệu và mã nguồn triển khai trong `src/`:**
   - **Thực trạng:** `README.md` (Mục 1 & 3), `report/SRS_v1.0.md` và `src/db/V1__init_schema.sql` mô tả kiến trúc mục tiêu **Java Spring Boot + ReactJS/TypeScript + PostgreSQL (10 bảng, 3 vai trò `ADMIN`/`KY_THUAT`/`BAC_SI`) + MinIO/S3**, trong khi mã nguồn chạy thực tế trong `src/` (`src/server.js`, `src/routes_extended.js`, `src/database.sql`, `src/public/index.html`) triển khai bằng **Node.js + Express + MySQL (18 bảng, 4 vai trò `DIRECTOR`/`MANAGER`/`ENGINEER`/`DOCTOR`) + SPA HTML/Tailwind/Chart.js + SSE**, chưa có mã nguồn Spring Boot/ReactJS/MinIO thực thi. Ngoài ra, `src/database.sql` (MySQL 18 bảng) chưa khai báo khóa ngoại vật lý (`FOREIGN KEY`) ở mức DDL như `src/db/V1__init_schema.sql`.
   - **Minh chứng:** Đối chiếu `README.md` (dòng 39–53), `report/SRS_v1.0.md` (Mục 2, 5, 6), `src/db/V1__init_schema.sql` với `src/database.sql` và `src/server.js` (dòng 68–74).

2. **Kiểm thử tự động và bằng chứng số liệu trong `report/TEST_REPORT.md` chưa khép kín:**
   - **Thực trạng:** Bộ test tự động `npm test` tại `src/tests/mems.test.js` (9/9 PASS) thực chất mới là **kiểm thử tĩnh bằng biểu thức chính quy (`fs.readFileSync` + `assert.match`)** đọc văn bản tệp nguồn và SQL, chưa phải unit/integration test thực thi luồng HTTP API, transaction CSDL hay E2E thật. Các số liệu tổng hợp **120 test cases (116/120 Pass — 96.7%)** và **85.4% Code Coverage** trong `report/TEST_REPORT.md` (Mục 2) chưa có tệp log xuất tự động (JUnit/Jest/Cypress report, coverage report) đính kèm trong PR để tái kiểm chứng trực tiếp. Ngoài ra vẫn còn 2 lỗi Minor/UI, 2 test case Blocked (phụ thuộc chứng chỉ HTTPS nội bộ) và chưa chạy benchmark chịu tải 50–200 người dùng đồng thời.
   - **Minh chứng:** `src/tests/mems.test.js` (dòng 1–78), `report/TEST_REPORT.md` (Mục 1, 2, 5.1) và `README.md` (dòng 32–35).

3. **Thiếu đặc tả OpenAPI/Swagger độc lập và checklist `DEMO_VIDEO.md` chưa tích hoàn tất:**
   - **Thực trạng:** Chưa có tệp `openapi.yaml`/`swagger.json` đầy đủ kèm ví dụ request/response và mã lỗi cho toàn bộ ~35 endpoint thực tế trong `src/server.js` và `src/routes_extended.js` (hiện mới có bảng tóm tắt 10 endpoint tại `report/SRS_v1.0.md` Mục 6). Tại `DEMO_VIDEO.md`, link đang trỏ tới thư mục Google Drive chung thay vì link trực tiếp đến tệp video 3–5 phút và 4 mục checklist xác minh quyền truy cập ẩn danh vẫn để trống (`- [ ]`).
   - **Minh chứng:** `report/SRS_v1.0.md` (Mục 6, dòng 103–116) và `DEMO_VIDEO.md` (dòng 5–18).

### 4. Hướng khắc phục ưu tiên của nhóm

1. **Review chéo:** Đã bổ sung `report/ReviewCheo_N37.md` và gỡ tệp mẫu `ReviewCheo_Nxx.md` trên nhánh PR #110; sẵn sàng thực hiện bổ sung thêm nếu giảng viên chỉ định nhóm khác.
2. **Đồng bộ kiểm thử & đặc tả kỹ thuật:** Bổ sung test tích hợp thực thi trực tiếp trên Express API (thay vì chỉ kiểm tra regex tĩnh), xuất log kết quả test/coverage thực tế vào `report/`, bổ sung tệp `report/openapi.yaml` khớp mã nguồn `src/` và ghi nhận quyết định kiến trúc thống nhất giữa tài liệu thiết kế với mã nguồn thực thi.
3. **Hoàn thiện minh chứng demo:** Kiểm tra lại quyền xem bằng tab ẩn danh, gắn link trực tiếp tới video demo 3–5 phút và đánh dấu hoàn tất checklist trong `DEMO_VIDEO.md`.
