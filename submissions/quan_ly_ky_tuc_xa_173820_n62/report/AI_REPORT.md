# Báo cáo Rà soát Bảo mật, Hiệu năng & Đánh giá AI (Mốc 07/12/2026)

- **Case study slug:** `quan_ly_ky_tuc_xa`
- **Mã nhóm:** `173820_n62` (Thành viên: `202414174`, `202414138`)
- **Ngày lập báo cáo:** `2026-12-07` (Tuần 14: Bảo mật, hiệu năng & đánh giá AI)
- **Tuân thủ dữ liệu:** 100% dữ liệu giả lập (Zero PII/PHI), không chứa thông tin cá nhân thực tế hoặc khóa bí mật.

---

## 1. Rà soát & Kiểm chứng Bảo mật (DevSecOps — Chương 5 & 11)

Nhóm đã rà soát toàn bộ mã nguồn (`src/server.js`, `src/audit.js`, `src/public/index.html`, `src/ktx_b5_db.json`) theo các tiêu chí bảo mật của đồ án:

| Hạng mục bảo mật | Nguy cơ tiềm ẩn | Biện pháp xử lý trong hệ thống | Kết quả kiểm chứng |
| :--- | :--- | :--- | :---: |
| **Xác thực & Quản lý phiên (JWT)** | Truy cập API không có token hoặc dùng token giả mạo/hết hạn | Middleware `verifyToken` kiểm tra chữ ký JWT (`expiresIn: '12h'`) trên toàn bộ route `/api/*` (trừ `/api/health`, `/api/auth/login`, `/api/auth/forgot-password`). Trả về `HTTP 401` khi thiếu token và `HTTP 403` khi token không hợp lệ. | Đạt (`E2E-01`) |
| **Phân quyền theo vai trò (RBAC)** | Sinh viên leo thang đặc quyền để xem danh sách toàn bộ SV, tự duyệt hóa đơn đã thanh toán, reset DB hoặc xem Audit Trail | Hàm `getScopedDB()` lọc dữ liệu trả về theo đúng `username` và `room` của sinh viên (`managerAccount: null`). Ở `PUT /api/sync`, backend chặn và trả `HTTP 403` nếu sinh viên tự đổi trạng thái hóa đơn sang `Đã thanh toán`; chặn `POST /api/reset` và `GET /api/audit-logs*` với vai trò `student`. | Đạt (`UT-03`, `E2E-02`) |
| **Chống chèn mã độc (XSS) & Validate đầu vào** | Người dùng nhập ký tự HTML độc hại hoặc dữ liệu Excel sai định dạng làm hỏng cơ sở dữ liệu | Kiểm tra chặt kiểu dữ liệu mảng và trường bắt buộc (`mssv`, `username`) trước khi ghi file JSON; nếu phát hiện dòng thiếu dữ liệu thì từ chối (`HTTP 400`) và rollback nguyên trạng thái cũ kèm ghi log `SYNC_ROLLBACK`. | Đạt (`E2E-04`) |
| **Quản lý Secret & Zero PII/PHI** | Lộ mật khẩu quản trị, khóa ký JWT hoặc họ tên/email/số tài khoản ngân hàng thật trên repo công khai | Xóa mật khẩu cứng khỏi mã nguồn frontend; đọc cấu hình qua biến môi trường (`.env.example`, chặn `.env` và `audit_logs.jsonl` trong `.gitignore`); ẩn danh toàn bộ 100 sinh viên và tài khoản ngân hàng trong `ktx_b5_db.json` và `public/index.html`. | Đạt (`validate_submission.py`) |
| **Giám sát truy vết (Audit Trail)** | Không truy vết được hành vi đăng nhập sai hoặc truy cập trái phép | Module `AuditLogger` (`src/audit.js`) ghi nhận có cấu trúc (JSONL + bộ nhớ) mọi sự kiện `LOGIN`, `LOGIN_FAILED`, `RBAC_DENIED`, `SYNC_MANAGER`, `SYNC_STUDENT`, `SYNC_ROLLBACK`, `RESET_DATA` và hỗ trợ xuất CSV cho Quản lý. | Đạt (`UT-05`, `E2E-03`) |

---

## 2. Đo kiểm Hiệu năng Thực tế (Chuẩn ISO 25010)

Hệ thống được đo kiểm trực tiếp bằng bộ kiểm thử hiệu năng (`node:perf_hooks`) và công cụ mạng cục bộ trên môi trường Node.js:

| Chỉ số hiệu năng (ISO 25010) | Ngưỡng mục tiêu | Kết quả đo thực tế | Đánh giá |
| :--- | :---: | :---: | :---: |
| Thời gian phản hồi API kiểm tra trạng thái (`GET /api/health`) | ≤ 100 ms | ~3 – 8 ms | Đạt |
| Thời gian xác thực đăng nhập & cấp JWT (`POST /api/auth/login`) | ≤ 150 ms | ~10 – 18 ms | Đạt |
| Thời gian chuyển đổi giữa các tab giao diện SPA | ≤ 100 ms | < 20 ms | Đạt |
| Thời gian xử lý, phân phòng & đồng bộ hàng loạt 100+ sinh viên (`sortAndSyncDB`) | ≤ 3,000 ms (3,0 s) | < 50 ms (0,05 s) | Đạt |
| Thời gian chạy toàn bộ bộ kiểm thử tự động (`npm test`) | ≤ 5,000 ms | ~48 – 90 ms | Đạt |

---

## 3. Đánh giá Sử dụng AI (Chương 9 & 10)

### 3.1 Phạm vi sử dụng AI
Đồ án *Hệ thống Quản lý KTX B5 HUST* là hệ thống quản lý nghiệp vụ không nhúng trực tiếp mô hình học máy (ML/LLM) vào sản phẩm vận hành. Nhóm sử dụng công cụ AI hỗ trợ trong quá trình phát triển phần mềm ở 3 khâu:
1. Chuẩn hóa cấu trúc tài liệu đặc tả SRS, sơ đồ C4 và các báo cáo kiểm thử/bảo mật.
2. Sinh bộ dữ liệu mẫu giả lập (synthetic) gồm 18 phòng (`B5-101` → `B5-306`) và 100 sinh viên tuân thủ Zero PII/PHI.
3. Gợi ý khung kiểm thử tự động (`node:test`) cho các kịch bản Unit và E2E HTTP.

### 3.2 Giới hạn, rủi ro của AI & Cách nhóm kiểm soát
- **Rủi ro sinh mã thiếu ràng buộc bảo mật:** Mã nguồn gợi ý ban đầu thường bỏ qua bước kiểm tra quyền ở phía backend (chỉ ẩn nút trên giao diện). Nhóm đã tự bổ sung lớp kiểm soát RBAC tại `server.js` (`getScopedDB` và chặn `HTTP 403` khi sinh viên tự duyệt hóa đơn) và viết test `E2E-02` để kiểm chứng tự động.
- **Rủi ro lệch tên trường dữ liệu (Schema mismatch):** Dữ liệu mẫu do AI sinh có thể đặt tên thuộc tính khác với mã giao diện hiện có (`room` vs `room_code`). Nhóm đã đối chiếu trực tiếp với `public/index.html` và kiểm thử luồng đồng bộ toàn trình `E2E-03` để đảm bảo tương thích 100%.
- **Trách nhiệm kiểm chứng:** Toàn bộ mã nguồn, dữ liệu mẫu và kết quả đo kiểm trong báo cáo đều được các thành viên nhóm trực tiếp chạy thử, rà soát và chịu trách nhiệm.
