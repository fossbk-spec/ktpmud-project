# DietCare – Hệ thống kiểm soát chế độ ăn cho người quan tâm tới sức khỏe — che_do_an_173820_n05

> Giúp người Việt (đặc biệt người cao tuổi, người có bệnh nền như đái tháo đường type 2) ghi chép bữa ăn bằng món Việt có sẵn, tự tính dinh dưỡng, nhận cảnh báo khi vượt ngưỡng và xuất báo cáo cho bác sĩ.

## 1. Giới thiệu sản phẩm

- **Bài toán:** ghi chép ăn uống bằng giấy/ghi nhớ dễ sai; các app nước ngoài thiếu món Việt, khó dùng với người lớn tuổi; bác sĩ thiếu dữ liệu ăn uống thực tế giữa hai lần khám. Khảo sát của nhóm (31 phản hồi) cho thấy nhu cầu chính là dữ liệu món Việt, nhập liệu nhanh và báo cáo dễ đọc.
- **Người dùng đích:** người quan tâm sức khỏe tự theo dõi chế độ ăn; người cao tuổi có bệnh nền (ví dụ đái tháo đường type 2) và người thân hỗ trợ; bác sĩ/chuyên gia dinh dưỡng nhận báo cáo.
- **Case study:** đề tài do nhóm đề xuất; nhóm đề xuất slug `che_do_an` và đang chờ giảng viên duyệt (xem Issue của nhóm trên repo `ktpmud-project`).
- **Tính năng chính của MVP:**
  1. Đăng ký/đăng nhập, hồ sơ sức khỏe và mục tiêu dinh dưỡng gợi ý theo hồ sơ.
  2. Tìm món trong CSDL món Việt có sẵn (139 món, mục tiêu 150) và ghi chép bữa ăn theo khẩu phần.
  3. Tự tính tổng calo, carb, đạm, béo, đường, natri theo bữa và theo ngày.
  4. Cảnh báo khi vượt ngưỡng mục tiêu; báo cáo tuần và xuất PDF.
  5. Nhập liệu bằng ảnh nhãn dinh dưỡng (OCR) – người dùng luôn xác nhận trước khi lưu.
- **Demo:** video demo sẽ bổ sung ở Tuần 15 · **Sơ đồ:** [`docs/usecase.png`](docs/usecase.png), [`docs/sequence-ghi-bua-an.png`](docs/sequence-ghi-bua-an.png), [`docs/luong-nhap-lieu.png`](docs/luong-nhap-lieu.png)

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | SRS v1.0 (23 FR, 22 NFR), 8 User Stories + 22 kịch bản Gherkin, RTM, Use Case, DFD, C4 (C1, C2), Activity/Class/Sequence Diagram; `schema.sql` 10 bảng, `seed.sql` 139 món Việt (dữ liệu dinh dưỡng tổng hợp, không có dữ liệu cá nhân); OpenAPI spec; khung API Gateway Express 6 nhóm route, middleware JWT, kiểm tra dữ liệu đầu vào; kết nối PostgreSQL (`src/db/database.js`) và `docker-compose.yml` tự tạo bảng + nạp dữ liệu mẫu; 18 unit test (Jest + Supertest) đạt 18/18, [Test Report v1](report/TestReport_v1.md) |
| 🚧 Đang làm | Chuyển các route từ dữ liệu mô phỏng sang đọc/ghi PostgreSQL; đăng ký/đăng nhập với bcrypt; Web App React (dựng từ mẫu TailAdmin React, MIT); CI GitHub Actions trên repo nhóm |
| ⬜ Chưa làm | Hồ sơ & mục tiêu, tìm món không dấu, tính dinh dưỡng và cảnh báo trên dữ liệu thật; báo cáo PDF; OCR nhãn dinh dưỡng (Tesseract.js); PWA cài trên điện thoại; deploy online |
| 🚫 Ngoài phạm vi | App native Android/iOS (thay bằng PWA); người nhà nhập hộ/ủy quyền; quét mã vạch; nhận diện ảnh món ăn bằng AI (chỉ làm nếu kịp) |

