# PHẢN BIỆN CUỐI KỲ — NHÓM N06

**Đề tài:** CS-10 — ThamThuoc, hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc.  
**Mã nhóm:** 173820_n06.  
**Bài nộp:** [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60).  
**Ngày cập nhật:** 22/12/2026.

## Câu 1. Review chéo nhóm N28: nhận xét có giá trị nhất và minh chứng

Nhóm bổ sung nội dung vào [report/ReviewCheo_N28.md](report/ReviewCheo_N28.md) sau khi xem video demo và đối chiếu trực tiếp mã nguồn Tuệ Tâm Pharmacy tại [repository N28](https://github.com/tranvan130106-hub/ktpmud-project/tree/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28), commit `ddd5c35`.

**Góp ý có giá trị nhất:** tăng tính toàn vẹn tồn kho tại bước lưu hóa đơn. N28 đã xử lý số lượng không hợp lệ và giới hạn số lượng bán theo tồn kho trên giao diện ([panelBanHang.java, dòng 47–99](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/ui/panelBanHang.java#L47-L99)); cũng đã có transaction để lưu hóa đơn và cập nhật tồn kho, commit khi thành công, rollback khi lỗi ([HoaDonDAO.java, dòng 17–72](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/dao/HoaDonDAO.java#L17-L72)). Đây là điểm tốt của sản phẩm.

Tuy nhiên, khi đọc DAO, nhóm nhận thấy câu lệnh trừ tồn kho chỉ lọc theo mã thuốc, chưa kiểm tra lại số lượng tồn và hạn sử dụng tại thời điểm cập nhật, cũng chưa kiểm tra số dòng được cập nhật ([HoaDonDAO.java, dòng 42–63](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/dao/HoaDonDAO.java#L42-L63)). Nếu hai máy bán hàng cùng nhìn thấy tồn kho 10 và cùng bán 6, có nguy cơ tồn kho âm; nếu dữ liệu đã thay đổi sau khi hiển thị, kiểm tra trên giao diện thôi chưa đủ. Đây là rủi ro suy ra từ mã nguồn, chưa phải lỗi đã tái hiện khi chạy.

Nhóm đề xuất cập nhật tồn kho bằng câu lệnh SQL có điều kiện đủ tồn kho và chưa hết hạn; kiểm tra số dòng cập nhật, rollback toàn bộ hóa đơn nếu điều kiện không thỏa mãn. Bổ sung kiểm thử bán đồng thời, bán thuốc hết hạn và kiểm tra hóa đơn/tồn kho sau giao dịch thất bại. Giải pháp tận dụng transaction hiện có, không phải viết lại hệ thống.

**Minh chứng review:**

- [Nhật ký đọc mã nguồn N28](report/evidence/review_n28/SOURCE_REVIEW.md): commit đã đối chiếu, liên kết tới dòng mã cụ thể, phân tích giao dịch và ca kiểm thử đề xuất.
- [README N28](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/README.md) và [Test Report N28](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/report/Test_Report_v1.md): nhóm N28 báo cáo 37/37 ca kiểm thử thủ công đạt, gồm bốn ca retest. N06 ghi nhận kết quả do N28 công bố, đồng thời đề xuất bổ sung log/ảnh minh chứng trực tiếp cho ca TC27 về thuốc hết hạn, gắn đúng phiên bản chạy thử.
- [Video demo N28](https://drive.google.com/drive/folders/1qAURnztQ2D8s_WRqDNM11exBHIWJh6fI): [ảnh quản lý thuốc 00:20](report/evidence/review_n28/N28_00m20s_quan_ly_thuoc.jpg), [ảnh bán hàng 01:02](report/evidence/review_n28/N28_01m02s_ban_hang.jpg), [ảnh nhập hàng 02:25](report/evidence/review_n28/N28_02m25s_nhap_hang.jpg).
- [ReviewCheo_N28.md, mục 2–5](report/ReviewCheo_N28.md): nhận xét, bằng chứng đọc mã và kiểm thử đề xuất.

Phạm vi review là xem demo và kiểm tra tĩnh mã nguồn/tài liệu N28; nhóm chưa cài đặt và thực thi độc lập phần mềm N28, không tự công nhận các ca đề xuất là đã chạy hoặc đạt.

## Câu 2. Phân công và đóng góp của hai thành viên

Nhóm có hai thành viên, sử dụng mã TV01 và TV02 trong bản công khai. Phân công được ghi trong [CONTRIBUTIONS.md](CONTRIBUTIONS.md), mục 2 (phân công) và mục 3 (bảng công việc CV01–CV12).

| Thành viên | Phần việc chính | Minh chứng cụ thể trong PR |
|---|---|---|
| TV01 | Phụ trách chính frontend, UI/UX và slide bảo vệ; cùng TV02 tích hợp, kiểm thử và viết báo cáo. | CONTRIBUTIONS, CV05, CV06, CV08, CV11; [App.tsx](src/frontend/src/App.tsx), [index.css](src/frontend/src/index.css), [slides/](slides/), [báo cáo kiểm thử giao diện](report/evidence/frontend/TEST_REPORT_FRONTEND.md). |
| TV02 | Phụ trách backend, dữ liệu thuốc/tương tác, OCR và xử lý đơn thuốc; phối hợp phát triển một phần frontend. Cùng TV01 kiểm thử và viết báo cáo. | CONTRIBUTIONS, CV03, CV04, CV05, CV07, CV09, CV11; [API](src/backend/api/), [CSDL](src/backend/database/), [OCR service](src/backend/services/ocr_service.py), [parser](src/backend/services/prescription_parser.py), [đối chiếu thuốc](src/backend/services/medicine_matching_service.py). |
| Cả hai | Tích hợp, rà lỗi, kiểm thử, đánh giá OCR và hoàn thiện hồ sơ SDLC/báo cáo. | [Test_Report_Final.md](report/Test_Report_Final.md), mục 3–5; [log pytest](report/evidence/backend/pytest_after.txt), [RTM.md](report/RTM.md), [báo cáo cuối kỳ](report/ThamThuoc_Bao_cao_Final_GitHub.docx), [AI_USAGE.md](AI_USAGE.md), mục 2.1. |

Về kết quả chung, báo cáo kiểm thử ghi nhận 99/99 lượt backend đạt sau sửa lỗi parser ngày kê, coverage theo dòng 60,8%; kiểm thử frontend ban đầu đạt 14/15 ca. Đây là minh chứng kết quả của cả nhóm, không phải chỉ số đóng góp riêng của từng thành viên.

**Đối chiếu lịch sử Git:** [Commits của PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60/commits), trong đó các commit đã được ghi nhận trong quá trình nộp bài gồm:

- `5c1a44a` — Update ThamThuoc v1.0 source code (mã nguồn).
- `ff78a63` — Add ThamThuoc v1.0 architecture documentation (tài liệu kiến trúc).
- `c07acb6` — docs: complete missing artifacts and anonymize documentation (báo cáo, test và minh chứng).

Các commit trên thể hiện quá trình bàn giao sản phẩm chung. Nhóm chưa có đối chiếu đầy đủ từng commit với tác giả của từng phần việc, nên không quy toàn bộ mã nguồn cho người đứng tên commit. Việc ghi nhận theo thành viên dựa trên bảng phân công đã xác nhận và các sản phẩm bàn giao tương ứng; không dùng số lượng commit để suy ra tỷ lệ đóng góp.

## Câu 3. Giới hạn lớn nhất và kế hoạch cải thiện trong hai tuần

**Giới hạn lớn nhất:** độ đầy đủ của danh sách thuốc trích xuất từ ảnh đơn thuốc. Nếu OCR hoặc bước tách dòng bỏ sót thuốc thì quá trình đối chiếu hoạt chất và rà soát tương tác cũng có thể thiếu thông tin.

Trong tập thử gồm 4 ảnh khác nhau, hệ thống nhận đúng 9/13 tên thuốc (recall 69,2%), precision 9/11 = 81,8%. Riêng RX04 chỉ nhận đúng 1/4 thuốc (25%); RX03 có một dòng Cotrimoxazol bị lặp theo quy ước đánh giá. Đây là kết quả trên tập mẫu nhỏ, không phải độ chính xác chung của toàn bộ hệ thống.

**Minh chứng:** [Test_Report_Final.md, mục 5](report/Test_Report_Final.md#5-đánh-giá-ocr-trên-tập-ảnh-mẫu); [OCR_Evaluation.md, mục 2–4](report/evidence/ocr/OCR_Evaluation.md); [RX04 — ảnh](report/evidence/ocr/RX04_input.png), [kết quả](report/evidence/ocr/RX04_result.txt); [bảng đối chiếu CSV](report/evidence/ocr/ocr_cases.csv). Mã nguồn liên quan: [OCR service](src/backend/services/ocr_service.py), [table parser](src/backend/services/table_parser.py), [prescription parser](src/backend/services/prescription_parser.py), [hậu xử lý](src/backend/services/medicine_postprocess.py).

### Kế hoạch hai tuần

| Thời gian | Công việc cụ thể | Phụ trách / tiêu chí nghiệm thu |
|---|---|---|
| Ngày 1–3 | Mở rộng tập kiểm thử thành ít nhất 20 ảnh đơn tổng hợp (dạng bảng, dạng danh sách, ảnh nghiêng/mờ); lập đáp án tên thuốc theo từng dòng; tách tập phát triển và tập đánh giá độc lập. Đo lại baseline trước khi sửa. | Cả hai; có bảng đáp án, đầu ra và số liệu ban đầu. |
| Ngày 4–7 | Sửa tách dòng của parser cho đơn dạng bảng; kiểm tra STT/dòng thuốc bị thiếu, chống trùng theo dòng gốc; chỉ chuẩn hóa tên khi có căn cứ, đánh dấu trường chưa rõ. | TV02; thêm test hồi quy cho mẫu RX03/RX04 và dữ liệu tổng hợp. |
| Ngày 8–10 | Cải thiện giao diện xác nhận kết quả OCR: cảnh báo khi nghi thiếu dòng; cho phép thêm/sửa/xóa thuốc; yêu cầu phân tích lại khi danh sách thay đổi. | TV01 chính, TV02 phối hợp; kiểm thử thêm/sửa/xóa, FE12 và phản hồi API đến trễ. |
| Ngày 11–14 | Chạy lại pytest và test frontend, đánh giá trên tập ảnh độc lập, so sánh baseline và sau sửa. Ghi log, lỗi còn lại và cập nhật báo cáo/RTM. | Cả hai; mục tiêu kỹ thuật đề xuất: recall tên thuốc ≥85%, precision ≥90% trên tập đánh giá; không làm giảm mức đạt của bộ hồi quy. |

**Phần nhóm có thể tự thực hiện ngay:** tạo ảnh tổng hợp và đáp án, thêm các test hồi quy parser từ RX03/RX04, sửa hậu xử lý và giao diện cảnh báo; sau đó chạy lại bộ test hiện có theo [README.md](README.md) và cập nhật minh chứng trong [report/evidence/ocr/](report/evidence/ocr/). Các việc này không yêu cầu huấn luyện lại mô hình AI hoặc mua thêm dịch vụ.

Các ngưỡng trên là mục tiêu cho hai tuần tiếp theo, chưa phải kết quả đạt được. Khi danh sách thuốc hoặc hoạt chất còn thiếu, ThamThuoc chỉ cung cấp thông tin tham khảo trong phạm vi dữ liệu đã đối chiếu, không xác nhận đơn thuốc an toàn và không thay thế chuyên gia y tế.
