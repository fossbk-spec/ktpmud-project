# Báo Cáo Review Chéo (Peer Review) — Tuần 15

- **Nhóm thực hiện review:** `173820_n19` (`173820_n19_tv1`, `173820_n19_tv2`)
- **Nhóm được review:** `173820_n03` (`submissions/ke_hoach_hoc_tap_173820_n03/`)
- **Đề tài nhóm bạn:** CS-8 — Hệ thống hỗ trợ theo dõi tiến độ và lập kế hoạch học tập cho sinh viên

---

## 1. Đánh giá tổng quan cấu trúc bài nộp của nhóm `173820_n03`

1. **Tuân thủ quy ước thư mục & quyền riêng tư:**
   - Đặt đúng tên thư mục `submissions/ke_hoach_hoc_tap_173820_n03/`, phân tách rõ `report/`, `slides/`, `src/`.
   - Trang bìa báo cáo tuần 6 còn ghi họ tên và MSSV, nên gỡ khỏi repo công khai. Không phát hiện tệp `.env` hay khóa bí mật trong thư mục.
2. **Điểm mạnh nổi bật:**
   - Tài liệu phân tích yêu cầu giai đoạn đầu được chuẩn bị bài bản: có `24` yêu cầu chức năng, NFR định lượng, `12` User Story viết theo chuẩn BDD, `5` Use Case, DFD mức 0–1 và ma trận RTM.
   - Có báo cáo và slide tiến độ từ Tuần 6 (`report/BaoCao_Tuan6.docx`, `slides/Slide_Tuan6.pptx`).

---

## 2. Các điểm cần hoàn thiện & góp ý cải tiến

1. **Cập nhật mẫu `README.md` 6 mục bắt buộc:**
   - `README.md` hiện tại của nhóm `173820_n03` vẫn ở phiên bản ngắn từ Tuần 6; nhóm cần viết lại đủ 6 mục theo quy định mới từ 23/11 (*Giới thiệu sản phẩm*, *Phạm vi MVP*, *Kiến trúc & công nghệ*, *Cài đặt & cách sử dụng*, *Hướng phát triển Tuần 11–15*, *Nhóm & tuân thủ*) để vượt qua kiểm tra CI cho các PR tiếp theo.
2. **Bổ sung mã nguồn (`src/`), thiết kế CSDL & hướng dẫn chạy lại:**
   - Thư mục `src/` và hướng dẫn cài đặt/chạy thử vẫn chưa được cập nhật; sơ đồ C4 mức C2 được ghi chú cần làm lại và thiết kế CSDL chưa có.
3. **Bổ sung báo cáo kiểm thử (`TEST_REPORT.md`) & bảo mật (`SECURITY` / `AI_USAGE.md`):**
   - Nhóm cần đẩy nhanh giai đoạn lập trình MVP và bổ sung kịch bản kiểm thử tự động cho các quy tắc nghiệp vụ quan trọng (điều kiện tiên quyết, song hành, tính GPA/CPA).
