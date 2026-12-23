# TRẢ LỜI PHẢN BIỆN CUỐI KỲ – NHÓM 57

- **Lớp:** 173820
- **Mã nhóm:** `173820_n57`
- **Sản phẩm cuối kỳ:** Sử Quán
- **Case study:** CS-8 (`ke_hoach_hoc_tap`)
- **Bài nộp chính thức:** [PR #103](https://github.com/fossbk-spec/ktpmud-project/pull/103)

## Câu 1. Xác nhận nội dung cập nhật sau hạn nộp

Nhóm xác nhận bản Sử Quán được nộp lúc **23:57:29 ngày 20/12/2026 (giờ Việt Nam)**, tại commit [`926c36a`](https://github.com/ndm2006/ktpmud-project/commit/926c36aae561e0208982e690d827215ec1c5d3c8).

Commit lúc **00:03:41 ngày 21/12/2026**, [`198abd3`](https://github.com/ndm2006/ktpmud-project/commit/198abd3a8c68ae80605383b2c7db651d78875f55), chỉ sửa một tệp `submissions/ke_hoach_hoc_tap_173820_n57/README.md` để bổ sung các mục bắt buộc theo mẫu nộp bài: giới thiệu, phạm vi MVP, kiến trúc, hướng phát triển và phân công. Nhóm xác nhận tại commit này không có thay đổi mã nguồn, dữ liệu sản phẩm hay báo cáo Word. Thầy có thể đối chiếu trực tiếp [so sánh hai commit](https://github.com/ndm2006/ktpmud-project/compare/926c36aae561e0208982e690d827215ec1c5d3c8...198abd3a8c68ae80605383b2c7db651d78875f55).

Sau đó, nhóm có bổ sung hồ sơ theo yêu cầu hoàn thiện tài liệu:

| Commit | Nội dung cập nhật |
|---|---|
| [`979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad), 20:58:14 ngày 21/12 | Hoàn thiện báo cáo Word, slide, báo cáo AI, hồ sơ kỹ thuật, khảo sát, review chéo và minh chứng bảo mật. Các thay đổi dưới `src/` chỉ là README và ảnh/tài liệu minh chứng. |
| [`2cad42f`](https://github.com/ndm2006/ktpmud-project/commit/2cad42f0cbf6e46f4228740cb0cda1fbe301149a), 21:03:42 ngày 21/12 | Cập nhật tham chiếu commit và kết quả CI trong README, hồ sơ kỹ thuật và checklist. |

Nhóm đã cập nhật báo cáo và các tài liệu trên PR #103, đồng thời đã cập nhật bản hồ sơ trên Drive. Các lần bổ sung tiếp theo (bao gồm câu trả lời phản biện) sẽ tập trung vào tài liệu. Nhóm giữ nguyên sản phẩm đã nộp tại `926c36a`. Phạm vi các thay đổi sau hạn có thể kiểm tra tại [lịch sử commit PR #103](https://github.com/fossbk-spec/ktpmud-project/pull/103/commits) và [so sánh bản nộp với bản hoàn thiện hồ sơ](https://github.com/ndm2006/ktpmud-project/compare/926c36aae561e0208982e690d827215ec1c5d3c8...2cad42f0cbf6e46f4228740cb0cda1fbe301149a).

## Câu 2. Quyết định kỹ thuật then chốt và phương án thay thế

Nhóm chọn quyết định **tách bản nháp, bản đã xuất bản và lịch sử chỉnh sửa (revision) trong CMS**, tương ứng ADR-03. Đây là quyết định quan trọng vì Sử Quán cung cấp nội dung lịch sử công khai, trong khi quản trị viên có thể chỉnh sửa nhiều lần trước khi nội dung được kiểm chứng và công bố.

Phương án đơn giản hơn là dùng một phiên bản hồ sơ duy nhất, mỗi lần lưu chỉnh sửa sẽ cập nhật ngay nội dung người đọc thấy. Nhóm loại phương án này vì bản đang viết có thể thiếu nguồn, ảnh hoặc nội dung, và một lần lưu sai sẽ ảnh hưởng trực tiếp đến bài đã công khai. Nhóm chấp nhận việc phải quản lý thêm trạng thái, phiên bản và kiểm tra trước khi xuất bản để bảo toàn nội dung người đọc đang sử dụng.

Minh chứng thiết kế và kiểm tra trong PR:

- [Hồ sơ kỹ thuật](report/HoSo_KyThuat.md#truy-vết-rtm-kiến-trúc-và-quyết-định-kỹ-thuật), ADR-03 và mục Thiết kế API mô tả bản nháp, revision, thao tác xem trước/lưu/xuất bản. [Báo cáo cuối kỳ](report/173820_N57_baocaock.docx), chương 5 và chương 7, đặc biệt Hình 10 Sequence Diagram, mô tả luồng xử lý khi lưu và kiểm tra dữ liệu.
- [Báo cáo bảo mật – SEC-17, SEC-18](report/Security_Report.md#3-kiểm-thử-xác-thực-phân-quyền-và-đầu-vào-cục-bộ). Khi tạo hồ sơ nháp, API trả HTTP 201 nhưng API công khai theo slug trả 404. Khi thử xuất bản hồ sơ thiếu tiêu đề, dẫn nhập, nội dung và nguồn, hệ thống trả 400, giữ bản nháp và API công khai vẫn trả 404. [Ảnh trạng thái nháp](docs/minh-chung-cuoi-ky/BM-06-ban-nhap-chua-xuat-ban.jpg), [ảnh chặn xuất bản](docs/minh-chung-cuoi-ky/BM-07-chan-xuat-ban-thieu-du-lieu.jpg).
- [Kết quả kiểm thử tự động ngày 21/12](report/Security_Report.md#4-toàn-vẹn-dữ-liệu-sao-lưu-và-khôi-phục): lệnh `node scripts/cms-browser-test.mjs` kết thúc với mã 0, các nhóm CORE EVENTS, MIGRATION và CMS đều PASS. Minh chứng này được bổ sung trong commit [`979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad). Kiểm thử đồng thời nhiều phiên biên tập và diễn tập phục hồi D1 vẫn là các công việc cần thực hiện tiếp theo theo mục 5 của báo cáo bảo mật.

## Câu 3. Xử lý góp ý review chéo và xác nhận bản nộp chính thức

Nhóm 19 thực hiện review chéo ngày 20/12/2026 trên PR #103. Trong [tệp ReviewCheo_N57.md của nhóm 19](https://github.com/levanquan-070106/ktpmud-project/blob/edc34839f64349ece07c4fb945f59994fa79575f/submissions/ke_hoach_hoc_tap_173820_n19/report/ReviewCheo_N57.md) ([PR #107](https://github.com/fossbk-spec/ktpmud-project/pull/107)), nhóm bạn ghi rõ họ review **Góc Học Tập**, commit [`1e3a3f4`](https://github.com/ndm2006/ktpmud-project/commit/1e3a3f4993c8e28b32df74519d5a85de4aa64570), bằng hình thức đọc hồ sơ và mã nguồn, chưa cài đặt chạy lại. Bản nộp cuối kỳ Sử Quán đã chuyển sang nghiệp vụ khám phá lịch sử tại commit [`926c36a`](https://github.com/ndm2006/ktpmud-project/commit/926c36aae561e0208982e690d827215ec1c5d3c8). Quá trình chuyển đổi được trình bày trong [hồ sơ kỹ thuật, mục Project Charter và SDLC](report/HoSo_KyThuat.md#project-charter-và-sdlc).

**Các góp ý nhóm đã tiếp thu và hoàn thiện hồ sơ:**

| Góp ý của nhóm 19 | Kết quả xử lý và minh chứng |
|---|---|
| Thiếu video demo, khai báo AI, phân công và kết quả khảo sát. | Bản Sử Quán tại `926c36a` đã có các hạng mục này. Nhóm hoàn thiện README đủ mục tại [`198abd3`](https://github.com/ndm2006/ktpmud-project/commit/198abd3a8c68ae80605383b2c7db651d78875f55), bổ sung hồ sơ tại [`979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad). Xem [README](README.md), [AI_USAGE.md](AI_USAGE.md), [khảo sát N=7](report/User_Survey.md) và [video demo](https://youtu.be/bSF1dqLusP0). |
| Cần hướng dẫn kiểm thử và tài liệu API rõ ràng. | Có [hướng dẫn chạy và kiểm thử](README.md), [báo cáo kiểm thử thủ công](report/Test_Report.md) (24 bước: 21 Pass, 1 Fail, 2 N/A), [báo cáo bảo mật](report/Security_Report.md) và [bảng mô tả API](report/HoSo_KyThuat.md#thiết-kế-api-đối-chiếu-báo-cáo-chương-5-và-7). Commit [`979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad) bổ sung kết quả kiểm thử bảo mật và hồ sơ kỹ thuật. Nhóm chưa có đặc tả OpenAPI độc lập. |
| Sử dụng mã thành viên trong hồ sơ công khai. | Hồ sơ chính thức sử dụng `173820_n57_tv1`, `173820_n57_tv2` theo [submission.json](submission.json) và mục Nhóm & tuân thủ trong [README](README.md). Bản tài liệu công khai được hoàn thiện tại [`979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad). |

**Các góp ý chưa sửa trực tiếp:** Các vấn đề chấm quiz khi bộ câu hỏi thay đổi, phân trang khóa học, đảo trạng thái bài học, script smoke test của LMS và hai backend Spring Boot/Workers đều thuộc Góc Học Tập tại `1e3a3f4`. Sử Quán tại `926c36a` có phạm vi và kiến trúc khác. Nhóm không có commit sửa riêng các chức năng LMS này và cũng không xác nhận chúng đã được khắc phục. Nhóm tiếp thu các nguyên tắc chung về kiểm thử và tính toàn vẹn dữ liệu khi hoàn thiện hồ sơ Sử Quán. Sau bản nộp `926c36a`, các commit `198abd3`, `979595f` và `2cad42f` chỉ cập nhật hồ sơ như đã giải thích ở câu 1. Các hạn chế thực tế của Sử Quán được ghi tại [Test_Report.md](report/Test_Report.md) và [Security_Report.md, mục 5](report/Security_Report.md#5-đánh-giá-và-kế-hoạch-cải-tiến-bảo-mật).

Nhóm xác nhận **[PR #103](https://github.com/fossbk-spec/ktpmud-project/pull/103) là bài nộp chính thức của đồ án cuối kỳ Sử Quán**, với thư mục `submissions/ke_hoach_hoc_tap_173820_n57/` và case CS-8 trong [submission.json](submission.json). [PR #52](https://github.com/fossbk-spec/ktpmud-project/pull/52) là bài kiểm tra Track B Vườn Toán của nhóm, tại commit [`3ddc503`](https://github.com/ndm2006/ktpmud-project/commit/3ddc50355ddad9cb42413ba562a708628d34cbad). PR #52 hiện vẫn ở trạng thái mở và thuộc hồ sơ bài kiểm tra riêng.
