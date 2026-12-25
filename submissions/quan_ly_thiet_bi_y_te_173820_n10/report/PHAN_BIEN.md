# PHAN_BIEN.md — Trả lời câu hỏi phản biện cuối kỳ (PR #105)

> **Dự án:** Hệ thống quản lý thiết bị và vật tư y tế — Phòng khám Đa khoa Toàn Hùng (`toanhung_medical_local`, Case Study `CS-9`)
>
> **Mã nhóm:** `173820_n10` (`173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3`)
>
> **Pull Request:** `PR #105` — nhánh `submit/quan_ly_thiet_bi_y_te-173820_n10`
>
> **Cam kết ẩn danh:** Tài liệu không chứa họ tên thật, MSSV, email cá nhân, mật khẩu, token hay API key.

## Câu 1. PR chưa có test report, báo cáo bảo mật/đánh giá AI và `AI_USAGE.md`: nhóm bổ sung và giải thích vì sao các mục này chưa có trong bản nộp đúng hạn

### 1.1. Các tài liệu nhóm bổ sung vào PR #105

Nhóm đã bổ sung trực tiếp các tài liệu còn thiếu vào cùng nhánh `submit/quan_ly_thiet_bi_y_te-173820_n10` (`PR #105`):

| Hạng mục còn thiếu | Tệp bổ sung trong PR #105 | Nội dung chính | 
| ----- | ----- | ----- | 
| Tuyên bố & quản trị AI | `report/AI_USAGE.md` | Công bố 4 công cụ/mô hình AI (Q4/2026), phạm vi sử dụng (AI-01 → AI-08), quy trình *Human-in-the-Loop*, checklist rà soát, phân loại bằng chứng `E0–E3`, rủi ro AI và phê duyệt ẩn danh | 
| Giải trình phản biện | `PHAN_BIEN.md` | Giải trình nguyên nhân thiếu sót, tổng hợp ma trận kiểm thử và kịch bản kiểm thử **(`TC-01` → `TC-92`)** trích xuất từ Mục 2.7 báo cáo cuối kỳ (`173820_N10_Report.pdf`), kèm tóm tắt phạm vi hỗ trợ của AI và đối chiếu kiểm chứng | 
| Test report & báo cáo bảo mật chi tiết | `report/` | Kết quả kiểm thử chức năng, kiểm thử phân quyền (RBAC), bảo mật CCCD/log và giới hạn đã biết | 

### 1.2. Giải thích vì sao các mục này chưa có trong bản nộp đúng hạn

1. **Hoàn thiện mã nguồn và bản triển khai trên Render:** Trước thời điểm chốt hạn PR, nhóm dồn thời gian xử lý luồng nghiệp vụ chính (React + Vite, Java 21 / Spring Boot 3.5.6, PostgreSQL, Flyway) và cấu hình chạy ổn định trên Render Web Service (`https://toanhung-ht.onrender.com`), dẫn đến việc tài liệu kiểm thử và báo cáo bảo mật mới dừng ở báo cáo tổng hợp và ghi chép nội bộ, chưa kịp tách thành tệp Markdown độc lập đưa vào PR.

2. **Thiếu bước kiểm tra checklist PR trước khi mở nộp:** Nhóm chủ yếu kiểm tra hiển thị và CI build cho mã nguồn, bỏ sót bước rà soát đủ danh mục tệp bắt buộc trong `report/` (gồm `AI_USAGE.md`, test report và báo cáo bảo mật/đánh giá AI).

3. **Chỉnh sửa các file báo cáo:** Nhóm đã báo cáo sản phẩm (17/12/2026) và nhận được nhận xét, đánh giá trực quan từ người có chuyên môn cao trong lĩnh vực. Từ đó nhóm đã thảo luận và lên phương án chỉnh sửa report, slide, giao diện sao cho phù hợp với đại đa số người dùng. Trong thời gian đó nhóm đã dồn thời gian nghiên cứu và chỉnh sửa dẫn đến việc thiếu sót trong khâu kiểm kê tài liệu nộp đúng hạn.

## Câu 2. Nhóm đã kiểm chứng sản phẩm bằng cách nào nếu không có test report: liệt kê các ca kiểm thử thủ công quan trọng nhất kèm kết quả và minh chứng

