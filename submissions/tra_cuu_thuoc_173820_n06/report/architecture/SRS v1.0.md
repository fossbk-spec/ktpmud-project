# SRS v1.0 — Đặc tả yêu cầu phần mềm

> ThamThuoc v1.0 — Nhóm 173820_n06. Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

## 1. Mục đích và phạm vi
Ứng dụng web tra cứu thuốc, nhận diện ảnh bao bì/đơn thuốc, nhập thủ công, kiểm tra tương tác, lịch sử và hồ sơ. Không kê đơn, chẩn đoán hoặc thay thế chuyên gia. Người dùng là tác nhân chính; Groq là dịch vụ ngoài.

## 2. Yêu cầu nghiệp vụ
| ID | Yêu cầu |
| --- | --- |
| BR01 | Thông tin chỉ mang tính tham khảo |
| BR02 | Không tự suy đoán thông tin thuốc thiếu căn cứ |
| BR03 | Ưu tiên đối chiếu tên và hàm lượng chính xác |
| BR04 | Cảnh báo dựa trên hoạt chất và nguồn dữ liệu |
| BR05 | Không phát hiện tương tác không đồng nghĩa an toàn |
| BR06 | Cho phép người dùng xác nhận thông tin chưa chắc chắn |
| BR07 | Hồ sơ tổ chức đơn thuốc, không phải tài khoản xác thực |
| BR08 | Không dùng dữ liệu bệnh nhân thật trên bản demo công khai |

## 3. Yêu cầu người dùng
| ID | Nhu cầu |
| --- | --- |
| UR01 | Tìm thuốc nhanh |
| UR02 | Xem thông tin thuốc |
| UR03 | Tìm thuốc cùng hoạt chất |
| UR04 | Nhận diện bao bì |
| UR05 | Đọc đơn thuốc ảnh |
| UR06 | Nhập đơn thủ công |
| UR07 | Sửa và xác nhận kết quả |
| UR08 | Kiểm tra tương tác |
| UR09 | Biết khi dữ liệu không đủ |
| UR10 | Quản lý lịch sử |
| UR11 | Quản lý hồ sơ |
| UR12 | Đối chiếu nhiều đơn |
| UR13 | Nhận thông báo lỗi rõ ràng |

## 4. Yêu cầu chức năng
![Phân rã chức năng](./images/functional_decomposition.png)

| ID | Nhóm | Yêu cầu |
| --- | --- | --- |
| FR01 | Tra cứu | Tìm thuốc theo tên |
| FR02 | Tra cứu | Gợi ý tên khi nhập |
| FR03 | Tra cứu | Xem chi tiết thuốc |
| FR04 | Tra cứu | Xem thuốc cùng hoạt chất |
| FR05 | Tra cứu | Thông báo không tìm thấy |
| FR06 | Bao bì | Tải ảnh bao bì |
| FR07 | Bao bì | Nhận diện tên và hàm lượng |
| FR08 | Bao bì | Đối chiếu sản phẩm |
| FR09 | Bao bì | Xác nhận sản phẩm ứng viên |
| FR10 | Đơn thuốc | Tải ảnh đơn thuốc |
| FR11 | Đơn thuốc | Trích xuất danh sách thuốc |
| FR12 | Đơn thuốc | Hiển thị hàm lượng và cách dùng |
| FR13 | Đơn thuốc | Đánh dấu thông tin cần kiểm tra |
| FR14 | Đơn thuốc | Nhập đơn thủ công |
| FR15 | Đơn thuốc | Chỉnh sửa tên và thông tin thuốc |
| FR16 | Đơn thuốc | Xác nhận sản phẩm và hoạt chất |
| FR17 | Đơn thuốc | Phân tích lại đơn sau chỉnh sửa |
| FR18 | Tương tác | Xác định hoạt chất |
| FR19 | Tương tác | Đối chiếu cặp hoạt chất |
| FR20 | Tương tác | Hiển thị cảnh báo và nguồn |
| FR21 | Tương tác | Thông báo phạm vi dữ liệu thiếu |
| FR22 | Tương tác | Kiểm tra nhiều đơn được chọn |
| FR23 | Lịch sử | Lưu lịch sử tra cứu |
| FR24 | Lịch sử | Lưu kết quả phân tích |
| FR25 | Lịch sử | Xem chi tiết lịch sử |
| FR26 | Lịch sử | Xóa lịch sử |
| FR27 | Hồ sơ | Tạo hồ sơ |
| FR28 | Hồ sơ | Xem danh sách hồ sơ |
| FR29 | Hồ sơ | Xem đơn thuộc hồ sơ |
| FR30 | Hồ sơ | Đổi tên hồ sơ |
| FR31 | Hồ sơ | Gán hoặc bỏ gán đơn |
| FR32 | Hồ sơ | Xóa hồ sơ |
| FR33 | Hỗ trợ | Kiểm tra định dạng ảnh |
| FR34 | Hỗ trợ | Thông báo lỗi dịch vụ |
| FR35 | Hỗ trợ | Kiểm tra trạng thái backend |

