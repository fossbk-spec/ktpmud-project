# Hệ thống Quản lý Tiến độ Project Môn KTPMUD — ke_hoach_hoc_tap_173820_n19

> Nền tảng web hỗ trợ toàn diện quy trình thực hiện đồ án môn học Kỹ thuật phần mềm ứng dụng: quản lý đa lớp, phân công công việc qua bảng Kanban, nộp và xem báo cáo tuần trực tiếp trên web, theo dõi sản phẩm Demo hai chiều và đo lường tỷ lệ đóng góp của từng sinh viên.

- **Mã lớp:** `173820`
- **Mã nhóm:** `173820_n19`
- **Case Study:** `ke_hoach_hoc_tap` (`CS-8`)
- **Hệ thống Demo trực tuyến:** [https://ktpm-gwde.onrender.com](https://ktpm-gwde.onrender.com)

---

## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:**
  - Giải quyết bài toán theo dõi tiến độ đồ án nhóm dài tuần trong môi trường đại học, giảm tình trạng phân công không rõ ràng, công việc chồng chéo và đánh giá đóng góp không đồng đều giữa các thành viên.
  - Người dùng đích gồm 3 vai trò: **Giảng viên** (quản lý lớp, duyệt nhóm, theo dõi tiến độ, nhận xét Demo, chấm điểm), **Nhóm trưởng** (khởi tạo đề tài, chia việc Kanban, nộp báo cáo, báo cáo Demo), và **Sinh viên** (nhận việc, cập nhật trạng thái, xem điểm).
- **Tính năng chính của MVP:**
  1. **Xác thực & phân quyền (GV / NT / SV):** Đăng nhập tài khoản hệ thống (`scrypt` hash + Bearer token) và Google OAuth (chỉ Gmail trùng khớp hoàn toàn với Gmail trong danh sách lớp mới vào lớp, còn lại ở hàng chờ giảng viên duyệt).
  2. **Quản lý đa lớp & Import Excel linh hoạt:** Import danh sách sinh viên kể cả khi chưa điền Gmail và theo dõi trạng thái đăng nhập; chỉ Gmail trùng khớp hoàn toàn với Gmail trong danh sách lớp mới vào lớp, còn lại ở hàng chờ giảng viên duyệt.
  3. **Bảng Kanban trực quan:** Kéo thả công việc (`Todo`, `Doing`, `Review`, `Done`), cảnh báo trễ hạn và tự động tính % đóng góp từng thành viên.
  4. **Báo cáo tuần & xem trực tiếp trên web:** Nộp tệp đính kèm và xem trực tiếp `.docx`, `.pdf`, `.xlsx` ngay trong trình duyệt (kèm nút tải về).
  5. **Sản phẩm Demo hai chiều & Bảng điểm Excel:** Gắn link chạy thử để giảng viên nhận xét, yêu cầu sửa và nhóm báo lại; tổng hợp điểm ĐQT/ĐGK/ĐCK và xuất `.xlsx`.
- **Demo:** [Video demo 3–5 phút (Google Drive)](https://drive.google.com/file/d/1e4f5OGMK6ATfbCgoizt3PB6G9whvVWe2/view?usp=sharing) · **Sơ đồ kiến trúc & CSDL:** `report/erd_11_bang.png`, `report/seq_import_google.png`, `report/seq_demo_feedback.png`.
- **Báo cáo & Slide cuối kỳ:** `report/173820_N19_report.docx`, `slides/173820_N19_slide.pptx`.

---

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Đăng nhập hệ thống (băm mật khẩu `scrypt`, Bearer token) & Google OAuth (chỉ Gmail trùng khớp hoàn toàn với Gmail trong danh sách lớp mới vào lớp, còn lại ở hàng chờ giảng viên duyệt) |
| ✅ Đã làm | Import danh sách Excel linh hoạt (kể cả khi thiếu Gmail), cập nhật theo MSSV/email & theo dõi trạng thái đăng nhập |
| ✅ Đã làm | Quản lý đa lớp học, nhóm dự án và thành viên theo phân quyền 3 vai trò |
| ✅ Đã làm | Bảng Kanban 4 trạng thái kèm đo lường tỷ lệ đóng góp & chống XSS (`escHtml`) |
| ✅ Đã làm | Nộp báo cáo tuần 1–16 & xem trực tiếp `.docx`, `.pdf`, `.xlsx` ngay trên web |
| ✅ Đã làm | Mục Sản phẩm Demo với luồng trao đổi sửa lỗi hai chiều giữa Giảng viên và Nhóm trưởng |
| ✅ Đã làm | Chấm điểm thành phần (ĐQT 30%, ĐGK 20%, ĐCK 50%) & xuất bảng điểm Excel (`.xlsx`) |
| ✅ Đã làm | Bộ kiểm thử tự động `src/tests/run_tests.js` (28/28 PASS, gồm test HTTP API & coverage) |
| ✅ Đã làm | Hoàn thiện hồ sơ (`DATABASE_DESIGN.md`, `OPENAPI_SPEC.yaml`, `SRS_RTM_ADR.md`, `SURVEY_REPORT.md`, `SECURITY_AND_AI_REPORT.md`, `ReviewCheo_N57.md`, `PEER_REVIEW.md`, `AI_USAGE.md`, `report/173820_N19_report.docx`), slide bảo vệ (`slides/173820_N19_slide.pptx`) và video demo 3–5 phút |
| ✅ Đã làm | Gắn tag `v1.0` cho bản nộp cuối |
| ⬜ Chưa làm | Tích hợp xác thực Single Sign-On (SSO) trực tiếp qua cổng thông tin trường |
| 🚫 Ngoài phạm vi | Hệ thống gọi video hoặc chat thời gian thực dạng WebSocket |

### Hạn chế đã biết
- Duyệt tài khoản chờ trùng MSSV với sinh viên đã có trong lớp có thể báo lỗi 500.
- Render miễn phí không lưu tệp khi khởi động lại.
- Chưa kiểm thử đăng nhập bằng Gmail thật trên bản mới nhất, chưa thử trên Edge và Firefox.

---

## 3. Kiến trúc & công nghệ
```mermaid
flowchart LR
    User["Giảng viên / Nhóm trưởng / Sinh viên"] -->|"HTTPS / REST API"| UI["Web App Frontend\n(17 trang HTML, Vanilla JS, SheetJS, Mammoth.js)"]
    UI <-->|"JSON + Bearer Token / Multipart"| API["Backend Server\n(Node.js 22+ · Express 5.3 · Multer 2.4)"]
    API <-->|"SQL (node:sqlite, WAL + FK)"| DB[("SQLite Database\n11 bảng + 8 index")]
    API <-->|"File I/O"| FS["Thư mục uploads/\n(.docx, .pptx, .pdf, .xlsx)"]
```

- **Ngôn ngữ / framework + phiên bản:**
  - Runtime: **Node.js >= 22.x** (tích hợp sẵn `node:sqlite`, `crypto.scryptSync`)
  - Backend: **Express `5.3+`**, **Multer `2.4+`**, **SheetJS (`xlsx` `0.18.5`)**
  - Database: **SQLite 3** (11 bảng, 8 index, khóa ngoại `REFERENCES`, chế độ `WAL`)
  - Frontend: **HTML5, CSS3, Vanilla JavaScript (ES6+)**
- **Cấu trúc thư mục `src/`:**
  - `src/server.js`: Máy chủ Express, middleware xác thực token/RBAC, chặn truy cập tệp nhạy cảm, REST API và Multer upload.
  - `src/db.js`: Khởi tạo 11 bảng SQLite kèm khóa ngoại, 8 index, hàm băm `scrypt` và dữ liệu mẫu synthetic.
  - `src/data.js`: Lưu trữ phía client, đồng bộ SQLite (`syncFromSQLite` / `POST /api/restore`), trình xem tài liệu trực tiếp.
  - `src/layout.js` & `src/style.css`: Thanh điều hướng dùng chung và giao diện tối giản.
  - `src/*.html`: 17 trang giao diện chức năng (`login.html`, `dashboard.html`, `kanban.html`, `reports.html`, `demo.html`, `users.html`...).
  - `src/tests/run_tests.js`: Bộ kiểm thử tự động tĩnh, CSDL và HTTP API.

---

## 4. Cài đặt & cách sử dụng
**Yêu cầu môi trường:** Node.js `>= 22.x`, npm `>= 10.x`.

```bash
# 1. Di chuyển vào thư mục mã nguồn của nhóm
cd submissions/ke_hoach_hoc_tap_173820_n19/src

# 2. Cài đặt các gói phụ thuộc
npm install

# 3. Khởi chạy máy chủ (đặt mật khẩu demo qua biến môi trường DEMO_PASSWORD)
DEMO_PASSWORD=YourDemoPass node server.js
# Hoặc trên Windows PowerShell:
# $env:DEMO_PASSWORD="YourDemoPass"; node server.js
# Ứng dụng chạy tại: http://localhost:3000

# 4. Chạy bộ kiểm thử tự động (28 test cases) kèm đo coverage
node --test --experimental-test-coverage tests/run_tests.js
```

**Dữ liệu/tài khoản mẫu (synthetic):**
- Giảng viên: `gv1@example.com` (Mật khẩu lấy theo biến `DEMO_PASSWORD` hoặc sinh ngẫu nhiên trong log khi khởi tạo DB lần đầu)
- Nhóm trưởng: `user1@example.com` (MSSV giả lập: `20260001`)
- Sinh viên: `user2@example.com` (MSSV giả lập: `20260002`)

**Kịch bản sử dụng:**
1. **Quản lý công việc Kanban:** Nhóm trưởng đăng nhập → vào *Kanban Board* → bấm *Thêm công việc* → gán thành viên và deadline → kéo thả thẻ giữa `Todo`, `Doing`, `Review`, `Done` để hệ thống tự tính % đóng góp.
2. **Nộp & xem trực tiếp báo cáo tuần:** Nhóm trưởng vào *Báo cáo tuần* → chọn tuần → tải lên tệp `.docx`/`.pdf` → bấm *Nộp báo cáo*; Giảng viên bấm *Xem* để đọc trực tiếp nội dung trên web và chấm điểm.
3. **Theo dõi Sản phẩm Demo hai chiều:** Nhóm trưởng gắn link chạy thử ở *Sản phẩm Demo* → Giảng viên mở thử và bấm *Yêu cầu nhóm sửa* → Nhóm trưởng sửa xong bấm *Đã sửa xong & Báo lại Thầy*.

---

## 5. Hướng phát triển Tuần 11–15
| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 (từ 18/11) | Chốt MVP & CI | Chuẩn hóa README đủ 6 mục, cấu hình `submission.json` và CI nộp bài | 173820_n19_tv1, 173820_n19_tv2 | PR hợp lệ, CI báo `[PASSED]` | ✅ |
| 12 | Kiểm thử & tích hợp | Xây dựng `tests/run_tests.js` và hoàn thành Test Report v1 | 173820_n19_tv1 | `report/TEST_REPORT.md` | ✅ |
| 13 | Bảo mật, hiệu năng & AI | Rà soát bảo mật (scrypt, token, RBAC, XSS, chặn tải DB), đo `EXPLAIN QUERY PLAN`, đánh giá AI | 173820_n19_tv2 | `report/SECURITY_AND_AI_REPORT.md` | ✅ |
| 14 | Review chéo & code freeze | Đóng băng mã nguồn (`src/`), review chéo nhóm `173820_n03`, hoàn thiện hồ sơ kỹ thuật & khảo sát | 173820_n19_tv1, 173820_n19_tv2 | `PEER_REVIEW.md`, `src/`, `SURVEY_REPORT.md`, `AI_USAGE.md` | ✅ |
| 15 | Nghiệm thu & bảo vệ | Quay video demo 3–5 phút, tổng hợp slide (`slides/`), review chéo nhóm `173820_n57` theo phân công, nộp bản cuối tag `v1.0` | 173820_n19_tv1, 173820_n19_tv2 | `ReviewCheo_N57.md`, slide & link video hoàn chỉnh, sẵn sàng bảo vệ | ✅ |

---

## 6. Nhóm & tuân thủ
- **Mã nhóm:** `173820_n19`
- **Thành viên:**
  - `173820_n19_tv1` – Nhóm trưởng (Kiến trúc hệ thống, Backend API, CSDL SQLite, bảo mật & kiểm thử tự động).
  - `173820_n19_tv2` – Thành viên (Giao diện Frontend, Kanban, Báo cáo tuần, Sản phẩm Demo, khảo sát & tài liệu).
- **Zero PII/PHI:** Toàn bộ dữ liệu trong mã nguồn và tài liệu nộp là dữ liệu giả lập (synthetic), không chứa email thật, mật khẩu thật hay thông tin cá nhân sinh viên lớp.
- **Công cụ AI đã dùng & phạm vi:** Chi tiết khai báo đầy đủ trong [AI_USAGE.md](AI_USAGE.md).
- **Dữ liệu lớn (>10MB):** Không có tệp vượt quá 10MB trong Git; video demo lưu tại [Google Drive](https://drive.google.com/file/d/1e4f5OGMK6ATfbCgoizt3PB6G9whvVWe2/view?usp=sharing).
