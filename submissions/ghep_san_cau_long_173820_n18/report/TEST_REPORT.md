# Báo cáo Kiểm thử Hệ thống (`TEST_REPORT.md`)

> Tài liệu kiểm chứng thực tế cho `src/tests/` (phục vụ Nhận xét 3 của giảng viên — bổ sung test tranh chỗ cuối & phân quyền, và Câu 4, Câu 5, Câu 8 trong `KTPMUD_Danh_Gia_Cuoi_Ky_Do_An_v2.0.0`).

## 1. Tổng quan bộ kiểm thử tự động trong `src/tests/`

Bộ kiểm thử nằm tại `submissions/ghep_san_cau_long_173820_n18/src/tests/`, gồm:
1. **Unit tests thuần Python (không phụ thuộc FastAPI/SQLAlchemy):**
   - `tests/test_rules.py` (15 ca test): Luật thời gian `UTC+7`, tìm kiếm không dấu, parse trình độ, chuẩn hóa SĐT/email/username, che định danh `mask_identifier`, sinh/băm/kiểm tra OTP, tính điểm uy tín & nhãn, trạng thái kèo, cửa sổ khóa sửa 2 giờ (`FR-06`), chính sách hoàn cọc.
   - `tests/test_legacy_migration.py` (5 ca test): Phát hiện CSDL 3 bảng cũ, tự động sao lưu `.bak`, chuyển đổi người dùng/sân/booking và xử lý trường hợp chủ kèo tự đặt kèo của mình.
   - `tests/test_ratelimit.py` (6 ca test): Cửa sổ trượt giới hạn đăng nhập sai `FailureLimiter`, mở khóa khi hết hạn, độc lập theo key, reset khi đăng nhập đúng.
2. **Integration & Security & Concurrency tests (`tests/test_api.py` — 24 hàm test):**
   - Kiểm thử toàn bộ API qua `fastapi.testclient.TestClient` với CSDL SQLite cô lập (`conftest.py`), bao gồm **kiểm thử tranh chỗ cuối đa luồng** (`test_no_overbooking_under_concurrency`) và **kiểm thử phân quyền RBAC + riêng tư SĐT**.

## 2. Kết quả chạy kiểm thử đã quan sát trực tiếp

### 2.1. Kết quả `unittest` (đã chạy trực tiếp ngày 16/12/2026)

Lệnh chạy tại `submissions/ghep_san_cau_long_173820_n18/src/`:

```powershell
python -m unittest tests.test_rules tests.test_legacy_migration tests.test_ratelimit -v
```

Kết quả quan sát thực tế: **`Ran 26 tests in 0.141s — OK` (26/26 PASS, 0 lỗi, 0 skip).**

| Tệp kiểm thử | Lớp test | Số ca test | Kết quả |
|---|---|---:|:---:|
| `tests/test_rules.py` | `AccountRulesTests`, `CourtRulesTests`, `ReputationTests`, `TimeAndLevelTests` | 15 | **PASS (15/15)** |
| `tests/test_legacy_migration.py` | `LegacyMigrationTests` | 5 | **PASS (5/5)** |
| `tests/test_ratelimit.py` | `FailureLimiterTests` | 6 | **PASS (6/6)** |
| **Tổng cộng unit test thuần Python** | | **26** | **PASS (26/26)** |

### 2.2. Kiểm thử tích hợp API (`tests/test_api.py`)

> **Trạng thái môi trường cục bộ:** Máy chấm hiện tại đang kiểm tra chưa cài các gói trong `src/requirements.txt` (`fastapi`, `httpx`, `pytest`, `sqlalchemy`, `bcrypt`, `PyJWT`), nên `pytest` chưa chạy trực tiếp trong phiên kiểm tra này. Trước khi nộp bản cuối trên PR, nhóm chạy `pip install -r requirements.txt && pytest -v` trong môi trường ảo `.venv` và ghi nhận log kết quả thực tế vào phần bên dưới.

Danh sách 24 hàm kiểm thử đã cài đặt trong `src/tests/test_api.py` (đặc biệt nhấn mạnh **tranh slot cuối** và **phân quyền** theo yêu cầu giảng viên):

