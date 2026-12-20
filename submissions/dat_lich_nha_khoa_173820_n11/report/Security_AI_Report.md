# Ghi chú khi đối chiếu bản cuối

Phần lưu bên dưới mô tả phạm vi của tuần 13. Xem [khai báo AI cập nhật](../AI_USAGE.md), [quyền dữ liệu và giao dịch](Database_Design.md), [kiểm tra hai hàm máy chủ](evidence/deno.txt) và [kiểm thử bản chốt](Test_Report_v1.md). Kết quả trên môi trường giả chưa xác nhận quyền của toàn bộ hệ thống đang triển khai.

---

> Tài liệu tuần 13 đã thay mã sinh viên bằng mã vai trò cho bản công khai. Đối chiếu với [khai báo cuối kỳ](../AI_USAGE.md) trước khi sử dụng số liệu.

# BÁO CÁO BẢO MẬT, QUYỀN RIÊNG TƯ & ĐÁNH GIÁ SỬ DỤNG AI
## Hệ thống đặt lịch khám trực tuyến Phòng khám Nha khoa Ngọc Diệu

> **Case study:** CS-17: Đặt lịch nha khoa (`dat_lich_nha_khoa`)
> **Nhóm thực hiện:** Nhóm 11 — Lớp 173820 (`173820_n11`)
> **Ngày lập báo cáo:** 03/12/2026
> **Tham chiếu:** Quy tắc quyền riêng tư & Zero PII/PHI (`CONTRIBUTING.md`), chính sách `ai-allowed` của học phần KTPMUD.

---

## Phần I. Báo cáo Bảo mật & Quyền riêng tư (Security & Privacy Assessment)

### 1. Tuân thủ nguyên tắc Zero PII / PHI & Vệ sinh kho lưu trữ (Repo Hygiene)

| Hạng mục kiểm tra | Trạng thái | Bằng chứng đối chiếu thực tế trong dự án |
|---|:---:|---|
| **Không sử dụng dữ liệu bệnh nhân thật** | ✅ Đạt | Toàn bộ dữ liệu lịch hẹn, tài khoản thử nghiệm đều là dữ liệu mô phỏng (synthetic data). |
| Định danh thành viên | Đã rà lại | Bản cuối sử dụng mã vai trò. Lịch sử PR cũ cần xử lý riêng theo hướng dẫn giảng viên. |
| **Không commit Secrets / API Key / `.env`** | ✅ Đạt | Biến môi trường nhạy cảm lưu ở `.env.local` (được loại trừ bởi quy tắc `*.local` trong `.gitignore` của repo mã nguồn `NhaKhoa`). Mã nguồn chỉ cung cấp file mẫu `env.example` chứa placeholder. |
| **Giới hạn dung lượng & Quét tự động CI** | ✅ Đạt | Toàn bộ file nộp đều `< 10MB` và vượt qua kiểm tra `scripts/validate_submission.py` (quét mẫu secret `AKIA...`, `sk-...`, `AIza...`, `ghp_...`, Private Key). |

---

### 2. Kiến trúc bảo mật ứng dụng & Kiểm soát truy cập (RBAC + PostgreSQL RLS)

Hệ thống áp dụng mô hình bảo vệ nhiều lớp (Defense in Depth) kết hợp giữa kiểm tra hợp lệ ở Frontend (`src/pages/`) và thực thi cưỡng chế quyền truy cập ở tầng Database PostgreSQL (`supabase/setup.sql`):

#### 2.1. Phân quyền theo vai trò (RBAC)
Bảng `public.profiles` quy định chặt chẽ miền giá trị vai trò:
- `customer` (mặc định khi đăng ký qua Trigger `handle_new_user()`): Chỉ xem/sửa tên của bản thân, đặt lịch, xem/sửa/hủy lịch hẹn của chính mình và đổi voucher từ điểm tích lũy.
- `subadmin` (Phó quản trị / Nhân sự phòng khám): Xem danh sách lịch hẹn và thành viên, xác nhận/hoàn thành/hủy lịch hẹn qua `AdminPanel.jsx`; **không** có quyền cấp/gỡ quyền quản trị viên khác (`tab === 'roles'` chỉ hiển thị khi `isAdmin`).
- `admin` (Quản trị viên / Bác sĩ phụ trách): Toàn quyền quản lý lịch hẹn, thành viên và cấp/gỡ quyền `subadmin` thông qua `set_staff_role`.

#### 2.2. Bảo vệ ở tầng CSDL bằng Row Level Security (RLS) & Privilege Restriction
Các cơ chế chống leo thang đặc quyền (Privilege Escalation) đã triển khai trong `supabase/setup.sql`:
1. **Khóa quyền `UPDATE` theo cột trên `public.profiles`:**
   - Thực thi `revoke update on public.profiles from anon, authenticated;` và chỉ `grant update (full_name) on public.profiles to authenticated;`.
   - Policy `"profile: sửa tên của mình"` ràng buộc `id = auth.uid()`. Nhờ đó, người dùng không thể tự gửi request API để sửa cột `role` (lên `admin`) hoặc tự tăng `points`.
