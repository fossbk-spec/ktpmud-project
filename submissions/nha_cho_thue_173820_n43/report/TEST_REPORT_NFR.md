# BÁO CÁO KIỂM THỬ HIỆU NĂNG & PHI CHỨC NĂNG — NFR (`TEST_REPORT_NFR.md`)

**Dự án:** Phần mềm Quản lý Nhà cho thuê (Nhà 57 Giảng Võ)  
**Nhóm thực hiện:** Nhóm 43 (`173820_n43`)  
**Nguồn log kiểm chứng:** `src/docs/benchmark_nfr_log.json`  
**Script đo benchmark:** `src/backend/tests/benchmark_nfr.mjs`  
**Lệnh tái lập:** `node src/backend/tests/benchmark_nfr.mjs`  
**Thời điểm đo:** `2026-12-17T11:13:40.254Z` (`18:13:40 +07:00`)

---

## 1. Môi trường & Điều kiện đo

| Thông số | Giá trị thực tế |
| --- | --- |
| CPU | 12th Gen Intel(R) Core(TM) i5-12450HX (**12 luồng**) |
| RAM hệ thống | **19,8 GB** |
| Hệ điều hành / Runtime | Windows x64 (`win32 x64`) · Node.js `v26.13.0` |
| Cơ sở dữ liệu | `pglite` (PostgreSQL nhúng) |
| Tập dữ liệu mẫu | 14 phòng, 11 người thuê, 11 hợp đồng, 30 hóa đơn |

---

## 2. Kết quả chi tiết theo từng pha tải (từ `benchmark_nfr_log.json`)

### 2.1. Tổng hợp thông lượng, tỷ lệ lỗi và tài nguyên máy chủ

| Pha kiểm thử | Số người dùng đồng thời (VU) | Thời lượng (s) | Tổng request | Số lỗi | Thông lượng (req/s) | Tỷ lệ lỗi (%) | CPU máy TB / Đỉnh (%) | CPU 1 core TB / Đỉnh (%) | RAM RSS TB / Đỉnh (MB) | Heap đỉnh (MB) |
| --- | :---: | :---: | ---: | ---: | ---: | ---: | :---: | :---: | :---: | ---: |
| **Pha 1 (NFR07)** | 50 | 10 | 2.675 | 0 | 267,5 | 0,00% | 9,1% / 11,3% | 109,0% / 135,0% | 322,4 / 346,3 | 58,7 |
| **Pha 2 (NFR01/02/03)** | 100 | 12 | 2.529 | 0 | 210,8 | 0,00% | 8,5% / 11,0% | 102,2% / 132,0% | 349,9 / 352,0 | 58,9 |

### 2.2. Độ trễ phản hồi theo từng Endpoint — Pha 1 (50 VU, 10 giây)

