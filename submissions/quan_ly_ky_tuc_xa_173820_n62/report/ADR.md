# ADR — Architecture Decision Records (Nhóm `173820_n62`)

Tài liệu ghi nhận các quyết định kiến trúc và thay đổi lớn so với kế hoạch ban đầu của đồ án *Hệ thống Quản lý Ký túc xá B5 HUST* (`CS-12`).

---

## ADR-001: Chuyển từ SPA tĩnh thuần `localStorage` sang Node.js zero-dependency Backend (`KTXStore` + REST API)

- **Ngày:** `2026-11-30` → `2026-12-20`
- **Trạng thái:** Đã áp dụng (`Accepted`)
- **Bối cảnh:** Bản demo giữa kỳ triển khai tĩnh trên Vercel (`https://quanlyktxb5hust-6fb3.vercel.app/`) lưu hoàn toàn trên `localStorage` của trình duyệt (commit `0f7d2b3`, `b49443c`). Mô hình này không đồng bộ được dữ liệu giữa Cán bộ Quản lý và Sinh viên trên hai máy khác nhau, không kiểm soát được RBAC phía server và không có Audit Trail bền vững.
- **Quyết định:** Bổ sung backend cục bộ dùng **thuần module chuẩn Node.js >= 18** (`node:http`, `node:fs`, `node:crypto`, `node:test`) với zero external dependencies: `src/backend/server.js`, `store.js`, `seedData.js`, `audit.js`. Loại bỏ bản nháp `server.js` phụ thuộc `express`/`cors` (commit `e39afdd`) và hợp nhất `/api/*` (cho `frontend/index.html`) với `/api/v1/*` (theo đặc tả ERD) trên cùng một `KTXStore`.
- **Tác động:**
  - *Tích cực:* Chạy ngay bằng `npm start` và `npm test` không cần `npm install`; có RBAC thực sự ở server; rollback nguyên tử khi import lỗi; ghi `data/audit.jsonl`.
  - *Đánh đổi / Nợ kỹ thuật:* Dữ liệu lưu trên file JSON đơn tiến trình (`data/db.json`), chưa thay thế bằng RDBMS (PostgreSQL/SQLite) có index & lock đa tiến trình.

---

## ADR-002: Thanh toán VietQR bán tự động (đối soát thủ công), không tích hợp webhook ngân hàng thật

- **Ngày:** `2026-11-25` (chốt phạm vi MVP trong `README.md`)
- **Trạng thái:** Đã áp dụng (`Accepted`)
- **Bối cảnh:** Yêu cầu nghiệp vụ FR-03/FR-04 cần giảm sai sót khi sinh viên chuyển khoản tiền phòng/điện nước. Tuy nhiên tích hợp API đối soát ngân hàng thật đòi hỏi hợp đồng pháp nhân, tài khoản thật và có rủi ro lộ credential/PII trên repository công khai.
- **Quyết định:** Sinh mã VietQR động chuẩn Napas 247 (qua `img.vietqr.io`) với **tài khoản demo giả lập** (`0000000000000`), kèm luồng trạng thái 3 bước: `Chưa thanh toán` (`UNPAID`) → sinh viên xác nhận `Chờ xác nhận` (`PENDING_VERIFY`) → Cán bộ Quản lý đối soát thủ công và duyệt `Đã thanh toán` (`PAID`). Backend chặn tuyệt đối sinh viên tự duyệt hóa đơn (`HTTP 403`).
- **Tác động:**
  - *Tích cực:* Không lộ PII/số tài khoản thật; kiểm chứng an toàn 100% ở phạm vi môn học.
  - *Hạn chế:* Cán bộ Quản lý vẫn phải kiểm tra sao kê thủ công trước khi bấm duyệt.

---

## ADR-003: Ẩn danh hóa dữ liệu, loại bỏ mật khẩu cứng & khóa phạm vi static file

- **Ngày:** `2026-12-19` → `2026-12-20` (commit `3d2c58a`, `cc8f10a`, và bản cập nhật cuối)
- **Trạng thái:** Đã áp dụng (`Accepted`)
- **Bối cảnh:** Quy định repo công khai yêu cầu Zero PII/PHI, không commit `.env`/secret/mật khẩu cứng và không ghi MSSV/họ tên thật trong mã nguồn/README. Đồng thời bản nháp `server.js` ban đầu dùng `express.static(__dirname)` có nguy cơ làm lộ mã nguồn backend và tệp `data.json`.
- **Quyết định:**
  1. `seedData.js` sinh 100 SV giả lập (`SV_DEMO_001`–`100`), đọc mật khẩu từ `.env` (`MANAGER_PASSWORD`, `DEMO_STUDENT_PASSWORD`) hoặc tự sinh ngẫu nhiên bằng `crypto.randomBytes`.
  2. `serveFrontendStatic()` chỉ phục vụ trong `src/frontend/` kèm kiểm tra prefix chống path traversal (test `E2E-00` xác nhận `/backend/server.js` trả `404`).
  3. Ẩn danh thành viên trong `submission.json`, `README.md`, `report/*.md` thành `173820_tv1` và `173820_tv2`.
- **Nợ kỹ thuật đã ghi nhận:** `KTXStore` lưu `password_hash` bằng scrypt với salt riêng và loại mật khẩu/hash/salt khỏi phản hồi client. Gửi email khôi phục tự động chưa cấu hình; người dùng được hướng dẫn liên hệ Ban Quản lý.