2. **Ràng buộc dữ liệu khởi tạo trên `public.appointments`:**
   - Policy `"lịch: ai cũng đặt được"` (`insert to anon, authenticated`) kiểm tra điều kiện:
     `status = 'pending' and amount is null and points_awarded = 0 and (user_id is null or user_id = auth.uid())`.
   - Ngăn chặn kẻ tấn công giả mạo trạng thái `confirmed`/`completed` hoặc tự gán `points_awarded` ngay lúc gửi form đặt lịch.
3. **Cô lập dữ liệu đọc & sửa lịch hẹn:**
   - `SELECT` trên `profiles` và `appointments` chỉ cho phép chính chủ (`id = auth.uid()` / `user_id = auth.uid()`) hoặc nhân sự (`public.is_staff()`).
   - `UPDATE` trực tiếp trên `appointments` bị thu hồi và chỉ cấp quyền sửa 4 cột `(service, appt_date, appt_time, note)` khi lịch đang ở trạng thái `pending` hoặc `confirmed`.
4. **Đóng gói nghiệp vụ nhạy cảm qua RPC `SECURITY DEFINER`:**
   - Hàm `cancel_appointment(aid uuid)` đặt `security definer set search_path = public` để chống tấn công `search_path` hijacking, đồng thời kiểm tra `status in ('pending','confirmed') and (user_id = auth.uid() or public.is_staff())`.
   - Các thao tác xác nhận (`confirm_appointment`), hoàn thành ca khám & cộng điểm (`complete_appointment`), sửa lịch (`edit_appointment`), đổi thưởng (`redeem_voucher`), cấp quyền (`set_staff_role`) đều gọi qua RPC phía server thay vì cho client tự cập nhật bảng.

---

### 3. Đánh giá rủi ro theo OWASP Top 10 & Kế hoạch khắc phục

| Mã rủi ro | Hạng mục kiểm tra | Hiện trạng trong mã nguồn | Mức độ | Biện pháp hiện có & Khuyến nghị khắc phục |
|:---:|---|---|:---:|---|
| **A01** | Broken Access Control | Đã bật RLS, thu hồi `UPDATE` cột nhạy cảm và kiểm tra `is_staff()` trong RPC. | Thấp | Duy trì kiểm thử RLS định kỳ khi thêm bảng mới (như `vouchers`). |
| **A03** | Injection & XSS | React JSX tự động escape dữ liệu hiển thị; truy vấn dùng Supabase PostgREST/RPC tham số hóa, không nối chuỗi SQL. | Thấp | Tiếp tục kiểm tra `oxlint` trước khi build; không dùng `dangerouslySetInnerHTML`. |
| **A05** | Security Misconfiguration | `vercel.json` mới cấu hình SPA rewrite (`/(.*) -> /index.html`), chưa khai báo HTTP security headers. | Trung bình | Bổ sung `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` vào `vercel.json`. |
| **A07** | Identification & Authentication Failures | `Register.jsx` đã kiểm tra email, SĐT (`0\d{9}`), mật khẩu $\ge 8$ ký tự. Tuy nhiên `REQUIRE_OTP = false` (`src/config.js`) và nút "Quên mật khẩu?" (`Login.jsx`) đang là `#`. Hàm `email_for_login(p)` cấp cho `anon` có thể bị lợi dụng dò email theo SĐT (User Enumeration). | Trung bình | 1. Cấu hình Custom SMTP trên Supabase và bật `REQUIRE_OTP = true`.<br>2. Hoàn thiện luồng `resetPasswordForEmail`.<br>3. Bật Rate Limit trên Supabase Auth và giới hạn tần suất gọi `email_for_login`. |

---

## Phần II. Đánh giá sử dụng & tích hợp AI (AI Usage & Evaluation)

### 1. Phạm vi AI trong sản phẩm (Product AI Assessment)
- **Định hướng kiến trúc sản phẩm:** CS-17 (*Hệ thống đặt lịch khám trực tuyến Phòng khám Nha khoa Ngọc Diệu*) được thiết kế theo kiến trúc **Deterministic / Rule-based** (xác định tuyệt đối) cho toàn bộ luồng đặt lịch, kiểm tra khung giờ, phân quyền RBAC và tích điểm thành viên (`POINTS`, `TIERS`, `REWARDS` trong `src/config.js`).
- **Lý do không nhúng AI/LLM vào luồng đặt lịch cốt lõi:**
  1. Dữ liệu giá dịch vụ (`priceList.js`), lịch hẹn và điểm thưởng đòi hỏi tính chính xác 100%, không chấp nhận rủi ro ảo giác (hallucination) của LLM.
  2. Quy trình nghiệp vụ nha khoa ưu tiên độ trễ thấp, tính nhất quán trạng thái (`pending` $\rightarrow$ `confirmed` $\rightarrow$ `completed`/`cancelled`) và kiểm soát bảo mật trực tiếp qua PostgreSQL RLS.
- **Đánh giá khả năng mở rộng có kiểm soát:** Nếu phát triển sau MVP, AI chỉ nên đóng vai trò trợ lý tra cứu FAQ dựa trên dữ liệu tĩnh (`serviceInfo.js`, `priceList.js`), có cảnh báo miễn trừ trách nhiệm y tế và không thay thế chẩn đoán của bác sĩ.

