# Thiết kế cơ sở dữ liệu và kiểm chứng

Mở [ktpm.drawio](ktpm.drawio) để xem ERD. Đối chiếu [schema ban đầu](../src/supabase/setup.sql), các [migration](../src/supabase) theo hướng dẫn trong [README](../README.md) và [SQL mẫu](../src/supabase/sample.sql). Chỉ dùng mẫu trên cơ sở thử biệt lập.

## Từ điển dữ liệu đến Phase 9

| Bảng | Khóa và thuộc tính | Ý nghĩa, ràng buộc |
| --- | --- | --- |
| auth.users | id kiểu UUID, email và dữ liệu xác thực do Supabase quản lý. | Là gốc định danh. Hồ sơ ứng dụng dùng cùng mã tài khoản. |
| profiles | id vừa là PK vừa là FK, full_name, phone, email, role, points. | Mỗi tài khoản có tối đa một hồ sơ. Vai trò gồm customer, subadmin và admin. Số dư điểm là số nguyên. |
| appointments | id, user_id, name, phone, service, appt_date, appt_time, note, status. | Ngày dùng kiểu date. Giờ lưu dạng HH:mm. Dịch vụ là văn bản. Mã chủ lịch được phép trống. |
| appointments (kết quả) | amount, points_awarded, cancellation_reason, call_result. | Tiền tính theo đồng. Lý do gắn với ca hủy. Cột kết quả gọi được giữ để tra cứu dữ liệu cũ. |
| vouchers | id, user_id, code, percent, used, created_at. | Một tài khoản có thể nhận nhiều mã. Mỗi mã là duy nhất và có cờ ghi nhận sử dụng. |
| notifications | id, user_id, appointment_id, kind, staff_only, reminder_day, appointment_start, is_read. | Bản tin ngày dùng reminder_day. Tin reminder_15m lưu giờ hẹn có múi giờ, duy nhất theo mã lịch và giờ hẹn. |
| push_subscriptions | id, user_id, endpoint, p256dh, auth, created_at. | Một tài khoản có thể đăng ký nhiều trình duyệt. Địa chỉ nhận duy nhất. Khóa thiết bị không hiển thị công khai. |

| Bảng | Kiểu và ràng buộc cần đối chiếu |
|---|---|
| [profiles](../src/supabase/setup.sql) | id UUID PK tham chiếu auth.users, full_name text, phone text unique, email text, role text có CHECK, points int, created_at timestamptz |
| [appointments](../src/supabase/phase4.sql) | id UUID PK, user_id UUID FK cho phép NULL, name/phone/service/appt_time text bắt buộc, appt_date date, status text, note/cancellation_reason/call_result text có thể trống, amount bigint, points_awarded int, created_at timestamptz |
| [vouchers](../src/supabase/phase2.sql) | id UUID PK, user_id UUID FK, code text unique, percent int, used bool, created_at timestamptz |
| [notifications](../src/supabase/phase9.sql) | id UUID PK, user_id UUID FK bắt buộc, appointment_id UUID FK tùy chọn, kind/title/message text, staff_only/is_read bool, reminder_day date, created_at/push_attempted_at/appointment_start timestamptz |
| [push_subscriptions](../src/supabase/phase5.sql) | id UUID PK, user_id UUID FK, endpoint text unique, p256dh và auth text có ràng buộc, created_at timestamptz. Không xuất giá trị thật |

Một người dùng có thể có nhiều lịch. Lịch vãng lai không cần hồ sơ. Không dùng số điện thoại làm khóa ngoại. [Xóa tài khoản](../src/supabase/phase8.sql) chặn lịch còn mở, xóa liên kết và thông tin cá nhân của lịch đã đóng, giữ dữ liệu nghiệp vụ. Xóa chủ tài khoản kéo theo hồ sơ, voucher, tin và đăng ký thiết bị. Cột call_result giữ tương thích lịch sử, không còn dùng để lập danh sách gọi.

## Vì sao lịch có thể không gắn tài khoản