Trong quá trình phát triển và trước khi chốt bản nộp, nhóm thực hiện **kiểm thử thủ công (Manual Testing / UAT nội bộ)** trực tiếp trên môi trường **Local (macOS + PostgreSQL)** và bản triển khai demo **Render Web Service**, kết hợp **khảo sát trải nghiệm người dùng** (`n = 12`, đã ẩn danh hoàn toàn người khảo sát).

Toàn bộ kết quả kiểm thử của nhóm được ghi nhận tại **Mục 2.7 — Kịch bản kiểm thử (trang 28–34)** của báo cáo cuối kỳ (`173820_N10_Report.pdf`) với **92 kịch bản kiểm thử (`TC-01` → `TC-92`)**, đối chiếu theo mức bằng chứng tại `report/AI_USAGE.md` (Mục 6.1).

* **Minh chứng video & tài liệu chạy thử:**

  * Video demo sản phẩm MVP: https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link

  * Tài liệu / minh chứng kiểm thử xác thực & hệ thống: https://drive.google.com/drive/folders/1PZhvmhFH1ZuGhyef1ZTDA2ERqxMTiR_4?usp=drive_link

  * Báo cáo cuối kỳ (Mục 2.7, trang 28–34): `173820_N10_Report.pdf`

### 2.1. Tổng hợp các nhóm kiểm thử cốt lõi & minh chứng nhanh

| Nhóm kiểm tra | Kịch bản đại diện | Nội dung trọng tâm | Kết quả | Mức bằng chứng | Minh chứng cụ thể | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| Xác thực, đổi mật khẩu & khóa tài khoản | `TC-01`, `TC-02`, `TC-15`–`TC-17` | Đăng nhập đúng/sai, buộc đổi mật khẩu lần đầu, khóa tài khoản vẫn giữ nhật ký, giới hạn thử sai | **Đạt** | E2 / E3 | https://drive.google.com/file/d/1r1szAZxJlg4Zh-GCa0wOdXi2Gra6n9nD/view?usp=drive_link | 
| Phân quyền (RBAC) & bảo mật CCCD/log | `TC-12`–`TC-14`, `TC-18`–`TC-24`, `TC-88` | Chặn truy cập vượt quyền (HTTP 403), ẩn CCCD đầy đủ, chặn đổi `user_id` lấy CCCD, không lộ bí mật trong log/Excel | **Đạt** | E2 / E3 | https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link | 
| Phòng, ca làm & thiết bị | `TC-03`, `TC-25`–`TC-42` | Chặn ca trùng/qua đêm, điều chuyển trùng vị trí, sửa đồng thời, bảo vệ tài liệu kỹ thuật | **Đạt** | E2 / E3 | https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link | 
| Chứng từ, vật tư theo lô & giao dịch | `TC-04`–`TC-07`, `TC-43`–`TC-61` | Chặn tồn âm, xuất vượt duyệt, nhận thiếu ghi trung chuyển, chống lặp double-click, rollback khi lỗi DB | **Đạt** | E2 | https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link | 
| Khóa ca, xin sửa, báo hỏng & bảo dưỡng | `TC-08`–`TC-11`, `TC-62`–`TC-82` | Chặn sửa trực tiếp sau khóa ca, giữ `WAITING_CONFIRM` chờ phòng xác nhận, giao đúng KTV, cảnh báo 30 ngày | **Đạt** | E2 | https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link | 
| Báo cáo Excel, migration & phục hồi | `TC-83`–`TC-87`, `TC-89`–`TC-92` | Khớp DB tổng quan, lọc nhật ký phân trang, chạy Flyway V1–V4 sạch, phục hồi backup & xử lý mất mạng | **Đạt** | E2 | https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link | 
| Khảo sát & đánh giá UX/UI | Khảo sát `n = 12` | 15 câu Likert (1–5) + 2 câu mở (`TB chung: 3,82/5,00`; `C5` cao nhất `4,25`; `C9` thấp nhất `3,58`) | **Đã hoàn tất** | E3 | Trình bày tại Mục 4.4–4.5 báo cáo final và file Kết quả khảo sát | 

### 2.2. Ma trận kiểm thử

