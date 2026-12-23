# Đánh giá kết quả và lộ trình sau tuần 15

## Mức đáp ứng

MVP đủ để trình diễn quy trình tiếp nhận và thử nghiệm giới hạn với dữ liệu giả. Phòng khám vẫn phải đối chiếu ca thực tế và thiết bị trước khi xác nhận. Chưa đủ dữ liệu để khẳng định giảm thời gian tiếp nhận hoặc tỷ lệ vắng.

| Nhóm | Mục tiêu và chỉ số | Phương pháp | Kết quả và ý nghĩa |
|---|---|---|---|
| Chức năng | Số lịch mở cùng mốc ≤ 4 | Cho 2 phiên cùng ghi với 3 chỗ đã có người | [SQL](evidence/postgres.txt) còn 4 dòng. Từ chối 1 lượt, đúng giới hạn tại cùng giờ bắt đầu |
| Chức năng | Không ghi vắng sớm, không tự ghi vắng | Kiểm tra sát biên ở cả SQL và [giao diện](UI_Test_Report.md) | Trước 25 phút không được ghi. Từ phút 25 nhân sự mới có thể thao tác |
| Chức năng | Một bản tin ngày mỗi nhân sự | Gọi lặp hàm tổng hợp trên dữ liệu giả có hai tài khoản nhân sự | Hai bản ghi cho hai người. Chưa đo tỷ lệ gửi đến thiết bị |
| Kỹ thuật | Duy trì luồng đẩy và xóa tài khoản | [Deno](evidence/deno.txt) với dịch vụ giả và [coverage](evidence/coverage.txt) | 4/4 đạt. Bao phủ 94,6% dòng của hai hàm. Không đủ căn cứ kết luận về độ bao phủ giao diện |
| Kỹ thuật | Giảm dung lượng ảnh | Đối chiếu 21 ảnh theo mục 6.3 [báo cáo](Bao_Cao_Cuoi_Ky.pdf) | 5.809.814 → 2.219.028 byte, giảm 61,8%. Chỉ báo dung lượng, chưa đo tốc độ trang trên mạng yếu |
| Nghiệp vụ | Đặt lịch khi chưa biết dịch vụ | [Thử hộp thoại](screenshots/ui_results.txt) ở 390 và 1366 px | Cả hai lần đều gửi được yêu cầu mẫu sau khi chọn mốc khác. Chưa đo trên khách thật |
| Người dùng | Đánh giá trải nghiệm chung và quy trình đặt lịch | Tổng hợp riêng T7 và T5 từ [18 phiếu tháng 11](User_Feedback.md) | T7 đạt 4,39/5 với 15/18 phiếu mức 4–5. T5 đạt 4,33/5. T1 thấp nhất với 4,00/5. Chưa đặt ngưỡng nghiệm thu định lượng trước khảo sát |
| Nghiệp vụ | Tỷ lệ tự hoàn thành D1–D3, số lần cần trợ giúp và thời gian thao tác | Đo theo tác vụ và vai trò ở đợt dùng thử tiếp theo | Phiếu tháng 11 không đo các chỉ số này. Chưa đủ dữ liệu để đánh giá tác động của bản tháng 12 |

## Ba điểm mạnh

1. Cơ sở dữ liệu kiểm tra lúc ghi, kể cả khi hai màn hình cùng hiển thị còn chỗ.
2. Khách không cần chọn dịch vụ trước khi được tư vấn. Nhân sự có thể nhập hộ từ nhiều kênh.
3. Hộp thư trong web giữ được tin khi thiết bị chưa bật Push. Trước lúc gửi nhắc sát giờ, hàm kiểm tra lại đúng chủ lịch, thời điểm và trạng thái.

## Rủi ro, nợ kỹ thuật và kế hoạch

| Ưu tiên | Vấn đề và tác động | Việc cần làm và tiêu chí hoàn thành | Vai trò đề xuất |
|---|---|---|---|
| P0 · trước thử nghiệm rộng | Điều kiện tự hủy giữa giao diện và RPC chưa đồng nhất. Khách vãng lai có thể gửi lại khi mạng chập chờn | Thống nhất hạn hủy ở máy chủ, thử hai bên ngưỡng. Bổ sung mã yêu cầu để lặp cùng mã không tạo thêm lịch | BA chốt quy tắc, BE và FE kiểm thử |
| P1 · đợt tiếp theo | Cùng mốc tối đa bốn chỗ vẫn có thể chồng thời gian nếu ca trước kéo dài | Thu thập thời lượng, lịch từng người, ghế và ca ưu tiên. Thử ca dài cắt hai mốc và đối chiếu NhakhoasoPlus | BA và BE |
| P1 · trước vận hành | Mất kết nối Push, hết hạn thiết bị, chưa có diễn tập khôi phục và chưa có chuỗi audit đầy đủ | Phân biệt xử lý, chấp nhận và nhận tin. Diễn tập khôi phục dữ liệu giả, kiểm tra quyền sau phục hồi và lưu nhật ký chuyển trạng thái an toàn | BE và FE |
| P2 · sau khi có số liệu | Gói JS lớn và còn cảnh báo Fast Refresh | Đo thời gian tải cùng thiết bị trước/sau khi tách gói, theo dõi lỗi và tỷ lệ hoàn thành | FE |

Thứ tự xử lý lỗi vận hành dựa trên nguy cơ mất lịch và điều phối sai. Với trải nghiệm người dùng, [kết quả khảo sát](User_Feedback.md) gợi ý kiểm tra lần lượt cách tìm lối đặt lịch, đăng nhập và quản lý tài khoản, sau đó đến hình ảnh và thời gian phản hồi.
