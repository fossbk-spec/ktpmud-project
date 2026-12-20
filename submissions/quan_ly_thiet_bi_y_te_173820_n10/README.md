# Hệ thống Quản lý Thiết bị & Vật tư Y tế Toàn Hùng — quan_ly_thiet_bi_y_te_173820_n10

> Ứng dụng web nội bộ hỗ trợ Phòng khám Đa khoa Toàn Hùng số hóa toàn bộ vòng đời thiết bị y tế, quy trình bảo trì/kiểm định và quản lý xuất – nhập – tồn vật tư tiêu hao theo lô và ca trực.

## Trang web & Video demo

- **Web demo (Render):** https://toanhung-ht.onrender.com  
  *(Gói miễn phí tự ngủ sau 15 phút không truy cập — lần mở đầu tiên có thể chờ khoảng 2–3 phút. Tài khoản dùng thử xem mục 4 bên dưới.)*
- **Video demo:** [Xem video demo trên Google Drive](https://drive.google.com/file/d/1LJxjrhH9_49X0f5gYA3jOOMcQpI5h_eE/view?usp=drive_link)

## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Thay thế quy trình luân chuyển chứng từ giấy và lưu trữ Excel rời rạc tại Phòng khám Đa khoa Toàn Hùng. Hệ thống phục vụ 6 nhóm người dùng: Giám đốc, Trưởng phòng VTTBYT, Nhân viên phòng VTTBYT, Kế toán, Nhân viên kỹ thuật và Nhân viên các khoa/phòng.
- **Tính năng chính của MVP:**
  1. **Quản lý tài khoản, nhân sự & phân quyền (RBAC):** Phân lập dữ liệu cho 6 vai trò; quản lý danh mục phòng, phân ca trực, đề nghị hỗ trợ phòng tạm thời, phê duyệt tuyển dụng/nghỉ việc và mã hóa số CCCD bằng chuẩn AES-256-GCM.
  2. **Quản lý vòng đời thiết bị y tế:** Tiếp nhận thiết bị mới qua đối chiếu chứng từ của Kế toán, theo dõi hồ sơ từng cá thể (`TB-DEMO-001`), điều chuyển giữa kho và các phòng (chặn điều chuyển trùng vị trí), đính kèm tài liệu kỹ thuật và ngừng sử dụng có lưu vết.
  3. **Quản lý vật tư tiêu hao theo lô & đối soát cuối ca:** Theo dõi tồn kho theo từng lô (`LOT-DEMO-001-1`) và hạn sử dụng; quy trình cấp phát vật tư 5 bước qua kho trung chuyển (`NEW` → `PROPOSED` → `APPROVED` → `ISSUED` → `RECEIVED`); ghi tiêu hao theo ca, kiểm kê chênh lệch thực tế cuối ca và duyệt yêu cầu chỉnh sửa sau khi khóa ca.
  4. **Quản lý sự cố, bảo dưỡng & kiểm định:** Nhân viên phòng báo hỏng (có đánh dấu khẩn), Trưởng phòng VTTBYT đánh giá và điều phối kỹ thuật viên xử lý, phòng sử dụng xác nhận nghiệm thu hoàn tất; lập lịch theo dõi bảo dưỡng và kiểm định định kỳ.
  5. **Tổng quan, nhật ký & báo cáo Excel:** Dashboard hiển thị 8 chỉ số vận hành theo phạm vi quyền, nhật ký hoạt động (audit log) lọc theo ngày và hỗ trợ xuất 11 mẫu báo cáo thống kê định dạng `.xlsx`.
- **Demo:** Xem mục **Trang web & Video demo** ở đầu trang · **Ảnh chụp:** `report/screenshot-01.png`

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Phân quyền 6 vai trò & quản lý nhân sự/ca trực; quản lý hồ sơ & điều chuyển thiết bị; quản lý vật tư theo lô (cấp phát qua kho trung chuyển, ghi tiêu hao theo ca, đối soát cuối ca); quy trình báo hỏng – sửa chữa & lịch bảo dưỡng/kiểm định; dashboard 8 chỉ số, nhật ký và xuất 11 mẫu báo cáo Excel (`.xlsx`). |
| 🚧 Đang làm | Bổ sung tính năng quét mã vạch / QR code cho từng thiết bị và lô vật tư để giảm thao tác nhập liệu thủ công; tối ưu giao diện responsive trên điện thoại và máy tính bảng. |
| ⬜ Chưa làm | Tính khấu hao giá trị thiết bị tự động theo năm; gửi thông báo email tự động cho các sự cố khẩn, lịch kiểm định đến hạn và lô sắp hết hạn; xác thực hai lớp (2FA) và sao lưu dữ liệu từ xa tự động. |
| 🚫 Ngoài phạm vi | Kết nối đồng bộ trực tiếp với phần mềm quản lý bệnh viện/xét nghiệm (HIS/LIS), triển khai mô hình nhiều cơ sở và cổng thanh toán hóa đơn điện tử. |

## 3. Kiến trúc & công nghệ
```mermaid
flowchart LR
  User --> UI["React 19 SPA"] --> API["Spring Boot 3.5.6 REST API"] --> DB[(PostgreSQL 16+)]
  API --> Files["data/secure-uploads"]
```
- **Ngôn ngữ/framework:**
  - **Frontend:** React 19, React Router 7, Vite 6.
  - **Backend:** Java 21, Spring Boot 3.5.6 (Spring Web, Spring Security / JWT, Spring Validation, Spring Boot Actuator, Apache POI 5.4.1).
  - **Database & Lưu trữ:** PostgreSQL 16+ (Hibernate/JPA, Flyway SQL migration), lưu trữ tệp đính kèm nội bộ tại `data/secure-uploads` *(lưu ý: trên gói miễn phí Render, dữ liệu trong PostgreSQL bền vững, còn tệp tạm cục bộ sẽ đặt lại khi container khởi động lại)*.
- **Cấu trúc thư mục:** `src/` (mã nguồn Frontend React & Backend Spring Boot), `report/` (báo cáo phân tích thiết kế, kiến trúc C4, kịch bản kiểm thử và review chéo nhóm 37 `ReviewCheo_N37.md`), `slides/` (slide trình bày đồ án).

## 4. Cài đặt & cách sử dụng
**Yêu cầu:** Java 21 (JDK 21), Maven, Node.js 20+ (kèm npm) và PostgreSQL 16+.
```bash
git clone [https://github.com/vie-nv23/ktpmud-project.git](https://github.com/vie-nv23/ktpmud-project.git)
cd ktpmud-project/submissions/quan_ly_thiet_bi_y_te_173820_n10/src
cp .env.example .env.local     # KHÔNG commit .env.local hoặc .env thật
mvn clean install
mvn spring-boot:run            # ứng dụng chạy tại http://localhost:8080
mvn test                       # chạy bộ kiểm thử tự động
```
**Dữ liệu/tài khoản mẫu (synthetic):** Cơ sở dữ liệu Flyway khởi tạo sẵn 53 thiết bị mẫu (`TB-DEMO-001` đến `TB-DEMO-053`), 38 bản ghi tồn kho theo lô (`LOT-DEMO-001-1`), 12 phòng chức năng và 33 tài khoản nhân sự giả lập với mật khẩu mặc định `012345678900`:
- **Giám đốc:** `2026001` / `012345678900`
- **Kế toán:** `2026002` / `012345678900`
- **Trưởng phòng VTTBYT:** `2026003` / `012345678900`
- **Nhân viên phòng VTTBYT:** `2026004` / `012345678900`
- **Kỹ thuật viên:** `2026005` / `012345678900`
- **Nhân viên phòng khám:** `2026008` / `012345678900`

**Kịch bản sử dụng:**
1. *Kịch bản 1 — Cấp phát vật tư theo lô qua kho trung chuyển:* Nhân viên phòng khám (`2026008`) tạo phiếu yêu cầu vật tư → Nhân viên VTTBYT (`2026004`) đề xuất lô và số lượng → Trưởng phòng VTTBYT (`2026003`) phê duyệt → Nhân viên VTTBYT thực xuất sang trạng thái `TRANSIT` → Nhân viên phòng xác nhận số lượng thực nhận từng lô để cộng tồn phòng.
2. *Kịch bản 2 — Ghi tiêu hao theo ca & đối soát cuối ca:* Nhân viên phòng khám ghi nhận số lượng vật tư tiêu hao theo lô trong ca làm việc và nhập tồn thực tế cuối ca để hệ thống tính chênh lệch; khi ca đã khóa, nhân viên gửi yêu cầu chỉnh sửa kèm lý do để Trưởng phòng VTTBYT phê duyệt.
3. *Kịch bản 3 — Báo hỏng thiết bị & nghiệm thu sửa chữa:* Nhân viên phòng khám gửi phiếu báo hỏng (có thể đánh dấu khẩn) → Nhân viên VTTBYT đánh giá và Trưởng phòng duyệt giao cho Kỹ thuật viên (`2026005`) → Kỹ thuật viên cập nhật kết quả xử lý → Nhân viên phòng khám xác nhận thiết bị hoạt động bình thường để đóng phiếu.

## 5. Hướng phát triển Tuần 11–15
| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Hoàn thiện luồng vật tư & báo hỏng | Ghép nối phân hệ lô vật tư, ghi dùng theo ca, báo hỏng khẩn và chuẩn hóa tài liệu nộp bài | `173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3` | PR đạt CI xanh trên kho lưu trữ lớp | 🚧 |
| 12 | Nâng cấp kiểm định & báo cáo Excel | Hoàn thiện lịch bảo dưỡng/kiểm định định kỳ, nhật ký hoạt động và 11 mẫu xuất file `.xlsx` | `173820_n10_tv1`, `173820_n10_tv2` | Xuất đúng định dạng Excel theo từng phân quyền | ⬜ |
| 13 | Tích hợp quét mã QR & giao diện di động | Bổ sung tạo/quét mã QR cho thiết bị và lô vật tư; tối ưu hiển thị trên máy tính bảng/điện thoại | `173820_n10_tv2`, `173820_n10_tv3` | Tra cứu và ghi nhận nhanh bằng mã QR tại phòng | ⬜ |
| 14 | Kiểm thử toàn diện & bảo mật | Thực thi đầy đủ 14 kịch bản kiểm thử (TC-01 đến TC-14), rà soát phân quyền và sao lưu dữ liệu | `173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3` | Vượt qua toàn bộ test case nghiệp vụ và bảo mật | ⬜ |
| 15 | Nghiệm thu sản phẩm & bảo vệ đồ án | Hoàn thiện báo cáo tổng kết, cập nhật phản hồi người dùng thực tế và hoàn chỉnh slide thuyết trình | `173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3` | Hoàn tất bản demo ổn định và tài liệu bảo vệ cuối kỳ | ⬜ |

## 6. Nhóm & tuân thủ
- **Mã nhóm:** `173820_n10` · **Thành viên:** `173820_n10_tv1` – Business Analyst (BA), Tester, Tài liệu; `173820_n10_tv2` – Back-end, Tester, Tài liệu; `173820_n10_tv3` – Front-end, Tester, Tài liệu. *(Bảng đối chiếu mã thành viên ↔ họ tên ↔ MSSV được nộp riêng trong bản PDF trên MS Teams.)*
- ✅ Zero PII/PHI: toàn bộ dữ liệu là synthetic.
- **Công cụ AI đã dùng & phạm vi:** Sử dụng trợ lý AI (Codex, Claude, Gemini) để hỗ trợ chuẩn hóa tài liệu đặc tả, đối chiếu sơ đồ kiến trúc.
- **Dữ liệu lớn (>10MB):** Video demo được lưu trên Google Drive (gắn link ở đầu trang), không commit vào repository; mã nguồn, tệp migration và tài liệu báo cáo trong repo đều dưới 10MB.
