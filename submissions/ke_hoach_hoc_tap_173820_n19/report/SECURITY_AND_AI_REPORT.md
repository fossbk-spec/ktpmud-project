# Báo Cáo Bảo Mật & Đánh Giá Sử Dụng AI — ke_hoach_hoc_tap_173820_n19

- **Đề tài:** Hệ thống Quản lý Tiến độ Project Môn KTPMUD (CS-8: `ke_hoach_hoc_tap`)
- **Mã nhóm:** `173820_n19`

---

## Phần 1. Rà Soát Bảo Mật Hệ Thống

### 1.1. Băm mật khẩu & Bảo vệ dữ liệu nhạy cảm
- **Băm mật khẩu (`src/db.js`):** Sử dụng `crypto.scryptSync` kèm salt ngẫu nhiên 16 byte (`scrypt$<salt>$<hex>`) và so sánh bằng `crypto.timingSafeEqual` trong `verifyPassword()`.
- **Ẩn trường mật khẩu trên API (`src/server.js`):** Toàn bộ endpoint `GET /api/bootstrap`, `POST /api/auth/login` và `POST /api/auth/google` đều loại bỏ trường `password` trước khi trả JSON về trình duyệt.
- **Chặn tải trực tiếp tệp hệ thống (`src/server.js`):** Middleware lọc tệp tĩnh trả về **`403 Forbidden`** đối với `/database.sqlite`, `*.sqlite-wal`, `*.sqlite-shm`, `/server.js`, `/db.js`, `/package.json`, `.env` và `/tests/`.

### 1.2. Xác thực phiên & Phân quyền API
- **Bearer Token (`src/server.js`, `src/data.js`):** Khi đăng nhập thành công qua `/api/auth/login` hoặc `/api/auth/google`, máy chủ cấp token ngẫu nhiên 24 byte lưu trong `sessions` và trình duyệt tự động gắn header `Authorization: Bearer <token>` vào các yêu cầu ghi dữ liệu.
- **Phân quyền vai trò (`requireRole`):** Các endpoint quản trị nhạy cảm (`POST /api/users`, `DELETE /api/users/:id`, `/api/classes*`, `POST /api/grades`) kiểm tra quyền `giaovien`, trả về `401` nếu thiếu token và `403` nếu sai vai trò (đã kiểm chứng tự động ở `TC-12`, `TC-14`).

### 1.3. Phòng chống SQL Injection, XSS & Bảo mật Upload
- **SQL Injection:** Toàn bộ truy vấn SQL trong `src/server.js` dùng **Prepared Statement** (`db.prepare(...).run/get/all(...)`) với tham số `?`, không nối chuỗi SQL; schema khai báo ràng buộc khóa ngoại `REFERENCES` tường minh.
- **Cross-Site Scripting (XSS):** Dữ liệu nhập từ người dùng tại bảng Kanban (`src/kanban.html`: `escHtml` cho tiêu đề, mô tả, tên thành viên), Sản phẩm Demo (`src/demo.html`: `escapeHtml`) và trình xem tài liệu (`src/data.js`: `escapeHtmlSafe`) được mã hóa ký tự HTML trước khi đưa vào DOM.
- **Upload tệp (Multer):** Chỉ cho phép các định dạng tài liệu văn phòng/nén (`.docx`, `.doc`, `.pptx`, `.ppt`, `.pdf`, `.xlsx`, `.xls`, `.zip`, `.rar`) và giới hạn dung lượng tối đa 50MB.

### 1.4. Hạn chế còn tồn tại (Nợ kỹ thuật)
1. **Lưu trữ phiên trong bộ nhớ (`sessions` Map):** Token hiện lưu trên RAM của tiến trình Node.js nên khi máy chủ khởi động lại, người dùng cần đăng nhập lại để lấy token mới.
2. **Chặn tệp CSDL qua đường dẫn mã hóa ký tự:** Middleware lọc tệp tĩnh hiện so khớp `req.path`, nên tệp CSDL (`database.sqlite`) vẫn có thể bị tải về khi đường dẫn bị mã hóa ký tự (ví dụ `/database%2Esqlite`).
3. **Phạm vi Escape XSS:** Đã bổ sung `escHtml`/`escUrl` dùng chung trong `data.js` và áp dụng cho các màn hình chính, nhưng vẫn cần tiếp tục rà soát các màn hình phụ khi bảo trì.

---

## Phần 2. Đánh Giá Sử Dụng Công Cụ AI Trong Dự Án

- **Công cụ & phạm vi:** Nhóm sử dụng hai công cụ AI là **Antigravity IDE (Gemini)** (gợi ý cấu trúc Backend/Frontend, hỗ trợ viết test, đặc tả API và sơ đồ) và **Claude (Anthropic)** (rà soát bài nộp và mã nguồn, chỉ ra lỗi, đề xuất và viết một phần mã sửa lỗi, chạy kịch bản kiểm thử, chụp ảnh, vẽ lại sơ đồ, soạn báo cáo và slide cuối kỳ). Chi tiết từng mục được khai báo đầy đủ trong `AI_USAGE.md`.
- **Kiểm chứng đầu ra:** Mọi đoạn mã do AI đề xuất đều được nhóm tự chạy kiểm tra cú pháp, kiểm chứng qua `28/28` ca kiểm thử trong `tests/run_tests.js` (kèm báo cáo coverage thực tế) và sửa lại các lỗi phát sinh trước khi đóng gói nộp bài.
