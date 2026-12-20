# N11 đánh giá chéo N24 · StayEasy

**Nhóm thực hiện** N11, lớp 173820 · **Nhóm được phân công** N24, CS-19 · **Ngày đối chiếu** 20/12/2026

[PR #73](https://github.com/fossbk-spec/ktpmud-project/pull/73) · [Mã nguồn và hồ sơ tại 05a3b3e4](https://github.com/zuuuu-1701/ktpmud-project/tree/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24) · [README của StayEasy](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/README.md)

## 1. Phạm vi và nhận xét chung

N11 tập trung vào một câu hỏi nghiệp vụ. Khi khách đã chọn phòng nhưng chưa hoàn tất thanh toán, đến lúc nào cơ sở có thể bán lại phòng đó cho người khác?

Nhóm đối chiếu [báo cáo](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/report/B%C3%A1o%20c%C3%A1o%20final_v1.docx), [đặc tả](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/report/Use_case%20FR%20NFR.pdf), [ma trận truy vết](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/report/Ma_tran_truy_vet_RTM.pdf), [Test Report v1](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/report/Test_report_v1.docx) và mã Django tại commit trên. Đây là đánh giá qua hồ sơ và mã nguồn. N11 chưa chạy ứng dụng hoặc đo tải trên môi trường của N24. Các kết quả PASS dưới đây do N24 công bố.

StayEasy thể hiện rõ quy trình từ tìm phòng, giữ chỗ, báo thanh toán đến nhận và trả phòng. Điểm cần làm rõ nhất là cách chứng minh một phòng chỉ được giao cho một khách khi nhiều người cùng đặt. TC-09 có ghi nhận hai đơn cùng phòng và ngày, nhưng còn thiếu trạng thái, thời điểm và hạn giữ của từng đơn để kết luận cả hai cùng có hiệu lực.

## 2. Điểm làm tốt

- **Xử lý đúng ngày giao phòng.** [Điều kiện tìm phòng](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/services.py#L32-L58) chỉ xem hai khoảng lưu trú là chồng lấn khi ngày nhận của mỗi đơn nằm trước ngày trả của đơn còn lại. Khách mới có thể nhận phòng vào ngày trả của khách trước nếu phòng đủ điều kiện phục vụ. [Bộ test](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/tests.py#L36-L61) có ca ngày liền kề, phòng bảo trì và giữ chỗ hết hạn.
- **Kiểm tra lại phòng khi tạo đơn.** [Hàm tạo đơn](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/services.py#L114-L236) kiểm tra cơ sở, loại phòng, ngày và sức chứa. Giao dịch khóa các phòng đủ điều kiện theo thứ tự mã phòng rồi truy vấn lại lịch trước khi ghi. Cách này xử lý được tình huống kết quả tìm kiếm đã cũ khi khách bấm đặt.
- **Có thể đối chiếu kết quả theo từng bước.** [Luồng kiểm thử từ đặt phòng đến trả phòng](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/tests.py#L79-L104) kiểm tra cả trạng thái phòng chờ dọn sau khi khách trả. Test Report ghi rõ 11/16 ca PASS, 1 ca chưa triển khai và 4 ca chưa thử, đồng thời ghi giới hạn của từng ca.

## 3. Các vấn đề ưu tiên và cách kiểm tra lại

### Ưu tiên 1 · Chứng minh khả năng chống trùng phòng

**Đối chiếu.** Mục “Ràng buộc chống đặt trùng phòng” trong báo cáo mô tả `no_overlap_booking` bằng `EXCLUDE USING gist`. Trong [model BookingRoom](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/models.py#L90-L106) và [migration bookings](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/migrations/0001_initial.py#L58-L69), N11 chưa thấy thao tác tạo ràng buộc đó. Mã hiện có [khóa dòng và truy vấn lại](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/services.py#L178-L205). Ca `test_no_double_booking` gọi lần lượt các yêu cầu, còn TC-NFR-01 trong RTM vẫn là NOT TESTED.

**Đề nghị.** Nêu riêng cơ chế đã triển khai và phương án thiết kế. Nếu đã áp dụng ràng buộc ngoài migration, bổ sung script cùng bằng chứng kiểm tra trên cơ sở dữ liệu thử. Khi dùng điều kiện `is_active`, cần tính đến khoảng thời gian đơn đã quá hạn nhưng [tác vụ giải phóng phòng](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/services.py#L239-L278) chưa chạy. Truy vấn tìm phòng lúc này có thể đã coi phòng là trống.

**Cách nghiệm thu.** Trên PostgreSQL thử nghiệm, chuẩn bị đúng một phòng có thể bán. Theo NFR-FS-01 của N24, gửi đồng thời 50 yêu cầu cho cùng kỳ nghỉ. Ghi kết quả từng yêu cầu và truy vấn số đơn còn hiệu lực. Kỳ vọng một đơn giữ được phòng, 49 yêu cầu còn lại được báo hết phòng và không phát sinh lỗi máy chủ. Thử tiếp ngay khi đơn hết hạn, trước và sau tác vụ dọn dẹp. Cả hai lần đều phải cho kết quả nhất quán giữa tìm phòng và đặt phòng.

### Ưu tiên 2 · Phân biệt thời hạn thanh toán và thời gian chờ đối soát

[README, mục 1](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/README.md#L5-L15) giới thiệu thời hạn giữ phòng 15 phút. Khi khách báo đã chuyển tiền, [report_paid](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/payments/views.py#L26-L101) đặt lại hạn giữ theo `REVIEW_HOURS = 24`. Nhánh [từ chối thanh toán](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/payments/views.py#L170-L193) cũng cập nhật hạn giữ thêm 24 giờ. Điều này ảnh hưởng trực tiếp đến lúc phòng được bán lại.

Đề nghị N24 xác nhận với chủ cơ sở quy tắc sau khi từ chối thanh toán. Trong hướng dẫn khách và TC-10, ghi rõ thời điểm bắt đầu tính lại hạn, người có quyền xác nhận và thời điểm trả phòng về danh sách trống. Thử ba nhánh riêng gồm khách chưa báo chuyển tiền, khách đã báo và nhân viên từ chối. So sánh hạn hiển thị với khả năng đặt của khách thứ hai ở mỗi nhánh.

### Ưu tiên 3 · Tách kết quả kiểm tra giá cơ bản và giá theo mùa

FR-PRP-03 trong báo cáo đề cập giá mùa, cuối tuần và ngày lễ. TC-05 ghi PASS cho thao tác đổi giá cơ bản từ 100.000 lên 200.000 đồng và có chú thích phần chưa thử. [Phép tính tiền](https://github.com/zuuuu-1701/ktpmud-project/blob/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/src/bookings/services.py#L207-L234) hiện lấy số đêm nhân với `base_price` của loại phòng.

Nên tách TC-05a cho giá cơ bản và TC-05b cho quy tắc theo ngày, ghi trạng thái tương ứng trong RTM. Ví dụ, với giả định một đêm thường 200.000 đồng và một đêm cuối tuần 250.000 đồng, kỳ vọng hai đêm là 450.000 đồng khi chức năng này được triển khai. Đây là dữ liệu đề xuất cho ca mới.

## 4. Hồ sơ và câu hỏi trao đổi

- Mục minh chứng của Test Report v1 ghi `report/screenshots/`, trong khi ảnh của PR ở [report/minh_chung_testreport/](https://github.com/zuuuu-1701/ktpmud-project/tree/05a3b3e42b7bf3eda053c46dab2b5c64f9062875/submissions/dat_phong_tt_173820_n24/report/minh_chung_testreport). Nên sửa đường dẫn và liên kết trực tiếp ảnh TC-09, TC-10 để người đọc đối chiếu nhanh.
- Ở phiên bản đã xem, mục demo trong README còn ghi “Sẽ bổ sung sau”. Khi có video, nên minh họa cùng một phòng ở hai thời điểm trước và sau khi hết hạn, kèm trạng thái đơn và số phòng trống.
- **Câu hỏi cho N24.** Nếu khách báo chuyển tiền ngay trước khi hết 15 phút rồi nhân viên từ chối, cơ sở muốn tiếp tục dành phòng cho khách bao lâu? Nhóm dựa vào dữ liệu nào để phân biệt hai đơn cùng phòng, cùng ngày với hai đơn cùng có hiệu lực?

N11 đề nghị ưu tiên kiểm chứng TC-NFR-01 và thống nhất quy tắc giữ phòng trước khi thử nghiệm tại cơ sở. Hai kết quả này giúp nhân viên quyết định chính xác lúc có thể tiếp nhận khách tiếp theo.