> Lưu ý trung thực: ở thời điểm nộp (01/12/2026) các API trong `src/api-gateway` **trả dữ liệu mô phỏng**, chưa đọc/ghi CSDL. Tiến độ cụ thể theo tuần ở mục 5.

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
  U[Người dùng / Người cao tuổi] -->|HTTPS| W[Web App React + PWA]
  W -->|REST + JWT| G[API Gateway - Node.js/Express]
  G --> A[Auth & Hồ sơ]
  G --> F[Food Service - CSDL món Việt]
  G --> M[Meal Service - tính dinh dưỡng, cảnh báo]
  G --> R[Report Service - PDF]
  A & F & M & R --> DB[(PostgreSQL)]
  W -. OCR trong trình duyệt .-> O[Tesseract.js]
```

- **Backend:** Node.js 20, Express 4.18, jsonwebtoken 9, pg 8, helmet 7, express-rate-limit 7.
- **CSDL:** PostgreSQL 16 (10 bảng: users, profiles, foods, meals, meal_items, goals, alerts, audit_logs, reports, delegations).
- **Frontend (đang làm):** React 19 + Vite + Tailwind 4 (mẫu TailAdmin React, giấy phép MIT), ApexCharts, Tesseract.js.
- **Kiểm thử:** Jest 29 + Supertest 7.
- **Cấu trúc thư mục `src/`:**
  - `src/api-gateway/` – mã nguồn API (`src/routes`, `src/middleware`, `src/db`), test trong `tests/`
  - `src/database/` – `schema.sql`, `seed.sql`, ERD, Data Dictionary
  - `src/api/openapi.yaml` – đặc tả REST API
- **Tài liệu:** `report/BaoCao_Tuan12.docx` (SRS, C4, UML, kế hoạch), `slides/Slide_Tuan12.pptx`.

## 4. Cài đặt & cách sử dụng

**Yêu cầu:** Node.js 20 trở lên, npm; Docker Desktop (chỉ cần khi chạy CSDL PostgreSQL).

```bash
git clone <fork-url> && cd ktpmud-project/submissions/che_do_an_173820_n05/src/api-gateway
cp .env.example .env     # sửa JWT_SECRET; KHÔNG commit .env thật
npm install
npm test                 # chạy 18 unit test + báo cáo độ phủ
npm start                # API chạy tại http://localhost:3000
```

Chạy CSDL bằng Docker (tùy chọn): ở thư mục `src/`, chạy `cp api-gateway/.env.example .env` (đặt `DB_PASSWORD` giống trong `api-gateway/.env`), rồi `docker compose up -d` — lần đầu sẽ tự tạo 10 bảng và nạp 139 món ăn mẫu; sau đó ở `src/api-gateway` chạy `npm run db:test` để kiểm tra kết nối.

**Dữ liệu/tài khoản mẫu (synthetic):** email `demo@dietcare.vn`, mật khẩu `Demo@2026` (bản hiện tại chấp nhận mọi email/mật khẩu hợp lệ vì đang dùng dữ liệu mô phỏng). Bảng `foods` là giá trị dinh dưỡng tổng hợp của món ăn, không chứa thông tin cá nhân.

**Kịch bản sử dụng** (gọi API bằng `curl`; ảnh màn hình Web App sẽ bổ sung khi frontend hoàn thành):

1. *Kịch bản 1 — Đăng ký và đăng nhập:*
   `curl -X POST localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"email":"demo@dietcare.vn","password":"Demo@2026"}'` → `201` kèm `userId`;
   gọi `/api/auth/login` với cùng thông tin → nhận `token` dạng Bearer; mật khẩu dưới 8 ký tự → `400 WEAK_PASSWORD`.
