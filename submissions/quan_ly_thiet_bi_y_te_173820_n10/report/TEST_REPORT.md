# TEST_REPORT.md — Báo cáo kiểm thử hệ thống

> **Dự án:** Hệ thống quản lý thiết bị và vật tư y tế — Phòng khám Đa khoa Toàn Hùng (`toanhung_medical_local`, Case Study `CS-9`)
>
> **Mã nhóm:** `173820_n10` (`173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3`)
>
> **Pull Request:** `PR #105` — nhánh `submit/quan_ly_thiet_bi_y_te-173820_n10`
>
> **Cam kết ẩn danh & bảo mật:** Tài liệu không chứa họ tên thật, MSSV, email cá nhân, mật khẩu, JWT secret, CCCD thật hay API key.

## 1. Thông tin đợt kiểm thử (Baseline)

| Hạng mục | Thông tin ghi nhận | 
| ----- | ----- | 
| **Môi trường kiểm thử** | Local (macOS + PostgreSQL 16+) và bản triển khai demo trên **Render Web Service** (`https://toanhung-ht.onrender.com/`) | 
| **Công nghệ cốt lõi** | Frontend: React 19, React Router 7, Vite 6 · Backend: Java 21, Spring Boot 3.5.6 (Spring Security / JWT) · DB: PostgreSQL 16+, Flyway (`V1`–`V4`) · Xuất báo cáo: Apache POI 5.4.1 | 
| **Phương pháp kiểm thử** | Kiểm thử thủ công (Manual Testing / UAT nội bộ) qua giao diện web và gọi REST API; kết hợp khảo sát trải nghiệm người dùng (`n = 12`, đã ẩn danh) | 
| **Nguồn kịch bản** | Mục 2.7 — *Kịch bản kiểm thử* (trang 28–34), báo cáo cuối kỳ `173820_N10_Report.pdf` | 
| **Dữ liệu kiểm thử** | Dữ liệu mẫu giả lập (53 thiết bị demo, 38 lô vật tư demo, 33 tài khoản nhân sự mẫu thuộc 6 vai trò); không sử dụng dữ liệu bệnh nhân hay thông tin cá nhân thật | 
| **Nhân sự thực hiện** | `173820_n10_tv1` (BA / Tester), `173820_n10_tv2` (Backend / Tester), `173820_n10_tv3` (Frontend / Tester) | 
| **Thang mức bằng chứng** | Đối chiếu theo `report/AI_USAGE.md`: `E0`, `E1` (kiểm tra cục bộ), `E2` (kiểm thử tích hợp trên Spring Boot/PostgreSQL thật), `E3` (UAT / có minh chứng video và khảo sát xác nhận) | 

## 2. Minh chứng kiểm thử tổng hợp

Các minh chứng chạy thử thực tế đã được lưu trữ và dẫn chiếu kèm PR #105:

* **Video demo sản phẩm MVP (chạy các luồng nghiệp vụ chính):**
  `https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link`

* **Minh chứng kiểm thử xác thực & hệ thống:**
  https://drive.google.com/drive/folders/1PZhvmhFH1ZuGhyef1ZTDA2ERqxMTiR_4?usp=drive_link

* **Báo cáo cuối kỳ (`173820_N10_Report.pdf`):** Mục 2.7 (trang 28–34: 92 kịch bản kiểm thử), Mục 4.1.1 (trang 49–52: ảnh chụp giao diện thực tế), Mục 4.4–4.5 (trang 55–56: kết quả khảo sát `n = 12`).

* **Bản chạy demo trực tuyến:** `https://toanhung-ht.onrender.com/` *(gói miễn phí Render tự ngủ sau 15 phút không truy cập, lần mở đầu cần khoảng 2–3 phút khởi động).*

## 3. Tổng hợp chỉ số kiểm thử (Test Metrics)

