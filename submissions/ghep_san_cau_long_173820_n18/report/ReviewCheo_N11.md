# Báo cáo Review Chéo (Peer Review) — Nhóm 11 (`173820_n11`)

- **Nhóm thực hiện review:** Nhóm 18 (`173820_n18` — Đề tài `CS-16`: Nền tảng kết nối và ghép nhóm người chơi cầu lông ở Hà Nội)
- **Nhóm được review:** Nhóm 11 (`173820_n11` — Đề tài `CS-17`: *Đặt lịch khám tại Nha khoa Ngọc Diệu*)
- **Đối tượng kiểm tra:**
  - Pull Request trên `fossbk-spec/ktpmud-project`: [PR #65 (`submit/dat_lich_nha_khoa-173820_n11`)](https://github.com/fossbk-spec/ktpmud-project/pull/65)
  - Website triển khai tham khảo: [https://ngocdieu.vercel.app/](https://ngocdieu.vercel.app/) (kiểm tra ngày `20/12/2026`, trả về `HTTP 200 OK`)

---

## 1. Tổng quan & Điểm mạnh nổi bật

1. **Hồ sơ SDLC & minh chứng BKT-3 rất đầy đủ, có tính truy vết cao:**
   - Trong PR #65, nhóm 11 đã chuẩn bị đồng bộ gần như toàn bộ hồ sơ theo yêu cầu: `AI_USAGE.md`, `PHAN_CONG.md`, `README.md`, `report/SDLC.md`, `SRS_RTM.md`, `Architecture_ADR.md`, `Database_Design.md`, `openapi.json`, `Security_AI_Report.md`, `Evaluation_Report.md`, `User_Feedback.md`, `Survey_Data.csv`, cùng báo cáo Word/PDF (`Bao_Cao_Cuoi_Ky.pdf`) và slide (`Slide_Cuoi_Ky.pdf`).
   - Đáng chú ý là thư mục `report/evidence/` và `report/screenshots/` lưu lại rất bài bản log chạy thực tế (`build.txt`, `lint.txt`, `deno.txt`, `coverage.txt`, `postgres.txt`, `pwa.txt`, `contracts.txt`, `verify_db.cjs`) và 16 ảnh kiểm thử giao diện ở 2 độ rộng `1366px` và `390px`.
2. **Tuân thủ tốt nguyên tắc bảo mật & ẩn danh trên repo công khai:**
   - `submission.json` đã sử dụng mã thành viên (`TV1`, `TV2`, `TV3`), không lộ MSSV, họ tên thật hay email cá nhân; thay ảnh chân dung bác sĩ bằng ảnh không gian để tránh PII; có `src/env.example` và không commit `.env` chứa khóa bí mật.
3. **Kiểm thử logic đặt lịch & xử lý đồng thời chặt chẽ (`KT01`–`KT35`):**
   - Đã kiểm chứng các ca biên quan trọng: giới hạn tối đa 4 lượt/mốc (`SLOT_FULL`), chặn đặt trùng tài khoản cùng mốc, kiểm thử tranh chỗ cuối trong PostgreSQL, kiểm tra ngưỡng đánh dấu vắng từ phút 25 (`no_show`), thông báo nhắc lịch 15 phút trước giờ hẹn và Edge Functions (`delete-account`, `send-notification`).
4. **Tính trung thực khoa học tốt:**
   - Nhóm thẳng thắn tách riêng phần kết quả đo được với phần chưa kiểm chứng (ví dụ: nêu rõ không dùng coverage `76,2%` của tuần trước, chỉ báo coverage `94,6%` dòng / `77,5%` nhánh trên 2 Edge Function, và tự liệt kê các mục *"Chưa làm hoặc chưa đủ chứng cứ"* trong `README.md`).

---

## 2. Các điểm cần bổ sung / khắc phục trước hạn cuối `23:59 20/12/2026`

1. **Bổ sung Video demo 3–5 phút hoàn chỉnh (Ưu tiên cao):**
   - *Hiện trạng:* Trong `README.md` của PR #65 hiện đang ghi **"Video đang được chuẩn bị"** và dẫn tới thư mục Drive. Nhóm 11 cũng nằm trong danh sách các nhóm còn thiếu video demo theo thông báo nhắc của giảng viên ngày `20/12/2026`.
   - *Đề xuất:* Hoàn thiện quay video demo 3–5 phút (bao quát 3 kịch bản `D1–D3`: gửi yêu cầu đặt lịch, kiểm tra sức chứa 4 chỗ, đổi/hủy lịch), tải lên Drive với quyền xem công khai và cập nhật link trực tiếp + xóa dòng *"đang được chuẩn bị"* trong `README.md`.
2. **Hoàn thiện bài Review chéo theo đúng phân công (Ưu tiên cao):**
   - Theo phân công của lớp (`N04→N18→N11→N24→N04`), Nhóm 11 phụ trách review chéo **Nhóm 24** và cần nộp tệp `report/ReviewCheo_N24.md` vào PR #65. Hiện trong danh sách file của PR #65 chưa thấy tệp `ReviewCheo_N24.md`.
3. **Đồng bộ mã thành viên trong `submission.json` theo quy ước mới (Ưu tiên trung bình):**
   - Trong `submission.json` hiện ghi `["TV1", "TV2", "TV3"]`. Theo hướng dẫn mới nhất trong email của thầy, nhóm có thể cân nhắc chuẩn hóa theo đúng định dạng `["173820_n11_tv1", "173820_n11_tv2", "173820_n11_tv3"]` cho đồng nhất toàn lớp.
4. **Cải thiện kỹ thuật giao diện & cảnh báo đóng gói (Ưu tiên thấp / sau Tuần 15):**
   - Theo log trong `report/Test_Report_v1.md`, `lint` còn 6 cảnh báo và có bundle JS vượt ngưỡng `500 kB`; có thể tách code-splitting (lazy load cho `AdminPanel.jsx`) để tối ưu tốc độ tải trên mạng di động và bổ sung kiểm chứng HTTP trực tiếp trên môi trường triển khai (thay cho `fetch` giả ở `KT35`).
   - Có thể bổ sung CI chạy `npm run lint` + `npm run build` tự động trên nhánh fork của nhóm để minh chứng pipeline kiểm thử ứng dụng.

---

## 3. Kết luận đánh giá chéo

Nhóm 11 có một hồ sơ kỹ thuật, kiểm thử và báo cáo minh chứng thuộc nhóm rất chỉn chu và trung thực của lớp. Nhóm chỉ cần hoàn tất **link video demo 3–5 phút trong `README.md`**, bổ sung tệp **`report/ReviewCheo_N24.md`** đúng phân công và kiểm tra lại định dạng `members` trong `submission.json` là bộ hồ sơ PR #65 sẽ hoàn chỉnh toàn diện trước hạn nộp cuối kỳ.
