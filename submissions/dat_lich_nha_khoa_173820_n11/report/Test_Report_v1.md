# Báo cáo kiểm thử cuối kỳ – Đặt lịch Nha khoa Ngọc Diệu

## Nguồn kết quả

Các bảng KT01–16 dưới đây chép từ chương 6 của [báo cáo](Bao_Cao_Cuoi_Ky.pdf). Kết quả mô phỏng tách riêng với ảnh điện thoại và lượt kiểm tra lại ngày 19/12. Chưa có xác nhận chạy lại toàn bộ 16 ca trên môi trường triển khai.

| Mã | Thao tác kiểm thử | Kết quả mong đợi | Kết quả thực tế |
| --- | --- | --- | --- |
| KT01 | Một thành viên gửi lại lịch 09:00 cùng ngày. | Từ chối lần hai dù vẫn còn ghế. | Đạt. Trả lỗi trùng tài khoản. Đổi sang ngày khác được chấp nhận. |
| KT02 | Đặt nhiều lịch vãng lai và từ tài khoản khác cùng mốc. | Nhận đến chỗ thứ tư, từ chối chỗ thứ năm. | Đạt. Lần vượt giới hạn trả SLOT_FULL. |
| KT03 | Hai phiên của cùng tài khoản đồng thời chọn 16:00. | Chỉ một lịch được tạo. | Đạt. Truy vấn lại thấy một dòng. |
| KT04 | Chuẩn bị ba lịch 15:00. Hai tài khoản khác nhau cùng đặt. | Chỉ còn chỗ cho một yêu cầu. | Đạt. Tổng cộng bốn dòng. Phiên sau bị từ chối. |
| KT05 | Quản trị viên đổi lịch 09:00 sang 11:00 đã đầy, rồi sang 10:30 còn chỗ. | Giữ giờ cũ khi thất bại. Lần hợp lệ giữ trạng thái đã duyệt. | Đạt. Lần đầu còn 09:00. Lần sau chuyển 10:30, vẫn confirmed. |
| KT06 | Nhân sự hủy với lý do chỉ có khoảng trắng, sau đó nhập lý do hợp lệ. | Bắt buộc nhập lý do. Chủ lịch đọc được nội dung. | Đạt. Lần đầu báo lỗi, lần sau lý do khớp ở phía chủ lịch. |

| Mã | Tình huống | Kết quả quan sát |
| --- | --- | --- |
| KT07 | Thử ghi vắng cho lịch chờ và lịch đã duyệt lúc 15:00. Kiểm tra sát trước và đúng 15:25. | Lịch chờ bị chặn. Lịch đã duyệt chưa thể ghi vắng lúc 15:24:59. Từ 15:25, nhân sự có thể ghi no_show, không cộng điểm. |
| KT08 | Hoàn tất hai ca có hóa đơn 5.000.000 đồng và 5.000.001 đồng. Gửi lặp thao tác. | Lần lượt nhận 10 và 30 điểm. Lần hoàn tất thứ hai trên cùng lịch bị từ chối. |
| KT09 | Chạy hàm tổng hợp hai lần với ngày trống, sau đó thử độc lập với ngày có lịch chờ. | Mỗi tài khoản nhân sự nhận một bản tin trong ngày. Ngày chỉ có lịch chờ vẫn phát sinh tin. |
| KT10 | Tạo hai lịch chờ, hai lịch xác nhận, thêm ca đóng và ca khác ngày. | Tin nội bộ ghi nhận bốn lịch. Tài khoản khách không đọc được tin của nhân sự. |
| KT11 | Mô phỏng 07:30 với một lịch xác nhận có chủ, một lịch vãng lai cùng các ca không đủ điều kiện. | Chỉ chủ lịch đủ điều kiện nhận tin cá nhân. Chạy lặp không tạo tin trùng. |
| KT12 | Mở tin bằng Edge ở 390 px với admin và 1.366 px với phó quản trị, dùng API mô phỏng. | Cả hai mở đúng ngày, thấy hai lịch hiệu lực theo giờ và ba lịch ở bộ lọc Tất cả. Chỉ admin có nút đổi lịch. |

