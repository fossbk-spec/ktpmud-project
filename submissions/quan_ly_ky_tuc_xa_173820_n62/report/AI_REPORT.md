# Báo cáo Rà soát Bảo mật, Hiệu năng & Đánh giá AI

- **Case study slug:** `quan_ly_ky_tuc_xa` (`CS-12`)
- **Mã nhóm:** `173820_n62` (Thành viên: `173820_tv1`, `173820_tv2`)
- **Cập nhật lần cuối:** `2026-12-20`
- **Tuân thủ dữ liệu:** 100% dữ liệu giả lập (Zero PII/PHI) trong mã nguồn, dữ liệu seed và kiểm thử tự động; không commit `.env`, API key hoặc mật khẩu cứng.

---

## 1. Rà soát & Kiểm chứng Bảo mật (DevSecOps)

Nhóm đã rà soát mã nguồn thực tế (`src/backend/server.js`, `src/backend/store.js`, `src/backend/audit.js`, `src/backend/seedData.js`, `src/frontend/index.html`, `src/.gitignore`):

| Hạng mục bảo mật | Nguy cơ tiềm ẩn | Biện pháp xử lý thực tế trong hệ thống | Kết quả kiểm chứng |
| :--- | :--- | :--- | :---: |
| **Xác thực & quản lý phiên (Bearer Token)** | Truy cập API không có token hoặc dùng token giả | Middleware `requireSession` kiểm tra opaque session token (`crypto.randomBytes(24).toString('hex')`) lưu trong `KTXStore.sessions` cho toàn bộ `/api/*` và `/api/v1/*` (trừ `/health`, `/auth/login`, `/auth/forgot-password`). Trả `HTTP 401` khi thiếu/sai token. | Đạt (`E2E-01`) |
| **Phân quyền theo vai trò (RBAC)** | Sinh viên xem dữ liệu phòng khác, tự duyệt hóa đơn đã thanh toán, reset DB hoặc đọc Audit Trail | `KTXStore.getDbForUser()` lọc dữ liệu theo `username`/`room` của sinh viên và xóa trắng mật khẩu quản lý. `PUT /api/sync` chặn `HTTP 403` khi sinh viên đổi hóa đơn sang `Đã thanh toán`; `requireManager` chặn `HTTP 403` cho `/api/reset`, `/api/audit-logs*`, `/api/v1/students`, `/api/v1/system/*`. | Đạt (`UT-07`, `E2E-02`) |
| **Kiểm tra đầu vào & Rollback** | Dữ liệu nạp Excel sai định dạng, email/SĐT lỗi, ảnh sai MIME hoặc quá dung lượng | `validateStudentRow()` kiểm tra bắt buộc, email, SĐT; `POST /api/v1/students/import` và `syncUpdate()` rollback toàn bộ trạng thái khi có lỗi (`HTTP 400`/`409`) và ghi `SYNC_ROLLBACK`. `isValidImageDataUrl()` chỉ cho phép `jpg`/`png`/`webp` (`HTTP 415`) và giới hạn 2 MB (`HTTP 413`). | Đạt (`UT-05`, `E2E-03`, `E2E-05`) |
| **Bảo mật phục vụ tệp tĩnh** | Lộ mã nguồn backend (`server.js`) hoặc tệp dữ liệu (`data/db.json`) qua HTTP static | `serveFrontendStatic()` chỉ phục vụ trong thư mục `src/frontend/` và kiểm tra prefix path để chống path traversal (`../`). Truy cập `/backend/server.js` trả về `HTTP 404`. | Đạt (`E2E-00`) |
| **Quản lý Secret & Zero PII/PHI** | Lộ mật khẩu quản trị hoặc dữ liệu thật trên GitHub công khai | `seedData.js` không ghi cứng mật khẩu (đọc từ `.env` hoặc sinh ngẫu nhiên). `.gitignore` chặn `.env`, `data/db.json`, `data/audit.jsonl`. `sanitizeStudent()` loại bỏ `password`/`password_hash` trước khi trả về API `/api/v1`. | Đạt (`UT-01`, `UT-04`) |
| **Giám sát truy vết (Audit Trail)** | Không truy vết được đăng nhập sai hoặc hành vi vượt quyền | `AuditLogger` (`src/backend/audit.js`) ghi cấu trúc JSONL + bộ nhớ cho các sự kiện `SEED_DATA`, `LOGIN`, `LOGIN_FAILED`, `RBAC_DENIED`, `SYNC_MANAGER`, `SYNC_STUDENT`, `SYNC_ROLLBACK`, `IMPORT_STUDENTS`, `RESET_DATA`, `RESTORE_DATA` và hỗ trợ xuất CSV UTF-8 BOM. | Đạt (`UT-06`, `E2E-06`) |

