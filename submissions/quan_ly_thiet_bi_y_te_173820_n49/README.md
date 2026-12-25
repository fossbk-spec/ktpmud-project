# MEMS — Hệ thống Quản lý Thiết bị Y tế (`quan_ly_thiet_bi_y_te_173820_n49`)

[![CI Submission Validate](https://img.shields.io/badge/CI%20validate__submission.py-PASSED-brightgreen)](https://github.com/fossbk-spec/ktpmud-project/pull/110)
[![Automated Tests](https://img.shields.io/badge/src%2Ftests%2Fmems.test.js-9%2F9%20PASS-brightgreen)](src/tests/mems.test.js)
[![Zero PII/PHI](https://img.shields.io/badge/Privacy-Zero%20PII%2FPHI-blue)](report/SECURITY_AND_AI_EVALUATION.md)

> Ứng dụng web quản lý tập trung vòng đời trang thiết bị y tế (hồ sơ, phân bổ khoa/phòng, báo cáo sự cố, lịch bảo trì/kiểm định, kho vật tư tiêu hao, kho lạnh GSP và báo cáo) dành cho bệnh viện và cơ sở khám chữa bệnh.
> **Pull Request nộp bài:** https://github.com/fossbk-spec/ktpmud-project/pull/110

## 1. Giới thiệu sản phẩm

- **Case study:** CS-9 — Hệ thống Quản lý Thiết bị Y tế (`quan_ly_thiet_bi_y_te`)
- **Bài toán / người dùng đích:** Số hóa quy trình quản lý trang thiết bị y tế vốn thực hiện thủ công bằng sổ sách/Excel tại các cơ sở y tế, phục vụ 3 nhóm người dùng: **Quản trị viên (Admin)**, **Nhân viên Kỹ thuật (Technical Staff)** và **Cán bộ Y tế / Bác sĩ (Medical Staff)**.
- **Tính năng chính của MVP:**
  1. **Xác thực & Phân quyền RBAC:** Đăng nhập JWT với 3 vai trò (`ADMIN`, `KY_THUAT`, `BAC_SI`), kiểm soát truy cập ở mức API.
  2. **Quản lý Hồ sơ & Danh mục Thiết bị:** Thêm/sửa/tra cứu thiết bị theo số Serial, loại thiết bị, khoa/phòng, trạng thái vòng đời (`ACTIVE`, `BROKEN`, `MAINTENANCE`, `LIQUIDATED`) và cảnh báo hết hạn bảo hành.
  3. **Báo cáo Sự cố & Tự động cập nhật trạng thái:** Cán bộ y tế lập phiếu sự cố theo mức ưu tiên (`THAP`, `TRUNG_BINH`, `KHAN_CAP`); hệ thống tự động chuyển trạng thái thiết bị sang `BROKEN`/`HONG`.
  4. **Lập lịch Bảo trì & Kiểm định:** Kỹ thuật viên ghi nhận nhật ký bảo dưỡng định kỳ/sửa chữa/kiểm định (`maintenance_logs`), chi phí sửa chữa và khôi phục trạng thái hoạt động.
  5. **Quản lý Hồ sơ Chứng từ & Thống kê:** Đính kèm tài liệu HDSD, hóa đơn, giấy kiểm định (`documents` qua Object Storage S3/MinIO) và xuất báo cáo danh sách/khấu hao thiết bị.
- **Link Demo Web & Video Demo (Google Drive):** https://drive.google.com/drive/folders/1pIHD8UhdVZXh2YSNrKdjBWtzOPAUtev3?usp=sharing *(chi tiết & checklist xem tại [DEMO_VIDEO.md](DEMO_VIDEO.md))*
- **Hướng dẫn sử dụng Web MEMS (Google Docs):** https://docs.google.com/document/d/1l4qxDJo6BE9TKoDVwN_6St1dBstWB0UMxWD0X_RQ3bw/edit?tab=t.0#heading=h.9zxsfb1a7nt2

## 2. Phạm vi MVP (Đã làm / Chưa làm) & Giới hạn phiên bản hiện tại

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | • Phân tích bài toán, đặc tả SRS v1.0, thiết kế kiến trúc C4, mô hình CSDL 3NF chuẩn hóa 10 bảng ([`src/db/V1__init_schema.sql`](src/db/V1__init_schema.sql), [`src/db/seed_data.sql`](src/db/seed_data.sql)) + lược đồ thực thi 18 bảng ([`src/database.sql`](src/database.sql)).<br>• Mã nguồn ứng dụng web chạy thực tế trong `src/` (`server.js`, `routes_extended.js`, `public/index.html`, `public/extended.js`, `docker-compose.yml`, `.env.example`) kèm bộ kiểm thử tự động `npm test` (9/9 PASS tại [`src/tests/mems.test.js`](src/tests/mems.test.js)).<br>• Báo cáo kiểm thử & Ma trận RTM đồng nhất `FR-*`/`NFR-*` ([`report/TEST_REPORT.md`](report/TEST_REPORT.md)), báo cáo bảo mật & AI ([`report/SECURITY_AND_AI_EVALUATION.md`](report/SECURITY_AND_AI_EVALUATION.md)), khai báo [`AI_USAGE.md`](AI_USAGE.md) đủ 8 mục, và báo cáo Review chéo Nhóm 37 ([`report/ReviewCheo_N37.md`](report/ReviewCheo_N37.md)).<br>• Báo cáo `.docx` (4.76 MB) & slide `.pptx` (8.63 MB) đã ẩn danh và xử lý sạch các lỗi rà soát; gắn link Demo Web (Google Drive) & Hướng dẫn sử dụng Web (Google Docs); CI `validate_submission.py` đạt **`[PASSED]`**. |
| 🚧 Đang làm | Hoàn thiện cập nhật phản biện (`PHAN_BIEN.md`) và rà soát bảo vệ cuối kỳ. |
| ⬜ Chưa làm | Đóng gói triển khai đầy đủ phiên bản Spring Boot + ReactJS + MinIO/S3 cho hệ thống sản xuất quy mô lớn và kiểm thử tải (load benchmark 50–200 người dùng đồng thời). |
| 🚫 Ngoài phạm vi | Điều khiển phần cứng thiết bị y tế từ xa, quản lý hồ sơ bệnh án điện tử (EMR/HIS), lập hóa đơn kế toán nội bộ bệnh viện. |

### Lỗi còn tồn tại & Giới hạn phiên bản hiện tại (Minh bạch đánh giá)
- **Trạng thái kiểm thử:** Trong tổng số 120 kịch bản thiết kế, **116/120 đạt (96.7%)**; riêng ca P1 `TC-EQ-02.3` (chặn payload/upload vượt dung lượng) đã được khắc phục (`express.json({ limit: '2mb' })` & ràng buộc SQL `<= 10MB`) và **Pass khi re-test**; hiện chỉ còn **2 lỗi Minor/UI** (lệch màu nút/tràn chữ màn hình nhỏ) và **2 ca Blocked** do phụ thuộc chứng chỉ HTTPS hạ tầng mạng nội bộ bệnh viện *(trên bản triển khai đám mây Render, kết nối HTTPS đã được tự động cấp phát)*.
- **Giới hạn hạ tầng & hiệu năng:** Nếu triển khai trên gói miễn phí Render + Cloud MySQL, dịch vụ có độ trễ *cold start* sau thời gian không có truy cập; chưa thực hiện benchmark chịu tải thực tế cho 50–200 người dùng đồng thời.
- **Giới hạn nghiệp vụ & bảo mật thương mại:** Phiên bản học thuật chưa tích hợp tính khấu hao kế toán chuẩn Thông tư tài chính, quy trình đấu thầu mua sắm, ứng dụng di động quét QR gắn phần cứng chuyên dụng, xác thực hai lớp (2FA) hay chữ ký số điện tử.

## 3. Kiến trúc & công nghệ

Hệ thống áp dụng kiến trúc **Modular Monolith** kết hợp **Layered Architecture** (`Controller -> Service -> Repository`), tách biệt Frontend và Backend qua RESTful API (chuẩn OpenAPI 3.0):

```mermaid
flowchart LR
    User["Người dùng (Admin / Kỹ thuật / Cán bộ Y tế)"] -->|HTTPS| FE["Web Frontend (ReactJS + TypeScript)"]
    FE -->|RESTful API / JSON + JWT| BE["Backend API (Java Spring Boot + Spring Security)"]
    BE -->|JDBC / Hibernate ACID| DB[("PostgreSQL 3NF Database")]
    BE -->|S3 API| S3[("MinIO / Amazon S3 File Storage")]
```

- **Kiến trúc mục tiêu (SRS tham chiếu):** Java Spring Boot + ReactJS/TypeScript + PostgreSQL (chuẩn hóa 3NF gồm 10 bảng: 6 bảng lõi `users` có `password_hash` & `is_active`, `departments`, `equipment_categories`, `equipments`, `maintenance_logs`, `documents` + 4 bảng nghiệp vụ `incidents`, `equipment_transfers`, `audit_logs`, `consumables`) + MinIO/S3.
- **Bản triển khai thực thi kiểm chứng được trong `src/` (MEMS Pro Web App):**
  - Backend API: Node.js + Express + `mysql2` + JWT + `bcryptjs` + `express-rate-limit` + SSE Realtime ([`src/server.js`](src/server.js), [`src/routes_extended.js`](src/routes_extended.js))
  - Database SQL: MySQL 8.x gồm 18 bảng ([`src/database.sql`](src/database.sql))
  - Frontend SPA: HTML/Tailwind CSS + Chart.js ([`src/public/index.html`](src/public/index.html), [`src/public/extended.js`](src/public/extended.js))
- **Kiểm thử & Chất lượng:** JUnit 5 + Mockito, Postman/Swagger, Cypress, `scripts/validate_submission.py`.

## 4. Cài đặt, Chạy cục bộ & Kiểm thử tự động

### 4.1 Yêu cầu môi trường & Biến cấu hình
- **Bản ứng dụng web thực thi trong `src/`:** Node.js `>= 18` + `npm`, MySQL `8.x` (hoặc Cloud MySQL / Docker Desktop).
- **Kiến trúc tham chiếu SRS (mở rộng):** JDK `17+`, Maven `3.9+`, PostgreSQL `15+` (hoặc Neon URL), Object Storage S3/MinIO.
- **Tệp cấu hình mẫu:** [`src/.env.example`](src/.env.example) khai báo rõ `PORT`, `DATABASE_URL` (hoặc `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`), `JWT_SECRET` (tối thiểu 32 ký tự), và tài khoản khởi tạo mẫu — **tuyệt đối không commit tệp `.env` thật lên GitHub**.

### 4.2 Chạy cục bộ (Trực tiếp hoặc bằng Docker Compose)

```bash
# Cách A — Chạy trực tiếp Node.js + MySQL cục bộ
cd submissions/quan_ly_thiet_bi_y_te_173820_n49/src
npm install
cp .env.example .env          # Cập nhật DB_PASSWORD và JWT_SECRET (>= 32 ký tự)
mysql -u root -p < database.sql
npm start                     # Mở http://localhost:3000 | Kiểm tra http://localhost:3000/api/health

# Cách B — Chạy bằng Docker Compose (tự dựng MySQL 8 + nạp database.sql + khởi chạy MEMS Pro)
cd submissions/quan_ly_thiet_bi_y_te_173820_n49/src
docker compose up --build

# Áp dụng Flyway SQL migration chuẩn 10 bảng (PostgreSQL 15+)
psql "$DB_URL" -f submissions/quan_ly_thiet_bi_y_te_173820_n49/src/db/V1__init_schema.sql
psql "$DB_URL" -f submissions/quan_ly_thiet_bi_y_te_173820_n49/src/db/seed_data.sql
```

### 4.3 Chạy kiểm thử tự động & Xác minh CI

```bash
# 1. Chạy bộ kiểm thử tự động cho mã nguồn & SQL migration trong src/ (9/9 PASS)
cd submissions/quan_ly_thiet_bi_y_te_173820_n49/src
npm test

# 2. Chạy kiểm tra tính hợp lệ bài nộp & Zero PII/Secret giống GitHub Actions CI
python scripts/validate_submission.py submissions/quan_ly_thiet_bi_y_te_173820_n49
```

*(Với kiến trúc tham chiếu Spring Boot + Cypress mô tả trong Mục 7.4 của báo cáo: Backend Unit Test dùng `./mvnw test` cho `EquipmentServiceTest`; Frontend E2E Test dùng `npx cypress run` hoặc `npx cypress open` cho spec lọc trạng thái `BROKEN`.)*

**Tài liệu hướng dẫn sử dụng chi tiết:**
- Xem đầy đủ hướng dẫn thao tác từng bước trên giao diện web theo 4 vai trò tại: https://docs.google.com/document/d/1l4qxDJo6BE9TKoDVwN_6St1dBstWB0UMxWD0X_RQ3bw/edit?tab=t.0#heading=h.9zxsfb1a7nt2
- Xem Demo Web & Video Demo tại: https://drive.google.com/drive/folders/1pIHD8UhdVZXh2YSNrKdjBWtzOPAUtev3?usp=sharing

**Kịch bản sử dụng chính:**
1. **Tra cứu & thêm mới thiết bị (Admin):** Đăng nhập bằng tài khoản `ADMIN` → Mở danh mục Thiết bị → Thêm thiết bị mới kèm số Serial duy nhất, loại thiết bị, khoa/phòng và hạn bảo hành → Thiết bị hiển thị ở trạng thái `ACTIVE`.
2. **Báo cáo sự cố hỏng hóc (Cán bộ Y tế):** Đăng nhập bằng tài khoản `BAC_SI` → Chọn thiết bị tại khoa/phòng đang quản lý → Tạo phiếu báo sự cố kèm mô tả và mức ưu tiên `KHAN_CAP` → Hệ thống tự động chuyển trạng thái thiết bị sang `BROKEN` và ghi nhận log.
3. **Bảo trì & nghiệm thu hoạt động (Kỹ thuật viên):** Đăng nhập bằng tài khoản `KY_THUAT` → Tiếp nhận sự cố, nhập kết quả sửa chữa & chi phí vào `maintenance_logs` → Hoàn tất bảo trì → Thiết bị chuyển lại trạng thái `ACTIVE` và cập nhật chi phí vòng đời.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 (từ 18/11) | Chốt thiết kế & cấu trúc nộp bài | Hoàn thiện SRS v1.0, ERD 3NF, chuẩn hóa thư mục nộp bài `quan_ly_thiet_bi_y_te_173820_n49` | `173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3` | `validate_submission.py` PASS | ✅ |
| 12 | Kiểm thử & ma trận RTM | Hoàn thiện bộ kịch bản Unit Test (Mockito), E2E (Cypress), Ma trận RTM & `report/TEST_REPORT.md` | `173820_n49_tv2`, `173820_n49_tv3` | Độ phủ yêu cầu 100%, ghi nhận kết quả kiểm thử | ✅ |
| 13 | Bảo mật, ẩn danh & đánh giá AI | Ẩn danh toàn bộ MSSV/họ tên/email/điểm trên repo, lập `SECURITY_AND_AI_EVALUATION.md` và `AI_USAGE.md` | `173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3` | Zero PII/PHI trên toàn bộ PR & tài liệu đính kèm | ✅ |
| 14 | Review chéo & Video demo | Hoàn thiện `AI_USAGE.md` đủ 8 mục, gắn link Demo Web & Hướng dẫn sử dụng Web vào `README.md`/`DEMO_VIDEO.md`; hoàn thiện báo cáo review chéo Nhóm 37 (`report/ReviewCheo_N37.md`) | `173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3` | Link mở được ẩn danh, nộp đủ báo cáo review chéo | ✅ |
| 15 | Nghiệm thu & bảo vệ | Chốt PR bản cuối, nộp bản PDF kèm bảng đối chiếu mã thành viên riêng trên MS Teams Assignment | `173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3` | CI xanh, hoàn tất bảo vệ | ⬜ |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n49` (Lớp `173820`, Nhóm `N49`)
- **Thành viên (mã ẩn danh theo quy định repo công khai):**
  - `173820_n49_tv1` — Product Owner / Phân tích nghiệp vụ & Fullstack
  - `173820_n49_tv2` — Scrum Master / Backend & Kiểm thử
  - `173820_n49_tv3` — Frontend / QA & DevOps
  - *Bảng đối chiếu mã thành viên với họ tên và MSSV đầy đủ được nộp riêng trong file PDF trên MS Teams Assignment, không lưu trên GitHub.*
- **Zero PII/PHI:** Xác nhận 100% dữ liệu thiết bị, tài khoản và kịch bản kiểm thử trong bài nộp là dữ liệu tổng hợp (synthetic); không chứa dữ liệu bệnh nhân thật, không chứa MSSV, email cá nhân hay điểm số thành viên.
- **Công cụ AI đã dùng & phạm vi:** Xem chi tiết khai báo minh bạch tại [AI_USAGE.md](AI_USAGE.md) và đánh giá rủi ro tại [report/SECURITY_AND_AI_EVALUATION.md](report/SECURITY_AND_AI_EVALUATION.md).
- **Dữ liệu lớn (>10MB):** Không commit file >10MB vào repo; báo cáo `.docx` (4.83 MB) và slide `.pptx` (8.63 MB) đã được ẩn danh và tối ưu dung lượng trực tiếp trong PR.

## Cấu trúc thư mục bài nộp

- `submission.json` — Metadata chuẩn hóa nhóm `173820_n49`, case study `CS-9` (`quan_ly_thiet_bi_y_te`), mã thành viên ẩn danh
- `README.md` — Tài liệu tổng quan (đủ 6 mục chuẩn CI) & vị trí gắn link video demo 3–5 phút
- `DEMO_VIDEO.md` — Đường dẫn Demo Web / Video Demo (Google Drive), Hướng dẫn sử dụng Web (Google Docs) và checklist kiểm tra quyền truy cập
- `AI_USAGE.md` — Báo cáo minh bạch việc sử dụng công cụ AI
- `PHAN_BIEN.md` — Trả lời câu hỏi phản biện cuối kỳ (Câu 1–3, phân công `173820_n49_tv1..3`)
- `report/BaoCao_QuanLyThietBiYTe_N49.docx` — Báo cáo đầy đủ của nhóm (đã ẩn danh MSSV/họ tên/điểm)
- `report/BaoCao_DanhGiaCuoiKy_CS9_N49.docx` — Báo cáo Đánh giá Cuối kỳ Câu 1–10 (bản đã ẩn danh 100% họ tên & MSSV theo quy định repo công khai)
- `report/SRS_v1.0.md` — Tài liệu đặc tả yêu cầu phần mềm (SRS) dạng Markdown
- `report/TEST_REPORT.md` — Kế hoạch, kết quả kiểm thử và Ma trận truy vết yêu cầu (RTM)
- `report/SECURITY_AND_AI_EVALUATION.md` — Báo cáo bảo mật & đánh giá sử dụng AI
- `report/ReviewCheo_N37.md` — Báo cáo Review chéo Nhóm 37 (`CS-9: MedEquip`) đã ẩn danh Zero PII/PHI
- `slides/Slide_QuanLyThietBiYTe_N49.pptx` — Slide thuyết trình bản cuối (đã ẩn danh và tối ưu < 10MB)
- `src/` — Mã nguồn ứng dụng web MEMS Pro, Flyway SQL migration, Docker Compose & bộ kiểm thử tự động:
  - [`src/db/V1__init_schema.sql`](src/db/V1__init_schema.sql) & [`src/db/seed_data.sql`](src/db/seed_data.sql) — Flyway SQL migration chuẩn hóa 10 bảng (PostgreSQL) & dữ liệu mẫu synthetic (`department_id NULL` cho thiết bị lưu kho)
  - [`src/database.sql`](src/database.sql) — Lược đồ MySQL 18 bảng chạy trực tiếp cho MEMS Pro
  - [`src/server.js`](src/server.js) — Backend REST API lõi, JWT/bcrypt, RBAC 4 vai trò & SSE Realtime
  - [`src/routes_extended.js`](src/routes_extended.js) — API nghiệp vụ mở rộng (Điều chuyển, Mượn/Trả, Thanh lý, Bảo dưỡng 01A/01B/02, Bảo hành, Kiểm định, Phiếu kho, Mua sắm, Kiểm kê, Import CSV Dry-Run, Kho lạnh GSP)
  - [`src/public/index.html`](src/public/index.html) & [`src/public/extended.js`](src/public/extended.js) — Giao diện web SPA
  - [`src/tests/mems.test.js`](src/tests/mems.test.js) — Bộ kiểm thử tự động (`npm test`: 9/9 PASS)
  - [`src/docker-compose.yml`](src/docker-compose.yml), [`src/README.md`](src/README.md), [`src/package.json`](src/package.json), [`src/.env.example`](src/.env.example), [`src/render.yaml`](src/render.yaml)
