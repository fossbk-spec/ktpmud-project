# Minh chứng kiểm thử ThamThuoc — nhóm 173820_n06

## Backend
- [Báo cáo kiểm thử](backend/TEST_REPORT_BACKEND.md)
- [Log trước sửa lỗi](backend/pytest_before.txt) và [log sau sửa](backend/pytest_after.txt).
- [JUnit XML](backend/junit_after.xml), [coverage XML](backend/coverage_after.xml), [danh sách test case](backend/test_cases.csv).
- [Bản vá lỗi ngày kê](backend/fix_date_parser.patch).

Các tệp log/XML được tạo trong lần chạy thực trên Linux ngày 16/12/2026 với mã nguồn ZIP đã cung cấp. Sau sửa lỗi: 99/99 pass, line coverage 60,8%. Nhóm cũng thông báo chạy Windows đạt 99 pass; log Windows cuối cùng chưa được cung cấp, nên không gắn nhãn các tệp này là log Windows.

## OCR
- [Báo cáo đánh giá OCR](ocr/OCR_Evaluation.md)
- [Bảng dữ liệu tổng hợp CSV](ocr/ocr_cases.csv)
- 4 phần ảnh danh sách thuốc đã cắt bỏ vùng định danh và 4 trích đoạn kết quả thật do nhóm gửi.
- 9/13 tên thuốc đúng (recall 69,2%), precision 81,8%, F1 75,0%.

## Trước khi nộp
Chép nguyên thư mục `report/evidence/` vào thư mục bài nộp của nhóm. Bổ sung log Windows cuối cùng và commit hash xác thực nếu có; không coi các tệp ở đây là bằng chứng đã kiểm thử đúng commit GitHub cuối. Không cam kết ảnh gốc không chứa PII/PHI; chỉ công khai các phần cắt đã loại định danh, không tải ảnh gốc lên GitHub. Chưa có minh chứng kiểm thử frontend trong gói này.
