# SECURITY & AI EVALUATION — THAMTHUOC v1.1

| Thông tin | Nội dung |
|---|---|
| Đề tài | CS-10 — Tra cứu thuốc và phân tích đơn thuốc |
| Nhóm | 173820_n06 |
| Ngày đánh giá | 16/12/2026 |
| Phạm vi | Backend FastAPI, frontend React, SQLite, tích hợp Groq và các luồng dữ liệu |
| Phương pháp | Rà soát mã nguồn, kiểm thử đơn vị/tích hợp trên CSDL giả lập và kiểm thử bổ sung trước/sau bản vá |

## 1. Mục tiêu và phạm vi

Kiểm tra các biện pháp bảo vệ dữ liệu, cách ly phiên trình duyệt, kiểm tra đầu vào, xử lý lỗi và giới hạn sử dụng AI. Sản phẩm chỉ hỗ trợ tra cứu, không chẩn đoán hay kê đơn. Đây là đánh giá mức đồ án, không phải chứng nhận an toàn thông tin hoặc kiểm định lâm sàng.

## 2. Kiến trúc bảo mật và rủi ro

| Hạng mục | Cơ chế trong mã nguồn | Nhận xét |
|---|---|---|
| Phiên và phân quyền dữ liệu | `X-Client-Token` ngẫu nhiên theo trình duyệt, định dạng 64 ký tự hex; backend băm SHA-256 và giới hạn truy vấn theo chủ sở hữu. | Không cần đăng nhập. Token là bí mật của phiên, không phải chứng minh danh tính; IP không được dùng như khóa phân quyền. Không chia sẻ token. |
| CSDL | SQLAlchemy và các truy vấn tham số hóa trong luồng được kiểm thử. | BE11 kiểm tra một chuỗi truy vấn bất thường; chưa kiểm định mọi truy vấn. |
| Tải ảnh | Giới hạn 15 MB, danh sách MIME cho phép, lưu bằng tên UUID. | Bản ban đầu còn thiếu xác minh nội dung thật; đã có bản vá kèm kiểm thử. |
| CORS | Danh sách origin được cấu hình tại backend. | Đã kiểm tra 2 tình huống trên cấu hình thử nghiệm; không suy ra cấu hình cloud. |
| Bí mật | Khóa Groq lấy từ biến môi trường phía server, không cấp cho trình duyệt. | Không commit `.env`, khóa thật, token hoặc log chứa bí mật. Chưa có kết quả quét secret toàn bộ lịch sử Git. |
| Dữ liệu ảnh và AI | Ảnh tải lên có thể được lưu vào lịch sử và gửi tới nhà cung cấp OCR cloud; mặc định hạn chế trả văn bản OCR thô. | Không phải cơ chế ẩn danh hoàn chỉnh. Chỉ dùng dữ liệu tổng hợp hoặc đã loại thông tin nhận dạng trước khi tải lên; chưa chứng minh mã hóa dữ liệu lưu trữ, thời hạn lưu và xóa toàn bộ bản sao. |
| Thông báo lỗi | Có xử lý lỗi dịch vụ, timeout và dữ liệu không hợp lệ. | Một số nhánh ghi/hiển thị chi tiết lỗi; cần rà soát để tránh lộ thông tin nội bộ. |

Minh chứng mã nguồn: `src/backend/database/database.py`, `src/backend/database/models.py`, `src/backend/api/ocr.py`, `src/backend/api/drug.py`, `src/backend/api/profiles.py`, `src/backend/main.py`, `src/frontend/src/api/client.ts`.

## 3. Kết quả kiểm thử bảo mật

### 3.1. Kiểm thử trong bộ test đã nộp

| Mã | Nội dung | Kết quả đã ghi nhận |
|---|---|---|
| BE03, BE10 | Yêu cầu token hợp lệ, cách ly lịch sử tra cứu | Pass |
| BE11 | Chuỗi tìm kiếm bất thường không làm thay đổi hành vi truy vấn mong đợi | Pass |
| BE20, BE22, BE29 | Kiểm tra truy cập hồ sơ/lịch sử giữa các phiên | Pass trong phạm vi bộ test |
| BE30 | Truy cập thông tin ảnh/lịch sử theo phiên và xóa dữ liệu lịch sử | Pass trong phạm vi bộ test |
| BE31–BE37 | Kiểm tra đầu vào ảnh, xử lý lỗi OCR/AI, timeout và trường hợp thiếu khóa | Pass trong phạm vi bộ test |
| UT13 | Khả năng khôi phục khi cache có vấn đề | Pass |

Xem [Test Report Final](Test_Report_Final.md) và [danh sách test case backend](evidence/backend/test_cases.csv). Kết quả nền: 99/99 lượt pytest, line coverage 60,8%; không đồng nghĩa hệ thống không còn lỗ hổng.

### 3.2. Kiểm thử bổ sung và bản vá

| Mã | Kiểm thử | Kỳ vọng | Trước vá | Sau vá |
|---|---|---|---|---|
| SEC01a | CORS preflight từ localhost:5173 | 200, có đúng origin được phép | Pass | Pass |
| SEC01b | CORS preflight từ origin ngoài danh sách | 400, không cấp quyền CORS | Pass | Pass |
| SEC02a | POST scan đơn với tệp giả PNG | 400/415, không tạo lịch sử | Fail: 500, lịch sử có bản ghi lỗi | Pass |
| SEC02b | POST nhận diện bao bì với tệp giả PNG | 400/415, không tạo lịch sử | Fail: 500, lịch sử có bản ghi lỗi | Pass |

