# Báo Cáo Review Chéo: Nhóm 04 (`173820_n04`) → Nhóm 18 (`173820_n18`)

> **Học phần:** Kỹ thuật Phần mềm Ứng dụng (`ET3260`) — Lớp `173820`  
> **Nhóm thực hiện review:** Nhóm 04 (`173820_n04` — `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`)  
> **Nhóm được review (theo bảng phân công `N04 → N18`):** Nhóm 18 (`173820_n18`) — Đề tài **Badminton Connect (`CS-16`: `ghep_san_cau_long`)**  
> **Pull Request & Commit đối chiếu:** [PR #64](https://github.com/fossbk-spec/ktpmud-project/pull/64) — Nhánh `NamTran30052006:submit/ghep_san_cau_long-173820_n18` @ commit `699ec0fd4f5bd119bcd1eacc1c4fb53c56734b15` (`699ec0f`, CI `validate: success`)  
> **Ngày thực hiện review:** `20/12/2026`

---

## 1. Đánh giá tổng quan theo 4 nhóm tiêu chí môn học

### 1.1. Cấu trúc nộp bài & Tuân thủ quy định
- **`submission.json`:** Đạt. Khai báo đúng `case_study_slug: "ghep_san_cau_long"`, `case_study_id: "CS-16"`, `group_code: "173820_n18"`, và đã gỡ MSSV thật sang mã ẩn danh `["173820_n18_tv1", "173820_n18_tv2"]` tại commit `699ec0f`.
- **`README.md`:** Đạt đủ 6 mục bắt buộc, trình bày rõ bảng phạm vi MVP 4 trạng thái (*Đã làm / Giả lập / Chưa làm / Ngoài phạm vi*), sơ đồ kiến trúc Mermaid và hướng dẫn cài/chạy/test.
- **Dung lượng & Quyền riêng tư (Zero PII/Secret):** Đạt. Toàn bộ 63 tệp đều `≤ 10 MB`, không có `.env` hay secret; 2 tệp CSV khảo sát (`report/survey_nhu_cau_anonymized.csv`, `report/survey_trai_nghiem_anonymized.csv`) đã ẩn danh sạch thông tin cá nhân.
- **Tồn đọng cấu trúc:** Tồn tại 2 cặp tệp trùng lặp & lệch phiên bản giữa thư mục gốc và `report/`/`slides/` (`bao_cao_cuoi_ky.docx` `3.15 MB` ở gốc vs `report/bao_cao_cuoi_ky.docx` `0.46 MB`; `slide_thuyet_trinh.pptx` `5.36 MB` ở gốc vs `slides/slide_thuyet_trinh.pptx` `4.18 MB`), cùng 3 tệp `.gitkeep` thừa.

### 1.2. Sản phẩm & Chức năng MVP
- **Phạm vi MVP:** Trung thực, phân biệt rõ tính năng thật và tính năng giả lập (`OTP_DEV_MODE=1`, đặt cọc nội bộ).
- **Triển khai trực tuyến (Live Demo):**
  - Frontend Netlify (`https://eclectic-eclair-a19237.netlify.app/`): hoạt động tốt, kiểm tra ngày `20/12/2026` trả về **`HTTP 200 OK`**.
  - Backend Render (`https://badminton-backend-xlwc.onrender.com/api/health`): bị **timeout** trong 2 lần gọi kiểm tra liên tiếp (`25s` và `20s`), nhiều khả năng do cơ chế sleep/cold-start của Render Free Tier.
- **Video demo & Khảo sát:** Có link video demo Google Drive công khai và báo cáo khảo sát 2 vòng (`n = 15` khảo sát nhu cầu, `n = 18` khảo sát trải nghiệm, điểm chung `4.28/5.00`) trong `report/SURVEY_REPORT.md`.

### 1.3. Kiến trúc, CSDL/ERD, API & Kiểm thử
- **Kiến trúc mã nguồn (`src/`):** Tách lớp gọn gàng (`8` routers trong `src/routers/`, luật nghiệp vụ thuần trong `src/rules.py`, dịch vụ giao dịch `src/services.py`, bảo mật `src/security.py` & `src/ratelimit.py`, WebSocket `src/realtime.py`, tự động migrate `src/legacy_migration.py`).
- **CSDL & Chống Overbooking:** 8 bảng trong `src/models.py`, bật `PRAGMA foreign_keys=ON`, `journal_mode=WAL`, `busy_timeout=30000` (`src/database.py:21-24`). Xử lý tranh chấp đồng thời chắc chắn bằng `UPDATE ... WHERE trang_thai = 'open' AND slot_trong >= n` (`src/services.py:224-229`) và conditional `UPDATE` trong `transition()` (`src/services.py:238-246`) kết hợp partial unique index `uq_booking_active`.
- **Hồ sơ SDLC:** Rất đầy đủ (`PROJECT_CHARTER_BACKLOG.md`, `SRS.md`, `RTM.md`, `ARCHITECTURE_C4_ADR.md`, `ERD_DATA_DICTIONARY.md`, `OPENAPI_SPEC.md`, `SURVEY_REPORT.md`, `TEST_REPORT.md`, `ReviewCheo_N11.md`).
- **Kiểm thử (`src/tests/` & `report/TEST_REPORT.md`):** Có 50 ca kiểm thử (`26` unit test + `24` integration/concurrency test trong `test_api.py`), nhưng `report/TEST_REPORT.md` mục 2.2 mới ghi log chạy thực tế của `26/26` unit test (`unittest`), **chưa bổ sung log chạy thực tế của 24 integration test (`pytest`)**.

### 1.4. Bảo mật, Hiệu năng & Minh bạch AI
- **Minh bạch AI (`AI_USAGE.md`):** Khai báo rõ công cụ (Claude, Gemini/Antigravity), prompt đã lọc PII, phần giữ/sửa/bỏ và nêu cụ thể lỗi AI tự phát hiện & sửa (`SELECT ... FOR UPDATE` trên SQLite, `innerHTML` thô dễ XSS).
- **Bảo mật:** Dùng `bcrypt`, JWT `HS256`, rate-limit 5 lần/10 phút, kiểm tra `is_active` trên mỗi request (`src/security.py:52-60`), ẩn `phone`/`email` ở API công khai và chỉ mở SĐT 2 chiều khi `booking.trang_thai == 'approved'` (NFR-04). Cần siết thêm `CORS` (`allow_origins=["*"]` ở `src/main.py:67-73`) và cấu hình `SECRET_KEY` sinh ngẫu nhiên trong `src/render.yaml`.

---

## 2. Điểm mạnh nổi bật của Nhóm 18 (5 điểm kèm bằng chứng)

1. **Xử lý chống Overbooking & toàn vẹn giao dịch rất chắc ở tầng CSDL:** Sử dụng atomic `UPDATE` kiểm tra điều kiện slot trống (`src/services.py:224-229`), conditional `UPDATE` chống hoàn slot 2 lần (`src/services.py:238-246`), bật SQLite `WAL + foreign_keys=ON` (`src/database.py:21-24`) và có test tranh chấp 12 luồng đồng thời (`src/tests/test_api.py::test_no_overbooking_under_concurrency`, dòng `333-359`).
2. **Bảo vệ quyền riêng tư số điện thoại (`NFR-04`) xuyên suốt từ CSDL đến API & Test:** Chỉ mở khóa SĐT hai chiều sau khi `booking.trang_thai == 'approved'` và có test tự động xác minh (`test_profile_update_and_privacy`, `test_booking_approve_flow_and_phone_privacy`).
3. **Bộ hồ sơ SDLC đồng bộ sát mã nguồn:** 8 bảng trong `ERD_DATA_DICTIONARY.md` khớp `src/models.py`, 25+ endpoint trong `OPENAPI_SPEC.md` khớp `src/routers/*.py`, chuỗi truy vết 7 cột đầy đủ trong `report/RTM.md`.
4. **Khảo sát 2 vòng ẩn danh sạch & gắn trực tiếp vào quyết định thiết kế:** `report/SURVEY_REPORT.md` kèm 2 file CSV ẩn danh (`n = 15` và `n = 18`, `4.28/5.00`), lý giải thuyết phục việc cho phép `tien_coc = 0` và bổ sung cờ cảnh báo `lech_trinh_do`.
5. **Khai báo AI trung thực, có dẫn chứng tự phát hiện lỗi AI:** `AI_USAGE.md` chỉ rõ 2 lỗi kỹ thuật cụ thể do AI sinh ra và cách thành viên kiểm chứng, khắc phục.

---

## 3. Góp ý cải thiện chi tiết (Phân mức P0 / P1 / P2)

| Mức | Vấn đề phát hiện & Bằng chứng (File / Dòng) | Đề xuất khắc phục cụ thể |
|:---:|---|---|
| **P0** | **Trùng lặp & lệch phiên bản báo cáo/slide giữa thư mục gốc và `report/`/`slides/`:** `bao_cao_cuoi_ky.docx` (`3.15 MB`) và `slide_thuyet_trinh.pptx` (`5.36 MB`) nằm ở gốc (do commit `bef3af4`), trong khi bản trong `report/` (`0.46 MB`) và `slides/` (`4.18 MB`) là bản cũ. | Chuyển 2 bản mới nhất vào đúng `report/bao_cao_cuoi_ky.docx` và `slides/slide_thuyet_trinh.pptx`, xóa 2 file trùng ở thư mục gốc để tránh giảng viên chấm nhầm bản cũ và giảm ~4.6 MB dư thừa. |
| **P0** | **Thiếu log kết quả chạy thực tế cho 24 integration test (`pytest`):** `report/TEST_REPORT.md` (mục 2.2, dòng 34) vẫn để ghi chú chờ chạy `pytest` trước khi nộp bản cuối nhưng chưa cập nhật log. | Chạy `pytest -v` trong `.venv` đã cài `src/requirements.txt` và dán log kết quả thực tế (số ca PASS/FAIL, thời gian chạy, đặc biệt là `test_no_overbooking_under_concurrency`) vào `report/TEST_REPORT.md`. |
| **P1** | **Backend Render bị timeout khi gọi `/api/health`:** `https://badminton-backend-xlwc.onrender.com/api/health` quá thời gian chờ ở 2 lần gọi liên tiếp (`25s` + `20s`) trong khi Frontend Netlify trả `200 OK`. | Kiểm tra lại log Render và ghi chú rõ thời gian cold-start (`30–60s`) của gói miễn phí tại Mục 1 `README.md` (kèm thời điểm kiểm chứng live gần nhất). |
| **P1** | **Cấu hình bảo mật triển khai còn rộng (`CORS *` & `SECRET_KEY` fallback):** `src/main.py:67-73` đặt `allow_origins=["*"]`; `src/security.py:15` dùng mặc định `"khoa_bi_mat_cua_do_an"` và `src/render.yaml` chưa cấu hình `SECRET_KEY` (`generateValue: true`) hay tắt `OTP_DEV_MODE`. | Đọc `ALLOWED_ORIGINS` từ biến môi trường (chỉ cho phép domain Netlify + `localhost`), thêm `SECRET_KEY` (`generateValue: true`) vào `src/render.yaml` và ghi cảnh báo khởi động nếu chạy production với khóa mặc định. |
| **P1** | **`README.md` lặp nội dung ở Mục 4 & chưa chốt trạng thái Tuần 14–15:** Khối *Tài khoản mẫu* & *Kịch bản sử dụng* bị lặp 2 lần (`L95–102` lặp lại ở `L130–142`); Mục 5 (`L149–150`) vẫn để trạng thái `🚧` dù đã hoàn thiện bản cuối `20/12`. | Gộp 2 khối trùng lặp ở Mục 4 thành 1 bản gọn và cập nhật trạng thái Tuần 14–15 sang `✅`. |
| **P2** | **`CONTRIBUTIONS.md` chưa đồng bộ sau commit `699ec0f`:** Dòng 3 vẫn ghi *"Danh sách MSSV được lưu tại `submission.json`"* (mâu thuẫn sau khi đã đổi sang `173820_n18_tv1/tv2`) và Mục 3 chưa cập nhật các commit Tuần 15 (`40d078a`, `393c756`, `bef3af4`, `699ec0f`). | Sửa dòng 3 sang mã ẩn danh `173820_n18_tv1`/`tv2` và bổ sung danh sách commit Tuần 15 vào Mục 3. |
| **P2** | **Ghim cứng phiên bản thư viện quá cao & còn tệp `.gitkeep` thừa:** `src/requirements.txt` ghim cứng (`fastapi==0.162.0`, `SQLAlchemy==2.1.6`, `pytest==9.1.1`) dễ khó cài trên máy Python khác; còn 3 tệp `.gitkeep` thừa trong `report/`, `slides/`, `src/`. | Nới lỏng dải phiên bản tương thích hoặc ghi rõ phiên bản Python kiểm thử trong `README.md`, đồng thời xóa 3 tệp `.gitkeep`. |

---

## 4. Kết luận
Bài nộp **PR #64** của **Nhóm 18 (`173820_n18`)** có chất lượng kỹ thuật nền tảng rất tốt (xử lý đồng thời chống overbooking bằng atomic SQLite `UPDATE`, bảo vệ quyền riêng tư SĐT hai chiều `NFR-04`, bộ hồ sơ SDLC & khảo sát 2 vòng bài bản). Chỉ cần xử lý nhanh 2 điểm **P0** (xóa cặp báo cáo/slide trùng lặp ở thư mục gốc để giữ bản mới nhất trong `report/` & `slides/`, và bổ sung log chạy `pytest` cho 24 integration test) cùng các tinh chỉnh **P1** (`CORS`, `README.md`, kiểm tra Render) là bài nộp sẽ đạt độ hoàn thiện rất cao.
