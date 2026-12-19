# CampusShelf — Hệ thống trao đổi tài liệu học tập sinh viên —n26


## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Tài liệu bản cứng sau mỗi kỳ học thường bị bỏ phí, trong khi sinh viên khóa sau phải mua mới. Việc trao đổi hiện nằm rải rác trên các hội nhóm mạng xã hội nên khó tìm, tốn thời gian và dễ gặp lừa đảo. Người dùng đích gồm sinh viên cần tài liệu, sinh viên có tài liệu cần nhượng lại và quản trị viên kiểm duyệt.
- **Tính năng chính của MVP:**
  1. Đăng ký/đăng nhập bằng email cá nhân, hồ sơ cá nhân (ẩn SĐT, đổi mật khẩu).
  2. Đăng/sửa/ẩn/xóa tài liệu; AI nhận diện ảnh bìa để điền sẵn tên, tác giả, môn học.
  3. Tìm kiếm và lọc theo môn, hình thức, tình trạng, điểm hẹn, giá; sắp xếp theo khoảng cách GPS; gợi ý tài liệu theo đề cương môn học.
  4. Yêu cầu trao đổi (chấp nhận/từ chối/hủy/hoàn tất), chat 1–1 thời gian thực (SSE), hẹn gặp, đánh giá 1–5 sao, lịch sử, thông báo.
  5. Trang quản trị: khóa/mở khóa tài khoản, gỡ/khôi phục tin, xử lý báo cáo vi phạm.
- **Demo:** https://ktpmud-hethongtraodoitailieusinhvienv3.onrender.com (gói miễn phí, lần mở đầu có thể chậm vài chục giây; dữ liệu có thể bị xóa khi dịch vụ khởi động lại hoặc triển khai lại)

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | 17 user story US-01…US-17 ở mức chạy được trên web; chat SSE; hẹn gặp; thông báo; trang admin; bộ test API tự động (6 ca, chạy bằng `npm test`); file `.env.example` |
| 🚧 Đang làm | Mở rộng bộ test API; Test Report v1 trong `report/`; thử README trên máy sạch |
| ⬜ Chưa làm | Gửi email xác thực thật (mặc định tắt, đăng ký xong dùng ngay); ứng dụng Flutter; mã hóa AES-256 cho SĐT; JWT/refresh token; Audit Trail/logging; load test 500 người dùng đồng thời; sao lưu/phục hồi tự động |
| 🚫 Ngoài phạm vi | Cổng thanh toán, vận chuyển, đọc sách điện tử/PDF bản quyền |

**Lưu ý:** bản triển khai là một khối Node.js + Express + SQLite, giao diện HTML/JS thuần. Sơ đồ C4 trong báo cáo (React, Flutter, microservices, PostgreSQL, Redis, RabbitMQ) là kiến trúc đích, chưa phải phần đang chạy. Trên Render miễn phí, CSDL SQLite và ảnh tải lên có thể mất khi dịch vụ khởi động lại; muốn giữ lâu dài cần ổ đĩa bền vững (trả phí) hoặc cơ sở dữ liệu ngoài.

## 3. Kiến trúc & công nghệ
```mermaid
flowchart LR
  SV[Sinh viên / Admin] -->|HTTPS| UI[public: HTML + JS thuần]
  UI -->|REST + SSE| API[server.js: Express 4]
  API --> DB[(SQLite - better-sqlite3)]
  API --> UP[uploads: ảnh tài liệu]
  API -.->|tùy chọn| AI[Google Gemini API]
```
- Ngôn ngữ/framework: Node.js ≥ 20, Express ^4.21, better-sqlite3 ^12, multer ^1.4, dotenv ^18; AI: Gemini (mặc định `gemini-3.5-flash-lite`). Test dùng bộ chạy test có sẵn của Node (`node --test`), không cần thêm thư viện.
- Cấu trúc thư mục: `src/server.js` (API, CSDL, SSE, AI), `src/public/` (giao diện), `src/scripts/create-admin.js`, `src/test/` (test API), `src/.env.example` (mẫu biến môi trường), `report/` (báo cáo, slide, Test Report), `docs/` (tài liệu bổ sung).

