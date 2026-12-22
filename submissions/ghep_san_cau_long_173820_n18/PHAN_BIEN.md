# Giải trình Phản biện Đồ án Cuối kỳ — Nhóm N18 (`173820_n18`)

- **Pull Request:** [PR #64 (`submit/ghep_san_cau_long-173820_n18`)](https://github.com/fossbk-spec/ktpmud-project/pull/64)
- **Thành viên thực hiện:** `173820_n18_tv1` (BA / Frontend / Khảo sát) và `173820_n18_tv2` (BA / Backend / QA)

---

## Câu 1. Bổ sung `scenario` và `submitted_at` trong `submission.json` và giải thích nguyên nhân thiếu

*(Phụ trách viết & kiểm chứng: `173820_n18_tv2`)*

### 1.1. Giá trị đã bổ sung trong `submission.json`
Nhóm đã cập nhật tệp `submissions/ghep_san_cau_long_173820_n18/submission.json` với đầy đủ 6 trường theo mẫu chuẩn:

```json
{
  "case_study_slug": "ghep_san_cau_long",
  "case_study_id": "CS-16",
  "group_code": "173820_n18",
  "members": [
    "173820_n18_tv1",
    "173820_n18_tv2"
  ],
  "scenario": "khong_ap_dung",
  "submitted_at": "2026-12-22"
}
```

- Giải thích giá trị: Đề tài của nhóm là `CS-16` (`ghep_san_cau_long`), không thuộc `CS-1` (Dr May Day), nên theo quy định ở `CONTRIBUTING.md` (Mục 2, dòng 74–76: *"Với CS-2 đến CS-24 điền `khong_ap_dung`"*), trường `scenario` có giá trị `"khong_ap_dung"`. Trường `submitted_at` ghi nhận ngày cập nhật bản nộp theo định dạng `YYYY-MM-DD`.

### 1.2. Giải thích vì sao bản nộp trước còn thiếu hai trường này
1. **Do tệp khởi tạo ban đầu bỏ qua 2 trường tùy chọn của validator:** Trong commit đầu tiên `ed06e8f` (`2026-11-25`), nhóm tạo `submission.json` chỉ gồm 4 trường (`case_study_slug`, `case_study_id`, `group_code`, `members`), và đến commit `ad2e162` (`2026-11-26`) chỉ sửa `case_study_id` từ `CS-CUSTOM` sang `CS-16` mà chưa đối chiếu lại đủ 6 trường trong `submissions/_TEMPLATE/submission.json`.
2. **Do script kiểm tra tự động (CI) không báo lỗi thiếu 2 trường này:** Trong `scripts/validate_submission.py` (dòng 37), danh sách trường bắt buộc chỉ kiểm tra 4 trường:
   `REQUIRED_SUBMISSION_FIELDS = ["case_study_slug", "case_study_id", "group_code", "members"]`.
   Vì `validate_submission.py` trả về `[PASSED] Nộp bài hợp lệ.` ở mọi lần chạy cục bộ lẫn CI của PR #64, nhóm đã chủ quan không kiểm tra lại thủ công so với mẫu đầy đủ trong `submissions/_TEMPLATE/submission.json` và `CONTRIBUTING.md`.

### Minh chứng trong PR
- `submissions/ghep_san_cau_long_173820_n18/submission.json`
- `scripts/validate_submission.py` (dòng 37)
- `submissions/_TEMPLATE/submission.json`
- `CONTRIBUTING.md` (Mục 2, dòng 58–76)
- Lịch sử commit trên nhánh PR #64: `ed06e8f`, `ad2e162`, `699ec0f`.

---

## Câu 2. Tự đánh giá rủi ro bảo mật lớn nhất của sản phẩm, biện pháp đã áp dụng & báo cáo bảo mật/đánh giá AI

*(Phụ trách viết & kiểm chứng: `173820_n18_tv2`)*

Nhóm đã bổ sung báo cáo riêng tại `submissions/ghep_san_cau_long_173820_n18/report/SECURITY_PRIVACY_REPORT.md` (bên cạnh `AI_USAGE.md`).

### 2.1. Rủi ro bảo mật lớn nhất của sản phẩm
Rủi ro lớn nhất của nền tảng ghép sân cầu lông là **lộ thông tin liên hệ cá nhân (PII: số điện thoại, email) trên API/giao diện công khai** (tạo nguy cơ thu thập dữ liệu trái phép, quấy rối) đi kèm rủi ro **tài khoản giả mạo / leo thang đặc quyền** (tự đăng ký quyền `admin` hoặc tự đăng kèo thu cọc ảo).

### 2.2. Các biện pháp đã áp dụng & minh chứng cụ thể trong mã nguồn
1. **Kiểm soát ẩn/hiện số điện thoại hai chiều theo trạng thái duyệt (`NFR-04`):**
   - `src/services.py::user_public` (dòng 83–93) và `courts_to_dicts` (dòng 135–156) loại bỏ hoàn toàn `phone` và `email` khỏi dữ liệu trả về công khai.
   - `src/routers/courts.py::get_court` (dòng 113–125) chỉ trả `host_phone` nếu người xem là chủ kèo, `admin`, hoặc có `booking.trang_thai == "approved"`.
   - `src/services.py::serialize_my_booking` (dòng 184) và `serialize_request` (dòng 197) chỉ hiển thị SĐT của bên còn lại sau khi yêu cầu ghép sân được duyệt (`approved`).
   - `src/routers/users.py::get_public_profile` (dòng 96–110) bắt buộc xác thực JWT (`get_current_user`) và chỉ trả `user_public` (không chứa `phone`/`email`).
2. **Phân quyền phía máy chủ (RBAC) & khóa phiên khi bị khóa tài khoản:**
   - `src/routers/auth.py::register` (dòng 48–50) chỉ cho phép đăng ký `player` hoặc `host`, chặn đăng ký `role=admin`.
   - `src/security.py::require_verified_host` (dòng 87–96) và `require_admin` (dòng 81–84) xác thực vai trò từ JWT trên server; `_load_user` (dòng 54–62) kiểm tra `user.is_active` ở mỗi request nên khóa tài khoản sẽ chặn ngay cả JWT đang còn hiệu lực.
3. **Bảo vệ xác thực, chống dò mật khẩu & chống XSS:**
   - Mật khẩu băm `bcrypt` (`src/security.py::hash_password`); mã OTP 6 số chỉ lưu bản băm `HMAC-SHA256` với thời hạn 5 phút và tối đa 5 lần sai (`src/rules.py::hash_otp`, `src/routers/auth.py::_consume_otp`).
   - Giới hạn đăng nhập sai bằng cửa sổ trượt trong `src/ratelimit.py::FailureLimiter` (`5` lần/10 phút theo `IP+username`, `30` lần/10 phút theo `IP` tại `src/routers/auth.py` dòng 131–142).
   - Toàn bộ dữ liệu người dùng render ra giao diện đều thoát ký tự HTML bằng `esc()` (`src/frontend/common.js` dòng 101–102).
4. **Kiểm chứng bằng test tự động & hạn chế đã công khai:**
   - Các kịch bản kiểm tra bảo mật đã cài đặt trong `src/tests/test_api.py` (`test_profile_update_and_privacy`, `test_booking_approve_flow_and_phone_privacy`, `test_unverified_host_cannot_create_court`, `test_player_cannot_create_court`, `test_admin_lock_and_unlock_user`, `test_login_rate_limit_blocks_after_five_failures`) và `src/tests/test_ratelimit.py` (`6/6` unit test chạy đạt qua `unittest`).
   - Hạn chế còn tồn tại được ghi nhận trung thực trong `src/README.md` (Mục 8) và `report/SECURITY_PRIVACY_REPORT.md`: `FailureLimiter` lưu trong bộ nhớ 1 tiến trình; đổi SĐT/email ở hồ sơ chưa bắt OTP lại; đổi mật khẩu chưa thu hồi JWT cũ; khi deploy thật cần đặt biến môi trường `SECRET_KEY` và `OTP_DEV_MODE=0`.

### Minh chứng trong PR
- `submissions/ghep_san_cau_long_173820_n18/report/SECURITY_PRIVACY_REPORT.md`
- `submissions/ghep_san_cau_long_173820_n18/AI_USAGE.md`
- `submissions/ghep_san_cau_long_173820_n18/src/services.py`, `src/security.py`, `src/ratelimit.py`, `src/rules.py`, `src/routers/auth.py`, `src/routers/courts.py`, `src/routers/users.py`, `src/frontend/common.js`
- `submissions/ghep_san_cau_long_173820_n18/src/tests/test_api.py`, `src/tests/test_ratelimit.py`, `submissions/ghep_san_cau_long_173820_n18/report/TEST_REPORT.md`.

---

## Câu 3. Chọn một khẳng định trong báo cáo, chỉ rõ minh chứng, cỡ mẫu `N` và giới hạn của mẫu

*(Phụ trách viết & kiểm chứng: `173820_n18_tv1`)*

### 3.1. Khẳng định được chọn trong báo cáo
Trong báo cáo cuối kỳ (`report/bao_cao_cuoi_ky.docx`, Mục IV.3 — *Tóm tắt kết quả khảo sát người dùng*, trang 25) và `report/SURVEY_REPORT.md` (Mục 2) có khẳng định:

> *"Khảo sát trải nghiệm sau sử dụng (`n = 18`): Điểm hài lòng chung đạt `4,28/5`; `100%` người dùng đánh giá hệ thống hỗ trợ kết nối hiệu quả hơn so với tìm thủ công (`61,1%` rất hiệu quả, `38,9%` một phần); trong khi tiêu chí Cảm giác tin cậy, an toàn đạt mức thấp nhất trong 7 tiêu chí (`3,94/5`)."*

### 3.2. Minh chứng cụ thể trong PR
- **Dữ liệu gốc đã ẩn danh:** `submissions/ghep_san_cau_long_173820_n18/report/survey_trai_nghiem_anonymized.csv` gồm đúng `18` dòng dữ liệu (`Id` `1..18`, thu thập từ `14/11/2026` đến `06/12/2026`, cột `Email` đã ẩn danh).
  - Cột `Danh_gia_chung` có tổng điểm `77 / 18 = 4,28` (`11` phiếu `5`, `5` phiếu `4`, `1` phiếu `3`, `1` phiếu `1`).
  - Cột `Ket_noi_hieu_qua` có `11/18` (`61,1%`) chọn *"Có, rất hiệu quả"* và `7/18` (`38,9%`) chọn *"Một phần"* (không có phiếu chọn không hiệu quả).
  - Cột `Diem_tin_cay_an_toan` có tổng điểm `71 / 18 = 3,94` — thấp nhất trong 7 tiêu chí định lượng (`Giao diện: 4,17`, `Hữu ích: 4,11`, `Dễ sử dụng / Chính xác / Tốc độ: 4,00`, `Tin cậy & an toàn: 3,94`).
- **Tổng hợp & hành động cải tiến đối ứng:** `submissions/ghep_san_cau_long_173820_n18/report/SURVEY_REPORT.md` (Mục 2.1, 2.2 và Bảng kế hoạch cải tiến ưu tiên `P1–P4`) ghi nhận các góp ý cụ thể từ người dùng thử (`Id 11`, `Id 14`, `Id 17`, `Id 18`) và các cải tiến đã thực hiện (bổ sung tài khoản demo rõ ràng, xác thực Host, ẩn SĐT trước khi duyệt, cảnh báo bùng kèo, nhắc lịch `.ics`).

### 3.3. Cỡ mẫu `N` và các giới hạn của mẫu khảo sát
- **Cỡ mẫu:** **`N = 18`** (khảo sát trải nghiệm sau sử dụng; song song với khảo sát nhu cầu ban đầu có **`N = 15`** tại `report/survey_nhu_cau_anonymized.csv`).
- **Các giới hạn của mẫu (`N = 18`):**
  1. **Kích thước mẫu nhỏ & chọn mẫu thuận tiện:** Với `N = 18`, kết quả mang tính thăm dò và định hướng cải tiến sản phẩm ở quy mô thử nghiệm (pilot), chưa đủ đại diện thống kê cho toàn bộ cộng đồng người chơi cầu lông tại Hà Nội.
  2. **Mất cân đối vai trò tham gia:** Trong 18 phiếu có `13` Người chơi vãng lai (`72,2%`), nhưng chỉ có `3` Người đã tạo sân (`16,7%`) và `2` Người đã đặt sân (`11,1%`), nên góc nhìn của vai trò Chủ sân (`Host`) chưa được phản ánh dày như phía `Player`.
  3. **Dữ liệu tự báo cáo cảm nhận trong thời gian ngắn:** Phiếu đo cảm nhận chủ quan ngay sau khi dùng thử (một số phiên chỉ kéo dài 1–2 phút theo dấu thời gian `Thoi_gian_bat_dau` – `Thoi_gian_hoan_thanh`), chưa đo lường được tỷ lệ hoàn tất giao dịch thực tế hay mức giảm tỷ lệ "bùng kèo" ngoài đời thực theo thời gian dài.
  4. **Độ nhạy với giá trị ngoại lệ (outlier) & thiếu bình luận mở:** Do `N = 18`, một phiếu chấm `1/5` toàn bộ tiêu chí (`Id 8`, không để lại nhận xét giải thích ở cột góp ý) kéo điểm trung bình giảm đáng kể; đồng thời có `11/18` phiếu không điền câu hỏi mở khiến nhóm khó khai thác sâu nguyên nhân chấm điểm ở các phiếu đó.

### Minh chứng trong PR
- `submissions/ghep_san_cau_long_173820_n18/report/bao_cao_cuoi_ky.docx` (Mục IV.3)
- `submissions/ghep_san_cau_long_173820_n18/report/SURVEY_REPORT.md` (Mục 2, 2.1, 2.2)
- `submissions/ghep_san_cau_long_173820_n18/report/survey_trai_nghiem_anonymized.csv` (`N = 18`)
- `submissions/ghep_san_cau_long_173820_n18/report/survey_nhu_cau_anonymized.csv` (`N = 15`).
**Xác nhận rà soát (173820_n18_tv1):** Đã kiểm chứng lại trực tiếp số liệu trên report/survey_trai_nghiem_anonymized.csv (N = 18, tổng điểm 77/18 = 4,28, tin cậy 71/18 = 3,94) và xác nhận chịu trách nhiệm cho phần trả lời Câu 3.
