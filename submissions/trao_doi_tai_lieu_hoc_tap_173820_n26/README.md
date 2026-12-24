# CampusShelf — Hệ thống trao đổi tài liệu học tập sinh viên —n26


## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Tài liệu bản cứng sau mỗi kỳ học thường bị bỏ phí, trong khi sinh viên khóa sau phải mua mới. Việc trao đổi hiện nằm rải rác trên các hội nhóm mạng xã hội nên khó tìm, tốn thời gian và dễ gặp lừa đảo. Người dùng đích gồm sinh viên cần tài liệu, sinh viên có tài liệu cần nhượng lại và quản trị viên kiểm duyệt.
- **Tính năng chính của MVP:**
  1. Đăng ký/đăng nhập bằng email cá nhân, hồ sơ cá nhân (ẩn SĐT, đổi mật khẩu).
  2. Đăng/sửa/ẩn/xóa tài liệu; AI nhận diện ảnh bìa để điền sẵn tên, tác giả, môn học.
  3. Tìm kiếm và lọc theo môn, hình thức, tình trạng, điểm hẹn, giá; sắp xếp theo khoảng cách GPS; gợi ý tài liệu theo đề cương môn học.
  4. Yêu cầu trao đổi (chấp nhận/từ chối/hủy/hoàn tất), chat 1–1 thời gian thực (SSE), hẹn gặp, đánh giá 1–5 sao, lịch sử, thông báo.
  5. Trang quản trị: khóa/mở khóa tài khoản, gỡ/khôi phục tin, xử lý báo cáo vi phạm.