## 4. Cài đặt & cách sử dụng
**Yêu cầu:** Node.js 20 trở lên (đã chạy thử trên Node 24), npm. Không cần Docker.
```bash
git clone -b submit/he_thong_trao_doi_tai_lieu_hoc_tap_sinh_vien-173820_n26 https://github.com/DangDuyarch/ktpmud-project.git && cd ktpmud-project/submissions/"he_thong_trao_doi_tai_lieu_hoc_tap_sinh_vien _173820_n26"/src
cp .env.example .env     # KHÔNG commit .env thật (Windows PowerShell: Copy-Item .env.example .env)
npm install
npm start                # ứng dụng chạy tại http://localhost:3000
npm test                 # chạy 6 ca test API; dùng CSDL tạm nên không đụng dữ liệu thật
```
Mọi biến trong `.env` đều tùy chọn (không có `.env` vẫn chạy bằng giá trị mặc định): `GEMINI_API_KEY` (bật AI), `AI_MODEL`, `DEMO_MODE`, `DEMO_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `EMAIL_VERIFICATION`, `DB_PATH`, `UPLOAD_DIR`. Chi tiết xem `src/README.md` và chú thích trong `.env.example`. Không có `GEMINI_API_KEY` thì nút nhận diện ảnh bìa bị tắt, còn gợi ý theo đề cương vẫn chạy bằng so khớp từ khóa.

**Dữ liệu/tài khoản mẫu (synthetic):** toàn bộ là dữ liệu giả, tự tạo khi chạy lần đầu; mật khẩu chung `demo1234` (chỉ dùng cho bản demo, đổi bằng `DEMO_PASSWORD`).
- Sinh viên: `mau.demo@sis.hust.edu.vn`, `minhanh.demo@sis.hust.edu.vn`, `hoangnam.demo@sis.hust.edu.vn`
- Quản trị viên: `admin@gmail.com` / `demo1234` (đổi bằng `ADMIN_EMAIL`, `ADMIN_PASSWORD`; ở chế độ production tài khoản admin không hiện trên trang đăng nhập)

**Kịch bản sử dụng:**
1. *Trao đổi trọn vẹn:* mở 2 cửa sổ (một thường, một ẩn danh), đăng nhập 2 sinh viên → A đăng tài liệu → B gửi yêu cầu → A chấp nhận → hai bên chat → đề xuất và xác nhận hẹn gặp → hoàn tất → hai bên đánh giá. Kết quả mong đợi: trạng thái cập nhật ở cả hai phía, tin chat hiện ngay không cần tải lại, điểm uy tín thay đổi, giao dịch có trong tab “Lịch sử”; B không gửi trùng được yêu cầu và không tự chấp nhận được yêu cầu của mình.
2. *Đăng tài liệu bằng AI:* đăng nhập → Đăng tài liệu → chọn ảnh bìa → bấm “Nhận diện từ ảnh bìa” → kiểm tra/sửa → đăng. Kết quả mong đợi: form được điền sẵn tên, tác giả, môn; tin xuất hiện ở trang Khám phá và tìm thấy được bằng ô tìm kiếm (cần `GEMINI_API_KEY`; không có key thì nhập tay, tin vẫn đăng được).
3. *Kiểm duyệt:* sinh viên báo cáo một tin → đăng nhập admin → tab Báo cáo → chọn Gỡ bài hoặc Bác bỏ. Kết quả mong đợi: tin bị ẩn khỏi trang Khám phá nếu gỡ, người báo cáo nhận thông báo kết quả; sinh viên thường không vào được chức năng quản trị (báo 403).

## 5. Hướng phát triển Tuần 11–15
| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP & nền tảng chất lượng | Đóng băng phạm vi, hoàn thiện README mục 1–4, lập backlog tuần 12–15 | 202414085, 202414349 | MVP chạy theo README, PR #1 [PASSED] | ✅ |
| 12 | Kiểm thử & tích hợp | Test API (đã có 35 ca), Test Report v1, thử README trên máy sạch, bổ sung audit log | 202414338, 202414349 | `npm test` chạy bằng 1 lệnh; báo cáo có kết quả thật | ✅ |
| 13 | Bảo mật, hiệu năng & AI | Rà phân quyền/validate/secret; đo thời gian tìm kiếm; đánh giá độ chính xác AI OCR | 202414349, 202414085 | Không còn lỗi bảo mật mức cao; có số liệu hiệu năng và đánh giá AI | ✅ |
| 14 | Review chéo & hoàn thiện | Review mã nguồn 1 nhóm khác, sửa theo góp ý, quay video demo 3–5 phút, code freeze | 202414085, 202414338, 202414349 | Video demo + README hoàn chỉnh | ✅ |
| 15 | Nghiệm thu & bảo vệ | Tag v1.0, hoàn thiện báo cáo/slide, bảng Đã làm/Chưa làm | 202414085, 202414338, 202414349 | PR cuối đủ mã nguồn, báo cáo, slide, video, README | ✅ |

## 6. Nhóm & tuân thủ
- Mã nhóm: N26 · Thành viên: `202414085 – BA, FE` · `202414349 – BE, FE` · `202414338 – FE, Tester`
- ✅ Zero PII/PHI: toàn bộ dữ liệu là synthetic (email dạng `*.demo@…`), không có dữ liệu thật. File `.env` thật không được commit.
- Công cụ AI đã dùng & phạm vi: Claude (Anthropic) hỗ trợ soạn README, `.env.example`, bộ test API (`src/test/`) và báo cáo kiểm thử Tuần 12, cùng chỉnh nhỏ trong `server.js` (thêm biến `DB_PATH`, `UPLOAD_DIR` để test dùng CSDL tạm); ứng dụng gọi Google Gemini cho nhận diện ảnh bìa và trích từ khóa. Nhóm bổ sung nếu đã dùng AI cho phần mã nguồn hoặc báo cáo khác.
- Dữ liệu lớn (>10MB): không có
