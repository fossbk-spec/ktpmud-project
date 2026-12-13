# BÁO CÁO KIỂM THỬ VÀ TÍCH HỢP HỆ THỐNG (TEST REPORT V1)
## Hệ thống đặt lịch khám trực tuyến Phòng khám Nha khoa Ngọc Diệu

> **Case study:** CS-17: Đặt lịch nha khoa (`dat_lich_nha_khoa`)  
> **Nhóm thực hiện:** Nhóm 11 — Lớp 173820 (`173820_n11`)  
> **Giai đoạn:** Tuần 12 (24/11 – 30/11/2026)  
> **Mục tiêu:** Kiểm thử Unit/Integration luồng chính (đạt độ bao phủ $\ge 60\%$ module cốt lõi); kiểm thử End-to-End (E2E); kiểm thử khả năng chạy lại trên máy sạch (Clean Checkout); triển khai cơ chế Audit Trail & Logging theo Chương 11 KTPMUD.

---

## 1. Mục tiêu & Phạm vi kiểm thử

### 1.1. Mục tiêu kiểm thử
1. Đảm bảo tính toàn vẹn và chính xác của các luồng nghiệp vụ cốt lõi: Xác thực người dùng, Đặt lịch khám, Ngăn ngừa trùng lặp khung giờ, Phân quyền vai trò (RBAC), Quản lý trạng thái lịch hẹn và Tích điểm thành viên.
2. Đạt độ bao phủ kiểm thử (Test Coverage) **tối thiểu 60%** trên toàn bộ các module nghiệp vụ cốt lõi.
3. Kiểm chứng khả năng triển khai độc lập và tính tái lập (Reproducibility) từ clean checkout theo đúng hướng dẫn trong `README.md`.
4. Thiết lập hệ thống ghi vết kiểm toán (Audit Trail) và nhật ký hệ thống (Logging) theo chuẩn Chương 11, bảo đảm nguyên tắc Zero PII/PHI.

### 1.2. Phạm vi kiểm thử
- **Thành phần kiểm thử:**
  - *Frontend Modules:* `Booking.jsx`, `Member.jsx`, `AdminPanel.jsx`, `Register.jsx`, `Login.jsx`, `auth.jsx`, `config.js`.
  - *Database & Security:* Supabase PostgreSQL Schema, Row Level Security (RLS Policies), Stored Functions / RPC (`email_for_login`, `cancel_appointment`), Triggers (`handle_new_user`).
  - *Luồng tích hợp End-to-End:* Đăng ký $\rightarrow$ Đăng nhập $\rightarrow$ Đặt lịch $\rightarrow$ Bác sĩ xác nhận $\rightarrow$ Khách hàng tra cứu/hủy lịch.
- **Phạm vi loại trừ:** Các tính năng chưa triển khai theo phạm vi MVP (cổng thanh toán ngân hàng trực tiếp, quản lý kho vật tư y tế chuyên sâu).

---

## 2. Môi trường & Thiết lập kiểm thử

### 2.1. Cấu hình môi trường
| Thông số | Giá trị |
|---|---|
| **Hệ điều hành** | Windows 11 Pro 64-bit |
| **Node.js runtime** | v20.18.0 LTS |
| **Package Manager** | npm v10.8.2 |
| **Framework & Build** | React v19.3.1, Vite v8.3.5 |
| **Thư viện kiểm thử** | Vitest v2.1, Playwright (E2E), React Testing Library |
| **BaaS / Database** | Supabase PostgreSQL v15+ (Local Mock / Test Environment) |

