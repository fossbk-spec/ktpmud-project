# Kiểm tra hợp đồng API

[OpenAPI](openapi.json) mô tả tám thao tác qua /rest/v1. Dùng POST vì một thao tác tạo bản ghi và các thao tác còn lại là RPC nhận đối số JSON. Chỉ lấy tập mốc bị chặn của một ngày nên không phân trang. Các bên dùng tên hàm và chữ ký được quản lý bằng migration. Khi thay đổi không tương thích cần duy trì phiên bản cũ trong thời gian chuyển đổi.

## Kiểm tra trên Supabase thử

Chỉ thực hiện ở môi trường thử với tài khoản giả. Xem tab Network của trình duyệt khi dùng D1–D3. Ghi phương thức, đường dẫn, HTTP status và phản hồi đã loại định danh. Không xuất HAR còn cookie, API key, access token, mật khẩu hay số điện thoại.

| Ca | Dữ liệu trước khi gọi | Kỳ vọng và cách xác minh |
|---|---|---|
| API01 POST /appointments | Mốc tương lai còn chỗ, ví dụ trong hợp đồng | 201 khi gửi với Prefer return=minimal. Kiểm tra pending trong giao diện nhân sự. Thử mốc đã đủ bốn chỗ để nhận SLOT_FULL |
| API02 POST /rpc/confirm_appointment | Đăng nhập nhân sự, thay aid bằng mã nhận từ danh sách thử | Duyệt một lần, trả về rỗng, lịch thành confirmed. Gọi lại nhận lỗi nghiệp vụ. Tài khoản khách không có quyền duyệt |
| API03 POST /rpc/edit_appointment | Thành viên tự đặt lịch, dùng phiên chính chủ | Đổi tới giờ đầy nhận SLOT_FULL, đọc lại giờ cũ. Đổi tới giờ trống nhận 204 và lịch quay lại pending |
| API04 POST /rpc/appointment_slot_blocks | Mốc có lịch thuộc tài khoản đang đăng nhập | So sánh truy vấn khách vãng lai và chính chủ. Không trả danh tính người khác |

[Log SQL](evidence/postgres.txt) xác nhận các ràng buộc ở lớp cơ sở dữ liệu. [Log Deno](evidence/deno.txt) dùng yêu cầu HTTP mô phỏng với hai Edge Function. Chưa có nhật ký HTTP thực đo của bốn ca PostgREST trên. Hợp đồng ghi mã dự kiến. Hàm PL/pgSQL có thể trả ngoại lệ P0001 kể cả khi lý do nghiệp vụ là thiếu quyền.

## Kết quả kiểm tra hợp đồng ngày 19/12/2026

Từ thư mục src, chạy `npm ci` và `node tests/api_contract.mjs`. [Kịch bản](../src/tests/api_contract.mjs) lấy ví dụ từ đặc tả, dùng Supabase JS phát yêu cầu vào fetch giả. [Log](evidence/contracts.txt) ghi 8/8 yêu cầu đúng phương thức, địa chỉ tương đối và dữ liệu mẫu. Mã 200, 201 và 204 là phản hồi được thiết lập trong phép thử.

| Bổ sung | Điều kiện nghiệp vụ cần đối chiếu ở SQL | Kiểu kiểm tra |
|---|---|---|
| API05 cancel_appointment | Chủ lịch tự hủy, kiểm tra cả giới hạn thời gian của giao diện và máy chủ | Đã thử hợp đồng. Còn cần đối chiếu ngưỡng |
| API06 staff_cancel_appointment | Nhân sự phải ghi lý do có nội dung | Đã thử hợp đồng và kiểm tra lý do ở SQL |
| API07 admin_reschedule_appointment | Gửi kèm trạng thái, ngày, giờ cũ. Không mất lịch khi mốc đích đã đầy | Đã thử hợp đồng và hoàn tác ở SQL |
| API08 mark_appointment_no_show | Lịch đã duyệt, đúng phiên bản, đủ 25 phút, nhân sự thao tác | Đã thử hợp đồng, biên ở SQL và [giao diện](UI_Test_Report.md) |

Không suy ra mã HTTP thực tế từ ngoại lệ trong PostgreSQL. Khi kiểm tra qua cổng thật, thử thêm phiên hết hạn, tài khoản khác chủ và yêu cầu lặp. Chỉ giữ phản hồi đã ẩn định danh.

## Lý do thiết kế ba thao tác trọng tâm

1. **Xem giờ bị chặn.** [slots.js](../src/src/lib/slots.js) truyền ngày và mã lịch đang sửa vào appointment_slot_blocks. Hàm trả tập mốc để dựng giao diện mà không tiết lộ danh sách bệnh nhân. Yêu cầu đọc có thể lặp. Phản hồi 200 tại thời điểm tra cứu chưa giữ chỗ. Cơ sở dữ liệu cần kiểm tra lại khi ghi.
2. **Tạo yêu cầu.** [Booking.jsx](../src/src/pages/Booking.jsx) tạo tài nguyên bằng POST vào appointments. [Schema](../src/supabase/setup.sql) và [các ràng buộc](../src/supabase/phase6.sql) tách khách vãng lai có user_id rỗng khỏi tài khoản đăng nhập. Khi thành công với return=minimal, giao diện chỉ cần biết đã tiếp nhận. Không nên tự động gửi lại nếu mất phản hồi vì khách vãng lai chưa có khóa chống lặp. Khi SLOT_FULL, tải lại giờ và giữ thông tin đã nhập.
3. **Xác nhận.** [AdminPanel.jsx](../src/src/components/AdminPanel.jsx) gửi mã lịch vào [confirm_appointment](../src/supabase/phase4.sql). Máy chủ kiểm tra quyền nhân sự và trạng thái chờ trong cùng lần cập nhật. Chọn RPC để giới hạn thao tác thay cho quyền sửa tùy ý. Lần đầu kỳ vọng 204. Gọi lại không tạo thêm lịch và có thể trả lỗi nghiệp vụ. Khi phiên không hợp lệ cần đăng nhập lại, khi không đủ quyền phải dừng thao tác.

Các lỗi đầu vào, ngoại lệ nghiệp vụ và từ chối quyền ở cổng API cần phân biệt bằng HTTP status và trường code/message. Không mặc định mọi P0001 là lỗi hết chỗ. [Mã truy cập sửa lịch](../src/src/pages/Member.jsx) và [SQL nghiệp vụ](../src/supabase/phase4.sql) là hai đầu tích hợp trực tiếp qua SDK. Ứng dụng không có lớp controller riêng.