| Phân hệ / Nhóm kiểm thử | Mã kịch bản | Tổng số ca | Đạt (`Pass`) | Chưa đạt (`Fail`) | Bị chặn (`Blocked`) | Mức bằng chứng chủ đạo | 
| ----- | ----- | ----- | ----- | ----- | ----- | ----- | 
| Xác thực, đổi mật khẩu, tài khoản & phân quyền cơ bản | `TC-01`, `TC-02`, `TC-15`–`TC-24` | 12 | 12 | 0 | 0 | `E2` / `E3` | 
| Phòng, ca làm, phân công & hỗ trợ tạm | `TC-25`–`TC-33` | 9 | 9 | 0 | 0 | `E2` | 
| Thiết bị, điều chuyển, lịch sử & tài liệu kỹ thuật | `TC-03`, `TC-34`–`TC-42` | 10 | 10 | 0 | 0 | `E2` / `E3` | 
| Đối chiếu chứng từ kế toán & nhập kho | `TC-43`–`TC-46` | 4 | 4 | 0 | 0 | `E2` | 
| Vật tư theo lô, tồn kho, cấp phát & giao dịch | `TC-04`–`TC-07`, `TC-47`–`TC-61` | 19 | 19 | 0 | 0 | `E2` | 
| Ghi dùng theo ca, khóa ca & xin sửa sau khóa ca | `TC-08`, `TC-09`, `TC-12`, `TC-13`, `TC-62`–`TC-69` | 12 | 12 | 0 | 0 | `E2` | 
| Báo hỏng, phê duyệt, giao kỹ thuật & xác nhận hoàn tất | `TC-10`, `TC-11`, `TC-70`–`TC-78` | 11 | 11 | 0 | 0 | `E2` / `E3` | 
| Bảo dưỡng / kiểm định định kỳ | `TC-79`–`TC-82` | 4 | 4 | 0 | 0 | `E2` | 
| Báo cáo Excel, tổng quan, nhật ký & bảo mật rò rỉ dữ liệu | `TC-14`, `TC-83`–`TC-88` | 7 | 7 | 0 | 0 | `E2` / `E3` | 
| Migration (`V1`–`V4`), sao lưu/phục hồi & mất kết nối | `TC-89`–`TC-92` | 4 | 4 | 0 | 0 | `E2` | 
| **Tổng cộng** | **`TC-01` → `TC-92`** | **92** | **92 (100%)** | **0 (0%)** | **0 (0%)** | **`E2` / `E3`** | 

> **Lưu ý:** Tỷ lệ đạt `92/92` phản ánh kết quả kiểm thử thủ công theo bộ dữ liệu mẫu demo hiện tại. Một số tình huống biên nâng cao (tải đồng thời quy mô lớn, pentest độc lập, mất điện đột ngột) nằm ngoài phạm vi kiểm thử tự động và được ghi nhận tại **Mục 7 (Giới hạn đã biết)**.

## 4. Ma trận bao phủ kiểm thử (Test Matrix)

