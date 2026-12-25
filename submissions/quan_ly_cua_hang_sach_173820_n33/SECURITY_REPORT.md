# Báo cáo đánh giá bảo mật – PinkBook Manager

- **Dự án:** PinkBook Manager – Nhóm 33
- **Phạm vi:** Mã nguồn backend và kiểm thử nằm trong thư mục `src/` của nhánh nộp bài.
- **Mục đích:** Nhận diện rủi ro bảo mật đáng chú ý, ghi nhận biện pháp hiện có và nêu phần cần khắc phục/kiểm thử thêm.
- **Giới hạn:** Đây là đánh giá rà soát mã nguồn, không phải kiểm thử xâm nhập độc lập hay chứng nhận an toàn. Các mục “đã có trong mã nguồn” không đồng nghĩa đã được kiểm thử đầy đủ trên môi trường triển khai.

## 1. Kết luận và rủi ro lớn nhất

**Rủi ro ưu tiên cao nhất: tài khoản chủ cửa hàng có thể được khởi tạo với mật khẩu mặc định yếu và thông tin đăng nhập bị ghi ra log/tệp văn bản.**

Trong `src/server/seed.js`, khi không truyền mật khẩu qua tham số hoặc biến môi trường `OWNER_PASSWORD`, mã nguồn dùng mật khẩu mặc định yếu; đồng thời ghi thông tin tài khoản vào `first-login.txt` và in thông tin đăng nhập ra console. Tệp được tạo với quyền mode `0600`, nhưng quyền này không bảo vệ được thông tin nếu log triển khai bị chia sẻ, tệp bị sao lưu/đọc nhầm, hoặc mật khẩu mặc định vẫn được sử dụng. Đây là rủi ro có thể dẫn đến chiếm quyền chủ cửa hàng, xem/sửa dữ liệu sách, khách hàng, đơn hàng, kho và tài khoản nhân viên.

**Mức độ đánh giá:** Cao (High), cần xử lý trước khi đưa hệ thống vào sử dụng với dữ liệu thật. Mức độ là đánh giá định tính theo quyền của tài khoản bị ảnh hưởng và khả năng lộ thông tin; chưa phải kết quả khai thác thực tế.

### Minh chứng mã nguồn

| Mã | Vị trí | Nội dung quan sát được |
|---|---|---|
| SEC-01 | [src/server/seed.js](src/server/seed.js) – hàm `initialize()` | Có giá trị mật khẩu dự phòng khi không cấu hình `OWNER_PASSWORD`; ghi thông tin đăng nhập vào `first-login.txt`; in thông tin đăng nhập ra console. |
| SEC-02 | [src/server/index.js](src/server/index.js) – khởi tạo ứng dụng | Gọi `initialize(db, { credentialDir: root })`, vì vậy luồng khởi tạo server mặc định sử dụng thư mục dữ liệu để lưu tệp thông tin đăng nhập. |
| SEC-03 | [src/server/security.js](src/server/security.js) – `hashPassword()`, `verifyPassword()` | Mật khẩu được băm bằng scrypt với salt ngẫu nhiên; đây là biện pháp bảo vệ mật khẩu trong cơ sở dữ liệu, nhưng không loại bỏ rủi ro mật khẩu mặc định/log rõ. |
| SEC-04 | [src/server/app.js](src/server/app.js) – route `/api/login` | Đăng nhập tạo session token ngẫu nhiên, lưu digest của token trong DB và đặt cookie HttpOnly, SameSite Strict; Secure phụ thuộc cấu hình `COOKIE_SECURE=1`. |

### Biện pháp khắc phục bắt buộc

1. Bỏ mật khẩu mặc định cố định. Khi chưa có `OWNER_PASSWORD` hoặc mật khẩu được cấp qua cơ chế bootstrap an toàn, ứng dụng phải dừng khởi tạo và yêu cầu cấu hình mật khẩu mạnh.
2. Không in mật khẩu hoặc thông tin đăng nhập ra console/log. Xóa nội dung nhạy cảm khỏi `first-login.txt`; ưu tiên quy trình cấp mật khẩu một lần hoặc thiết lập mật khẩu ngoài băng an toàn.
3. Nếu đã từng triển khai với mật khẩu mặc định hoặc log chứa mật khẩu, đổi mật khẩu chủ cửa hàng ngay, thu hồi toàn bộ session hiện có và kiểm tra quyền truy cập log/tệp dữ liệu.
4. Với môi trường production, bắt buộc bật HTTPS và `COOKIE_SECURE=1`; không dùng cấu hình cookie không Secure trên môi trường công khai.
5. Thêm kiểm thử xác nhận khởi động thất bại khi thiếu mật khẩu bootstrap; xác nhận log không chứa mật khẩu; xác nhận session cũ không còn dùng được sau khi đổi mật khẩu.

