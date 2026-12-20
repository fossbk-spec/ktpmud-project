# Review chéo — Nhóm 56 (173820_n56) đánh giá Nhóm 43 (173820_n43)

- **Người thực hiện review:** 173820_n56_tv1, 173820_n56_tv2, 173820_n56_tv3
- **Đối tượng được review:** Nhóm 43 (`173820_n43`) — Case Study `nha_cho_thue` (Nhà 57 Giảng Võ)
- **Link repo/nhánh được review:** https://github.com/HNM160206/ktpmud-project/tree/submit/nha_cho_thue-173820_n43
- **Ngày review:** 20/12/2026

## 1. Tóm tắt đánh giá tổng quan
- **Điểm mạnh:**
  - Phân định rõ hai vai trò Chủ nhà và Người thuê cùng phạm vi chức năng (FR01–FR32), có luồng xử lý hợp đồng `.doc`, điện nước, hóa đơn, công nợ và báo cáo sự cố khá sát thực tế.
  - Kiến trúc tách bạch `frontend/` (React 19 + Vite) và `backend/` (Node.js + Express + PostgreSQL), có hỗ trợ chạy nhanh bằng PGlite khi chưa cài PostgreSQL Server và có sẵn lệnh kiểm thử tự động (`npm --prefix backend test`).
  - Tuân thủ ẩn danh thành viên (`173820_n43_tv1`, `173820_n43_tv2`), ghi nhận Zero PII/PHI và có dẫn chiếu `AI_USAGE.md`.
- **Điểm cần cải thiện:**
  - Link Demo và Ảnh chụp hiện trỏ tới thư mục Google Drive thay vì link chạy trực tiếp/file ảnh nhúng sẵn trong repo; cần xác minh quyền truy cập công khai hoặc cho giảng viên.
  - Bảng Tuần 11–15 ở mục 5 vẫn còn `⬜` ở Tuần 13 (xuất báo cáo Excel/CSV, nhắc hạn tự động) trong khi mục 2 liệt kê các nội dung đó là chưa làm — cần thống nhất trạng thái phạm vi.
  - Lệnh `git clone` còn giữ placeholder `<fork-url>` và `<project-dir>`; chưa thấy liệt kê rõ cấu trúc thư mục tài liệu/báo cáo (`report/`, `docs/`) trong mục 3.

## 2. Kiểm tra checklist Bài kiểm tra 3
| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| `submission.json` đúng mẫu & ẩn danh MSSV/email | Cần xác minh trên repo | `README.md` đã ẩn danh `173820_n43_tv1/tv2` |
| `README.md` đầy đủ thông tin & kiến trúc | Đạt (cần rà nhỏ) | Có 6 mục, sơ đồ Mermaid, hướng dẫn chạy & tài khoản mẫu |
| Video demo 3–5 phút & link chạy thử xem được | Cần kiểm tra quyền | Đang dùng link thư mục Google Drive |
| Tài liệu thiết kế / SRS / kiến trúc | Cần xác minh trên repo | Mục 3 chưa nêu rõ đường dẫn `report/` hay `docs/` |
| Báo cáo kiểm thử (Test Report) | Cần xác minh trên repo | Có mô tả test API ở mục 4 & 5, cần đối chiếu file báo cáo |
| Báo cáo bảo mật / Đánh giá AI & `AI_USAGE.md` | Cần xác minh trên repo | Có nhắc `AI_USAGE.md` và NFR09–NFR10 trong `README.md` |

## 3. Lỗi / rủi ro phát hiện & đề xuất khắc phục
1. **Phụ thuộc link Drive cho Demo & Ảnh chụp:** Nếu thư mục Drive chưa mở quyền xem cho người chấm, reviewer sẽ không xem được trực quan. *Đề xuất:* kiểm tra quyền chia sẻ ở chế độ ẩn danh và bổ sung vài ảnh chụp cốt lõi vào `docs/` nếu có.
2. **Chưa đồng bộ tuyệt đối giữa `README.md` và trạng thái tuần 11–15:** Tuần 13 còn `⬜` cho phần xuất báo cáo/nhắc hạn. *Đề xuất:* ghi rõ lý do hoãn sang bản sau hoặc cập nhật lại phạm vi MVP cho khớp.
3. **Hướng dẫn clone chưa cụ thể theo nhánh nộp bài:** *Đề xuất:* thay `<fork-url>` / `<project-dir>` bằng đường dẫn nhánh `submit/nha_cho_thue-173820_n43` để người chấm chạy lại dễ hơn.

## 4. Kết luận
- **Khuyến nghị:** Đạt khung nội dung; cần xác minh quyền xem link Drive và đối chiếu các file trong `report/` / `AI_USAGE.md` trước khi chốt điểm.
