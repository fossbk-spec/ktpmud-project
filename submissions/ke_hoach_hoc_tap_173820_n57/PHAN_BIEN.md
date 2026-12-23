# TRẢ LỜI PHẢN BIỆN CUỐI KỲ – NHÓM 57

- **Lớp:** 173820
- **Mã nhóm:** `173820_n57`
- **Sản phẩm cuối kỳ:** Sử Quán
- **Case study:** CS-8 (`ke_hoach_hoc_tap`)
- **Bài nộp chính thức:** [PR #103](https://github.com/fossbk-spec/ktpmud-project/pull/103)

## Câu 1. Xác nhận nội dung cập nhật sau thời hạn nộp

Nhóm xác nhận bản sản phẩm Sử Quán được nộp lúc 23:57 ngày 20/12/2026 tại commit [`926c36a`](https://github.com/ndm2006/ktpmud-project/commit/926c36a).

Commit [`198abd3`](https://github.com/ndm2006/ktpmud-project/commit/198abd3) lúc 00:03 ngày 21/12 chỉ chỉnh sửa README để đáp ứng yêu cầu về cấu trúc bài nộp. Mã nguồn sản phẩm và báo cáo tại thời điểm đó không thay đổi.

Sau thời hạn nộp, nhóm tiếp tục hoàn thiện hồ sơ, bao gồm:

- Báo cáo cuối kỳ và slide bảo vệ.
- Báo cáo đánh giá tổng hợp ba bài kiểm tra.
- Hướng dẫn sử dụng website.
- Báo cáo kiểm thử, bảo mật và các tài liệu minh chứng.
- File trả lời câu hỏi phản biện.

Hiện tại, nhóm đã cập nhật tài liệu trên PR #103 và Google Drive. Nhóm xác nhận các lần cập nhật này chỉ tập trung hoàn thiện hồ sơ, giữ nguyên sản phẩm đã nộp.

**Minh chứng:** [Commit cập nhật tài liệu mới nhất `0c5fbf3`](https://github.com/ndm2006/ktpmud-project/commit/0c5fbf3), [toàn bộ hồ sơ nhóm 57](https://github.com/ndm2006/ktpmud-project/tree/submit/ke_hoach_hoc_tap-173820_n57/submissions/ke_hoach_hoc_tap_173820_n57), [commit bổ sung hồ sơ, minh chứng bảo mật và kiểm thử `979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad) và [so sánh bản nộp với bản tài liệu hoàn thiện](https://github.com/ndm2006/ktpmud-project/compare/926c36aae561e0208982e690d827215ec1c5d3c8...0c5fbf3efc108046cc8f02241f33f7ef548876e2).

## Câu 2. Quyết định kỹ thuật then chốt và phương án thay thế

Nhóm lựa chọn cơ chế quản lý nội dung CMS theo ba thành phần: bản nháp, bản đã xuất bản và lịch sử chỉnh sửa.

Phương án thay thế là sử dụng một phiên bản nội dung duy nhất, trong đó mỗi lần quản trị viên lưu chỉnh sửa sẽ cập nhật trực tiếp nội dung trên website.

Nhóm loại bỏ phương án này vì nội dung lịch sử cần được kiểm tra tính chính xác, hình ảnh và nguồn tham khảo trước khi công bố. Cơ chế bản nháp cho phép quản trị viên chỉnh sửa, xem trước và kiểm tra nội dung mà không ảnh hưởng đến bài viết đang được người dùng đọc.

Kết quả kiểm thử thực tế:

- Tạo bản nháp thành công, API trả HTTP 201.
- Người dùng truy cập hồ sơ chưa xuất bản nhận HTTP 404.
- Xuất bản nội dung thiếu thông tin bắt buộc bị từ chối với HTTP 400.

**Minh chứng:**

- [Hồ sơ kỹ thuật – ADR-03](report/HoSo_KyThuat.md#truy-vết-rtm-kiến-trúc-và-quyết-định-kỹ-thuật).
- [Báo cáo bảo mật – SEC-17 và SEC-18](report/Security_Report.md#3-kiểm-thử-xác-thực-phân-quyền-và-đầu-vào-cục-bộ).
- [Ảnh hồ sơ được lưu ở trạng thái nháp](docs/minh-chung-cuoi-ky/BM-06-ban-nhap-chua-xuat-ban.jpg), [ảnh chặn xuất bản khi thiếu dữ liệu](docs/minh-chung-cuoi-ky/BM-07-chan-xuat-ban-thieu-du-lieu.jpg).

## Câu 3. Xử lý góp ý review chéo và xác nhận PR chính thức

Nhóm 19 đã thực hiện review chéo nhóm 57 dựa trên sản phẩm Góc Học Tập tại commit `1e3a3f4`.

Trong quá trình thực hiện đồ án, nhóm 57 đã chuyển đổi đề tài sang Sử Quán. Vì vậy, những góp ý cụ thể liên quan đến chức năng chấm điểm quiz, khóa học và quản lý tiến độ học tập không còn phù hợp với phạm vi nghiệp vụ của sản phẩm cuối kỳ.

Tuy nhiên, nhóm vẫn tiếp thu các góp ý chung về chất lượng hồ sơ và đã thực hiện:

- Bổ sung video demo, báo cáo AI và khảo sát người dùng.
- Hoàn thiện tài liệu kỹ thuật, kết quả kiểm thử và báo cáo bảo mật.
- Cập nhật báo cáo, slide và hướng dẫn sử dụng.
- Sử dụng mã thành viên trong tài liệu công khai theo yêu cầu của giảng viên.

Nhóm không thực hiện sửa các chức năng thuộc sản phẩm Góc Học Tập cũ. Những hạn chế hiện tại của Sử Quán đã được trình bày trong báo cáo kiểm thử và kế hoạch phát triển tiếp theo.

Nhóm xác nhận **PR #103 là bài nộp đồ án cuối kỳ chính thức của nhóm 57**. PR #52 thuộc bài kiểm tra Track B – Vườn Toán và là hồ sơ bài kiểm tra riêng.

**Minh chứng:**

- [Bài review chéo của nhóm 19](https://github.com/levanquan-070106/ktpmud-project/blob/submit/ke_hoach_hoc_tap-173820_n19-v2/submissions/ke_hoach_hoc_tap_173820_n19/report/ReviewCheo_N57.md).
- [Commit chuyển đổi sang Sử Quán `926c36a`](https://github.com/ndm2006/ktpmud-project/commit/926c36a).
- [Commit bổ sung hồ sơ, minh chứng bảo mật và kiểm thử `979595f`](https://github.com/ndm2006/ktpmud-project/commit/979595fa9449881d8b3d6e42f63811897d09bbad).
- [Commit hoàn thiện tài liệu `0c5fbf3`](https://github.com/ndm2006/ktpmud-project/commit/0c5fbf3) cùng [README và danh sách hồ sơ](README.md), [báo cáo kiểm thử](report/Test_Report.md), [báo cáo bảo mật](report/Security_Report.md), [khảo sát](report/User_Survey.md), [khai báo AI](AI_USAGE.md) và [mã thành viên](submission.json).
- [PR #103 – Đồ án cuối kỳ](https://github.com/fossbk-spec/ktpmud-project/pull/103).
- [PR #52 – Bài kiểm tra Track B](https://github.com/fossbk-spec/ktpmud-project/pull/52).
