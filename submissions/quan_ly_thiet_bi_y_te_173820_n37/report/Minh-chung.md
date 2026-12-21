# Danh mục minh chứng cho bản nộp

Các liên kết tương đối trỏ tới nội dung đi cùng phiên bản mã nguồn. Mã commit ứng dụng trong tài liệu kỹ thuật khác với mã commit nộp bài trên kho của lớp.

| Nội dung | Vị trí | Tình trạng |
|---|---|---|
| 1. Quy trình SDLC | [Mốc thay đổi](SDLC.md) · [Phân công](Phan-cong-dong-gop.md) | Có mốc và đầu ra, cần nhóm xác nhận khi nộp |
| 2. Truy vết | [SRS](SRS.md) · [US và TC](Backlog.md) · [Ma trận](RTM.md) | Có hai luồng chi tiết, chưa gắn phút video |
| 3. Thay đổi thiết kế | [Hai thay đổi](SDLC.md) · [C4](C4-Model.md) · [Sơ đồ](diagrams/) | Đã đối chiếu V12 |
| 4. Tái lập | [README](../README.md) · [Mã nguồn](../src/) · [Hướng dẫn](Huong-dan-su-dung.pdf) | Đã chạy trên máy có công cụ |
| 5. Đánh giá kết quả | [Kiểm thử](Test-Report-Final.md) · [Bằng chứng thực thi](evidence/) | Có [độ phủ](Coverage.md), chưa đo tải |
| 6. Khảo sát | [Biểu mẫu](https://docs.google.com/forms/d/e/1FAIpQLSfdOIfZs1ppRitymiofGnGRNzDI_7PlWgoZIGyTmcFnECsQOQ/viewform) · [Câu hỏi và kết quả ẩn danh](Khao-sat.md) · [Báo cáo, mục V.6 và V.7](Bao-cao-cuoi-ky.pdf#page=35) | 6 phiếu, 3 cải tiến đề xuất. Có câu chỉ nhận 4 câu trả lời. |
| 7. Cơ sở dữ liệu | [Từ điển](CSDL.md) · [ERD V12](diagrams/ERD-V12.mmd) · [Migration](../src/backend/src/main/resources/db/migration/) | 40 bảng, 12 migration |
| 8. Toàn vẹn và vận hành | [Báo cáo bảo mật](Bao-cao-bao-mat-va-danh-gia-AI.md) · [Mã nguồn kho](../src/backend/src/main/java/vn/edu/qltbyt/stock/) | Có phương án, chưa diễn tập phục hồi |
| 9. API | [Ba thao tác](API.md) · [OpenAPI](openapi.json) | Xuất từ bản đóng gói V12 |
| 10. Đánh giá, nâng cấp | [Kết luận](Bao-cao-cuoi-ky.pdf#page=38) · [Tiến độ](SDLC.md) · [AI_USAGE](../AI_USAGE.md) | Tự đánh giá cá nhân chờ thành viên xác nhận |

**Review chéo theo phân công.** N37 đánh giá [An Tâm của nhóm N01](ReviewCheo_N01.md) tại PR #92. Bài review ghi rõ các đoạn mã đã đối chiếu, bốn tình huống thử đồng bộ và tiêu chí kiểm tra lại.

[Video demo MedEquip](https://drive.google.com/file/d/1JbXmGoMz2vB9oYkse6Qqk_GbLmPTAHYy/view). [Slide bảo vệ (PDF, 48 trang)](../slides/N37-MedEquip-Slide-bao-ve.pdf).
