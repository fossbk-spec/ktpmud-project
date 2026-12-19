# Cài PWA và thông báo cho Nha khoa Ngọc Diệu

Hướng dẫn cấu hình cho Phase 5–7. Tiếp tục cài Phase 8–9 theo README của nhóm. Code nằm trong dự án nhakhoa. Phần Supabase bên dưới cần tài khoản quản trị đúng dự án. Tệp này hướng dẫn cấu hình, chưa xác nhận triển khai. Nên chạy trên môi trường thử trước, dùng dữ liệu giả và thiết bị của nhóm.

## Nâng cấp từ Phase 6 lên bản tin lịch khám 07:30

1. Cập nhật frontend để khi bấm tin, nhân sự mở đúng ngày và xem lịch theo thứ tự giờ khám.
2. Mở Edge Functions → send-notification → Code. Thay nội dung index.ts bằng [mã mới](functions/send-notification/index.ts) và triển khai lại hàm hiện có. Giữ nguyên secrets và webhook INSERT trên notifications.
3. Chạy [phase7.sql](phase7.sql) một lần trong SQL Editor sau khi đã có [phase6.sql](phase6.sql). Migration không phát tin thử. Không chạy lại Phase 5 vì sẽ ghi đè hàm mới.
4. Kiểm tra job hiện có bằng truy vấn dưới đây. Nếu từng chỉnh giờ tạm thời, đặt lại lịch UTC về `30 0 * * *`. Không tạo thêm job.

```sql
select jobname, schedule, active, command from cron.job where jobname='ngoc-dieu-0730';
select kind, count(*) as so_tin, count(push_attempted_at) as da_nhan_xu_ly
from public.notifications
where reminder_day=(now() at time zone 'Asia/Ho_Chi_Minh')::date
  and kind in ('daily_schedule','reminder')
group by kind;
```

Tin tổng hợp ghi số lượng tại lúc chạy. Bấm vào tin để xem lịch hiện tại của ngày đó, kể cả khi mở lại vào hôm sau. Tab Còn hiệu lực gồm lịch chờ và đã xác nhận. Tab Tất cả bao gồm cả lịch đã đóng. Xem tất cả lịch bên cạnh tiêu đề sẽ bỏ giới hạn ngày. Không hiển thị thông tin cá nhân của khách trên màn hình khóa.

## 1. Kiểm tra dự án và cài cơ sở dữ liệu

