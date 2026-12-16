# RTM — Requirements Traceability Matrix (ThamThuoc v1.1)

| Thông tin | Nội dung |
|---|---|
| Đề tài | CS-10 — Tra cứu thuốc và phân tích đơn thuốc |
| Nhóm | 173820_n06 |
| Ngày lập | 16/12/2026 |
| Baseline | SRS v1.0 (01/12/2026); bổ sung đối chiếu báo cáo cuối kỳ v1.1 |
| Kiểm thử | Backend: 99/99 lượt đạt sau sửa lỗi, line coverage 60,8%; frontend: 14/15 ca đạt; OCR: 4 ảnh khác nhau, recall 69,2% |
| Phiên bản chấm | [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60); chưa xác minh commit hash của bản nộp cuối và bản triển khai trùng nhau |

## 1. Mục đích và quy ước

RTM truy vết yêu cầu từ SRS → User Story (US) / Use Case (UC) / BDD → mã nguồn hoặc API → ca kiểm thử → kết quả và minh chứng. Mục tiêu là xác định yêu cầu có bằng chứng nghiệm thu, phần còn thiếu, và phạm vi cần kiểm thử lại.

**Hai hệ mã khác nhau:** SRS Markdown dùng FR01–FR35 và NFR01–NFR26; báo cáo Word mục 2.1.2–2.1.3 dùng FR-01–FR-35 và NFR-01–NFR-26 với thứ tự khác. Cột “Mã Word” đối chiếu theo nội dung, không mặc định mã giống nhau. ID US/UC/BDD trong bảng thuộc bộ tài liệu Markdown, không phải các mã của Word. Mục bổ sung SUP là mã truy vết mới, không sửa mã gốc.

| Trạng thái | Ý nghĩa |
|---|---|
| PASS | Điều kiện được nêu trong cột kết quả đã đạt bằng kiểm thử thực tế; không suy ra mọi nhánh hoặc toàn bộ UI đã được kiểm thử. |
| PASS (review) | Có minh chứng đối chiếu cấu trúc/mã nguồn, không phải test thực thi. |
| PARTIAL | Có minh chứng một phần nhưng còn thiếu tiêu chí, kiểm thử đầu-cuối hoặc kết quả chưa hoàn chỉnh. |
| FAIL | Có ca kiểm thử không đạt và chưa xác nhận đã khắc phục. |
| NOT TESTED | Chưa có ca kiểm thử trực tiếp chứng minh yêu cầu. |

Đường dẫn triển khai backend trong các bảng tính tương đối từ `src/backend/` của nhóm, trừ đường dẫn có tiền tố `frontend/` (từ `src/`) hoặc đường dẫn tài liệu. Các đường dẫn minh chứng ở mục 6 tính từ thư mục `report/`, nơi đặt RTM. BDD chỉ là đặc tả Gherkin, không phải kết quả chạy tự động.

## 2. Truy vết yêu cầu chức năng (FR)

Toàn bộ 35 yêu cầu chức năng trong SRS v1.0 đều có một hàng. Các test backend BE/UT sử dụng dữ liệu giả lập; frontend FE là thử nghiệm trực tiếp; RX là đánh giá trên ảnh mẫu trước chỉnh sửa.



