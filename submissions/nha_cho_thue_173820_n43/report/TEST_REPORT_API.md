# BÁO CÁO KIỂM THỬ API & TOÀN VẸN DỮ LIỆU (`TEST_REPORT_API.md`)

**Dự án:** Phần mềm Quản lý Nhà cho thuê (Nhà 57 Giảng Võ)  
**Nhóm thực hiện:** Nhóm 43 (`173820_n43`)  
**Nguồn log kiểm chứng:** `src/docs/api_test_log.txt`  
**Tệp mã kiểm thử:** `src/backend/tests/integrity_and_api.test.mjs`  
**Lệnh thực thi:** `npm --prefix backend test` (`node --test tests/integrity_and_api.test.mjs`)  
**Thời điểm chạy:** `2026-12-18 02:13:53 +07:00`

---

## 1. Tổng quan kết quả thực thi

| Chỉ số | Giá trị |
| --- | --- |
| Tổng số bộ kiểm thử (Test Suites) | **2** |
| Tổng số ca kiểm thử (Test Cases) | **9** |
| Số ca đạt (Pass) | **9** |
| Số ca lỗi (Fail) | **0** |
| Số ca bỏ qua / hủy (Skipped / Cancelled) | **0** |
| Tỷ lệ đạt (Pass Rate) | **100%** |
| Tổng thời gian chạy (kể cả khởi tạo DB PGlite & seed) | **10.797,26 ms (~10,80 s)** |

---

## 2. Chi tiết kết quả từng Test Case (theo `api_test_log.txt`)

### Suite 1: Toàn vẹn dữ liệu, Đồng thời & Phân quyền (NFR09, NFR10)
*(Tổng thời gian suite kể cả bước `before()` khởi tạo máy chủ & dữ liệu mẫu: `9.821,97 ms`)*

| Mã TC | Tên ca kiểm thử | Endpoint / Cơ chế kiểm chứng | Kết quả mong đợi | Kết quả thực tế | Thời gian (ms) | Trạng thái |
| :---: | --- | --- | --- | --- | ---: | :---: |
| **API-01** | Chặn truy cập không có token (`401`) và chặn `tenant` gọi API của `admin` (`403`) | `GET /api/invoices` (no token); `POST /api/contracts`, `POST /api/invoices/generate`, `GET /api/stats/dashboard` (`tenant01`) | Trả về `401` khi thiếu token; trả về `403` cho toàn bộ API chỉ dành cho `admin` | Đúng mã trạng thái `401`, `403`, `403`, `403` | `17,57` | **PASS** |
| **API-02** | `tenant` chỉ xem được hóa đơn của chính mình; xem hóa đơn phòng khác trả `403` | `GET /api/invoices`, `GET /api/invoices/:otherId` (`tenant01` — phòng `P101`) | Danh sách trả `200` chỉ gồm phòng `P101`; truy cập hóa đơn phòng khác trả `403` | 100% bản ghi thuộc `P101`; xem hóa đơn khác trả `403` | `21,33` | **PASS** |
| **API-03** | Ràng buộc toàn vẹn: không cho xóa phòng đang cho thuê hoặc đã có lịch sử hợp đồng | `DELETE /api/rooms/:occupiedId` (`admin`) | Từ chối xóa với HTTP `409 Conflict` | Trả về `409 Conflict` | `9,74` | **PASS** |
| **API-04** | Chống race condition khi lập 2 hợp đồng đồng thời cho cùng 1 phòng trống | 2 request `POST /api/contracts` song song (`Promise.all`) + `FOR UPDATE` & `uq_contracts_active_room` | Chính xác 1 request thành công (`201`) và 1 request bị chặn trùng (`409`) | Tập mã trạng thái sắp xếp: `[201, 409]` | `24,44` | **PASS** |
| **API-05** | Chống race condition & trả vượt công nợ khi xác nhận thanh toán đồng thời | 2 request `POST /api/invoices/:id/payments` thanh toán đủ song song + `FOR UPDATE OF i` | Chính xác `[201, 409]`; sau khi hoàn tất `paid_amount === total` và `status === 'paid'` | Tập mã `[201, 409]`, `paid_amount === total`, `status === 'paid'` | `29,73` | **PASS** |

### Suite 2: Kiểm thử hợp đồng API (Validation, Idempotency, Status Codes)
*(Tổng thời gian suite: `150,28 ms`)*

| Mã TC | Tên ca kiểm thử | Endpoint kiểm chứng | Kết quả mong đợi | Kết quả thực tế | Thời gian (ms) | Trạng thái |
| :---: | --- | --- | --- | --- | ---: | :---: |
| **API-06** | Từ chối dữ liệu sai khi lập hợp đồng (`end_date <= start_date`) | `POST /api/contracts` (`admin`) | Trả về `400 Bad Request` kèm thông báo lỗi về ngày kết thúc | Trả về `400`, thông báo khớp `/Ngày kết thúc/` | `5,24` | **PASS** |
| **API-07** | Tính Idempotent khi xuất hóa đơn lặp lại cùng một kỳ & kiểm tra định dạng kỳ | `POST /api/invoices/generate` (`period: '2026/12'` và kỳ đã tồn tại) | Sai định dạng trả `400`; gọi lặp kỳ đã có trả `201` với `created.length === 0`, `existing >= 1` | Trả `400` cho kỳ sai; trả `201`, không tạo trùng (`created: 0`) | `19,95` | **PASS** |
| **API-08** | Thanh toán từng đợt (`partial`) và chặn số tiền vượt công nợ (`400`) | `POST /api/invoices/:id/payments` (`remaining + 500000`, sau đó `1000000`) | Số tiền vượt nợ trả `400`; trả 1.000.000 đ trả `201`, `status === 'partial'`, `paid_amount === 1000000` | Trả `400` khi vượt nợ; trả `201`, `partial`, `paid_amount = 1000000` | `24,66` | **PASS** |
| **API-09** | Hủy phiên đăng nhập khi đăng xuất (tăng `token_version` vô hiệu hóa JWT cũ) | `POST /api/auth/login` → `POST /api/auth/logout` → `GET /api/auth/me` (dùng lại token cũ) | Đăng xuất `200`; gọi lại `/auth/me` bằng token cũ trả `401 Unauthorized` | Đăng xuất `200`; token cũ bị từ chối với `401` | `99,87` | **PASS** |

---

## 3. Kết luận
- **9/9 ca kiểm thử tự động đều đạt (100%)** với độ trễ thực thi từng ca từ `5,24 ms` đến `99,87 ms`.
- Các cơ chế bảo vệ cốt lõi gồm **phân quyền RBAC + Row-Level Access (`401/403`)**, **ràng buộc toàn vẹn (`409`)**, **chống truy cập đồng thời (`FOR UPDATE` + Partial Unique Index)**, **idempotency khi xuất hóa đơn**, **validation dữ liệu (`400`)** và **thu hồi phiên đăng nhập (`token_version`)** đều đã được xác minh tự động.
