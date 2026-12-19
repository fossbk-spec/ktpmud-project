# Quá trình thực hiện và quản lý thay đổi

## Vòng đời dự án

| Thời gian | Đầu vào và công việc | Đầu ra, người phụ trách |
| --- | --- | --- |
| Tuần 1–2 | Từ bài toán đặt lịch, xác định ai gửi yêu cầu và ai quyết định tiếp nhận. | Phạm vi đề tài và phân công. BA tổng hợp cùng cả nhóm. |
| Tuần 3–4 | Phân loại nhu cầu tra cứu, đặt lịch và quản lý cuộc hẹn. | Đặc tả ban đầu, câu chuyện người dùng và tiêu chí nghiệm thu. BA. |
| Tuần 5–6 | Từ các tình huống nghiệp vụ, phân tách chức năng, tác nhân, dữ liệu và thành phần phần mềm. | Use Case, DFD, C4 và thiết kế dữ liệu. BA phối hợp BE. |
| Tuần 7–10 | Xây dựng giao diện, kết nối dữ liệu và chuẩn bị bản minh họa giữa kỳ. | Website, biểu mẫu và xử lý tài khoản. FE và BE. |
| Tuần 11–13 | Hoàn thiện quản trị, tra cứu lịch, điểm và ưu đãi. | Luồng thao tác của từng vai trò. FE và BE. |
| Tuần 14–15 | Đối chiếu khảo sát, rà soát ràng buộc, thử các ca đồng thời và triển khai bản tin ngày. | Bộ sơ đồ, mã nguồn, kết quả kiểm thử và báo cáo tổng hợp. Cả nhóm. |

Timeline là mô tả của báo cáo. Đợt [khảo sát trải nghiệm ngày 17–18/11](User_Feedback.md) phản ánh phiên bản khi đó. Đến tháng 12 nhóm tiếp tục đối chiếu nhu cầu của phòng khám và kiểm tra các chức năng bổ sung. Phân công theo vai trò cần được đối chiếu với [đóng góp cá nhân](../PHAN_CONG.md). Phiếu nhu cầu được tổng hợp ở giai đoạn rà soát, không dùng làm bằng chứng cho thời điểm bắt đầu mọi tính năng.

