# YÊU CẦU DỰ ÁN & TIÊU CHÍ NGHIỆM THU — TRACK B

## 1. Mục tiêu

Bổ sung bài luyện tập **“Ước lượng kết quả trước khi tính đúng”** cho phép nhân và phép chia vào luồng học hiện có. Học sinh phải hoàn thành bước ước lượng hợp lý trước khi chuyển sang bước tính kết quả chính xác.

## 2. Tiêu chí nghiệm thu

| ID | Tiêu chí |
|---|---|
| B-01 | Dạng bài mới truy cập được từ luồng học hiện có, không phải trang demo rời. |
| B-02 | Có tối thiểu 12 fixture/câu hỏi synthetic, cố định và tái lập được. |
| B-03 | Quy tắc tạo câu hỏi và chấm ước lượng được mô tả rõ, tất định và có thể kiểm thử. |
| B-04 | API không gửi đáp án ước lượng mục tiêu hoặc kết quả chính xác trước thời điểm cần thiết. |
| B-05 | Server chấm và lưu tiến độ/kết quả; tải lại trang khôi phục trạng thái đã lưu. |
| B-06 | Feedback phân biệt rõ bước “ước lượng hợp lý” và bước “kết quả chính xác”. |
| B-07 | Không sửa `server/auth.js`, cơ chế session hoặc tài khoản mẫu. |
| B-08 | Có test tự động cho trường hợp thông thường, biên, đầu vào không hợp lệ và chấm kết quả. |
| B-09 | Lệnh `npm test` chạy được từ checkout có dependencies cài theo lockfile. |
| B-10 | CI cài dependencies bằng `npm ci` và chạy `npm test` trên Pull Request. |
| B-11 | Không đưa PII hoặc secret vào fixture, test hay tài liệu. |
| B-12 | Luồng chính sử dụng được bằng bàn phím và lỗi nhập liệu có thông báo dễ hiểu. |

## 3. Quy tắc tạo và chấm ước lượng

### 3.1. Phép nhân

Làm tròn thừa số có nhiều chữ số đến hàng chục gần nhất; giữ nguyên thừa số một chữ số. Giá trị ước lượng mục tiêu và sai số cho phép được định nghĩa cố định trong từng fixture.

### 3.2. Phép chia

Thay số bị chia bằng một bội số thuận tiện gần đó của số chia để tạo phép chia dễ ước lượng. Giá trị mục tiêu và sai số cho phép được định nghĩa cố định trong fixture.

### 3.3. Chấm bước ước lượng

Server kiểm tra đầu vào bằng hàm chấm trong `server/estimate-practice.js`. Một giá trị nhập được chấp nhận nếu nằm trong khoảng mục tiêu cộng/trừ sai số cho phép. Nếu đầu vào là một khoảng hợp lệ được hỗ trợ, khoảng nhập phải giao với khoảng chấp nhận. Việc parse và chấm phải xử lý đầu vào rỗng/sai định dạng theo hướng từ chối.

### 3.4. Chấm kết quả chính xác

Sau khi bước ước lượng được chấp nhận, học sinh mới được gửi kết quả tính chính xác. Server đối chiếu với đáp án fixture và cập nhật tiến độ; client không được tự quyết định kết quả đúng/sai.

## 4. Luồng và dữ liệu

- `GET /api/estimate-practice`: lấy câu hỏi/trạng thái, không tiết lộ đáp án mục tiêu hoặc đáp án chính xác.
- `POST /api/estimate-practice/:questionId/estimate`: nộp bước ước lượng.
- `POST /api/estimate-practice/:questionId/calculate`: nộp kết quả chính xác sau bước ước lượng.
- Bảng `estimate_practice_progress` lưu tiến độ theo user để khôi phục sau khi refresh.
- Giao diện được mở từ các bài phép nhân/phép chia trong chương trình học hiện tại.

## 5. Bằng chứng nghiệm thu

Dùng `npm test` để chạy test tự động. Kết quả test, phiên bản Node.js, commit SHA, thử nghiệm giao diện/bàn phím và trạng thái CI phải được ghi riêng trong `TEST_REPORT.md` sau khi có bằng chứng thực tế. Không coi kế hoạch kiểm thử là kết quả kiểm thử.