| Endpoint | Số request | Lỗi | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Max (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `GET /api/rooms` | 669 | 0 | 188,0 | 179,8 | **224,7** | 246,5 | 261,9 |
| `GET /api/tenants` | 670 | 0 | 188,4 | 180,2 | **225,0** | 249,6 | 265,9 |
| `GET /api/contracts` | 668 | 0 | 188,2 | 179,9 | **224,1** | 247,4 | 256,2 |
| `GET /api/invoices` | 668 | 0 | 189,0 | 180,6 | **225,4** | 248,0 | 258,6 |

### 2.3. Độ trễ phản hồi theo từng Endpoint — Pha 2 (100 VU, 12 giây)

| Endpoint | Số request | Lỗi | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Max (ms) | Ngưỡng SRS | Đánh giá |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: | :---: |
| `GET /api/rooms` | 506 | 0 | 480,8 | 485,1 | **540,0** | 556,3 | 573,6 | p95 ≤ 800 ms | **Đạt** |
| `GET /api/tenants` | 506 | 0 | 481,2 | 484,8 | **540,0** | 556,2 | 573,9 | p95 ≤ 800 ms | **Đạt** |
| `GET /api/contracts` | 506 | 0 | 481,0 | 484,6 | **539,0** | 555,5 | 573,4 | p95 ≤ 800 ms | **Đạt** |
| `GET /api/invoices` | 506 | 0 | 482,0 | 485,2 | **541,1** | 558,8 | 574,9 | p95 ≤ 800 ms | **Đạt** |
| `GET /api/stats/dashboard` | 505 | 0 | 489,3 | 493,0 | **548,1** | 570,1 | 582,2 | ≤ 2.000 ms | **Đạt** |

### 2.4. Kiểm chứng bảo mật phân quyền (`securityNfr10` trong log)

| API quản trị gọi bằng token `tenant01` | Mã HTTP kỳ vọng | Mã HTTP thực tế | Trạng thái |
| --- | :---: | :---: | :---: |
| `GET /api/stats/dashboard` | `403` | `403` | **PASS** |
| `GET /api/users` | `403` | `403` | **PASS** |
| `GET /api/tenants` | `403` | `403` | **PASS** |

---

## 3. Bảng đối chiếu tổng thể với mục tiêu NFR trong SRS

| Mã NFR | Yêu cầu phi chức năng (SRS) | Phương pháp kiểm chứng | Kết quả thực tế | Kết luận |
| :---: | --- | --- | --- | :---: |
| **NFR01** | API tra cứu phòng, người thuê, hợp đồng phản hồi `≤ 800 ms` (≥ 95% request) | Benchmark 100 VU (`benchmark_nfr.mjs`) + `EXPLAIN ANALYZE` | p95 đạt **539,0 – 541,1 ms**; Query Plan dùng `idx_invoices_period` thực thi **4,12 ms** | **Đạt** *(quy mô mẫu)* |
| **NFR02** | Trang dashboard hiển thị đầy đủ dữ liệu trong `≤ 2 giây` | Benchmark 100 VU trên `GET /api/stats/dashboard` | Avg **489,3 ms**, p95 **548,1 ms**, Max **582,2 ms** | **Đạt** |
| **NFR03** | `CPU server ≤ 70%` và `RAM ≤ 2 GB` dưới tải 100 VU | Lấy mẫu `process.cpuUsage()` & `process.memoryUsage()` mỗi 250 ms | CPU toàn máy TB **8,5%** (đỉnh **11,0%**); RAM RSS đỉnh **352,0 MB** (~0,34 GB) | **Đạt** |
| **NFR07** | Tỷ lệ request thất bại do lỗi hệ thống `< 1%` với 50 VU liên tục | Benchmark 50 VU liên tục 10s (`2.675` requests) | **0 / 2.675 lỗi (`0,00%`)**, p95 **224–225 ms** | **Đạt một phần** *(chưa chạy soak 1 giờ)* |
| **NFR08** | Mất kết nối DB trả thông báo lỗi phù hợp, không mất dữ liệu đã xong | Kiểm tra `middleware/error.js` & transaction `db/index.js` | Mã lỗi mất kết nối DB ánh xạ sang HTTP `503`; transaction tự `ROLLBACK` khi lỗi | **Đạt** |
| **NFR09** | Mật khẩu băm bằng bcrypt/Argon2, không lưu plaintext | Truy vấn trực tiếp `users.password_hash` | Băm `bcryptjs` (10 rounds), tiền tố `$2b$10$`, độ dài **60 ký tự** | **Đạt** |
| **NFR10** | Request vi phạm phân quyền nhận HTTP `403` | `benchmark_nfr.mjs` & `integrity_and_api.test.mjs` | Toàn bộ API quản trị gọi bởi `tenant` trả `[403, 403, 403]` | **Đạt** |
| **NFR11** | Mã nguồn tổ chức theo module riêng frontend, backend, database | Kiểm tra cấu trúc source code | Phân tách rõ `frontend/src/*`, `backend/src/{routes,middleware,services,db,utils}` | **Đạt** |

---

## 4. Nhận xét & Giới hạn phép đo
1. Ở quy mô vận hành thực tế của **Nhà 57 Giảng Võ** (14–50 phòng), hệ thống đạt thông lượng **210,8 – 267,5 req/s** với **0% lỗi**, RAM sử dụng rất thấp (**~352 MB**) và toàn bộ độ trễ p95 nằm xa dưới ngưỡng yêu cầu.
2. **Giới hạn cần ghi nhận trung thực:** Bài đo chạy trong **10–12 giây** trên tập dữ liệu mẫu (14 phòng, 30 hóa đơn), chưa chạy kiểm thử tải bền kéo dài 10 phút / 1 giờ với 10.000 phòng như điều kiện tối đa ghi trong SRS. Khi chạy chế độ PGlite nhúng (chung tiến trình Node.js), 1 core CPU có thể bão hòa (~102–135%) dưới tải 100 VU; khi triển khai quy mô lớn cần dùng PostgreSQL Server độc lập (như cấu hình `DATABASE_URL` trên Render) kèm phân trang `limit/offset`.