| Mã | Thao tác kiểm thử | Kết quả quan sát |
| --- | --- | --- |
| KT13 | Lịch 15:00. Quét lúc 14:44:59, cho hai tiến trình chạy lúc 14:45 rồi quét lại lúc 14:50. | Trước mốc 15 phút chưa có lời nhắc. Từ 14:45 chỉ có một tin cho đúng chủ lịch dù hàm chạy nhiều lần. |
| KT14 | Duyệt muộn lịch 15:30. Thử riêng một lịch đã được nhắc lúc 14:45 rồi đổi từ 15:00 sang 16:00. | Ca duyệt muộn có tin lúc 15:20. Lịch đổi giờ có thêm lời nhắc lúc 15:45, ứng với thời điểm hẹn mới. |
| KT15 | Thử xóa khi còn lịch mở, dùng vai trò phó quản trị hoặc phiên hết hạn. Thử lại với quản trị viên hợp lệ và khách đủ điều kiện. | Các lần bị từ chối giữ nguyên dữ liệu. Quản trị viên xóa được tài khoản khách mà không cần nhập mật khẩu của khách. |
| KT16 | Xóa khách chỉ còn lịch đã đóng. So sánh lịch vãng lai trùng điện thoại. Tạo lỗi khóa ngoại trong lần thử độc lập. | Lịch đã đóng mất liên kết và thông tin liên hệ. Lịch vãng lai giữ nguyên. Khi xóa lỗi, giao dịch hoàn tác cả bước gỡ thông tin. |

## Kết quả đo được khi đóng gói

| Mục tiêu | Chỉ số và phương pháp | Quan sát | Kết luận |
|---|---|---|---|
| Không nhận quá 4 lượt | Từ 3 lịch, gửi đồng thời 2 yêu cầu vào cùng mốc trong PostgreSQL | 4 lịch cuối, 1 lỗi SLOT_FULL | Đúng với tình huống thử. Chưa mô hình thời lượng |
| Kiểm tra ngưỡng ghi vắng | Đổi đồng hồ thử tới +24:59 và +25:00 | Từ chối trước ngưỡng, chấp nhận nhân sự đúng ngưỡng | Không tự động đánh dấu vắng |
| Duy trì thông báo đúng đối tượng | Chạy lại tác vụ đồng thời và đổi giờ đã đặt | Không tạo hai tin cho cùng lần hẹn, có tin cho giờ mới | Kiểm chứng tạo tin trong SQL, chưa đo độ trễ mạng |
| Đóng gói và kiểm thử giao diện nền | Cài ngoại tuyến, build Vite, hai kiểm thử Node.js | Build thành công, 2/2 đạt. Có cảnh báo lint và kích thước JS | Chưa đo hiệu năng trên mạng di động |
| Kiểm thử hàm máy chủ | Deno chạy 4 test với dịch vụ giả | 4/4 đạt, bao phủ 94,6% dòng và 77,5% nhánh của hai index.ts | Phạm vi chỉ gồm hai Edge Function |
| Tác động đến phòng khám | Tỷ lệ tự đặt thành công và thời gian xử lý | [18 phiếu tháng 11](User_Feedback.md) đo cảm nhận, không ghi thời gian hay tỷ lệ hoàn thành | Chưa kết luận giảm khách vắng hoặc thời gian chờ |

Xem [log thực thi](evidence) và [cách chạy lại](Architecture_ADR.md). Không dùng tỷ lệ 76,2% từ tài liệu tuần trước làm coverage bản này. Ảnh điện thoại trong báo cáo xác nhận một số lần nhận. Trường push_attempted_at chỉ ghi nhận lần xử lý, không bảo đảm mọi điện thoại nhận được.

## Kiểm tra bổ sung ngày 19/12/2026

Mã KT17–35 nhóm các điều kiện kiểm tra theo mục đích. Một số phép thử kiểm chứng lại KT01–16 ở lớp khác hoặc trên dữ liệu khác. Không cộng các dòng thành tỷ lệ đạt của toàn sản phẩm.