| Mã SRS | Mã Word | Yêu cầu SRS | US / UC / BDD | Mã nguồn / API | Test / minh chứng | Trạng thái | Kết quả và giới hạn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FR01 | FR-01 | Tìm thuốc theo tên | US01 / UC01 / BDD-01 | api/drug.py; GET /medicines | BE04, BE05, FE03 | PASS | Tra cứu, phân trang và trả kết quả đúng trên dữ liệu test. |
| FR02 | FR-02 | Gợi ý tên khi nhập | US10 / UC01 / BDD-03 | api/entry.py; services/suggest_service.py | BE09, FE10 | PASS | Gợi ý tên có dữ liệu; chặn truy vấn rỗng. |
| FR03 | FR-03 | Xem chi tiết thuốc | US02 / UC02 / BDD-04 | api/drug.py; GET /medicines/{id} | BE07, FE04 | PASS | Chi tiết hoạt chất và trường hợp ID không tồn tại. |
| FR04 | FR-04 | Xem thuốc cùng hoạt chất | US04 / UC04 / BDD-05 | api/drug.py; /detail-with-alternatives | BE08 | PASS | API trả sản phẩm có tập hoạt chất trùng khớp; chưa kiểm thử UI riêng. |
| FR05 | FR-33 | Thông báo không tìm thấy | US01, US20 / UC01 / BDD-02 | api/drug.py; GET /medicines | BE05, FE05 | PASS | Trả danh sách rỗng và thông báo không tìm thấy. |
| FR06 | FR-05 | Tải ảnh bao bì | US03 / UC03 / BDD-06, BDD-10 | api/ocr.py; POST /api/v1/medicines/identify-by-image | BE32–BE34, FE08 | PARTIAL | API nhận ảnh hợp lệ, từ chối tệp sai; UI chỉ thử không chọn ảnh. |
| FR07 | FR-06 | Nhận diện tên và hàm lượng | US03 / UC03 / BDD-06, BDD-07 | services/package_recognition.py; groq_vision_service.py | BE32, UT06, UT16 | PARTIAL | Đã thử tên, dạng bào chế, hàm lượng thiếu và so chữ ký; chưa đo OCR bao bì thật. |
| FR08 | FR-07 | Đối chiếu sản phẩm | US03, US12 / UC03 / BDD-13, BDD-14 | services/package_matching.py; api/ocr.py | BE32, UT06 | PARTIAL | Kiểm tra sản phẩm khớp chính xác; chưa bao quát ảnh mờ/khớp gần. |
| FR09 | FR-07 | Xác nhận sản phẩm ứng viên | US12 / UC03 / BDD-16 | api/ocr.py; frontend/src/App.tsx | — | NOT TESTED | Chưa có ca thao tác chọn ứng viên bao bì riêng. |
| FR10 | FR-08 | Tải ảnh đơn thuốc | US05 / UC05 / BDD-08, BDD-10 | api/ocr.py; POST /api/v1/ocr/scan | BE30, BE33, BE34, FE08, RX01–RX04 | PASS | API upload ảnh và xử lý lỗi; bốn ảnh được phân tích thực tế; UI test trống riêng. |
| FR11 | FR-09, FR-10 | Trích xuất danh sách thuốc | US05 / UC05 / BDD-08, BDD-09 | services/ocr_service.py; prescription_parser.py | BE30, UT04, RX01–RX04 | PARTIAL | Parser mẫu đạt, recall tên thuốc thực tế 69,2%; còn bỏ sót và sai dòng. |
| FR12 | FR-10 | Hiển thị hàm lượng và cách dùng | US05 / UC05 / BDD-08 | services/table_parser.py; medicine_postprocess.py | BE30, UT02–UT05, RX01–RX04 | PARTIAL | Tên/hàm lượng/số lượng, ngày có test; cách dùng chưa đo chính xác đầy đủ. |
| FR13 | FR-12 | Đánh dấu thông tin cần kiểm tra | US07, US11 / UC05 / BDD-09, BDD-14, BDD-17 | services/medicine_matching_service.py; medicine_postprocess.py | BE15, BE18, RX01–RX04 | PARTIAL | Có trạng thái thiếu; chưa bao phủ mọi cảnh báo OCR/khớp gần. |
| FR14 | FR-14 | Nhập đơn thủ công | US06 / UC06 / BDD-11, BDD-12 | api/entry.py; POST /api/v1/prescriptions/manual | BE22, BE23, FE09, FE11 | PASS | Lưu đơn và đầu vào lỗi tại API; UI thử nhập và kiểm tra nhanh (không lưu). |
| FR15 | FR-13, FR-26 | Chỉnh sửa tên và thông tin thuốc | US14 / UC05, UC09 / BDD-21 | api/profiles.py; PUT /history/{id}/medicines | BE24, BE29 | PARTIAL | Backend thay danh sách và lưu; chưa có test UI sửa từng trường trên đơn đã quét. |
| FR16 | FR-13, FR-16 | Xác nhận sản phẩm và hoạt chất | US11, US12, US13 / UC05 / BDD-16, BDD-18 | api/profiles.py; services/medicine_matching_service.py | BE24, BE15 | PARTIAL | Đã thử ID sản phẩm xác nhận và loại hoạt chất chưa xác minh; chưa thử thao tác xác nhận hoạt chất riêng. |
| FR17 | FR-15 | Phân tích lại đơn sau chỉnh sửa | US15 / UC05, UC09 / BDD-22 | api/profiles.py; POST /history/{id}/reanalyze | BE24, FE12 | PARTIAL | Reanalyze đơn đã lưu đạt ở API; FE12 lỗi kết quả cũ trên luồng kiểm tra nhanh (xem SUP03). |
| FR18 | FR-11, FR-16 | Xác định hoạt chất | US13 / UC07 / BDD-13, BDD-17 | services/medicine_matching_service.py; ingredient_names.py | BE07, BE12, BE15, BE18 | PASS | Hoạt chất đã xác minh được dùng; liên kết chưa xác minh bị loại. |
| FR19 | FR-17 | Đối chiếu cặp hoạt chất | US07 / UC07 / BDD-19, BDD-20 | services/drug_interaction_service.py; api/interactions.py | BE12, BE13, BE17 | PASS | Đã đối chiếu cặp có/không có bản ghi với dữ liệu giả lập. |
| FR20 | FR-19, FR-35 | Hiển thị cảnh báo và nguồn | US07 / UC07 / BDD-19 | services/drug_interaction_service.py; interaction_summary.py | BE12, UT14, FE11 | PARTIAL | Có kiểm tra mức độ/nguồn giả lập và cảnh báo UI; chưa kiểm chứng đủ nội dung y khoa. |
| FR21 | FR-20, FR-35 | Thông báo phạm vi dữ liệu thiếu | US07, US20 / UC07 / BDD-17, BDD-20 | services/interaction_summary.py; drug_interaction_service.py | BE13, BE15, BE18, UT10, FE11 | PASS | Thông báo phạm vi thiếu, không đánh đồng không tìm thấy với an toàn. |
| FR22 | FR-21, FR-31 | Kiểm tra nhiều đơn được chọn | US16 / UC07, UC08 / BDD-26 | api/ocr.py; api/profiles.py; cross_prescription_pairs.py | BE27, BE28, UT08, UT09, FE07, FE14 | PASS | API kiểm tra liên đơn và lọc dữ liệu; UI thử trạng thái chưa đủ đơn, chưa E2E dữ liệu hợp lệ. |
| FR23 | FR-22 | Lưu lịch sử tra cứu | US09 / UC09 / BDD-27 | api/drug.py; GET /medicines/history/list | BE10, FE06 | PASS | Lưu từ khóa và phân tách theo phiên. |
| FR24 | FR-24 | Lưu kết quả phân tích | US05, US06, US09 / UC09 / BDD-27 | api/ocr.py; api/entry.py | BE22, BE30, BE31, BE32 | PASS | Lưu kết quả ảnh/nhập tay và phân loại lịch sử. |
| FR25 | FR-23, FR-25 | Xem chi tiết lịch sử | US09 / UC09 / BDD-27 | api/ocr.py; api/drug.py; GET /history/{id} | BE10, BE22, BE30, FE06, FE07 | PASS | API xem bản ghi; UI lịch sử tra cứu và chuyển tab; chi tiết đơn chưa E2E. |
| FR26 | FR-23, FR-26 | Xóa lịch sử | US19 / UC09 / BDD-28 | api/ocr.py; api/drug.py; DELETE lịch sử | BE10, BE22, BE30 | PASS | API xóa và giới hạn phiên; chưa thử UI xóa lịch sử. |
| FR27 | FR-27 | Tạo hồ sơ | US08 / UC08 / BDD-23 | api/profiles.py; POST /api/v1/profiles | BE20, BE21, FE13 | PASS | Tạo hồ sơ, từ chối tên rỗng hoặc quá dài. |
| FR28 | FR-28 | Xem danh sách hồ sơ | US08 / UC08 / BDD-23 | api/profiles.py; GET /profiles | BE20, FE13 | PASS | UI thấy hồ sơ mới; API kiểm tra danh sách phiên khác rỗng. |
| FR29 | FR-28, FR-30 | Xem đơn thuộc hồ sơ | US08, US18 / UC08 / BDD-25 | api/profiles.py; GET /profiles/{id} | BE25, BE26, FE14 | PARTIAL | API kiểm tra số đơn và gán; UI xem hồ sơ chưa có đơn, chưa thử hồ sơ có đơn. |
| FR30 | FR-29 | Đổi tên hồ sơ | US17 / UC08 / BDD-24 | api/profiles.py; PATCH /profiles/{id} | BE20 | PASS | API đổi tên và kiểm tra giới hạn phiên; chưa thử UI. |
| FR31 | FR-30 | Gán hoặc bỏ gán đơn | US18 / UC08 / BDD-25 | api/profiles.py; PATCH /history/{id}/profile | BE25, BE29 | PASS | Gán/bỏ gán; kiểm tra thao tác chéo phiên. |
| FR32 | FR-29 | Xóa hồ sơ | US08 / UC08 / BDD-29 | api/profiles.py; DELETE /profiles/{id} | BE20, BE25, BE26 | PASS | Xóa, giữ hoặc xóa lịch sử liên quan tại API; chưa thử UI. |
| FR33 | FR-32 | Kiểm tra định dạng ảnh | US20 / UC03, UC05 / BDD-10 | api/ocr.py; services/groq_vision_service.py | BE33, BE34, UT15, FE08 | PASS | Tệp không hỗ trợ, rỗng và quá giới hạn; kiểm tra MIME mẫu. |
| FR34 | FR-34 | Thông báo lỗi dịch vụ | US20 / UC03, UC05 / BDD-30 | api/ocr.py; services/groq_vision_service.py | BE35–BE37, BE40 | PARTIAL | Backend phản hồi lỗi upstream, timeout, thiếu key; chưa kiểm tra lỗi mạng UI đầu-cuối. |
| FR35 | NFR-26 | Kiểm tra trạng thái backend | US20 / — / BDD-31 | main.py; GET /health | BE01 | PASS | Health JSON phản ánh database test và ready=true. |

