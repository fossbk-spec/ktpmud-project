# Trả lời câu hỏi phản biện — Nhóm 173820_n62

Nhóm cảm ơn thầy đã góp ý. Dưới đây là phần trả lời theo từng câu hỏi, kèm đường dẫn minh chứng trong bài nộp.

## Câu 1. Tệp slide trong PR

Tệp [`slides/Slide`](../slides/Slide) hiện chứa liên kết tới bộ slide chính thức trên [Google Drive](https://drive.google.com/file/d/1Ba9VrfCxR7EIVULwRImIyXP1kgw_dtSX/view?usp=sharing), thay vì chứa bản `.pptx` hoặc `.pdf` trong repository. Bộ slide vượt 10 MB nên nhóm lưu tệp trên Drive và đưa liên kết trực tiếp vào mục 1 của [README](../README.md); `slides/Slide` cũng giữ cùng liên kết. Minh chứng quy định là [trang hướng dẫn nộp bài của môn](https://fossbk-spec.github.io/ktpmud-book/nop_bai), mục 3 “Quy tắc bắt buộc (CI sẽ chặn PR nếu vi phạm)”, số 4: tệp dữ liệu lớn hơn 10 MB để trên Google Drive/Kaggle/Hugging Face và chỉ dán link vào README của bài nộp.


## Câu 2. Dữ liệu mẫu và bảo vệ dữ liệu

**Vị trí ghi chú:** README nêu dữ liệu synthetic ngay phần giới thiệu và giải thích tại mục 4 “Dữ liệu & tài khoản mẫu (synthetic)” và mục 6 “Nhóm & tuân thủ”. Báo cáo [`AI_REPORT.md`](./AI_REPORT.md) ghi Zero PII/PHI ở phần thông tin chung và mô tả dữ liệu mẫu tại mục 3.1. [`AI_USAGE.md`](./AI_USAGE.md), mục 1, ghi dữ liệu dùng trong prompt là dữ liệu mô phỏng. Trong giao diện, tệp mẫu nhập sinh viên dùng các mã `SV_DEMO_101`–`SV_DEMO_103`, email `@example.com` và số `DEMO_PHONE_...` ([`index.html`](../src/frontend/index.html#L854)). Giao diện chưa có nhãn “dữ liệu mẫu” cố định trên mọi màn hình.

**Dữ liệu ứng dụng và mật khẩu:** `seedData.js` tạo mã `SV_DEMO_001`–`SV_DEMO_100`, tên “Sinh viên Mẫu”, email miền `example.com` và số điện thoại dạng `DEMO_PHONE_...` ([`seedData.js`](../src/backend/seedData.js#L52)). Dữ liệu runtime nằm trong `data/db.json`; `.gitignore` loại `.env`, `data/db.json` và `data/audit.jsonl` khỏi Git ([`.gitignore`](../src/.gitignore)). `.env.example` để trống các trường mật khẩu ([`.env.example`](../src/.env.example)); khi không cấu hình, seed sinh mật khẩu ngẫu nhiên, không đặt mật khẩu mặc định cố định. Backend dùng scrypt với salt riêng và loại mật khẩu/hash/salt khỏi phản hồi API thông thường ([`store.js`](../src/backend/store.js#L73), [`AI_REPORT.md`](./AI_REPORT.md), mục 1). File backup của quản lý có chứa hash/salt để phục hồi nên cần được bảo vệ như dữ liệu nhạy cảm.

Bản [`report.docx`](./report.docx) hiện dùng nhãn “Thành viên 1/2” và để trống MSSV trong phần văn bản Chương 1. Nhóm đã rà soát ảnh trong báo cáo và xác nhận ảnh không còn thông tin cá nhân; minh chứng nằm ở các hình giao diện Chương 4 và phần biện pháp làm sạch dữ liệu tại Chương 5.3.

## Câu 3. Vị trí báo cáo AI/bảo mật và rủi ro lớn nhất

Nhóm hiểu góp ý là cần phân biệt rõ **báo cáo đánh giá bảo mật/AI** với **bản khai báo việc sử dụng AI**. Nhóm thống nhất vị trí và vai trò như sau:

- **Báo cáo bảo mật và đánh giá AI:** [`report/AI_REPORT.md`](./AI_REPORT.md). Đây là tài liệu đánh giá chính; mục 1 trình bày rà soát bảo mật, mục 2 ghi bằng chứng kiểm thử và giới hạn kết quả, mục 3 mô tả việc dùng AI cùng các rủi ro và biện pháp kiểm soát.
- **Khai báo sử dụng AI:** [`report/AI_USAGE.md`](./AI_USAGE.md). Tài liệu này liệt kê công cụ, phạm vi sử dụng, cách kiểm chứng và trách nhiệm của nhóm; nó bổ sung cho `AI_REPORT.md`, không thay thế báo cáo đánh giá.
- **Điểm vào cho người đọc:** README mục 6 liên kết tới cả hai tài liệu ([README](../README.md)).

Nhóm đã rà soát ảnh trong `report.docx` và xác nhận ảnh hiện không còn thông tin cá nhân; minh chứng nằm ở các hình giao diện trong Chương 4 và phần biện pháp làm sạch dữ liệu tại Chương 5.3 của [`report.docx`](./report.docx).

Rủi ro lớn nhất còn lại là **chưa có kết quả kiểm thử runtime sau các chỉnh sửa bảo mật gần nhất**, nên chưa biết các thay đổi đó có gây hồi quy hay không. Số liệu 14/14 test trong [`TEST_REPORT.md`](./TEST_REPORT.md), mục 9, là snapshot cũ, chưa xác nhận phiên bản hiện tại; [`AI_USAGE.md`](./AI_USAGE.md), mục 1, hàng 5 cũng ghi phiên rà soát gần nhất chưa chạy test runtime. Biện pháp là chạy `npm test` và `npm run test:coverage` trên commit cuối của PR, rà soát các lỗi phát sinh, rồi ghi ngày chạy, phiên bản Node.js và kết quả thực tế vào `TEST_REPORT.md`. Trước khi có kết quả mới, nhóm chỉ trình bày 14/14 như kết quả lịch sử.