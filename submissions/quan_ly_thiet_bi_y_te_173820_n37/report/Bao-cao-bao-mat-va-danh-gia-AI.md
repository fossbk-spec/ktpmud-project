# Báo cáo bảo mật và đánh giá AI

**Hệ thống Quản lý thiết bị y tế (CS-9)**

**Nhóm** `173820_n37`

**MSSV** `202414086`, `202414055`, `202414331`

**Phiên bản rà soát** commit `83e9c58`, gồm bản sửa ngày duyệt điều chuyển

**Ngày lập** 09/12/2026

## 1. Phạm vi rà soát

Rà soát tập trung vào đăng nhập và phiên truy cập, quyền theo vai trò và khoa, kiểm tra dữ liệu đầu vào, cách ly tài nguyên qua Gateway và quản lý thông tin cấu hình. Lần chạy lại sau bản sửa điều chuyển đạt 43/43 ca backend, 8/8 ca Gateway và 5/5 ca client trên Windows với múi giờ mặc định. Môi trường kiểm thử dùng dữ liệu giả lập, PostgreSQL tạm và dịch vụ mô phỏng Gateway.

## 2. Kiểm soát bảo mật và bằng chứng

| Nội dung | Cách hệ thống kiểm soát | Kết quả đã kiểm chứng |
|---|---|---|
| Đăng nhập và mật khẩu | Backend kiểm tra thông tin đăng nhập, dùng BCrypt và loại mật khẩu/bản băm khỏi dữ liệu trả về. | Thông tin đăng nhập sai bị từ chối. Kiểm thử tài khoản xác nhận phản hồi và sự kiện đặt lại mật khẩu không chứa mật khẩu/bản băm. |
| Vòng đời phiên | API dùng Bearer token. Backend kiểm tra phiên còn hoạt động, luân chuyển refresh token và thu hồi phiên khi cần. Frontend lưu phiên trong bộ nhớ. | Gửi đồng thời chỉ làm mới phiên một lần ở client. Dùng lại refresh token đã luân chuyển làm phiên bị thu hồi. Đăng xuất và đặt lại mật khẩu chặn token cũ. |
| Phân quyền theo vai trò và khoa | Backend kiểm tra quyền nghiệp vụ và phạm vi dữ liệu theo khoa. Chỉ quản trị có quyền phù hợp được đặt lại mật khẩu cho tài khoản khác. | Nhân viên không đọc được hồ sơ hoặc lịch sử của khoa ngoài phạm vi và không duyệt được nghiệp vụ vượt quyền. Kiểm tra quyền nhận thiết bị ở khoa đích đạt trong lần chạy lại với múi giờ mặc định. |
| Kiểm tra đầu vào và toàn vẹn dữ liệu | Truy vấn nhận tham số, phiên bản bản ghi phát hiện cập nhật cũ, giao dịch đảm bảo các cập nhật liên quan thực hiện cùng nhau. | Tìm kiếm xử lý ký tự đặc biệt như dữ liệu. Dữ liệu phiếu sai bị từ chối. Cấp cạnh tranh không làm âm tồn, thao tác lặp không ghi trùng, giao dịch lỗi không lưu dở dang. |
| Gateway, CORS và tài nguyên nội bộ | Gateway giới hạn tuyến và tài nguyên tĩnh được phép chuyển tiếp. CORS dùng danh sách origin cấu hình. Cấu hình cloud tắt Swagger/OpenAPI của backend. | Ca tích hợp xác nhận Gateway không chuyển tiếp các yêu cầu đọc tệp cấu hình, tài nguyên riêng và các điểm quản trị nội bộ đã kiểm tra. Cookie không được dùng chung. Lỗi kết nối upstream trả `502` với thông báo chung. Backend chấp nhận origin local được phép và từ chối origin ngoài danh sách. |
| Thông tin bí mật và dữ liệu mẫu | Cấu hình nhạy cảm được cấp qua môi trường và tệp local nằm ngoài Git. Bộ dữ liệu trình diễn gồm hồ sơ giả lập. | Kiểm tra danh sách file Git và mẫu token/khóa phổ biến trong các file văn bản đã commit ở `2bdc213` không ghi nhận kết quả khớp. Kết quả này chỉ áp dụng cho phạm vi đã rà. |
| Nhật ký nghiệp vụ | Sự kiện nghiệp vụ ghi lại thao tác và đối tượng liên quan ở các luồng đã triển khai. | Ca kiểm thử đối chiếu dấu vết đặt lại mật khẩu, lịch sử sửa chữa, giao nhận thiết bị và nguồn xuất của từng lô vật tư. |

Xem [Test Report v1](Test-Report-v1.md), [kiểm thử Gateway](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/docs/testing/gateway.md) và [kiểm thử đặt lại mật khẩu](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/docs/testing/password-reset-2026-11-18.md).

## 3. Rủi ro và giới hạn còn lại

