# TEST REPORT FINAL — THAMTHUOC v1.1

| Thông tin | Nội dung |
|---|---|
| Đề tài | CS-10 — Hệ thống tra cứu thuốc và phân tích đơn thuốc |
| Nhóm | 173820_n06 |
| Ngày kiểm thử và tổng hợp | 16/12/2026 |
| Phạm vi | Backend, frontend, nhận dạng và trích xuất thuốc từ ảnh đơn |
| Website | https://thamthuoc.vercel.app/ |
| Phiên bản mã nguồn được kiểm thử | Backend từ gói mã nguồn ngày 16/12/2026, API 2.1.0; frontend trực tuyến hiển thị v1.1. Chưa xác minh commit triển khai trùng commit nộp cuối. |

## 1. Mục tiêu và phương pháp kiểm thử

- Kiểm tra các chức năng MVP: tra cứu thuốc, đối chiếu danh mục, đọc đơn, rà soát tương tác, hồ sơ và lịch sử.
- Kiểm thử các trường hợp dữ liệu hợp lệ, dữ liệu thiếu, sai định dạng và lỗi dịch vụ.
- Đánh giá định lượng độ bao phủ mã nguồn backend và khả năng nhận diện tên thuốc từ tập ảnh mẫu.
- Kiểm tra kết quả hiển thị, trạng thái thao tác và cảnh báo giới hạn thông tin.

Backend sử dụng unit test và integration test với pytest, FastAPI TestClient và SQLite giả lập. Frontend được kiểm thử thủ công trên website triển khai bằng Chrome desktop. OCR được đánh giá bằng đối chiếu kết quả hệ thống với nội dung đọc từ ảnh mẫu.

## 2. Tổng hợp kết quả

| Hạng mục | Chỉ tiêu | Kết quả |
|---|---|---:|
| Backend (sau sửa lỗi) | Lượt kiểm thử đạt / tổng | **99/99 (100%)** |
| Backend | Line coverage | **60,8%** |
| Frontend | Test case đạt / tổng | **14/15 (93,3%)** |
| OCR | Số ảnh khác nhau được đánh giá | 4 |
| OCR | Tỷ lệ tìm đúng tên thuốc (Recall) | **9/13 (69,2%)** |
| OCR | Tỷ lệ tên đúng trong đầu ra (Precision) | **9/11 (81,8%)** |
| OCR | F1-score nhận diện tên thuốc | **75,0%** |

Các phép đo có phạm vi khác nhau, không cộng hoặc lấy trung bình để suy ra chất lượng tổng thể. Tỷ lệ Pass và line coverage không phản ánh độ chính xác y khoa.

## 3. Kiểm thử backend

### 3.1. Môi trường và dữ liệu

- Môi trường chạy có log kèm theo: Debian Linux, Python 3.12.16, pytest 9.2.0, pytest-cov 7.1.0.
- SQLite riêng, chứa 6 sản phẩm và 4 hoạt chất giả lập; không sử dụng lịch sử người bệnh.
- Mô phỏng phản hồi HTTP của Groq và chặn request mạng thật trong test. Test kiểm tra logic xử lý thực tế nhưng không đo khả năng OCR của nhà cung cấp AI.
- Nhóm cũng đã báo cáo chạy lại trên Windows đạt 99 Pass; log Windows cuối cùng chưa kèm trong gói minh chứng này.

### 3.2. Kết quả thực thi

| Lần chạy | Tổng | Pass | Fail | Tỷ lệ |
|---|---:|---:|---:|---:|
| Trước sửa lỗi | 99 | 97 | 2 | 97,98% |
| Sau sửa lỗi ngày kê | 99 | 99 | 0 | 100% |

| Nhóm kiểm thử | Mã | Số lượt | Kết quả sau sửa |
|---|---|---:|---|
| Khởi động, tra cứu, chi tiết thuốc, lịch sử, session | BE01–BE11 | 20 | 20 Pass |
| Tương tác, trùng hoạt chất, thiếu dữ liệu | BE12–BE19 | 14 | 14 Pass |
| Hồ sơ, nhập/sửa/xóa thuốc, lịch sử, liên đơn | BE20–BE29 | 16 | 16 Pass |
| OCR, nhận diện bao bì, cache, lỗi provider, AI | BE30–BE40 | 17 | 17 Pass |
| Hàm xử lý chuỗi, hàm lượng, ngày, migration và các dịch vụ | UT01–UT16 | 32 | 32 Pass |
| **Tổng** | | **99** | **99 Pass** |

