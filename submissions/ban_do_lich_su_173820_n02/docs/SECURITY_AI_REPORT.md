# Báo cáo Bảo mật & Đánh giá AI (`SECURITY_AI_REPORT.md`)

**Dự án:** Website Bản Đồ Lịch Sử Việt Nam  
**Nhóm thực hiện:** Nhóm 02 — Học phần `ET3260` (Lớp `173820`)  
**Tham chiếu chuẩn:** OWASP Top 10 & NFR-05 (Slide Tuần 6, trang 23–24)

---

## 1. Đánh giá bảo mật hệ thống

| Nhóm kiểm tra | Biện pháp đã triển khai | Rủi ro còn tồn tại & Khuyến nghị |
| --- | --- | --- |
| **Xác thực (AuthN)** | Mật khẩu băm bằng `bcryptjs` (`12 rounds` khi đăng ký); JWT Bearer token hết hạn `8h`; `render.yaml` tự sinh `JWT_SECRET` ngẫu nhiên; `.env` nằm trong `.gitignore`. | `ADMIN_PASSWORD` trong `render.yaml` đang để `admin123` phục vụ demo — cần đổi trên Render Environment khi vận hành thực tế; chưa có refresh token / blacklist token phía server khi logout. |
| **Phân quyền (AuthZ)** | Gắn middleware `requireAuth` + `requireAdmin` trên 8/8 file routes ghi/quản trị (`events`, `characters`, `locations`, `eventTypes`, `subEvents`, `uploads`, `feedback` admin, `quiz` CRUD). | Vai trò `editor` chưa được cấp quyền riêng trong `requireAdmin` (hiện chỉ kiểm tra `vai_tro === 'admin'`); chưa có rate-limiting chống brute-force ở `POST /api/auth/login`. |
| **SQL Injection** | 100% truy vấn ở `models/*.js` dùng prepared statement (`?` placeholders). | Nên chuẩn hóa `CAST(nam_bat_dau AS CHAR)` thành `TEXT` trong `EventModel.getAll` cho đúng chuẩn SQLite. |
| **XSS (Cross-Site Scripting)** | Kiểm tra trường bắt buộc và kiểu dữ liệu tại `middleware/validators.js`. | **Mức ưu tiên P0:** Chưa bọc `escapeHtml()` khi nội suy dữ liệu (ví dụ `fb.noi_dung`, mô tả, tên) vào `innerHTML` ở `public/index.html` và `public/admin.html`. |
| **Upload & Hạ tầng** | `multer` giới hạn dung lượng `5MB` và chỉ chấp nhận MIME `image/*`; website Live chạy qua `HTTPS` mặc định trên Render.com. | Gói Render Free dùng ephemeral disk nên ảnh upload mới và dữ liệu SQLite phát sinh thêm sẽ reset khi server khởi động lại. |

---

## 2. Đánh giá chất lượng & rủi ro khi sử dụng AI

Trong quá trình sử dụng công cụ AI hỗ trợ lập trình và tài liệu, nhóm ghi nhận và kiểm soát các rủi ro sau:

1. **Rủi ro mã không tương thích môi trường:**
   - *Phát hiện:* `scripts/seed-quiz-tran.js` ban đầu gọi `db.getPool().end()` (API của MySQL) nên bị lỗi khi chuyển sang SQLite.
   - *Khắc phục:* Đã sửa sang `db.getDb().close()` và chạy xác nhận nạp thành công `18/18` câu hỏi.
2. **Rủi ro lỗi logic / trải nghiệm người dùng:**
   - *Phát hiện:* Tìm kiếm sự kiện dùng `text.includes(q)` bắt buộc khớp nguyên cụm liền nhau nên gõ `"kháng chiến chống quân Nguyên Mông"` không ra kết quả.
   - *Khắc phục:* Đã nâng cấp hàm `normalizeSearchText()` hỗ trợ bỏ dấu tiếng Việt và tách từ khóa cho cả tab Sự kiện và Nhân vật.
3. **Rủi ro mã dư thừa:**
   - *Phát hiện:* File `src/server.js` cũ bị lỗi đường dẫn `require` (entry point thật là `server.js` ở gốc). Đã ghi nhận vào backlog dọn dẹp repo.
4. **Rủi ro sai lệch nội dung / bịa số liệu (hallucination):**
   - *Kiểm soát:* 18 câu hỏi Quiz thời Trần được đối chiếu với *Đại Việt Sử Ký Toàn Thư* và dữ liệu trong CSDL; số liệu khảo sát (`N = 11`, điểm TB `4.16/5.0`, ẩn danh `P01`–`P11`) lấy trực tiếp từ Google Sheets thật.
