# AI_USAGE — THAMTHUOC v1.1

| Thông tin | Nội dung |
|---|---|
| Đề tài | CS-10 — Hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc |
| Nhóm | 173820_n06 |
| Ngày cập nhật | 16/12/2026 |
| Phạm vi khai báo | AI tích hợp trong sản phẩm và AI hỗ trợ quá trình phát triển |

## 1. AI tích hợp trong sản phẩm

| Công cụ / mô hình | Mục đích và phạm vi | Trạng thái |
|---|---|---|
| Groq Vision (mô hình cấu hình qua `GROQ_VISION_MODEL`, mặc định trong mã nguồn: `qwen/qwen3.8-27b`) | Đọc ảnh đơn thuốc và bao bì; trích xuất chữ, số, thông tin thuốc. | Sử dụng trong chế độ triển khai cloud. |
| Groq API — gợi ý bệnh lý liên quan | Tóm tắt tối đa ba nhóm bệnh lý hoặc triệu chứng thuộc chỉ định của thuốc đã đối chiếu. Không dự đoán người dùng mắc bệnh. | Tính năng bổ sung, gọi theo yêu cầu. |
| PaddleOCR | Nhận dạng văn bản ảnh trên môi trường cục bộ. | Phương án local/fallback. |
| Ollama + Qwen2.5:3b | Hỗ trợ chuẩn hóa/trích xuất văn bản OCR hoặc diễn giải kết quả tương tác có sẵn. | Đã thử nghiệm; không bắt buộc trên cloud. |
| Gemini Vision | Khảo sát, thử nghiệm phương án nhận dạng ảnh trong giai đoạn phát triển ban đầu. | Không phải nhà cung cấp đang được cấu hình mặc định trong bản triển khai. |

Tên mô hình Groq ở trên là giá trị mặc định trong mã nguồn; mô hình thực tế phụ thuộc cấu hình triển khai. Nhóm không huấn luyện mô hình AI riêng.

### 1.1. Luồng sử dụng AI

```mermaid
flowchart TD
    A[Ảnh đơn thuốc hoặc bao bì] --> B[OCR / Groq Vision]
    B --> C[Parser và chuẩn hóa theo quy tắc]
    C --> D[Đối chiếu danh mục SQLite]
    E[Nhập tay hoặc sửa thông tin] --> D
    D --> F[Xác minh hoạt chất]
    F --> G[Rà soát tương tác bằng CSDL và luật]
    F --> H[Gợi ý chỉ định thuốc theo yêu cầu]
    G --> I[Hiển thị kết quả và cảnh báo]
    H --> I
```

- Prompt OCR yêu cầu chép đúng nội dung nhìn thấy, giữ thứ tự dòng/cột, đánh dấu phần không rõ và không tự bổ sung tên thuốc, liều dùng hay dữ kiện thiếu.
- AI không tự xác minh hoạt chất, không tự sinh bản ghi tương tác và không quyết định mức nguy hiểm của tương tác. Các bước này sử dụng dữ liệu tham chiếu và quy tắc xử lý của backend.
- Với thuốc chưa xác minh hoạt chất, hệ thống yêu cầu đối chiếu lại và thông báo phạm vi chưa thể rà soát. Không tìm thấy bản ghi tương tác không có nghĩa đơn thuốc an toàn.
- Gợi ý bệnh lý chỉ dùng tên hoạt chất đã xác minh và chỉ định của sản phẩm đã khớp trong CSDL; không gửi toàn bộ hồ sơ bệnh nhân cho chức năng này. Prompt không cho phép chẩn đoán, đưa xác suất mắc bệnh, liều lượng hoặc phác đồ. Giới hạn đầu ra của lời gọi này là 256 completion tokens.

### 1.2. Vị trí mã nguồn minh chứng

| Thành phần | File |
|---|---|
| Cấu hình chế độ OCR/LLM | [processing_mode.py](src/backend/services/processing_mode.py) |
| Tích hợp Groq Vision và prompt nhận dạng | [groq_vision_service.py](src/backend/services/groq_vision_service.py) |
| Điều phối OCR, cache và loại bỏ văn bản thô | [ocr_service.py](src/backend/services/ocr_service.py) |
| Nhận diện bao bì | [package_recognition.py](src/backend/services/package_recognition.py) |
| Parser đơn thuốc | [prescription_parser.py](src/backend/services/prescription_parser.py) |
| Đối chiếu danh mục, xác minh hoạt chất | [medicine_matching_service.py](src/backend/services/medicine_matching_service.py) |
| Phân tích tương tác bằng dữ liệu và luật | [analysis_pipeline.py](src/backend/services/analysis_pipeline.py), [drug_interaction_service.py](src/backend/services/drug_interaction_service.py) |
| Gợi ý chỉ định thuốc | [disease_hint_service.py](src/backend/services/disease_hint_service.py), [api/ocr.py](src/backend/api/ocr.py) |
| OCR cục bộ và Ollama | [local_ocr_service.py](src/backend/services/local_ocr_service.py), [ai_service.py](src/backend/services/ai_service.py) |

