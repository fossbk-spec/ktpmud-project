# Test Report v1: DietCare (che_do_an_173820_n05)

| Mục | Nội dung |
|---|---|
| Phiên bản | v1 (Tuần 12) |
| Ngày chạy | 01/12/2026 |
| Người lập | 173820_n05_tv1 (BA/Tester) |
| Mã nguồn kiểm thử | `src/api-gateway` (commit `ccc0aaf` trên repo nhóm, ngày 28/11/2026, kèm phần sửa `index.js` + `package.json` để chạy test) |
| Lệnh chạy | `cd src/api-gateway && npm install && npm test` |
| Kết quả tổng | **18/18 test PASS** · 2 bộ test · thời gian chạy < 2 giây |

## 1. Phạm vi kiểm thử

**Trong phạm vi v1**

- API xác thực: đăng ký, đăng nhập, lấy thông tin người dùng bằng token (FR-01a, FR-01b).
- API ghi chép bữa ăn: tạo bữa ăn, thêm món vào bữa, kiểm tra dữ liệu đầu vào (FR-08).
- Middleware xác thực JWT và endpoint kiểm tra sức khỏe hệ thống `/health`.

**Ngoài phạm vi v1 (lý do)**

- API món ăn, mục tiêu, cảnh báo, báo cáo: còn trả dữ liệu mô phỏng, chưa có nghiệp vụ để kiểm thử → đưa vào Test Report v2.
- Kiểm thử tích hợp với PostgreSQL: kết nối CSDL đã có (`src/db/database.js`, `docker-compose.yml`) nhưng các route chưa đọc/ghi CSDL → kiểm thử tích hợp bắt đầu khi route đăng nhập và bữa ăn chuyển sang dữ liệu thật.
- Kiểm thử giao diện (E2E): Web App đang được dựng, chưa có màn hình để kiểm thử.

## 2. Môi trường

| Thành phần | Phiên bản |
|---|---|
| Node.js | 20 trở lên (đã chạy trên 22.23) |
| Express | 4.18 |
| Jest | 29.7 |
| Supertest | 7.0 |
| Hệ điều hành | Linux (CI), Windows/macOS (máy thành viên) |
| Dữ liệu | Synthetic: email `nguoidung@example.com`, mật khẩu `MatKhau123`; không có dữ liệu cá nhân thật |

## 3. Kết quả chi tiết

| Mã TC | Yêu cầu | Kịch bản | Kết quả mong đợi | Kết quả |
|---|---|---|---|:---:|
| TC-01-1 | FR-01a | Đăng ký với email và mật khẩu hợp lệ | 201, trả `userId`, `email` | ✅ PASS |
| TC-01-2 | FR-01a | Thiếu mật khẩu | 400 `MISSING_FIELDS` | ✅ PASS |
| TC-01-3 | FR-01a | Email sai định dạng | 400 `INVALID_EMAIL` | ✅ PASS |
| TC-01-4 | FR-01a, NFR bảo mật | Mật khẩu dưới 8 ký tự | 400 `WEAK_PASSWORD` | ✅ PASS |
| TC-01b-1 | FR-01b | Đăng nhập hợp lệ | 200, token dạng Bearer | ✅ PASS |
| TC-01b-2 | FR-01b | Đăng nhập thiếu mật khẩu | 400 `MISSING_FIELDS` | ✅ PASS |
| TC-01b-3 | FR-01b | Dùng token gọi `/api/auth/me` | 200, trả đúng email | ✅ PASS |
| TC-01b-4 | NFR bảo mật | Gọi `/api/auth/me` không có token | 401 `UNAUTHORIZED` | ✅ PASS |
| TC-08-1 | FR-08, NFR bảo mật | Tạo bữa ăn khi chưa đăng nhập | 401 | ✅ PASS |
| TC-08-2 | FR-08 | Tạo bữa trưa hợp lệ | 201, trả `mealId`, danh sách món rỗng | ✅ PASS |
| TC-08-3 | FR-08 | Thiếu ngày | 400 `MISSING_FIELDS` | ✅ PASS |
| TC-08-4 | FR-08 | Loại bữa không hợp lệ (`brunch`) | 400 `INVALID_MEAL_TYPE` | ✅ PASS |
| TC-08-5 | FR-08 | Ngày không tồn tại (30/02) | 400 `INVALID_DATE` | ✅ PASS |
| TC-08-6 | FR-08 | Thêm món 500 g vào bữa | 201, lưu đúng khối lượng | ✅ PASS |
| TC-08-7 | FR-08 | Khối lượng âm | 400 `INVALID_QUANTITY` | ✅ PASS |
| TC-08-8 | FR-08 | Đơn vị không hỗ trợ (`kg`) | 400 `INVALID_UNIT` | ✅ PASS |
| TC-08-9 | FR-08 | Thêm món vào bữa không tồn tại | 404 `MEAL_NOT_FOUND` | ✅ PASS |
| TC-SYS-1 | NFR khả dụng | `GET /health` | 200 `{"status":"ok"}` | ✅ PASS |

