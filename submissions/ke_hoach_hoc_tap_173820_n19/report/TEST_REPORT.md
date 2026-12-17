# Báo Cáo Kiểm Thử (Test Report) — ke_hoach_hoc_tap_173820_n19

- **Đề tài:** Hệ thống Quản lý Tiến độ Project Môn KTPMUD (CS-8: `ke_hoach_hoc_tap`)
- **Mã nhóm:** `173820_n19`
- **Phiên bản:** v2.0 (bổ sung HTTP API integration tests & đo độ bao phủ)

---

## 1. Môi trường & Lệnh chạy kiểm thử

- **Runtime:** Node.js (`node:sqlite`, `node:test --experimental-test-coverage`)
- **Bộ kiểm thử:** `src/tests/run_tests.js` (chạy trên SQLite cô lập `test_temp.sqlite` / `http_test_temp.sqlite` và tự dọn dẹp sau khi hoàn tất)
- **Lệnh chạy lại:**
  ```bash
  cd submissions/ke_hoach_hoc_tap_173820_n19/src
  node --test --experimental-test-coverage tests/run_tests.js
  ```

---

## 2. Kết quả kiểm thử tự động (28/28 PASS)

| Mã TC | Nhóm chức năng | Mô tả kịch bản kiểm thử | Kết quả | Thời gian |
|:---:|---|---|---:|---:|
| `TC-01` | Static Analysis | Kiểm tra cú pháp các module JavaScript (`db.js`, `server.js`, `data.js`, `layout.js`) | **PASS** | 308ms |
| `TC-02` | Frontend UI | Kiểm tra cú pháp toàn bộ script nhúng trong 17 trang `.html` | **PASS** | 10ms |
| `TC-03` | Database | Khởi tạo đủ 11 bảng SQLite kèm khóa ngoại `REFERENCES` | **PASS** | 10ms |
| `TC-04` | Authentication | Chuẩn hóa và đối chiếu họ tên tiếng Việt không dấu/thứ tự từ | **PASS** | 1ms |
| `TC-05` | Excel & Google Auth | Import sinh viên chưa điền email (`@noemail.local`) và tự ghép tài khoản Google chờ duyệt | **PASS** | 4ms |
| `TC-06` | Kanban & Progress | Tạo nhóm, tạo công việc Kanban và chuyển trạng thái `todo` → `done` | **PASS** | 4ms |
| `TC-07` | Reports & Grading | Nộp báo cáo tuần kèm metadata tệp và chấm điểm | **PASS** | 1ms |
| `TC-08` | Demo 2-Way | Gắn link Demo, Giảng viên yêu cầu sửa (`need_fix`) và Nhóm báo sửa | **PASS** | 2ms |
| `TC-09` | Integrity | Xóa tài khoản tự động dọn dẹp liên kết `group_members` (`ON DELETE CASCADE`) | **PASS** | 1ms |
| `TC-10` | Compliance | Kiểm tra cấu trúc gói nộp bài `submission.json` và `README.md` | **PASS** | 1ms |
| `TC-11` | HTTP Security | Gọi `GET /database.sqlite` và `GET /server.js` trả về **`403 Forbidden`** | **PASS** | 15ms |
| `TC-12` | HTTP Auth Guard | Chặn `GET /api/bootstrap` và `POST /api/tasks` khi chưa có token (**`401`**) | **PASS** | 12ms |
| `TC-13` | HTTP Login & scrypt | Kiểm tra mật khẩu trong SQLite lưu dạng `scrypt$...`; `POST /api/auth/login` trả **`200`** + `token` | **PASS** | 40ms |
| `TC-14` | HTTP RBAC & CRUD | Sinh viên gọi `DELETE /api/users/u5` bị chặn **`403`**; Giảng viên tạo task/demo/comment trả **`200`** | **PASS** | 40ms |
| `TC-15` | Auth Hardening API | Chặn `/api/auth/google` giả mạo email (**`400`**) và `/api/bootstrap` chưa đăng nhập (**`401`**) | **PASS** | 4ms |
| `TC-16` | RBAC Hardening API | Chặn SV leo thang `role` (**`403`**), sửa user khác (**`403`**), chấm báo cáo (**`403`**), xóa nhóm (**`403`**), restore (**`403`**) | **PASS** | 3ms |
| `TC-17` | Validation API | Trả **`400`** khi thiếu tiêu đề task, sai nhóm hoặc điểm `99` ngoài khoảng `0–10` | **PASS** | 2ms |
| `TC-18` | Restore Password Hash | Giảng viên gọi `POST /api/restore` giữ nguyên mật khẩu đã băm `scrypt` | **PASS** | 2ms |
| `TC-19` | Demo 2-Way Workflow | Nhóm bấm **Đã sửa xong** (`updated`) đổi được trạng thái, nhưng không tự duyệt (`approved`) | **PASS** | 4ms |
| `TC-20` | Pending User Isolation | Tài khoản chờ duyệt chỉ thấy chính mình trong `/api/bootstrap` và bị chặn tạo nhóm (**`403`**) | **PASS** | 76ms |
| `TC-21` | Google Auth Exact Match | Email khớp chính xác (kể cả viết hoa) vào đúng lớp; email lạ vào chờ duyệt với mật khẩu ngẫu nhiên | **PASS** | 65ms |
| `TC-22` | Google Auth No Spoofing | Trùng họ tên GV/SV, trùng phần trước `@`, hoặc email chứa MSSV đều phải chờ duyệt | **PASS** | 137ms |
| `TC-23` | Google Auth After Import | Tài khoản đang chờ sau khi giảng viên cập nhật email vào lớp đăng nhập lại vào được lớp | **PASS** | 2ms |
| `TC-24` | Timestamp & Report Lock | Login không tăng `updatedAt`; SV sửa báo cáo đã nộp OK nhưng bị chặn **`403`** nếu đã chấm | **PASS** | 6ms |
| `TC-25` | Group Join & Transfer | SV tạo nhóm atomically thành `nhomt`, SV cùng lớp join (**`200`**) và `transfer-leader` (**`200`**) | **PASS** | 137ms |
| `TC-26` | Kanban doneAt & VN Deadline | Chuyển Done lưu `done_at`, chuyển khỏi Done xóa `done_at`; deadline hôm nay theo giờ VN không trễ | **PASS** | 58ms |
| `TC-27` | Demo Comment Validation | Gửi nhận xét demo khi nhóm chưa gắn link trả **`400`** thay vì `500` | **PASS** | 1ms |
| `TC-28` | Excel Gmail Parser | Chuẩn hóa `an @gmail.com` / `an@gmail,com` / `an@gmail`, nhận diện Outlook/mail trường và ô trống | **PASS** | 3ms |

**Tổng kết:** `28 passed, 0 failed (Total: 28)` — **100% PASS**.

---

## 3. Độ bao phủ mã nguồn (Đo bằng `node --test --experimental-test-coverage`)

| Tệp nguồn | Line Coverage | Branch Coverage | Function Coverage |
|---|---:|---:|---:|
| `src/db.js` | **97.67%** | 44.00% | **100.00%** |
| `src/server.js` | **64.82%** | 54.75% | **62.12%** |
| **Tổng hợp (`all files`)** | **78.67%** | **59.30%** | **74.62%** |

*(Ghi chú: Các dòng chưa bao phủ ở `server.js` chủ yếu là các nhánh xử lý lỗi `500` và một số route CRUD phụ như `/api/classes`, `/api/products`, `/api/upload` được kiểm thử thủ công qua giao diện web).*