| Nhóm dữ liệu / Bảng DB chính | Use Case / Quy tắc liên quan | Các kịch bản bao phủ | Mục tiêu bao phủ | 
| ----- | ----- | ----- | ----- | 
| `users` và `Role` enum | `UC-01`, `UC-09`, `BR-01`, `BR-07` | `TC-01`, `TC-02`, `TC-15`–`TC-24` | Đăng nhập, đổi mật khẩu tạm, khóa tài khoản giữ log, RBAC, bảo mật CCCD, ảnh đại diện | 
| `rooms`, `shifts`, `room_assignments`, `temporary_grants` | `UC-02`, `BR-07` | `TC-25`–`TC-33` | Danh mục phòng/ca, chống trùng ca/ca qua đêm, quyền hỗ trợ tạm theo thời hạn, phiếu nhân sự | 
| `devices`, `device_events` | `UC-03`, `BR-02` | `TC-03`, `TC-34`–`TC-42` | Mã thiết bị duy nhất, điều chuyển hợp lệ/chặn trùng vị trí, sửa đồng thời, bảo vệ tệp kỹ thuật | 
| `receiving_checks` | `UC-04` | `TC-43`–`TC-46` | Chống trùng chứng từ, chặn nhập vượt số chứng từ kế toán, phân quyền kế toán vs thủ kho | 
| `supply_items`, `supply_lots`, `stock_balances`, `stock_movements`, `material_requests`, `request_allocations` | `UC-05`, `BR-03`, `BR-04` | `TC-04`–`TC-07`, `TC-47`–`TC-61` | Mã lô, hạn dùng, chặn tồn âm, duyệt/xuất/nhận độc lập, trung chuyển `TRANSIT`, transaction rollback | 
| `usage_records`, `usage_corrections` | `UC-06`, `BR-05` | `TC-08`, `TC-09`, `TC-12`, `TC-13`, `TC-62`–`TC-69` | Ghi dùng trong ca, giới hạn theo phòng, khóa ca, xin sửa kèm lý do và phê duyệt | 
| `repair_tickets` | `UC-07`, `BR-06` | `TC-10`, `TC-11`, `TC-70`–`TC-78` | Báo hỏng, chống phiếu mở trùng, duyệt, giao đúng kỹ thuật viên, giữ `WAITING_CONFIRM` chờ phòng xác nhận | 
| `service_tasks` | `UC-08` | `TC-79`–`TC-82` | Phân công bảo dưỡng/kiểm định đúng vai trò, chống hoàn tất trùng, cảnh báo đến hạn 30 ngày | 
| Báo cáo & `audit_logs` | `UC-10`, `BR-07`, `BR-08` | `TC-14`, `TC-83`–`TC-88` | Khớp số liệu tổng quan, xuất Excel theo quyền, chống lộ CCCD/token/hash, phân trang nhật ký, chặn giả mạo `user_id` | 
| Flyway Migrations & Backup | Hạ tầng / Vận hành | `TC-89`–`TC-92` | Khởi tạo DB sạch `V1`–`V4`, chạy lặp migration, phục hồi backup, xử lý lỗi mất kết nối ở UI | 

## 5. Kết quả chi tiết 92 kịch bản kiểm thử (`TC-01` → `TC-92`)