1. Mở [Supabase Dashboard](https://supabase.com/dashboard). Chọn project trùng phần tên máy chủ trong VITE_SUPABASE_URL ở .env.local. Không đăng khóa lên chat hoặc GitHub.
2. Với CSDL mới có Phase 4, chạy lần lượt [phase5.sql](phase5.sql), [phase6.sql](phase6.sql), [phase7.sql](phase7.sql). Chỉ chạy các bước còn thiếu theo thứ tự.
3. Mở Table Editor. Cần thấy public.notifications và public.push_subscriptions. Dữ liệu call_result cũ được giữ để tra cứu. Phase 7 gỡ quyền ghi kết quả gọi qua RPC của ứng dụng.
4. Nếu cần xác minh, chạy truy vấn chỉ đọc này trong SQL Editor.

```sql
select to_regclass('public.notifications') as inbox,
       to_regclass('public.push_subscriptions') as devices,
       to_regprocedure('public.clinic_daily_reminders()') as daily;
```

Cả ba giá trị cần khác NULL. Sau bước này, khi dùng frontend mới, chuông có thể đọc tin trong web ngay cả khi chưa cấu hình gửi đẩy. Tin mới phát sinh từ sự kiện sau khi cài. Khách vãng lai không có hộp tin.

## 2. Thêm bốn biến bí mật của Edge Function

Người quản trị tạo tệp push.env riêng ngoài Git. Tệp này ở ngoài Git. Mở bằng Notepad, giữ riêng trên máy. Nếu cần tạo ở một máy hoàn toàn mới, có thể chạy `node scripts/prepare-push.mjs` từ thư mục gốc. Khi chuyển máy cho cùng hệ thống, dùng lại bộ khóa đã cài. Tạo bộ VAPID mới có thể buộc thiết bị đăng ký lại.

1. Trong Supabase, mở **Edge Functions → Secrets**. Xem [tài liệu lưu secrets](https://supabase.com/docs/guides/functions/secrets).
2. Dùng tính năng nhập từ tệp .env hoặc chép từng cặp tên và giá trị từ push.env. Nhấn Save. Nếu giao diện chỉ có hai ô, ô Name là phần trước dấu bằng, ô Value là phần sau.
3. Kiểm tra đủ bốn tên dưới đây.

| Tên | Dùng để làm gì |
|---|---|
| VAPID_SUBJECT | Địa chỉ liên hệ kỹ thuật dạng mailto, mặc định lấy email liên hệ ở chân trang. Có thể đổi sang địa chỉ do phòng khám quản lý trước khi nhập. |
| VAPID_PUBLIC_KEY | Khóa công khai mà trình duyệt dùng khi đăng ký. |
| VAPID_PRIVATE_KEY | Khóa ký chỉ dùng trên máy chủ. |
| PUSH_HOOK_TOKEN | Mã xác thực riêng giữa webhook và Edge Function. Dùng lại đúng giá trị này ở bước 4. |

Supabase cung cấp URL và khóa máy chủ trong môi trường Edge Function. Không đưa khóa service_role, khóa riêng hoặc token webhook vào bất kỳ biến VITE_ nào. Không chụp tệp push.env trong slide. Nếu tệp lộ, thay token, thay khóa bị lộ và đăng ký lại các thiết bị liên quan.

## 3. Triển khai hàm send-notification

1. **Edge Functions → Deploy a new function → Via Editor**. Đặt tên chính xác `send-notification`. Xem [hướng dẫn tạo hàm qua Dashboard](https://supabase.com/docs/guides/functions/quickstart-dashboard).
2. Mở [index.ts](functions/send-notification/index.ts), sao chép toàn bộ nội dung sang index.ts trong trình soạn thảo và chọn Deploy. Không dán index_test.ts. Các thư viện được nhập trực tiếp bằng npm trong file.
3. Trong cấu hình của **riêng** hàm send-notification, tắt **Verify JWT** hoặc **Verify JWT with legacy secret** rồi lưu. Hàm kiểm tra POST bằng header x-hook-token riêng. Nếu triển khai bằng CLI, [config.toml](config.toml) đã khai báo verify_jwt=false. Không tắt xác thực cho hàm khác.
4. Sao chép URL Invoke của hàm, dạng `https://<project-ref>.supabase.co/functions/v1/send-notification`. Mở bằng trình duyệt. Phản hồi mong đợi là JSON có publicKey khác null, không gồm khóa riêng. Nếu trả 401 cho GET, kiểm tra lại bước 3. Nếu publicKey là null, kiểm tra lại bốn Secrets.

## 4. Nối thông báo trong CSDL với thiết bị

Mở **Database → Webhooks** hoặc **Integrations → Database Webhooks**. Bật Database Webhooks nếu chưa bật, sau đó chọn Create a new hook. [Tài liệu Database Webhooks](https://supabase.com/docs/guides/database/webhooks) mô tả cơ chế chạy nền.

| Mục | Giá trị |
|---|---|
| Name | ngoc-dieu-notifications |
| Schema | public |
| Table | notifications |
| Events | Chỉ chọn INSERT. Không chọn UPDATE hoặc DELETE. |
| Type | HTTP Request |
| Method | POST |
| URL | URL đầy đủ của send-notification ở bước 3 |
| Timeout | 10000 ms trên giao diện đã sử dụng |
| HTTP Header 1 | Content-Type = application/json |
| HTTP Header 2 | x-hook-token = giá trị PUSH_HOOK_TOKEN ở bước 2 |

Giữ payload sự kiện INSERT mặc định để hàm nhận đủ type, schema, table và record.id. Dùng HTTP Request để đặt header riêng. Không chọn bảng appointments. Không thêm token vào URL. Chỉ tạo một webhook. Lưu bằng Create webhook.

## 5. Bật nhắc hẹn buổi sáng

1. Trong **Integrations → Cron**, bật Supabase Cron (pg_cron). Xem [Supabase Cron](https://supabase.com/docs/guides/cron).
2. Chỉ khi chưa có job, chạy [phase5_cron.sql](phase5_cron.sql). Job ngoc-dieu-0730 chạy 00:30 UTC tức 07:30 giờ Việt Nam với cấu hình Cron mặc định UTC. Nếu đã tùy chỉnh múi giờ của pg_cron, đối chiếu lịch chạy tiếp theo trong Dashboard.
3. Kiểm tra Jobs có một dòng active. Mỗi admin và subadmin nhận một bản tin daily_schedule mỗi ngày, kể cả khi trống lịch. Bản tin tính cả khách vãng lai và thành viên. Không tính lịch đã hủy, hoàn tất hoặc không đến.
4. Tin riêng reminder chỉ gửi cho chủ tài khoản có lịch đã xác nhận trong ngày và chưa tới giờ. Lịch thêm sau 07:30 sẽ hiện trong danh sách khi tải lại. Cron không tự gửi bù sau giờ chạy.

## 6. Mở bản web mới và cài trên điện thoại

- Trên máy tính, từ thư mục nhakhoa chạy `npm.cmd run dev`, mở địa chỉ localhost do Vite hiển thị. Kiểm tra biểu mẫu và chuông. Không dùng localhost trên điện thoại để truy cập máy tính.
- Để thử đẩy trên điện thoại cần bản frontend mới được phục vụ qua HTTPS. Trong dự án Vercel dùng đúng VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY. Có thể dùng bản Preview được duyệt trước khi đưa lên production. Nếu đã có Vercel CLI và có quyền triển khai, lệnh `vercel` tạo bản Preview. Bước này đưa mã lên dịch vụ bên ngoài, phiên làm việc này chưa thực hiện. Không dùng HTTP qua IP LAN để kết luận Push bị lỗi.
- Mở /manifest.webmanifest và /sw.js trên URL mới. Cần thấy nội dung đúng định dạng, không phải HTML. Vào DevTools → Application để kiểm tra Manifest và trạng thái Service Worker.
- Trên Android, mở bằng Chrome hoặc Edge, chọn Cài ứng dụng. Nếu chưa có hộp thoại tự động, xem hướng dẫn trong menu của trình duyệt. Đóng bằng Để sau sẽ hoãn gợi ý 7 ngày trên trình duyệt đó. Có thể vào chân trang chọn Cài ứng dụng để xem lại ngay.
- Trên iPhone hoặc iPad từ 16.4, mở bằng Safari → Chia sẻ → Thêm vào Màn hình chính → Thêm. Mở từ biểu tượng mới. Xem [điều kiện Web Push trên iOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/).
- Đăng nhập, bấm chuông → Bật thông báo → Cho phép. Thực hiện riêng trên từng thiết bị. Đăng xuất sẽ cố gỡ đăng ký của trình duyệt này. Thiết bị đã từ chối cần mở cài đặt trình duyệt hoặc hệ điều hành để cấp lại.
- Chỉ theo dõi thông báo khi có mạng. Ứng dụng không cho đặt lịch ngoại tuyến và không lưu cache dữ liệu lịch khám.

## 7. Kiểm tra đầu cuối bằng hai tài khoản thử

Chỉ dùng môi trường và tài khoản được phép nhận tin thử. Khi webhook chạy, thay đổi lịch có thể gửi thông báo thật cho nhân sự đang đăng ký.

| Thao tác | Mong đợi |
|---|---|
| A đăng nhập tài khoản nhân viên trên điện thoại, bật thông báo, đóng app. B đăng nhập thành viên trên máy khác và tạo lịch. | A nhận một tin. Bấm tin mở đúng lịch qua đăng nhập. Không có tên, SĐT, dịch vụ hoặc lý do trên màn hình khóa. |
| B đổi lịch hoặc hủy trước giờ khám. | Nhân sự nhận cập nhật, lịch và số chỗ thay đổi đúng. |
| A xác nhận hoặc hủy lịch của B kèm lý do. | B nhận tin nếu bật Push. Xem được trạng thái và lý do sau đăng nhập. |
| Từ chối quyền hoặc tắt thông báo trên máy. | Vẫn có tin trong chuông. Cập nhật khi mở lại trang hoặc sau khoảng 30 giây. |
| Hạ vai trò phó quản trị về thành viên. | Không đọc được tin nội bộ theo RLS. Hàm gửi kiểm tra lại quyền trước khi gửi tin nội bộ. |
| Ngày trống, ngày chỉ có lịch chờ, ngày có nhiều trạng thái. | Trên môi trường thử, chạy `select public.clinic_daily_reminders();` hai lần để kiểm tra mỗi nhân sự chỉ nhận một bản tin mỗi ngày. Thử từng kịch bản với bộ dữ liệu độc lập. Hàm có thể gửi tin thật cho nhiều người, tránh chạy thử trên hệ thống có khách thật. |

### Khi xảy ra lỗi

| Dấu hiệu | Điểm cần kiểm tra |
|---|---|
| Chuông báo chưa tải được | Phase 5 đã chạy đúng dự án chưa, đăng nhập đúng tài khoản chưa. Xem thông báo lỗi SQL và quyền RLS. |
| Không hiện nút bật | HTTPS, trình duyệt có PushManager và Service Worker, trên iOS mở từ màn hình chính. |
| Bật xong nhưng không nhận tin | Kiểm tra số dòng ở push_subscriptions và notifications, không chụp endpoint hoặc khóa. Xem Edge Functions → Invocations và Logs. |
| POST báo 401 | Kiểm tra Verify JWT của hàm và x-hook-token có trùng PUSH_HOOK_TOKEN, không có chuỗi Bearer. |
| Có tin nhưng push_attempted_at trống | Kiểm tra webhook INSERT, URL và lịch sử gọi. Tin đã đọc trước khi hàm xử lý có thể được bỏ qua. |
| POST báo 502 hoặc expired | Kiểm tra khóa VAPID và thiết bị. Endpoint hết hiệu lực 404/410 được gỡ. Tắt rồi bật lại trên thiết bị. |
| Nhận phản hồi accepted nhưng chưa thấy tin | Kiểm tra chế độ tập trung, quyền hệ điều hành, kết nối và cài đặt pin. Dịch vụ đẩy tiếp nhận chưa chứng minh người dùng đã đọc. |

Mỗi tin được đánh dấu lần gửi để tránh webhook lặp. Bản này chưa tự gửi lại sau lỗi mạng. Tin còn trong hộp thư nếu đã ghi thành công. Muốn tạm dừng đẩy, tắt webhook. Muốn dừng nhắc theo giờ, tắt job Cron. Không xóa bảng lịch hẹn.