## 3. Truy vết yêu cầu phi chức năng (NFR)

| Mã SRS | Mã Word | Yêu cầu SRS | Mã nguồn / minh chứng thiết kế | Test / minh chứng | Trạng thái | Kết quả và giới hạn |
| --- | --- | --- | --- | --- | --- | --- |
| NFR01 | NFR-05 | Giao diện tiếng Việt | frontend/src/App.tsx | FE01, FE03, FE04, FE13 | PASS | Quan sát UI tiếng Việt desktop. |
| NFR02 | NFR-06 | Giao diện thích ứng màn hình | frontend/src/index.css | FE01, FE15; khảo sát | PARTIAL | Chỉ smoke test desktop. Không có ma trận viewport; góp ý mobile không thay cho test. |
| NFR03 | NFR-13, FR-34 | Thông báo lỗi dễ hiểu | api/ocr.py; frontend/src/App.tsx | BE35–BE37, BE40, FE05 | PARTIAL | Có thông báo backend và UI không tìm thấy; chưa test lỗi upload/network UI. |
| NFR04 | NFR-02 | Hiển thị trạng thái đang xử lý | frontend/src/App.tsx | FE03, FE11, FE12 | PARTIAL | Thấy trạng thái tìm kiếm/phân tích; FE12 giữ trạng thái cũ; chưa test chờ OCR UI. |
| NFR05 | NFR-09, FR-13 | Cho phép sửa dữ liệu nhận diện | api/profiles.py; frontend/src/App.tsx | BE24 | PARTIAL | Backend sửa được; UI sửa đơn ảnh chưa thử toàn luồng. |
| NFR06 | NFR-01 | Mục tiêu tra cứu nhanh trong điều kiện bình thường | api/drug.py; services/suggest_service.py | FE03; khảo sát | PARTIAL | Tra cứu phản hồi; chưa đo p50/p95, tải đồng thời hoặc SLA; tốc độ khảo sát 3,75/5. |
| NFR07 | NFR-03 | Timeout gọi AI có giới hạn | services/groq_vision_service.py; disease_hint_service.py | BE36, BE40 | PASS | Timeout mô phỏng và lỗi AI được xử lý; không đo thời gian thực. |
| NFR08 | NFR-03, NFR-13 | Không treo giao diện khi lỗi mạng | frontend/src/App.tsx; api/ocr.py | BE35, BE36 | NOT TESTED | Backend lỗi có kiểm tra nhưng chưa ngắt mạng thử UI. |
| NFR09 | NFR-13, NFR-19, FR-32 | Kiểm tra dữ liệu đầu vào | api/drug.py; api/ocr.py; api/entry.py; api/profiles.py | BE03, BE06, BE11, BE16, BE19, BE21, BE23, BE33, BE34, FE02, FE08 | PASS | Kiểm tra một số đầu vào lỗi; không đồng nghĩa audit toàn bộ. |
| NFR10 | NFR-18 | Không lộ khóa API trong frontend | services/groq_vision_service.py; disease_hint_service.py | BE37; rà mã backend | PARTIAL | Key lấy từ biến môi trường backend; chưa quét toàn bộ frontend/bundle đã deploy. |
| NFR11 | NFR-20 | HTTPS trên bản trực tuyến | Website online; cấu hình triển khai | FE01; URL HTTPS trong báo cáo | PARTIAL | HTTPS frontend quan sát được; chưa kiểm tra TLS và mọi request đến backend. |
| NFR12 | NFR-21 | CORS giới hạn origin cấu hình | main.py; CORSMiddleware | Rà mã cấu hình | PARTIAL | Có danh sách origin cấu hình; chưa chạy preflight với origin hợp lệ/không hợp lệ. |
| NFR13 | NFR-16, NFR-18 | Không lưu khóa vào Git | services/groq_vision_service.py; cấu hình môi trường | Rà mã backend | PARTIAL | Không phát hiện key thật trong mã adapter đã xem; chưa quét secret toàn lịch sử Git. |
| NFR14 | NFR-10, NFR-22 | Hạn chế trả văn bản OCR thô | services/ocr_service.py | BE30 | PASS | Mặc định không trả raw OCR hoặc marker cá nhân giả lập trong API/lịch sử; có thể cấu hình debug, không bảo đảm ẩn danh ảnh gửi AI. |
| NFR15 | NFR-22 | Không dùng dữ liệu cá nhân thật khi demo | Dữ liệu demo và minh chứng ẩn danh | Test fixture; OCR evidence; FE13 | PARTIAL | Test BE/FE dữ liệu giả lập; ảnh OCR minh chứng cắt vùng thuốc. Ảnh gốc có thông tin định danh, chưa xác nhận demo cuối đã thay bằng dữ liệu tổng hợp. |
| NFR16 | NFR-14 | Phân lớp mã nguồn | src/backend/api/, services/, database/; frontend | Rà cấu trúc mã nguồn | PASS (review) | Có phân lớp; kiểm tra cấu trúc, không phải test thực thi. |
| NFR17 | NFR-16, NFR-25 | Tách cấu hình môi trường | services/processing_mode.py; groq_vision_service.py | UT07, BE37 | PASS | Chế độ môi trường khác nhau và thiếu biến key. |
| NFR18 | NFR-24 | API có tài liệu OpenAPI | main.py; API docs | BE02 | PASS | OpenAPI JSON trả về và endpoint OCR xuất hiện. |
| NFR19 | NFR-23, NFR-25 | Có hướng dẫn cài đặt | README.md; hướng dẫn cài đặt | Test_Report_Final.md mục 7; rà tài liệu | PARTIAL | Có hướng dẫn chạy test; chưa cài đặt toàn bộ dự án từ sạch theo README cuối. |
| NFR20 | NFR-26 | Có health check | main.py; GET /health | BE01 | PASS | Xác nhận API và database test sẵn sàng. |
| NFR21 | — | Có nhật ký HTTP | Uvicorn / FastAPI access log | Log chạy đã ghi nhận; chưa kiểm tra riêng | NOT TESTED | Có log HTTP khi chạy, chưa nghiệm thu log/retention. |
| NFR22 | NFR-17 | Có khả năng khôi phục danh mục | prepare_database.py; database/migrations.py | UT11, UT12 | PARTIAL | Migration giữ dữ liệu và backup đạt, chưa thử quy trình khôi phục catalog từ đầu. |
| NFR23 | NFR-08, NFR-09, FR-20 | Xử lý thiếu hoạt chất rõ ràng | services/medicine_matching_service.py; drug_interaction_service.py | BE15, BE18, UT10 | PASS | Thiếu hoạt chất và phạm vi không đầy đủ được đánh dấu. |
| NFR24 | NFR-12, FR-35 | Không khẳng định an toàn khi thiếu dữ liệu | services/interaction_summary.py; drug_interaction_service.py | BE13, UT10, FE11 | PASS | Không có bản ghi không phải xác nhận an toàn. |
| NFR25 | — | Kiểm thử hồi quy nghiệp vụ | src/backend/tests/ | BE01–BE40, UT01–UT16 | PASS | 99 lượt đạt sau bản vá ngày kê; 2 fail ban đầu được sửa, có log trước/sau. |
| NFR26 | — | Mục tiêu coverage module cốt lõi ≥60% (chưa đo) | src/backend/.coveragerc; pytest-cov | Coverage XML | PARTIAL | Toàn backend 60,8%; API 87,4%; services 55,5%, parser đơn 33,2%. Không khẳng định tất cả module cốt lõi đạt 60%. |