Quan hệ hồ sơ và lịch là một–nhiều. Mỗi lịch gắn với tối đa một tài khoản qua user_id. Buộc mọi lịch có tài khoản sẽ loại mất lượt khách nhờ nhân sự nhập hộ. Nối bằng số điện thoại dễ gán nhầm khi cùng gia đình dùng chung số. Khóa ngoại và điều kiện kiểm tra chủ lịch giúp tách quyền xem khỏi thông tin liên hệ.

Tên, điện thoại và dịch vụ trên lịch phản ánh yêu cầu tại lúc đặt. Không dùng chúng để đồng bộ ngược vào hồ sơ khách. Khi xóa tài khoản đủ điều kiện, giữ giao dịch đã đóng sau khi gỡ nhận diện theo Phase 8. Các thông báo và đăng ký thiết bị phải đi theo tài khoản tương ứng. Dữ liệu thử ở KT32 kiểm tra cả lịch vãng lai có số trùng nhằm tránh xử lý nhầm.

## Ghi lịch và bảo toàn dữ liệu

[Phase 4](../src/supabase/phase4.sql) kiểm tra mốc hợp lệ và thời gian tương lai theo giờ Việt Nam. Hàm giữ khóa pg_advisory_xact_lock theo ngày và mốc giờ trong giao dịch READ COMMITTED. Chỉ pending, confirmed chiếm chỗ. Index một phần appointments_active_slot hỗ trợ tra ngày và giờ. [Phase 6](../src/supabase/phase6.sql) kiểm tra trùng theo tài khoản, không gộp khách vãng lai bằng số điện thoại. Khi đổi lịch, UPDATE thất bại bị hoàn tác. Trường expected_date, expected_time, expected_status giúp chặn thao tác đổi hộ từ dữ liệu cũ.

Thành viên dùng RPC để sửa lịch của mình. Admin đổi hộ, nhân sự xác nhận và hủy có lý do. Phần tự hủy vẫn cần chuẩn hóa điều kiện thời gian giữa UI và SQL. [Phase 9](../src/supabase/phase9.sql) là phiên bản thay thế hàm ghi vắng, nhân sự phải thao tác sau ít nhất 25 phút. Chạy Cron mỗi 5 phút để tìm ca đã duyệt còn trên 0 và tối đa 15 phút, bỏ khách vãng lai. Mốc 15 phút là cửa sổ tạo tin, không phải cam kết giao đúng giây.

## Kiểm tra kế hoạch thực thi

Khi xác minh mốc còn chỗ, truy vấn lọc lịch đang mở theo ngày và giờ. [Kịch bản thử](evidence/verify_db.cjs) dùng EXPLAIN ANALYZE với BUFFERS. Trong [lượt đo](evidence/postgres.txt), PostgreSQL chọn Index Only Scan trên appointments_active_slot và trả bốn hàng cho phép đếm. Heap Fetches bằng 4 nên vẫn có kiểm tra bản ghi trong bảng. Thời gian thực thi 0,021 ms chỉ mô tả tập giả nhỏ trong bộ nhớ.

Để đánh giá quy mô lớn, cần dữ liệu thử có tỷ lệ lịch đóng tương tự thực tế, cập nhật thống kê và so sánh kế hoạch trên cùng tập truy vấn. Theo dõi thời gian chờ khóa riêng khi nhiều người cùng gửi một mốc. Chỉ mục hỗ trợ đọc. Ràng buộc và khóa trong giao dịch mới quyết định có được ghi hay không.

## Phục hồi và giới hạn

Phương án đề xuất là sao lưu trước migration, mã hóa bản sao, giới hạn người truy cập và khôi phục thử vào môi trường biệt lập. Tắt nguồn gửi tin thật trong môi trường phục hồi. Đối chiếu số bản ghi, khóa ngoại, vai trò, RLS và múi giờ. Thử D1–D3 trước khi mở dịch vụ, kiểm tra mỗi Cron chỉ có một job. Chưa có biên bản diễn tập phục hồi, chưa có benchmark tải production.
