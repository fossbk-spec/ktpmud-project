# Yêu cầu và truy vết · N11

## Bài toán và phạm vi

Một đại diện phòng khám cho biết khách đặt qua nhiều kênh. Bác sĩ phụ trách chuyên môn quyết định tiếp nhận. Rủi ro chính là chậm trả lời, bỏ sót thay đổi và không theo dõi được khách vắng. Hệ thống gom yêu cầu vào danh sách điều phối. Nhân sự có thể nhập hộ khách gọi điện. Khách chưa biết mình cần dịch vụ gì vẫn gửi được yêu cầu. Lịch có hiệu lực sau khi phòng khám xác nhận.

Khách vãng lai không có hộp thư cá nhân. Thành viên chỉ thao tác với lịch của mình. Admin và phó quản trị xử lý lịch, riêng đổi giờ hộ và xóa tài khoản khách thuộc admin. Phiên bản này giới hạn chỗ theo mốc bắt đầu, chưa phân bổ từng ghế, bác sĩ hay thời lượng điều trị. Không tự đồng bộ NhakhoasoPlus, không thu tiền và không lưu bệnh án.

## Backlog chức năng

| Mã | Chức năng | Điều kiện kiểm tra |
| --- | --- | --- |
| FR01 | Tra cứu thông tin | Xem được thông tin phòng khám, bác sĩ, dịch vụ và giá tham khảo khi chưa đăng nhập. |
| FR02 | Tạo tài khoản, đăng nhập | Nhận diện người dùng bằng email hoặc số điện thoại khi đăng nhập, nạp đúng hồ sơ và vai trò. |
| FR03 | Đặt lịch và nhập hộ | Lưu được lịch chờ có tên, số điện thoại, ngày, giờ. Không bắt buộc chọn dịch vụ. |
| FR04 | Kiểm tra khung giờ | Từ chối mốc đã qua, sai giờ làm việc, đủ bốn chỗ hoặc trùng tài khoản. |
| FR05 | Quản lý lịch cá nhân | Chỉ hiển thị lịch của chính chủ. Sửa thành công phải được duyệt lại. Hủy trả chỗ. |
| FR06 | Điều phối lịch | Duyệt, đổi, hủy hoặc hoàn tất theo quyền. Chỉ ghi vắng với lịch đã duyệt, trễ từ 25 phút. |
| FR07 | Quản lý thành viên | Quản trị viên phân quyền. Khách tự xóa hoặc quản trị viên xóa hộ khi không còn lịch mở. |
| FR08 | Nhận thông báo | Xem tin trên web, bật Push, nhận bản tin 07:30 theo vai trò và lời nhắc trong 15 phút trước hẹn. |
| FR09 | Tích và đổi điểm | Ghi điểm một lần khi hoàn tất ca hợp lệ, trừ đúng số điểm khi đổi mã ưu đãi. |

## Chất lượng và tiêu chí chấp nhận

| Mã | Yêu cầu | Cách kiểm tra |
| --- | --- | --- |
| NFR01 | Tính nhất quán | Dùng hai phiên gửi yêu cầu gần như đồng thời khi còn một chỗ. Kết quả không vượt quá bốn lịch. |
| NFR02 | Quyền riêng tư | Đổi tài khoản khi xem lịch. Kiểm tra người dùng không đọc được tin nội bộ và nội dung Push không lộ thông tin khách. |
| NFR03 | Khả năng sử dụng | Kiểm tra form ở chiều rộng 390 px. Người dùng có thể chạm vào giờ bị khóa để xem lý do. |
| NFR04 | Khả năng phục hồi | Nếu truy vấn giờ thất bại, hiện nút thử lại. Nếu gửi thông báo đẩy lỗi, người dùng vẫn xem được tin đã lưu. |

| Mã | Nhu cầu của người dùng | Tiêu chí nghiệm thu |
| --- | --- | --- |
| US01 | Là khách mới, tôi muốn đặt lịch ngay cả khi chưa biết cần làm dịch vụ nào. | AC01. Khi có tên, điện thoại, ngày và giờ hợp lệ, hệ thống lưu lịch chờ với nhu cầu tư vấn chung. |
| US02 | Là nhân viên, tôi muốn ghi lại cuộc hẹn nhận qua điện thoại. | AC02. Lịch nhập hộ xuất hiện trong danh sách quản trị, không gắn tài khoản và điểm của nhân viên. |
| US03 | Là thành viên, tôi muốn biết tại sao không chọn được một giờ. | AC03. Hiển thị đúng lý do giờ đã qua, đã hết chỗ hoặc trùng lịch của chính tài khoản. |
| US04 | Là người điều phối, tôi muốn số yêu cầu nhận vào không vượt khả năng tiếp nhận. | AC04. Với ba lịch hiệu lực, hai người cùng đặt chỉ thêm được một lịch. Duyệt lịch chờ không tăng tổng số. |
| US05 | Là khách, tôi muốn đổi hoặc hủy mà không mất lịch cũ khi đổi thất bại. | AC05. Đổi sang giờ kín bị từ chối. Khách sửa thành công về trạng thái chờ. Quản trị viên đổi hộ giữ trạng thái. |
| US06 | Là thành viên, tôi cần biết khi phòng khám thay đổi lịch của tôi. | AC06. Khi nhân viên hủy, chủ lịch thấy lý do và nhận tin trong web. Máy đủ điều kiện có thể nhận Push. |
| US07 | Là người phụ trách, tôi muốn xem toàn bộ lịch trong ngày lúc 07:30. | AC07. Mỗi nhân sự nhận một bản tin kể cả ngày trống. Mở tin thấy lịch đúng ngày, xếp theo giờ. |
| US08 | Thành viên muốn nhận nhắc hẹn sát giờ. | AC08. Tạo một tin cho đúng chủ lịch đã xác nhận khi còn trên 0 đến 15 phút. Kiểm tra lại giờ trước lúc đẩy. |
| US09 | Khách muốn xóa tài khoản khi không còn lịch mở. | AC09. Chặn nếu còn lịch chờ hoặc đã duyệt. Khi xóa, tách lịch sử đã đóng và xóa thông tin nhận diện theo Phase 8. |

