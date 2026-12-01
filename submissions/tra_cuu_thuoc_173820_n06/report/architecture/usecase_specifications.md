# Use Case Specifications

> ThamThuoc v1.0 — Nhóm 6 (202414334, 202414030). Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

![Use case tổng quan](./images/usecase_overview.png)

## UC01. Tra cứu thuốc
![UC01](./images/uc01.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Nhập tên.
  2. gửi tìm kiếm.
  3. hiển thị danh sách.
- Luồng thay thế/ngoại lệ: Không tìm thấy: báo rõ.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC02. Xem chi tiết
![UC02](./images/uc02.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Chọn thuốc.
  2. tải chi tiết.
  3. hiển thị thông tin.
- Luồng thay thế/ngoại lệ: ID không tồn tại: báo lỗi.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC03. Nhận diện bao bì
![UC03](./images/uc03.png)

- Tác nhân: Người dùng; Groq Vision API (hỗ trợ)
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Tải ảnh.
  2. Groq đọc.
  3. đối chiếu.
  4. hiển thị ứng viên.
- Luồng thay thế/ngoại lệ: Ảnh lỗi hoặc AI lỗi: thông báo.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC04. Thuốc cùng hoạt chất
![UC04](./images/uc04.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Mở chi tiết.
  2. xác định hoạt chất.
  3. hiển thị danh sách.
- Luồng thay thế/ngoại lệ: Thiếu hoạt chất: báo thiếu dữ liệu.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC05. Quét đơn thuốc
![UC05](./images/uc05.png)

- Tác nhân: Người dùng; Groq Vision API (hỗ trợ)
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Tải ảnh.
  2. nhận diện.
  3. phân tích.
  4. đối chiếu.
  5. cảnh báo.
  6. xác nhận/sửa.
- Luồng thay thế/ngoại lệ: Tên chưa chắc chắn: yêu cầu kiểm tra.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC06. Nhập đơn thủ công
![UC06](./images/uc06.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Nhập thuốc.
  2. xác nhận.
  3. phân tích.
  4. lưu kết quả.
- Luồng thay thế/ngoại lệ: Danh sách rỗng: từ chối.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC07. Kiểm tra tương tác
![UC07](./images/uc07.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Xác định hoạt chất.
  2. đối chiếu cặp.
  3. hiển thị cảnh báo.
- Luồng thay thế/ngoại lệ: Thiếu dữ liệu: không kết luận an toàn.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC08. Quản lý hồ sơ
![UC08](./images/uc08.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Tạo/xem/đổi tên hồ sơ.
  2. gán đơn.
  3. chọn nhiều đơn.
  4. kiểm tra.
- Luồng thay thế/ngoại lệ: ID sai hoặc không đủ đơn: báo lỗi.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.

## UC09. Quản lý lịch sử
![UC09](./images/uc09.png)

- Tác nhân: Người dùng
- Tiền điều kiện: Hệ thống sẵn sàng; dữ liệu đầu vào phù hợp với thao tác.
- Luồng chính:
  1. Mở danh sách.
  2. xem chi tiết.
  3. xóa bản ghi.
- Luồng thay thế/ngoại lệ: Bản ghi không tồn tại: báo lỗi.
- Hậu điều kiện: Kết quả thao tác được hiển thị; dữ liệu được lưu nếu nghiệp vụ yêu cầu.
