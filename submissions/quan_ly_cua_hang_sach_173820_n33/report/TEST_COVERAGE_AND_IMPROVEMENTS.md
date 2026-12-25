# Test Coverage & Improvement Analysis – PinkBook Manager

## 1. Trạng thái kiểm thử hiện tại

Repository có `src/tests/runtime.test.js` dùng Node.js Test Runner. File hiện có một test case cấp cao, bên trong thực hiện nhiều request HTTP để kiểm tra đăng nhập, duyệt nhân viên, phân ca/chấm công, khách hàng, sách, nhập kho, bán hàng và điểm thành viên.

`npm test` hiện chạy:

1. `node --test tests/runtime.test.js`
2. `npm run build` nếu bước runtime test thành công.

## 2. Coverage

<ins>Coverage chưa được đo trong nhánh nộp hiện tại.</ins>

- `package.json` chưa khai báo công cụ coverage như c8/nyc hoặc script `test:coverage`.
- Chưa có báo cáo line/branch/function coverage gắn với commit bàn giao.
- Không công bố phần trăm coverage khi chưa chạy công cụ và lưu báo cáo.

### Kế hoạch đo coverage

Có thể bổ sung công cụ tương thích Node.js (ví dụ c8) sau khi nhóm xác nhận phiên bản Node và dependency. Khi thiết lập, chạy test với coverage cho backend/service và lưu HTML/JSON summary vào artifact CI; không commit dữ liệu người dùng hoặc secrets.

Các vùng cần ưu tiên:
- `server/security.js`: validate dữ liệu, xác thực, phân quyền và lỗi 401/403.
- `server/app.js`: route, cookie, origin/header, rate limit và error handler.
- `server/service.js`: nghiệp vụ nhập kho, bán hàng, hủy giao dịch, điểm thành viên, ca làm và audit.
- `server/db.js`: PGlite/PostgreSQL adapter và transaction.
- `server/backup.js`, `scripts/backup.js`, `scripts/restore.js`: backup/restore.

Mục tiêu đề xuất sau khi có baseline: line coverage >= 80% và branch coverage >= 70% cho các module nghiệp vụ quan trọng. Đây là mục tiêu tương lai, không phải kết quả đo hiện tại.

## 3. Khoảng trống kiểm thử đã xác định

| Ưu tiên | Khoảng trống | Rủi ro | Hành động |
|---|---|---|---|
| P0 | Chưa có log `npm test` gắn với commit cuối | Không chứng minh được bản nộp hiện tại chạy được | Chạy lại trên SHA cuối, lưu log và môi trường |
| P0 | Chưa có kiểm thử âm đầy đủ cho phân quyền | Nhân viên có thể thử gọi API vượt quyền | Thêm test owner/employee cho từng action nhạy cảm |
| P0 | Chưa đo coverage | Không biết nhánh lỗi chưa được kiểm tra | Tích hợp c8/coverage CI |
| P1 | Chưa có test độc lập cho hủy hóa đơn/hoàn tồn và đổi điểm | Sai lệch tiền, tồn kho hoặc điểm | Tạo test theo transaction và đối chiếu DB trước/sau |
| P1 | Chưa có kiểm thử backup/restore end-to-end | Không chắc dữ liệu khôi phục được | Backup DB synthetic, restore sang DB mới, so sánh số bản ghi/hash |
| P1 | OpenAPI còn dùng endpoint dispatcher tổng quát | Contract khó kiểm tra và sinh client | Định nghĩa schema riêng cho từng action ưu tiên |
| P1 | Chưa có migration versioning | Khó nâng cấp schema an toàn | Thêm migration runner và kiểm thử upgrade |
| P2 | Chưa có benchmark tải có kiểm soát | Chưa có số liệu hiệu năng | Định nghĩa dữ liệu, tải đồng thời, latency p50/p95 và môi trường đo |

## 4. Phân tích chất lượng và cải tiến

### 4.1. Tính toàn vẹn dữ liệu
Schema có khóa ngoại, unique constraint, check constraint cho một số trường và khóa kép tồn kho. Đây là nền tảng tốt. Cần bổ sung kiểm thử giao dịch đồng thời, bán vượt tồn, gửi lặp request và rollback khi lỗi giữa chừng.

### 4.2. Bảo mật
Backend có hash mật khẩu bằng scrypt, digest token phiên, cookie HttpOnly/SameSite và kiểm tra quyền trong service. Tuy nhiên, seed hiện có mật khẩu mặc định dự phòng và in thông tin đăng nhập ra console/tệp; cần loại bỏ trước khi triển khai công khai. Cần kiểm thử rate limit, cookie Secure trên HTTPS, origin và phân quyền theo từng action.

### 4.3. Khả năng bảo trì
Frontend/backend đã được chia thư mục, nhưng API nghiệp vụ dùng một endpoint dispatch `/api/action/:action`. Nên duy trì danh sách action hợp lệ, schema validate riêng và tài liệu OpenAPI cụ thể để giảm rủi ro sai payload.

### 4.4. Khả năng tái lập
Schema bootstrap và seed đã có; tuy nhiên chưa có migration versioning. Cần migration có thứ tự, seed deterministic và hướng dẫn reset database test. Mọi báo cáo kiểm thử cần chỉ rõ commit SHA và môi trường.

### 4.5. Trải nghiệm và chất lượng sản phẩm
Khảo sát hiện có 13 phản hồi, điểm tốc độ trung bình thấp hơn các tiêu chí còn lại. Mẫu nhỏ nên chỉ dùng như tín hiệu định hướng. Nhóm nên đo thời gian phản hồi thực tế, xác định màn hình/API chậm và kiểm thử lại sau tối ưu.

## 5. Kế hoạch cải tiến theo ưu tiên

| Giai đoạn | Việc cần làm | Bằng chứng hoàn thành |
|---|---|---|
| Trước nghiệm thu | Chạy `npm ci`, `npm test` trên SHA cuối; bổ sung log và test âm | TEST_RESULTS.md có SHA, thời gian, môi trường, log |
| Trước triển khai công khai | Bỏ mật khẩu mặc định; không log thông tin đăng nhập; kiểm tra PII | Review code và checklist bảo mật |
| Hoàn thiện kỹ thuật | Thêm coverage, migration runner, schema API chi tiết | Coverage report, migration test, OpenAPI validate |
| Sau nghiệm thu | Benchmark và tối ưu truy vấn/giao diện | Báo cáo p50/p95, dữ liệu trước/sau tối ưu |

## 6. Kết luận

Nhóm đã có bộ tài liệu phân tích, thiết kế, schema và một luồng kiểm thử tích hợp. Các thiếu hụt quan trọng còn lại là coverage chưa đo, thiếu migration versioning, API contract chưa chi tiết và thiếu log test gắn với commit cuối. Những nội dung này được ghi nhận là khoảng trống cần hoàn thiện, không được trình bày như chức năng đã hoàn tất.
