# Bảng phân công & đóng góp thành viên (`CONTRIBUTIONS.md`)

> Lưu ý bảo mật repo công khai: Tài liệu này dùng mã vai trò nội bộ (`Thành viên 1`, `Thành viên 2`) và mô tả công việc/commit thực tế theo quy định không công khai họ tên đầy đủ gắn MSSV, email cá nhân hay điểm số lên repository công khai. Danh sách MSSV được lưu tại `submission.json` phục vụ kiểm tra tự động của CI, và bảng đối chiếu Họ tên + MSSV đầy đủ được nộp riêng trong phiếu PDF trên MS Teams.

## 1. Phân công vai trò & phạm vi phụ trách

| Thành viên | Vai trò chính | Phạm vi module / tài liệu phụ trách |
|---|---|---|
| **Thành viên 1** | Business Analyst (BA), Frontend Developer, Khảo sát & Trình bày | Phân tích nghiệp vụ & khảo sát người dùng; giao diện người dùng `src/frontend/` (`index.html`, `login.html`, `style.css`, `common.js`, `main.js`, `host.js`, `extras.js`, `login.js`, `manifest.json`, `favicon.svg`), tích hợp Leaflet/OpenStreetMap; triển khai Frontend (Netlify); báo cáo môn học & slide bảo vệ. |
| **Thành viên 2** | Business Analyst (BA), Backend Developer, QA & Tài liệu kỹ thuật | Kiến trúc hệ thống & CSDL (`src/database.py`, `models.py`, `schemas.py`, `legacy_migration.py`); xử lý nghiệp vụ & khóa luồng chống overbooking (`rules.py`, `services.py`, `security.py`, `ratelimit.py`, `realtime.py`, `routers/*.py`, `seed.py`); triển khai Backend (Render); kiểm thử (`src/tests/`) và đóng gói tài liệu kỹ thuật (`SRS`, `RTM`, `C4/ADR`, `ERD`, `OpenAPI`, `Test Report`). |

## 2. Nhật ký đóng góp theo tiến độ (Tuần 1–15)

| Giai đoạn | Công việc thực hiện | Phụ trách chính | Sản phẩm / Minh chứng trong repo |
|---|---|---|---|
| Tuần 1–2 | Chốt đề tài CS-16, khảo sát thực trạng/nhu cầu ghép sân, phân tích đối thủ (Alobo, nhóm mạng xã hội), lập kế hoạch SDLC. | Thành viên 1, Thành viên 2 | `report/SRS.md`, `report/PROJECT_CHARTER_BACKLOG.md` |
| Tuần 3–8 | Đặc tả yêu cầu (FR-01..FR-11, NFR-01..NFR-04), User Story, Use Case (UC-01, UC-02), DFD mức 0/1, báo cáo giữa kỳ. | Thành viên 1, Thành viên 2 | `report/SRS.md`, `report/bao_cao_cuoi_ky.docx` |
| Tuần 9–11 | Xây dựng Backend FastAPI (8 bảng, 8 routers, chống overbooking), Frontend Vanilla JS + Leaflet, migrate từ CSDL cũ 3 bảng, deploy Netlify & Render. | Thành viên 1 (FE), Thành viên 2 (BE) | `src/`, `README.md`, `submission.json` |
| Tuần 12–13 | Bổ sung unit test (`test_rules.py`, `test_ratelimit.py`, `test_legacy_migration.py`), integration test (`test_api.py`: OTP, phân quyền, 12 luồng tranh 3 slot cuối), rà soát bảo mật & WebSocket. | Thành viên 2, Thành viên 1 | `src/tests/`, `report/TEST_REPORT.md` |
| Tuần 14–15 | Tổng hợp khảo sát người dùng ẩn danh, thực hiện review chéo, hoàn thiện bộ hồ sơ BKT-3, báo cáo/slide cuối kỳ & phiếu trả lời PDF. | Thành viên 1, Thành viên 2 | `report/`, `slides/`, `AI_USAGE.md`, `CONTRIBUTIONS.md` |

## 3. Lịch sử Commit / PR minh chứng trên Git

Nhóm sử dụng chung một nhánh nộp bài `submit/ghep_san_cau_long-173820_n18` trên fork và gộp code của cả hai thành viên qua tài khoản đại diện nộp bài:

- `ed06e8f` (`2026-11-25`): *Prepare submission for group 173820_n18* — Đưa toàn bộ mã nguồn nâng cấp (`src/`), `README.md`, `report/bao_cao_cuoi_ky.docx` và `slides/slide_thuyet_trinh.pptx` lên nhánh PR (47 tệp, 6.788 dòng thêm mới).
- `ad2e162` (`2026-11-26`): *Update case_study_id to CS-16* — Cập nhật mã case study chuẩn `CS-16` trong `submission.json`.
- `37be5a2`: Đồng bộ nhánh `submit/ghep_san_cau_long-173820_n18` với `upstream/main`.
- *(Các commit hoàn thiện Tuần 15 bổ sung `README.md`, `AI_USAGE.md`, `CONTRIBUTIONS.md`, bộ hồ sơ `report/` và sửa báo cáo/slide theo góp ý giảng viên sẽ được ghi nhận thêm trước hạn 20/12/2026).*

## 4. Phần đóng góp & bài học cá nhân (cho Câu 10 BKT-3)

- **Thành viên 1:**
  - *Đóng góp chính:* Khảo sát nhu cầu người chơi cầu lông vãng lai, thiết kế trải nghiệm giao diện Mobile-First, tích hợp bản đồ Leaflet và luồng thao tác dưới 3 chạm, tổng hợp khảo sát và trình bày báo cáo/slide.
  - *Bài học cá nhân:* Việc thiết kế giao diện cần đi liền với an toàn bảo mật (thoát chuỗi HTML bằng `esc()` để tránh XSS) và minh bạch giới hạn thực tế giữa tính năng đã hoàn thiện với phần còn giả lập.
- **Thành viên 2:**
  - *Đóng góp chính:* Thiết kế CSDL 8 bảng, giải quyết bài toán đồng thời chống overbooking bằng cập nhật nguyên tử, tách lớp luật nghiệp vụ thuần Python (`rules.py`) để kiểm thử độc lập, triển khai Render và viết bộ kiểm thử tự động.
  - *Bài học cá nhân:* Tách biệt quy tắc nghiệp vụ khỏi framework giúp kiểm thử nhanh và chính xác hơn; ngoài ra cần đồng bộ chặt chẽ tài liệu thiết kế (ERD, API, Test Report) mỗi khi mã nguồn thay đổi để tránh sai lệch thông tin.