2. *Kịch bản 2 — Ghi bữa trưa:* dùng token ở kịch bản 1, `POST /api/meals` với `{"mealType":"lunch","date":"2026-11-25"}` → `201` kèm `mealId`; `POST /api/meals/<mealId>/items` với `{"foodId":1,"quantity":500,"unit":"g"}` → `201`; nhập `quantity` âm → `400 INVALID_QUANTITY`; ngày `2026-02-30` → `400 INVALID_DATE`.
3. *Kịch bản 3 — Gọi API khi chưa đăng nhập:* `POST /api/meals` không có header `Authorization` → `401 UNAUTHORIZED`; `GET /health` → `{"status":"ok"}`.

Luồng nghiệp vụ đầy đủ (tìm món → chọn khẩu phần → tính dinh dưỡng → cảnh báo) xem [`docs/sequence-ghi-bua-an.png`](docs/sequence-ghi-bua-an.png) và [`docs/luong-nhap-lieu.png`](docs/luong-nhap-lieu.png).

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Cập nhật thiết kế theo góp ý | Sequence Diagram mới, tác nhân Use Case, 7 hình thức nhập liệu, timeline | 20233305 | Slide/báo cáo Tuần 11 cập nhật | ✅ |
| 12 | Nền móng + kiểm thử | Sửa `package.json`, kết nối PostgreSQL + docker-compose (xong 28/11); README 6 mục; Test Report v1; đăng ký/đăng nhập thật; dựng Web App từ TailAdmin | 20233544 (backend), 20233410 (frontend), 20233305 (test, README) | `npm test` chạy bằng 1 lệnh (đạt 18/18); luồng đăng nhập → ghi bữa ăn chạy trên CSDL thật | 🚧 Trễ: route chưa nối CSDL, Web App chưa có trên repo — dồn vào 01–02/12 |
| 13 | Bảo mật, hiệu năng & AI | Cảnh báo vượt ngưỡng, hồ sơ & mục tiêu, OCR nhãn dinh dưỡng; rà soát bảo mật, `npm audit`, đo thời gian phản hồi API; Test Report v2 | 20233544, 20233410, 20233305 (báo cáo bảo mật & đánh giá AI) | Báo cáo bảo mật & đánh giá OCR trong `report/` trước 07/12 | ⬜ |
| 14 | Báo cáo cuối & hoàn thiện | Khóa code 06/12; báo cáo PDF; video demo dự phòng; báo cáo cuối kỳ + slide; **báo cáo cuối trên lớp 09/12 (buổi 14)**; review chéo 1 nhóm | Cả nhóm | Demo trực tiếp luồng chính; review chéo và video nộp trước 14/12 | ⬜ |
| 15 | Nghiệm thu, v1.0 | Sửa theo góp ý buổi 14; README, báo cáo, slide bản cuối; tag v1.0 | Cả nhóm | PR cuối trước 20/12 | ⬜ |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** 173820_n05 (lớp 173820, Nhóm 5)
- **Thành viên:**
  - `20233305` – BA / Tester (yêu cầu, SRS, kiểm thử, CI, tài liệu)
  - `20233410` – Frontend (Web App, wireframe, PWA)
  - `20233544` – Backend (API Gateway, CSDL, DDL, seed)
- ✅ **Zero PII/PHI:** toàn bộ dữ liệu là synthetic; bảng món ăn là giá trị dinh dưỡng tổng hợp; tài khoản demo là giả lập. Báo cáo và slide trong thư mục này chỉ ghi MSSV, kết quả khảo sát chỉ ở dạng thống kê tổng hợp.
- **Công cụ AI đã dùng & phạm vi:** Claude (Anthropic) hỗ trợ soạn và rà soát báo cáo/slide, vẽ lại Sequence Diagram và sơ đồ luồng nhập liệu, viết bộ unit test và cấu hình CI, lập kế hoạch công việc; nhóm kiểm tra lại, chạy thử và chỉnh sửa toàn bộ nội dung. Mã nguồn backend do thành viên viết; phần sửa `package.json` và `index.js` để chạy được test do AI đề xuất, nhóm đã kiểm tra lại.
- **Dữ liệu lớn (>10MB):** không có.