| ID | Bước kiểm tra | Kết quả mong đợi | Kết quả thực tế / Trạng thái | Mức | 
| ----- | ----- | ----- | ----- | ----- | 
| `TC-01` | Đăng nhập đúng / sai / đổi mật khẩu lần đầu | Chỉ đăng nhập khi hợp lệ, bắt đổi mật khẩu cấp tạm | **Đạt** — Đã chạy trên 8 tài khoản | `E3` | 
| `TC-02` | Khóa tài khoản đã có lịch sử | Không đăng nhập, nhưng nhật ký không bị mất | **Đạt** — Chạy đạt trên 2 tài khoản bị khóa | `E3` | 
| `TC-03` | Điều chuyển từ phòng 102 → 102 hoặc kho → kho | API từ chối tiếng Việt; không sinh `device_event` | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-04` | Xuất khi tồn lô không đủ | Không cho tồn âm và không ghi giao dịch nửa chừng | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-05` | Duyệt vượt số đề xuất | API từ chối; phiếu không đổi trạng thái | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-06` | Xuất 50, phòng chỉ nhận 40 | Tồn phòng +40; 10 còn trung chuyển; ghi nhận thiếu | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-07` | Lặp yêu cầu nhận quá số thực xuất | Không nhận vượt; lưu trạng thái chính xác | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-08` | Ghi dùng khi ca chưa tới hoặc đã khóa | API từ chối; số liệu ca cũ giữ nguyên | **Đạt** — Chạy thử trên tài khoản NV phòng khám mẫu | `E2` | 
| `TC-09` | Xin sửa ca, duyệt / không duyệt | Chỉ duyệt thành công mới cập nhật số lượng và tồn | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-10` | Giao phiếu sửa chữa, bảo dưỡng, kiểm định cho KTV | Chỉ được giao cho kỹ thuật viên, đúng quyền hạn | **Đạt** — Chạy thử đạt trên dữ liệu mẫu | `E2` | 
| `TC-11` | Kỹ thuật hoàn thành nhưng phòng chưa xác nhận | Phiếu `WAITING_CONFIRM`; không tự `COMPLETED` | **Đạt** — Xác nhận đúng trạng thái | `E2` | 
| `TC-12` | NV phòng tìm tồn của phòng khác qua API | API phải giới hạn dữ liệu đúng phân công | **Đạt** — Giới hạn đúng quyền hạn | `E2` | 
| `TC-13` | NV VTTBYT thử ghi thay `usage` phòng khám | Chỉ đọc lịch sử theo quyền, không được ghi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-14` | Xuất Excel / nhật ký có trường nhạy cảm | Không rò CCCD đầy đủ, mật khẩu hoặc token | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-15` | Tạo hai tài khoản cùng mã nhân viên | Từ chối bản ghi thứ hai; không ghi trùng | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-16` | Nhập sai mật khẩu nhiều lần | Thông báo lỗi chung; giới hạn thử theo cấu hình | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-17` | Tài khoản đã khóa thử đổi token / gọi API | `401/403` phù hợp; không lộ dữ liệu | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-18` | NV phòng gọi API tạo tài khoản cấp quản lý | `403`; không có bản ghi mới | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-19` | Giám đốc cố sửa nội dung thiết bị theo quyền riêng của Trưởng phòng | `403`; hồ sơ không đổi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-20` | Đổi giới tính, số điện thoại, email hợp lệ của mình | Lưu đúng trường; phiên đăng nhập còn hợp lệ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-21` | Nhập email sai / điện thoại sai khuôn dạng | Thông báo kiểm tra; không ghi giá trị sai | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-22` | Người không thuộc quyền yêu cầu CCCD đầy đủ của đồng nghiệp | `403`; phản hồi mặc định chỉ CCCD che | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-23` | Trưởng phòng nhập CCCD trùng hoặc sai 12 chữ số | Từ chối; không ghi giá trị nhạy cảm vào log | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-24` | Tải ảnh quá lớn / sai MIME hoặc người không có quyền | Từ chối / giới hạn; không lộ ảnh ngoài quyền | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-25` | Tạo phòng có mã trùng | Từ chối; phòng cũ không đổi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-26` | Tạo ca có giờ bắt đầu = giờ kết thúc hoặc không hợp lệ | Từ chối / kiểm tra theo quy tắc ca | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-27` | Phân công nhân viên / phòng / ca không tồn tại | Không tạo FK mồ côi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-28` | Gán 2 ca cùng ngày, giờ chồng lấn | Từ chối ca trùng giờ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-29` | Gán 2 ca liền nhau không trùng | Chấp nhận nếu hợp lệ cả hai ca | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-30` | Tạo ca qua đêm chồng ca sáng hôm sau | Phát hiện giao nhau theo thời gian thực | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-31` | Thử vào phòng hỗ trợ trước / sau khoảng được cấp | Ngoài thời hạn không có quyền thao tác | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-32` | Tạo tài khoản từ phiếu tuyển chưa được duyệt | Từ chối; không phát sinh tài khoản | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-33` | Duyệt / từ chối phiếu nhân sự lặp lại | Không duyệt hai lần; trạng thái bất biến | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-34` | Tiếp nhận hai thiết bị cùng mã | Từ chối trùng; hồ sơ gốc giữ nguyên | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-35` | Sửa serial trùng theo quy tắc nhận diện hiện hành | Kiểm tra quy tắc uniqueness, không ghi sai | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-36` | Điều chuyển về phòng không tồn tại / đã ngưng | Từ chối; không tạo sự kiện vị trí | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-37` | Chuyển phòng 101 sang 102 với lý do hợp lệ | Vị trí mới đúng; tạo một sự kiện từ → đến | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-38` | 2 người điều chuyển cùng thiết bị một thời điểm | Không ghi đè lặng lẽ; lịch sử / vị trí nhất quán | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-39` | Nhân viên VTTBYT thử sửa model / serial thông qua API | `403`; dữ liệu không đổi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-40` | Trưởng phòng sửa hãng / model / serial / ngày nhập | Lưu và audit; mã / vị trí không bị thay | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-41` | Tài liệu kỹ thuật thuộc thiết bị bị truy cập trái quyền | `403`, không trả bytes tệp | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-42` | Điều chuyển thiết bị đã ngừng sử dụng / đang bị khóa | Bảo vệ quy tắc trạng thái; không tạo lịch sử sai | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-43` | Ghi chứng từ trùng theo số tham chiếu nghiệp vụ | Không nhân đôi số đã đối chiếu trái quy tắc | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-44` | Nhập thiết bị vượt số lượng chứng từ kế toán | API từ chối; không tạo tài sản quá chứng từ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-45` | Nhập vật tư vượt số lượng chứng từ | Không ghi tồn vượt chứng từ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-46` | Kế toán thử cấp phát vật tư thay thủ kho | `403`; không có biến động kho | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-47` | Tạo mặt hàng trùng mã | Từ chối bản ghi trùng | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-48` | Tạo lô cho mặt hàng không tồn tại | Từ chối FK, không tạo lô mồ côi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-49` | Tạo cùng mã lô ở hai mặt hàng khác nhau | Áp dụng đúng khóa duy nhất lô theo thiết kế | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-50` | Chọn lô đã hết hạn cho đề xuất / xuất | Từ chối hoặc chặn theo quy tắc cấp lô | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-51` | Nhập số đầu âm, số lượng bằng 0 sai luồng | Không âm / không biến động không hợp lệ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-52` | Ghi nhập lô hai lần do double click | Chống lặp hoặc chặn thao tác theo trạng thái | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-53` | Hai người xuất đồng thời cùng một lô gần hết | Không âm; chỉ commit lượng còn đủ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-54` | Lỗi DB giữa trừ nguồn và cộng đích | Toàn giao dịch rollback, không cập nhật nửa chừng | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-55` | NV không thuộc phòng tạo phiếu yêu cầu cho phòng đó | `403`; phiếu không được tạo | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-56` | Đề xuất lô không thuộc mặt hàng yêu cầu | Không ghi allocation sai mặt hàng | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-57` | Duyệt phiếu đã từ chối / duyệt lại | Không hồi sinh phiếu sai trạng thái | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-58` | Xuất vượt số đã duyệt | Từ chối; tồn kho và phiếu không đổi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-59` | Nhận một phần nhiều lần đến đủ số xuất | Không nhận vượt, tổng đúng, trạng thái chính xác | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-60` | Nhận 0 hoặc nhập số lượng âm từ client sửa payload | Backend từ chối; không ghi giao dịch | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-61` | Kiểm đối chiếu tồn cuối bằng tổng các giao dịch | $\text{Đầu} + \text{nhập} + \text{nhận} - \text{xuất} - \text{dùng} + \text{điều chỉnh} = \text{cuối}$ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-62` | Ghi vật tư không thuộc lô có trong phòng | Từ chối; tồn không âm / không thay đổi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-63` | Ghi lượng dùng vượt số đang có tại phòng | Không âm; giao dịch không phát sinh | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-64` | Ghi sửa sử dụng nhiều lần trong ca chưa khóa | Lưu giá trị mới, tồn chênh lệch nhất quán | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-65` | NV phòng gọi API xem lô của phòng khác | `403` / ẩn bản ghi ngoài quyền | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-66` | Xin sửa sau khóa ca không nhập lý do | Không tạo yêu cầu thiếu lý do | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-67` | Gửi hai yêu cầu sửa cùng bản ghi đang chờ | Ngăn chồng chéo / không áp dụng hai lần | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-68` | Từ chối yêu cầu sửa ca đã khóa | Tồn và `usage` giữ nguyên; ghi quyết định | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-69` | Duyệt yêu cầu nhưng tồn không đủ để hiệu chỉnh | Từ chối và rollback; không âm | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-70` | Báo hỏng thiết bị không tồn tại | Từ chối; không tạo phiếu mồ côi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-71` | Báo hỏng 2 phiếu mở cho cùng thiết bị | Ngăn trùng phiếu mở theo quy tắc | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-72` | Kỹ thuật viên tự duyệt phiếu sửa chữa | `403`; trạng thái phiếu giữ nguyên | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-73` | Trưởng phòng từ chối phương án xử lý | Phiếu `REJECTED`; không giao kỹ thuật | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-74` | Người không phải kỹ thuật được giao xử lý | Từ chối; không tạo phân công sai vai trò | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-75` | Kỹ thuật viên khác cố cập nhật phiếu không được giao | `403`; không sửa kết quả | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-76` | KTV đã sửa xong nhưng phòng chưa xác nhận | Vẫn `WAITING_CONFIRM`, không tự `COMPLETED` | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-77` | Phòng xác nhận kết quả sửa cho thiết bị ở phòng khác | `403`; không đóng phiếu | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-78` | Hoàn tất sửa và trả thiết bị về dùng | Tình trạng thiết bị và lịch sử đồng bộ | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-79` | Tạo lịch với kỹ thuật viên không tồn tại | FK / quyền từ chối; không tạo task mồ côi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-80` | Giao lịch kiểm định cho người sai vai trò | `403` / từ chối; lịch không đổi | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-81` | Hoàn thành công việc hai lần | Không tạo kết quả hoàn tất trùng | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-82` | Lịch sắp đến hạn 30 ngày tại ranh giới ngày | Đúng biên ngày theo giờ Việt Nam | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-83` | Đối chiếu số thiết bị theo trạng thái với `devices` | Số liệu tổng quan khớp lọc DB | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-84` | Báo cáo nhập–xuất–tồn theo lô và phòng | Số dư tính đúng, không trùng lô | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-85` | NV phòng tải báo cáo toàn phòng khám | Không trả dữ liệu ngoài phân quyền | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-86` | Tải Excel + nhật ký và kiểm chuỗi nhạy cảm | Không lộ CCCD, hash, token, dữ liệu bệnh nhân | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-87` | Lọc nhật ký ngày cũ sau hơn 500 dòng mới | Có phân trang; lấy đủ ngày đã chọn | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-88` | Thử đổi `user_id` trong request lấy CCCD | Backend xác thực quyền với `user_id` thật | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-89` | Khởi tạo DB trống với đầy đủ `V1`–`V4` | Migration tuần tự, không lỗi, không có seed thật | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-90` | Chạy migration lần hai | Không nhân đôi bảng / cột / dữ liệu | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-91` | Phục hồi backup trên DB demo sạch | Bảng & số lượng khôi phục khớp chiếu | **Đạt** — Đã chạy đạt | `E2` | 
| `TC-92` | Lưu dữ liệu khi mất kết nối giữa yêu cầu | UI báo thất bại đúng; không tự báo thành công | **Đạt** — Đã chạy đạt | `E2` | 