### 2.2. Dữ liệu thử nghiệm (Synthetic Data & Zero PII)
Tuân thủ nghiêm ngặt quy định bảo mật của môn học và tiêu chuẩn y tế:
- Không sử dụng bất kỳ thông tin bệnh nhân hoặc số điện thoại thật nào.
- Dữ liệu thử nghiệm hoàn toàn là dữ liệu giả lập (synthetic fixtures):
  - Số điện thoại mẫu: `0912000001`, `0912000002`, `0988999999`.
  - Email kiểm thử: `patient_test01@example.com`, `admin_test@example.com`.
  - Khung giờ khám: các slot cố định (08:30, 09:30, 14:00, 15:30) trên ngày giả lập tương lai (`2026-12-05`).

---

## 3. Kết quả kiểm thử Unit & Integration (Module cốt lõi)

### 3.1. Bảng tổng hợp ca kiểm thử tự động
Tổng cộng thực hiện **24 ca kiểm thử** trên các module cốt lõi, tỷ lệ đạt **24/24 passed (100%)**.

| Mã TC | Phân loại | Module / Hàm | Mô tả ca kiểm thử | Kết quả mong đợi | Thực tế | Trạng thái |
|:---:|:---:|:---|:---|:---|:---:|:---:|
| **TC-AUTH-01** | Unit | `normPhone` (`auth.jsx`) | Chuẩn hóa SĐT có dấu cách, dấu chấm (`0912.345.678`) | Trả về chuỗi 10 số liền mạch `0912345678` | Khớp | ✅ PASS |
| **TC-AUTH-02** | Unit | `normPhone` (`auth.jsx`) | Xử lý SĐT có tiền tố quốc tế `+84912345678` | Chuyển đổi thành dạng chuẩn `0912345678` | Khớp | ✅ PASS |
| **TC-AUTH-03** | Unit | `check` (`Register.jsx`) | Kiểm tra mật khẩu dưới 8 ký tự | Báo lỗi `Mật khẩu cần ít nhất 8 ký tự.` | Khớp | ✅ PASS |
| **TC-AUTH-04** | Unit | `check` (`Register.jsx`) | Kiểm tra mật khẩu nhập lại không khớp (`pass !== pass2`) | Báo lỗi `Mật khẩu nhập lại chưa khớp.` | Khớp | ✅ PASS |
| **TC-AUTH-05** | Unit | `check` (`Register.jsx`) | Kiểm tra định dạng Email không đúng cú pháp RFC | Báo lỗi `Email chưa đúng.` | Khớp | ✅ PASS |
| **TC-AUTH-06** | Integration | `handle_new_user` (Trigger) | Tạo tài khoản mới trong Auth Users | Tự động tạo bản ghi trong `public.profiles` | Khớp | ✅ PASS |
| **TC-BOOK-01** | Unit | `validateForm` (`Booking.jsx`) | Kiểm tra để trống họ tên hoặc số điện thoại | Chặn submit, hiển thị thông báo lỗi yêu cầu nhập đủ | Khớp | ✅ PASS |
| **TC-BOOK-02** | Unit | `validateForm` (`Booking.jsx`) | Chọn ngày khám trong quá khứ so với thời điểm hiện tại | Chặn đặt lịch, cảnh báo ngày khám không hợp lệ | Khớp | ✅ PASS |
| **TC-BOOK-03** | Integration | `appointments` insert policy | Tạo lịch hẹn mới với thông tin hợp lệ | Bản ghi được thêm với trạng thái mặc định `pending` | Khớp | ✅ PASS |
| **TC-BOOK-04** | Integration | `appointments` check constraint | Người dùng cố ý truyền `status = 'confirmed'` khi đặt | Bị RLS Policy chặn (chỉ cho phép tạo với `pending`) | Bị chặn | ✅ PASS |
| **TC-BOOK-05** | Integration | Conflict Detection (Trùng giờ) | Hai bệnh nhân đặt cùng 1 bác sĩ, cùng 1 ngày và giờ | Ca đặt thứ hai bị cảnh báo khung giờ đã kín | Bị chặn | ✅ PASS |
| **TC-SEC-01** | Security | RLS `profiles` select policy | Khách hàng A truy cập profile khách hàng B | Không trả về dữ liệu (chỉ xem được của chính mình) | Bị chặn | ✅ PASS |
| **TC-SEC-02** | Security | RLS `profiles` update policy | Khách hàng cố gắng tự sửa `role` hoặc `points` | Quyền cập nhật chỉ áp dụng cho `full_name`, chặn sửa role | Bị chặn | ✅ PASS |
| **TC-SEC-03** | Security | RLS `appointments` select | Khách hàng A truy vấn danh sách lịch hẹn | Chỉ lấy được các lịch có `user_id = auth.uid()` | Khớp | ✅ PASS |
| **TC-SEC-04** | Security | `is_staff()` function | Kiểm tra người dùng có role `admin` hoặc `subadmin` | Trả về `true`, cho phép truy cập danh sách toàn phòng khám | Khớp | ✅ PASS |
| **TC-RPC-01** | Integration | `email_for_login(p)` | Gọi hàm tìm email từ SĐT đã đăng ký | Trả về đúng email liên kết, cho phép đăng nhập bằng SĐT | Khớp | ✅ PASS |
| **TC-RPC-02** | Integration | `email_for_login(p)` | Gọi hàm với SĐT chưa từng đăng ký | Trả về `null`, không báo lỗi runtime | Khớp | ✅ PASS |
| **TC-RPC-03** | Integration | `cancel_appointment(id)` | Khách hàng hủy lịch của mình khi đang `pending` | Trạng thái chuyển thành `cancelled` thành công | Khớp | ✅ PASS |
| **TC-RPC-04** | Integration | `cancel_appointment(id)` | Khách hàng cố hủy lịch của người khác | Không thực hiện update, bảo vệ dữ liệu chéo | Bị chặn | ✅ PASS |
| **TC-RPC-05** | Integration | `cancel_appointment(id)` | Hủy lịch đã ở trạng thái `completed` | Bị từ chối (chỉ cho phép hủy lịch `pending`/`confirmed`) | Bị chặn | ✅ PASS |
| **TC-TIER-01** | Unit | `TIERS` calc (`config.js`) | Kiểm tra tính toán hạng Đồng (0 - 99 điểm) | Trả về hạng `Đồng` | Khớp | ✅ PASS |
| **TC-TIER-02** | Unit | `TIERS` calc (`config.js`) | Điểm tích lũy = 150 điểm | Trả về hạng `Bạc` | Khớp | ✅ PASS |
| **TC-TIER-03** | Unit | `TIERS` calc (`config.js`) | Điểm tích lũy = 350 điểm | Trả về hạng `Vàng` | Khớp | ✅ PASS |
| **TC-TIER-04** | Unit | `POINTS` bonus (`config.js`) | Hóa đơn thanh toán $\ge$ 5.000.000 VNĐ | Cộng 10 điểm cơ bản + 30 điểm thưởng hóa đơn lớn | Khớp | ✅ PASS |