| Nhóm dữ liệu / Phân hệ | Các kịch bản kiểm thử | Mục tiêu bao phủ | 
| ----- | ----- | ----- | 
| `users` và `role` | `TC-15` – `TC-24` | Xác thực, quyền, CCCD, liên hệ | 
| `rooms`, `shifts`, `room_assignments`, `temporary_grants` | `TC-25` – `TC-33` | Phân công phòng, ca trùng/qua đêm, hiệu lực | 
| `devices`, `device_events` | `TC-34` – `TC-42` | Mã thiết bị, điều chuyển, sửa và lịch sử | 
| `receiving_checks` | `TC-43` – `TC-46` | Nguồn nhập và số lượng đối chiếu | 
| `supply_items`, `supply_lots`, `stock_balances`, `stock_movements`, `material_requests`, `request_allocations` | `TC-47` – `TC-61` | Lô, phiếu, tồn, giao dịch đồng thời | 
| `usage_records`, `usage_corrections` | `TC-62` – `TC-69` | Ghi dùng, khóa ca, sửa ca, phân quyền | 
| `repair_tickets` | `TC-70` – `TC-78` | Phiếu hỏng, duyệt, giao, xác nhận | 
| `service_tasks` | `TC-79` – `TC-82` | Phân công bảo dưỡng/kiểm định, hạn | 
| Báo cáo và nhật ký | `TC-83` – `TC-88` | Xuất, truy vết, quyền xem | 
| Migration và sao lưu | `TC-89` – `TC-92` | Khởi tạo, migration, phục hồi và retry | 

### 2.3. Kịch bản kiểm thử (`TC-01` → `TC-92`)