## 2. AI hỗ trợ phát triển sản phẩm (SDLC)

Nhóm sử dụng ChatGPT ở nhiều công đoạn, bao gồm đề xuất giải pháp, sinh và chỉnh sửa trực tiếp mã nguồn, không chỉ tra cứu kiến thức. Các nội dung do AI hỗ trợ được đưa vào bài nộp sau khi nhóm lựa chọn, sửa đổi hoặc kiểm tra theo phạm vi có thể thực hiện.

| Công đoạn | Phần AI hỗ trợ | Cách nhóm kiểm tra / minh chứng |
|---|---|---|
| Phân tích yêu cầu | Phân rã chức năng, User Story, BDD, SRS, xác định phạm vi MVP. | Đối chiếu yêu cầu với chức năng thực tế trên website; tài liệu trong `report/`. |
| Thiết kế | Đề xuất kiến trúc, mô hình dữ liệu, API và các sơ đồ. | Đối chiếu sơ đồ với mã nguồn và API triển khai. |
| Lập trình backend | Sinh/chỉnh sửa mã Python: OCR, parser, chuẩn hóa, đối chiếu thuốc, tương tác, API và xử lý lỗi. | Chạy thử API và bộ pytest. |
| Lập trình frontend | Sinh/chỉnh sửa React, TypeScript, CSS; hỗ trợ giao diện, bố cục, lỗi build và trạng thái xử lý. | Chạy frontend, kiểm tra trực tiếp các luồng người dùng. |
| Kiểm thử và gỡ lỗi | Đề xuất ca test, viết test tự động, phân tích traceback, sửa lỗi parser ngày kê, đối chiếu dữ liệu OCR và lập bảng kết quả. | Log pytest thực thi, JUnit, coverage, bản vá, ảnh chụp kiểm thử frontend và kết quả OCR thực tế. |
| Triển khai | Hướng dẫn cấu hình môi trường, Render, Vercel, quy trình Git/GitHub và xử lý xung đột. | Nhóm thực hiện lệnh, kiểm tra website và kết quả CI. |
| Tài liệu | Hỗ trợ soạn và chỉnh báo cáo Word, README, tài liệu kiến trúc, báo cáo kiểm thử, tổng hợp khảo sát và tài liệu khai báo AI này. | Rà số liệu với minh chứng, kiểm tra định dạng và phạm vi chức năng trước khi nộp. |

Không có thống kê đầy đủ số prompt, tỷ lệ dòng mã do AI sinh hay token sử dụng trong quá trình phát triển. Vì vậy nhóm không công bố tỷ lệ phần trăm ước đoán. Nhóm chịu trách nhiệm cuối cùng đối với nội dung, mã nguồn và kết quả công bố; đầu ra AI không được coi là minh chứng độc lập nếu chưa được kiểm chứng.

## 3. Kiểm chứng và đánh giá

Kết quả kiểm thử ngày 16/12/2026:

| Hạng mục | Kết quả đã ghi nhận |
|---|---|
| Backend | 99/99 lượt pytest đạt sau sửa lỗi; line coverage 60,8%. |
| Frontend | 14/15 ca đạt; còn lỗi FE12: giữ kết quả kiểm tra nhanh cũ sau khi xóa thuốc. |
| OCR/trích xuất tên thuốc | 4 ảnh khác nhau, đúng 9/13 tên thuốc (recall 69,2%); precision 81,8%, F1 75,0%. |

- BE30–BE37 kiểm tra luồng OCR/bao bì, cache, ảnh không hợp lệ, giới hạn kích thước, lỗi provider, timeout và thiếu API key.
- BE38–BE40 kiểm tra phạm vi dữ liệu chỉ định dùng cho gợi ý, trường hợp thiếu căn cứ và lỗi dịch vụ AI.
- BE12–BE19 kiểm tra một số tình huống rà soát tương tác và hoạt chất.
- Test backend dùng SQLite giả lập, mô phỏng phản hồi HTTP của Groq; không dùng kết quả này để tuyên bố AI nhận dạng chính xác trên mọi ảnh.
- Đánh giá OCR là đối chiếu đầu ra thực tế với tập ảnh nhỏ; có sai tên, thừa dòng, bỏ sót thuốc. Chưa có đánh giá lâm sàng hoặc đo độ chính xác trên tập ảnh đại diện.
- Chưa xác minh commit triển khai website trùng với commit nộp cuối; cần kiểm tra trước khi nộp.

