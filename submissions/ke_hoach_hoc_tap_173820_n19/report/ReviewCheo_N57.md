# Review chéo: nhóm 173820_n19 review nhóm 173820_n57

- Bài được review: Góc Học Tập (CS-8), Pull Request #103, commit `1e3a3f4`
- Ngày review: 20/12/2026
- Phạm vi: README, báo cáo, mã nguồn API trong `src/frontend/worker/`, script kiểm thử. Nhóm chỉ đọc mã nguồn, chưa cài đặt và chạy lại trên máy.

## 1. Điểm tốt

- Đáp án quiz không gửi về trình duyệt. Hàm `studentQuestions` chỉ trả câu hỏi và lựa chọn, việc chấm điểm làm ở máy chủ (`d1-live/quizzes.ts`).
- Khi duyệt ghi danh, việc thêm người học, xóa yêu cầu và gửi thông báo được ghi cùng một lượt bằng `db.batch` (`d1-live/courses.ts`, hàm `decideAccess`).
- Tệp tải lên được kiểm tra cả phần mở rộng và nội dung đầu tệp, giới hạn 50 MB (`d1-live/files.ts`).
- Các yêu cầu ghi dữ liệu đều kiểm tra `Origin` (`d1-live.ts`).
- README có ba kịch bản sử dụng và link chạy thử.

## 2. Góp ý về mã nguồn

| STT | Vị trí | Vấn đề | Đề xuất | Mức độ |
|:---:|---|---|---|:---:|
| 1 | `d1-live/quizzes.ts`, hàm `score` và `sessionResult` | Khi nộp bài, hệ thống lấy lại bộ câu hỏi hiện tại để chấm. Nếu giảng viên thêm hoặc xóa câu hỏi trong lúc sinh viên đang làm, số câu không khớp và bài nộp bị trả lỗi 400 | Lưu bộ câu hỏi theo lượt làm bài, hoặc khóa sửa khi đang có người làm | Cao |
| 2 | `d1-live/courses.ts`, hàm `listCourses` | Lấy toàn bộ khóa học từ CSDL rồi mới tìm kiếm và phân trang bằng JavaScript. Nhiều khóa học thì sẽ chậm | Dùng `LIMIT`, `OFFSET` trong câu SQL, thêm cột tiêu đề không dấu để tìm kiếm | Trung bình |
| 3 | `d1-live/courses.ts`, hàm `completeLesson` | `POST /complete` đảo trạng thái, gửi lại lần hai thì bài đã xong thành chưa xong. Giao diện đã dùng `PUT` | Bỏ `POST`, chỉ giữ `PUT` với `completed=true` hoặc `false` | Trung bình |
| 4 | `package.json`, `scripts/smoke-d1-live.mjs` | Chưa có lệnh `test`. Script cần máy chủ ở cổng 8789 và tệp `.wrangler/d1-live-fixture.sql` nhưng README chưa ghi cách tạo | Thêm lệnh `test` và ghi các bước chạy vào README | Trung bình |
| 5 | `src/backend/` và `src/frontend/worker/` | Có hai backend (Spring Boot với PostgreSQL, Workers với D1), mỗi bên một bộ migration. Sửa một bên dễ quên bên kia | Ghi rõ cách giữ hai schema khớp nhau | Thấp |

## 3. Góp ý về hồ sơ

- Chưa thấy link video demo trong README.
- Thư mục bài nộp chưa có `AI_USAGE.md`, bảng phân công, đặc tả OpenAPI và báo cáo kiểm thử ở dạng tệp riêng.
- Báo cáo chưa có kết quả khảo sát người dùng, mới nhắc tới trong hướng phát triển.
- Bài nộp còn ghi MSSV, cần đổi sang mã thành viên theo thông báo của thầy.

## 4. Kết luận

Phần nghiệp vụ và phân quyền làm chắc. Nhóm nên ưu tiên sửa lỗi chấm quiz khi câu hỏi thay đổi, sau đó bổ sung video và hồ sơ còn thiếu.