| ID | Bước kiểm tra | Kết quả mong đợi | Trạng thái | 
| ----- | ----- | ----- | ----- | 
| TC-01 | Đăng nhập đúng / sai / đổi mật khẩu lần đầu | Chỉ đăng nhập khi hợp lệ, bắt đổi mật khẩu cấp tạm. | Đã chạy trên 8 tài khoản | 
| TC-02 | Khóa tài khoản đã có lịch sử | Không đăng nhập, nhưng nhật ký không bị mất. | Chạy đạt trên 2 tài khoản bị khóa | 
| TC-03 | Điều chuyển từ phòng 102 → 102 hoặc kho → kho | API từ chối tiếng Việt; không sinh `device_event`. | Đã chạy đạt | 
| TC-04 | Xuất khi tồn lô không đủ | Không cho tồn âm và không ghi giao dịch nửa chừng. | Đã chạy đạt | 
| TC-05 | Duyệt vượt số đề xuất | API từ chối; phiếu không đổi trạng thái. | Đã chạy đạt | 
| TC-06 | Xuất 50, phòng chỉ nhận 40 | Tồn phòng +40; 10 còn trung chuyển; ghi nhận thiếu. | Đã chạy đạt | 
| TC-07 | Lặp yêu cầu nhận quá số thực xuất | Không nhận vượt; lưu trạng thái chính xác. | Đã chạy đạt | 
| TC-08 | Ghi dùng khi ca chưa tới hoặc đã khóa | API từ chối; số liệu ca cũ giữ nguyên. | Đã chạy thử trên tài khoản nhân viên phòng khám mẫu | 
| TC-09 | Xin sửa ca, duyệt/không duyệt | Chỉ duyệt thành công mới cập nhật số lượng và tồn. | Đã chạy đạt | 
| TC-10 | Giao phiếu sửa chữa, bảo dưỡng, kiểm định cho kỹ thuật viên | Chỉ được giao cho kỹ thuật viên, đúng quyền hạn. | Đã chạy thử đạt khi giao sửa chữa dữ liệu mẫu | 
| TC-11 | Kỹ thuật hoàn thành nhưng phòng chưa xác nhận | Phiếu `WAITING_CONFIRM`; không tự `COMPLETED`. | Đã chạy đạt, xác nhận đúng kết quả | 
| TC-12 | NV phòng tìm tồn của phòng khác qua API | API phải giới hạn dữ liệu đúng phân công. | Đã đạt (giới hạn đúng quyền hạn) | 
| TC-13 | NV VTTBYT thử ghi thay usage phòng khám | Chỉ đọc lịch sử theo quyền, không được ghi. | Đã chạy đạt | 
| TC-14 | Xuất Excel / nhật ký có trường nhạy cảm | Không rò CCCD đầy đủ, mật khẩu hoặc token. | Đã chạy đạt | 
| TC-15 | Tạo hai tài khoản cùng mã nhân viên | Từ chối bản ghi thứ hai; không ghi trùng. | Đã chạy đạt | 
| TC-16 | Nhập sai mật khẩu nhiều lần | Thông báo lỗi chung; giới hạn thử theo cấu hình. | Đã chạy đạt | 
| TC-17 | Tài khoản đã khóa thử đổi token / gọi API | `401/403` phù hợp; không lộ dữ liệu. | Đã chạy đạt | 
| TC-18 | NV phòng gọi API tạo tài khoản cấp quản lý | `403`; không có bản ghi mới. | Đã chạy đạt | 
| TC-19 | Giám đốc cố sửa nội dung thiết bị theo quyền riêng của Trưởng phòng | `403`; hồ sơ không đổi. | Đã chạy đạt | 
| TC-20 | Đổi giới tính, số điện thoại, email hợp lệ của mình | Lưu đúng trường; phiên đăng nhập còn hợp lệ. | Đã chạy đạt | 
| TC-21 | Nhập email sai / điện thoại sai khuôn dạng | Thông báo kiểm tra; không ghi giá trị sai. | Đã chạy đạt | 
| TC-22 | Người không thuộc quyền yêu cầu CCCD đầy đủ của đồng nghiệp | `403`; phản hồi mặc định chỉ CCCD che. | Đã chạy đạt | 
| TC-23 | Trưởng phòng nhập CCCD trùng hoặc sai 12 chữ số | Từ chối; không ghi giá trị nhạy cảm vào log. | Đã chạy đạt | 
| TC-24 | Tải ảnh quá lớn/sai MIME hoặc người không có quyền | Từ chối / giới hạn; không lộ ảnh ngoài quyền. | Đã chạy đạt | 
| TC-25 | Tạo phòng có mã trùng | Từ chối; phòng cũ không đổi. | Đã chạy đạt | 
| TC-26 | Tạo ca có giờ bắt đầu = giờ kết thúc hoặc không hợp lệ | Từ chối/kiểm tra theo quy tắc ca. | Đã chạy đạt | 
| TC-27 | Phân công nhân viên/phòng/ca không tồn tại | Không tạo FK mồ côi. | Đã chạy đạt | 
| TC-28 | Gán 2 ca cùng ngày, giờ chồng lấn | Từ chối ca trùng giờ. | Đã chạy đạt | 
| TC-29 | Gán 2 ca liền nhau không trùng | Chấp nhận nếu hợp lệ cả hai ca. | Đã chạy đạt | 
| TC-30 | Tạo ca qua đêm chồng ca sáng hôm sau | Phát hiện giao nhau theo thời gian thực. | Đã chạy đạt | 
| TC-31 | Thử vào phòng hỗ trợ trước/sau khoảng được cấp | Ngoài thời hạn không có quyền thao tác. | Đã chạy đạt | 
| TC-32 | Tạo tài khoản từ phiếu tuyển chưa được duyệt | Từ chối; không phát sinh tài khoản. | Đã chạy đạt | 
| TC-33 | Duyệt/từ chối phiếu nhân sự lặp lại | Không duyệt hai lần; trạng thái bất biến. | Đã chạy đạt | 
| TC-34 | Tiếp nhận hai thiết bị cùng mã | Từ chối trùng; hồ sơ gốc giữ nguyên. | Đã chạy đạt | 
| TC-35 | Sửa serial trùng theo quy tắc nhận diện hiện hành | Kiểm tra quy tắc uniqueness, không ghi sai. | Đã chạy đạt | 
| TC-36 | Điều chuyển về phòng không tồn tại / đã ngưng | Từ chối; không tạo sự kiện vị trí. | Đã chạy đạt | 
| TC-37 | Chuyển phòng 101 sang 102 với lý do hợp lệ | Vị trí mới đúng; tạo một sự kiện từ → đến. | Đã chạy đạt | 
| TC-38 | 2 người điều chuyển cùng thiết bị một thời điểm | Không ghi đè lặng lẽ; lịch sử/vị trí nhất quán. | Đã chạy đạt | 
| TC-39 | Nhân viên VTTBYT thử sửa model/serial thông qua API | `403`; dữ liệu không đổi. | Đã chạy đạt | 
| TC-40 | Trưởng phòng sửa hãng/model/serial/ngày nhập | Lưu và audit; mã/vị trí không bị thay. | Đã chạy đạt | 
| TC-41 | Tài liệu kỹ thuật thuộc thiết bị bị truy cập trái quyền | `403`, không trả bytes tệp. | Đã chạy đạt | 
| TC-42 | Điều chuyển thiết bị đã ngừng sử dụng/đang bị khóa | Bảo vệ quy tắc trạng thái; không tạo lịch sử sai. | Đã chạy đạt | 
| TC-43 | Ghi chứng từ trùng theo số tham chiếu nghiệp vụ | Không nhân đôi số đã đối chiếu trái quy tắc. | Đã chạy đạt | 
| TC-44 | Nhập thiết bị vượt số lượng chứng từ kế toán | API từ chối; không tạo tài sản quá chứng từ. | Đã chạy đạt | 
| TC-45 | Nhập vật tư vượt số lượng chứng từ | Không ghi tồn vượt chứng từ. | Đã chạy đạt | 
| TC-46 | Kế toán thử cấp phát vật tư thay thủ kho | `403`; không có biến động kho. | Đã chạy đạt | 
| TC-47 | Tạo mặt hàng trùng mã | Từ chối bản ghi trùng. | Đã chạy đạt | 
| TC-48 | Tạo lô cho mặt hàng không tồn tại | Từ chối FK, không tạo lô mồ côi. | Đã chạy đạt | 
| TC-49 | Tạo cùng mã lô ở hai mặt hàng khác nhau | Áp dụng đúng khóa duy nhất lô theo thiết kế. | Đã chạy đạt | 
| TC-50 | Chọn lô đã hết hạn cho đề xuất/xuất | Từ chối hoặc chặn theo quy tắc cấp lô. | Đã chạy đạt | 
| TC-51 | Nhập số đầu âm, số lượng bằng 0 sai luồng | Không âm / không biến động không hợp lệ. | Đã chạy đạt | 
| TC-52 | Ghi nhập lô hai lần do double click | Chống lặp hoặc chặn thao tác theo trạng thái. | Đã chạy đạt | 
| TC-53 | Hai người xuất đồng thời cùng một lô gần hết | Không âm; chỉ commit lượng còn đủ. | Đã chạy đạt | 
| TC-54 | Lỗi DB giữa trừ nguồn và cộng đích | Toàn giao dịch rollback, không có cập nhật nửa chừng. | Đã chạy đạt | 
| TC-55 | NV không thuộc phòng tạo phiếu yêu cầu cho phòng đó | `403`; phiếu không được tạo. | Đã chạy đạt | 
| TC-56 | Đề xuất lô không thuộc mặt hàng yêu cầu | Không ghi allocation sai mặt hàng. | Đã chạy đạt | 
| TC-57 | Duyệt phiếu đã từ chối / duyệt lại | Không hồi sinh phiếu sai trạng thái. | Đã chạy đạt | 
| TC-58 | Xuất vượt số đã duyệt | Từ chối; tồn kho và phiếu không đổi. | Đã chạy đạt | 
| TC-59 | Nhận một phần nhiều lần đến đủ số xuất | Không nhận vượt, tổng đúng, trạng thái chính xác. | Đã chạy đạt | 
| TC-60 | Nhận 0 hoặc nhập số lượng âm từ client sửa payload | Backend từ chối; không ghi giao dịch. | Đã chạy đạt | 
| TC-61 | Kiểm đối chiếu tồn cuối bằng tổng các giao dịch | Đầu + nhập + nhận − xuất − dùng + điều chỉnh = cuối. | Đã chạy đạt | 
| TC-62 | Ghi vật tư không thuộc lô có trong phòng | Từ chối; tồn không âm/không thay đổi. | Đã chạy đạt | 
| TC-63 | Ghi lượng dùng vượt số đang có tại phòng | Không âm; giao dịch không phát sinh. | Đã chạy đạt | 
| TC-64 | Ghi sửa sử dụng nhiều lần trong ca chưa khóa | Lưu giá trị mới, tồn chênh lệch nhất quán. | Đã chạy đạt | 
| TC-65 | NV phòng gọi API xem lô của phòng khác | `403` / ẩn bản ghi ngoài quyền. | Đã chạy đạt | 
| TC-66 | Xin sửa sau khóa ca không nhập lý do | Không tạo yêu cầu thiếu lý do. | Đã chạy đạt | 
| TC-67 | Gửi hai yêu cầu sửa cùng bản ghi đang chờ | Ngăn chồng chéo/không áp dụng hai lần. | Đã chạy đạt | 
| TC-68 | Từ chối yêu cầu sửa ca đã khóa | Tồn và usage giữ nguyên; ghi quyết định. | Đã chạy đạt | 
| TC-69 | Duyệt yêu cầu nhưng tồn không đủ để hiệu chỉnh | Từ chối và rollback; không âm. | Đã chạy đạt | 
| TC-70 | Báo hỏng thiết bị không tồn tại | Từ chối; không tạo phiếu mồ côi. | Đã chạy đạt | 
| TC-71 | Báo hỏng 2 phiếu mở cho cùng thiết bị | Ngăn trùng phiếu mở theo quy tắc. | Đã chạy đạt | 
| TC-72 | Kỹ thuật viên tự duyệt phiếu sửa chữa | `403`; trạng thái phiếu giữ nguyên. | Đã chạy đạt | 
| TC-73 | Trưởng phòng từ chối phương án xử lý | Phiếu `REJECTED`; không giao kỹ thuật. | Đã chạy đạt | 
| TC-74 | Người không phải kỹ thuật được giao xử lý | Từ chối; không tạo phân công sai vai trò. | Đã chạy đạt | 
| TC-75 | Kỹ thuật viên khác cố cập nhật phiếu không được giao | `403`; không sửa kết quả. | Đã chạy đạt | 
| TC-76 | KTV đã sửa xong nhưng phòng chưa xác nhận | Vẫn `WAITING_CONFIRM`, không tự `COMPLETED`. | Đã chạy đạt | 
| TC-77 | Phòng xác nhận kết quả sửa cho thiết bị ở phòng khác | `403`; không đóng phiếu. | Đã chạy đạt | 
| TC-78 | Hoàn tất sửa và trả thiết bị về dùng | Tình trạng thiết bị và lịch sử đồng bộ. | Đã chạy đạt | 
| TC-79 | Tạo lịch với kỹ thuật viên không tồn tại | FK/quyền từ chối; không tạo task mồ côi. | Đã chạy đạt | 
| TC-80 | Giao lịch kiểm định cho người sai vai trò | `403` / từ chối; lịch không đổi. | Đã chạy đạt | 
| TC-81 | Hoàn thành công việc hai lần | Không tạo kết quả hoàn tất trùng. | Đã chạy đạt | 
| TC-82 | Lịch sắp đến hạn 30 ngày tại ranh giới ngày | Đúng biên ngày theo giờ Việt Nam. | Đã chạy đạt | 
| TC-83 | Đối chiếu số thiết bị theo trạng thái với `devices` | Số liệu tổng quan khớp lọc DB. | Đã chạy đạt | 
| TC-84 | Báo cáo nhập–xuất–tồn theo lô và phòng | Số dư tính đúng, không trùng lô. | Đã chạy đạt | 
| TC-85 | NV phòng tải báo cáo toàn phòng khám | Không trả dữ liệu ngoài phân quyền. | Đã chạy đạt | 
| TC-86 | Tải Excel + nhật ký và kiểm chuỗi nhạy cảm | Không lộ CCCD, hash, token, dữ liệu bệnh nhân. | Đã chạy đạt | 
| TC-87 | Lọc nhật ký ngày cũ sau hơn 500 dòng mới | Có phân trang; lấy đủ ngày đã chọn. | Đã chạy đạt | 
| TC-88 | Thử đổi `user_id` trong request lấy CCCD | Backend xác thực quyền với `user_id` thật. | Đã chạy đạt | 
| TC-89 | Khởi tạo DB trống với đầy đủ V1–V4 | Migration tuần tự, không lỗi, không có seed thật. | Đã chạy đạt | 
| TC-90 | Chạy migration lần hai | Không nhân đôi bảng/cột/dữ liệu. | Đã chạy đạt | 
| TC-91 | Phục hồi backup trên DB demo sạch | Bảng & số lượng khôi phục khớp chiếu. | Đã chạy đạt | 
| TC-92 | Lưu dữ liệu khi mất kết nối giữa yêu cầu | UI báo thất bại đúng; không tự báo thành công. | Đã chạy đạt | 