**Trạng thái:** Đã xác định qua rà soát mã nguồn; chưa có minh chứng cho thấy các biện pháp khắc phục trên đã được triển khai. Không đánh dấu rủi ro này là đã xử lý cho đến khi có commit sửa và kết quả kiểm thử.

## 2. Các rủi ro khác được nhận diện

| Mã | Rủi ro | Mức độ | Minh chứng / nhận xét | Hành động đề xuất |
|---|---|---|---|---|
| SEC-05 | Mã xác nhận request dùng chuỗi tĩnh | Trung bình | `src/server/app.js` yêu cầu header `x-app-request` có giá trị cố định cho request thay đổi dữ liệu. Giá trị nằm trong mã nguồn nên không phải bí mật và không thay thế xác thực/CSRF protection. | Không coi header này là cơ chế bảo mật. Dựa vào session, kiểm tra quyền ở server; bổ sung CSRF token phù hợp nếu triển khai cookie session và có client khác nguồn. |
| SEC-06 | Rate limit đăng nhập lưu trong bộ nhớ tiến trình | Trung bình | `src/server/app.js` giới hạn số lần gọi theo IP trong Map cục bộ. Bộ đếm mất khi restart và không chia sẻ giữa nhiều instance; chưa có kiểm thử tải/brute-force được ghi nhận. | Dùng rate limiter bền vững/chia sẻ giữa instance, cân nhắc khóa tạm tài khoản và giám sát đăng nhập bất thường; kiểm thử giới hạn thực tế. |
| SEC-07 | Cấu hình cookie phụ thuộc biến môi trường | Trung bình | `src/server/app.js` chỉ bật thuộc tính `Secure` khi `COOKIE_SECURE=1`; `src/.env.example` đặt giá trị mẫu là 0 cho local. | Xác nhận production luôn đặt 1 và chỉ phục vụ qua HTTPS; kiểm tra cookie bằng trình duyệt trên môi trường deploy. |
| SEC-08 | Phân quyền cần kiểm thử âm theo từng action | Trung bình | `src/server/security.js` có các hàm `requireUser`, `permit`, `owner`; `src/server/service.js` sử dụng chúng ở các nhánh nghiệp vụ. Test runtime hiện có kiểm tra một số luồng owner/employee, nhưng chưa chứng minh mọi action đều từ chối đúng vai trò. | Lập ma trận role × action; kiểm thử chưa đăng nhập, employee gọi action owner-only, customer gọi API quản trị và truy cập dữ liệu ngoài phạm vi. |
| SEC-09 | Dữ liệu cá nhân khách hàng và audit log | Trung bình | Backend quản lý số điện thoại, tên, địa chỉ khách hàng; có bảng/luồng audit. Chưa có bằng chứng trong phạm vi rà soát về chính sách lưu giữ, xóa dữ liệu, phân quyền truy cập log và backup mã hóa. | Chỉ dùng dữ liệu tổng hợp trong demo; giới hạn quyền đọc log/backup; xác định thời hạn lưu và quy trình xử lý/xóa dữ liệu cá nhân. |

## 3. Các biện pháp bảo vệ đã thấy trong mã nguồn

- **Băm mật khẩu:** `src/server/security.js` sử dụng scrypt với salt ngẫu nhiên; hàm so sánh dùng `timingSafeEqual`.
- **Session:** `src/server/app.js` tạo token ngẫu nhiên, chỉ lưu digest trong bảng session, kiểm tra thời hạn và trạng thái tài khoản; cookie đặt HttpOnly và SameSite Strict.
- **Phân quyền:** `src/server/security.js` định nghĩa `requireUser()`, `permit()`, `owner()`; `src/server/service.js` gọi kiểm tra quyền trong các nghiệp vụ.
- **Header và giới hạn request:** `src/server/app.js` tắt `X-Powered-By`, đặt `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cache-Control`; giới hạn JSON body 256 KB.
- **Kiểm tra dữ liệu:** `src/server/security.js` có các hàm kiểm tra chuỗi, số nguyên, số điện thoại, email, URL và độ dài mật khẩu.
- **Ghi nhận hoạt động:** `src/server/service.js` có hàm audit ghi actor, action, entity và dữ liệu trước/sau cho các luồng có gọi audit.

