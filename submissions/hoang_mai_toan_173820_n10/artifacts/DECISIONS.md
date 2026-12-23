# QUYẾT ĐỊNH THIẾT KẾ (ADR) — TRACK B

## ADR-01: Tách luồng luyện tập ước lượng khỏi bộ câu hỏi cũ

- **Bối cảnh:** Yêu cầu mới là học sinh ước lượng trước, sau đó mới thực hiện phép tính chính xác. Đây là một luồng gồm hai giai đoạn, không chỉ là câu hỏi có đáp án nằm trong một khoảng.
- **Quyết định:** Triển khai logic riêng trong `server/estimate-practice.js`; không mã hóa khoảng ước lượng vào `questions.correct_answer` và không dùng luồng `POST /submissions` cũ cho bài này.
- **Lý do:** Giữ tách biệt logic chấm của bài mới với các dạng câu hỏi hiện hữu, đồng thời tránh gửi đáp án chính xác xuống client trước khi học sinh hoàn thành bước ước lượng.

## ADR-02: Quy tắc tạo và chấm ước lượng tất định

- **Phép nhân:** Làm tròn thừa số có nhiều chữ số đến hàng chục gần nhất; giữ nguyên thừa số một chữ số.
- **Phép chia:** Thay số bị chia bằng một bội số thuận tiện gần đó của số chia để tạo phép chia dễ ước lượng.
- **Chấm ước lượng:** Mỗi fixture định nghĩa trước giá trị ước lượng mục tiêu và sai số cho phép. Câu trả lời được chấp nhận khi giá trị người học nhập, hoặc khoảng người học nhập nếu được hỗ trợ, giao với khoảng mục tiêu ± sai số cho phép.
- **Tính tái lập:** Bộ fixture được định nghĩa cố định trong module; cùng fixture và cùng đầu vào phải cho cùng kết quả.

## ADR-03: API và lưu tiến độ

Luồng mới dùng các endpoint riêng:

- `GET /api/estimate-practice`: lấy câu hỏi và trạng thái hiện tại, không trả đáp án ước lượng mục tiêu hoặc kết quả chính xác.
- `POST /api/estimate-practice/:questionId/estimate`: gửi và chấm bước ước lượng.
- `POST /api/estimate-practice/:questionId/calculate`: gửi kết quả tính chính xác sau khi bước ước lượng được chấp nhận.

Tiến độ được lưu trong bảng `estimate_practice_progress`, gắn với user hiện tại và lưu trạng thái câu hỏi/tiến độ để khôi phục khi tải lại trang. Các endpoint sử dụng cơ chế `requireAuth` hiện có; không sửa `server/auth.js`.

## ADR-04: Giao diện và khả năng truy cập

Giao diện được tích hợp trong trang luyện tập hiện có tại `public/assets/js/pages/exercise.js`, bật bằng chế độ `estimate-before-calculate`. Liên kết mở bài được bổ sung trong luồng chương trình học cho các bài có nội dung phép nhân hoặc phép chia. Các trường nhập có nhãn, nút thao tác dùng được bằng bàn phím và thông báo trạng thái được công bố qua vùng live feedback.

## ADR-05: Kiểm thử và CI

Bổ sung test tự động tại `test/estimate-practice.test.js` và workflow `.github/workflows/node.js.yml`. Test hiện có kiểm tra bộ fixture, tính tất định/biên/khoảng, đầu vào không hợp lệ và chấm kết quả chính xác cho phép nhân/chia. Workflow cài dependency bằng `npm ci` và chạy `npm test`; chỉ ghi nhận CI PASS khi có run thành công trên GitHub Actions.
