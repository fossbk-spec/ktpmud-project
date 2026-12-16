# CONTRIBUTIONS — ThamThuoc v1.1

## 1. Thông tin nhóm

| Nội dung | Thông tin |
|---|---|
| Đề tài | CS-10 — Hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc |
| Mã nhóm | 173820_n06 |
| Số thành viên | 2 |
| Ngày cập nhật | 16/12/2026 |
| Pull Request | [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60) |

Bản công khai sử dụng mã TV01 và TV02 thay cho họ tên, MSSV hoặc thông tin liên hệ. Hai mã tương ứng với thứ tự thành viên trong bìa báo cáo riêng nộp giảng viên.

## 2. Phân công thành viên

| Thành viên | Phụ trách chính | Công việc phối hợp |
|---|---|---|
| TV01 | Phát triển frontend, giao diện và trải nghiệm người dùng; chuẩn bị slide bảo vệ. | Cùng TV02 tích hợp các chức năng, kiểm thử sản phẩm và hoàn thiện báo cáo, tài liệu. |
| TV02 | Phát triển backend, xây dựng và xử lý dữ liệu thuốc/tương tác; OCR, phân tích đơn thuốc; tham gia phát triển một phần frontend. | Cùng TV01 tích hợp frontend/backend, kiểm thử sản phẩm và hoàn thiện báo cáo, tài liệu. |

Hai thành viên cùng tham gia kiểm thử, rà soát lỗi, tổng hợp kết quả và làm báo cáo. Bảng ghi nhận phạm vi công việc thực tế do nhóm cung cấp; không quy đổi thành tỷ lệ phần trăm khi chưa có số liệu thống nhất.

## 3. Bảng công việc và minh chứng của nhóm