## Truy vết các luồng trọng tâm

Các mã Q tra tại [phiếu nhu cầu](Survey_Data.csv). Các số trang sơ đồ là tab trong [tệp draw.io](ktpm.drawio). Bản mã tham chiếu 35a3344 của kho phát triển có [danh mục đường dẫn và SHA-256](evidence/source_manifest.txt). [Các commit của hồ sơ](https://github.com/fossbk-spec/ktpmud-project/pull/65/commits) thuộc kho nộp. Xem [hợp đồng HTTP](openapi.json), [KT01–35](Test_Report_v1.md), [log SQL](evidence/postgres.txt) và [D1–D3](Demo_Scenarios.md). Các liên kết tương đối đi theo phiên bản của PR.

| Vấn đề → yêu cầu | Thiết kế và giao diện | Hàm, dữ liệu và điều kiện | Kết quả cần đối chiếu |
|---|---|---|---|
| Q9, khách cần tư vấn → FR03, US01, AC01 | UC01, tab 02 và 11, [biểu mẫu](../src/src/pages/Booking.jsx) | POST /appointments ghi [appointments](../src/supabase/setup.sql). Dùng dịch vụ tư vấn mặc định, trạng thái pending | KT17–19, D1. Kiểm tra cả lối vào từ bảng giá |
| Q7, Q12, hai người tranh ghế cuối → FR04, US04, AC04 | UC01/02, tab 08–09, [chọn giờ](../src/src/components/TimeSlots.jsx) | [guard_appointment_slot](../src/supabase/phase4.sql) khóa ngày, giờ khi ghi appointments. [Phase 6](../src/supabase/phase6.sql) kiểm tra thêm chủ lịch | KT02–04, D2. Lần chạy cục bộ từ 3 lịch thêm đúng 1 trong 2 yêu cầu, lượt còn lại SLOT_FULL |
| Q5, Q10, chậm cập nhật khi đổi lịch → FR05/06, US05, AC05 | UC03, tab 11–12, [thành viên](../src/src/pages/Member.jsx), [quản trị](../src/src/components/AdminPanel.jsx) | [edit_appointment, staff_cancel_appointment](../src/supabase/phase4.sql), [admin_reschedule_appointment](../src/supabase/phase6.sql). UPDATE cùng mã lịch | KT05–06, D3. Thử đổi từ 09:30 sang 09:00 đã đầy trong log mới giữ nguyên 09:30. KT05 của báo cáo dùng bộ giờ khác |
| Q5, khách vắng → FR06 | UC04, tab 08 và 12 | [mark_appointment_no_show](../src/supabase/phase9.sql) yêu cầu nhân sự thao tác trên lịch confirmed | KT07, từ chối ở +24:59, chấp nhận từ +25:00, không cộng điểm |
| Q6, Q11 và quyết định nhắc sát giờ → FR08, US06–08 | UC05/06, tab 14–15, [chuông](../src/src/components/NotificationBell.jsx) | [Hàm ngày](../src/supabase/phase7.sql) và [hàm sát giờ](../src/supabase/phase9.sql) ghi notifications, [Edge Function](../src/supabase/functions/send-notification/index.ts) xử lý đăng ký thiết bị | KT09–14. Phân biệt tin trong hệ thống với tin đã đến điện thoại |
| Quản lý tài khoản → FR07, US09, AC09 | UC07, tab 10 và 12, [xác nhận](../src/src/components/DeleteAccount.jsx) | [Phase 8](../src/supabase/phase8.sql) khóa và kiểm tra lịch còn mở trước khi xóa | KT15–16. Không xóa lịch khách vãng lai theo số điện thoại |

Đối chiếu [báo cáo](Bao_Cao_Cuoi_Ky.pdf) mục 3.7, 3.9.1, 3.12. Hai yêu cầu chính cần bảo vệ là US04 và US05. Mốc 25 phút và nhắc trước 15 phút là quyết định triển khai của nhóm, không suy ra trực tiếp từ Q11.

## Hai tuyến kiểm tra nhanh khi bảo vệ

* **FR04, US04.** Sau khi [giao diện đọc giờ](../src/src/lib/slots.js) trả về còn một chỗ, hai khách gửi lịch. [API01 và API04](API_Test_Report.md) chuyển tới bảng appointments và hàm kiểm tra. [KT27](Test_Report_v1.md) có [log](evidence/postgres.txt) xác nhận bốn lịch cuối. [Ảnh xử lý xung đột](screenshots/Slot_race_390.png) cho thấy phản hồi với người bị từ chối. Tái hiện bằng [D2](Demo_Scenarios.md).
* **FR05/06, US05.** [API03, API06 và API07](API_Test_Report.md) dùng mã lịch thay vì tạo mới. Xem [KT05–06, KT28 và KT30](Test_Report_v1.md) và [kịch bản SQL](evidence/verify_db.cjs) để phân biệt khách sửa, quản trị đổi hộ và nhân sự hủy. [D3](Demo_Scenarios.md) cần cho thấy giờ cũ còn sau lần lỗi và lý do hiển thị cho khách sau khi hủy.

Bản ghi hình sẽ bổ sung riêng. Các liên kết trên dẫn đến hình thử, dữ liệu và kịch bản có thể kiểm tra hiện tại.
