# Quá trình xây dựng và đánh giá MedEquip

## Tiến độ có thể đối chiếu

Mã rút gọn trong bảng thuộc kho phát triển ứng dụng. Các mốc thể hiện ngày có commit, không đại diện cho toàn bộ thời gian làm việc. [Phân công](Phan-cong-dong-gop.md) mô tả trách nhiệm theo sản phẩm.

| Mốc | Đầu vào và quyết định | Đầu ra |
|---|---|---|
| 19/10 · ebd6a86, 9858531 | Nhu cầu quản lý thiết bị, phân quyền và triển khai demo | Giao diện React, API Spring Boot, cấu hình đóng gói |
| 17–18/11 · c0f62a1, dd93f9c | Cần quản lý tài khoản và kiểm soát phiên khi đổi thông tin đăng nhập | Quản trị và kiểm tra thu hồi phiên |
| 04/12 · 0dda37e, 2bdc213 | Cần so sánh các khoa dựa trên số liệu minh họa | Biểu đồ và bộ dữ liệu giả lập sáu khoa |
| 09/12 · 83e9c58 | Sai khác ngày nghiệp vụ theo múi giờ trong luồng cũ | [Kết quả đợt trước](Test-Report-v1.md), [PR 102](https://github.com/fossbk-spec/ktpmud-project/pull/102) |
| 16/12 · a0e3caa, ce5f0da | Phân tách quản trị, quản lý nghiệp vụ và giám đốc | Năm vai trò và ca hồi quy theo ngày nghiệp vụ |
| 18/12 · 6b8ec82, 23b5c66 | Thu hẹp phạm vi, quản lý máy ngừng sử dụng và danh sách Excel | V12, [thay đổi dữ liệu](../src/backend/src/main/resources/db/migration/V12__equipment_archive.sql) và chính sách mật khẩu thông thường |
| 19–20/12 | Chạy lại bản dựng, tổng hợp phản hồi sau khi có bản demo và đối chiếu tài liệu | [Kết quả](Test-Report-Final.md), [hợp đồng API](API.md), [từ điển dữ liệu](CSDL.md) |

Nhóm còn thay đổi mã sau mốc 14/12. Bản đối chiếu chốt theo 23b5c66, chưa có căn cứ xác nhận đã đóng băng mã đúng mốc cũ.

## Hai thay đổi ảnh hưởng thiết kế

**Tách quản trị khỏi vận hành.** Một tài khoản phụ trách hệ thống từng xuất hiện trong luồng nghiệp vụ. Phiên bản năm vai trò phân chia quyền quản trị, xem tổng quan và thực hiện giao dịch. Người nghiệm thu phải độc lập. Việc ẩn nút chỉ hỗ trợ hiển thị. API kiểm tra quyền và phạm vi trước khi ghi. [Vai trò](diagrams/Vai-tro.png) và [BE-21](evidence/backend.md#be-21).

**Lưu hồ sơ ngừng sử dụng.** V12 bỏ nhóm giao dịch tài sản khỏi giao diện và API, nhưng giữ sáu bảng cũ. Thuộc tính xóa mềm cho phép tra cứu và khôi phục. Đổi lại, mã máy cũ không được cấp lại. Nhập Excel chỉ tạo mới và phải từ chối toàn bộ nếu một dòng không hợp lệ. [Lưu hồ sơ](anh-xoa-mem.png) và [truy vết](RTM.md).

## Đánh giá và bước tiếp theo

| Chỉ tiêu | Bằng chứng | Phần cần bổ sung |
|---|---|---|
| Hoạt động đúng quy trình | Giao nhận, sửa chữa, cấp phát, lưu hồ sơ đã có ca chính và ngoại lệ | Bổ sung tình huống đặc thù theo từng viện |
| Khả năng tái lập | Dựng JAR, kiểm tra qua Gateway và PostgreSQL tách biệt | Đo thời gian cài lần đầu trên máy sạch |
| Hiệu năng và phục hồi | Có khóa số dư, hồi quy cạnh tranh và [độ phủ](Coverage.md) | Đo p95 theo số người dùng, thử phục hồi và đối chiếu |
| Mức phù hợp với người dùng | [6 phiếu trải nghiệm](Khao-sat.md) trên máy tính. Chức năng tra cứu được đánh giá 5/5. | Thử lại với từng vai trò, bổ sung thiết bị di động và người sử dụng tại cơ sở y tế. |

Hướng phát triển gồm tùy biến theo quy trình từng bệnh viện, nâng cấp hiệu năng và khả năng phục hồi. Ba đề xuất từ khảo sát tập trung vào hiển thị thông báo, giải thích phạm vi khoa và nhắc sự kiện theo vai trò.
