# Test Report v2: Kiểm thử tích hợp với PostgreSQL (che_do_an_173820_n05)

| Mục | Nội dung |
|---|---|
| Phiên bản | v2 (Tuần 13) – bổ sung cho [Test Report v1](TestReport_v1.md) |
| Ngày chạy | 04/12/2026 |
| Người lập | 173820_n05_tv1 (BA/Tester) |
| Mã nguồn | repo nhóm, commit "Migrate backend APIs to PostgreSQL" (03/12/2026) |
| Môi trường | PostgreSQL 16 (nạp `database/schema.sql` + `database/seed.sql`, 150 món), Node.js 20+, Jest 29, Supertest 7 |
| Lệnh chạy | `npm test` trong `src/api-gateway` (CI GitHub Actions tự dựng PostgreSQL và chạy) |
| Kết quả | **20/20 test đạt**: 14 test chức năng PASS + 6 test ghi nhận **lỗi đã biết** (`test.failing`) |

## 1. Thay đổi so với v1

- Các route đã chuyển từ dữ liệu mô phỏng sang đọc/ghi PostgreSQL → v2 kiểm thử **tích hợp thật** thay cho unit test trên dữ liệu giả.
- Test được viết từ kịch bản Gherkin và đặc tả SRS; mỗi lần chạy xóa dữ liệu người dùng, giữ nguyên dữ liệu món ăn.
- Lỗi chưa sửa được ghi bằng `test.failing`: CI vẫn xanh, khi lỗi được sửa test sẽ báo để chuyển thành test thường (chống lỗi quay lại).

## 2. Kết quả chi tiết

| Mã TC | Yêu cầu | Kịch bản | Mong đợi | Kết quả |
|---|---|---|---|:---:|
| TC-01-1 | FR-01a | Đăng ký tài khoản mới | 201 | ✅ PASS |
| TC-01-5 | FR-01a | Đăng ký trùng email | 409 `EMAIL_ALREADY_EXISTS` | ✅ PASS |
| TC-01b-6 | NFR bảo mật | Mật khẩu lưu trong CSDL | Chuỗi bcrypt `$2…`, không chứa mật khẩu gốc | ✅ PASS |
| TC-01b-5 | FR-01b | Đăng nhập sai mật khẩu | 401 `INVALID_CREDENTIALS`, không có token | ✅ PASS |
| TC-01b-1 | FR-01b | Đăng nhập đúng, gọi `/api/auth/me` | 200, đúng email | ✅ PASS |
| TC-SEC-1 | NFR bảo mật | Token giả mạo | 401 | ✅ PASS |
| TC-05-1 | FR-07 | Tìm "phở" | Có "Phở bò", "Phở gà" | ✅ PASS |
| TC-05-2 | FR-07 | Tìm không dấu "pho bo" | Có "Phở bò" | ⚠️ LỖI ĐÃ BIẾT – trả về rỗng |
| TC-05-3 | API | Kiểu dữ liệu dinh dưỡng | Số (number) | ⚠️ LỖI ĐÃ BIẾT – trả về chuỗi `"450.00"` |
| TC-09-1 | FR-09 | Phở bò 500 g | +450 kcal | ✅ PASS |
| TC-09-2 | FR-09 | Thêm Phở bò 250 g | +225 kcal, tổng 675 | ✅ PASS |
| TC-08-10 | FR-08 | Khối lượng 0 | 400 | ✅ PASS |
| TC-08-11 | FR-08 | Khối lượng 6000 g | 400 `INVALID_QUANTITY` | ⚠️ LỖI ĐÃ BIẾT – chấp nhận (201) |
| TC-SEC-2 | NFR bảo mật | Người dùng B thêm món vào bữa của A | 404 `MEAL_NOT_FOUND` | ✅ PASS |
| TC-SEC-3 | NFR bảo mật | Người dùng B xem bữa của A | 404 | ✅ PASS |
| TC-08-12 | FR-08 | Ngày bữa ăn trả về | `"2026-12-04"` | ⚠️ LỖI ĐÃ BIẾT – `"2026-12-03T17:00:00.000Z"` (lệch múi giờ) |
| TC-10-1 | FR-10 | Lưu và đọc mục tiêu | Đọc lại đúng 500 kcal | ✅ PASS |
| TC-11-1 | FR-11 | Ăn 675 kcal khi mục tiêu 500 | Có cảnh báo vượt ngưỡng | ⚠️ LỖI ĐÃ BIẾT – chưa sinh cảnh báo |
| TC-12-1 | FR-12 | Báo cáo tuần | 200, tổng 675 kcal | ✅ PASS |
| TC-12-2 | FR-12 | Tải báo cáo PDF | `application/pdf` | ⚠️ LỖI ĐÃ BIẾT – chỉ trả JSON |

## 3. Độ phủ mã nguồn (không tính `src/db`)

| File | Câu lệnh | Nhánh |
|---|---:|---:|
| `routes/reports.js` | 79.2% | 68.2% |
| `routes/auth.js` | 73.9% | 69.2% |
| `routes/goals.js` | 68.8% | 55.4% |
| `routes/foods.js` | 52.0% | 63.6% |
| `routes/alerts.js` | 50.0% | 0% |
| `routes/meals.js` | 49.6% | 42.5% |
| `middleware/auth.middleware.js` | 85.7% | 66.7% |
| **Tổng** | **63.2%** | **52.6%** |

## 4. Danh sách lỗi

| Mã | Mô tả | Mức độ | Phụ trách | Test khóa lỗi |
|---|---|---|---|---|
| BUG-03 | Chưa sinh cảnh báo khi vượt mục tiêu dinh dưỡng | Cao | 173820_n05_tv3 | TC-11-1 |
| BUG-04 | Báo cáo chưa xuất được PDF | Cao | 173820_n05_tv3 | TC-12-2 |
| BUG-05 | Tìm món không dấu không ra kết quả | Trung bình | 173820_n05_tv3 | TC-05-2 |
| BUG-06 | Ngày bữa ăn lệch 1 ngày khi hiển thị theo UTC | Trung bình | 173820_n05_tv3 | TC-08-12 |
| BUG-07 | Không giới hạn khối lượng tối đa | Thấp | 173820_n05_tv3 | TC-08-11 |
| BUG-08 | Giá trị dinh dưỡng trả về dạng chuỗi | Thấp | 173820_n05_tv3 | TC-05-3 |
| RISK-01 | Giới hạn 100 request/15 phút cho mọi API → Web App có thể bị chặn khi demo | Cao | 173820_n05_tv3 | – |

## 5. Kế hoạch tiếp theo

- Sửa BUG-03 → BUG-08 trước khi khóa code (06/12); chuyển các `test.failing` tương ứng thành `test`.
- Bổ sung test cho bộ đọc số liệu OCR và kiểm thử E2E luồng chính trên Web App.
