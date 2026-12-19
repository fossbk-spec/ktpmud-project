# CROSS REVIEW – ĐÁNH GIÁ CHÉO NHÓM 26

- **Nhóm thực hiện đánh giá:** Nhóm 33
- **Nhóm được đánh giá:** Nhóm 26
- **Hình thức:** Kiểm thử và đánh giá trải nghiệm sử dụng website demo.
- **Phạm vi:** Điều hướng, lưu trạng thái tương tác, giao diện, xử lý thao tác gửi dữ liệu và độ chính xác vị trí.

## 1. Các vấn đề ghi nhận

### CR-01. Trạng thái điều hướng không được giữ khi tải lại trang hoặc quay lại

- **Hiện tượng:** Khi người dùng đang ở các mục như Tin nhắn, Hồ sơ hoặc Khám phá, nhấn F5 hoặc nút Back của trình duyệt có thể bị đưa về Trang chủ thay vì giữ đúng màn hình đang sử dụng.
- **Ảnh hưởng:** Làm gián đoạn thao tác và khiến người dùng khó tiếp tục công việc trước đó.
- **Đề xuất:** Đồng bộ trạng thái điều hướng với URL (pathname/hash hoặc cơ chế routing phù hợp), đồng thời xử lý lịch sử trình duyệt để khi tải lại hoặc nhấn Back có thể trở về đúng trang.

### CR-02. Trạng thái thích/yêu thích chưa được lưu bền vững

- **Hiện tượng:** Khi nhấn thích hoặc yêu thích, giao diện có thay đổi nhưng sau khi tải lại trang, trạng thái có thể không còn.
- **Ảnh hưởng:** Người dùng không thể tin cậy vào việc hệ thống đã ghi nhận lựa chọn của mình.
- **Đề xuất:** Lưu trạng thái tương tác vào cơ sở dữ liệu gắn với tài khoản người dùng; khi tải trang cần lấy lại trạng thái đã lưu từ máy chủ.

### CR-03. Tùy chọn giao diện tối chưa được ghi nhớ

- **Hiện tượng:** Sau khi bật chế độ tối và tải lại trang, giao diện có thể quay về chế độ mặc định.
- **Ảnh hưởng:** Trải nghiệm không nhất quán, người dùng phải thiết lập lại tùy chọn nhiều lần.
- **Đề xuất:** Lưu lựa chọn giao diện theo tài khoản hoặc trong localStorage; khôi phục tùy chọn khi ứng dụng khởi động.

### CR-04. Có nguy cơ gửi trùng dữ liệu khi nhấn nút nhiều lần

- **Hiện tượng:** Với các thao tác như đăng bài, gửi yêu cầu trao đổi, nhắn tin, đánh giá hoặc báo cáo, người dùng có thể nhấn nút gửi liên tiếp trong lúc hệ thống chưa phản hồi.
- **Ảnh hưởng:** Có nguy cơ tạo bản ghi hoặc yêu cầu trùng lặp, gây sai lệch dữ liệu và ảnh hưởng trải nghiệm.
- **Đề xuất:** Khóa nút gửi trong thời gian xử lý và hiển thị trạng thái đang gửi; phía máy chủ nên có cơ chế chống gửi trùng/idempotency đối với các thao tác quan trọng.

### CR-05. Độ chính xác của thông tin vị trí còn hạn chế

- **Hiện tượng:** Một số địa điểm sử dụng tọa độ đại diện được thiết lập sẵn thay vì tọa độ được xác định theo từng địa chỉ cụ thể.
- **Ảnh hưởng:** Vị trí hiển thị có thể chưa phản ánh chính xác địa điểm thực tế, gây bất tiện khi tìm kiếm hoặc xác định khoảng cách.
- **Đề xuất:** Chuẩn hóa địa chỉ đầu vào và sử dụng dịch vụ geocoding để chuyển từng địa chỉ thành tọa độ tương ứng; bổ sung bước kiểm tra hoặc cho phép người dùng xác nhận vị trí trên bản đồ.

## 2. Nhận xét chung

Các vấn đề trên tập trung vào khả năng duy trì trạng thái, độ tin cậy khi ghi nhận thao tác và độ chính xác dữ liệu vị trí. Nhóm 26 nên ưu tiên xử lý các vấn đề có thể làm mất trạng thái hoặc phát sinh dữ liệu trùng lặp (CR-01, CR-02 và CR-04), sau đó hoàn thiện việc ghi nhớ tùy chọn giao diện và cải thiện dữ liệu vị trí.

## 3. Phạm vi và lưu ý

Đây là các vấn đề được Nhóm 33 ghi nhận trong quá trình trải nghiệm và kiểm thử website demo của Nhóm 26. Các nhận xét mô tả hiện tượng quan sát được và đề xuất hướng cải thiện; không khẳng định nguyên nhân nội bộ khi chưa kiểm tra mã nguồn.
