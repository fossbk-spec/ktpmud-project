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
2. **Phạm vi Escape XSS:** Đã xử lý triệt để ở các màn hình tương tác chính của sinh viên/giảng viên (`kanban.html`, `demo.html`, trình xem tài liệu), tuy nhiên một số bảng quản trị phụ vẫn cần rà soát bổ sung hàm `escHtml` đồng loạt ở giai đoạn bảo trì tiếp theo.

---

## Phần 2. Đánh Giá Sử Dụng Công Cụ AI Trong Dự Án

- **Công cụ & phạm vi:** Nhóm sử dụng trợ lý AI hỗ trợ gợi ý cấu trúc Backend/Frontend, rà soát lỗ hổng bảo mật (`scrypt`, static guard, XSS), viết bộ test tích hợp HTTP API và chuẩn hóa tài liệu. Chi tiết từng mục được khai báo đầy đủ trong `AI_USAGE.md`.
- **Kiểm chứng đầu ra:** Mọi đoạn mã do AI đề xuất đều được nhóm tự chạy kiểm tra cú pháp, kiểm chứng qua `15/15` kịch bản trong `tests/run_tests.js` (kèm báo cáo coverage thực tế) và sửa lại các lỗi phát sinh trước khi đóng gói nộp bài.
