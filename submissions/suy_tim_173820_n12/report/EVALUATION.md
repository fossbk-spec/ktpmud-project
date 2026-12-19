# Đánh giá kết quả project theo chỉ số — CRE-HINT

Mục tiêu ban đầu lấy từ SRS v1.0 (báo cáo mục 3) và kế hoạch (mục 2.5). Số liệu đo ngày 19/12/2026 trừ khi ghi khác. Chỉ số người dùng lấy từ khảo sát 13 phản hồi ngày 19/12/2026 ([SURVEY.md](SURVEY.md)).

## 1. Chỉ số chức năng

| Mục tiêu | Chỉ số | Phương pháp đo | Kết quả | Kết luận |
|---|---|---|---|---|
| Đáp ứng yêu cầu bắt buộc (Must) | % FR mức M được triển khai và có kiểm chứng | Đếm trong RTM ([SRS_RTM.md](SRS_RTM.md)) | 20/21 FR mức M đạt (95%); FR-5.3 bị thay bằng luồng nhân viên nhập (ADR-005) | Đạt, có 1 thay đổi phạm vi được ghi nhận |
| Luồng nghiệp vụ cốt lõi chạy được | Số ca kiểm thử thủ công đạt / tổng | Chạy TC-01…07 trên bản Render | 7/7 đạt, phát hiện 4 lỗi phụ | Đạt |
| Phủ yêu cầu bằng test tự động | Số FR có ít nhất 1 test tự động | RTM | 18/25 FR (72%); chưa có test tự động cho FR-1.4, 4.3, 4.4, 5.1, 5.3 (đã bỏ), 5.4, 6.3 và các chức năng lịch, ICD-10, xét nghiệm | Đạt một phần |
| Phạm vi so với tài liệu | Số bảng và endpoint thực tế so với báo cáo | Sinh tự động từ mã | 18 bảng, 55 endpoint (báo cáo cũ ghi 9 và 23) | Sản phẩm rộng hơn tài liệu; tài liệu đã đồng bộ lại |

## 2. Chỉ số chất lượng kỹ thuật

| Mục tiêu | Chỉ số | Phương pháp đo | Kết quả | Kết luận |
|---|---|---|---|---|
| Không hồi quy khi sửa | Test tự động pass trên CI | GitHub Actions trên PR #2 | 14/14 pass; frontend lint + build pass | Đạt (từ 19/12) |
| Độ phủ mã backend | % dòng | `npm run test:coverage` | `server.js` 59,5%, `medications.js` 95,8%, `database.js` 91,0% | Luồng chính được phủ; chức năng phụ chưa |
| NFR-01 hiệu năng | p95 API hàng đợi, danh sách BN < 500 ms | `scripts/bench-api.js`, 200 lượt, cục bộ | p95 4,5 ms và 6,6 ms (cục bộ) | Đạt cục bộ; **chưa đo trên Render/Turso** nên không kết luận cho production |
| Khả năng mở rộng truy vấn | Thời gian truy vấn hàng đợi theo số lượt khám | `npm run bench` | 100.000 lượt: 0,17 ms có index, 6,9 ms không index | Index có tác dụng rõ (≈ 40 lần) |
| NFR-02, NFR-05 bảo mật | Số lỗi kiểm soát truy cập còn mở | Rà mã + test | 2 lỗi đã sửa (BUG-01, BUG-04); 3 hạn chế còn mở (tự đăng ký vai trò, bác sĩ thấy mọi lượt, chưa rate limit) | Đạt một phần, công khai trong backlog |
| Phụ thuộc an toàn | Số lỗ hổng `npm audit` | `npm audit` | Trước: backend 4 (2 cao), frontend 2 (1 nghiêm trọng); sau cập nhật: 0 | Đạt |
| NFR-04 tải trang | Kích thước bundle | `npm run build` | JS 387 KB (gzip 103 KB), CSS 44 KB | Hợp lý; chưa đo thời gian tải thực |
| Tái lập | Người lạ cài và chạy được không cần bí mật | README, CI chạy trên máy sạch | CI cài từ đầu và chạy test trong khoảng 1 phút; không cần `.env` | Đạt |

## 3. Chỉ số tác động người dùng / nghiệp vụ

| Mục tiêu | Chỉ số | Phương pháp đo | Kết quả | Kết luận |
|---|---|---|---|---|
| Nhân viên y tế thấy hữu ích | Điểm trung bình câu hỏi mức độ hữu ích (thang 1–5) | Google Form, phản hồi ẩn danh | 4,08/5; 10/13 chấm 4–5 (nhóm tim mạch 4,13, n = 8) | Đạt mục tiêu ≥ 4 nhưng chấm trên mô tả, chưa sau dùng thử |
| Luồng tiếp nhận rõ ràng | % người trả lời đồng ý thời điểm chuyển lượt sang bác sĩ là sau khi đo sinh hiệu | Google Form | 9/13 (69%) chọn vào hàng đợi sau khi bệnh nhân đến/được tiếp nhận | Thiết kế hiện tại được đa số ủng hộ; giữ nguyên |
| Nhắc thuốc, tái khám | Mức ưu tiên người dùng chấm cho nhắc uống thuốc và nhắc tái khám | Google Form | Nhắc thuốc 3,92/5, nhắc tái khám 4,00/5 | Cần thiết; nhắc tự động qua điện thoại chưa có (B-16) |
| Bác sĩ kiểm soát AI | % khối gợi ý cần bác sĩ duyệt trước khi dùng | Thiết kế + test | 100% (không có đường nào đưa gợi ý tới bệnh nhân khi chưa duyệt và chưa công bố) | Đạt theo thiết kế |
| Thời gian một lượt khám | Thời gian từ tiếp nhận đến công bố | Không đo | **Không có dữ liệu** | Không kết luận; cần thử với người dùng thật |

## 4. Kết luận chung

- Về **chức năng** và **kỹ thuật**, sản phẩm đạt mục tiêu MVP: luồng tiếp nhận → khám → AI mô phỏng có duyệt → công bố → theo dõi thuốc chạy được trên Internet, có test tự động và CI.
- Nhóm **không** khẳng định tác động lâm sàng hay tiết kiệm thời gian: chưa có người dùng thật dùng hệ thống trong công việc, khảo sát 13 người chỉ phản ánh ý kiến trên mô tả quy trình, mẫu nhỏ và không ngẫu nhiên. Ưu tiên số 1 người dùng chọn là cảnh báo bất thường (11/13), phần hiện còn dùng ngưỡng cố định.
- Hai chỉ số quan trọng còn thiếu: p95 trên production và kết quả khảo sát sau khi dùng thử. Cả hai nằm trong backlog ưu tiên cao ([BACKLOG_ROADMAP.md](BACKLOG_ROADMAP.md)).
