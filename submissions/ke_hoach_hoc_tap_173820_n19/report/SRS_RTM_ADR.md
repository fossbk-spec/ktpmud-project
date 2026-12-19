# Đặc Tả Yêu Cầu (SRS), Ma Trận Truy Vết (RTM) & Quyết Định Kiến Trúc (ADR)

- **Mã nhóm:** `173820_n19`
- **Case study:** CS-8 (`ke_hoach_hoc_tap`) — Hệ thống Quản lý Tiến độ Thực hiện Project Môn KTPMUD

---

## 1. Danh mục User Story & Tiêu chí nghiệm thu chính (`US-01` – `US-08`)

- **US-01:** Sinh viên cập nhật trạng thái công việc (`Doing` → `Done`) để hệ thống lưu thời điểm hoàn thành và tính lại `%` tiến độ.
- **US-02:** Nhóm trưởng giao việc kèm deadline rõ ràng để hiển thị trên bảng của thành viên được giao.
- **US-03:** Giảng viên xem số công việc hoàn thành và mức độ đóng góp của từng sinh viên để chấm điểm công bằng.
- **US-04:** Người dùng đăng nhập bằng tài khoản hệ thống hoặc Google OAuth và được cấp quyền đúng vai trò (`GV`/`NT`/`SV`).
- **US-05:** Nhóm trưởng khởi tạo/cập nhật thông tin đề tài dự án và quản lý thành viên trong nhóm.
- **US-06:** Nhóm trưởng đính kèm tệp tài liệu (`.docx`, `.pptx`, `.pdf`) vào báo cáo tuần và sản phẩm cuối kỳ.
- **US-07:** Hệ thống tự động thống kê `%` tiến độ cá nhân và tiến độ nộp báo cáo 16 tuần của nhóm.
- **US-08:** Hệ thống hiển thị cảnh báo trễ hạn ngay trên thẻ Kanban và thông báo chuông khi có đầu việc cần xử lý.

---

## 2. Ma Trận Truy Vết Yêu Cầu Đầy Đủ (`FR-01` – `FR-12`)

| Mã FR | User Story | Yêu cầu chức năng | Bảng DB | Endpoint API | Mã nguồn | Test Case |
|---|---|---|---|---|---|---|
| `FR-01` | `US-04` | Đăng nhập thường (`scrypt`), Google OAuth (khớp chính xác email) & phân quyền GV/NT/SV *(đạt một phần, chưa thử Gmail thật)* | `users` | `/api/auth/login`, `/api/auth/google` | `server.js`, `login.html` | `TC-04`, `TC-13`, `TC-15`, `TC-21`, `TC-22`, `TC-23` |
| `FR-02` | `US-05` | Khởi tạo nhóm dự án, quản lý thành viên theo lớp | `classes`, `groups`, `group_members` | `/api/classes`, `/api/groups` | `groups.html`, `mygroup.html` | `TC-03`, `TC-09` |
| `FR-03` | `US-02` | Phân công công việc cho từng thành viên kèm deadline | `tasks` | `POST /api/tasks` | `kanban.html` | `TC-06`, `TC-14` |
| `FR-04` | `US-01` | Kéo thả và cập nhật trạng thái công việc trên Kanban | `tasks` | `PUT /api/tasks/:id` | `kanban.html` | `TC-06` |
| `FR-05` | `US-06` | Đính kèm tệp tài liệu vào báo cáo tuần & sản phẩm | `reports`, `products` | `POST /api/upload`, `/api/reports` | `reports.html`, `product.html` | `TC-07` |
| `FR-06` | `US-07` | Tự động tính `%` tiến độ cá nhân và tiến độ báo cáo nhóm | `tasks`, `reports` | `GET /api/bootstrap` | `mygroup.html`, `students.html` | `TC-06` |
| `FR-07` | `US-08` | Cảnh báo công việc trễ hạn & chuông thông báo trong ứng dụng | `tasks`, `demos` | `GET /api/bootstrap` | `kanban.html`, `layout.js` | `TC-02` |
| `FR-08` | `US-03` | Giảng viên xem tổng quan tiến độ tất cả các nhóm theo lớp | `groups`, `reports` | `GET /api/bootstrap` | `groups.html`, `dashboard.html` | `TC-02` |
| `FR-09` | `US-03` | Nhập điểm ĐQT/ĐGK/ĐCK & xuất bảng điểm Excel (`.xlsx`) | `grades` | `POST /api/grades` | `grading.html`, `gradebook.html` | `TC-02` |
| `FR-10` | `US-04` | Import Excel linh hoạt (kể cả thiếu Gmail), cập nhật theo MSSV/email; đăng nhập Google chỉ cho vào lớp khi Gmail khớp chính xác | `users` | `POST /api/users`, `PUT /api/users/:id` | `users.html`, `server.js` | `TC-05`, `TC-28` |
| `FR-11` | `US-06` | Xem trực tiếp tài liệu (`.docx`, `.pdf`, `.xlsx`) ngay trên web | `reports`, `products` | `GET /uploads/*` | `data.js` | `TC-07` |
| `FR-12` | `US-08` | Gắn link Sản phẩm Demo & trao đổi sửa lỗi hai chiều | `demos`, `demo_comments` | `/api/demos`, `/api/demos/comments` | `demo.html`, `layout.js` | `TC-08`, `TC-14` |

