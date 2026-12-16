# Test Report — ThamThuoc (Backend)

**Ngày kiểm thử:** 16/12/2026  
**Đối tượng:** mã nguồn từ `thamthuoc-backend-test.zip` (API version 2.1.0); SHA-256: `28ff0dfe47804221a05d85b8ddac9b1b776704d5f01e57d2792b0be8a358750d`.  
**Môi trường:** Debian Linux, Python 3.12.16; pytest 9.2.0, pytest-cov 7.1.0, FastAPI 0.141.1, SQLAlchemy 2.1.10, HTTPX 0.28.1.  
**Phương pháp:** unit test và integration test API (TestClient). Cơ sở dữ liệu SQLite riêng với 6 sản phẩm và 4 hoạt chất giả lập, không dùng dữ liệu cá nhân hoặc CSDL thực. Các giá trị tương tác giả lập chỉ kiểm tra logic phần mềm, không phải dữ liệu tham chiếu y khoa. Mô phỏng phản hồi Groq ở tầng HTTP, kiểm tra xử lý thật của backend (parser, đối chiếu danh mục, tương tác, lưu lịch sử). Chặn request mạng thật ở tầng requests.

## Kết quả thực thi

| Lần chạy | Tổng | Pass | Fail | Tỷ lệ pass |
|---|---:|---:|---:|---:|
| Mã nguồn gốc từ ZIP | 99 | 97 | 2 | 97,98% |
| Sau sửa lỗi ngày kê | 99 | 99 | 0 | 100% |

Cả hai lần chạy có 3 cảnh báo deprecation của thư viện, không gây lỗi kiểm thử. Hai lượt fail thuộc cùng một lỗi, không phải hai lỗi độc lập. Các tham số của test được pytest tính thành các lượt riêng.

| Nhóm test | Mã | Số lượt | Kết quả sau sửa |
|---|---|---:|---|
| Khởi động, tra cứu thuốc, chi tiết, cùng hoạt chất, tìm kiếm, lịch sử tra cứu và session | BE01–BE11 | 20 | 20 Pass |
| Tương tác thuốc, trường hợp trùng hoạt chất, thiếu dữ liệu, nhập sai | BE12–BE19 | 14 | 14 Pass |
| Hồ sơ, nhập đơn, sửa/thêm/xóa thuốc, liên đơn và cô lập lịch sử | BE20–BE29 | 16 | 16 Pass |
| Quét đơn, nhận diện bao bì, cache, lỗi upload/provider và AI gợi ý | BE30–BE40 | 17 | 17 Pass |
| Hàm xử lý chuỗi, hàm lượng, ngày, lịch, cache, migration, phân loại | UT01–UT16 | 32 | 32 Pass |

Danh sách chi tiết theo node ID pytest, trạng thái trước/sau và thời gian: `test_cases.csv`. Log thực thi: `pytest_before.txt`, `pytest_after.txt` và JUnit XML tương ứng.

## Coverage sau sửa

| Phạm vi | Số dòng được thực thi / tổng | Line coverage |
|---|---:|---:|
| Backend toàn bộ trong phạm vi đo | 3067/5044 | **60,8%** |
| API | 615/704 | 87,4% |
| Database | 175/176 | 99,4% |
| Services | 2214/3991 | 55,5% |
| api/ocr.py | 261/306 | 85,3% |
| services/drug_interaction_service.py | 241/287 | 84,0% |
| services/medicine_matching_service.py | 454/612 | 74,2% |
| services/prescription_parser.py | 196/590 | 33,2% |

Đo line coverage, không phải branch coverage. Loại trừ tests, thư viện cài ngoài, hai file parser dự phòng tên *_old.py và script chuẩn bị dữ liệu độc lập prepare_database.py; vẫn tính các module chưa được gọi (coverage 0%). Các kết quả lấy từ `coverage_after.xml`, không dùng tỷ lệ coverage của riêng một file để thay cho toàn backend.

## Lỗi phát hiện và sửa

- **BUG-01 — Không trích xuất được ngày kê dạng số.**
- Tái hiện: `extract_prescription_date("29/02/2024")` và `extract_prescription_date("01-12-2026")`.
- Mong đợi: lần lượt 2024-02-29 và 2026-12-01. Thực tế: None.
- Nguyên nhân: hàm fold() thay / và - bằng khoảng trắng trước khi biểu thức chính quy kiểm tra ngày dạng số.
- Cách sửa: giữ biểu thức tìm ngày tiếng Việt trên chuỗi fold, nhưng dùng văn bản gốc cho biểu thức ngày dạng số (bản vá `fix_date_parser.patch`).
- Kiểm thử hồi quy: UT04 gồm ngày chữ, ngày nhuận hợp lệ, ngày có dấu gạch, ngày không hợp lệ, ngày không rõ. Sau sửa: tất cả pass.

## Giới hạn cần ghi trong báo cáo

- Không đánh giá độ chính xác nhận dạng ảnh của Groq/PaddleOCR: pytest dùng ảnh tổng hợp và phản hồi provider được mô phỏng. Không suy diễn 100% test pass thành OCR chính xác 100%. Kết quả đối chiếu ảnh độc lập được ghi tại [OCR_Evaluation.md](../ocr/OCR_Evaluation.md).
- Không kiểm thử UI frontend trên trình duyệt, tốc độ online hoặc độ chính xác y khoa của danh mục thuốc và dữ liệu tương tác.
- Kiểm thử cô lập dữ liệu hai token trình duyệt đã thực hiện; chưa phải kiểm định bảo mật đầy đủ.
- Một số mô-đun OCR local và parser fallback còn coverage thấp. Cần kiểm thử thêm các hướng ảnh, chất lượng ảnh, OCR thực tế và tình huống thiếu dữ liệu.
- Nhóm phải chạy lại trên Windows và commit cuối cùng trước khi nộp. Kết quả hiện tại không xác nhận bản triển khai Render/Vercel có cùng mã nguồn.