| Đầu ra | Nơi kiểm chứng |
|---|---|
| Phạm vi và yêu cầu | [Khảo sát](Survey_Data.csv), [backlog, AC và RTM](SRS_RTM.md) |
| Thiết kế và quyết định | [15 sơ đồ](ktpm.drawio), [ADR](Architecture_ADR.md) |
| Giao diện và xử lý | [Biểu mẫu](../src/src/pages/Booking.jsx), [SQL](../src/supabase), [Edge Functions](../src/supabase/functions) |
| Kiểm thử và đánh giá | [Báo cáo kiểm thử](Test_Report_v1.md), [log](evidence), [đánh giá](User_Feedback.md) |
| Bàn giao | [PR #65](https://github.com/fossbk-spec/ktpmud-project/pull/65), [kịch bản demo](Demo_Scenarios.md) |

## Hai thay đổi có tác động lớn

**Đặt lịch khi chưa xác định dịch vụ.** Phương án đầu tách trang và yêu cầu lựa chọn dịch vụ. Q9 và góp ý khi xem giao diện cho thấy khách có thể cần tư vấn trước. Nhóm chuyển sang hộp thoại ngay tại trang đang xem, giữ lựa chọn từ bảng giá nếu có. Điểm cần bảo toàn là cột service bắt buộc. Biểu mẫu chuyển giá trị trống thành “Khám & tư vấn tổng quát”. Cần thử hai lối mở, đóng hộp thoại và kiểm tra vị trí cuộn. Phạm vi thay đổi chủ yếu ở giao diện và ca thử D1.

**Bản tin ngày.** Q11 cần xem lịch ngày mới lúc 07:30. [Phase 5](../src/supabase/phase5.sql) còn luồng ghi kết quả gọi. [Phase 7](../src/supabase/phase7.sql) giữ dữ liệu cũ, thu hồi quyền ghi kết quả gọi và thay nội dung tổng hợp. Tận dụng tác vụ cũ để tránh thêm lịch chạy trùng. Thay đổi kéo theo bộ lọc khi mở tin, chính sách nội dung màn hình khóa và thử ngày trống, lịch bị hủy, tác vụ lặp. Nhắc trước 15 phút dùng tác vụ riêng ở Phase 9.

Cả hai thay đổi làm tăng số luồng phải kiểm tra cuối kỳ. Chưa có nhật ký đủ để định lượng thời gian phát sinh hay biên bản phê duyệt từng thay đổi. Kiểm chứng bằng tài liệu, phiên bản SQL, demo và lịch sử PR hiện có.


## Các phiên bản có thể đối chiếu

| Mốc nguồn | Thay đổi kiểm chứng được | Liên hệ với phạm vi cuối |
|---|---|---|
| 22/11 · 78a36b3 | Bản giao diện trước giai đoạn rà yêu cầu | Đối chiếu luồng đặt lịch hiện tại tại [Booking.jsx](../src/src/pages/Booking.jsx) |
| 08/12 · 2098ba9 | Cập nhật ảnh dịch vụ | Mốc so sánh dung lượng trong báo cáo `6.3 |
| 14/12 · 0124237 | Bản tin nhân sự lúc 07:30 | [Phase 7](../src/supabase/phase7.sql) giữ lịch cũ và đổi nội dung tin |
| 15/12 · 9c8b317 | Phiên bản trước Phase 9 | Dùng [Phase 6](../src/supabase/phase6.sql) làm căn cứ so ngưỡng ghi nhận vắng |
| 19/12 · 35a3344 | Nhắc trước giờ hẹn, ghi nhận vắng sau 25 phút | [Phase 9](../src/supabase/phase9.sql) và [kiểm thử hai ngưỡng](evidence/postgres.txt) |

Các mã trên thuộc kho phát triển. [Lịch sử nộp bài](https://github.com/fossbk-spec/ktpmud-project/pull/65/commits) ghi riêng thời điểm cập nhật hồ sơ. Các liên kết tương đối trong tài liệu mở đúng bản sao đã đóng gói, kể cả khi người đọc không có quyền vào kho phát triển.

## Quyết định và điểm kiểm tra của từng giai đoạn

| Giai đoạn | Căn cứ và lựa chọn | Cách kiểm tra đầu ra |
|---|---|---|
| Khảo sát, xác định vấn đề | Nhiều kênh và một đầu mối chuyên môn. Giữ bước duyệt của phòng khám | BA đối chiếu [Q2–Q5](Survey_Data.csv) với luồng nhập hộ |
| Đặc tả | Khách chưa biết dịch vụ. Tách nhu cầu tư vấn khỏi điều kiện đặt | BA và FE kiểm tra AC01, hai lối mở hộp thoại trong D1 |
| Thiết kế | Hai người có thể thấy cùng chỗ trống. Kiểm tra cuối trong giao dịch | BE đối chiếu tab 07, 09 và [ADR02](Architecture_ADR.md) |
| Lập trình | Chia chức năng theo vai trò, đồng bộ hàm SQL với lời gọi SDK | FE và BE so tham số [OpenAPI](openapi.json), dữ liệu và trạng thái trả về |
| Kiểm thử | Chọn ca biên dễ gây mất lịch hoặc lặp tin | [Kết quả](Test_Report_v1.md) phân biệt giao diện, trình xử lý và PostgreSQL |
| Triển khai | Tách cấu hình bí mật khỏi gói web, dùng HTTPS cho thông báo | BE đối chiếu [thứ tự cài](../README.md), FE kiểm tra mở đúng màn hình sau khi nhấn tin |
| Đánh giá | Tách chỉ số kỹ thuật khỏi mức độ hài lòng | Cả nhóm đối chiếu [mức đáp ứng và rủi ro](Evaluation_Report.md) trước khi chốt ưu tiên |

Bảng trên giải thích cách rà lại bản đã tích hợp. Mốc công việc ban đầu dựa trên báo cáo, còn quyết định từ khảo sát được đối chiếu khi hoàn thiện. Không có đủ dữ liệu để gán một ngày ký duyệt cho từng giai đoạn.
