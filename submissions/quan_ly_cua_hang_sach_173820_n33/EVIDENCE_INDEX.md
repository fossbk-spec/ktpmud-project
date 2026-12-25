# Chỉ mục minh chứng kiểm định SDLC – PinkBook Manager

Tài liệu này giúp giảng viên truy cập nhanh các minh chứng trong Pull Request. Trạng thái “có tài liệu” không đồng nghĩa với “đã kiểm thử đạt”; kết quả chỉ được xác nhận khi có log hoặc ảnh gắn với commit cụ thể.

| Nội dung đánh giá | Tài liệu / minh chứng trong PR | Trạng thái và giới hạn cần nêu |
|---|---|---|
| 1. Quy trình SDLC | [PROJECT_CHARTER.md](report/PROJECT_CHARTER.md), [BACKLOG.md](report/BACKLOG.md), [ARCHITECTURE.md](report/ARCHITECTURE.md), [ADR.md](report/ADR.md), lịch sử commit của PR | Có tài liệu theo giai đoạn; cần dùng commit/PR thực tế để xác nhận mốc thời gian và thay đổi. |
| 2. Truy vết yêu cầu đến kiểm thử | [SRS.md](report/SRS.md), [RTM.md](report/RTM.md), [TRACEABILITY.md](report/TRACEABILITY.md), [TEST_CASES.md](report/TEST_CASES.md) | Có ma trận và mã ca kiểm thử; một số ca cần chạy bổ sung và lưu log. |
| 3. Thay đổi lớn và quyết định kỹ thuật | [ADR.md](report/ADR.md), [BACKLOG.md](report/BACKLOG.md), mã nguồn trong [src/](src/) | Có ghi quyết định kiến trúc; khi trả lời cần dẫn commit cụ thể cho từng thay đổi, không chỉ nêu tài liệu. |
| 4. Cài đặt, chạy và tái lập | [README.md](README.md), [src/README.md](src/README.md), [src/package.json](src/package.json), [src/.env.example](src/.env.example) | Có hướng dẫn và lệnh; cần chạy lại trên máy sạch và ghi nhận phiên bản Node/npm thực tế. |
| 5. Kết quả project và chỉ số | [README.md](README.md), [KET_QUA_KHAO_SAT.md](report/KET_QUA_KHAO_SAT.md), [TEST_RESULTS.md](report/TEST_RESULTS.md) | Có số liệu khảo sát và CI lịch sử; chưa được coi là số đo hiệu năng hay kết quả test của commit cuối. |
| 6. Khảo sát người dùng | [KET_QUA_KHAO_SAT.md](report/KET_QUA_KHAO_SAT.md), biểu mẫu khảo sát được liên kết trong README | Có 13 phản hồi và phân bố thang 1–5; mẫu nhỏ, chỉ mang tính tham khảo. Cần bảo đảm dữ liệu phản hồi công khai đã ẩn danh. |
| 7. Cơ sở dữ liệu và ERD | [ERD.md](report/ERD.md), [ERD.svg](report/ERD.svg), [DATA_DICTIONARY.md](report/DATA_DICTIONARY.md), [DATABASE_MIGRATIONS_AND_PRIVACY.md](report/DATABASE_MIGRATIONS_AND_PRIVACY.md), schema/seed trong [src/server/](src/server/) | Có ERD, từ điển dữ liệu, schema.sql và seed dữ liệu tổng hợp; chưa có migration versioning/runner. |
| 8. Toàn vẹn, hiệu năng và bảo mật | [ADR.md](report/ADR.md), [SRS.md](report/SRS.md), [TEST_CASES.md](report/TEST_CASES.md), mã nguồn server | Có mô tả thiết kế và test đề xuất; coverage chưa đo, chưa có benchmark tải/hiệu năng đầy đủ. Chỉ nêu biện pháp đã xác minh trong code. |
| 9. Thiết kế API | [OPENAPI.yaml](report/OPENAPI.yaml), [API_EXAMPLES.md](report/API_EXAMPLES.md), [API_DIAGRAM.md](report/API_DIAGRAM.md), [API_DIAGRAM.svg](report/API_DIAGRAM.svg), route trong src/server | Có đặc tả, ví dụ request/response và bảng mã lỗi; endpoint action dispatcher vẫn cần schema riêng theo từng action. |
| 10. Phản biện, đóng góp và cải tiến | [CROSS_REVIEW.md](CROSS_REVIEW.md), [ReviewCheo_N56.md](report/ReviewCheo_N56.md), [PHAN_CONG.md](PHAN_CONG.md), [BACKLOG.md](report/BACKLOG.md), [TEST_COVERAGE_AND_IMPROVEMENTS.md](report/TEST_COVERAGE_AND_IMPROVEMENTS.md), [AI_USAGE.md](AI_USAGE.md) | Có phản biện, phân công, khai báo AI và backlog; bảng phân công là vai trò chính, không tự quy đổi thành tỷ lệ đóng góp. |

## Minh chứng kiểm thử cần hoàn thiện trước khi chốt bản chấm
1. Chạy npm ci và npm test trong thư mục src trên commit bàn giao cuối.
2. Lưu log đầy đủ, mã commit, ngày/giờ, phiên bản Node.js và hệ điều hành vào report/TEST_RESULTS.md.
3. Chạy các ca âm về phân quyền, bán vượt tồn, hủy hóa đơn, đổi điểm và backup/restore; cập nhật trạng thái từng ca trong report/TEST_CASES.md.
4. Chụp ảnh minh chứng từ phiên bản demo tương ứng và đặt trong evidence/screenshots/; không dùng ảnh giả lập.
5. Chỉ chốt PDF trả lời 10 câu sau khi PR đã có commit cuối và ghi đúng commit hash đó trên MS Teams.

## Phiên bản dùng để đối chiếu
- Branch: submit/quan_ly_cua_hang_sach_173820_n33.
- Commit: cập nhật SHA cuối cùng của nhánh ngay trước khi nộp PDF trên MS Teams.
- PR: cập nhật liên kết PR mới vào README sau khi PR được mở.