**Minh chứng:**

- [Bộ test OCR/AI](src/backend/tests/test_ocr_ai.py), [bộ test tương tác](src/backend/tests/test_interactions.py).
- [Báo cáo kiểm thử tổng hợp](report/Test_Report_Final.md).
- [Log pytest sau sửa](report/evidence/backend/pytest_after.txt), [Coverage XML](report/evidence/backend/coverage_after.xml), [JUnit](report/evidence/backend/junit_after.xml).
- [Kết quả OCR](report/evidence/ocr/OCR_Evaluation.md), [dữ liệu đánh giá](report/evidence/ocr/ocr_cases.csv).
- [Báo cáo kiểm thử frontend](report/evidence/frontend/TEST_REPORT_FRONTEND.md).

## 4. Bảo mật, quyền riêng tư và giới hạn

- API key Groq được lấy từ biến môi trường backend; không công khai khóa, token, mật khẩu hoặc file `.env`. Không đưa dữ liệu định danh hoặc hồ sơ sức khỏe cá nhân lên repo công khai.
- Groq Vision nhận ảnh gốc qua API bên thứ ba. Prompt yêu cầu bỏ qua thông tin cá nhân và backend mặc định loại bỏ một số trường văn bản OCR thô khỏi kết quả; đây không phải cơ chế ẩn danh ảnh trước khi gửi. Chỉ sử dụng ảnh tổng hợp hoặc đã loại bỏ dữ liệu định danh để kiểm thử và trình diễn.
- Khi lập minh chứng, ảnh mẫu được cắt vùng danh sách thuốc, không công bố nguyên ảnh đơn thuốc có thông tin bệnh nhân. Kết quả OCR trích đoạn không thay cho log API gốc.
- Hệ thống không yêu cầu đăng nhập; lịch sử được phân tách theo phiên trình duyệt, không đồng nghĩa đã có xác thực tài khoản hay bảo mật hồ sơ bệnh án đầy đủ.
- AI có thể đọc sai, bỏ sót, sinh văn bản không đúng hoặc chậm do chất lượng ảnh, mạng và giới hạn dịch vụ. Prompt không bảo đảm loại trừ hoàn toàn hallucination hoặc prompt injection.
- Người dùng phải kiểm tra tên thuốc, hàm lượng, cách dùng và các cảnh báo. ThamThuoc chỉ hỗ trợ tra cứu, không thay thế bác sĩ/dược sĩ, không chẩn đoán hoặc kê đơn.
- Chưa thực hiện đánh giá bảo mật toàn diện, đánh giá lâm sàng, hoặc đo chi phí/token thực tế trên tập ảnh đại diện.

## 5. Cam kết

Nhóm công khai các công cụ AI và phạm vi sử dụng, ghi nhận cả kết quả đạt và hạn chế, không trình bày kết quả AI như dữ liệu đã được xác thực khi chưa có căn cứ. Nhóm rà soát mã nguồn, số liệu, tài liệu và dữ liệu demo trước khi công bố bản nộp cuối kỳ.

## 6. Bổ sung khai báo AI khi chuẩn bị bài kiểm tra 3 (16/12/2026)

- ChatGPT hỗ trợ đối chiếu đề đánh giá cuối kỳ với tài liệu và mã nguồn đã cung cấp, soạn bản dự thảo trả lời 10 câu, tổ chức minh chứng, soạn bổ sung Project Charter/Backlog, ADR hồi cứu, ERD và từ điển dữ liệu v1.1.
- ChatGPT hỗ trợ viết và chạy script tái lập schema/query plan trên SQLite giả lập; không dùng kết quả đó để khẳng định hiệu năng trên cơ sở dữ liệu production.
- Bản trả lời trên Teams phải được hai thành viên đọc, kiểm tra các đường dẫn, xác nhận đóng góp cá nhân, điền SHA chính thức và ký xác nhận trước khi nộp. Chỉ bản nộp riêng trên Teams chứa thông tin thành viên theo mẫu đề; không đưa bản đó vào repo công khai.
- Không coi văn bản AI soạn là minh chứng độc lập cho kết quả thực nghiệm. Số liệu và đường dẫn đối chiếu với log, mã nguồn, tài liệu, phản hồi khảo sát; ghi rõ các nội dung chưa kiểm chứng.