**Hạn chế bảo mật cần nâng cấp nếu triển khai thật:**
- `KTXStore` hiện lưu mật khẩu so khớp trực tiếp để tương thích luồng quên mật khẩu FormSubmit trên SPA demo; khi chuyển sang môi trường production cần đổi sang băm chậm có muối (`crypto.scrypt` / `bcrypt` / `argon2`) và thay luồng gửi lại mật khẩu cũ bằng reset token có thời hạn.
- `sessions` đang lưu trong bộ nhớ (`Map`); cần lưu Redis/DB nếu chạy nhiều tiến trình server.

---

## 2. Kết quả Kiểm thử Tự động & Độ phủ Thực tế

Chạy trực tiếp lệnh `npm run test:coverage` trong thư mục `src/` (Node.js v26.13.1, zero external dependencies):

| Chỉ số | Kết quả đo thực tế |
| :--- | :---: |
| Tổng số test case (`unit.test.js` + `e2e.test.js`) | **14 / 14 Đạt** (`0 fail`, `0 skipped`) |
| Tổng thời gian chạy toàn bộ bộ test | **404.08 ms** |
| Độ phủ dòng (`line %`) — toàn bộ `backend/` | **72.71%** |
| Độ phủ hàm (`funcs %`) — toàn bộ `backend/` | **82.42%** |
| `backend/audit.js` | 97.56% line / 100.00% funcs |
| `backend/seedData.js` | 98.80% line / 100.00% funcs |
| `backend/server.js` | 71.29% line / 72.22% funcs |
| `backend/store.js` | 60.87% line / 96.30% funcs |

---

## 3. Đánh giá Sử dụng AI

### 3.1 Phạm vi sử dụng AI
Sản phẩm *Hệ thống Quản lý KTX B5 HUST* **không** nhúng mô hình AI/ML vào luồng vận hành. Nhóm sử dụng công cụ AI (Claude, Gemini) như công cụ hỗ trợ trong quá trình phát triển ở các khâu:
1. Định dạng và chuẩn hóa tài liệu đặc tả (`SRS.md`, `C4_MODEL.md`, `ARCHITECTURE.md`, `TRACEABILITY.md`, báo cáo Word).
2. Sinh dữ liệu mẫu synthetic tuân thủ Zero PII/PHI (`SV_DEMO_001`–`SV_DEMO_100`).
3. Hỗ trợ rà soát, viết lại `src/backend/server.js` theo kiến trúc zero-dependency Node.js tích hợp chung `KTXStore` + REST API `/api/v1/*` và hoàn thiện bộ kiểm thử tự động `node:test`.

### 3.2 Rủi ro phát hiện & Cách nhóm kiểm soát
- **Lệch giữa tài liệu và mã nguồn:** Tài liệu cũ mô tả không đồng nhất (Python/SQLite ở README, `express`/`cors` ở bản nháp `server.js`, `JWT` ở `AI_REPORT.md`). Nhóm đã đồng bộ lại toàn bộ về đúng mã nguồn thực tế chạy bằng Node.js thuần và kiểm chứng trực tiếp bằng `npm run test:coverage`.
- **Rủi ro bảo mật ở bản nháp ban đầu:** Bản nháp `server.js` dùng `express.static(__dirname)` (nguy cơ lộ mã nguồn backend/data.json) và chứa mật khẩu cứng. Đã khắc phục bằng `serveFrontendStatic()` chỉ mở `src/frontend/` và chuyển sang biến môi trường / mật khẩu ngẫu nhiên.
- **Trách nhiệm kiểm chứng:** Số liệu khảo sát người dùng (19 phản hồi) và kết quả kiểm thử tự động (14/14 pass, 72.71% line coverage) đều lấy từ dữ liệu và lần chạy thực tế.
