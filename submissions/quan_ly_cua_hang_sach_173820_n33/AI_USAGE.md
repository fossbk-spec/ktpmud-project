# AI_USAGE – PinkBook Manager

## 1. Mục đích khai báo
Tài liệu này công khai việc nhóm sử dụng công cụ AI trong quá trình phân tích, phát triển, kiểm thử và hoàn thiện hồ sơ PinkBook Manager. AI chỉ đóng vai trò công cụ hỗ trợ; nhóm chịu trách nhiệm với mọi nội dung và thay đổi được đưa vào sản phẩm.

## 2. Công cụ AI
- **ChatGPT (OpenAI):** công cụ AI hội thoại được sử dụng để giải thích kiến thức kỹ thuật, hỗ trợ phân tích lỗi, gợi ý cách sửa mã nguồn, rà soát tính nhất quán của tài liệu, biên tập nội dung báo cáo/slide/README, xây dựng hoặc rà soát checklist và kịch bản kiểm thử.
- Nhóm không ghi nhận việc sử dụng mô hình AI khác trong phạm vi hồ sơ này. Nếu có phát sinh, tài liệu phải được cập nhật trước khi nộp.

## 3. Phạm vi sử dụng cụ thể
| Công việc | AI hỗ trợ | Phần nhóm thực hiện và chịu trách nhiệm |
|---|---|---|
| Phân tích yêu cầu và SDLC | Gợi ý cấu trúc, cách diễn đạt, bảng truy vết và checklist hồ sơ | Đối chiếu với đề bài, lịch sử làm việc, chức năng thực tế và tài liệu của nhóm |
| Phát triển và sửa lỗi | Giải thích lỗi, phân tích nguyên nhân có thể xảy ra, đề xuất đoạn mã hoặc hướng sửa | Đọc, chọn lọc, chỉnh sửa và tích hợp thay đổi; tự chịu trách nhiệm với mã nguồn cuối |
| Kiểm thử | Gợi ý test case, điều kiện biên, luồng kiểm thử và cách ghi nhận kết quả | Tự chạy test trên môi trường thực tế; chỉ công bố PASS khi có log tương ứng |
| Cơ sở dữ liệu/API/kiến trúc | Hỗ trợ mô tả, rà soát sơ đồ, bảng dữ liệu và tài liệu API | Đối chiếu với schema, route, service và mã nguồn đang nộp |
| Báo cáo, README và slide | Hỗ trợ lập dàn ý, biên tập, chuẩn hóa bảng biểu và nội dung trình bày | Kiểm tra số liệu, liên kết, thông tin dự án và xác nhận nội dung cuối |
| Hồ sơ nộp bài | Hỗ trợ kiểm tra checklist, ẩn danh tài liệu công khai và lập chỉ mục minh chứng | Kiểm tra repository, quyết định nội dung được công khai và chịu trách nhiệm nộp đúng phiên bản |

## 4. Nguyên tắc kiểm chứng
- Không xem câu trả lời hoặc mã do AI tạo ra là bằng chứng sản phẩm đã chạy đúng.
- Mọi đề xuất kỹ thuật phải được đối chiếu với mã nguồn, tài liệu thư viện và kết quả chạy thực tế.
- Kết quả kiểm thử phải gắn với lệnh chạy, môi trường, thời điểm và commit cụ thể; không suy diễn kết quả từ test case hoặc CI lịch sử.
- Thành viên có quyền loại bỏ hoặc sửa nội dung AI nếu không phù hợp với sản phẩm.
- Nhóm chịu trách nhiệm cuối cùng về tính đúng đắn, tính nguyên gốc, bảo mật và khả năng giải thích nội dung khi bảo vệ.

## 5. Dữ liệu và quyền riêng tư
- Không đưa mật khẩu, token, API key, biến môi trường bí mật, dữ liệu khách hàng thật hoặc thông tin định danh cá nhân vào prompt công khai hay repository.
- Tài liệu trong repository công khai sử dụng mã thành viên ẩn danh; bảng đối chiếu mã thành viên với họ tên/MSSV được nộp riêng theo yêu cầu của giảng viên trên MS Teams.
- Dữ liệu kiểm thử và ví dụ phải là dữ liệu tổng hợp hoặc đã ẩn danh.

## 6. Giới hạn và rủi ro
AI có thể tạo thông tin không chính xác, đề xuất API không tồn tại, viết tài liệu không khớp mã nguồn hoặc đưa ra kết luận vượt quá bằng chứng. Vì vậy nhóm không sử dụng nội dung AI như nguồn xác thực độc lập và phải kiểm tra thủ công trước khi bàn giao.

## 7. Xác nhận của nhóm
Các thành viên xác nhận đã rà soát nội dung AI được sử dụng trong hồ sơ, hiểu các giới hạn nêu trên và chịu trách nhiệm về phần việc được phân công cũng như sản phẩm cuối cùng.
