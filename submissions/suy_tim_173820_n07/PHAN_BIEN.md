# Nhóm 07 trả lời câu hỏi phản biện

## Câu 1

**Câu hỏi:** `members` trong `submission.json` vẫn ghi dạng `<MSSV>_<mã>`: nhóm gỡ MSSV, thay bằng mã `173820_n07_tv*` và xác nhận đã rà soát toàn PR không còn MSSV/email cá nhân ở đâu khác.

**Trả lời:**
- Nhóm đã sửa mục `members` trong `submission.json` thành mã ẩn danh (không chứa MSSV cá nhân).
- Đã rà soát toàn bộ PR đảm bảo không còn mục nào đề cập tới MSSV, email cá nhân trong các tệp mã nguồn và tài liệu nộp bài công khai.
- Đường dẫn `submission.json`: [Thông tin nộp bài (submission.json)](./submission.json)

---

## Câu 2

**Câu hỏi:** README không có link video/demo: bổ sung link chạy được và chỉ rõ luồng chính trong video tương ứng với chức năng nào trong báo cáo.

**Trả lời:**
- Đã bổ sung link video demo chạy được vào README: [Hướng dẫn dự án (README.md)](./README.md)
- **Link Video Demo:** https://drive.google.com/file/d/1BPZ5Rmjiy9ox2zQ4bOZk2TMzHh3-su1g/view?usp=drive_link
- Thực hiện đối chiếu luồng chính trong video với các chức năng trong báo cáo:

### Đối chiếu luồng chính trong Video Demo (`04:24`) với chức năng trong Báo cáo

Video demo trình diễn xuyên suốt 3 vai trò (**Admin → Bệnh nhân → Bác sĩ**) trên hệ thống CardioCare v1.0, tương ứng trực tiếp với các phân hệ và kịch bản kiểm thử trong báo cáo như sau:

| Mốc thời gian | Luồng chính trong Video Demo | Chức năng & Mục tương ứng trong Báo cáo |
| :--- | :--- | :--- |
| **00:00 – 00:44** | Mở giao diện đăng nhập, xem form đăng ký chọn vai trò RBAC (Bệnh nhân/Bác sĩ/Admin) và đăng nhập tài khoản Admin (`Minhquantran2006`). | **Quản lý tài khoản & xác thực:** Mục 1.3.3; BPC 6.1 (Hình 2.1); Use Case Hình 2.9; Hành vi Mục 2.3; API 3.6.1–3.6.2 (`/api/auth/login`, `/register`); Test Mục 4.3.1 (Bảng 4.7, Hình 4.7–4.9). |
| **00:45 – 01:14** | **Admin – Tab 6.1 (Người dùng):** Xem 13/13 tài khoản hoạt động, xử lý yêu cầu quên mật khẩu, thao tác đổi mật khẩu và khóa tài khoản. | **Quản trị người dùng:** Mục 1.3.3 (*Quản lý người dùng và phân quyền*); BPC 6.1 (Hình 2.1); Use Case Hình 2.9; Test Mục 4.3.5 (`TC_ADMIN_01..04`, Bảng 4.11, Hình 4.13–4.14). |
| **01:15 – 01:25** | **Admin – Tab 6.2 (Phân quyền RBAC):** Hiển thị và bật/tắt ma trận quyền truy cập cho Bác sĩ, Y tế, Bệnh nhân và Quản trị viên. | **Phân quyền theo vai trò (RBAC):** Mục 1.3.3 (Yêu cầu chức năng & NFR bảo mật); BPC 6.2 (Hình 2.1); Use Case Hình 2.9 (*Quản lý vai trò và quyền truy cập*). |
| **01:26 – 02:13** | **Admin – Tab 6.3 (Mẫu bệnh án):** Tạo mới và xuất bản mẫu bệnh án chuẩn `mẫuv2` (`HF-GERIATRIC-V1`), thêm trường dữ liệu và liên kết động cơ AI-CDSS. | **Quản lý mẫu bệnh án chuẩn:** BPC 6.3 (Hình 2.1); Use Case Hình 2.9 (*Quản lý danh mục dùng chung, thiết lập & phiên bản áp dụng*). |
| **02:14 – 02:22** | **Admin – Tab 6.4 & 6.5 (Audit & Backup):** Tra cứu nhật ký thao tác hệ thống (Audit Logs) và xem lịch sử/trạng thái sao lưu định kỳ (Cron Job). | **Nhật ký kiểm toán & sao lưu dữ liệu:** NFR Audit Log (Mục 1.3.3); BPC 6.4–6.5 (Hình 2.1); Use Case Hình 2.9 (*Tra cứu nhật ký hệ thống*). |
| **02:23 – 02:53** | **Bệnh nhân – Tab 5.1 & 5.4:** Xem thông báo nhắc lịch/cảnh báo; nhập sinh hiệu (67,2 kg, HA 130/80, mạch 82, độ phù, triệu chứng) gửi sang Bác sĩ; đặt lịch tái khám (15/12/2026). | **Theo dõi chỉ số sức khỏe & lịch khám:** Mục 1.3.3; BPC 5.1 & 5.4 (Hình 2.1); Use Case Hình 2.8; Luồng 1 (Mục 3.5.1, Hình 3.4); API 3.6.3 (`POST /vitals`); Test Mục 4.3.2 (Bảng 4.8, Hình 4.10). |
| **02:54 – 03:17** | **Bệnh nhân – Tab 5.3 & 5.4:** Xem kế hoạch điều trị, đơn thuốc (`Furosemide`, `Empagliflozin`, `Bisoprolol`) và bấm **Xác nhận uống thuốc** gửi nhật ký tới Bác sĩ. | **Hỗ trợ bệnh nhân ngoại trú:** Mục 1.3.1; BPC 5.3–5.4 (Hình 2.1); Use Case Hình 2.8 (*Xem kế hoạch điều trị, nhận thông báo & nhắc thuốc*). |
| **03:18 – 03:33** | **Bác sĩ – Phân hệ 01 (Hồ sơ & Lượt khám):** Xem danh sách bệnh nhân suy tim (`HFrEF`, `LVEF 35%`, `NYHA II`), nhận sinh hiệu mới của `BN-2026-3838`, bấm **Xác nhận lịch này** và **Mở lượt khám**. | **Quản lý hồ sơ bệnh án & lượt khám:** Mục 1.3.3; BPC 1.1–1.3 (Hình 2.1); Use Case Hình 2.4; Hành vi quản lý lịch khám (Mục 2.3). |
| **03:34 – 03:56** | **Bác sĩ – Doctor Dashboard chi tiết (1.3–1.4):** Xem cảnh báo sinh hiệu & xác nhận uống thuốc (`cadiocare_shared_alerts`); chọn mẫu bệnh án `mẫuv2` vừa tạo từ Admin để ghi nhận thông tin khám (LVEF, NYHA, Frailty). | **Theo dõi sinh hiệu, xử lý cảnh báo & cập nhật khám:** Mục 1.3.3; BPC 1.4 & 6.3 (Hình 2.1); Luồng 2 (Mục 3.5.2, Hình 3.5); API 3.6.4 (`PUT /alerts/{id}/acknowledge`); Test Mục 4.3.3 (Bảng 4.9, Hình 4.11). |
| **03:57 – 04:24** | **Bác sĩ – Phân hệ 02 (ETL Pipeline):** Theo dõi trạng thái kết nối mô phỏng `HIS/EMR` (HL7/FHIR R4), `LIS` (HL7 v2.5), `PACS/RIS` (DICOMweb) và bảng **Ingestion Log** chuẩn hóa 211 biến `snake_case`. | **Tiếp nhận & tiền xử lý dữ liệu:** BPC Nhánh 2 (2.1–2.5, Hình 2.1); Use Case Hình 2.5; Kiến trúc Tầng 2 (Mục 3.1–3.2); API 3.6.5 (`POST /etl/normalize`); Test Mục 4.3.4 (`TC_DOCTOR_01`, Bảng 4.10, Hình 4.12). |