### 3.1. Các yêu cầu bổ sung từ báo cáo Word / v1.1

Những tiêu chí có trong Word nhưng không có hàng riêng trong SRS cũ hoặc có phạm vi mới:

| ID RTM | Mã Word / nguồn | Yêu cầu | Mã nguồn | Test / minh chứng | Kết quả |
|---|---|---|---|---|---|
| SUP01 | FR-18 | Phát hiện trùng hoạt chất | services/drug_interaction_service.py | BE14, UT10 | PASS — phát hiện trùng trên dữ liệu giả lập. |
| SUP02 | NFR-04 | Hạn chế xử lý ảnh lặp bằng cache | services/image_cache_service.py; ocr_service.py | BE31, UT13 | PASS — cache hit, không gọi lại provider; xử lý cache hỏng. |
| SUP03 | FR-14, FR-15; FE-BUG-01 | Khi danh sách thuốc thay đổi, không tiếp tục hiển thị kết quả kiểm tra nhanh cũ như kết quả hiện tại | frontend/src/App.tsx | FE12 | FAIL — xóa thuốc nhưng vẫn thấy kết quả 2/2 và trạng thái hoàn tất. |
| SUP04 | Báo cáo mục 6.5; AI_USAGE.md | Gợi ý nhóm chỉ định từ thuốc đã đối chiếu; không phải chẩn đoán | api/ocr.py; services/disease_hint_service.py | BE38–BE40 | PARTIAL — test payload giới hạn dữ liệu, thiếu căn cứ, lỗi AI; chưa đo chất lượng nội dung sinh thực tế. |
| SUP05 | Báo cáo mục 5; v1.1 | Chế độ sáng/tối | frontend/src/App.tsx; index.css | FE15, phản hồi khảo sát | PARTIAL — chuyển chế độ đạt; chưa đo tương phản, khảo sát có góp ý chữ khó nhìn. |
| SUP06 | NFR-07, NFR-08 (Word) | Hiển thị nhất quán chi tiết, trạng thái đối chiếu và cảnh báo | services/medicine_matching_service.py; frontend/src/App.tsx | FE04, FE11, RX01–RX04 | PARTIAL — có trạng thái rõ, chưa kiểm thử đầy đủ mọi trường hợp ứng viên. |
| SUP07 | NFR-15 (Word) | Quản lý mã nguồn bằng Git | PR #60, lịch sử commit | Đối chiếu PR đã được nhóm cung cấp | PASS (review) — có PR; cần xác nhận SHA bản chấm cuối. |
| SUP08 | NFR-23, NFR-24 (Word) | Truy cập qua web; Frontend–Backend giao tiếp REST JSON | main.py; api/; website | FE01, BE01, BE02, BE05 | PASS — web online và API JSON được thử; chưa xác minh cùng commit. |
| SUP09 | FR-11 (Word) | Chuẩn hóa và đối chiếu tên, hàm lượng thuốc sau OCR | services/medicine_postprocess.py; medicine_matching_service.py | BE30, UT01–UT06, RX01–RX04 | PARTIAL — các hàm và mẫu giả lập đạt, kết quả thật còn sai hoặc thiếu dòng. |
| SUP10 | BR07; Báo cáo mục 6.5 | Phân tách phiên lịch sử/hồ sơ, không coi hồ sơ là tài khoản đăng nhập | database/database.py; api/ | BE03, BE10, BE20, BE22, BE29 | PASS ở các ca phân tách phiên; chưa có xác thực/phân quyền tài khoản hoàn chỉnh. |