Các test có tham số được tính theo từng lượt thực thi pytest. Lần chạy Linux sau sửa hoàn thành trong 4,72 giây, có 3 cảnh báo deprecation.

### 3.3. Coverage

| Phạm vi đo | Câu lệnh đã thực thi / tổng | Line coverage |
|---|---:|---:|
| Toàn backend trong phạm vi đo | 3067/5044 | **60,8%** |
| API | 615/704 | 87,4% |
| Database | 175/176 | 99,4% |
| Services | 2214/3991 | 55,5% |
| api/ocr.py | 261/306 | 85,3% |
| services/drug_interaction_service.py | 241/287 | 84,0% |
| services/medicine_matching_service.py | 454/612 | 74,2% |
| services/prescription_parser.py | 196/590 | 33,2% |

Loại trừ mã kiểm thử, thư viện ngoài, các file parser dự phòng `*_old.py` và script chuẩn bị dữ liệu độc lập. Coverage là line coverage, không phải branch coverage. Một số nhánh parser và OCR local chưa được bao phủ tốt.

### 3.4. Minh chứng backend

- [Báo cáo chi tiết backend](evidence/backend/TEST_REPORT_BACKEND.md).
- [Danh sách 99 lượt test và kết quả](evidence/backend/test_cases.csv).
- [Pytest trước sửa](evidence/backend/pytest_before.txt) — [Pytest sau sửa](evidence/backend/pytest_after.txt).
- [JUnit trước sửa](evidence/backend/junit_before.xml) — [JUnit sau sửa](evidence/backend/junit_after.xml).
- [Coverage XML](evidence/backend/coverage_after.xml).
- [Bản vá lỗi ngày kê](evidence/backend/fix_date_parser.patch).

## 4. Kiểm thử frontend

Kiểm thử trực tiếp trên Chrome desktop (viewport ảnh chụp khoảng 1348–1363 × 926–936 px). Dữ liệu tìm kiếm và hồ sơ được tạo để thử giao diện, không phải dữ liệu bệnh nhân.

| ID | Kịch bản | Kết quả thực tế | Trạng thái |
|---|---|---|---|
| FE01 | Trang chủ, nút tra cứu, logo | Điều hướng đúng | PASS |
| FE02 | Từ khóa trống và xóa từ khóa | Chặn gửi trống, xóa kết quả | PASS |
| FE03 | Tra cứu Paracetamol | Hiển thị trạng thái hoàn tất và 100 kết quả | PASS |
| FE04 | Mở/đóng chi tiết thuốc | Hiển thị thông tin và đóng được | PASS |
| FE05 | Từ khóa không tồn tại | Thông báo 0 kết quả | PASS |
| FE06 | Xem lịch sử tra cứu | Hai truy vấn kiểm thử được lưu | PASS |
| FE07 | Chuyển tab lịch sử | Tách đơn, tra cứu, bao bì; khóa kiểm tra khi chưa đủ 2 đơn | PASS |
| FE08 | Không chọn ảnh | Vô hiệu hóa nút quét và nhận diện | PASS |
| FE09 | Nhập và thêm dòng thuốc | Thêm dòng, kiểm soát điều kiện kiểm tra nhanh | PASS |
| FE10 | Gợi ý tên thuốc | Danh sách gợi ý xuất hiện | PASS |
| FE11 | Kiểm tra nhanh 2 thuốc mẫu | Hiện kết quả, trạng thái hoàn tất và cảnh báo giới hạn | PASS |
| FE12 | Xóa thuốc sau kiểm tra nhanh | Danh sách thay đổi nhưng vẫn giữ kết quả cũ | FAIL |
| FE13 | Tạo hồ sơ giả lập | Chặn tên trống, hồ sơ hợp lệ được tạo | PASS |
| FE14 | Mở chi tiết hồ sơ | Hiện đúng tên, ghi chú và danh sách đơn trống | PASS |
| FE15 | Chuyển chế độ tối/sáng | Chuyển đổi giao diện thành công | PASS |