#### Nhận xét đối chiếu luồng dữ liệu & phạm vi triển khai
- **Chuỗi liên thông 3 vai trò:** Admin tạo mẫu bệnh án `mẫuv2` (**6.3**) → Bệnh nhân gửi sinh hiệu, đặt lịch, xác nhận uống thuốc (**5.1, 5.3**) → Bác sĩ xác nhận lịch, tiếp nhận cảnh báo và mở đúng mẫu `mẫuv2` để ghi nhận khám (**1.2–1.4**), đồng thời theo dõi luồng ETL (**2.1–2.5**).
- **Cơ chế lưu trữ thực tế:** Đúng với **Mục 3.2 & 3.5**, xác thực tài khoản kết nối PostgreSQL, còn sinh hiệu, cảnh báo, lịch hẹn và nhật ký đồng bộ trên giao diện qua `cadiocareStorage.ts` (`LocalStorage`).
- **Phần mô phỏng / định hướng tương lai:** Kết nối **HIS/LIS/PACS**, chuẩn hóa 211 biến ETL và chuỗi 4 mô hình **AI-CDSS** (BPC Nhánh 3, Hình 2.6) mới dừng ở mức giao diện/API mô phỏng — nhất quán với giới hạn nêu tại **Mục 3.2, 3.3, 4.5 và 5.2.3**.

---

## Câu 3

**Đề bài:** PR cũ #67 còn mở song song với #98: nhóm xác nhận #98 là bản chính thức duy nhất và nêu khác biệt chính so với bản cũ.

**Trả lời:**
- Nhóm đã đóng **PR #67**. **PR #98** là bản chính thức duy nhất của nhóm.
- So sánh những điểm khác biệt của PR #67 và PR #98:

### Tổng hợp các cải tiến của PR #98 so với PR #67

#### 1. Hoàn thiện tài liệu dự án
- Bổ sung và hoàn thiện bộ tài liệu kỹ thuật, bao gồm SRS, RTM, C4, UML, ERD và đặc tả API.
- Bổ sung tài liệu hướng dẫn sử dụng sản phẩm.
- Bổ sung báo cáo kiểm thử và đánh giá hệ thống.
- Bổ sung báo cáo đánh giá việc sử dụng AI (`report/AI_EVALUATION_REPORT.md`) và tệp khai báo sử dụng AI (`AI_USAGE.md`).
- Bổ sung báo cáo bảo mật (`report/SECURITY_REPORT.md`).

#### 2. Bổ sung tài liệu đánh giá và phản biện
- Bổ sung tài liệu review chéo từ nhóm N12 (`report/Review-cheo-N12.md`).
- Bổ sung tài liệu review chéo từ nhóm N27 (`report/Review-cheo-N27.md`).
- Tổng hợp các nội dung đánh giá, nhận xét và phản biện liên quan đến sản phẩm (`PHAN_BIEN.md`).

#### 3. Hoàn thiện sản phẩm và hồ sơ nộp bài
- Bổ sung báo cáo dự án dưới định dạng PDF.
- Bổ sung slide thuyết trình.
- Cập nhật `README.md` và thông tin trong `submission.json`.
- Tiếp tục hoàn thiện, sắp xếp cấu trúc thư mục tài liệu và mã nguồn.

#### 4. Tổng kết
So với PR #67, PR #98 là phiên bản được bổ sung và hoàn thiện hơn về hồ sơ tài liệu, kiểm thử, đánh giá, hướng dẫn sử dụng và minh chứng sản phẩm. Các cập nhật này giúp hồ sơ dự án CardioCare đầy đủ hơn, hỗ trợ việc đánh giá sản phẩm và đáp ứng các yêu cầu nộp bài của học phần.

---

- **Hoàn thành phản biện:** 22/12/2026
- **Thực hiện phản biện:** Nhóm 07 (`173820_n07`)