## 6. Kết quả khảo sát người dùng (`UAT`, `n = 12`)

Từ Mục 4.4–4.5 báo cáo cuối kỳ (`173820_N10_Report.pdf`), nhóm đã thu thập **12 phản hồi ẩn danh** (15 câu Likert thang 1–5 + 2 câu hỏi mở, tổng 180 lượt đánh giá):

* **Điểm trung bình chung:** **`3,82 / 5,00`** (Trung vị: `4,0`; Độ lệch chuẩn: `0,82`; Tỷ lệ mức 4–5 chung: **`62,8%`**).

* **Nhóm tiêu chí đạt đánh giá cao nhất:**

  * `C5. Đăng nhập & đổi mật khẩu lần đầu`: **`4,25`** (`83,3%` mức 4–5)

  * `C6. Phân quyền đúng vai trò`: **`4,00`** (`75,0%` mức 4–5)

  * `C4. Thông báo & hướng dẫn màn hình`: **`4,00`** (`58,3%` mức 4–5)

  * `C11. Tồn kho, hạn dùng & lô vật tư`: **`4,00`** (`58,3%` mức 4–5)

* **Nhóm tiêu chí cần tiếp tục cải thiện:**

  * `C9. Lịch bảo trì, kiểm định & điều chuyển`: **`3,58`** (`58,3%` mức 4–5)

  * `C13. Xin sửa dữ liệu sau khóa ca`: **`3,67`** (`50,0%` mức 4–5)

  * `C12. Yêu cầu, duyệt & nhận vật tư`: **`3,75`** (`50,0%` mức 4–5) — Các góp ý chính của khảo sát hướng về quy trình duyệt nhiều bước còn rườm rà và cần hỗ trợ nhập hàng loạt theo lô / quét mã QR.