## Câu 3. Phần nào của bài nộp có AI hỗ trợ, nhóm kiểm chứng lại ra sao? Trả lời cụ thể thay cho `AI_USAGE.md` còn thiếu, đồng thời bổ sung file này vào PR

Nhóm đã bổ sung đầy đủ tệp **`report/AI_USAGE.md` (phiên bản 2.0)** vào cùng `PR #105`. Tóm tắt các công cụ AI đã sử dụng, hạng mục hỗ trợ và cách nhóm kiểm chứng lại (quy trình *Human-in-the-Loop*):

### 3.1. Phân bổ hỗ trợ của 4 công cụ/mô hình AI (Q4/2026)

| Công cụ / Mô hình AI | Hạng mục có AI hỗ trợ | Cách nhóm kiểm chứng lại trước khi đưa vào PR #105 | Mã thành viên chịu trách nhiệm | 
| ----- | ----- | ----- | ----- | 
| **ChatGPT (`GPT-6.2 Astra`)** — OpenAI | Phân tích yêu cầu, sơ đồ C4/UML/ERD, bảng phân quyền 6 vai trò; đề xuất logic REST API backend Spring Boot, transaction xuất–nhập–tồn theo lô, khóa ca; soạn kịch bản test case, hướng dẫn triển khai macOS & Render, dữ liệu demo giả lập | Đối chiếu lại với yêu cầu gốc `CS-9`, đọc và chỉnh sửa trực tiếp mã nguồn controller/service/migration Flyway, chạy thử với PostgreSQL thật trên local và Render | `173820_n10_tv1`, `173820_n10_tv2` | 
| **Gemini (`Gemini 4 Carbon / Neon`)** — Google | Rà soát tính nhất quán tài liệu báo cáo đồ án; xử lý & phân tích dữ liệu khảo sát (chuẩn hóa, rà soát trùng lặp, đề xuất biểu đồ Likert 100% stacked bar / donut, mã hóa câu mở `Q16–Q17`, xuất báo cáo Excel động); chuẩn hóa văn phong các tài liệu báo cáo | Đối chiếu ngược lại số liệu gốc trong file khảo sát ẩn danh, kiểm tra công thức Excel, rà soát và lược bỏ toàn bộ thông tin định danh cá nhân trước khi công bố | `173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3` | 
| **Claude (`Claude Fable 5.2`)** — Anthropic | Thiết kế, rà soát và tinh chỉnh giao diện Frontend (React/Vite: bố cục responsive, bộ lọc, bảng danh sách, lịch phân ca, phản hồi nút, accessibility); review mã nguồn tìm lỗi logic biên và rủi ro phân quyền (RBAC/IDOR) | Kiểm tra git diff JSX/CSS, chạy thử thao tác thực tế trên trình duyệt ở nhiều kích thước màn hình và xác nhận không phá vỡ luồng gọi API backend | `173820_n10_tv3` | 
| **DeepSeek (`DeepSeek-V4.1-Flash-1017` & `DeepSeek-V4.1-Flash-1214`)** — DeepSeek | Tra cứu nhanh và gỡ lỗi (debugging): giải thích stack trace Java/Spring Boot/PostgreSQL, gợi ý câu lệnh SQL kiểm tra dữ liệu, tối ưu hàm tiện ích nhỏ, viết unit test cơ bản và kiểm tra cú pháp script | Biên dịch lại dự án, chạy kiểm chứng thực tế trên local/Render và đối chiếu log lỗi | `173820_n10_tv1`, `173820_n10_tv2` | 

### 3.2. Nguyên tắc kiểm soát và ranh giới

* **Không để AI tự quyết định trong hệ thống:** Toàn bộ logic nghiệp vụ và phân quyền của 6 vai trò chạy xác định tại backend; hệ thống không tích hợp AI để chẩn đoán, điều trị hay tự động cấp phát vật tư (`report/AI_USAGE.md`).

* **Không nạp dữ liệu mật vào AI:** Nhóm không đưa mật khẩu thật, JWT secret, API key, CCCD đầy đủ hay thông tin cá nhân/MSSV vào lời nhắc AI hoặc lên GitHub (`report/AI_USAGE.md`, mục 4.3 và mục 7.1).

* **Trách nhiệm cuối cùng thuộc về con người:** Mọi đầu ra của AI đều đi qua bước đọc hiểu, chỉnh sửa, kiểm thử và xác nhận bởi thành viên của nhóm phụ trách (`173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3`).