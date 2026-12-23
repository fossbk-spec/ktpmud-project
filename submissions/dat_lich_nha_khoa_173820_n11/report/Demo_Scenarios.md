# Demo và kiểm tra giao diện

**[Xem video demo N11 (4 phút 48 giây)](https://drive.google.com/file/d/1WXtyIs0Dzr0oARbCBuXfC8Hv9yJt762X/view?usp=sharing)**

| Mốc bắt đầu | Thao tác của khách hàng |
|---|---|
| 00:00 | Giới thiệu trang đặt lịch của Nha khoa Ngọc Diệu |
| 00:19 | Đặt lịch khi chưa có tài khoản, chọn ngày và giờ khám |
| 01:18 | Đăng ký tài khoản, gửi yêu cầu đặt lịch và xem thông báo |
| 02:23 | Chọn dịch vụ từ bảng giá, xem chi phí dự kiến và chọn giờ khám |
| 03:18 | Kiểm tra điểm tích lũy và điều kiện đổi ưu đãi |
| 03:47 | Xem thông báo xác nhận, đổi giờ khám và kiểm tra lịch sử |

## Kịch bản kiểm thử D1–D3

Các bước dưới đây dùng để kiểm tra lại nghiệp vụ. Video ghi lại thao tác phía khách hàng. Để kiểm tra hai khách cùng đặt chỗ cuối và thao tác đổi, hủy lịch của nhân sự, thực hiện D2 và D3 với các phiên đăng nhập riêng.

**Môi trường.** Chỉ sử dụng dự án thử và tài khoản mẫu. Dùng hai phiên khách khác nhau và một phiên nhân sự tách biệt. Chuẩn bị thêm một lịch đã xác nhận ở 11:00 của tài khoản thành viên thứ ba cho D3. Chọn ngày tương lai, đặt sẵn ba lịch đang chờ hoặc đã xác nhận ở 09:00 và để trống 09:30. Khi lưu minh chứng, che thông tin liên hệ, khóa, URL quản trị và nội dung tin nhắn riêng. [Ảnh trong báo cáo](Bao_Cao_Cuoi_Ky.pdf) ở trang 46–49 và 51. [Slide minh họa](../slides/Slide_Cuoi_Ky.pdf) tại phần V.

| Kịch bản | Thao tác | Kết quả cần đối chiếu |
|---|---|---|
| D1 | Mở [đặt lịch](../src/src/pages/Booking.jsx) trực tiếp, nhập thông tin mẫu và gửi yêu cầu ở 10:00. Mở lại từ [bảng giá](../src/src/pages/Prices.jsx) sau khi chọn dịch vụ | Không bắt buộc xác định dịch vụ. Có tạm tính khi chọn từ giá. Trạng thái chờ, chưa hứa đã có hẹn |
| D2 | Cho hai cửa sổ khác tài khoản mở cùng ngày lúc còn 1 chỗ ở 09:00. Gửi gần đồng thời. Nhân sự xác nhận yêu cầu được nhận | Danh sách có đúng 4 lịch còn hiệu lực. Xác nhận không chiếm ghế thứ 5. [Khung giờ](../src/src/components/TimeSlots.jsx) bị khóa và giải thích lý do |
| D3 | Admin thử đổi hộ lịch đã duyệt lúc 11:00 sang 09:00, sau đó đổi sang 09:30. Hủy với lý do mẫu, mở tài khoản khách | Không mất lịch cũ khi bị từ chối, đổi hộ giữ trạng thái. Kiểm tra lý do trong [lịch cá nhân](../src/src/pages/Member.jsx) |
| Bổ sung | Mở [chuông](../src/src/components/NotificationBell.jsx), xem bản tin theo ngày. Dùng ảnh thử nghiệm với mốc 07:30 và lời nhắc 13:15 cho ca 13:30 | Ghi rõ đoạn nào là ảnh đã ghi nhận, đoạn nào chạy trực tiếp. Không chạy tác vụ gửi hàng loạt trên hệ thống thật |

## Kiểm tra bổ sung

- Ở 390 px và 1366 px, kiểm tra menu, hộp thoại, cuộn, đóng bằng Escape và mở lại sau khi chọn dịch vụ. Tiêu đề neo phải nhìn thấy, nút đặt lịch không che tổng giá.
- Thử chọn ngày xa. Phân biệt lúc đang tải, lúc tải lỗi có nút thử lại và lúc một mốc đủ bốn chỗ. Đối chiếu [mã xử lý](../src/src/lib/slots.js).
- Tại trang quản trị, thử cùng một ca đã xác nhận trước và sau 25 phút. Chỉ nhân sự ghi nhận khi khách vắng. Thử thêm tài khoản phó quản trị để phân biệt quyền đổi hộ.
- Thử từ chối quyền Push và mở chuông trong app. Trên iPhone mở ứng dụng đã cài từ màn hình chính. Ghi lại hệ điều hành, phiên bản trình duyệt, kết quả và lỗi. Không đăng tài khoản thử hay mật khẩu.

## Tài liệu minh họa

[Ảnh hai kích thước](UI_Test_Report.md) · [Kết quả kiểm thử](Test_Report_v1.md)