| Mã | Hạng mục | Phụ trách | Công việc và kết quả | Minh chứng | Trạng thái 16/12 |
|---|---|---|---|---|---|
| CV01 | Phân tích yêu cầu | Nhóm | Xác định phạm vi MVP, yêu cầu chức năng/phi chức năng, User Story và BDD. | [SRS](report/architecture/SRS%20v1.0.md), [User Stories](report/architecture/user_stories.md), [BDD](report/architecture/BDD_Scenarios.md) | Có tài liệu |
| CV02 | Thiết kế hệ thống | Nhóm | Thiết kế kiến trúc, Use Case, C4, Sequence, Class, ERD và đặc tả API. | [Kiến trúc](report/architecture/architecture.md), [CSDL](report/architecture/database.md), [API](report/architecture/api_documentation.md) | Có tài liệu |
| CV03 | Backend và dữ liệu | TV02 | Xây dựng FastAPI, SQLite, tra cứu thuốc, đối chiếu hoạt chất, kiểm tra tương tác, hồ sơ và lịch sử. | [Backend](src/backend/), [API](src/backend/api/), [Database](src/backend/database/) | Đã triển khai |
| CV04 | OCR và AI | TV02 | Nhận dạng ảnh đơn thuốc/bao bì, parser, chuẩn hóa, đối chiếu danh mục, gợi ý nhóm chỉ định. | [OCR](src/backend/services/ocr_service.py), [Groq Vision](src/backend/services/groq_vision_service.py), [AI_USAGE](AI_USAGE.md) | Đã triển khai; còn hạn chế OCR |
| CV05 | Frontend | TV01 (chính), TV02 (phối hợp) | Xây dựng giao diện React/TypeScript, tra cứu, phân tích đơn, lịch sử, hồ sơ, sáng/tối và hiển thị cảnh báo. | [Frontend](src/frontend/), [Website demo](https://thamthuoc.vercel.app/) | Đã triển khai; còn lỗi FE12 |
| CV06 | Tích hợp và triển khai | Nhóm; TV01 và TV02 phối hợp tích hợp | Kết nối frontend/backend, cấu hình môi trường, Render, Vercel, quản lý Git và PR. | [README](README.md), [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60) | Có demo trực tuyến |
| CV07 | Kiểm thử backend | TV01, TV02 | Viết/chạy test, phát hiện và sửa lỗi ngày kê; 99/99 lượt đạt sau sửa, line coverage 60,8%. | [Bộ test](src/backend/tests/), [Log pytest](report/evidence/backend/pytest_after.txt), [Coverage](report/evidence/backend/coverage_after.xml) | Đã thực hiện |
| CV08 | Kiểm thử frontend | TV01, TV02 | Kiểm thử trực tiếp 15 ca; 14 đạt, ca FE12 chưa đạt. | [Báo cáo frontend](report/evidence/frontend/TEST_REPORT_FRONTEND.md), [Ảnh lỗi](report/evidence/frontend/screenshots/ThamThuoc_FE_stale_result.jpg) | Đã thực hiện; cần sửa/retest |
| CV09 | Đánh giá OCR | TV01, TV02 | Đối chiếu 4 ảnh khác nhau; nhận diện đúng 9/13 tên thuốc, recall 69,2%. | [Báo cáo OCR](report/evidence/ocr/OCR_Evaluation.md), [CSV](report/evidence/ocr/ocr_cases.csv) | Đã đánh giá; tập mẫu nhỏ |
| CV10 | Khảo sát người dùng | Nhóm | Tổng hợp 24 phản hồi, 6 góp ý; 22/24 hài lòng hoặc rất hài lòng. | Báo cáo Word cuối kỳ — Phụ lục A | Đã thực hiện |
| CV11 | Tài liệu và nghiệm thu | TV01, TV02 (báo cáo); TV01 (slide) | Cập nhật báo cáo, RTM, khai báo AI, tài liệu kiểm thử, slide và link demo. | [RTM](report/RTM.md), [Test Report](report/Test_Report_Final.md), [AI_USAGE](AI_USAGE.md), [Slides](slides/) | Đã bổ sung tài liệu; cần rà bản cuối |
| CV12 | Review chéo và nộp cuối | Nhóm (kế hoạch) | Review theo phân công lớp, rà dữ liệu công khai, đối chiếu SHA commit và PDF Teams. | PR và minh chứng review cần bổ sung | Chưa xác nhận hoàn tất |

## 4. Phân công hoàn thiện trước hạn nộp

| Công việc | Phụ trách | Tiêu chí hoàn thành |
|---|---|---|
| Sửa và kiểm thử lại FE12 | TV01 chính, TV02 phối hợp (dự kiến) | Không giữ kết quả phân tích cũ khi danh sách thuốc thay đổi; có minh chứng retest. |
| Bổ sung review chéo | Cả hai thành viên (dự kiến) | Có minh chứng review theo phân công lớp. |
| Rà báo cáo, slide, video, SRS/RTM và dữ liệu demo | TV01, TV02; TV01 phụ trách slide | Nội dung nhất quán, ảnh đã ẩn danh, không công khai secret hoặc thông tin cá nhân. |
| Đồng bộ GitHub, Drive và bài kiểm tra 3 | Nhóm | Xác nhận commit hash bản chấm và link PR; nộp trước 23:59 ngày 20/12/2026. |
| Chuẩn bị bảo vệ và phản biện | Cả hai thành viên | Hiểu các chức năng, kiến trúc, kiểm thử và giới hạn; cùng tham gia trả lời. |

## 5. Ghi nhận đóng góp và xác nhận

- Minh chứng định lượng được ghi theo **kết quả của nhóm**; không mặc định mọi file do một thành viên tự viết.
- Khi rà soát phân công cá nhân, đối chiếu với sản phẩm bàn giao, commit hoặc lịch sử sửa đổi thực tế. Không dùng số lượng commit làm thước đo duy nhất.
- Việc sử dụng AI trong phát triển được mô tả tại [AI_USAGE.md](AI_USAGE.md); không gán toàn bộ nội dung AI hỗ trợ cho một cá nhân nếu chưa có căn cứ.
- Nhóm chịu trách nhiệm chung về nội dung đã công bố; nếu đề yêu cầu tỷ lệ đóng góp, hai thành viên cần thống nhất số liệu trước khi nộp.

**Căn cứ phân công:** Theo thông tin phân công do nhóm cung cấp ngày 16/12/2026. Các mục ghi “Nhóm” là công việc chung chưa tách chi tiết cho từng người. Các minh chứng là sản phẩm của nhóm, không chứng minh độc lập tác giả của mọi dòng mã.

> Các đường dẫn tương đối giả định cấu trúc bài nộp theo README, thư mục report/architecture/, report/evidence/, src/ và slides/. Cần kiểm tra lại link trong PR cuối.