## 7. Đánh giá bảo mật cơ bản & giới hạn đã biết

### 7.1. Kiểm tra bảo mật đã thực hiện trong bộ kịch bản

* **Phân quyền (RBAC) & chống truy cập chéo (IDOR):** Đã kiểm chứng qua `TC-12`, `TC-13`, `TC-18`, `TC-19`, `TC-22`, `TC-39`, `TC-41`, `TC-46`, `TC-55`, `TC-65`, `TC-72`, `TC-75`, `TC-77`, `TC-80`, `TC-85`, `TC-88`.

* **Bảo vệ dữ liệu định danh (CCCD) & bí mật hệ thống:** CCCD mã hóa ở DB (`AES-256-GCM` với khóa `IDENTITY_KEY`), mặc định trả bản che ở API; không rò CCCD đầy đủ, mật khẩu, hash hoặc token ra log hay tệp Excel (`TC-14`, `TC-23`, `TC-86`).

* **Kiểm soát tải tệp:** Giới hạn dung lượng/MIME và kiểm quyền truy cập tệp đính kèm (`TC-24`, `TC-41`).

### 7.2. Giới hạn đã biết

* Chưa thực hiện **kiểm thử xâm nhập (pentest) độc lập** hoặc **kiểm thử tải/hiệu năng quy mô lớn** theo cam kết SLA sản xuất.

