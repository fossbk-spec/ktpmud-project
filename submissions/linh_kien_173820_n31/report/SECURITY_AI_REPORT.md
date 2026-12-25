# BÁO CÁO BẢO MẬT VÀ ĐÁNH GIÁ AI

- Dự án: Component Lab.
- Nhóm: 173820_n31.
- Case Study: CS-23.
- Ngày cập nhật: 20/12/2026.

## 1. Đánh giá bảo mật

| Nội dung kiểm tra | Kết quả | Minh chứng |
|---|---|---|
| Xác thực người dùng | PASS | Test 01, 02 |
| Ngăn truy cập API trái quyền | PASS | Test 03 |
| Kiểm soát quyền truy cập dữ liệu cá nhân | PASS | Test 08 |
| Ngăn nhân viên sửa giá trái quyền | PASS | Test 21 |
| Thu hồi quyền trong phiên hiện tại | PASS | Test 22 |
| Vô hiệu hóa phiên của tài khoản bị khóa | PASS | Test 23 |
| Bảo vệ tài khoản chủ cửa hàng | PASS | Test 24 |
| Kiểm tra dữ liệu đầu vào | PASS | Test 25 |
| Chống yêu cầu CSRF | PASS | Test 26 |
| Hoàn tác giao dịch lỗi | PASS | Test 27 |
| Sao lưu và khôi phục dữ liệu | PASS | Test 28 |

Minh chứng: [Báo cáo kiểm thử](TEST_REPORT.md).

## 2. Bảo vệ dữ liệu

- Sử dụng dữ liệu synthetic phục vụ demo và kiểm thử.
- Kiểm soát quyền truy cập theo vai trò.
- Không lưu mật khẩu trong nhật ký kiểm toán.
- Không công khai file .env, API key, mật khẩu hoặc dữ liệu cá nhân.
- Sử dụng mã thành viên ẩn danh trong bài nộp công khai.

## 3. Hạn chế và hướng cải thiện

- Chưa thực hiện kiểm thử xâm nhập chuyên sâu.
- Chưa đánh giá đầy đủ hiệu năng khi tải lớn.
- Cần rà soát định kỳ lỗ hổng trong các thư viện phụ thuộc.
- Cần tiếp tục hoàn thiện cơ chế sao lưu tự động trên môi trường triển khai.

## 4. Đánh giá việc sử dụng AI

Nhóm sử dụng ChatGPT như công cụ hỗ trợ trong quá trình
phát triển phần mềm, không tích hợp AI vào chức năng
nghiệp vụ của website.

| Nội dung | Vai trò hỗ trợ của AI |
|---|---|
| Phân tích yêu cầu | Gợi ý và chuẩn hóa yêu cầu |
| Thiết kế hệ thống | Hỗ trợ xây dựng kiến trúc và API |
| Lập trình | Gợi ý, viết và sửa mã nguồn |
| Kiểm thử | Đề xuất các trường hợp kiểm thử |
| Tài liệu | Hỗ trợ xây dựng báo cáo, README và slide |

## 5. Rủi ro khi sử dụng AI

- AI có thể tạo mã nguồn sai hoặc không phù hợp với nghiệp vụ.
- Nội dung do AI sinh ra có thể thiếu chính xác.
- Nguy cơ lộ dữ liệu nhạy cảm nếu cung cấp thông tin không phù hợp.

Biện pháp kiểm soát:

- Thành viên kiểm tra lại mã nguồn và nội dung AI đề xuất.
- Đối chiếu kết quả với kiểm thử thực tế.
- Không cung cấp mật khẩu, API key hoặc dữ liệu cá nhân cho AI.
- Nhóm chịu trách nhiệm về sản phẩm cuối cùng.

## 6. Kết luận

Các cơ chế bảo mật được kiểm tra trong bộ kiểm thử tự động
đều đạt yêu cầu của các kịch bản tương ứng. Tuy nhiên,
kết quả này không khẳng định hệ thống hoàn toàn không
có lỗ hổng bảo mật.

AI hỗ trợ quá trình phát triển nhưng không thay thế việc
kiểm tra, xác minh và chịu trách nhiệm của nhóm.
