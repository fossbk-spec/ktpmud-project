# Đánh giá kết quả project DietCare (bản 20/12/2026)

Các chỉ số lấy từ mục tiêu ban đầu trong SRS v1.0 (`report/dac-ta/SRS_v1.0.md`) và kế hoạch MVP. Dòng nào nhóm chưa đo được thì ghi "chưa đo".

## 1. Bảng mục tiêu, chỉ số, kết quả

### 1.1. Chức năng

| Mục tiêu | Chỉ số | Phương pháp đo | Kết quả | Kết luận |
|---|---|---|---|---|
| Đủ luồng chính của MVP | Luồng: lập kế hoạch → ghi bữa → cảnh báo → báo cáo PDF chạy trên bản online | Kiểm thử hệ thống thủ công trên https://dietcare-n05.vercel.app | 46 ca: 43 đạt ngay, 3 lỗi đã sửa và kiểm thử lại | Đạt |
| Ghi bữa bằng món Việt | Số thực phẩm, khẩu phần có sẵn | Đếm trong CSDL (`src/api-gateway/src/db/`) | 176 thực phẩm, 497 khẩu phần (mục tiêu ban đầu 150 món) | Đạt; chưa phủ món vùng miền |
| Tính đúng chỉ tiêu dinh dưỡng | BMI, BMR, TDEE, calo mục tiêu khớp công thức WHO, Mifflin - St Jeor | Unit test so với giá trị tính tay (`tests/nutrition.unit.test.js`) | 18/18 test đạt | Đạt |
| Phạm vi đã cam kết | Các tính năng trong bảng "Đã làm/Chưa làm" của README | So README với bản online | Đã làm toàn bộ trừ OCR, ủy quyền người thân, gửi báo cáo cho bác sĩ | Đạt một phần, công khai phần chưa làm |

### 1.2. Chất lượng kỹ thuật

| Mục tiêu | Chỉ số | Phương pháp đo | Kết quả | Kết luận |
|---|---|---|---|---|
| NFR-15 độ phủ test ≥ 70% | Độ phủ câu lệnh, dòng | `npm test` (Jest, coverage) trên GitHub Actions | 96/96 test, 81,0% câu lệnh, 81,6% dòng, 74,6% nhánh (`report/TestReport_final.md`) | Đạt |
| Không lỗi khi ghép code | CI xanh trên mỗi Pull Request | GitHub Actions dựng PostgreSQL 16 | Xanh từ PR #13 đến #22 | Đạt |
| NFR-01 tra cứu món ≤ 200 ms (P95) | Độ trễ API tìm món | `autocannon -c 20 -d 10` trên máy phát triển | Trung bình 7,6 ms, p97,5 19 ms, 0 lỗi (`report/BaoCao_BaoMat_DanhGiaAI.md`, mục 3) | Đạt trên máy; bản online 0,1 đến 0,8 giây (đo bằng trình duyệt), lần đầu sau khi ngủ 5 đến 10 giây |
| NFR-03 chịu tải 10.000 người dùng đồng thời | Tỉ lệ lỗi dưới tải | Chưa kiểm thử tải trên bản online | Chưa đo | Chưa đạt, ghi vào backlog |
| NFR-07 bcrypt cost ≥ 12 | Số vòng băm mật khẩu | Đọc `src/api-gateway/src/routes/auth.js` | 10 vòng | Chưa đạt; giữ 10 để đăng nhập nhanh trên gói miễn phí, ghi vào backlog |
| Bảo mật OWASP Top 10 | Số mục rủi ro đã xử lý | Rà soát thủ công, `npm audit` | `npm audit --omit=dev`: 0 lỗ hổng (07/12); CORS giới hạn, khóa đăng nhập sau 10 lần sai, audit log | Đạt mức đồ án |
| AI (OCR) đủ tin cậy để đưa vào sản phẩm | Tỉ lệ đọc đúng trường dinh dưỡng | 20 ảnh tổng hợp, 5 ảnh sản phẩm thật | 95,8% ảnh tổng hợp, 20% ảnh thật | Không đạt, không đưa vào bản cuối |

### 1.3. Tác động đến người dùng

| Mục tiêu | Chỉ số | Phương pháp đo | Kết quả | Kết luận |
|---|---|---|---|---|
| Đáp ứng nhu cầu từ khảo sát | Tính năng được cần nhiều nhất có trong sản phẩm | Đối chiếu khảo sát N = 32 với tính năng (`report/khao-sat/BaoCao_KhaoSat.md`, mục 3) | 4/4 tính năng được chọn mức 4-5 nhiều nhất đều đã làm (tự tính tổng, gợi ý món, so mục tiêu, cảnh báo) | Đạt |
| NFR-12 ghi bữa đầu tiên dưới 3 phút | Thời gian ghi một bữa | Chưa đo với người dùng thật | Chưa đo; thao tác nhóm thử: tìm món, chọn khẩu phần, bấm thêm (3 thao tác) | Chưa đủ bằng chứng |
| Mức hài lòng sau dùng thử | Điểm SUS hoặc thang 1-5 | Chưa có khảo sát sau dùng thử | Chưa đo | Chưa đạt, ưu tiên 1 trong backlog |

## 2. Kết luận

Phần chức năng và kỹ thuật cơ bản đạt mục tiêu, có test tự động, CI và kiểm thử trên bản online làm minh chứng. Phần yếu nhất là chưa đo được tác động tới người dùng: nhóm mới khảo sát nhu cầu lúc đầu, chưa cho người dùng thử rồi hỏi lại. Một vài NFR nhóm đặt từ đầu hơi cao so với gói miễn phí (10.000 người dùng cùng lúc, sẵn sàng 99,9%) và chưa kiểm tra được.

## 3. Backlog sau đánh giá

| Ưu tiên | Việc | Lý do | Phụ trách |
|:---:|---|---|---|
| 1 | Khảo sát dùng thử: 3 nhiệm vụ, đo thời gian ghi bữa, điểm SUS; mời người ngoài lớp và người lớn tuổi | Thiếu bằng chứng tác động người dùng (mục 1.3) | tv1 |
| 2 | Nhắc nhở ghi bữa bằng thông báo đẩy PWA | 75% người khảo sát muốn nhận thông báo, 53,1% khó duy trì thói quen | tv2, tv3 |
| 3 | Kiểm thử tải bản online (k6 hoặc autocannon từ xa), đặt mục tiêu NFR-03 lại theo quy mô thật | NFR-03 chưa đo | tv1, tv3 |
| 4 | Tăng bcrypt lên 12 vòng, đo lại thời gian đăng nhập | NFR-07 chưa đạt | tv3 |
| 5 | Giao diện ủy quyền người thân (bảng `delegations` đã có) | Persona người cao tuổi chưa được phục vụ đầy đủ | tv2, tv3 |
| 6 | Kiểm thử E2E tự động cho frontend (Playwright) trong CI | Frontend hiện chỉ kiểm thử thủ công | tv1, tv2 |
