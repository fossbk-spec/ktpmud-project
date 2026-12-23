# Kiểm soát truy cập, dữ liệu và phạm vi AI · V12

## Quyền và tính toàn vẹn

Các kết luận dưới đây dựa trên mã ứng dụng 23b5c66, kiểm tra cấu hình và [kết quả hồi quy](Test-Report-Final.md) tại máy. Phạm vi gồm xác thực, phân quyền và hành vi khi nhiều người cùng cập nhật hồ sơ.

| Rủi ro nghiệp vụ | Biện pháp đang áp dụng | Minh chứng |
|---|---|---|
| Đọc hồ sơ khoa khác | Backend xác định phạm vi theo người đăng nhập và phân công còn hiệu lực. | [BE-49](evidence/backend.md#be-49), [BE-36](evidence/backend.md#be-36) |
| Người dùng tiếp tục truy cập sau khi bị thu hồi quyền | Kiểm tra trạng thái phiên và quyền hiện hành. Đổi mật khẩu cá nhân kết thúc các phiên khác. Đặt lại bởi quản trị viên thu hồi mọi phiên của tài khoản đích. | [BE-12](evidence/backend.md#be-12), [BE-28](evidence/backend.md#be-28), [BE-48](evidence/backend.md#be-48) |
| Một tài khoản tự thực hiện trọn quy trình | Tách người lập, người nghiệm thu và khoa nhận. Giám đốc có quyền xem theo chức năng. | [BE-41](evidence/backend.md#be-41), [BE-21](evidence/backend.md#be-21) |
| Cấp phát trùng hoặc vượt số dư | Kiểm tra requestKey, khóa dòng số dư và phân bổ từng lô trong cùng giao dịch. | [BE-40](evidence/backend.md#be-40), [BE-42](evidence/backend.md#be-42) |
| Hồ sơ bị ghi đè hoặc mất lịch sử | Kiểm tra phiên bản, ràng buộc liên kết và xóa mềm. | [BE-10](evidence/backend.md#be-10), [BE-44](evidence/backend.md#be-44) |
| Sai quyền khi chuyển yêu cầu qua cổng | Gateway giới hạn đường dẫn, backend xác thực từng thao tác. | [Kiểm thử Gateway](evidence/gateway.md) |

## Cấu hình và vận hành

Biến kết nối, khóa ký và thông tin truy cập do môi trường cấp riêng. Gateway không dùng thông tin kết nối PostgreSQL. Các tệp kiểm thử dùng dữ liệu mô phỏng. Bản chạy thử không phù hợp để nhận dữ liệu cá nhân hoặc bệnh án.

**Giới hạn.** Chưa có đánh giá bảo mật độc lập hoặc số liệu tải thực tế. Bản trình diễn dùng tài khoản chia sẻ nên nhật ký chỉ xác định tài khoản thao tác. Trước khi sử dụng tại cơ sở, cần cấp tài khoản từng cá nhân, kiểm tra phân quyền với đầu mối từng khoa và rà soát quyền sau khi nhân sự chuyển công tác.

## Phương án phục hồi đề xuất

Đơn vị vận hành quy định thời hạn lưu, người được truy cập bản sao và mức mất dữ liệu tối đa chấp nhận được. Có thể bắt đầu bằng sao lưu hằng ngày sang nơi lưu tách biệt, mã hóa bản sao và kiểm tra kết quả sau từng lần chạy. Hằng tháng, phục hồi thử vào cơ sở dữ liệu độc lập. Đối chiếu phiên bản Flyway, số máy, quan hệ yêu cầu–lần sửa, tổng biến động kho và số dư theo lô. Thử đọc một hồ sơ bằng đúng vai trò. Ghi thời gian phục hồi, số bản ghi sai lệch và quyết định có chấp nhận kết quả. Nhóm chưa xác nhận đã triển khai lịch này.

## Đánh giá hỗ trợ AI

Codex giúp rà soát trường hợp ngoại lệ, viết mã và tổ chức bằng chứng. Đề xuất cũ có thể lệch với mô hình năm vai trò. Nhóm dùng đặc tả, cấu trúc bảng và kiểm thử hồi quy để đối chiếu. Lần cập nhật này tách riêng nội dung lịch sử khỏi hướng dẫn V12. Không có mô hình dự đoán trong ứng dụng để đánh giá độ chính xác lâm sàng. [Phạm vi sử dụng và trách nhiệm](../AI_USAGE.md).