**Kết quả: 14 Pass, 1 Fail trên 15 test case (93,3%).**

### Minh chứng frontend

[Xem báo cáo chi tiết và các bước tái hiện](evidence/frontend/TEST_REPORT_FRONTEND.md).

| Nội dung | Ảnh chụp thực tế |
|---|---|
| Tra cứu và chi tiết thuốc | [FE03](evidence/frontend/screenshots/ThamThuoc_FE_search.jpg) · [FE04](evidence/frontend/screenshots/ThamThuoc_FE_detail.jpg) |
| Không tìm thấy và lịch sử | [FE05](evidence/frontend/screenshots/ThamThuoc_FE_notfound.jpg) · [FE06](evidence/frontend/screenshots/ThamThuoc_FE_history.jpg) |
| Kiểm tra nhanh, lỗi kết quả cũ | [FE11](evidence/frontend/screenshots/ThamThuoc_FE_analysis.jpg) · [FE12](evidence/frontend/screenshots/ThamThuoc_FE_stale_result.jpg) |
| Hồ sơ và chế độ tối | [FE13](evidence/frontend/screenshots/ThamThuoc_FE_profile.jpg) · [FE15](evidence/frontend/screenshots/ThamThuoc_FE_dark.jpg) |

## 5. Đánh giá OCR trên tập ảnh mẫu

### 5.1. Phương pháp

Đối chiếu kết quả trước chỉnh sửa thủ công với tên thuốc trong ảnh. Chấp nhận tên hoạt chất hoặc tên thương mại được ghi trên cùng dòng ảnh, không phân biệt hoa/thường. Mỗi dòng chỉ ghép với một kết quả. Trong 5 lượt kết quả có 1 ảnh trùng, nên chỉ thống kê 4 ảnh khác nhau. Với RX03, chỉ đếm các dòng đánh số; dòng Cotrimoxazol lặp không đánh số được xem là dòng thừa theo quy ước đánh giá.

### 5.2. Kết quả

| Mã ảnh | Số dòng thuốc trên ảnh | Số dòng đầu ra | Tên đúng | Recall | Minh chứng |
|---|---:|---:|---:|---:|---|
| RX01 | 2 | 2 | 1 | 50% | [Ảnh](evidence/ocr/RX01_input.png) · [Kết quả](evidence/ocr/RX01_result.txt) |
| RX02 | 3 | 3 | 3 | 100% | [Ảnh](evidence/ocr/RX02_input.png) · [Kết quả](evidence/ocr/RX02_result.txt) |
| RX03 | 4 | 5 | 4 | 100% | [Ảnh](evidence/ocr/RX03_input.png) · [Kết quả](evidence/ocr/RX03_result.txt) |
| RX04 | 4 | 1 | 1 | 25% | [Ảnh](evidence/ocr/RX04_input.png) · [Kết quả](evidence/ocr/RX04_result.txt) |
| **Tổng** | **13** | **11** | **9** | **69,2%** | |

- Recall = 9/13 × 100% = 69,2%.
- Precision = 9/11 × 100% = 81,8%.
- F1 = 2 × Precision × Recall / (Precision + Recall) = 75,0%.
- Chép đúng 8/8 trường hàm lượng ghi rõ theo dòng tương ứng, kể cả dòng có tên sai. Nếu yêu cầu đồng thời đúng tên và hàm lượng: 7/8. Không tính dung tích (ml) là hàm lượng.

**Nhận xét:** Còn lỗi ký tự thừa, tên đọc sai, dòng trùng và bỏ sót thuốc ở đơn dạng bảng. Cần cải thiện OCR, tách dòng và hậu xử lý; người dùng phải kiểm tra kết quả trước khi sử dụng. Độ đúng tên không đồng nghĩa xác minh hoạt chất hoặc đánh giá tương tác đúng.

[Báo cáo OCR chi tiết](evidence/ocr/OCR_Evaluation.md) · [Dữ liệu đối chiếu CSV](evidence/ocr/ocr_cases.csv).

