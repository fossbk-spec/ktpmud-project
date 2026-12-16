# Thiết Kế Cơ Sở Dữ Liệu, ERD & Toàn Vẹn Dữ Liệu — ke_hoach_hoc_tap_173820_n19

- **Hệ quản trị CSDL:** SQLite 3 (`node:sqlite`, bật `PRAGMA journal_mode = WAL;` và `PRAGMA foreign_keys = ON;`)
- **Tệp nguồn:** `src/db.js`, `report/schema.sql`
- **Sơ đồ ERD:** `report/erd_11_bang.png`

---

## 1. Data Dictionary (11 bảng)

| Bảng | Khóa chính (PK) | Khóa ngoại / Ràng buộc chính (tường minh trong `db.js` & `schema.sql`) | Mô tả vai trò |
|---|---|---|---|
| `users` | `id` | `email UNIQUE NOT NULL`, `class_id -> classes.id` | Lưu tài khoản Giảng viên, Nhóm trưởng, Sinh viên; `original_email`, `requested_class_id`, `last_login` |
| `classes` | `id` | `lecturer_id -> users.id` | Danh mục lớp học (`total_weeks`, `sem_start`, `active`) |
| `groups` | `id` | `class_id -> classes.id`, `leader_id -> users.id` | Nhóm dự án thuộc một lớp học, đề tài, công nghệ |
| `group_members` | `(group_id, user_id)` | `group_id -> groups.id`, `user_id -> users.id` | Bảng trung gian N–N tách quan hệ thành viên khỏi mảng JSON, tránh dư thừa/lệch dữ liệu |
| `tasks` | `id` | `group_id -> groups.id`, `assignee -> users.id` | Công việc Kanban (`todo`, `doing`, `review`, `done`), `deadline`, `done_at` |
| `reports` | `id` | `group_id -> groups.id` | Báo cáo tiến độ theo tuần (`1..16`), `files` (JSON metadata), điểm & nhận xét |
| `products` | `id` | `group_id -> groups.id` | Sản phẩm cuối kỳ (`github`, `demo`, `video`, `self_score`, `grade`) |
| `grades` | `group_id` | `group_id -> groups.id` | Điểm tổng kết (`process_score` 30%, `midterm_score` 20%, `final_score` 50%, `total_score`) |
| `demos` | `id` | `group_id UNIQUE NOT NULL` | Hồ sơ link Demo chạy thử của nhóm (`pending`, `need_fix`, `updated`, `approved`) |
| `demo_comments` | `id` | `group_id -> demos.group_id` | Lịch sử trao đổi hai chiều giữa Giảng viên và Nhóm trưởng |
| `meta` | `key` | — | Lưu dấu thời gian đồng bộ `updated_at` phục vụ cơ chế Auto-Restore |

---

## 2. Thiết kế quan hệ tiêu biểu & Trade-off

- **Quan hệ `users` ↔ `groups` qua bảng trung gian `group_members(group_id, user_id)`:**
  - *Lý do:* Thay vì lưu danh sách `members` dạng chuỗi JSON bên trong bảng `groups` (khó truy vấn ngược, dễ sai lệch khi xóa tài khoản), bảng `group_members` với khóa chính ghép `(group_id, user_id)` đảm bảo mỗi sinh viên không bị thêm trùng hai lần vào cùng nhóm và dễ dàng dọn dẹp liên kết khi xóa tài khoản (`DELETE FROM group_members WHERE user_id = ?`).
- **Xử lý lịch sử & sinh viên chưa có email (`@noemail.local`):**
  - Do `users.email` có ràng buộc `UNIQUE NOT NULL`, sinh viên được import từ Excel khi chưa điền email sẽ nhận định danh tạm `pending_<mssv>@noemail.local` (`original_email = NULL`), và tự động cập nhật sang email thật khi sinh viên đăng nhập Google hoặc khi giảng viên import bổ sung file Excel.

---

## 3. Chỉ mục (Index), Query Plan & Benchmark thực tế

Hệ thống định nghĩa 8 chỉ mục trong `src/db.js`:
- `idx_users_email` trên `users(LOWER(email))`
- `idx_users_orig_email` trên `users(LOWER(original_email))`
- `idx_users_mssv` trên `users(mssv)`
- `idx_users_class`, `idx_groups_class`, `idx_tasks_group`, `idx_reports_group_week`, `idx_demo_comments_group`

**Kết quả kiểm tra `EXPLAIN QUERY PLAN` trên tập 500 bản ghi giả lập:**
```text
PLAN_GOOGLE_AUTH: [
  'MULTI-INDEX OR',
  'INDEX 1: SEARCH users USING INDEX idx_users_orig_email (<expr>=?)',
  'INDEX 2: SEARCH users USING INDEX idx_users_email (<expr>=?)'
]
PLAN_MSSV: [ 'SEARCH users USING INDEX idx_users_mssv (mssv=?)' ]
1000 indexed lookups: 13.08 ms (trung bình 0.0131 ms/query)
```
→ Không xảy ra quét toàn bảng (`SCAN`) ở các truy vấn đăng nhập Google và đối chiếu MSSV.

---

## 4. Toàn vẹn, Transaction & Backup/Restore

- **Transaction:** Endpoint `POST /api/restore` bọc toàn bộ quá trình ghi nhiều bảng trong `BEGIN` ... `COMMIT` / `ROLLBACK` để đảm bảo tính nguyên tử (atomicity).
- **Backup / Auto-Restore trên Render:** Do gói miễn phí của Render có thể reset hệ thống tệp cục bộ khi khởi động lại container, hệ thống sử dụng trường `meta.updated_at` so sánh giữa Server và Client (`syncFromSQLite()` trong `data.js`). Nếu client giữ bản mới hơn (`localTs > serverTs`), hệ thống tự động gọi `POST /api/restore` để khôi phục lại toàn bộ 11 bảng lên SQLite.
- **Hạn chế / Nợ kỹ thuật đã nhận diện:** Các thao tác `PUT/DELETE` đơn lẻ chưa dùng optimistic locking (version tag), nên nếu hai giảng viên sửa cùng một nhóm tại cùng mili-giây sẽ ghi đè theo nguyên tắc *last-write-wins*.