Các điểm trên là quan sát mã nguồn, không thay thế kiểm thử bảo mật thực tế.

## 4. Kế hoạch kiểm thử bảo mật và minh chứng cần lưu

| ID | Trường hợp kiểm thử | Kết quả mong đợi | Minh chứng cần lưu | Trạng thái |
|---|---|---|---|---|
| ST-01 | Khởi động production khi chưa cấu hình mật khẩu bootstrap | Ứng dụng từ chối khởi tạo; không tạo tài khoản với mật khẩu mặc định | Log khởi động sau khi sửa | Chưa thực hiện / cần sửa trước |
| ST-02 | Rà soát log và tệp bootstrap | Không xuất hiện mật khẩu/token dạng rõ | Log đã che dữ liệu nhạy cảm; kiểm tra tệp bootstrap | Chưa thực hiện |
| ST-03 | Đăng nhập sai liên tiếp | Bị giới hạn theo chính sách đã cấu hình | HTTP status và log thử nghiệm | Chưa xác minh trên production |
| ST-04 | Gọi API cần đăng nhập khi không có session | Trả về 401 hoặc dữ liệu công khai tối thiểu theo thiết kế | Request/response đã ẩn cookie và dữ liệu cá nhân | Cần bổ sung |
| ST-05 | Nhân viên gọi action chỉ dành cho owner | Trả về 403, dữ liệu không thay đổi | Request/response và kiểm tra DB trước/sau | Cần bổ sung ma trận |
| ST-06 | Khách hàng gọi API quản trị hoặc truy cập dữ liệu người khác | Bị từ chối; không lộ dữ liệu ngoài phạm vi | Request/response và kiểm tra DB | Cần bổ sung |
| ST-07 | Đổi mật khẩu / thu hồi session | Session cũ không còn truy cập được | Log kiểm thử và response | Cần bổ sung |
| ST-08 | Kiểm tra cookie trên HTTPS production | Có HttpOnly, Secure, SameSite phù hợp | Ảnh DevTools đã che giá trị cookie | Cần kiểm tra trên deploy |

**Quy tắc ghi nhận:** Chỉ đổi trạng thái sang PASS sau khi chạy kiểm thử trên commit xác định và lưu log/ảnh thực tế. Không sử dụng ảnh minh họa hoặc tự điền kết quả PASS.

## 5. Quy trình xử lý sự cố đề xuất

1. Tạm khóa tài khoản nghi bị lộ hoặc vô hiệu hóa truy cập hệ thống nếu có dấu hiệu chiếm quyền.
2. Đổi mật khẩu tài khoản chủ cửa hàng từ thiết bị đáng tin cậy; thu hồi session hiện có.
3. Kiểm tra log đăng nhập, audit log, thay đổi tài khoản, đơn hàng và tồn kho trong khoảng thời gian nghi vấn.
4. Sao lưu bằng chứng cần thiết theo quyền truy cập hạn chế; không gửi log chứa mật khẩu, cookie hoặc dữ liệu khách hàng lên nơi công khai.
5. Khắc phục nguyên nhân, triển khai bản sửa và chạy lại các ca kiểm thử liên quan.
6. Ghi nhận thời điểm, phạm vi ảnh hưởng, hành động xử lý và người phụ trách trong biên bản nội bộ.

## 6. Kết luận

Rủi ro cần ưu tiên xử lý là cơ chế khởi tạo tài khoản chủ cửa hàng với mật khẩu dự phòng yếu và việc ghi thông tin đăng nhập ra log/tệp. Dù hệ thống đã có băm mật khẩu, session cookie và kiểm tra vai trò ở backend, các biện pháp này không loại bỏ rủi ro từ thông tin đăng nhập bootstrap bị lộ. Nhóm cần sửa luồng bootstrap, loại bỏ log nhạy cảm, bật cấu hình cookie an toàn trên production và bổ sung kiểm thử âm cho phân quyền trước khi kết luận hệ thống đáp ứng yêu cầu bảo mật.

**Tuyên bố giới hạn:** Báo cáo phản ánh mã nguồn được rà soát tại nhánh nộp bài; không khẳng định hệ thống đã vượt qua kiểm thử xâm nhập, quét lỗ hổng tự động, kiểm thử tải hoặc kiểm toán bảo mật độc lập.