- **Link sản phẩm:** https://ktpmud-hethongtraodoitailieusinhvienv3.onrender.com 
-  **Demo:** [Xem video demo](https://drive.google.com/file/d/1R6pzr778mrkBBnMoY6bxcWePOeuBnfn9/view?usp=sharing)
- Link tài liệu chứa video: [DEMO_VIDEO.md](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/report/DEMO_VIDEO.md)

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

## 4. Cài đặt và cách sử dụng

### 4.1. Yêu cầu môi trường

- Node.js 20 trở lên.
- npm đi kèm với Node.js.
- Không yêu cầu Docker.

### 4.2. Cài đặt và khởi chạy

Mở Terminal hoặc PowerShell và chạy lần lượt các lệnh:

```bash
git clone -b submit/trao_doi_tai_lieu_hoc_tap-173820_n26 https://github.com/DangDuyarch/ktpmud-project.git
cd ktpmud-project/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src
npm install
npm start
```

Sau khi khởi động thành công, truy cập ứng dụng tại:

[http://localhost:3000](http://localhost:3000)

Để chạy kiểm thử, thực hiện:

```bash
npm test
```

Kết quả kiểm thử được hiển thị trực tiếp trong Terminal. Số lượng và phạm vi ca kiểm thử phụ thuộc vào bộ test hiện có trong mã nguồn.

### 4.3. Cấu hình môi trường

Ứng dụng sử dụng các biến môi trường được hỗ trợ trong mã nguồn để cấu hình những chức năng như tích hợp AI, chế độ demo, tài khoản quản trị, xác thực email và đường dẫn lưu trữ dữ liệu.

Nếu dự án cung cấp tệp `.env.example`, có thể sao chép tệp này thành `.env` rồi điều chỉnh các giá trị phù hợp với môi trường chạy. Trên Windows PowerShell, sử dụng:

```powershell
Copy-Item .env.example .env
```

Không đưa tệp `.env` chứa thông tin nhạy cảm lên GitHub. Tên biến môi trường, giá trị mặc định và hướng dẫn cấu hình chi tiết được trình bày trong `src/README.md` và tệp cấu hình mẫu nếu có.

### 4.4. Dữ liệu và tài khoản mẫu

Nếu phiên bản triển khai có hỗ trợ dữ liệu demo, sử dụng tài khoản mẫu được mô tả trong tài liệu hướng dẫn của mã nguồn. Các tài khoản và dữ liệu mẫu chỉ phục vụ mục đích trình diễn, không sử dụng dữ liệu cá nhân hoặc thông tin đăng nhập thật.

Đối với môi trường triển khai thực tế, cần thay đổi mật khẩu mặc định, cấu hình tài khoản quản trị an toàn và kiểm tra các thiết lập bảo mật trước khi đưa hệ thống vào sử dụng.

### 4.5. Kịch bản sử dụng chính

**Kịch bản 1 – Trao đổi tài liệu:** Đăng nhập bằng hai tài khoản sinh viên, đăng tài liệu, gửi và xử lý yêu cầu trao đổi, sử dụng chức năng nhắn tin, thống nhất lịch hẹn, hoàn tất giao dịch và đánh giá sau trao đổi.

Kết quả mong đợi: trạng thái giao dịch được cập nhật theo quy trình; các bên có thể theo dõi giao dịch và lịch sử tương ứng theo chức năng được triển khai.

**Kịch bản 2 – Đăng tài liệu có hỗ trợ AI:** Mở chức năng đăng tài liệu, chọn ảnh bìa và sử dụng chức năng nhận diện nếu đã cấu hình API key hợp lệ. Kiểm tra và chỉnh sửa thông tin được nhận diện trước khi đăng. Nếu chức năng AI không khả dụng, thực hiện nhập thông tin thủ công theo khả năng của phiên bản hiện tại.

**Kịch bản 3 – Kiểm duyệt nội dung:** Sử dụng tài khoản có quyền quản trị để xem xét báo cáo, xử lý nội dung theo các lựa chọn được hệ thống hỗ trợ và kiểm tra kết quả hiển thị. Đồng thời, kiểm tra việc tài khoản sinh viên thông thường bị từ chối khi truy cập chức năng chỉ dành cho quản trị viên.

Các kịch bản trên mô tả quy trình sử dụng dự kiến; kết quả cụ thể cần được xác nhận bằng cách chạy ứng dụng và kiểm thử trên phiên bản mã nguồn được nộp.


## 5. Hướng phát triển Tuần 11–15
| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP & nền tảng chất lượng | Đóng băng phạm vi, hoàn thiện README mục 1–4, lập backlog tuần 12–15 | 173820_n26_tv1, 173820_n26_tv2 | MVP chạy theo README, PR #1 [PASSED] | ✅ |
| 12 | Kiểm thử & tích hợp | Test API (đã có 35 ca), Test Report v1, thử README trên máy sạch, bổ sung audit log | 173820_n26_tv3, 173820_n26_tv2 | `npm test` chạy bằng 1 lệnh; báo cáo có kết quả thật | ✅ |
| 13 | Bảo mật, hiệu năng & AI | Rà phân quyền/validate/secret; đo thời gian tìm kiếm; đánh giá độ chính xác AI OCR | 173820_n26_tv2, 173820_n26_tv1 | Không còn lỗi bảo mật mức cao; có số liệu hiệu năng và đánh giá AI | ✅ |
| 14 | Review chéo & hoàn thiện | Review mã nguồn 1 nhóm khác, sửa theo góp ý, quay video demo 3–5 phút, code freeze | 173820_n26_tv1, 173820_n26_tv2, 173820_n26_tv3 | Video demo + README hoàn chỉnh | ✅ |
| 15 | Nghiệm thu & bảo vệ | Tag v1.0, hoàn thiện báo cáo/slide, bảng Đã làm/Chưa làm | 173820_n26_tv1, 173820_n26_tv2, 173820_n26_tv3 | PR cuối đủ mã nguồn, báo cáo, slide, video, README | ✅ |

## 6. Nhóm & tuân thủ
- Mã nhóm: N26 · Thành viên: `173820_n26_tv1 – BA, FE` · `173820_n26_tv2 – BE, FE` · `173820_n26_tv3 – FE, Tester`
- ✅ Zero PII/PHI: toàn bộ dữ liệu là synthetic (email dạng `*.demo@…`), không có dữ liệu thật. File `.env` thật không được commit.
- Công cụ AI đã dùng & phạm vi: Claude (Anthropic) hỗ trợ soạn README, `.env.example`, bộ test API (`src/test/`) và báo cáo kiểm thử Tuần 12, cùng chỉnh nhỏ trong `server.js` (thêm biến `DB_PATH`, `UPLOAD_DIR` để test dùng CSDL tạm); ứng dụng gọi Google Gemini cho nhận diện ảnh bìa và trích từ khóa. Nhóm bổ sung nếu đã dùng AI cho phần mã nguồn hoặc báo cáo khác.
- Dữ liệu lớn (>10MB): không có
## 7. Hướng dẫn sử dụng 

[Hướng dẫn sử dụng](https://drive.google.com/file/d/1gqwihmmR8xBlouUrN7MtEB0XvYWMLMDW/view?usp=sharing)

