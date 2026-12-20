# AI_USAGE — Nhóm N28 · Lớp 173820 · Phần mềm quản lý hiệu thuốc

## 1. Công cụ đã dùng

| # | Công cụ / nhà cung cấp / mô hình | Thành viên dùng (vai trò) | Thời điểm |
| --- | --- | --- | --- |
| 1 | Gemini (Google) — giao diện web/app | Cả nhóm (chủ yếu Thành viên 01 – BA) | Xuyên suốt quá trình làm đồ án (09/2026 – 12/2026) |
| 2 | ChatGPT (OpenAI) — giao diện web/app | Cả nhóm (Thành viên 02 – BE, Thành viên 03 – FE) | Xuyên suốt quá trình làm đồ án (09/2026 – 12/2026) |
| 3 | Claude (Anthropic), Claude Sonnet 5.5 qua giao diện chat | Cả nhóm (BA, BE, FE) | Giai đoạn hoàn thiện & kiểm định (19/12/2026) |

## 2. Nhiệm vụ được AI hỗ trợ, đầu ra và cách kiểm chứng

| Công cụ | Nhiệm vụ | Prompt chính (mô tả, không chứa dữ liệu nhạy cảm) | Đầu ra đã dùng / sửa / loại bỏ | Cách kiểm chứng | Người chịu trách nhiệm cuối |
| --- | --- | --- | --- | --- | --- |
| Gemini, ChatGPT | Hỗ trợ phân tích yêu cầu, chuẩn hóa Use Case, phác thảo sơ đồ & sinh dữ liệu mẫu cho script SQL | "Hỗ trợ phân tích yêu cầu, chuẩn hóa Use Case, phác thảo sơ đồ và tạo dữ liệu mẫu cho bảng thuốc, khách hàng, nhà cung cấp, hóa đơn" | Dùng sau khi sửa tay; bỏ các dòng tên/SĐT giống người thật và chỉnh lại đơn giá, tổng tiền hóa đơn | Đối chiếu với khảo sát Tuệ Tâm Pharmacy, nạp script vào SQL Server, kiểm tra khóa ngoại và tổng tiền hóa đơn | Thành viên 01 (BA), Thành viên 02 (BE) |
| Gemini, ChatGPT | Thiết kế CSDL, gợi ý xử lý ngoại lệ JDBC, viết/tối ưu mã nguồn & sửa lỗi phần mềm | "Cách bắt lỗi khi không kết nối được SQL Server từ Java Swing và tối ưu truy vấn/CRUD" | Dùng ý tưởng try/catch, tự viết lại cho khớp kiến trúc UI/Model/DAO/Utils và `PreparedStatement` | Tắt dịch vụ SQL Server rồi thao tác (TC-36); chạy kiểm thử `TC-01`–`TC-21` trên bản build local | Thành viên 02 (BE), Thành viên 03 (FE) |
| Gemini, ChatGPT | Rà soát định dạng Markdown & cấu trúc tài liệu báo cáo | "Kiểm tra cấu trúc README và báo cáo theo mẫu" | Dùng, sửa lại tiêu đề và bố cục | CI `validate-submission` và rà soát đối chiếu với file `.docx` | Thành viên 03 (FE) |
| Claude | Đọc PR, đối chiếu báo cáo/mã nguồn/Test Report; soạn phiếu trả lời đánh giá cuối kỳ, `docs/DECISIONS.md`, `docs/ERD_v1.1.png`, bản nháp `AI_USAGE.md` | Gửi đề đánh giá, báo cáo `.docx` và tên nhánh PR; yêu cầu hoàn thiện phiếu trả lời | Dùng sau khi nhóm đọc lại và đối chiếu với mã; chỉnh lại các số liệu chưa chạy thật | Đọc lại mã trong `src/`, thành viên tự phản biện phần mình | Thành viên 01 (BA) |

## 3. Hạn chế và lỗi của AI đã phát hiện

* Dữ liệu mẫu do AI sinh có tên và số điện thoại trông giống người thật; nhóm phải rà lại để bảo đảm không trùng người thật (xem mục "Zero PII" trong README).
* Khi đối chiếu mã nguồn, Claude chỉ ra bốn test case ghi Pass trong `report/Test_Report_v1.md` mà mã nguồn không có đoạn kiểm tra tương ứng (TC-08 tên thuốc trống, TC-09 giá/số lượng âm, TC-18 định dạng SĐT, TC-27 bán thuốc hết hạn); nhóm cần chạy lại, không dùng kết quả cũ.
* Claude không chạy được ứng dụng (thiếu SQL Server, không tải được Maven) nên các số liệu báo cáo mẫu trong phiếu trả lời được tính từ script SQL, chưa đối chiếu trên ứng dụng thật.

## 4. Phạm vi

Sản phẩm không có thành phần AI trong lúc chạy. AI chỉ hỗ trợ phân tích/thiết kế, dữ liệu mẫu, gợi ý xử lý lỗi, tài liệu và rà soát. Không đưa khóa API, mật khẩu hay dữ liệu cá nhân vào prompt.