Nguyên nhân SEC02: backend cũ kiểm tra kích thước và MIME khai báo nhưng chưa kiểm tra cấu trúc ảnh trước khi lưu hoặc chuyển tiếp. Bản vá dùng Pillow kiểm tra định dạng thực tế và `Image.verify()`; từ chối tệp hỏng hoặc không khớp định dạng trước khi tạo lịch sử. Thực hiện kiểm tra trong threadpool.

- [Bản vá](evidence/security/fix_upload_validation.patch)
- [Mã test bổ sung](evidence/security/test_security_smoke.py)
- [Log trước vá: 2 Pass, 2 Fail](evidence/security/security_pytest.txt) · [JUnit](evidence/security/security_junit.xml)
- [Log sau vá: 103 Pass, 3 warnings, 1,69 giây](evidence/security/security_after_pytest.txt) · [JUnit](evidence/security/security_after_junit.xml)

Lần chạy sau vá gồm 99 test cũ và 4 lượt test mới, sử dụng dữ liệu tổng hợp và mô phỏng dịch vụ ngoài trên môi trường Linux. Chưa đo lại coverage cho bản vá. Kết quả này thuộc bản sao mã nguồn đã vá, chưa xác nhận đã áp dụng và triển khai vào PR/bản cloud cuối.

## 4. Đánh giá AI

### 4.1. Vai trò và kiểm soát

| Thành phần | Giới hạn |
|---|---|
| Groq Vision / PaddleOCR | Trích xuất dữ liệu từ ảnh, không tự kết luận an toàn của đơn. |
| Parser và đối chiếu danh mục | Chuẩn hóa tên, hàm lượng; hiển thị thông tin cần xác nhận; không tự coi mọi ứng viên là dữ liệu đã xác minh. |
| Rà soát tương tác | Đối chiếu hoạt chất với nguồn dữ liệu và luật, không để LLM tạo tương tác mới. |
| Gợi ý bệnh lý liên quan | Chỉ tóm tắt chỉ định thuốc đã đối chiếu bằng yêu cầu riêng, giới hạn 256 completion tokens; không suy đoán xác suất mắc bệnh hoặc đưa phác đồ. |

### 4.2. Kiểm thử và hạn chế

| Nội dung | Minh chứng | Kết quả |
|---|---|---|
| Nhận diện tên thuốc trên 4 ảnh khác nhau | [Test Report Final](Test_Report_Final.md) | Recall 9/13 = 69,2%; precision 9/11 = 81,8%; F1 = 75,0% |
| Lỗi provider, timeout, thiếu khóa | BE35–BE37 | Pass với phản hồi mô phỏng |
| Gợi ý có nguồn, thiếu căn cứ, lỗi dịch vụ | BE38–BE40 | Pass với phản hồi mô phỏng |
| Phân loại kết quả tương tác, thiếu dữ liệu | UT10 và BE12–BE19 | Pass trên dữ liệu giả lập |

Kết quả OCR chỉ đánh giá tên thuốc trên tập nhỏ, không đánh giá toàn bộ hàm lượng/cách dùng hoặc tính đúng đắn y khoa. Rủi ro chính là nhận sai, thiếu, trùng thuốc và AI sinh thông tin ngoài căn cứ. Cần người dùng đối chiếu lại ảnh và hỏi chuyên gia y tế; không diễn giải kết quả không có bản ghi tương tác là xác nhận an toàn. Prompt giới hạn hành vi không bảo đảm AI luôn tuân thủ; chưa thử nghiệm có hệ thống prompt injection hoặc kiểm định lâm sàng.

Việc sử dụng AI hỗ trợ lập trình, thiết kế, tài liệu và kiểm thử được khai báo tại [AI_USAGE.md](../AI_USAGE.md).

## 5. Các việc chưa hoàn tất và hướng khắc phục

| Ưu tiên | Công việc | Trạng thái |
|---|---|---|
| Cao | Áp dụng bản vá xác minh nội dung ảnh và chạy test tại commit final | Đã kiểm thử trên bản sao; chờ tích hợp |
| Cao | Đảm bảo không tải lên/commit ảnh bệnh nhân thật, thông tin cá nhân, API key; kiểm tra quyền và lịch sử Git | Cần rà soát bản nộp cuối |
| Cao | Giới hạn lưu trữ, xác định quy trình xóa ảnh/cache, quyền dữ liệu và trao đổi với provider cloud | Chưa đánh giá đầy đủ |
| Trung bình | Kiểm thử tải/rate limit, ảnh quá lớn giải nén, prompt injection, kiểm thử OWASP đầy đủ | Chưa thực hiện |
| Trung bình | Mở rộng tập OCR ẩn danh; đánh giá hàm lượng, số lượng và cách dùng | Chưa thực hiện |
| Trung bình | Rà soát thông báo lỗi, tương phản chế độ tối, tốc độ phân tích | Cần cải thiện |

## 6. Kết luận

Đồ án có cơ chế kiểm tra phiên, đầu vào, xử lý lỗi và kiểm soát vai trò AI. Kiểm thử bổ sung đã phát hiện lỗi nhận tệp giả ảnh và cung cấp bản vá kèm log hồi quy thực tế. Phạm vi đánh giá có giới hạn; hệ thống chỉ phục vụ tham khảo và thử nghiệm học tập.