## 4. Truy vết yêu cầu nghiệp vụ và yêu cầu người dùng

### 4.1. Yêu cầu nghiệp vụ (BR)

| ID | Yêu cầu gốc | Yêu cầu liên quan | Test / minh chứng và trạng thái |
|---|---|---|---|
| BR01 | Thông tin chỉ mang tính tham khảo | FR20, FR21, NFR24 | FE04, FE11; có cảnh báo giới hạn (PASS trong phạm vi UI thử). |
| BR02 | Không tự suy đoán thông tin thuốc thiếu căn cứ | FR13, FR16, NFR14, NFR23 | UT03, UT16, BE15, RX01–RX04; PARTIAL — vẫn có lỗi OCR, chưa chứng minh không suy đoán mọi trường hợp. |
| BR03 | Ưu tiên đối chiếu tên và hàm lượng chính xác | FR07, FR08, FR18, SUP09 | BE32, UT02, UT06; PARTIAL — chưa đo đối chiếu sản phẩm thực tế đủ lớn. |
| BR04 | Cảnh báo dựa trên hoạt chất và nguồn dữ liệu | FR18–FR20 | BE12, UT14; PASS với nguồn giả lập, chưa thẩm định y khoa. |
| BR05 | Không phát hiện tương tác không đồng nghĩa an toàn | FR21, NFR24 | BE13, FE11; PASS — không có bản ghi không đồng nghĩa an toàn. |
| BR06 | Cho phép người dùng xác nhận thông tin chưa chắc chắn | FR09, FR15–FR17 | BE24; PARTIAL — thao tác chọn/sửa UI còn thiếu test. |
| BR07 | Hồ sơ tổ chức đơn thuốc, không phải tài khoản xác thực | FR27–FR32, SUP10 | BE20–BE29, FE13, FE14; PASS trong phạm vi phiên trình duyệt và hồ sơ giả lập. |
| BR08 | Không dùng dữ liệu bệnh nhân thật trên bản demo công khai | NFR15 | Minh chứng OCR đã cắt; test dùng dữ liệu giả lập, PARTIAL — cần rà toàn bộ ảnh/video demo cuối. |