## 4. Độ phủ mã nguồn (Jest `--coverage`, không tính `src/db`)

| File | Câu lệnh | Nhánh | Ghi chú |
|---|---:|---:|---|
| `routes/auth.js` | 95.65% | 93.75% | Module lõi – đạt |
| `routes/meals.js` | 97.05% | 96.42% | Module lõi – đạt |
| `middleware/auth.middleware.js` | 85.71% | 83.33% | Module lõi – đạt |
| `index.js` | 83.87% | 30.00% | |
| `routes/foods.js` | 30.00% | 0% | Chưa có test (dữ liệu mô phỏng) |
| `routes/goals.js` | 37.50% | 0% | Chưa có test |
| `routes/alerts.js` | 42.85% | 0% | Chưa có test |
| `routes/reports.js` | 40.00% | 0% | Chưa có test |
| **Tổng** | **70.98%** | **57.47%** | Mục tiêu tuần ≥ 60% module cốt lõi: **đạt** với auth, meals, middleware |

## 5. Lỗi và tồn tại

| Mã | Mô tả | Mức độ | Trạng thái |
|---|---|---|---|
| BUG-01 | `src/index.js` gọi `app.listen` ngay khi được nạp nên không kiểm thử được (kẹt cổng) | Trung bình | Đã sửa trong bản nộp: chỉ `listen` khi chạy trực tiếp |
| BUG-02 | `package.json` trên repo nhóm chưa có script `test` và thư viện kiểm thử | Thấp | Đã bổ sung `jest`, `supertest`, script `npm test` |
| ISSUE-01 | Đăng ký/đăng nhập chưa lưu và kiểm tra tài khoản trong CSDL (mọi email đều đăng nhập được) | Cao | Đang làm – ưu tiên trước buổi 13 |
| ISSUE-02 | `docker-compose.yml` trên repo nhóm ghi mật khẩu CSDL trực tiếp | Trung bình | Bản nộp đã đổi sang đọc từ file `.env`; cần sửa tương tự trên repo nhóm |
| ISSUE-03 | Chưa có CI chạy test tự động trên repo nhóm | Trung bình | Đang làm |

## 6. Kế hoạch cho Test Report v2 (Tuần 13)

1. Kiểm thử tích hợp với PostgreSQL (chạy bằng `docker-compose`): email trùng → 409, sai mật khẩu → 401, mật khẩu lưu dạng bcrypt, người dùng A không thêm được món vào bữa ăn của người dùng B → 404.
2. Kiểm thử tính dinh dưỡng: Phở bò 500 g = 450 kcal, 250 g = 225 kcal (theo `seed.sql`); tìm "pho bo" ra "Phở bò".
3. Kiểm thử bộ đọc số liệu OCR nhãn dinh dưỡng (dấu phẩy thập phân, đổi kJ sang kcal).
4. Kiểm thử E2E luồng chính trên Web App: đăng nhập → tìm món → ghi bữa ăn → thấy tổng calo.
5. CI GitHub Actions chạy toàn bộ test trên mỗi Pull Request.
