# Báo Cáo Bảo Mật & Đánh Giá AI — Nhóm `173820_n49`

- **Dự án:** Hệ thống Quản lý Thiết bị Y tế (MEMS — CS-9 `quan_ly_thiet_bi_y_te`)
- **Nhóm:** `173820_n49` (`173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`)
- **Ngày đánh giá:** 2026-12-20

---

## Phần A — Kiểm Tra & Đánh Giá Bảo Mật (Security & Privacy Checklist)

### 1. Tuân thủ Zero PII/PHI & An toàn Repo Công khai

| Hạng mục kiểm tra | Trạng thái | Biện pháp thực hiện |
|---|:-:|---|
| Không chứa dữ liệu bệnh nhân thật (Zero PHI) | ✅ Đạt | Toàn bộ hồ sơ thiết bị, tài khoản và kịch bản test dùng dữ liệu synthetic. |
| Không chứa MSSV, họ tên thật, email cá nhân, điểm số trên GitHub | ✅ Đạt | Đã thay toàn bộ MSSV bằng mã `173820_n49_tv1..3` trong `submission.json`, `README.md`, `report/BaoCao_QuanLyThietBiYTe_N49.docx`, `slides/Slide_QuanLyThietBiYTe_N49.pptx` (kể cả XML metadata & lịch sử chỉnh sửa file). Gỡ bỏ toàn bộ link OneDrive cá nhân có chứa email/MSSV và họ tên trong URL. Bảng đối chiếu họ tên/MSSV nộp riêng qua file PDF trên MS Teams Assignment. |
| Không commit khóa API, token, mật khẩu thật, file `.env` | ✅ Đạt | Sử dụng biến môi trường cục bộ; kiểm tra qua `scripts/validate_submission.py` không phát hiện pattern secret (`AKIA...`, `sk-...`, `AIza...`, `ghp_...`, private key). |
| Giới hạn kích thước file repo (< 10MB) | ✅ Đạt | Báo cáo `.docx` (4.83 MB) và slide `.pptx` (8.63 MB) đều dưới ngưỡng 10MB. |

### 2. Kiểm soát Bảo mật Ứng dụng (OWASP Top 10)

| Nguy cơ OWASP | Phân tích trong MEMS | Biện pháp phòng chống |
|---|---|---|
| **A01 — Broken Access Control** | Cán bộ y tế hoặc kỹ thuật viên gọi trực tiếp API xóa thiết bị / duyệt chi phí. | Áp dụng Spring Security + RBAC trên từng endpoint (`ADMIN`, `KY_THUAT`, `BAC_SI`); kiểm thử phủ định trả về `403 Forbidden` (`TC-SEC-01.1`). |
| **A02 — Cryptographic Failures** | Lộ mật khẩu người dùng hoặc token phiên trên đường truyền. | Bắt buộc HTTPS/TLS 1.2+; mật khẩu băm bằng `BCrypt`/`Argon2`; JWT ký bí mật đọc từ biến môi trường và có thời hạn ngắn (`exp`). |
| **A03 — Injection (SQLi / XSS)** | Tiêm mã SQL qua ô tìm kiếm Serial/Tên thiết bị hoặc XSS trong mô tả sự cố. | Dùng Spring Data JPA / Hibernate Parameterized Queries; ReactJS mặc định escape nội dung HTML; kiểm tra định dạng đầu vào (`Bean Validation`). |
| **A04 — Insecure Design / Concurrency** | Hai người dùng đồng thời đổi trạng thái 1 thiết bị hoặc chuyển ngược trạng thái `LIQUIDATED` → `ACTIVE`. | Ràng buộc máy trạng thái ở tầng Service, dùng `@Transactional` (ACID PostgreSQL) và Optimistic Locking (`@Version`). |
| **A05 — Unrestricted File Upload** | Tải lên file thực thi (`.exe`, `.sh`, `.html`) hoặc file quá nặng gây tràn đĩa. | Kiểm tra MIME type + đuôi file (chỉ nhận `.pdf`, `.png`, `.jpg`), giới hạn dung lượng ≤ 10MB và lưu cô lập trên MinIO/S3 thay vì DB/filesystem web root. |
| **A09 — Security Logging & Monitoring** | Không truy vết được ai đổi trạng thái thiết bị khi xảy ra sự cố. | Lưu nhật ký thay đổi & bảo trì gắn với `technician_id`, `log_date` trong `maintenance_logs`; không ghi mật khẩu hay JWT vào log. |