### 4.2. Yêu cầu người dùng (UR)

| ID | Nhu cầu gốc | Yêu cầu chức năng tương ứng | Ca kiểm thử tiêu biểu |
| --- | --- | --- | --- |
| UR01 | Tìm thuốc nhanh | FR01, FR02, FR05 | BE05, BE09, FE03, FE05, FE10 |
| UR02 | Xem thông tin thuốc | FR03 | BE07, FE04 |
| UR03 | Tìm thuốc cùng hoạt chất | FR04 | BE08 |
| UR04 | Nhận diện bao bì | FR06–FR09 | BE32, UT06, UT16, FE08; còn thiếu chọn ứng viên |
| UR05 | Đọc đơn thuốc ảnh | FR10–FR13 | BE30, UT02–UT05, RX01–RX04 |
| UR06 | Nhập đơn thủ công | FR14 | BE22, BE23, FE09, FE11 |
| UR07 | Sửa và xác nhận kết quả | FR13, FR15–FR17 | BE24, BE29; FE12 là lỗi luồng nhanh liên quan |
| UR08 | Kiểm tra tương tác | FR18–FR20, SUP01 | BE12, BE14, BE17, FE11 |
| UR09 | Biết khi dữ liệu không đủ | FR13, FR21 | BE13, BE15, BE18, FE11 |
| UR10 | Quản lý lịch sử | FR23–FR26 | BE10, BE22, BE30, BE32, FE06, FE07 |
| UR11 | Quản lý hồ sơ | FR27–FR32 | BE20, BE21, BE25, BE26, FE13, FE14 |
| UR12 | Đối chiếu nhiều đơn | FR22 | BE27, BE28, UT08, UT09, FE07, FE14 |
| UR13 | Nhận thông báo lỗi rõ ràng | FR05, FR33, FR34 | BE33–BE37, BE40, FE05, FE08 |

