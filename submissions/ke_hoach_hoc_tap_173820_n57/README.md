# Góc Học Tập

Đồ án CS-8, mã ke_hoach_hoc_tap.

## 1. Giới thiệu sản phẩm

Góc Học Tập là hệ thống quản lý học tập cho các lớp do giảng viên tổ chức. Mỗi khóa tương ứng một lớp. Học viên tìm được học liệu, biết nên học tiếp bài nào và có thể theo dõi kết quả. Giảng viên quản lý quyền vào học, tiến độ và bài nộp từ cùng một bảng điều khiển.

- Tra cứu khóa đã xuất bản và xem trước cấp độ, thời lượng, kết quả và đề cương.
- Học khóa mở với tư cách khách hoặc dùng Google để lưu tiến độ. Khóa hạn chế yêu cầu chủ khóa duyệt ghi danh.
- Làm quiz, đọc giải thích câu tự kiểm tra và nộp thực hành. Giảng viên đặt hạn, phản hồi và xem báo cáo.
- Quản trị viên quản lý vai trò và lọc hoạt động của học viên theo thời gian.

[Web công khai](https://gochoctap-he-thong.field-halibut.workers.dev/courses) · [Demo đổi vai](https://gochoctap-lms.field-halibut.workers.dev/login) · [Báo cáo cuối kỳ](report/Bao-cao-cuoi-ky.docx) · [Slide bảo vệ](slides/Goc-Hoc-Tap-HUST-21-Slide.pptx)

![Danh mục khóa học](docs/danh-muc.png)

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
| --- | --- |
| Đã làm | Danh mục, học khách, đăng nhập Google, ghi danh, tiến độ, quiz, thực hành, phản hồi, chuông thông báo và phân quyền. Bản công khai chạy trên Workers và D1. |
| Chưa nghiệm thu đầy đủ | Thử đồng bộ trên hai thiết bị vật lý, kiểm thử tải và nhận Web Push ở cấp hệ điều hành. |
| Ngoài phạm vi | Thanh toán, phát hành chứng chỉ và quản lý nhiều phân lớp trong một khóa. |

## 3. Kiến trúc & công nghệ

![C4 Container](report/14-c2-container.svg)

- Bản công khai dùng React 19, TypeScript 6, Vite 8, Cloudflare Workers và D1. Google OpenID Connect cung cấp xác thực.
- `src/frontend/src/` chứa giao diện. `src/frontend/worker/` chứa API, mô-đun nghiệp vụ và migration D1.
- `src/backend/` chứa môi trường phát triển Spring Boot trên Java 21, PostgreSQL và Flyway. Bản demo mẫu dùng Durable Object trên Cloudflare để giữ trạng thái thử theo phiên.
- Tham chiếu triển khai được chốt ở commit `03e8fa551f5009d8c692215006590649b06b8f26` trong kho sản phẩm. Kèm [SRS](report/Dac-ta-yeu-cau.docx) và các sơ đồ C1–C4 trong `report/`.

## 4. Cài đặt & cách sử dụng

Mở các liên kết ở mục 1 để thử bản đã triển khai. Để chạy demo cục bộ, cài Node.js 24 và pnpm 10, sau đó chạy từ thư mục bài nộp.

```sh
cd src/frontend
pnpm install --frozen-lockfile
pnpm dev
```

Mở `http://localhost:5174/courses`. Kiểm tra mã giao diện trong cùng thư mục.

```sh
pnpm lint
pnpm build:cloudflare
```

Để chạy bộ kiểm thử Java, cần Java 21, Docker đang chạy và mở `src/backend`.

```sh
./mvnw spotless:check verify
```

Trên Windows dùng `mvnw.cmd spotless:check verify`. Bộ kiểm thử nghiệp vụ Worker nằm ở `src/frontend/scripts/smoke-d1-live.mjs` và dùng Wrangler với D1 cục bộ. Không đưa thông tin xác thực của bản công khai vào môi trường kiểm thử.

Bản demo có vai học viên, giảng viên, quản trị viên và 20 hồ sơ mô phỏng trên 12 khóa. Quyền ở bản công khai do hệ thống cấp.

1. **Học khách.** Mở chi tiết khóa Quản lý chi tiêu bằng bảng tính, bấm Bắt đầu học và chọn học khách. Đánh dấu một bài rồi tải lại trang. Tiến độ được giữ tạm trong trình duyệt. [Ảnh trang khóa](docs/chi-tiet-khoa.png)
2. **Duyệt ghi danh.** Vào demo với vai học viên, gửi yêu cầu vào Thực hành lập ngân sách tháng. Đổi sang giảng viên trên cùng trình duyệt để chấp nhận. Đổi về học viên và mở bài của khóa. [Ảnh bảng điều khiển](docs/giang-vien.png)
3. **Theo dõi và phản hồi.** Ở demo, dùng vai học viên nộp bài thực hành, chuyển sang giảng viên để phản hồi và xem báo cáo theo khóa. Đổi lại vai học viên để đọc nhận xét. [Ảnh bảng điều khiển](docs/giang-vien.png)

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Phụ trách (MSSV) | Tiêu chí và trạng thái |
| --- | --- | --- | --- |
| 11 | Chốt phạm vi | 202414269, 202414235 | Xác định luồng học và quản lý theo khóa. Commit đầu tiên ghi nhận ngày 28/11, không có mốc Git riêng cho tuần 11. |
| 12 | Tích hợp chức năng | 202414269, 202414235 | Đã hình thành luồng học tập, soạn học liệu và quản trị ngày 28–30/11. |
| 13 | Hoàn thiện tài liệu | 202414269, 202414235 | Báo cáo và tài liệu trình bày ban đầu ghi nhận ở commit `c48eb6b` ngày 02/12. |
| 14 | Kiểm thử và triển khai D1 | 202414269, 202414235 | Đã đối chiếu danh mục và luồng Google trên bản công khai, chạy kiểm thử API và chuyển sang D1 ngày 09/12. |
| 15 | Nghiệm thu và bảo vệ | 202414269, 202414235 | Chuẩn bị demo. Nghiệm thu trên thiết bị thật và thử tải cần thực hiện riêng. |

Timeline thực tế nằm ở mục 4.1 của báo cáo cuối kỳ. Tình trạng được ghi theo bằng chứng có sẵn tại ngày nộp.

## 6. Nhóm & tuân thủ

- Nhóm `173820_n57`. MSSV `202414269` phụ trách thiết kế, backend và kiểm thử nghiệp vụ. MSSV `202414235` phụ trách frontend và tích hợp.
- Zero PII/PHI cho dữ liệu trình diễn. Học viên dùng hồ sơ mô phỏng. Bản nộp dùng MSSV và thay thông tin tài khoản thật trong ảnh.
- Codex hỗ trợ triển khai các luồng học tập, chuyển đổi Workers/D1, kiểm thử và biên tập báo cáo, slide. Giảng viên có thể dùng demo đổi vai để nghiệm thu.
- Hồ sơ nộp không kèm dữ liệu lớn. Hai liên kết demo công khai và ba kịch bản ở mục 4 dùng để trình diễn.