## 5. Yêu cầu phi chức năng
| ID | Tiêu chí |
| --- | --- |
| NFR01 | Giao diện tiếng Việt |
| NFR02 | Giao diện thích ứng màn hình |
| NFR03 | Thông báo lỗi dễ hiểu |
| NFR04 | Hiển thị trạng thái đang xử lý |
| NFR05 | Cho phép sửa dữ liệu nhận diện |
| NFR06 | Mục tiêu tra cứu nhanh trong điều kiện bình thường |
| NFR07 | Timeout gọi AI có giới hạn |
| NFR08 | Không treo giao diện khi lỗi mạng |
| NFR09 | Kiểm tra dữ liệu đầu vào |
| NFR10 | Không lộ khóa API trong frontend |
| NFR11 | HTTPS trên bản trực tuyến |
| NFR12 | CORS giới hạn origin cấu hình |
| NFR13 | Không lưu khóa vào Git |
| NFR14 | Hạn chế trả văn bản OCR thô |
| NFR15 | Không dùng dữ liệu cá nhân thật khi demo |
| NFR16 | Phân lớp mã nguồn |
| NFR17 | Tách cấu hình môi trường |
| NFR18 | API có tài liệu OpenAPI |
| NFR19 | Có hướng dẫn cài đặt |
| NFR20 | Có health check |
| NFR21 | Có nhật ký HTTP |
| NFR22 | Có khả năng khôi phục danh mục |
| NFR23 | Xử lý thiếu hoạt chất rõ ràng |
| NFR24 | Không khẳng định an toàn khi thiếu dữ liệu |
| NFR25 | Kiểm thử hồi quy nghiệp vụ |
| NFR26 | Mục tiêu coverage module cốt lõi ≥60% (chưa đo) |

## 6. Ràng buộc
SQLite trên Render Free không bảo đảm lưu trữ phát sinh lâu dài; Groq có hạn mức và có thể nhận diện sai. Chưa có xác thực/phân quyền hoàn chỉnh. Xem [User stories](user_stories.md), [BDD](BDD_Scenarios.md), [API](api_documentation.md).


## 7. Phụ lục cập nhật bản triển khai v1.1 (16/12/2026)

Giữ nguyên ID yêu cầu v1.0 để truy vết với RTM. Các yêu cầu bổ sung của phiên bản hiện tại:

- Không bắt buộc đăng nhập; dữ liệu lịch sử/hồ sơ phân tách theo token ngẫu nhiên của phiên trình duyệt, không dùng IP làm khóa phân quyền.
- Phân biệt lịch sử ảnh bao bì với lịch sử đơn thuốc; chỉ dùng các đơn hợp lệ khi kiểm tra liên đơn.
- Gợi ý bệnh lý liên quan chỉ tóm tắt chỉ định đã đối chiếu, không chẩn đoán.
- Hỗ trợ giao diện sáng/tối, trạng thái xử lý và phản hồi thành công/lỗi.
- Khi dữ liệu đơn nhập tay thay đổi, không được tiếp tục hiển thị kết quả phân tích cũ.

Xem [RTM](../RTM.md) để đối chiếu các mã bổ sung và minh chứng hiện có, không suy ra mọi yêu cầu đã đạt. Kết quả đo kiểm thử hiện có ở [Test_Report_Final](../Test_Report_Final.md). Phiên bản hiện tại có 99 lượt backend đạt và coverage toàn backend 60,8% tại lần chạy nền; frontend 14/15 đạt, còn FE12. Không suy ra mọi module cốt lõi đạt mục tiêu NFR26.