| Nhóm kiểm thử | Hàm test trong `src/tests/test_api.py` | Điều kiện kiểm chứng chính |
|---|---|---|
| **Chống Overbooking (Tranh slot cuối)** | `test_no_overbooking_under_concurrency` *(dòng 333–359)* | Tạo 1 kèo có `tong_slot=3`, đồng bộ **12 luồng** bằng `threading.Barrier(12)` gọi `services.create_booking` cùng thời điểm → kỳ vọng đúng **3** luồng thành công (`"ok"`), **9** luồng nhận `409 Conflict` (*"Đã kín chỗ!"*), `slot_trong == 0` và chỉ có đúng 3 bản ghi booking được tạo. |
| **Phân quyền (RBAC)** | `test_unverified_host_cannot_create_court`, `test_player_cannot_create_court`, `test_admin_lock_and_unlock_user`, `test_cannot_lock_admin`, `test_player_can_request_host_role_and_admin_verifies`, `test_booking_rules`, `test_close_reopen_and_cancel_court`, `test_edit_court_rules` | `player` hoặc `host` chưa xác thực tạo kèo bị chặn `403`; `player` vào `/api/admin/stats` bị `403`; `player` duyệt/đóng/sửa kèo người khác bị `403`; `admin` đặt sân bị `403`; không tự đăng ký được `role=admin` (`400`); tài khoản bị khóa bị chặn cả JWT đang giữ (`403`); không khóa được tài khoản `admin` (`400`). |
| **Riêng tư SĐT (`NFR-04`)** | `test_profile_update_and_privacy`, `test_booking_approve_flow_and_phone_privacy` | Khách chưa đăng nhập gọi `/api/users/{id}` nhận `401`; hồ sơ công khai không có `phone`/`email`; trước khi duyệt, Player không thấy `host_phone` và Host không thấy `player.phone`; sau khi Host duyệt (`approved`), SĐT lộ hai chiều; khách vãng lai không bao giờ thấy `host_phone`. |
| **Đăng ký, OTP & Chống dò mật khẩu** | `test_health_meta_and_websocket`, `test_register_validation`, `test_otp_flow_and_login_gate`, `test_duplicate_username_phone_rejected`, `test_login_rate_limit_blocks_after_five_failures`, `test_forgot_and_reset_password_flow`, `test_forgot_password_edge_cases`, `test_change_password` | Kiểm tra `/api/health`, `/api/meta`, WebSocket `/ws`; chặn đăng nhập khi chưa xác thực OTP (`403 OTP_REQUIRED`); sai mật khẩu 5 lần bị khóa `429`; OTP quên mật khẩu chỉ dùng 1 lần. |
| **Tìm kiếm, Cọc, Sửa/Hủy & Nhắc lịch** | `test_create_court_validation`, `test_search_and_filters`, `test_reject_restores_slot_and_refunds_deposit`, `test_player_cancel_restores_slot_and_refunds`, `test_level_mismatch_is_flagged_but_allowed`, `test_edit_blocked_within_two_hours`, `test_host_is_notified_of_new_request`, `test_scheduler_sends_reminder_once` | Lọc không dấu, ngày, giờ, trình độ, giá; từ chối hoặc hủy trả lại `slot_trong` và hoàn cọc (`refunded`); khóa sửa kèo khi còn < 2 giờ; tác vụ định kỳ gửi nhắc lịch đúng 1 lần (`reminded >= 2` lần 1, `0` lần 2). |
| **Đánh giá chéo & Báo cáo** | `test_cross_review_and_reputation`, `test_no_show_marks_player_with_warning`, `test_review_locked_until_match_ends_and_only_for_participants`, `test_finished_match_unlocks_review_prompt`, `test_report_and_resolution_flow` | Khóa đánh giá trước khi trận kết thúc (`400`), người ngoài bị chặn (`403`), chống đánh giá 2 lần (`409`), tính nhãn `"Uy tín"` và cảnh báo `"bùng kèo"`; xử lý báo cáo vi phạm (`resolved` → hủy kèo + khóa tài khoản). |

## 3. Kiểm thử thủ công & triển khai thực tế (`TC-01` → `TC-07`)

| Mã Test | Kịch bản kiểm thử | Thao tác / Dữ liệu kiểm thử | Kết quả mong đợi | Ghi chú nguồn kiểm chứng |
|---|---|---|---|---|
| **TC-01** | Đăng ký & Đăng nhập | Đăng ký mới hoặc đăng nhập tài khoản demo (`thao`/`123456`, `host_hung`/`123456`) | Cấp JWT hợp lệ, chuyển hướng vào giao diện chính đúng vai trò | Báo cáo cũ + `seed.py` |
| **TC-02** | Tìm kiếm & Lọc danh sách sân | Lọc quận `"Hai Bà Trưng"` hoặc theo ngày/trình độ | Trả về đúng danh sách kèo khớp điều kiện (vd. Sân cầu lông Bách Khoa) | Báo cáo cũ + `routers/courts.py` |
| **TC-03** | Bản đồ tương tác | Bấm `"Vị trí của tôi"` hoặc chọn ghim sân trên bản đồ Leaflet | Định vị bản đồ và hiển thị thông tin ca đánh tương ứng | Báo cáo cũ + `frontend/main.js` |
| **TC-04** | Đăng ký ghép sân & trừ slot | Bấm `"Xin ghép sân"` trên ca còn chỗ trống | Tạo Booking `pending`, `slot_trong` giảm đúng số lượng đặt | Báo cáo cũ + `services.create_booking` |
| **TC-05** | Tương thích đa thiết bị | Mở `https://eclectic-eclair-a19237.netlify.app/` trên điện thoại | Giao diện co giãn chuẩn Mobile-First, gọi API Render ổn định | Báo cáo cũ + `frontend/style.css` |
| **TC-06** | Hai người tranh slot cuối | Gửi 2 yêu cầu song song vào ca chỉ còn 1 slot trống | 1 yêu cầu giữ được slot (`200`), yêu cầu sau bị từ chối (`409 "Đã kín chỗ!"`) | `test_no_overbooking_under_concurrency` |
| **TC-07** | Phân quyền & Ẩn SĐT | `player` thử gọi API tạo kèo/duyệt đơn/quản trị; kiểm tra SĐT trước và sau duyệt | Mọi thao tác trái quyền trả `403`; SĐT chỉ hiển thị sau khi Booking được duyệt | `test_player_cannot_create_court`, `test_booking_approve_flow_and_phone_privacy`, `test_admin_lock_and_unlock_user` |

## 4. Kết quả kiểm tra cấu trúc nộp bài (CI Validator)

Lệnh: `python scripts/validate_submission.py submissions/ghep_san_cau_long_173820_n18`  
Kết quả: **`[PASSED] Nộp bài hợp lệ.`**