## 5. Tổng hợp phạm vi truy vết

| Nhóm | Tổng yêu cầu | PASS | PASS (review) | PARTIAL | FAIL | NOT TESTED |
|---|---:|---:|---:|---:|---:|---:|
| FR SRS | 35 | 22 | 0 | 12 | 0 | 1 |
| NFR SRS | 26 | 10 | 1 | 13 | 0 | 2 |

- 35/35 FR và 26/26 NFR được đưa vào ma trận; đây là số yêu cầu được **lập truy vết**, không phải tỷ lệ yêu cầu nghiệm thu đạt.
- 99 lượt pytest là số lần thực thi (gồm tham số hóa), không phải số yêu cầu; 14/15 FE là kết quả UI; recall OCR là chỉ số nhận diện. Không cộng hoặc lấy trung bình các chỉ số này.
- Lỗi FE12 được ghi riêng ở SUP03; FR17 được đánh giá PARTIAL vì API reanalyze đơn đã lưu đạt, còn UI liên quan chưa hoàn chỉnh.
- Ưu tiên còn lại: sửa/retest FE12; thử chọn ứng viên, sửa đơn ảnh, liên đơn trên UI; tăng tập ảnh tổng hợp OCR và kiểm thử hiệu năng, responsive, bảo mật (CORS, secret scan).