Ảnh minh chứng là phần danh sách thuốc được cắt bỏ vùng định danh, không phải toàn bộ ảnh gốc đã tải lên. Kết quả TXT là trích đoạn giao diện do nhóm cung cấp, không phải log API/ảnh chụp màn hình gốc. Nguồn gốc các ảnh mẫu chưa được xác minh đầy đủ; không công khai ảnh nguyên bản chứa thông tin bệnh nhân.

## 6. Tổng hợp lỗi và kiểm thử hồi quy

| Mã lỗi | Mô tả | Hướng xử lý | Trạng thái | Minh chứng |
|---|---|---|---|---|
| BUG-01 | Parser không nhận ngày kê dạng DD/MM/YYYY hoặc DD-MM-YYYY | Dùng văn bản gốc để tìm ngày dạng số, tránh loại bỏ dấu phân cách | Đã sửa và kiểm thử hồi quy UT04 đạt | [Bản vá](evidence/backend/fix_date_parser.patch), [log sau sửa](evidence/backend/pytest_after.txt) |
| FE-BUG-01 | Kết quả kiểm tra nhanh cũ vẫn hiển thị sau xóa một dòng thuốc | Xóa kết quả cũ hoặc đánh dấu cần phân tích lại khi dữ liệu thay đổi | Chưa sửa/kiểm thử lại | [Ảnh lỗi](evidence/frontend/screenshots/ThamThuoc_FE_stale_result.jpg) |
| OCR-01 | Sai tên/thừa ký tự, nhận dạng trùng hoặc bỏ sót dòng | Cải thiện OCR, parser, chống trùng và bước xác nhận | Đã ghi nhận, còn hạn chế | [Đánh giá OCR](evidence/ocr/OCR_Evaluation.md) |

Hai lượt pytest thất bại trước sửa đều do BUG-01, không phải hai lỗi độc lập.

## 7. Hướng dẫn tái hiện kiểm thử

Từ thư mục chứa mã nguồn backend (ví dụ `submissions/tra_cuu_thuoc_173820_n06/src/backend/`), kích hoạt môi trường Python đã cài các dependency của dự án, bảo đảm đã có thư mục `tests/`, `requirements-test.txt` và `.coveragerc`.

```powershell
python -m pip install -r requirements-deploy.txt -r requirements-test.txt
python -m pytest tests -v --tb=short --cov=. --cov-config=.coveragerc --cov-report=term-missing --cov-report=xml --junitxml=pytest_junit.xml 2>&1 | Tee-Object -FilePath pytest_result.txt
```

Không cần khóa API thật để chạy bộ pytest mô phỏng. Đối với frontend, mở website và thực hiện các bước FE01–FE15 trong báo cáo chi tiết. Đối với OCR, đánh giá lại trên ảnh tổng hợp hoặc ảnh đã loại thông tin cá nhân trước khi đưa lên hệ thống.

## 8. Hạn chế và kết luận

Backend đã đạt toàn bộ 99 lượt test sau sửa lỗi ngày kê, với line coverage 60,8%. Frontend đáp ứng phần lớn các kịch bản cơ bản nhưng còn một lỗi kết quả cũ cần ưu tiên xử lý. OCR nhận diện đúng 69,2% số dòng tên thuốc trên 4 ảnh không trùng; tập thử nhỏ nên kết quả chỉ mang tính khảo sát ban đầu.

Chưa đánh giá đầy đủ frontend trên điện thoại, camera, upload ảnh trong phiên kiểm thử frontend, các luồng lưu/sửa/xóa đơn và kiểm tra liên đơn hoàn chỉnh, hiệu năng chịu tải, CER/WER OCR, số lượng/cách dùng hoặc độ chính xác y khoa. Kiểm thử cô lập dữ liệu theo session ở backend không phải chứng nhận bảo mật. Không coi kết quả kiểm thử là xác nhận tính an toàn của đơn thuốc.

Trước khi nộp, cần xác minh commit phiên bản cuối, thực hiện lại test trên đúng commit đó, lưu log/XML mới nếu có thay đổi và cập nhật trạng thái lỗi trung thực. Chỉ nộp minh chứng không chứa PII/PHI hoặc khóa bí mật.
