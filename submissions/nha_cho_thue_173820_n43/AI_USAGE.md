# KHAI BÁO SỬ DỤNG CÔNG CỤ AI (`AI_USAGE.md`)

**Đề tài:** Xây dựng phần mềm Quản lý Nhà cho thuê (Nhà 57 Giảng Võ)  
**Nhóm thực hiện:** Nhóm 43 

---

## 1. Công cụ, nhà cung cấp và mô hình đã sử dụng

| STT | Công cụ | Nhà cung cấp | Mô hình / Phiên bản | Thời điểm sử dụng | Thành viên sử dụng |
| :-: | --- | --- | --- | --- | --- |
| 1 | Antigravity IDE (Agentic AI Assistant) | Google DeepMind | Claude Opus 5.5 / Gemini 4 Neon | 11/2026 – 12/2026 | 173820_n43_tv1, 173820_n43_tv2 |

---

## 2. Nhiệm vụ được AI hỗ trợ

- **Sinh mã nguồn khung (Frontend & Backend):** Khởi tạo cấu trúc dự án React + Vite + Tailwind CSS và Node.js + Express + PostgreSQL/PGlite theo đặc tả SRS, C4 và ERD của nhóm.
- **Phát triển tính năng nghiệp vụ:** Hỗ trợ xây dựng các màn hình quản lý phòng, người thuê, hợp đồng bản Word chỉnh sửa trực tiếp (`ContractWordModal.jsx`), ghi chỉ số điện nước, xuất hóa đơn, thanh toán, báo cáo sự cố và thống kê.
- **Kiểm thử & Đặc tả API:** Hỗ trợ viết bộ test tự động toàn vẹn dữ liệu & API (`backend/tests/integrity_and_api.test.mjs`) và tài liệu đặc tả OpenAPI 3.0 (`src/docs/openapi.yaml`).
- **Hỗ trợ triển khai & tài liệu:** Cấu hình GitHub Actions (GitHub Pages), `render.yaml` (Render + PostgreSQL) và rà soát cấu trúc `README.md`.

---

## 3. Mô tả các prompt quan trọng

1. *Khởi tạo hệ thống từ báo cáo đặc tả:* "Xây dựng website quản lý nhà cho thuê dựa trên báo cáo môn học (ReactJS, Vite, Tailwind CSS, Node.js, Express, PostgreSQL) đáp ứng FR01–FR32 và ERD của nhóm."
2. *Tính năng hợp đồng bản Word:* "Thêm chức năng ấn xem hợp đồng sẽ hiện ra hợp đồng bản Word; ấn cập nhật, gia hạn, kết thúc hợp đồng sẽ sửa trực tiếp lên hợp đồng bản Word."
3. *Chỉnh sửa giao diện:* "Sửa lỗi chữ đè lên biểu tượng kính lúp ở ô tìm kiếm và bỏ dòng ghi chú phân quyền ở trang đăng nhập."
4. *Triển khai hệ thống:* "Cấu hình triển khai dự án lên GitHub Pages và Render (Frontend, Backend, PostgreSQL)."
5. *Kiểm chứng toàn vẹn dữ liệu & đặc tả API:* "Tạo đặc tả OpenAPI và viết test tự động kiểm tra toàn vẹn dữ liệu, chống race condition, phân quyền 401/403 và kiểm thử các endpoint chính."

---

## 4. Đầu ra đã sử dụng, sửa đổi hoặc loại bỏ

