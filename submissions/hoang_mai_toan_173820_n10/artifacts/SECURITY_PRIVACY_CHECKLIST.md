# SECURITY_PRIVACY_CHECKLIST — TRACK B — NHÓM 10

**Trạng thái:** Rà soát tài liệu đã cập nhật theo thiết kế hiện tại. Các mục dưới đây chỉ được đánh dấu hoàn tất sau khi nhóm kiểm tra repository/PR và lưu bằng chứng.

| Hạng mục | Trạng thái | Việc cần làm/bằng chứng |
|---|---|---|
| Không commit `.env`, token, password hoặc secret | Chưa xác minh | Rà soát `git status`, `git diff --cached` và toàn bộ file trong commit/PR. |
| Không đưa PII/dữ liệu học sinh thật vào fixture | Chưa xác minh đầy đủ | Kiểm tra `server/estimate-practice.js`, test và seed; xác nhận dữ liệu chỉ là synthetic. |
| API không trả đáp án trước khi nộp | Thiết kế có chủ đích; cần kiểm tra response thực tế | Kiểm tra `GET /api/estimate-practice` và xác nhận không có đáp án mục tiêu/kết quả chính xác. |
| Endpoint mới yêu cầu xác thực | Cần xác minh trên code/runtime | Kiểm tra `requireAuth` ở các route mới và thử request không đăng nhập. |
| Không sửa file cấm: `server/auth.js`, session, tài khoản mẫu | Cần đối chiếu diff | So sánh diff với starter/base commit và xác nhận không có thay đổi ngoài phạm vi. |
| Tiến độ được phân tách theo user | Cần kiểm tra tích hợp | Xác nhận truy vấn `estimate_practice_progress` chỉ đọc/ghi tiến độ của user đã xác thực. |
| Validation phía server | Có unit test đầu vào; cần kiểm tra API | Kiểm tra đầu vào rỗng, sai định dạng, ID không hợp lệ và trạng thái gửi sai thứ tự. |
| SQLite/database không được đưa vào PR | Chưa xác minh | Kiểm tra file staged và `.gitignore`; không commit database runtime hoặc upload dữ liệu thật. |
| Dependency vulnerabilities | Chưa xác minh | Chạy `npm audit`, ghi nhận kết quả và quyết định xử lý. |

## Kết luận

Không đánh dấu checklist là hoàn tất chỉ dựa trên mô tả thiết kế hoặc unit test. Nhóm cần kiểm tra diff, response API, quyền truy cập, dữ liệu lưu và các file thực tế trong PR; lưu log/bằng chứng tương ứng trước khi Freeze.
