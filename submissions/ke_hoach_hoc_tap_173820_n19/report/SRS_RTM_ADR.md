# Đặc Tả Yêu Cầu (SRS), Ma Trận Truy Vết (RTM) & Quyết Định Kiến Trúc (ADR)

- **Mã nhóm:** `173820_n19`
- **Case study:** CS-8 (`ke_hoach_hoc_tap`) — Hệ thống Quản lý Tiến độ Thực hiện Project Môn KTPMUD

---

## 1. Ma Trận Truy Vết Yêu Cầu (RTM)

| Mã FR | Mô tả yêu cầu | Thiết kế / Bảng DB | Endpoint API | Mã nguồn | Test Case |
|---|---|---|---|---|---|
| `FR-01` | Đăng nhập thường & Google OAuth, phân quyền GV/NT/SV | `users` | `POST /api/auth/login`, `POST /api/auth/google` | `server.js`, `login.html` | `TC-04`, `TC-05` |
| `FR-03/04` | Phân công công việc, kéo thả Kanban & cảnh báo trễ hạn | `tasks`, `groups` | `POST/PUT /api/tasks` | `kanban.html`, `data.js` | `TC-06` |
| `FR-05/11` | Nộp báo cáo tuần đính kèm & xem trực tiếp `.docx`, `.pdf`, `.xlsx` | `reports`, `/uploads` | `POST /api/reports`, `POST /api/upload` | `reports.html`, `data.js` | `TC-07` |
| `FR-10` | Import Excel linh hoạt (kể cả thiếu email) & ghép danh sách chờ | `users`, `group_members` | `POST /api/users`, `PUT /api/users/:id` | `users.html`, `server.js` | `TC-05` |
| `FR-12` | Gắn link Sản phẩm Demo & phản hồi sửa lỗi hai chiều | `demos`, `demo_comments` | `POST /api/demos`, `POST /api/demos/comments` | `demo.html`, `layout.js` | `TC-08` |

---

## 2. Các Quyết Định Kiến Trúc & Quản Lý Thay Đổi (ADR)

### ADR-01: Chuyển từ lưu trữ `localStorage` thuần sang SQLite + Auto-Restore
- **Bối cảnh:** Phiên bản đầu chỉ lưu dữ liệu trên `localStorage` của trình duyệt nên không chia sẻ được dữ liệu giữa Giảng viên và Sinh viên trên các máy khác nhau. Ngoài ra, khi triển khai trên Render gói miễn phí, container có thể khởi động lại sau khi ngủ đông.
- **Quyết định:** Xây dựng Backend Node.js/Express kết hợp SQLite (`WAL` mode, 11 bảng) và thêm cơ chế tự đồng bộ/khôi phục (`POST /api/restore`) dựa trên `meta.updated_at`.
- **Tác động:** Đảm bảo dữ liệu dùng chung ổn định giữa nhiều vai trò và không mất dữ liệu khi server khởi động lại.

### ADR-02: Mở rộng Import Excel không bắt buộc email & ghép tài khoản Google chờ duyệt
- **Bối cảnh:** Trong thực tế triển khai, giảng viên thường có sẵn danh sách lớp (Họ tên, MSSV, Nhóm) trước khi thu thập đủ email `@gmail.com` của sinh viên. Bộ lọc cũ bỏ qua các dòng thiếu email làm sinh viên không vào được lớp.
- **Quyết định:** Cho phép import sinh viên chưa có email với định danh tạm `@noemail.local`, đồng thời tự động đối chiếu theo Email → MSSV → Họ tên chuẩn hóa khi sinh viên đăng nhập Google hoặc khi giảng viên import file Excel bổ sung (`ce66fdc`).
- **Tác động:** Giảm thao tác duyệt tay cho giảng viên và loại bỏ lỗi trùng lặp bản ghi.

### ADR-03: Bổ sung trình xem tài liệu trực tiếp trên web & mục Sản phẩm Demo hai chiều
- **Bối cảnh:** Dữ liệu khảo sát người dùng (`C7: 4.09/5`, `C6: 4.18/5`) cho thấy việc phải tải file `.docx` về máy gây bất tiện và thiếu kênh trao đổi sửa lỗi liên tục giữa kỳ.
- **Quyết định:** Tích hợp `mammoth.js`, `SheetJS`, `iframe` vào `data.js` (`81ee170`), gỡ bỏ icon trang trí (`df9928d`) và tách riêng trang `demo.html` (`b07c0c1`) với bảng `demos` và `demo_comments`.
- **Tác động:** Cải thiện trải nghiệm duyệt báo cáo của giảng viên và luồng phản hồi sửa đổi của nhóm.