* Bản demo triển khai trên **gói miễn phí của Render**, có độ trễ khởi động nguội (2–3 phút sau 15 phút nghỉ) và chưa cấu hình sao lưu tự động từ xa hay xác thực hai lớp (2FA).

* Chưa hỗ trợ **quét mã vạch / QR** và **gửi email cảnh báo tự động** cho phiếu khẩn, bảo dưỡng đến hạn và lô sắp hết hạn.

* Một số quy trình phê duyệt nhiều bước còn phụ thuộc vào tài khoản Trưởng phòng VTTBYT; nhóm đã ghi nhận vào hướng phát triển tại Mục 4.3 của báo cáo cuối kỳ.

## 8. Kết luận

Hệ thống quản lý thiết bị và vật tư y tế Toàn Hùng (`toanhung_medical_local`, Case Study `CS-9`) đã cơ bản hoàn tất kiểm thử thủ công đối chiếu trên **92 kịch bản (`TC-01` → `TC-92`)** với kết quả **92/92 đạt** trên dữ liệu mẫu demo, cùng **12 phản hồi khảo sát người dùng (`3,82/5,00`)**. Các luồng rủi ro cao về phân quyền 6 vai trò, bảo mật CCCD, xuất–nhập–tồn theo lô, khóa ca làm việc và vòng đời sửa chữa đều đã được xác minh trên môi trường chạy nội bộ nhóm và người dùng khảo sát.