| Mã | Tình huống và cách thử | Điều kiện đạt | Quan sát thực tế |
|---|---|---|---|
| KT17 | Mở đặt lịch ở trang chủ khi chưa đăng nhập | Không bắt chọn dịch vụ. Giờ đã đầy bị khóa | Cả hai độ rộng đều chặn mốc 09:00 |
| KT18 | Gửi mốc 10:00 vừa đầy. Đổi sang 10:30 | Tiếp tục được mà không mất họ tên | Bỏ giờ cũ, giữ tên và gửi lại thành công trên API giả |
| KT19 | Tích một dịch vụ từ bảng giá, mở hộp thoại rồi nhấn Esc | Mang theo lựa chọn và cho đóng | Đúng ở cả hai độ rộng |
| KT20 | Đổi đồng hồ từ +24:59.999 sang +25:00 | Chỉ cho ghi vắng đúng lúc, không tự gửi | Phó quản trị và quản trị viên chủ động bấm, mỗi lần gọi một RPC |
| KT21 | So kích thước PNG với manifest | Đúng tệp và kích thước | Node xác nhận khớp |
| KT22 | Mở thông báo với đường dẫn và tài khoản khác | Chặn mở sai đối tượng | Bài kiểm tra service worker đạt |
| KT23 | Tạo nội dung bản tin ngày và thử gửi bằng fetch giả | Nội dung tối giản, gửi qua kênh thử | Hai ca send-notification đạt |
| KT24 | Yêu cầu xóa không xác nhận, sai phiên hoặc có ID từ trình duyệt | Không cho xóa | Hàm từ chối các trường hợp này |
| KT25 | Thử xóa với chủ tài khoản đã xác minh | Chỉ báo thành công khi kết quả là DELETED | Đúng với RPC giả |
| KT26 | Áp dụng lại Phase 9 và rà lịch tác vụ | Giữ bản tin sáng | Không tạo thêm tác vụ 07:30 |
| KT27 | Thử trùng tài khoản và tranh chỗ cuối | Không trùng và không quá 4 | SQL chặn lần lặp. Từ 3 lịch, 2 yêu cầu chỉ thêm 1 |
| KT28 | Thử đổi giờ lỗi và hủy thiếu lý do | Không mất giờ cũ, không hủy sai | Hoàn tác được, kiểm tra lý do đạt |
| KT29 | Quét nhắc sát giờ lặp và đổi giờ hẹn | Không nhắc trùng, không nhắc trễ, nhận diện giờ mới | Đúng trên đồng hồ thử, bỏ ca không đủ điều kiện |
| KT30 | Khách thử duyệt, nhân sự duyệt lặp, chủ lịch sửa | Phân quyền và quay về chờ khi khách sửa | Chặn duyệt sai, chỉ duyệt một lần, lịch sửa về pending |
| KT31 | Hai hóa đơn ở biên và ngay trên biên, thử hoàn tất lặp | 10 và 30 điểm, không cộng lặp | Đúng cả hai giá trị. Lần lặp bị từ chối |
| KT32 | Phó quản trị thử xóa, thử tài khoản còn lịch và tài khoản chỉ có lịch đã đóng | Chặn sai quyền, giữ lịch sử đã gỡ thông tin | Đúng. Lịch vãng lai riêng vẫn giữ nguyên |
| KT33 | Mô phỏng authenticated truy vấn lịch và đổi quyền | Chỉ thấy lịch cá nhân và không tự nâng quyền | Cả hai điều kiện đạt theo vai trò thử |
| KT34 | Thử ghi vắng sớm, đúng ngưỡng rồi lặp | Từ chối sớm và lặp, không cộng điểm | SQL chấp nhận đúng từ phút 25 với nhân sự |
| KT35 | Gọi tám thao tác POST bằng SDK với dữ liệu mẫu | Phương thức, đường dẫn và trường gửi khớp đặc tả | 8/8 khớp với fetch giả. Chưa xác minh mã HTTP trên máy chủ |

### Bằng chứng và điều kiện chạy lại

* KT17–20 có [16 ảnh và hướng dẫn](UI_Test_Report.md). Kích thước màn hình và vai trò của lượt này khác KT12.
* KT21–25 có [Node](evidence/pwa.txt), [Deno](evidence/deno.txt) và [coverage](evidence/coverage.txt).
* KT26–34 có [kịch bản SQL](evidence/verify_db.cjs), [log PostgreSQL](evidence/postgres.txt) và [cách dựng cụm thử](Architecture_ADR.md).
* KT35 có [hợp đồng](openapi.json), [lệnh chạy và phạm vi](API_Test_Report.md), [kết quả](evidence/contracts.txt).
* [Cài gói](evidence/npm_ci.txt), [lint](evidence/lint.txt) và [build](evidence/build.txt) được kiểm tra cục bộ. Lint còn 6 cảnh báo. Có gói JS vượt ngưỡng cảnh báo 500 kB. Chưa có phép đo tải lớn hay thử mất mạng thật.

Các rủi ro cần theo dõi gồm thời hạn khách tự hủy, thời lượng từng ca và tỷ lệ giao Push. Xem [đánh giá và thứ tự xử lý](Evaluation_Report.md). Kết quả kiểm thử tháng 12 và khảo sát tháng 11 được đánh giá riêng.
