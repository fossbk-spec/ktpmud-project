# Kê khai sử dụng AI (`AI_USAGE.md`)

**Dự án:** Website Bản Đồ Lịch Sử Việt Nam (Thời Trần 1225–1400)  
**Học phần:** Kỹ thuật phần mềm ứng dụng (`ET3260`) — Lớp `173820` — **Nhóm 02**  
**GVHD:** T.S Hoàng Quang Huy  
**Pull Request:** https://github.com/fossbk-spec/ktpmud-project/pull/96  
**Repository triển khai:** https://github.com/nguyenmanh18042000-blip/ban-do-lich-su-viet-nam.git (`e49b529`)

---

## 1. Bảng kê khai các công cụ AI đã sử dụng

| Công cụ AI | Phạm vi hỗ trợ | Cách sinh viên kiểm chứng & chỉnh sửa | Minh chứng trong repo |
| --- | --- | --- | --- |
| **Qwen Code / Cursor / Codex** | Hỗ trợ cập nhật style cho lớp bản đồ GeoJSON (`fill`, `fill-opacity`, `z_index`) và chỉnh sửa giao diện/backend ở giai đoạn đầu. | Chạy `scripts/buildPublicGeojson.js` và kiểm tra trực tiếp lớp phủ trên bản đồ Leaflet/OpenStreetMap. | `.qwen/skills/auto-skill-update_styled_map/SKILL.md`, `scripts/buildPublicGeojson.js`, `public/data/final_1_styled.geojson` |
| **Antigravity (AI Coding Assistant)** | Chuyển tầng CSDL từ MySQL sang SQLite (`sqlite3` + mutex transaction); thêm API & UI Quiz theo từng sự kiện (`sk_id`) và tab Quiz ở `/admin`; thiết kế giao diện Cuộn thư cổ, tìm kiếm không dấu có gợi ý cho Sự kiện & Nhân vật; gắn `requireAdmin` cho 8 file routes; tạo `render.yaml`; tổng hợp tài liệu HDSD & báo cáo Word. | Review toàn bộ thay đổi mã nguồn, chạy kiểm thử CLI (`new Function()`, `require('./routes')`, `EXPLAIN QUERY PLAN`), tự đăng nhập GitHub/Render để xác nhận deploy Live thành công. | `config/database.js`, `models/SchemaModel.js`, `models/QuizModel.js`, `controllers/QuizController.js`, `routes/*.js`, `public/index.html`, `public/admin.html`, `render.yaml` |
| **Gemini trong Google Forms** | Hỗ trợ sinh bản nháp câu hỏi khảo sát trải nghiệm người dùng. | Nhóm tự rà soát, chỉnh sửa nội dung câu hỏi, gắn link web Live và thu thập **11 phiếu phản hồi thật** từ sinh viên/học sinh (16/12/2026). | Google Form & Sheet phản hồi (`N = 11`, ẩn danh `P01`–`P11`) |

---

## 2. Nguyên tắc sử dụng AI & liêm chính học thuật

1. **Bảo mật thông tin:** Không đưa mật khẩu thật, token cá nhân, hay nội dung file `.env` vào prompt AI.
2. **Kiểm chứng mã nguồn bắt buộc:** Mọi đoạn mã do AI đề xuất đều được chạy thử trực tiếp trên môi trường local (`localhost:3000` với `database/history_map.sqlite`), kiểm tra cú pháp và rà soát hành vi trước khi commit.
3. **Không bịa dữ liệu / minh chứng:** Toàn bộ số liệu CSDL, kết quả `EXPLAIN QUERY PLAN`, số liệu khảo sát (`N = 11`, điểm TB `4.16/5.0`) và thông tin kiểm thử đều trích xuất từ dữ liệu thực tế của nhóm.
4. **Sửa lỗi đầu ra AI:** Trong quá trình làm việc, nhóm đã chủ động phát hiện và khắc phục các lỗi từ mã cũ/AI sinh ra (ví dụ: `db.getPool().end()` trong `scripts/seed-quiz-tran.js` không tương thích SQLite; cảnh báo CSS `vendorPrefix` ở `#year-slider`; lỗi tìm kiếm bắt buộc khớp cụm từ liền nhau).

---

## 3. Khai báo trách nhiệm nhóm

Mọi quyết định kiến trúc, dữ liệu lịch sử (đối chiếu *Đại Việt Sử Ký Toàn Thư* và SGK Lịch sử) và kết quả nộp cuối cùng đều do **Nhóm 02** trực tiếp kiểm tra và chịu trách nhiệm.
