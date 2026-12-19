# Báo Cáo Minh Bạch Sử Dụng AI (`AI_USAGE.md`) — Nhóm `173820_n49`

- **Nhóm:** `173820_n49` (`173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`)
- **Case study:** CS-9 — Hệ thống Quản lý Thiết bị Y tế (`quan_ly_thiet_bi_y_te`)
- **Ngày cập nhật:** 2026-12-20

## 1. Nguyên tắc sử dụng AI của nhóm

Nhóm sử dụng công cụ AI như trợ lý kỹ thuật để tăng năng suất rà soát tài liệu, thiết kế cấu trúc và kiểm tra tính nhất quán — **không sao chép mù quáng** và luôn chịu trách nhiệm xác minh lại mọi đầu ra:

1. **Zero PII/PHI:** Tuyệt đối không đưa dữ liệu bệnh nhân thật, mật khẩu, khóa API hay thông tin nhạy cảm vào prompt hoặc repo công khai.
2. **Kiểm chứng thủ công:** Mọi thiết kế CSDL, yêu cầu nghiệp vụ, kịch bản kiểm thử và quy trình bảo mật đều được các thành viên rà soát, đối chiếu với yêu cầu môn học và script CI (`scripts/validate_submission.py`).
3. **Minh bạch nguồn gốc:** Ghi nhận đầy đủ các công cụ AI và phạm vi sử dụng trong suốt quá trình thực hiện đồ án.

## 2. Nhật ký công cụ AI và phạm vi hỗ trợ

| Công cụ AI | Phạm vi hỗ trợ | Vai trò kiểm chứng của thành viên |
|---|---|---|
| Trợ lý LLM (ChatGPT / Gemini / Claude) | Gợi ý cấu trúc tài liệu SRS theo chuẩn IEEE 830, rà soát chuẩn hóa 3NF cho 6 bảng ERD, đề xuất kịch bản BDD Gherkin và khung Unit Test (JUnit 5 + Mockito) / E2E (Cypress). | `173820_n49_tv1`, `173820_n49_tv2` rà soát lại các yêu cầu chức năng (FR/NFR), lược bỏ phần không thuộc phạm vi hệ thống quản lý thiết bị y tế, đối chiếu RTM. |
| Trợ lý lập trình AI (IDE Agent / Copilot) | Hỗ trợ chuẩn hóa cấu trúc thư mục nộp bài theo `CONTRIBUTING.md`, rà soát quy tắc ẩn danh PII (xóa MSSV, họ tên, email cá nhân trong tài liệu/metadata), tối ưu dung lượng slide < 10MB và chạy kiểm thử tự động bằng `validate_submission.py`. | `173820_n49_tv3` kiểm tra diff Git, xác nhận 0 rò rỉ thông tin cá nhân và xác minh CI pass trước khi mở PR. |

## 3. Hạn chế phát hiện khi dùng AI & cách khắc phục

- **Lệch miền nghiệp vụ (Domain drift):** Một số đoạn văn bản/kịch bản do AI sinh ban đầu bị lẫn ngữ cảnh đặt lịch khám bệnh thay vì quản lý thiết bị y tế, hoặc câu văn mang giọng hội thoại trợ lý. Nhóm đã rà soát và tinh chỉnh lại để các tài liệu Markdown (`SRS_v1.0.md`, `TEST_REPORT.md`, `README.md`) bám sát 100% nghiệp vụ MEMS (CS-9).
- **Kịch bản kiểm thử thiếu trường hợp biên:** AI thường ưu tiên luồng thành công (happy path). Nhóm đã chủ động bổ sung kịch bản ngoại lệ (trùng Serial Number, upload file `.exe` / quá dung lượng, xung đột cập nhật đồng thời bằng Optimistic Locking, kiểm soát phân quyền HTTP 403).

## 4. Cam kết liêm chính học thuật

Nhóm `173820_n49` xác nhận đã hiểu rõ kiến trúc, thiết kế CSDL, luồng nghiệp vụ và kế hoạch kiểm thử trình bày trong bài nộp, sẵn sàng giải trình và bảo vệ trước giảng viên.
