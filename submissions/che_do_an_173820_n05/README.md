# DietCare: Hệ thống kiểm soát chế độ ăn cho người quan tâm tới sức khỏe (che_do_an_173820_n05)

> Ứng dụng Web tiếng Việt giúp người dùng ghi bữa ăn bằng món Việt có sẵn, tự tính calo và các chất theo kế hoạch cá nhân, nhận cảnh báo khi vượt ngưỡng và xuất báo cáo PDF để mang đi khám.

- **Bản chạy online:** https://dietcare-n05.vercel.app (mở trên máy tính hoặc điện thoại, cài được như ứng dụng)
- **Video demo:** https://www.youtube.com/watch?v=hPivdEEilvQ
- **Tài khoản demo (dữ liệu giả lập):** email `demo.n05@dietcare.test`, mật khẩu `DemoN05@2026`. Có thể tự đăng ký tài khoản mới trong khoảng 1 phút.
- **Mã nguồn đầy đủ và lịch sử commit:** https://github.com/Zeref52/diet-control-system-KTPMUD-173820 (thư mục `src/` dưới đây là bản chụp của nhánh `main`)

## 1. Giới thiệu sản phẩm

- **Bài toán:** ghi chép ăn uống bằng giấy hoặc trí nhớ dễ sai; các ứng dụng nước ngoài thiếu món Việt và khó dùng với người lớn tuổi. Khảo sát nhu cầu của nhóm (N = 32, Google Forms, 02 đến 19/10/2026) cho thấy 62,5% hiện không theo dõi lượng ăn, 65,6% chỉ chịu dành tối đa 3 phút mỗi ngày, và tính năng được cần nhiều nhất là tự động tính tổng dinh dưỡng, gợi ý món theo mục tiêu (cùng 77,4%). Chi tiết: [`report/khao-sat/BaoCao_KhaoSat.md`](report/khao-sat/BaoCao_KhaoSat.md).
- **Người dùng đích:** người quan tâm sức khỏe tự theo dõi chế độ ăn; người cao tuổi hoặc có bệnh nền (ví dụ đái tháo đường type 2) cần kiểm soát calo, đường, natri.
- **Case study:** CS-22, slug `che_do_an` (đã được duyệt ở #106).
- **Tính năng chính của MVP:**
  1. Thiết lập kế hoạch 5 bước: tính BMI theo ngưỡng châu Á, BMR (Mifflin - St Jeor), TDEE, calo mục tiêu và chia calo theo từng bữa; chọn nhịp sinh hoạt (dậy sớm, giờ hành chính, cú đêm, làm ca đêm) để có lịch ăn phù hợp.
  2. Nhật ký ăn theo khung giờ: tìm món gõ không dấu ("pho bo"), chọn khẩu phần quen thuộc (1 bát, 1 đĩa, 1 ổ), chỉnh từng thành phần của món (phở bò = bánh phở + thịt bò + nước dùng), chép bữa từ hôm qua.
  3. Kho 176 thực phẩm (150 món Việt, 25 thành phần, 1 món ghép) với 497 khẩu phần; người dùng tự thêm món riêng bằng cách nhập tay hoặc ghép từ thành phần, hệ thống tự tính calo.
  4. "Hôm nay ăn gì?": gợi ý món theo ngân sách calo còn lại của bữa; cảnh báo khi vượt mục tiêu calo, tinh bột, chất béo, đường, natri.
  5. Lịch theo dõi theo ngày, báo cáo dinh dưỡng theo khoảng ngày và tải file PDF.
- **Ảnh chụp:** [Tổng quan hôm nay](report/screenshots/01-tong-quan-hom-nay.png) · [Nhật ký ăn](report/screenshots/02-nhat-ky-an.png) · [Hôm nay ăn gì](report/screenshots/03-hom-nay-an-gi.png) · [Lịch theo dõi](report/screenshots/04-lich-theo-doi.png) · [Danh sách thực phẩm](report/screenshots/05-danh-sach-thuc-pham.png) · [Cảnh báo](report/screenshots/06-canh-bao-dinh-duong.png)

![Tổng quan hôm nay](report/screenshots/01-tong-quan-hom-nay.png)

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| Đã làm | Đăng ký, đăng nhập (JWT, "Ghi nhớ" 7 ngày), đổi mật khẩu, đăng xuất mọi thiết bị, xóa vĩnh viễn tài khoản; kế hoạch 5 bước với BMI, BMR, TDEE, calo mục tiêu, lịch ăn theo nhịp sinh hoạt; nhật ký ăn theo khung giờ, khẩu phần quen thuộc, tìm không dấu, chỉnh theo thành phần, chép bữa hôm qua; tự thêm và xóa món riêng; gợi ý "Hôm nay ăn gì"; cảnh báo vượt ngưỡng; lịch theo dõi; báo cáo và xuất PDF; lộ trình thói quen ăn uống; ghi cân nặng; giao diện điện thoại và cài như ứng dụng (PWA); bảo mật (bcrypt, giới hạn truy cập, khóa đăng nhập sau 10 lần sai, CORS giới hạn, helmet, audit_logs); 96 test tự động đạt 96/96, độ phủ dòng 81,6%; CI GitHub Actions; triển khai online trên Vercel + Neon |
| Chưa làm | Nhập liệu bằng ảnh nhãn dinh dưỡng (OCR): đã thử nghiệm và đánh giá, độ chính xác trên ảnh chụp thật còn thấp nên không đưa vào bản cuối (xem `report/BaoCao_BaoMat_DanhGiaAI.md`, `report/ocr_eval/`); người nhà nhập hộ, ủy quyền theo dõi (đã có bảng `delegations`, chưa có giao diện); gửi báo cáo trực tiếp cho bác sĩ |
| Ngoài phạm vi | Ứng dụng native Android/iOS (thay bằng PWA); quét mã vạch; nhận diện món ăn từ ảnh bằng AI; tư vấn y khoa (ứng dụng chỉ cung cấp số liệu tham khảo) |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
  U[Người dùng] -->|HTTPS| W[Web App React + PWA<br/>Vercel, tệp tĩnh]
  W -->|REST + JWT, /api| G[API Express<br/>Vercel Functions, Singapore]
  G --> A[Tài khoản và hồ sơ]
  G --> F[Thực phẩm, khẩu phần, thành phần]
  G --> N[Kế hoạch dinh dưỡng, nhật ký, cảnh báo, gợi ý]
  G --> R[Báo cáo, xuất PDF]
  A & F & N & R --> DB[(PostgreSQL 16<br/>Neon, Singapore)]
```

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS 4 (dựng từ mẫu TailAdmin React, giấy phép MIT), PWA.
- **Backend:** Node.js 22, Express 4, pg 8, jsonwebtoken 9, bcryptjs 3, helmet 7, express-rate-limit 7, pdfkit 0.17.2.
- **CSDL:** PostgreSQL 16, 15 bảng (người dùng, hồ sơ, thực phẩm, khẩu phần, thành phần món, bữa ăn, món trong bữa, mục tiêu, cảnh báo, báo cáo, lộ trình, cân nặng, audit_logs...). ERD v2 đủ 15 bảng: [`docs/ERD_v2.md`](docs/ERD_v2.md).
- **Kiểm thử:** Jest 29 + Supertest 7 trên PostgreSQL thật; GitHub Actions chạy test backend và build frontend mỗi lần push.
- **Đặc tả API:** `src/api/openapi.yaml` (OpenAPI 3.0, 39 API; xem bằng https://editor.swagger.io).
- **Cấu trúc thư mục `src/`:**
  - `src/api-gateway/` mã nguồn API: `src/routes` (11 nhóm route), `src/services/nutrition.js` (công thức dinh dưỡng), `src/db` (kết nối, tạo bảng, nạp dữ liệu), `src/middleware`, `src/utils/audit.js`; test trong `tests/`
  - `src/frontend/` Web App React
  - `src/database/` `schema.sql`, `seed.sql`, ERD, từ điển dữ liệu
  - `src/api/` `index.js` (điểm vào serverless trên Vercel), `openapi.yaml`
  - `src/.github/workflows/ci.yml` cấu hình CI; `src/vercel.json` cấu hình triển khai
- **Tài liệu:** đặc tả trong `report/dac-ta/` (SRS v1.0, RTM, User Stories, BDD, Use Case, Data Dictionary); sơ đồ trong `docs/`.

## 4. Cài đặt & cách sử dụng

**Cách nhanh nhất:** mở https://dietcare-n05.vercel.app và đăng nhập bằng tài khoản demo ở đầu trang. Cách dùng từng chức năng có ảnh minh họa trong [hướng dẫn sử dụng](report/HuongDanSuDung_DietCare.pdf). Lần mở đầu sau một thời gian không dùng có thể chờ 5 đến 10 giây để máy chủ khởi động.

**Chạy trên máy.** Yêu cầu: Node.js 22, npm, Docker Desktop (để chạy PostgreSQL).

```bash
# PR #94 chưa được merge nên thư mục nhóm chưa có trên nhánh main của repo lớp; lấy theo nhánh nộp bài:
git clone -b submit/che_do_an-173820_n05 https://github.com/Zeref52/ktpmud-project.git
cd ktpmud-project/submissions/che_do_an_173820_n05/src

# 1. CSDL PostgreSQL bằng Docker
cp .env.example .env                  # đặt POSTGRES_PASSWORD, ví dụ postgres
docker compose up -d

# 2. Backend (cổng 3000)
cd api-gateway
cp .env.example .env                  # DB_PASSWORD trùng POSTGRES_PASSWORD; đặt JWT_SECRET riêng
npm ci                                # cài đúng phiên bản trong package-lock.json
npm run db:setup                      # tạo 15 bảng, nạp 176 thực phẩm và 497 khẩu phần
npm start                             # kiểm tra: http://localhost:3000/health trả {"status":"ok"}

# 3. Frontend (cổng 5173), mở terminal khác
cd ../frontend
npm ci                                # cài đúng phiên bản trong package-lock.json
npm run dev                           # mở http://localhost:5173

# 4. Chạy test (cần PostgreSQL ở bước 1; test xóa dữ liệu người dùng nên dùng CSDL riêng cho test)
cd ../api-gateway
npm test                              # kết quả mong đợi: 6 suite, 96/96 test đạt, kèm bảng độ phủ
```

Không commit file `.env` thật. Biến môi trường mẫu nằm trong `src/.env.example` và `src/api-gateway/.env.example`.

**Lỗi hay gặp khi cài:**
- `password authentication failed for user "postgres"` ở bước `db:setup`: `DB_PASSWORD` trong `api-gateway/.env` chưa trùng `POSTGRES_PASSWORD` trong `src/.env`.
- `docker compose up` báo cổng 5432 đã bị dùng: máy đang chạy sẵn một PostgreSQL khác; tắt nó đi hoặc đổi cổng trong `docker-compose.yml` và `DB_PORT`.
- Dùng `npm install` thay cho `npm ci` với npm 10 sẽ làm `frontend/package-lock.json` đổi vài dòng (không ảnh hưởng chạy), nên dùng `npm ci`.

Nhóm đã làm lại toàn bộ các bước trên một máy sạch ngày 22/12/2026, nhật ký ở [`report/kiem-chung/log_may_sach_20261222.txt`](report/kiem-chung/log_may_sach_20261222.txt).

**Dữ liệu/tài khoản mẫu (synthetic):** tài khoản demo ở đầu trang là tài khoản giả lập, không gắn với người thật. Bảng thực phẩm là giá trị dinh dưỡng trung bình tham khảo Bảng thành phần dinh dưỡng thực phẩm Việt Nam (Bộ Y tế, 2017), không chứa dữ liệu cá nhân.

**Kịch bản sử dụng:**

1. *Thiết lập kế hoạch:* đăng ký tài khoản → nhập tuổi, giới tính, chiều cao, cân nặng, mức vận động → chọn mục tiêu (giảm, giữ, tăng cân) và nhịp sinh hoạt → hệ thống hiện BMI kèm phân loại châu Á, calo mục tiêu mỗi ngày và số calo cho từng bữa. Nhập chiều cao 50 cm → báo lỗi "Chiều cao phải từ 100 đến 230 cm".
2. *Ghi bữa ăn:* vào Nhật ký ăn → bữa đang diễn ra được chọn sẵn → gõ "pho bo" → chọn "1 bát" → món được ghi, tổng calo và đạm, tinh bột, chất béo của ngày cập nhật ngay. Bấm "Chỉnh theo thành phần" để bớt bánh phở hoặc thêm thịt bò; ăn quá mục tiêu chất béo → trang Cảnh báo dinh dưỡng có cảnh báo mới.
3. *Tự thêm món:* vào Danh sách thực phẩm → "+ Thêm món của bạn" → chọn "Ghép từ thành phần", ví dụ mì gói 75 g + trứng gà 50 g → hệ thống tự cộng calo → món mới có nhãn "Tự thêm", chỉ tài khoản này nhìn thấy, dùng được ngay trong Nhật ký ăn.
4. *Báo cáo:* vào Báo cáo dinh dưỡng → chọn 7 ngày gần nhất → xem tổng hợp theo ngày → tải file PDF.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Cập nhật thiết kế theo góp ý | Sequence Diagram, tác nhân Use Case, các hình thức nhập liệu, timeline | tv1 | Báo cáo, slide Tuần 11 cập nhật | Xong |
| 12 | Nền móng và kiểm thử | Nối API với PostgreSQL, đăng ký/đăng nhập thật với bcrypt, dựng Web App, README 6 mục, Test Report v1 | tv3 (backend), tv2 (frontend), tv1 (test, README) | Luồng đăng nhập → ghi bữa ăn chạy trên CSDL thật | Xong |
| 13 | Bảo mật, hiệu năng và AI | Cảnh báo vượt ngưỡng, hồ sơ và mục tiêu; rà soát OWASP, `npm audit`; đo hiệu năng API; thử nghiệm và đánh giá OCR | tv3, tv2, tv1 | Báo cáo bảo mật và đánh giá AI trong `report/` | Xong (OCR không đạt nên không đưa vào bản cuối) |
| 14 | Khóa code và báo cáo | Khóa code 06/12 (78 test, CI); ghép frontend và backend; báo cáo sơ bộ trên lớp 09/12; khôi phục CORS, giới hạn đăng nhập, audit_logs sau khi ghép | Cả nhóm | Demo trực tiếp luồng chính trên lớp | Xong |
| 15 | Hoàn thiện, nghiệm thu | Triển khai online Vercel + Neon; BMI, lịch ăn theo nhịp sinh hoạt, khẩu phần, thành phần món, tự thêm món; 96 test, độ phủ 81%; OpenAPI đủ 39 API; video demo; tài khoản demo; báo cáo khảo sát; review chéo N06; AI_USAGE, bảng phân công; báo cáo, slide bản cuối; nộp PR 20/12 | Cả nhóm | Bản online chạy ổn định, CI xanh, PR hợp lệ trước 20/12 | Xong |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** 173820_n05 (lớp 173820, Nhóm 5)
- **Thành viên:**
  - `173820_n05_tv1` BA / Tester: yêu cầu, SRS, RTM, khảo sát, danh sách ca kiểm thử, CI, quản lý Pull Request, triển khai, báo cáo
  - `173820_n05_tv2` Frontend: Web App React, giao diện điện thoại, PWA, video demo
  - `173820_n05_tv3` Backend: API, CSDL, bảo mật, xuất PDF, bộ test tích hợp, Test Report cuối
  - Bảng phân công, đóng góp và link commit của từng người: [`PHAN_CONG.md`](PHAN_CONG.md). Bảng đối chiếu mã với họ tên, MSSV chỉ có trong bài làm nộp trên Teams.
- **Zero PII/PHI:** không có MSSV, email hay họ tên trong bài nộp; tài khoản demo là giả lập; ảnh chụp màn hình đã che thông tin tài khoản; dữ liệu khảo sát đã ẩn danh (mã R01 đến R32, không có email, họ tên).
- **Công cụ AI đã dùng và phạm vi:** Claude (Anthropic) và ChatGPT (OpenAI) hỗ trợ rà soát tài liệu, viết test, cấu hình CI, gợi ý mã và sửa lỗi; mọi thay đổi đều qua Pull Request, CI và được thành viên phụ trách đọc lại. Bản cuối không gọi dịch vụ AI nào. Khai báo đầy đủ theo từng công đoạn: [`AI_USAGE.md`](AI_USAGE.md).
- **Dữ liệu lớn (>10MB):** không có.

## Cấu trúc thư mục bài nộp

| Tài liệu | Vị trí |
|---|---|
| Báo cáo cuối kỳ (Word, bản công khai) | [`report/BaoCao_CuoiKy_N05.docx`](report/BaoCao_CuoiKy_N05.docx) |
| Slide bảo vệ | [`slides/Slide_BaoVe_N05.pptx`](slides/Slide_BaoVe_N05.pptx) |
| Hướng dẫn sử dụng (Word, PDF) | [`report/HuongDanSuDung_DietCare.pdf`](report/HuongDanSuDung_DietCare.pdf), [`.docx`](report/HuongDanSuDung_DietCare.docx) |
| Đánh giá kết quả, backlog sau đánh giá | [`report/DanhGia_KetQua.md`](report/DanhGia_KetQua.md) |
| Quyết định kiến trúc (ADR) | [`docs/ADR.md`](docs/ADR.md) |
| Khảo sát: báo cáo và dữ liệu ẩn danh | [`report/khao-sat/`](report/khao-sat/) |
| SRS, RTM, User Stories, BDD, Use Case, Data Dictionary | [`report/dac-ta/`](report/dac-ta/) |
| ERD v2 (15 bảng, khớp schema), ràng buộc, trade-off | [`docs/ERD_v2.md`](docs/ERD_v2.md) |
| Schema, dữ liệu mẫu, ERD v1 | [`src/database/`](src/database/) |
| OpenAPI | [`src/api/openapi.yaml`](src/api/openapi.yaml) |
| Test Report (v1, v2, v3, bản cuối) | [`report/`](report/) |
| Bảo mật và đánh giá AI (OCR) | [`report/BaoCao_BaoMat_DanhGiaAI.md`](report/BaoCao_BaoMat_DanhGiaAI.md), [`report/ocr_eval/`](report/ocr_eval/) |
| Review chéo nhóm 06 | [`report/ReviewCheo_N06.md`](report/ReviewCheo_N06.md) |
| Khai báo AI, bảng phân công | [`AI_USAGE.md`](AI_USAGE.md), [`PHAN_CONG.md`](PHAN_CONG.md) |
| Trả lời câu hỏi phản biện | [`PHAN_BIEN.md`](PHAN_BIEN.md) |
| Phân loại 501 file của PR | [`report/PhanLoai_File_PR.csv`](report/PhanLoai_File_PR.csv) |
| Sơ đồ Use Case, Sequence, luồng nhập liệu, DFD | [`docs/`](docs/) |
| Ảnh chụp màn hình | [`report/screenshots/`](report/screenshots/) |