| Vấn đề | Đánh giá hiện tại | Việc cần xử lý hoặc xác minh |
|---|---|---|
| Tài khoản demo và tài liệu chia sẻ | Bản trình diễn từng dùng chung mật khẩu cho các vai trò. Tài khoản có quyền cao dùng chung làm giảm khả năng quy trách nhiệm, kể cả trên dữ liệu giả lập. | Tách quyền và thông tin đăng nhập demo khi cần chia sẻ, thu hồi/đổi thông tin đã phát hành ngoài phạm vi demo. Rà cả Word, slide, ảnh và video trước khi đưa vào PR công khai. |
| Bí mật trong lịch sử hoặc tệp nhị phân | Lượt rà chỉ kiểm tra các mẫu phổ biến ở commit đối chiếu. Chưa rà toàn bộ lịch sử, fork, tệp đính kèm và cấu hình đang chạy của Render/Neon. | Rà trước khi nộp. Nếu phát hiện thông tin đang có hiệu lực từng bị chia sẻ, thay giá trị ở dịch vụ cấp và xác nhận giá trị cũ đã bị thu hồi. |
| Bề mặt truy cập khi triển khai | Kết quả Gateway là của môi trường local. Thiết lập hạ tầng và URL công khai trực tiếp của backend cần được đánh giá riêng. | Xác minh phạm vi truy cập, giới hạn tần suất đăng nhập và cấu hình cloud trước khi dùng ngoài phạm vi đồ án. |
| Phụ thuộc và kiểm thử bảo mật | Có kiểm thử xác thực, quyền, dữ liệu đầu vào và lỗi Gateway. Chưa có bằng chứng rà lỗ hổng toàn bộ phụ thuộc hoặc đánh giá bảo mật độc lập. | Bổ sung kiểm tra phụ thuộc và theo dõi kết quả cùng phiên bản phát hành. |
| Hiệu năng | Thời lượng Maven/Playwright phản ánh thời gian chạy bộ kiểm thử. Chưa có số đo độ trễ p95, thông lượng hoặc ngưỡng lỗi của ứng dụng dưới tải. | Đo trên dữ liệu giả lập đã cố định và ghi số lượng dữ liệu, mức tải, thời gian chạy, độ trễ và tỷ lệ lỗi. |

Lỗi ngày hiệu lực điều chuyển đã được sửa trong mã nguồn local. Backend dùng ngày hiện tại tại Việt Nam khi kiểm tra phiếu. Ca hồi quy xác nhận phiếu chưa đến ngày bị chặn và đủ điều kiện về ngày từ 00:00 giờ Việt Nam. Lần chạy lại cũng xác nhận các bước duyệt và nhận theo quyền vẫn hoạt động. Chi tiết ở mục 4 của Test Report v1.

## 4. Đánh giá việc dùng AI trong phát triển

Nhóm dùng **Codex** trong quá trình làm đồ án. Phạm vi sản phẩm CS-9 được rà soát gồm các quy tắc nghiệp vụ, truy vấn và biểu đồ thống kê. Phạm vi này không tích hợp mô hình AI/LLM khi người dùng vận hành hệ thống. Vì vậy, phần đánh giá dưới đây tập trung vào chất lượng đầu ra AI tạo trong quá trình phát triển, không có chỉ số mô hình hoặc tập thử prompt của sản phẩm.

| Phần AI hỗ trợ | Cách đối chiếu | Kết quả và giới hạn |
|---|---|---|
| Tổng hợp yêu cầu, viết nháp SRS, backlog và truy vết | So với tài liệu đề bài và mô tả CSDL. Đối chiếu mã FR/US/TC với hành vi có bằng chứng trong Test Report. | Có thể tra từ yêu cầu tới ca kiểm thử. Quy tắc còn cần xác nhận được ghi riêng. Không dùng số bảng hoặc số ca đạt để suy ra mức độ đáp ứng toàn bộ yêu cầu. |
| Phác thảo mã backend, frontend, Gateway và kiểm thử | Dùng phản hồi khi chạy Swagger/ứng dụng, kiểm thử tích hợp trên PostgreSQL, kiểm thử client và Playwright. | Người dùng phát hiện biểu mẫu nhập/cấp kho không chọn được vật tư. Nhóm bổ sung cách tạo và chọn vật tư, rồi kiểm tra lại luồng kho qua trình duyệt. [Thay đổi giao diện kho và ca kiểm thử](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/commit/a6c05fb) |
| Soạn báo cáo và tóm tắt kết quả | Đối chiếu số ca, môi trường và ngày chạy với Surefire, Node test runner, Playwright và GitHub Actions. | Kiểm thử theo múi giờ mặc định phát hiện lỗi ngày điều chuyển. Sau khi sửa, kiểm thử lại trong cùng khung giờ và bổ sung ca cố định tại thời điểm chuyển ngày. Bằng chứng còn thiếu gồm độ bao phủ, độ trễ p95 và chạy README trên máy sạch. |

AI giúp tạo bản nháp và gợi ý ca biên. Sai sót có thể xuất hiện khi nội dung sinh ra nhầm quyền theo khoa, nhầm điều kiện chuyển trạng thái hoặc mô tả vượt kết quả đã đo. Các luồng nhạy cảm cần được đọc mã và chạy kiểm thử trước khi chấp nhận. Hồ sơ hiện có ghi nhận phản hồi sử dụng thực tế của nhóm và kết quả tự động. Chưa có sổ review độc lập đầy đủ theo từng thay đổi để quy trách nhiệm kiểm chứng cho một MSSV cụ thể.

Các ví dụ trong báo cáo dùng dữ liệu mô phỏng. Nội dung nộp gồm MSSV và bằng chứng đã lược bỏ thông tin xác thực, nội dung trò chuyện riêng và dữ liệu định danh ngoài phạm vi yêu cầu.

[Quy định nộp bài](https://fossbk-spec.github.io/ktpmud-book/nop_bai) · [Quy tắc kiểm thử và kiểm chứng AI](https://github.com/quangtfpearl/ktpmud_quan_ly_thiet_bi_y_te/blob/2bdc213/docs/07-ke-hoach-kiem-thu-va-rui-ro.md)