| Hạng mục | Quyết định | Chi tiết chỉnh sửa / loại bỏ |
| --- | --- | --- |
| Mã nguồn Backend & Frontend | Sử dụng có chỉnh sửa | Chỉnh sửa lại padding ô tìm kiếm (`!pl-10`), bỏ dòng thông báo dư ở trang đăng nhập, bổ sung cập nhật `payment_day` và địa chỉ người thuê trong `localServer.js` và `contracts.js`. |
| Cấu hình bảo mật (`auth.js`, `.env.example`) | Sửa đổi | Loại bỏ chuỗi `JWT_SECRET` viết cứng làm fallback, thay bằng `crypto.randomBytes(32)` lúc chạy và dùng placeholder trong `.env.example`. |
| Cấu hình triển khai (`render.yaml`, `db/index.js`) | Sửa đổi | Loại bỏ `NODE_ENV=production` trong bước build để không bỏ qua `devDependencies` (`vite`, `tailwindcss`); chỉnh điều kiện SSL cho Internal PostgreSQL của Render. |
| Đặc tả `openapi.yaml` & `integrity_and_api.test.mjs` | Sử dụng có kiểm chứng | Rà soát từng endpoint, mã lỗi HTTP và điều chỉnh thời gian chờ khởi động PGlite khi chạy test tự động. |

---

## 5. Cách nhóm kiểm chứng đầu ra

1. **Chạy thử nghiệm trực tiếp (Manual Testing):** Khởi chạy local cả Backend (`localhost:5000`) và Frontend (`localhost:5173`), kiểm thử lần lượt các luồng của Chủ nhà (`admin`) và Người thuê (`tenant01`).
2. **Kiểm thử tự động (Automated Testing):** Chạy `npm --prefix backend test` (`integrity_and_api.test.mjs`) xác nhận **9/9 test pass** (phân quyền 401/403, cách ly dữ liệu tenant, chống xóa phòng có hợp đồng, chống race condition lập hợp đồng & thanh toán đồng thời, idempotency xuất hóa đơn, hủy token khi logout).
3. **Kiểm chứng Query Plan & Bảo mật CSDL:** Chạy `EXPLAIN (ANALYZE, BUFFERS)` xác nhận index `idx_invoices_period` hoạt động (`Execution Time: 4.12 ms`) và kiểm tra `password_hash` trong bảng `users` dùng bcrypt `$2b$10$`.
4. **Kiểm tra CI bài nộp:** Chạy `python scripts/validate_submission.py submissions/nha_cho_thue_173820_n43` đạt `[PASSED]`.
5. **Code review nội bộ:** Các thành viên đọc lại mã nguồn, đối chiếu với SRS/ERD/RTM trong báo cáo và xác nhận hiểu toàn bộ logic trước khi commit.

---

## 6. Hạn chế hoặc lỗi của AI đã phát hiện và khắc phục

- **Lỗi giao diện CSS:** Class `.input` (`px-3`) ghi đè `pl-9` trong `SearchInput`, làm chữ đè lên biểu tượng kính lúp → đã phát hiện khi chạy thử và sửa thành `!pl-10`.
- **Lỗi cấu hình Render lần đầu:** AI đặt `NODE_ENV=production` trong `render.yaml` và bật SSL mặc định cho mọi remote DB, khiến Render build thiếu `vite` và lỗi kết nối Internal PostgreSQL → đã phát hiện khi deploy thật và sửa lại.
- **Chuỗi secret mẫu viết cứng:** AI đặt chuỗi fallback `JWT_SECRET` cố định trong `auth.js` → nhóm yêu cầu rà soát và thay bằng sinh khóa ngẫu nhiên lúc chạy để đảm bảo nguyên tắc không commit secret.
- **Thiếu cập nhật đồng bộ `localServer.js`:** Bản `PUT /contracts/:id` ở chế độ standalone ban đầu thiếu trường `payment_day` → đã phát hiện và đồng bộ khớp với backend.

---

## 7. Phân công chịu trách nhiệm cuối cùng

- **173820_n43_tv2 (Backend & Database):** Chịu trách nhiệm cuối cùng về `backend/`, `schema.sql`, `openapi.yaml`, kiểm thử toàn vẹn & bảo mật (`integrity_and_api.test.mjs`).
- **173820_n43_tv1 (Frontend & BA):** Chịu trách nhiệm cuối cùng về `frontend/`, giao diện hợp đồng bản Word (`ContractWordModal.jsx`), kiểm thử người dùng, `README.md` và báo cáo.