## 6. Index minh chứng và cách đối chiếu

### 6.1. Tài liệu yêu cầu và thiết kế

Các liên kết giả định tài liệu kiến trúc được đặt đúng cấu trúc `report/architecture/` như gói đã cung cấp. Nếu nhóm đổi tên thư mục, điều chỉnh liên kết tương ứng trước khi nộp.

- [SRS v1.0](architecture/SRS%20v1.0.md) — nguồn mã FR/NFR/BR/UR.
- [User Stories](architecture/user_stories.md), [Use Case](architecture/usecase_specifications.md), [BDD](architecture/BDD_Scenarios.md).
- [API Documentation](architecture/api_documentation.md), [Architecture](architecture/architecture.md), [Database](architecture/database.md).
- Báo cáo Word cuối kỳ: Chương 2, mục 2.1.2–2.1.3 (mã Word); Chương 4, mục 4.6 (backend/OCR); Chương 5, mục 5.6 (frontend).
- [AI_USAGE.md](../AI_USAGE.md) — phạm vi AI, nguồn mã và kiểm chứng.

### 6.2. Mã nguồn test và kết quả

| Mã test | File test / kết quả |
|---|---|
| BE01–BE11 | [test_catalog.py](../src/backend/tests/test_catalog.py) |
| BE12–BE19 | [test_interactions.py](../src/backend/tests/test_interactions.py) |
| BE20–BE29 | [test_history_profiles.py](../src/backend/tests/test_history_profiles.py) |
| BE30–BE40 | [test_ocr_ai.py](../src/backend/tests/test_ocr_ai.py) |
| UT01–UT16 | [test_services.py](../src/backend/tests/test_services.py) |
| Tất cả BE/UT | [Danh sách lượt test CSV](evidence/backend/test_cases.csv), [pytest log trước sửa](evidence/backend/pytest_before.txt), [pytest log sau sửa](evidence/backend/pytest_after.txt), [JUnit sau sửa](evidence/backend/junit_after.xml), [coverage XML](evidence/backend/coverage_after.xml) |
| UT04 — hồi quy sửa ngày | [Bản vá](evidence/backend/fix_date_parser.patch) và log sau sửa |
| FE01–FE15 | [Báo cáo UI và ảnh chụp](evidence/frontend/TEST_REPORT_FRONTEND.md) |
| FE12 — lỗi chưa xử lý | [Ảnh kết quả cũ](evidence/frontend/screenshots/ThamThuoc_FE_stale_result.jpg) |
| RX01–RX04 | [Báo cáo OCR](evidence/ocr/OCR_Evaluation.md), [bảng CSV đối chiếu](evidence/ocr/ocr_cases.csv) |
| Tổng hợp | [Test Report Final](Test_Report_Final.md) |

**Cách tra:** Ví dụ FR19 → BE12 → mở test_interactions.py, tìm `test_BE12_found_pair` → đối chiếu mục cùng ID trong log sau sửa/CSV. Các ca UI hoặc OCR tra theo mã FE/RX trong báo cáo tương ứng. Các BDD không có log thực thi riêng; test BE/UT/FE là bằng chứng tương ứng khi nội dung test phù hợp.

## 7. Kiểm thử lại và bảo trì RTM

- Khi sửa tính năng hoặc yêu cầu, cập nhật SRS và RTM, bổ sung ca test, chạy lại bộ hồi quy và lưu log.
- Trước khi nộp cuối: kiểm tra liên kết tương đối, xác nhận tài liệu và minh chứng đã nằm đúng thư mục, ghi đúng SHA commit dùng để chấm trong bài làm Teams, bảo đảm bản public không chứa dữ liệu định danh/secret. RTM ngày 16/12 không xác nhận các thay đổi sau thời điểm lập.
- Các kết quả này đánh giá chức năng phần mềm, không xác nhận độ an toàn của đơn thuốc hay tính chính xác y khoa của mọi bản ghi.
