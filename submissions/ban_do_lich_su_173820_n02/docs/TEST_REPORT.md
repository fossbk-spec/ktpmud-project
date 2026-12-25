# Báo cáo Kiểm thử (`TEST_REPORT.md`)

**Dự án:** Website Bản Đồ Lịch Sử Việt Nam (Thời Trần 1225–1400)  
**Nhóm thực hiện:** Nhóm 02 — Học phần `ET3260` (Lớp `173820`)  
**Commit kiểm chứng:** `e49b529`  
**Môi trường:** Node.js + Express `4.22.1` + SQLite 3 (`database/history_map.sqlite`) + Render.com Free (`https://ban-do-lich-su-viet-nam.onrender.com`)

---

## 1. Dữ liệu thực tế trong SQLite tại thời điểm kiểm thử

| Bảng | Số dòng | Ghi chú |
| --- | ---: | --- |
| `loai_su_kien` | 11 | Quân sự, Chính trị, Ngoại giao, Giáo dục khoa cử... |
| `su_kien` | 22 | Giai đoạn 1225–1400 (Thời Trần) |
| `nhan_vat` | 21 | Có tiểu sử & tọa độ quê quán |
| `sk_nv` | 38 | Liên kết N–N giữa sự kiện và nhân vật |
| `dia_danh` | 27 | Kho gợi ý tọa độ cho `/admin` |
| `quiz_cau_hoi` | 18 | Đã gắn `sk_id` cho 12/22 sự kiện |
| `nguoi_dung` | 2 | 1 `admin`, 1 `user` |
| `dien_bien_su_kien` | 0 | Chưa nạp dữ liệu mẫu |
| `gop_y` | 0 | Sẵn sàng nhận phản hồi |
| `lich_su_quiz` | 0 | Sẵn sàng lưu lịch sử làm bài |

---

## 2. Kết quả Test Case

| Mã TC | Hạng mục kiểm thử | Cách kiểm tra & Đầu vào | Kết quả thực tế | Trạng thái |
| --- | --- | --- | --- | --- |
| **TC-01** | Cú pháp JS & CSS Frontend | `new Function()` kiểm tra `<script>` trong `public/index.html`; kiểm tra Problems CSS ở `#year-slider`. | `Script 0 OK`; 0 cảnh báo CSS sau khi bổ sung `appearance: none;`. | **PASS** |
| **TC-02** | Khởi tạo Routes & SQLite Schema | `node -e "require('./routes'); require('./models/SchemaModel').initializeDatabase()..."` | Kết nối `database/history_map.sqlite` thành công, in `ALL ROUTES & DB OK`. | **PASS** |
| **TC-03** | Tìm kiếm sự kiện không dấu & nhiều từ | Nhập `"kháng chiến chống quân Nguyên Mông"` và `"nguyen mong"` vào `#event-search`. | Khớp đúng 2 sự kiện Kháng chiến chống Nguyên Mông lần 1 & 2; hộp gợi ý tối đa 8 mục. | **PASS** |
| **TC-04** | Tìm kiếm nhân vật có gợi ý | Chuyển tab `NHÂN VẬT`, nhập `"tran hung dao"` / `"Trần Hưng Đạo"`. | Lọc trực tiếp & xổ hộp gợi ý; chọn nhân vật mở tiểu sử trong Cuộn thư & hiện marker quê quán. | **PASS** |
| **TC-05** | Cuộn thư cổ & Timeline | Mở 1 sự kiện -> bấm trục phải -> kéo slider đến năm `1288`. | Cuộn thư mở mượt từ trái sang phải; bấm trục phải cuộn gọn chạm trục trái; năm `1288` hiện Bạch Đằng & Vân Đồn. | **PASS** |
| **TC-06** | Chống trùng tài khoản & băm mật khẩu | Kiểm tra `findConflict()` (`POST /api/auth/register`) và cột `password_hash`. | Trả HTTP `409` nếu trùng `username`/`email`; mật khẩu băm `bcryptjs` (12 rounds). | **PASS** |
| **TC-07** | Xác thực Admin & Phân quyền RBAC | `AuthModel.verifyPassword(admin, 'admin123')`; rà soát `requireAdmin` trên 8 file routes. | `adminOk: true`; 8/8 file route quản trị đã gắn `requireAdmin`. | **PASS** |
| **TC-08** | Nạp & truy vấn Quiz theo sự kiện | Chạy `scripts/seed-quiz-tran.js`; gọi `QuizModel.getByEvent(11)` & `getSets('nha-tran')`. | Thêm `18/18` câu hỏi (`Đề 1: 18 câu`), gắn 12 sự kiện; `getByEvent(11)` trả `2` câu Bạch Đằng. | **PASS** |
| **TC-09** | Triển khai Live trên Render.com | Deploy Blueprint `render.yaml` từ nhánh `main` (`e49b529`), healthcheck `/health`. | Deploy thành công trong **23.8s**, trạng thái **Live**. | **PASS** |
| **TC-10** | Kiểm tra `EXPLAIN QUERY PLAN` SQLite | Chạy `EXPLAIN QUERY PLAN` cho truy vấn danh sách sự kiện và quiz theo `sk_id`. | Phát hiện `quiz_cau_hoi` đang `SCAN` toàn bảng (thiếu `idx_quiz_sk_id`) và `su_kien` có index trùng `idx_nam`/`idx_su_kien_nam`. | **CẢNH BÁO** |
| **TC-11** | Load test 100 CCU & CI tự động | Đối chiếu mục tiêu NFR-01 (Slide 24) và GitHub Actions. | Chưa chạy load test (`k6`/`JMeter`) và chưa có workflow CI tự động. | **CHƯA CÓ** |

---

## 3. Bằng chứng `EXPLAIN QUERY PLAN`

```text
1) SELECT * FROM su_kien WHERE parent_id IS NULL AND trang_thai = 'da-xuat-ban' ORDER BY nam_bat_dau ASC, id ASC
   -> SEARCH su_kien USING INDEX idx_su_kien_trang_thai (trang_thai=?)
   -> USE TEMP B-TREE FOR ORDER BY

2) SELECT id, cau_hoi FROM quiz_cau_hoi WHERE trang_thai = 'da-xuat-ban' AND sk_id = 11 ORDER BY id ASC
   -> SCAN quiz_cau_hoi   (chưa có index trên sk_id)
```

---

## 4. Kết luận & Hướng khắc phục

- **Tổng hợp:** **9/11** kịch bản cốt lõi **PASS**, **1** cảnh báo tối ưu index SQLite, **1** hạng mục kiểm thử tự động & tải chưa thực hiện.
- **Ưu tiên tiếp theo:** Bổ sung `idx_quiz_sk_id(sk_id, trang_thai)`, xóa index trùng `idx_nam`, viết test API tự động (Jest/Supertest) và gắn GitHub Actions CI.