---

### 2. Bảng kê khai sử dụng công cụ AI trong phát triển (AI-Assisted SDLC)

Nhóm tuân thủ chính sách `ai-allowed`: mọi nội dung do AI gợi ý đều được thành viên đọc hiểu, kiểm thử lại trên mã nguồn thực tế và chịu trách nhiệm hoàn toàn.

| STT | Công cụ AI | Mục đích & Phạm vi áp dụng | Phương pháp kiểm chứng độc lập | Đánh giá chất lượng & Quyết định | Mã thành viên phụ trách |
|:---:|---|---|---|---|---|
| 1 | **Google Gemini / Antigravity** | Hỗ trợ phân tích nghiệp vụ, chuẩn hóa tài liệu SRS, User Story (INVEST/BDD), `README.md`, `Test_Report_v1.md` và báo cáo này. | Đối chiếu trực tiếp với file mã nguồn trong `src/`, `supabase/setup.sql` và quy định trong `CONTRIBUTING.md`. | Hiệu quả cao trong cấu trúc hóa tài liệu; nhóm loại bỏ/sửa các chi tiết AI suy diễn chưa có trong repo. | `173820_n11_tv2` |
| 2 | **GitHub Copilot / Antigravity** | Gợi ý mã giao diện React 19 (`Booking.jsx`, `Member.jsx`, `AdminPanel.jsx`, `Register.jsx`) và CSS responsive. | Chạy kiểm tra thực tế bằng `npm run lint` (`oxlint`), `npm run build` (`vite build`) và thao tác trực tiếp trên UI. | Giúp tăng tốc dựng khung giao diện; nhóm tự tinh chỉnh validation SĐT, ngày khám và luồng trạng thái. | `173820_n11_tv2` |
| 3 | **Google Gemini / Antigravity** | Hỗ trợ thiết kế PostgreSQL RLS policies, Trigger `handle_new_user` và hàm RPC `cancel_appointment`. | Rà soát từng chính sách `grant`/`revoke` và chạy test kiểm tra phân quyền trong `supabase/setup.sql`. | Phát hiện và gia cố thêm bước `revoke update` ở mức cột để chặn user tự sửa `role` và `points`. | `173820_n11_tv1` |
| 4 | **Antigravity AI Assistant** | Hỗ trợ xây dựng danh mục ca kiểm thử (24 test cases), kịch bản E2E và checklist bảo mật OWASP. | Chạy kiểm tra tuân thủ CI qua `python scripts/validate_submission.py` và rà soát chéo theo vai trò QA. | Đạt mục tiêu kiểm thử và chuẩn hóa quy trình rà soát bảo mật trước khi nộp PR. | `173820_n11_tv3` |

---

### 3. Đánh giá rủi ro khi dùng AI & Bài học rút ra

1. **Rủi ro lệch pha giữa tài liệu và mã nguồn (Hallucination):**
   - *Hiện tượng:* Khi sinh tài liệu tự động, AI có xu hướng giả định tên hàm hoặc tính năng chưa tồn tại nếu không được cung cấp đúng file nguồn.
   - *Biện pháp kiểm soát:* Bắt buộc đối chiếu 100% tên file, tên bảng (`profiles`, `appointments`), tên hàm (`normPhone`, `email_for_login`, `cancel_appointment`) với mã nguồn thực tế trước khi đưa vào báo cáo.
2. **Rủi ro bảo mật trong code AI sinh (Insecure Defaults):**
   - *Hiện tượng:* Code CRUD mặc định do AI gợi ý thường bỏ qua bước thu hồi quyền `UPDATE` theo cột trên PostgreSQL.
   - *Biện pháp kiểm soát:* Nhóm rà soát bảo mật thủ công ở tầng DB (`revoke update`, `with check`, `security definer set search_path = public`).
3. **Kỷ luật Zero PII khi tương tác với AI:**
   - Tuyệt đối không đưa file `.env.local`, khóa `VITE_SUPABASE_ANON_KEY` thật, mật khẩu quản trị hay thông tin cá nhân thật vào nội dung prompt gửi cho các công cụ AI bên ngoài.

---

## Phần III. Kết luận & Hành động ưu tiên trước bàn giao

- Hệ thống đã hoàn thiện nền tảng bảo mật lõi tại tầng dữ liệu (RLS, giới hạn quyền theo cột, RPC `security definer`) và tuân thủ **100% nguyên tắc Zero PII/PHI** cũng như minh bạch sử dụng AI.
- **3 việc cần hoàn tất trước khi chốt bản cuối (Tuần 14–15):**
  1. Cấu hình Custom SMTP trên Supabase và chuyển `REQUIRE_OTP = true` trong `src/config.js`.
  2. Hoàn thiện luồng "Quên mật khẩu?" trong `src/pages/Login.jsx` và giới hạn tần suất (rate limit) cho RPC `email_for_login`.
  3. Bổ sung HTTP security headers trong `vercel.json` khi triển khai bản chính thức.