---

## 3. Các Quyết Định Kiến Trúc & Quản Lý Thay Đổi (ADR)

### ADR-01: Chuyển từ `localStorage` thuần sang SQLite + Auto-Restore
- **Bối cảnh:** Bản đầu chỉ lưu dữ liệu cục bộ trên trình duyệt nên không đồng bộ được giữa Giảng viên và Sinh viên trên các máy khác nhau; trên Render gói miễn phí, container có thể khởi động lại sau ngủ đông.
- **Quyết định:** Xây dựng Backend Express + SQLite (`WAL`, `11` bảng, khóa ngoại tường minh) kết hợp `POST /api/restore` dựa trên `meta.updated_at`.
- **Tác động:** Dữ liệu dùng chung ổn định giữa các vai trò và tự khôi phục khi server khởi động lại.

### ADR-02: Import Excel không bắt buộc Gmail & quy tắc khớp chính xác khi đăng nhập Google
- **Bối cảnh:** Giảng viên thường có danh sách lớp (Họ tên, MSSV, Nhóm) trước khi thu thập đủ Gmail của sinh viên; bộ lọc cũ bỏ qua dòng thiếu email hoặc từng ghép theo họ tên/MSSV dễ dẫn tới nhận nhầm người.
- **Quyết định:** Vẫn cho phép import dòng thiếu Gmail với định danh tạm `@noemail.local`, nhưng khi đăng nhập Google chỉ Gmail trùng khớp hoàn toàn với `email`/`original_email` trong danh sách lớp mới vào lớp (còn lại ở hàng chờ duyệt).
- **Lý do & Tác động:** Tránh người khác trùng họ tên hoặc MSSV vào nhầm tài khoản, đảm bảo an toàn phân quyền; sinh viên thiếu Gmail sẽ vào lớp sau khi giảng viên bổ sung Gmail qua Excel hoặc duyệt thủ công.

### ADR-03: Bổ sung xem tài liệu trực tiếp, Sản phẩm Demo 2 chiều & vá bảo mật lớp API
- **Bối cảnh:** Phản hồi khảo sát người dùng (`C7: 4.09/5`, `C6: 4.18/5`) cho thấy cần xem trực tiếp `.docx` không cần tải và có kênh trao đổi demo giữa kỳ; đồng thời rà soát bảo mật phát hiện lộ file tĩnh và thiếu xác thực API.
- **Quyết định:** Tích hợp `mammoth.js`/`SheetJS`/`iframe` trong `data.js`, xây dựng `demo.html`, băm mật khẩu bằng `crypto.scryptSync`, cấp Bearer token phiên, chặn tải `.sqlite`/backend files và escape XSS trong `kanban.html`.
- **Tác động:** Nâng cao trải nghiệm sử dụng và đáp ứng các tiêu chí an toàn dữ liệu của hệ thống.
