# Khảo sát và phản hồi người dùng — CRE-HINT

> **[CẦN BỔ SUNG TRƯỚC KHI NỘP]** Các ô đánh dấu `[CHỜ DỮ LIỆU]` được điền từ bảng tổng hợp Google Form. Dữ liệu thô ẩn danh đặt tại `survey/responses_anonymized.csv` (xem mục 4).

## 1. Phương pháp

| Mục | Nội dung |
|---|---|
| Công cụ | Google Form: https://docs.google.com/forms/d/1s9JXo7042qOLiGgBT28jEIW7aiACJ5QBTvFMHfblQeA/viewform |
| Đối tượng | Bác sĩ, điều dưỡng, nhân viên tiếp nhận/điều phối khám làm việc với bệnh nhân suy tim ngoại trú; nhóm "khác" (sinh viên y, người dùng thử) được tách riêng khi tổng hợp |
| Cách tuyển chọn | Mẫu thuận tiện: gửi link qua quen biết của thành viên nhóm. **Không** phải mẫu ngẫu nhiên, nên kết quả không đại diện cho toàn bộ nhân viên y tế |
| Thời gian thu thập | `[CHỜ DỮ LIỆU: từ ../12/2026 đến ../12/2026]` |
| Số lượng | `[CHỜ DỮ LIỆU]` phản hồi hợp lệ |
| Nhiệm vụ dùng thử | Người trả lời được mời (không bắt buộc) mở bản demo https://cre-hint.onrender.com với tài khoản demo và thử: (1) tiếp nhận một lượt khám và đo sinh hiệu, (2) xem hàng đợi và gợi ý AI-CDSS phía bác sĩ, (3) xem kết quả đã công bố phía bệnh nhân. `[CHỜ DỮ LIỆU: số người đã dùng thử]` |
| Nội dung câu hỏi | Phần đầu: vai trò, chuyên khoa, số năm kinh nghiệm, mức độ tham gia điều trị suy tim. Các phần sau: cách đang theo dõi bệnh nhân giữa các lần khám; ai nhận và ai xử lý cảnh báo; thời điểm chuyển lượt sang hàng đợi bác sĩ và thông tin cần hiển thị; nhắc uống thuốc và nhắc tái khám (cùng một thang đánh giá); quy trình tiếp nhận (báo cáo mục 2.4, 10) |
| Bảo vệ dữ liệu | Form không hỏi họ tên, email, số điện thoại (báo cáo mục 10). `[NHÓM KIỂM TRA: form có tắt thu thập email của Google không; phần mở đầu có câu về mục đích học tập và tự nguyện tham gia không — nếu chưa, thêm trước khi nhận phản hồi mới]`. Chỉ trưởng nhóm giữ quyền xem bảng kết quả gốc; repo chỉ chứa dữ liệu đã bỏ cột dấu thời gian chính xác và câu trả lời mở có thể nhận diện người |

## 2. Kết quả định lượng

| Vai trò | Số phản hồi | Tỷ lệ |
|---|---|---|
| Bác sĩ / điều dưỡng | `[CHỜ DỮ LIỆU]` | `[…]%` |
| Nhân viên tiếp nhận, điều phối khám | `[CHỜ DỮ LIỆU]` | `[…]%` |
| Khác | `[CHỜ DỮ LIỆU]` | `[…]%` |
| **Tổng** | `[CHỜ DỮ LIỆU]` | 100% |

| Câu hỏi (thang 1–5) | Trung bình | Trung vị | Số người trả lời |
|---|---|---|---|
| Mức cần thiết của nhắc uống thuốc | `[…]` | `[…]` | `[…]` |
| Mức cần thiết của nhắc tái khám | `[…]` | `[…]` | `[…]` |
| `[câu hỏi thang điểm khác trong form]` | `[…]` | `[…]` | `[…]` |

| Câu hỏi lựa chọn | Phương án được chọn nhiều nhất | Tỷ lệ |
|---|---|---|
| Thời điểm chuyển lượt sang hàng đợi bác sĩ | `[CHỜ DỮ LIỆU]` | `[…]%` |
| Ai xử lý cảnh báo đầu tiên | `[CHỜ DỮ LIỆU]` | `[…]%` |

## 3. Kết quả định tính

| Chủ đề | Phản hồi tích cực | Vấn đề chính |
|---|---|---|
| Tiếp nhận, hàng đợi | `[CHỜ DỮ LIỆU]` | `[CHỜ DỮ LIỆU]` |
| Cảnh báo, AI-CDSS | `[CHỜ DỮ LIỆU]` | `[CHỜ DỮ LIỆU]` |
| Thuốc, tái khám | `[CHỜ DỮ LIỆU]` | `[CHỜ DỮ LIỆU]` |

## 4. Dữ liệu ẩn danh

Quy trình nhóm áp dụng trước khi đưa dữ liệu lên repo:

1. Xuất Google Sheets của form sang CSV.
2. Xoá cột dấu thời gian (hoặc làm tròn về ngày), xoá mọi cột có thể chứa email/họ tên nếu có.
3. Đọc từng câu trả lời mở; câu nào nhắc tên người, tên bệnh viện cụ thể hay chi tiết bệnh nhân thì thay bằng `[đã lược bỏ]`.
4. Đánh số phản hồi `R01, R02, …` theo thứ tự ngẫu nhiên.
5. Lưu thành `survey/responses_anonymized.csv`.

## 5. Từ phản hồi đến hành động (backlog cải tiến có ưu tiên)

| Ưu tiên | Phát hiện từ khảo sát | Yêu cầu bị ảnh hưởng | Cải tiến | Trạng thái |
|---|---|---|---|---|
| 1 | `[CHỜ DỮ LIỆU]` | `FR-…` | `[…]` | `[…]` |
| 2 | `[CHỜ DỮ LIỆU]` | `FR-…` | `[…]` | `[…]` |
| 3 | `[CHỜ DỮ LIỆU]` | `FR-…` | `[…]` | `[…]` |

## 6. Giới hạn

- Mẫu thuận tiện, cỡ mẫu nhỏ: chỉ dùng để định hướng ưu tiên, không suy rộng.
- Khảo sát hỏi về quy trình hiện tại nhiều hơn là đánh giá sau khi dùng sản phẩm; số người thực sự dùng thử bản demo `[CHỜ DỮ LIỆU]`.
- Bệnh nhân không được khảo sát trực tiếp (tránh thu thập thông tin sức khoẻ).
