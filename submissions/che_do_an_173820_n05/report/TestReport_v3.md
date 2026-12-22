# Test Report v3: Kiểm thử lại sau khi sửa lỗi (che_do_an_173820_n05)

| Mục | Nội dung |
|---|---|
| Phiên bản | v3 (Tuần 14), bổ sung cho [Test Report v2](TestReport_v2.md) |
| Ngày chạy | 07/12/2026 |
| Người lập | 173820_n05_tv1 (BA/Tester) |
| Mã nguồn | repo nhóm, commit `1341aae` (07/12/2026) |
| Môi trường | PostgreSQL 16 dựng mới từ `database/schema.sql` + `database/seed.sql`, Node.js 20, Jest 29, Supertest 7 |
| Lệnh chạy | `npm test` trong `api-gateway`; GitHub Actions chạy tự động mỗi lần push |
| Kết quả | **78 test**: 78/78 PASS khi máy đặt múi giờ UTC (như CI); **77/78** khi máy đặt múi giờ Việt Nam (UTC+7), xem BUG-10 |

## 1. Thay đổi so với v2

- Số test tích hợp tăng từ 20 lên **78**: thêm kiểm tra dữ liệu sai (400), không tìm thấy (404), quyền truy cập, hồ sơ sức khỏe, cảnh báo, báo cáo JSON/PDF.
- Đã sửa BUG-03 đến BUG-08. Các test ghi nhận lỗi đã chuyển từ `test.failing` sang `test` thường.
- Đã sửa BUG-09: `schema.sql` có thêm extension `unaccent`, nên CSDL dựng mới không còn lỗi 500 khi tìm món. CI chuyển sang ✅.
- Bảo mật cấu hình: CORS chỉ cho phép địa chỉ Web App (`CORS_ORIGIN`); mật khẩu PostgreSQL chuyển khỏi `docker-compose.yml` sang `.env`; giới hạn chung 1000 request/15 phút, đăng nhập 10 lần/15 phút.
- **Phát hiện BUG-10** khi chạy test trên máy đặt giờ Việt Nam (mục 4).

## 2. Kết quả theo nhóm chức năng

| Nhóm | Yêu cầu | Số test | Nội dung chính | Kết quả |
|---|---|---:|---|:---:|
| Xác thực | FR-01a, FR-01b | 6 | Đăng ký, trùng email, bcrypt, đăng nhập sai/đúng, token giả | 6/6 ✅ |
| Tìm món | FR-07 | 8 | Tìm có dấu/không dấu, kiểu số, thiếu tham số, giới hạn kết quả, 404 | 8/8 ✅ |
| Ghi bữa ăn | FR-08, FR-09 | 27 | Tính calo (450 rồi 675 kcal), khối lượng 0/6000 g, ngày không lệch, người khác không xem/sửa được, dữ liệu sai, xóa món cập nhật tổng, lỗi CSDL → 500 | 27/27 ✅ |
| Mục tiêu, cảnh báo, báo cáo | FR-10, FR-11, FR-12 | 24 | Lưu/cập nhật mục tiêu, dữ liệu âm/sai, cảnh báo vượt ngưỡng, đánh dấu đã đọc, báo cáo tuần, PDF, báo cáo JSON | 24/24 ✅ (UTC); TC-12-6 ❌ ở UTC+7 |
| Hồ sơ sức khỏe | Profiles | 9 | Tạo, đọc, cập nhật, trùng, thiếu/sai dữ liệu, không có token | 9/9 ✅ |
| **Tổng** | | **78** | | **78/78** (UTC) |

Bộ đọc số liệu OCR (frontend) có thêm **22 unit test Vitest**, tất cả PASS (xem `ocr_eval/` và báo cáo bảo mật & đánh giá AI, mục 4).

## 3. Độ phủ mã nguồn (không tính `src/db`)

| File | Câu lệnh | Nhánh |
|---|---:|---:|
| `index.js` | 84.6% | 53.3% |
| `middleware/auth.middleware.js` | 88.2% | 80.0% |
| `routes/alerts.js` | 85.7% | 100% |
| `routes/auth.js` | 74.5% | 69.2% |
| `routes/foods.js` | 80.0% | 90.9% |
| `routes/goals.js` | 90.0% | 85.7% |
| `routes/meals.js` | 88.8% | 82.0% |
| `routes/profiles.js` | 84.4% | 93.3% |
| `routes/reports.js` | 87.6% | 73.7% |
| `utils/audit.js` | 80.0% | 0% |
| **Tổng** | **86.0%** | **80.1%** |

So với v2 (63,2% câu lệnh, 52,6% nhánh), độ phủ tăng rõ.

## 4. Danh sách lỗi

| Mã | Mô tả | Mức độ | Trạng thái |
|---|---|---|:---:|
| BUG-03 | Chưa sinh cảnh báo khi vượt mục tiêu | Cao | ✅ Đã sửa |
| BUG-04 | Báo cáo chưa xuất được PDF | Cao | ✅ Đã sửa |
| BUG-05 | Tìm món không dấu không ra kết quả | Trung bình | ✅ Đã sửa |
| BUG-06 | Ngày bữa ăn lệch 1 ngày | Trung bình | ✅ Đã sửa |
| BUG-07 | Không giới hạn khối lượng tối đa | Thấp | ✅ Đã sửa (≤ 5000 g) |
| BUG-08 | Giá trị dinh dưỡng trả về dạng chuỗi | Thấp | ✅ Đã sửa |
| RISK-01 | Giới hạn request có thể chặn Web App khi demo | Cao | ✅ Nâng giới hạn chung lên 1000/15 phút |
| BUG-09 | `schema.sql` thiếu extension `unaccent`, tìm món lỗi 500 trên CSDL mới | Cao | ✅ Đã sửa (`684b38c`) |
| **BUG-10** | Máy chạy backend đặt múi giờ Việt Nam (UTC+7): `GET /api/reports/:id` trả ngày lùi 1 ngày (28/11 thành 27/11) và tính sai tổng dinh dưỡng (675 thành 0 kcal). Nguyên nhân: thư viện `pg` đổi cột DATE thành `Date` theo giờ máy, sau đó `toISOString()` đổi về UTC. CI chạy UTC nên không phát hiện. | **Cao**: máy demo của nhóm đặt giờ Việt Nam | ⬜ Đã có cách sửa (mục 5) |

## 5. Cách sửa BUG-10 và đề xuất

- Trong `api-gateway/src/db/database.js`, cho cột DATE trả về chuỗi `YYYY-MM-DD`:
  ```js
  const { Pool, types } = require('pg');
  types.setTypeParser(1082, (value) => value);
  ```
  Đã chạy thử với bản sửa: **78/78 PASS ở cả UTC và UTC+7**.
- Thêm `TZ: Asia/Ho_Chi_Minh` vào phần `env` của bước chạy test trong `.github/workflows/ci.yml`, để CI kiểm tra đúng múi giờ máy người dùng.
- Kiểm thử E2E luồng chính trên Web App khi giao diện hoàn thành: đăng ký, ghi bữa ăn, chụp nhãn OCR, cảnh báo, báo cáo.
