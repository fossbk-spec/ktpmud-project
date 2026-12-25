# Mã nguồn Triển khai Hệ thống MEMS (`quan_ly_thiet_bi_y_te_173820_n49/src`)

Thư mục này chứa **mã nguồn chạy thực tế** của ứng dụng web **MEMS Pro — Quản lý Thiết bị Y tế Bệnh viện (CS-9)** (Node.js + Express + MySQL + SPA Tailwind/Chart.js + SSE Realtime), bám sát yêu cầu nghiệp vụ trong [`../report/SRS_v1.0.md`](../report/SRS_v1.0.md) và [`../report/TEST_REPORT.md`](../report/TEST_REPORT.md).

## Cấu trúc mã nguồn kiểm chứng được

| Đường dẫn tệp | Vai trò & Bằng chứng nghiệp vụ |
| :--- | :--- |
| [`db/V1__init_schema.sql`](db/V1__init_schema.sql) & [`db/seed_data.sql`](db/seed_data.sql) | Flyway SQL migration chuẩn hóa 10 bảng (PostgreSQL, chốt `equipments.department_id NULL`, tách `incidents`/`equipment_transfers`/`audit_logs`/`consumables`) & dữ liệu mẫu synthetic tiếng Anh. |
| [`tests/mems.test.js`](tests/mems.test.js) | Bộ kiểm thử tự động (`npm test` — 9/9 PASS kiểm chứng schema, `TC_NULL_01`, `TC-AUTH-01.3`, `TC-EQ-01.3`, `TC-EQ-02.3`, `TC-MNT-01.1`, `TC-SEC-01.1`, `TC-ENUM-01`, `TC-PII-01`). |
| [`docker-compose.yml`](docker-compose.yml) | Cấu hình chạy nhanh toàn bộ MySQL 8 + MEMS Pro bằng `docker compose up --build`. |
| [`database.sql`](database.sql) | Lược đồ MySQL 18 bảng InnoDB chuẩn UTF-8 (`users` có `password_hash` & `is_active`, `equipment`, `work_orders`, `consumables`, `activity_logs`, `equipment_transfers`, `equipment_loans`, `equipment_disposals`, `pm_plans`, `warranties`, `compliance_records`, `stock_transactions`, `procurement_requests`, `inventory_audits`, `partners`, `cold_rooms`, `cold_room_items`, `cold_room_logs`). |
| [`server.js`](server.js) | Máy chủ Express REST API: xác thực JWT + `bcryptjs` (cost 12), Rate Limiting chống brute-force (`express-rate-limit`), phân quyền RBAC 4 vai trò (`DIRECTOR`, `MANAGER`, `ENGINEER`, `DOCTOR`, ẩn chi phí ở tầng API), CRUD thiết bị/phiếu bảo trì/vật tư trong transaction ACID, báo hỏng khẩn (`/api/equipment/:id/report-broken`) và đồng bộ thời gian thực qua SSE (`/api/events`). |
| [`routes_extended.js`](routes_extended.js) | Các phân hệ nghiệp vụ mở rộng: Điều chuyển (`/api/transfers`), Mượn/Trả (`/api/loans`), Thanh lý (`/api/disposals`), Bảo dưỡng định kỳ 01A/01B/02 (`/api/pm-plans`), Bảo hành (`/api/warranties`), Kiểm định/Kiểm xạ/Giấy phép (`/api/compliance`), Phiếu kho (`/api/stock-transactions`), Mua sắm (`/api/procurements`), Kiểm kê (`/api/audits`), Import CSV có Dry-Run (`/api/import/equipment`), Đối tác (`/api/partners`) và Kho lạnh GSP (`/api/cold-rooms`). |
| [`public/index.html`](public/index.html) | Giao diện web SPA chính: Đăng nhập, Tổng quan KPI & biểu đồ Chart.js, Danh mục Thiết bị (tìm kiếm/lọc/phân trang/QR Passport), Bảng bảo trì Kanban, Kho vật tư, Phân bổ Khoa/Phòng, Quản trị tài khoản & xuất/nhập JSON/CSV. |
| [`public/extended.js`](public/extended.js) | Giao diện và luồng xử lý phía trình duyệt cho toàn bộ phân hệ mở rộng, Trung tâm Phê duyệt của Giám đốc và giám sát Kho lạnh chuẩn GSP. |
| [`package.json`](package.json) | Khai báo các thư viện phụ thuộc (`express`, `mysql2`, `bcryptjs`, `jsonwebtoken`, `express-rate-limit`, `dotenv`) và lệnh khởi chạy. |
| [`.env.example`](.env.example) | Mẫu biến môi trường cục bộ (không chứa mật khẩu/secret thật). |
| [`render.yaml`](render.yaml) | Cấu hình triển khai Blueprint lên Render.com kết hợp Cloud MySQL. |

## Hướng dẫn chạy thử cục bộ (Synthetic Data — Zero PII/PHI)

```bash
cd submissions/quan_ly_thiet_bi_y_te_173820_n49/src
npm install
cp .env.example .env   # Cập nhật DB_PASSWORD và JWT_SECRET (>= 32 ký tự)
mysql -u root -p < database.sql
npm start              # Mở http://localhost:3000 và kiểm tra http://localhost:3000/api/health
```

> **Tuân thủ quy định nộp bài:** Không commit `.env`, `node_modules/`, khóa API, mật khẩu thật hay dữ liệu bệnh nhân thật. Mọi dữ liệu tài khoản và thiết bị đều là dữ liệu tổng hợp (synthetic).
