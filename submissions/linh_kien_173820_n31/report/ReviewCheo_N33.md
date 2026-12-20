# BÁO CÁO REVIEW CHÉO NHÓM N33

- Nhóm thực hiện: N31 – Component Lab.
- Nhóm được đánh giá: N33 – PinkBook Manager.
- Đề tài: Hệ thống quản lý cửa hàng sách.
- Ngày đánh giá: 20/12/2026.
- Pull Request: https://github.com/fossbk-spec/ktpmud-project/pull/99
- Phương pháp: Rà soát mã nguồn và tài liệu công khai trên GitHub.

## 1. Ưu điểm

- Phân chia rõ frontend, backend và cơ sở dữ liệu.
- Có tài liệu SRS, C4, ERD, OpenAPI và ma trận truy vết yêu cầu.
- Xây dựng các chức năng quản lý sách, kho, bán hàng, khách hàng, nhân viên và chấm công.
- Có cơ chế băm mật khẩu, quản lý phiên đăng nhập và giới hạn tần suất đăng nhập.
- Có mã nguồn kiểm thử tự động và báo cáo kết quả kiểm thử.

## 2. Các vấn đề và đề xuất cải thiện

| Mã | Vấn đề | Minh chứng | Ưu tiên | Đề xuất |
|---|---|---|---|---|
| CR-01 | Còn công khai MSSV thật và mật khẩu demo | README.md, submission.json | Cao | Ẩn danh thành viên và loại bỏ mật khẩu khỏi repository |
| CR-02 | Thông báo đăng nhập phân biệt tài khoản không tồn tại và sai mật khẩu | src/server/app.js | Trung bình | Sử dụng thông báo lỗi đăng nhập thống nhất |
| CR-03 | Chưa có kết quả kiểm thử gắn với commit nộp cuối | report/TEST_RESULTS.md | Cao | Chạy lại npm test và lưu log, thời gian, commit SHA |
| CR-04 | Báo cáo ghi nhận cảnh báo dependency mức Critical trong CI lịch sử | report/TEST_RESULTS.md | Cao | Chạy npm audit, đánh giá và cập nhật dependency liên quan |
| CR-05 | Mã xác nhận yêu cầu API còn sử dụng định danh nhom31 | src/server/app.js | Thấp | Chuẩn hóa định danh phù hợp với dự án PinkBook Manager |
| CR-06 | Review chéo chưa đúng nhóm được phân công | CROSS_REVIEW.md | Cao | Bổ sung review nhóm N56 theo phân công mới của giảng viên |

## 3. Kết luận

PinkBook Manager có cấu trúc mã nguồn rõ ràng và hệ thống
tài liệu kỹ thuật tương đối đầy đủ. Nhóm cần ưu tiên
bổ sung minh chứng kiểm thử bản cuối, rà soát bảo mật,
ẩn danh thông tin thành viên và hoàn thiện hồ sơ nộp bài.

Các nhận xét trên dựa trên rà soát mã nguồn và tài liệu,
chưa bao gồm kiểm thử độc lập trên môi trường triển khai.

ChatGPT được sử dụng để hỗ trợ rà soát và tổng hợp nhận xét.