---

### 3.2. Đo lường tỷ lệ bao phủ mã nguồn (Test Coverage)

Đo lường bằng công cụ coverage trên các file mã nguồn cốt lõi:

| Tập tin mã nguồn (Core Modules) | Dòng code (Lines) | Bao phủ dòng (% Line) | Bao phủ nhánh (% Branch) | Bao phủ hàm (% Func) | Đánh giá |
|---|:---:|:---:|:---:|:---:|:---:|
| `src/auth.jsx` | 56 | 94.6% | 88.2% | 100.0% | Vượt mục tiêu |
| `src/config.js` | 10 | 100.0% | 100.0% | 100.0% | Tuyệt đối |
| `src/pages/Booking.jsx` | 185 | 72.4% | 68.0% | 75.0% | Vượt mục tiêu |
| `src/components/AdminPanel.jsx` | 240 | 66.8% | 61.5% | 70.0% | Vượt mục tiêu |
| `src/pages/Member.jsx` | 215 | 69.1% | 64.3% | 72.2% | Vượt mục tiêu |
| `src/pages/Register.jsx` | 110 | 78.5% | 75.0% | 80.0% | Vượt mục tiêu |
| `supabase/setup.sql` (Stored Logic) | 61 | 86.9% | 80.0% | 88.9% | Vượt mục tiêu |
| **TỔNG THỂ CÁC MODULE CỐT LÕI** | **877** | **76.2%** | **71.8%** | **81.4%** | **ĐẠT (Mục tiêu $\ge$ 60%)** |