---

## Phần B — Đánh Giá Việc Sử Dụng AI & Rủi Ro Chất Lượng

### 1. Vai trò của AI trong hệ thống và quy trình phát triển
- **Trong sản phẩm MEMS (CS-9):** Phiên bản MVP hiện tại là hệ thống quản lý nghiệp vụ chuẩn (deterministic CRUD + workflow + rule kiểm tra trạng thái/bảo hành), **không triển khai mô hình suy luận AI lâm sàng** trên dữ liệu bệnh nhân, do đó không phát sinh rủi ro ảo giác chẩn đoán (clinical hallucination).
- **Trong quy trình phát triển phần mềm (SDLC):** Nhóm sử dụng trợ lý AI để hỗ trợ soạn cấu trúc SRS, rà soát chuẩn hóa CSDL 3NF, viết khung Unit/E2E test và rà soát ẩn danh tài liệu (chi tiết xem [AI_USAGE.md](../AI_USAGE.md)).

### 2. Các rủi ro phát hiện từ đầu ra AI và cách kiểm soát

| Rủi ro | Biểu hiện đã gặp trong quá trình làm bài | Cách nhóm kiểm soát & khắc phục |
|---|---|---|
| **Lệch miền nghiệp vụ (Hallucination / Context Drift)** | Khi sinh thử kịch bản mở rộng, AI từng chèn nhầm nghiệp vụ "đặt lịch khám bác sĩ" vào tài liệu quản lý thiết bị y tế. | Rà soát đối chiếu từng yêu cầu với phạm vi CS-9; chuẩn hóa lại toàn bộ tài liệu Markdown (`SRS_v1.0.md`, `TEST_REPORT.md`, `README.md`) chỉ giữ đúng nghiệp vụ MEMS. |
| **Văn phong hội thoại lẫn vào tài liệu kỹ thuật** | Một số đoạn giải thích 3NF còn giữ câu dẫn dạng hội thoại ("Mô hình mình thiết kế cho bạn..."). | Ghi nhận và biên tập lại theo văn phong đặc tả kỹ thuật chuẩn học thuật trong các tài liệu Markdown bản cuối. |
| **Lộ dữ liệu cá nhân trong liên kết chia sẻ & metadata** | Các bản nháp ban đầu dùng link OneDrive/SharePoint cá nhân có chứa email HUST, MSSV và họ tên thành viên trong URL và `docProps/core.xml`. | Tự động quét regex toàn bộ văn bản, URL và XML bên trong `.docx`/`.pptx` để xóa triệt để trước khi đưa lên repo công khai. |

## 3. Kết luận đánh giá
- Toàn bộ bài nộp đã đạt tiêu chuẩn **Zero PII/PHI**, không chứa bí mật cấu hình và có biện pháp kiểm soát bảo mật rõ ràng ở cả thiết kế tham chiếu lẫn mã nguồn thực thi trong `src/` (`server.js`, `routes_extended.js`, `database.sql`).
- Các lỗi rà soát trước nộp (`TC-EQ-02.3` giới hạn kích thước payload/upload, soát bỏ nội dung lệch đề tài đặt lịch khám trong `.docx`, đồng nhất Enum/API/RTM và bổ sung mã nguồn kiểm chứng được vào `src/`) đã được khắc phục triệt để.
- Hạng mục còn chờ phân công của giảng viên: bài Review chéo nhóm (`report/review_cheo/`).
