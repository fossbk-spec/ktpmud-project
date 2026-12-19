# Mã nguồn Hệ thống MEMS (`quan_ly_thiet_bi_y_te_173820_n49`)

Thư mục này dành cho mã nguồn triển khai của hệ thống **MEMS — Quản lý Thiết bị Y tế (CS-9)** theo kiến trúc **Modular Monolith + Layered Architecture**:

```text
src/
├── backend/    # Java Spring Boot (Controller -> Service -> Repository, Spring Security + JWT, PostgreSQL)
├── frontend/   # ReactJS + TypeScript (Ant Design / MUI, Cypress E2E)
└── db/         # Script khởi tạo schema 3NF (6 bảng) & dữ liệu synthetic mẫu
```

## Quy ước tuân thủ khi bổ sung mã nguồn
- **Không commit** file `.env`, khóa API, mật khẩu thật, hoặc dữ liệu bệnh nhân thật (Zero PII/PHI).
- **Không commit** thư mục build/dependencies (`node_modules/`, `target/`, `dist/`) hoặc tệp > 10MB.
- Mọi dữ liệu kiểm thử và seed database đều phải là dữ liệu tổng hợp (synthetic).
- Chạy kiểm tra trước khi push:
  ```bash
  python scripts/validate_submission.py submissions/quan_ly_thiet_bi_y_te_173820_n49
  ```