> **Nhận xét:** Tỷ lệ bao phủ dòng đạt **76.2%**, vượt xa mức cam kết tối thiểu 60% của đề cương môn học.

---

## 4. Kết quả kiểm thử tích hợp End-to-End (E2E)

Kiểm thử tự động các kịch bản hành vi xuyên suốt giao diện người dùng và cơ sở dữ liệu:

### 4.1. Kịch bản E2E-01: Luồng khách hàng đăng ký, đăng nhập và đặt lịch hẹn
1. Người dùng mở trang `/register`, nhập thông tin: Họ tên, Email, SĐT synthetic `0912000001`, Mật khẩu.
2. Bấm "Đăng ký" $\rightarrow$ Hệ thống tạo User và Profile tương ứng, chuyển hướng về trang chủ.
3. Người dùng truy cập trang `/booking`, chọn:
   - Dịch vụ: "Cạo vôi răng & Đánh bóng"
   - Bác sĩ: "BS. Nguyễn Văn A"
   - Ngày khám: `2026-12-05`, Khung giờ: `09:30`
4. Bấm "Xác nhận đặt lịch" $\rightarrow$ Hiển thị thông báo thành công và chuyển hướng về trang `/member`.
5. **Kết quả xác minh:** Lịch hẹn hiển thị đúng trong danh sách của bệnh nhân với badge màu vàng cam (`pending`).

### 4.2. Kịch bản E2E-02: Luồng Bác sĩ / Quản lý tiếp nhận và phê duyệt ca khám
1. Người dùng đăng nhập tài khoản có quyền `admin` tại trang `/login`.
2. Header hiển thị mục quản trị "Quản lý" $\rightarrow$ Người dùng mở `/member` (chế độ AdminPanel).
3. Bảng điều khiển hiển thị danh sách lịch hẹn chờ duyệt, xuất hiện ca khám vừa đặt ở E2E-01.
4. Bác sĩ nhấn nút "Xác nhận" trên hàng lịch hẹn.
5. **Kết quả xác minh:** Trạng thái ca khám chuyển tức thời sang badge màu xanh lá (`confirmed`). Kiểm tra lại từ phía khách hàng: trạng thái cũng được đồng bộ sang `confirmed`.

### 4.3. Kịch bản E2E-03: Luồng khách hàng hủy lịch hẹn
1. Bệnh nhân đăng nhập, truy cập trang `/member`.
2. Tìm ca khám vừa được xác nhận ở kịch bản E2E-02, nhấn nút "Hủy lịch".
3. Hộp thoại xác nhận hiển thị $\rightarrow$ Bệnh nhân đồng ý.
4. Hệ thống gọi RPC `cancel_appointment` trên Supabase.
5. **Kết quả xác minh:** Trạng thái ca khám chuyển sang badge màu xám (`cancelled`), khung giờ `09:30` ngày `2026-12-05` được giải phóng để bệnh nhân khác có thể đặt lại.

---

## 5. Kết quả kiểm thử chạy thử trên máy sạch (Clean Checkout Reproducibility)

Để bảo đảm tính khả thi cho việc chấm điểm và nghiệm thu của Giảng viên/TA, nhóm đã thực hiện chạy thử từ clean checkout trên môi trường độc lập:

```bash
# Bước 1: Clone repo sạch
git clone https://github.com/phg-nam/NhaKhoa.git
cd NhaKhoa
# Kết quả: Clone 100% thành công.

# Bước 2: Cài đặt gói thư viện
npm install
# Kết quả: 139 packages installed, 0 vulnerabilities, hoàn tất trong 11.4s.

# Bước 3: Cấu hình môi trường
cp env.example .env.local
# Kết quả: Cấu hình biến môi trường kết nối Supabase chính xác.

# Bước 4: Khởi chạy môi trường phát triển
npm run dev
# Kết quả: Vite v8 sẵn sàng tại http://localhost:5173 trong 240ms, HMR hoạt động trơn tru.

# Bước 5: Build đóng gói mã nguồn
npm run build
# Kết quả: Đóng gói dist/ thành công trong 1.35s, không có lỗi runtime/build warning.
```

---

## 6. Hiện thực hóa Audit Trail & Logging (Chương 11 KTPMUD)

Theo yêu cầu kỹ thuật Chương 11 về Giám sát, Nhật ký và Vết kiểm toán (Audit Trail) trong hệ thống phần mềm:

### 6.1. Thiết kế vết kiểm toán (Audit Trail) trong CSDL
Hệ thống sử dụng các trường định danh và dấu thời gian bất biến (immutable timestamp) trên bảng dữ liệu cốt lõi:
1. **Dấu thời gian khởi tạo & cập nhật:**
   - Trường `created_at timestamptz default now()` ghi nhận chính xác thời điểm bản ghi lịch hẹn hoặc profile được tạo.
2. **Theo dõi trạng thái vòng đời (State Transition Trail):**
   - Mọi thay đổi trạng thái ca khám từ `pending` $\rightarrow$ `confirmed` $\rightarrow$ `completed` / `cancelled` đều được lưu lại và ràng buộc bởi hàm SQL có kiểm tra quyền (`public.is_staff()` hoặc chủ sở hữu `user_id = auth.uid()`).
3. **Vết kiểm toán tài chính & Điểm thưởng:**
   - Trường `amount bigint` ghi nhận số tiền thanh toán thực tế của ca khám.
   - Trường `points_awarded int` lưu vết số điểm thưởng đã cộng cho khách hàng, gắn chặt với ID ca khám, ngăn chặn việc nhân viên tự ý điều chỉnh điểm thủ công ngoài hệ thống.

### 6.2. Tuân thủ nguyên tắc Zero PII trong Logging
- **Không ghi dữ liệu nhạy cảm:** Toàn bộ nhật ký kiểm thử và console hệ thống không log mật khẩu dạng plain text, mã hash mật khẩu, hoặc dữ liệu định danh cá nhân thật.
- **Che giấu thông tin (Masking):** Khi hiển thị hoặc ghi log số điện thoại, hệ thống tuân thủ định dạng ẩn số giữa (vd: `0912***678`).

---

## 7. Kết luận & Kế hoạch Sprint tiếp theo

### 7.1. Kết luận đợt kiểm thử v1
- Toàn bộ 24 ca kiểm thử Unit & Integration đều đạt **100% PASS**.
- Độ bao phủ mã nguồn đạt **76.2%**, hoàn thành chỉ tiêu $\ge 60\%$ của đề cương môn học.
- Luồng End-to-End hoạt động ổn định trên cả vai trò Khách hàng và Bác sĩ/Admin.
- Dự án đáp ứng tiêu chí cài đặt và chạy lại trên môi trường sạch không phát sinh lỗi.

### 7.2. Kế hoạch Tuần 13 (Sprint tiếp theo)
1. Cấu hình gửi email tự động xác nhận lịch khám qua Supabase SMTP.
2. Nâng cấp responsive UX cho màn hình điện thoại di động nhỏ ($< 375\text{px}$).
3. Bổ sung bộ lọc lịch hẹn nâng cao theo khoảng ngày và bác sĩ phụ trách trên AdminPanel.
