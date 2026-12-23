**ĐẠI HỌC BÁCH KHOA HÀ NỘI | TRƯỜNG ĐIỆN – ĐIỆN TỬ**

# TÀI LIỆU HƯỚNG DẪN SỬ DỤNG HỆ THỐNG CARDIOCARE

**HỆ THỐNG QUẢN LÝ & GIÁM SÁT BỆNH NHÂN SUY TIM TẠI BỆNH VIỆN HỮU NGHỊ**

Hướng dẫn thao tác chi tiết theo 3 vai trò người dùng: Quản trị viên (Admin), Bệnh nhân ngoại trú (Patient) và Bác sĩ điều trị (Doctor), bao gồm quy trình xác thực RBAC, quản lý mẫu bệnh án động, theo dõi sinh hiệu – cảnh báo, tích hợp ETL (HL7/FHIR) và kịch bản kiểm thử đầu–cuối.

| THÔNG TIN HỆ THỐNG | CHI TIẾT TRUY CẬP & THAM CHIẾU |
|---|---|
| **Địa chỉ truy cập ứng dụng (Web)** | [https://cadiocare-75pg.vercel.app/](https://cadiocare-75pg.vercel.app/) |
| **Tên hiển thị trên giao diện** | CADIOCARE (tên đề tài báo cáo: CardioCare) |
| **Mã nguồn / Pull Request tham chiếu** | [https://github.com/fossbk-spec/ktpmud-project/pull/98](https://github.com/fossbk-spec/ktpmud-project/pull/98) |
| **Loại dữ liệu sử dụng** | Dữ liệu tổng hợp giả lập (Synthetic Data – Zero PII) |
| **Phiên bản tài liệu / Ngày ban hành** | Phiên bản 1.0 • 20/12/2026 |
| **Cơ sở đối chiếu biên soạn** | Video demo thực tế (`video_1.mp4`), tài khoản kiểm thử & Báo cáo đồ án Nhóm N07 |

| PHÂN HỆ ADMIN | PHÂN HỆ BỆNH NHÂN | PHÂN HỆ BÁC SĨ |
|---|---|---|
| Tài khoản: `minhquantran2006`<br>Quản lý người dùng, phân quyền RBAC, mẫu bệnh án (6.3), Audit Log & Backup | Tài khoản: `minhquantram`<br>Nhập sinh hiệu, đặt lịch khám, xem kết quả, xác nhận uống thuốc & thông báo | Tài khoản: `minhquantran06`<br>Theo dõi cảnh báo, xác nhận lịch hẹn, mở lượt khám theo mẫu & ETL Pipeline |

> **Đồ án môn học:** Bộ môn Kỹ thuật phần mềm ứng dụng — Khoa Điện – Điện tử — Ngành KT Điện tử – Viễn thông
> **Giảng viên hướng dẫn:** ThS. Hoàng Quang Huy
> **Nhóm thực hiện (N07):** 173820_N07_Tv1 • 173820_N07_Tv2 • 173820_N07_Tv3

---

## MỤC LỤC — CẤU TRÚC TÀI LIỆU HƯỚNG DẪN

| PHẦN | NỘI DUNG CHÍNH | ĐỐI TƯỢNG ÁP DỤNG |
|---|---|---|
| **Phần 1** | Giới thiệu chung, yêu cầu kỹ thuật, sơ đồ tổng quan & lưu ý dữ liệu | Tất cả người dùng |
| **Phần 2** | Thông tin truy cập & danh sách tài khoản kiểm thử 3 vai trò | Tất cả người dùng / Giảng viên |
| **Phần 3** | Hướng dẫn Đăng nhập, Đăng ký tài khoản mới & Quên mật khẩu | Tất cả người dùng |
| **Phần 4** | Phân hệ Quản trị Hệ thống (Admin): Tab 6.1 → 6.5 | Quản trị viên (ADMIN) |
| **Phần 5** | Phân hệ Bệnh nhân Ngoại trú (Patient Portal): Tab 5.1 → 5.4 | Bệnh nhân (PATIENT) |
| **Phần 6** | Phân hệ Bác sĩ / Lâm sàng (Doctor Dashboard): Mục 01, Chi tiết & Mục 02 (ETL) | Bác sĩ (DOCTOR) |
| **Phần 7** | Kịch bản kiểm thử đầu–cuối (End-to-End Walkthrough Checklist) | Người kiểm thử / Hội đồng |
| **Phần 8** | Xử lý sự cố thường gặp (FAQ & Troubleshooting) | Tất cả người dùng |
| **Phụ lục** | Giải thích thuật ngữ y khoa – kỹ thuật & thông tin tham chiếu | Tra cứu nhanh |

---

## PHẦN 1. GIỚI THIỆU CHUNG & CHUẨN BỊ SỬ DỤNG

### 1.1. Mục đích và phạm vi tài liệu

Tài liệu này hướng dẫn từng bước cách truy cập, thao tác và kiểm thử ứng dụng web CardioCare (hiển thị trên giao diện và tên miền là CADIOCARE), được xây dựng nhằm số hóa và tập trung hóa quy trình quản lý bệnh nhân suy tim tại Bệnh viện Hữu Nghị. Hướng dẫn bao quát trọn vẹn 3 phân hệ người dùng chính (Admin, Bệnh nhân ngoại trú và Bác sĩ điều trị) cùng luồng phối hợp liên phân hệ.

### 1.2. Yêu cầu môi trường sử dụng

- **Thiết bị:** Máy tính để bàn, laptop hoặc máy tính bảng có kết nối Internet ổn định (khuyến nghị dùng màn hình máy tính để hiển thị tối ưu bảng dữ liệu Admin/Doctor và biểu mẫu ETL).
- **Trình duyệt được hỗ trợ:** Google Chrome (≥ 110), Microsoft Edge (≥ 110), Safari (> 16), Mozilla Firefox (≥ 110) hoặc các trình duyệt nhân Chromium hiện đại.
- **Địa chỉ truy cập:** [https://cadiocare-75pg.vercel.app/](https://cadiocare-75pg.vercel.app/)
- **Công nghệ triển khai (tham chiếu báo cáo):** Frontend dùng React, Tailwind CSS, Lucide Icons; Backend dùng FastAPI, SQLAlchemy, PyJWT, bcrypt; Cơ sở dữ liệu PostgreSQL 17.

![Hình 1.1: Sơ đồ tổng quan vận hành và kết nối giữa 3 phân hệ trên hệ thống CardioCare](images/hinh-1-1-so-do-tong-quan.png)

*Hình 1.1: Sơ đồ tổng quan vận hành và kết nối giữa 3 phân hệ trên hệ thống CardioCare.*

> **LƯU Ý QUAN TRỌNG VỀ DỮ LIỆU & TRẠNG THÁI TÍCH HỢP AI-CDSS**
>
> 1. **Môi trường dữ liệu giả lập (Zero PII):** Toàn bộ hồ sơ bệnh nhân, chỉ số xét nghiệm, gói tin HL7/FHIR và tài khoản trên bản demo là dữ liệu tổng hợp giả lập. Tuyệt đối không nhập thông tin cá nhân hoặc hồ sơ y tế thật của bệnh nhân lên hệ thống.
> 2. **Trạng thái phân hệ AI-CDSS ở phiên bản hiện tại:** Giao diện, phân quyền RBAC (6.2), liên kết mẫu bệnh án (6.3) và cổng ETL chuẩn hóa 211 biến `snake_case` (Mục 02) đã được xây dựng sẵn để kết nối động cơ AI-CDSS 4 tầng (Diagnosis, Lab/Test, Treatment, MedSafety). Tuy nhiên, trong phiên bản demo hiện tại, các cảnh báo sinh hiệu và luồng kiểm tra vẫn vận hành bằng ngưỡng tham chiếu & luật kiểm tra tĩnh; việc huấn luyện và tích hợp mô hình học máy suy luận sẽ được hoàn thiện ở giai đoạn tiếp theo.
> 3. **Nguồn đối chiếu tài liệu:** Nội dung hướng dẫn được biên soạn sát theo video demo thực tế (`video_1.mp4`), thông tin tài khoản do nhóm cung cấp và báo cáo đồ án Nhóm N07.

---

## PHẦN 2. THÔNG TIN TRUY CẬP & TÀI KHOẢN KIỂM THỬ

Mở trình duyệt và truy cập [https://cadiocare-75pg.vercel.app/](https://cadiocare-75pg.vercel.app/). Hệ thống áp dụng cơ chế phân quyền theo vai trò (RBAC + JWT): sau khi đăng nhập thành công, tài khoản sẽ tự động chuyển hướng vào đúng phân hệ tương ứng. Sử dụng 3 tài khoản kiểm thử dưới đây:

**Bảng 2.1: Danh sách tài khoản kiểm thử chính thức cho 3 phân hệ**

| PHÂN HỆ / VAI TRÒ | MÃ ROLE | TÊN ĐĂNG NHẬP | MẬT KHẨU | PHẠM VI KIỂM TRA TRỌNG TÂM |
|---|---|---|---|---|
| **1. Bệnh nhân ngoại trú**<br>(Patient Portal) | `PATIENT` | `minhquantram` | `123456` | Nhập chỉ số sinh hiệu tại nhà (cân nặng, HA, nhịp tim, phù, triệu chứng), theo dõi cảnh báo quá tải dịch, đặt lịch tái khám, xem kết quả công bố, xác nhận uống thuốc và xem thông báo. |
| **2. Bác sĩ điều trị**<br>(Doctor Dashboard) | `DOCTOR` | `minhquantran06` | `123456` | Quản lý hồ sơ bệnh án, theo dõi LVEF/NYHA và hộp cảnh báo sinh hiệu mới, xác nhận lịch hẹn (1.2), mở lượt khám theo mẫu động (6.3), ghi nhận tuân thủ thuốc và giám sát luồng ETL (HL7/FHIR). |
| **3. Quản trị hệ thống**<br>(Admin Dashboard) | `ADMIN` | `minhquantran2006` | `123456` | Quản lý tài khoản & yêu cầu quên mật khẩu/đăng ký mới (6.1), cấu hình ma trận phân quyền RBAC (6.2), tạo mẫu bệnh án chuẩn động (6.3), tra cứu Nhật ký Audit (6.4) và sao lưu dữ liệu (6.5). |

> **LƯU Ý VỀ ĐĂNG NHẬP VÀ BẢO MẬT**
>
> - **Nhập chính xác ký tự:** Nên gõ đúng chữ thường theo bảng trên (`minhquantram`, `minhquantran06`, `minhquantran2006`), tránh dư khoảng trắng ở đầu hoặc cuối khi sao chép.
> - **Khóa phiên & mật khẩu mẫu:** Mật khẩu `123456` chỉ phục vụ mục đích demo/đồ án. Nếu triển khai thực tế, quản trị viên cần yêu cầu đổi mật khẩu mạnh và tuân thủ chính sách bảo mật tài khoản.
> - **Kiểm thử song song nhiều vai trò:** Để quan sát đồng bộ thời gian thực giữa Bệnh nhân – Bác sĩ – Admin, bạn có thể mở 3 cửa sổ trình duyệt khác nhau (hoặc 1 cửa sổ thường + 1 cửa sổ Ẩn danh + 1 hồ sơ trình duyệt khác).

---

## PHẦN 3. HƯỚNG DẪN ĐĂNG NHẬP, ĐĂNG KÝ & QUÊN MẬT KHẨU

Màn hình cổng vào hiển thị thương hiệu CADIOCARE kèm dòng mô tả "Hệ thống Quản lý & Giám sát Bệnh nhân Suy tim • BV Hữu Nghị". Dưới đây là hướng dẫn chi tiết cho 4 thao tác xác thực.

### 3.1. Đăng nhập hệ thống

- **B1.** Truy cập đường dẫn [https://cadiocare-75pg.vercel.app/](https://cadiocare-75pg.vercel.app/).
- **B2.** Nhập tên đăng nhập vào ô **TÊN ĐĂNG NHẬP / MÃ NHÂN VIÊN** (ví dụ: `minhquantran2006`).
- **B3.** Nhập mật khẩu tương ứng vào ô **MẬT KHẨU HỆ THỐNG**. Nếu bỏ trống, trình duyệt sẽ nhắc "Vui lòng điền vào trường này."
- **B4.** Tùy chọn: tích vào ô **Ghi nhớ phiên đăng nhập** nếu sử dụng trên thiết bị cá nhân.
- **B5.** Nhấn nút **Đăng nhập hệ thống →**. Khi hệ thống đang kiểm tra JWT, nút sẽ hiển thị trạng thái "Đang xác thực bảo mật..." rồi tự động chuyển vào Dashboard theo đúng vai trò.

### 3.2. Đăng ký tài khoản mới

Chức năng này dùng khi người dùng chưa có tài khoản trên hệ thống:

- **B1.** Tại màn hình đăng nhập, nhấn liên kết **Đăng ký ngay** ở dòng "Chưa có tài khoản trên hệ thống? Đăng ký ngay".
- **B2.** Tại mục **CHỌN VAI TRÒ HỆ THỐNG (RBAC)**, nhấn chọn 1 trong 3 vai trò: **Bệnh nhân**, **Bác sĩ** hoặc **Admin**.
- **B3.** Điền đầy đủ 4 trường bắt buộc: **TÊN ĐĂNG NHẬP**, **ĐỊA CHỈ EMAIL** (ví dụ: `nguyenvanA@example.com`), **MẬT KHẨU HỆ THỐNG** và **XÁC NHẬN MẬT KHẨU**.
- **B4.** Nhấn nút **Đăng ký tài khoản →** để gửi yêu cầu tạo tài khoản (hoặc nhấn **Đã có tài khoản? Quay lại đăng nhập** để hủy).
- **Cơ chế xét duyệt:** Yêu cầu tài khoản mới chờ kích hoạt sẽ xuất hiện trong mục quản lý của Admin (tab **6.1 Người Dùng**) để quản trị viên cấp quyền hoặc từ chối nhằm ngăn truy cập trái phép.

### 3.3. Yêu cầu hỗ trợ Quên mật khẩu

- **B1.** Tại màn hình đăng nhập, nhấn liên kết **Quên mật khẩu?** nằm ngay bên phải ô ghi nhớ phiên.
- **B2.** Thực hiện theo hướng dẫn gửi yêu cầu đặt lại mật khẩu trên biểu mẫu.
- **B3.** Yêu cầu sau khi gửi sẽ xuất hiện tại khối Yêu cầu hỗ trợ quên mật khẩu trên trang Admin (tab **6.1 Người Dùng**). Quản trị viên nhấn **Đổi mật khẩu ngay** để cấp lại mật khẩu và phản hồi cho người dùng.

### 3.4. Đăng xuất an toàn

- **Admin:** Nhấn nút đỏ **Đăng xuất hệ thống** ở góc trên bên phải thanh tiêu đề.
- **Bệnh nhân:** Nhấn nút **Đăng xuất** ở góc trên bên phải Cổng Bệnh nhân Ngoại trú.
- **Bác sĩ:** Nhấn nút biểu tượng đăng xuất ở góc trên bên phải (cạnh tên tài khoản và thông tin Khoa Tim Mạch).

---

## PHẦN 4. PHÂN HỆ QUẢN TRỊ HỆ THỐNG (ADMIN DASHBOARD)

> **ROLE:** `ADMIN` • **TÀI KHOẢN:** `minhquantran2006` / `123456`
> CADIOCARE • Trung tâm Quản trị Hệ thống (Admin) — Phân quyền RBAC & Bảo mật hệ thống dữ liệu dùng chung

Ngay sau khi đăng nhập bằng tài khoản `minhquantran2006`, màn hình hiển thị 4 thẻ tổng quan trạng thái hệ thống ở phía trên và 5 tab nghiệp vụ (6.1 đến 6.5). Ý nghĩa các thẻ chỉ số tổng quan (giá trị thay đổi theo dữ liệu thực tế):

| TỔNG TÀI KHOẢN THỰC | HL7/FHIR GATEWAY | CƠ CHẾ BẢO MẬT | AUDIT LOGS |
|---|---|---|---|
| **13 / 13**<br>Số tài khoản đang hoạt động | **Online (42ms)**<br>Trạng thái cổng tích hợp mô phỏng | **RBAC + JWT**<br>Xác thực token & phân quyền vai trò | **Đang ghi vết**<br>Bộ đếm nhật ký tăng theo thời gian thực |

### 4.1. Tab 6.1 Người Dùng — Quản lý tài khoản & yêu cầu hỗ trợ

Đây là trung tâm điều phối tài khoản của toàn bộ hệ thống, gồm 3 khu vực thao tác chính:

- **Khối Tài khoản mới đăng ký chờ Admin cấp quyền** (xuất hiện khi có yêu cầu tạo mới chờ duyệt): hiển thị họ tên, tên tài khoản, email, vai trò đề xuất (VD: `DOCTOR`) và thời gian gửi. Admin nhấn **Cấp quyền & Tạo tài khoản** để kích hoạt hoặc **Từ chối** nếu không hợp lệ.
- **Khối Yêu cầu hỗ trợ quên mật khẩu:** liệt kê người dùng cần cấp lại mật khẩu (tên, mã BN, email, SĐT, thời gian và nội dung yêu cầu). Nhấn **Đổi mật khẩu ngay** để đặt lại mật khẩu trực tiếp cho tài khoản đó.
- **Thanh công cụ tìm kiếm & lọc:** dùng ô **Tìm kiếm tài khoản, họ tên, mã BN, bác sĩ khám, email...** để tra nhanh; nhấn **Tải từ Backend** (một số phiên bản ghi **Tải BN từ Backend**) để đồng bộ lại dữ liệu mới nhất từ máy chủ; lọc theo vai trò tại dropdown **Tất cả vai trò**.

**Bảng 4.1: Mô tả các cột trong bảng quản lý tài khoản (Tab 6.1 Người Dùng)**

| CỘT DỮ LIỆU | Ý NGHĨA & THAO TÁC HỖ TRỢ |
|---|---|
| **TÀI KHOẢN & HỌ TÊN** | Hiển thị họ tên/tên tài khoản và email đăng ký (VD: BS.CKI Nguyễn Thị Lan, `minhquantran2006`, `minhquantram`...). |
| **VAI TRÒ (ROLE)** | Nhãn phân quyền màu phân biệt: `ADMIN` (tím), `DOCTOR` (xanh dương/chàm), `PATIENT` (xanh teal). |
| **KHOA / ĐƠN VỊ / MÃ BN** | Khoa công tác của bác sĩ/admin (VD: Khoa Tim Mạch, Phòng Công Nghệ Thông Tin) hoặc mã bệnh nhân. |
| **BÁC SĨ KHÁM (BN)** | Menu thả xuống cho phép Admin phân công trực tiếp bác sĩ phụ trách cho từng tài khoản bệnh nhân (VD: BS.CKII Nguyễn Văn An). |
| **TRẠNG THÁI** | Cho biết tài khoản đang ở trạng thái Hoạt động hay bị tạm khóa. |
| **THAO TÁC** | **Đổi mật khẩu** (đặt lại mật khẩu) và **Khóa tài khoản** (ngừng quyền truy cập tạm thời). |

### 4.2. Tab 6.2 Phân Quyền RBAC — Ma trận phân quyền truy cập

Tab này hiển thị Ma Trận Phân Quyền Truy Cập (RBAC Matrix). Hệ thống cho phép quản trị viên bật/tắt linh hoạt từng quyền chuyên môn đối với vai trò Bác sĩ (tối đa 4 chức năng chuyên môn được tích chọn), trong khi quyền của Quản trị viên cố định toàn quyền và quyền nhập sinh hiệu tại nhà thuộc về Bệnh nhân.

- Nhấn trực tiếp vào các ô `✓ Cho phép` ở cột **BÁC SĨ** (Chỉ cho phép tích chọn) để cấp hoặc thu hồi từng chức năng.
- Hoặc dùng 3 nút điều khiển nhanh ở góc trên bên phải bảng: **Bật 4 chức năng BS**, **Tắt 4 chức năng BS** và **Mặc định**. Số quyền đang mở hiển thị ngay ở nhãn `Chức năng bác sĩ bị bật: X/4`.

**Bảng 4.2: Ma trận phân quyền truy cập mặc định hiển thị ở Tab 6.2 (* là nhóm 4 quyền có thể bật/tắt linh hoạt cho Bác sĩ)**

| CHỨC NĂNG / PHÂN HỆ HỆ THỐNG | BÁC SĨ | Y TẾ | BỆNH NHÂN | ADMIN | GHI CHÚ NGHIỆP VỤ |
|---|---|---|---|---|---|
| Quản lý tài khoản & Phân quyền hệ thống | — | — | — | Toàn quyền | Chỉ Quản trị viên quản lý |
| Tra cứu & Xem hồ sơ bệnh án chi tiết | Cho phép* | — | — | Toàn quyền | 1/4 chức năng tích chọn cho BS |
| Tiếp đón & Mở lượt khám ban đầu | Cho phép* | — | — | Toàn quyền | 2/4 chức năng tích chọn cho BS |
| Xem gợi ý chẩn đoán & phác đồ từ AI-CDSS | Cho phép* | — | — | Toàn quyền | 3/4 chức năng tích chọn cho BS |
| Phê duyệt / Ghi đè (Override) khuyến nghị AI | Cho phép* | — | — | Toàn quyền | 4/4 chức năng tích chọn cho BS |
| Nhập sinh hiệu hằng ngày tại nhà | — | — | Cho phép | Toàn quyền | Dành cho Bệnh nhân & QTV kiểm soát |
| Xem nhật ký kiểm toán hệ thống (Audit Logs) | — | — | — | Toàn quyền | Quản trị viên giám sát toàn hệ thống |

### 4.3. Tab 6.3 Mẫu Bệnh Án — Tạo và cấu hình biểu mẫu động

Mục Quản Lý Các Mẫu Bệnh Án Chuẩn (Medical Record Templates) cho phép Admin chuẩn hóa cấu trúc nhập liệu lâm sàng theo hướng dẫn Bộ Y tế. Mọi mẫu ở trạng thái Đang áp dụng sẽ tự động xuất hiện trong menu **Mẫu bệnh án chuẩn (6.3)** khi Bác sĩ mở lượt khám.

**Bảng 4.3: Danh sách các mẫu bệnh án tiêu chuẩn xuất hiện trong video demo**

| MÃ MẪU | TÊN BIỂU MẪU (TRONG BẢN DEMO) | PHIÊN BẢN | TRẠNG THÁI | THAO TÁC |
|---|---|---|---|---|
| `HF-GERIATRIC-V1` | mẫu test v1 | v1.0 | Đang áp dụng | Cấu hình |
| `HF-OUTPATIENT-DEEP` | Mẫu Bệnh Án Ngoại Trú Suy Tim Chuyên Sâu | v2.4 | Đang áp dụng | Cấu hình |
| `HF-DISCHARGE-SUMMARY` | Mẫu Tóm Tắt Hồ Sơ Ra Viện & Hướng Dẫn Điều Trị | v1.8 | Đang áp dụng | Cấu hình |
| `HF-AI-OVERRIDE-LOG` | Mẫu Ghi Nhận Quyết Định Phê Duyệt / Ghi Đè AI | v2.0 | Bản nháp | Cấu hình |

**Quy trình tạo mới một mẫu bệnh án (Hộp thoại "Tạo Mẫu Bệnh Án Suy Tim Mới"):**

- **B1.** Nhấn nút **+ Tạo mẫu mới** ở góc trên bên phải bảng mẫu bệnh án.
- **B2.** Kiểm tra hoặc nhập thông tin định danh: **Mã mẫu \*** (VD: `HF-GERIATRIC-V1`), **Phiên bản \*** (VD: `v1.0`), và chọn **Trạng thái** là **Đang áp dụng (Hiện cho bác sĩ)** (hoặc bản nháp nếu chưa dùng ngay).
- **B3.** Điền **Tên biểu mẫu bệnh án \*** và **Đối tượng áp dụng** (VD: Bệnh nhân suy tim cao tuổi (≥75 tuổi)).
- **B4.** Tích chọn các động cơ liên kết trong mục **Liên kết động cơ AI-CDSS**: **Diagnosis**, **Lab/Test**, **Treatment**, **MedSafety** (cấu hình sẵn cho luồng tích hợp dữ liệu và AI giai đoạn mở rộng).
- **B5.** Thêm trường dữ liệu lâm sàng bằng 1 trong 2 cách: (a) bấm trực tiếp các nút trong khu vực **Thêm nhanh trường chuẩn suy tim người cao tuổi** như `+ Mức độ phù ngoại biên (0–5)`, `+ Biểu hiện không điển hình người cao tuổi`, `+ Bệnh đồng mắc (THA, ĐTĐ, CKD, Rung nhĩ, COPD)`, `+ Ferritin & TSAT`, `+ Điện giải đồ (Na+ / K+)`; hoặc (b) nhập tên hiển thị vào ô **Tên trường (VD: Sắt...)**, tên biến chuẩn hóa vào ô **Biến: snake_case** rồi nhấn **+ Thêm trường**.
- **B6.** Rà soát danh sách trường phía dưới (mặc định có sẵn `lvef_percent`, `nyha_class`, `frailty_level`...; có thể nhấn **Xóa** để bỏ trường không cần thiết), sau đó nhấn **Lưu & Xuất bản mẫu** để hoàn tất (hoặc **Hủy** để thoát).

### 4.4. Tab 6.4 Nhật Ký Audit — Kiểm toán thao tác hệ thống

Trang Nhật Ký Kiểm Toán Y Tế (Audit Logs) lưu vết toàn bộ hoạt động phát sinh từ Bệnh nhân, Bác sĩ và Admin để phục vụ truy vết và kiểm tra minh bạch. Bạn có thể lọc sự kiện qua menu thả xuống **Mọi mức độ cảnh báo** ở góc trên bên phải bảng.

**Bảng 4.4:** Các cột chính là `THỜI GIAN & IP | NGƯỜI THỰC HIỆN | HÀNH ĐỘNG | MÔ TẢ CHI TIẾT THAO TÁC | MỨC ĐỘ (VD: INFO)`

| MÃ HÀNH ĐỘNG | NGƯỜI THỰC HIỆN | MÔ TẢ SỰ KIỆN ĐƯỢC GHI VẾT (VÍ DỤ TỪ DEMO) |
|---|---|---|
| `BPC_6.3` | ADMIN (Kỹ sư Quản trị) | Tạo mẫu bệnh án chuẩn mới (VD: `HF-GERIATRIC-V1`) và chuyển sang trạng thái Đang áp dụng. |
| `BPC_5.3` | PATIENT (VD: `minhquantram`) | Bệnh nhân xác nhận đã uống thuốc hoặc tương tác với kế hoạch điều trị ngoại trú. |
| `OPEN_VISIT` | DOCTOR (VD: `minhquantran06`) | Bác sĩ mở màn hình Doctor Dashboard Chi Tiết để tiếp nhận/khám cho một mã bệnh nhân. |
| `BOOK_APPOINTMENT` | DOCTOR / PATIENT | Bệnh nhân đặt lịch khám mới hoặc bác sĩ xác nhận lịch hẹn tái khám (ngày, khung giờ). |

### 4.5. Tab 6.5 Sao Lưu / Backup — Sao lưu & phục hồi dữ liệu

Màn hình Quản Lý Sao Lưu & Phục Hồi Dữ Liệu (Backup & Restore) cung cấp 3 khối kiểm soát và danh sách lịch sử:

- **TRẠNG THÁI TỰ ĐỘNG:** theo dõi tiến trình sao lưu định kỳ (`Đang hoạt động (Cron Job)`).
- **DUNG LƯỢNG BẢN BACKUP:** xem mức sử dụng dung lượng lưu trữ (ví dụ hiển thị `4.8 GB / 50 GB Storage`).
- **THAO TÁC THỦ CÔNG:** nhấn nút **Tạo bản Backup Ngay** để tạo tức thời một bản sao lưu mới trước khi cập nhật cấu hình quan trọng.
- **LỊCH SỬ CÁC BẢN BACKUP GẦN ĐÂY:** hiển thị tên tệp nén SQL (định dạng `Cadiocare_Full_Backup_YYYYMMDD_HHMM.sql.gz`), trạng thái (Thành công) và dung lượng từng bản (VD: 14.6 MB, 14.2 MB).

---

## PHẦN 5. PHÂN HỆ BỆNH NHÂN NGOẠI TRÚ (PATIENT PORTAL)

> **ROLE:** `PATIENT` • **TÀI KHOẢN:** `minhquantram` / `123456`
> CADIOCARE • Cổng Bệnh nhân Ngoại trú (Phân hệ 05) — Theo dõi chỉ số tại nhà, đặt lịch & xác nhận uống thuốc

Sau khi đăng nhập bằng tài khoản `minhquantram`, thanh tiêu đề hiển thị Mã BN (ví dụ `BN-2026-3838` trong bản demo), tên tài khoản và nút **Đăng xuất**. Khi vừa đặt lịch khám thành công, hệ thống hiển thị thêm một thanh thông báo màu xanh lá ngay dưới thanh tiêu đề xác nhận ngày giờ khám và bác sĩ phụ trách. Phân hệ gồm 4 tab được đánh số từ 5.1 đến 5.4.

### 5.1. Tab 5.1 Lịch khám & Theo dõi chỉ số

Tab mặc định này được chia làm 2 cột song song để bệnh nhân hoàn tất nhanh hai nghiệp vụ hằng ngày:

**Cột trái — Ghi nhận chỉ số sức khỏe tại nhà & gửi tới Bác sĩ**

**Bảng 5.1: Hướng dẫn điền biểu mẫu sinh hiệu tại nhà (Tab 5.1)**

| TRƯỜNG NHẬP / ĐIỀU KHIỂN | ĐƠN VỊ / THANG ĐO | HƯỚNG DẪN & LƯU Ý NHẬP LIỆU |
|---|---|---|
| **Cân nặng (kg)** | kg | Nên cân mỗi sáng sau khi đi vệ sinh và trước ăn sáng. Nhập số thực (VD: `67.2`). |
| **HA tâm thu (mmHg)** | mmHg | Chỉ số huyết áp trên (VD: `130`). |
| **HA tâm trương (mmHg)** | mmHg | Chỉ số huyết áp dưới (VD: `80`). |
| **Nhịp tim (bpm)** | nhịp/phút | Số nhịp đập mỗi phút đo khi nghỉ ngơi (VD: `82`). |
| **Mức độ phù (1–5)** | Thanh trượt 1–5 | Kéo thanh trượt để đánh giá tình trạng phù chân/mắt cá (VD: Mức 3). |
| **Triệu chứng hiện tại** | Chọn nhiều mục | Nhấn bật các nút triệu chứng đang gặp: Khó thở khi gắng sức, Khó thở khi nằm, Phù hai chi dưới, Mệt mỏi / giảm vận động, Chóng mặt khi đứng dậy. |

- **B1.** Kiểm tra tên bác sĩ phụ trách hiển thị ngay đầu khối (VD: BS.CKII Nguyễn Văn An).
- **B2.** Nhập đầy đủ 4 chỉ số sinh hiệu, kéo thanh trượt **Mức độ phù (1–5)** và tích chọn các **Triệu chứng hiện tại** (nếu có).
- **B3.** Nhấn nút **Gửi chỉ số & đồng bộ sang Bác sĩ / Nhật ký**.
- **B4.** Quan sát danh sách Lịch sử đã gửi ngay bên dưới: mỗi bản ghi hiển thị thời gian, các chỉ số đã lưu và dòng cảnh báo màu đỏ nếu phát hiện biến động cao/quá tải dịch (VD: tăng cân >4 kg, phù độ 3). Đồng thời cảnh báo sẽ lập tức đẩy sang màn hình Bác sĩ.

**Cột phải — Đặt lịch & theo dõi lịch khám**

- **B1.** Chọn **Ngày khám** trên lịch thả xuống (VD: `12/12/2026`).
- **B2.** Chọn khung giờ mong muốn tại dropdown **Khung giờ** (VD: `09:00 - 09:30`).
- **B3.** Nhập nội dung vào ô **Lý do khám** (VD: Tái khám đánh giá triệu chứng & đơn thuốc).
- **B4.** Nhấn nút **Đặt lịch khám** (khi đang xử lý hiện "Đang đồng bộ lịch khám..."). Lịch hẹn mới sẽ xuất hiện trong Danh sách lịch khám bên dưới với nhãn **Chờ xác nhận**; sau khi bác sĩ duyệt sẽ đổi sang **Đã xác nhận**.

### 5.2. Tab 5.2 Kết quả đã công bố

Màn hình **5.2 • Kết quả khám đã được bác sĩ phê duyệt công bố** liệt kê các lượt khám đã hoàn tất và được bác sĩ phát hành chính thức. Mỗi thẻ kết quả gồm: mã lượt khám, ngày công bố, mục **Kết luận** (tình trạng lâm sàng hiện tại) và mục **Dặn dò** (theo dõi cân nặng, triệu chứng và tuân thủ đơn thuốc).

### 5.3. Tab 5.3 Kế hoạch & Hướng dẫn

Màn hình **5.3 • Kế hoạch điều trị, đơn thuốc & hướng dẫn chăm sóc** hiển thị ngày cập nhật gần nhất và gồm 3 phần:

- **Danh sách thuốc suy tim bị kê đơn (thêm vào đơn đang áp dụng):** hiển thị thuốc nền (ví dụ Sacubitril/Valsartan 24/26mg (ARNI) — liều dùng ngày 2 lần) cùng nút **+ Thêm thuốc kê đơn** để đưa thuốc vào danh mục theo dõi.
- **Danh mục thuốc đang áp dụng & Xác nhận uống thuốc:** liệt kê từng loại thuốc bác sĩ kê (ví dụ Furosemide 40mg, Empagliflozin 10mg, Bisoprolol 2.5mg) kèm nhãn Bác sĩ kê đơn và hướng dẫn thời điểm dùng. Sau khi uống thuốc, bệnh nhân nhấn nút **Xác nhận uống thuốc**. Nút sẽ đổi sang **Đã gửi xác nhận**, xuất hiện thông báo đồng bộ lên Nhật ký và chuyển thông tin sang màn hình chi tiết của Bác sĩ.
- **Hướng dẫn theo dõi & chăm sóc ngoại trú:** tổng hợp lưu ý an toàn (cân mỗi sáng, tránh ăn mặn, tái khám sớm nếu tăng trên 1,5–2 kg trong 2–3 ngày hoặc khó thở tăng lên, tuyệt đối không tự ý ngưng thuốc khi chưa trao đổi với bác sĩ điều trị).

### 5.4. Tab 5.4 Thông báo & Nhắc nhở

Màn hình **5.4 • Thông báo, nhắc lịch tái khám & nhắc uống thuốc** gom toàn bộ phản hồi từ hệ thống và bác sĩ dưới dạng các thẻ thông báo có nhãn `cadiocare`: xác nhận gửi sinh hiệu mới, xác nhận đã đặt lịch khám, thông báo bác sĩ đã xác nhận lịch hẹn, cảnh báo biến động chỉ số và nhắc lịch tái khám sắp tới. Sau khi đọc, bệnh nhân nhấn nút **Đã xem** để đánh dấu.

---

## PHẦN 6. PHÂN HỆ BÁC SĨ / LÂM SÀNG (DOCTOR DASHBOARD)

> **ROLE:** `DOCTOR` • **TÀI KHOẢN:** `minhquantran06` / `123456`
> CADIOCARE • BV Hữu Nghị • Phòng khám Chuyên khoa — Quản lý hồ sơ, xử lý cảnh báo, khám theo mẫu & ETL Pipeline

Sau khi đăng nhập bằng tài khoản `minhquantran06` (góc trên phải hiển thị `Mã NV: BS-0428 • Khoa Tim Mạch`), bác sĩ sử dụng thanh menu dọc bên trái để chuyển đổi giữa 2 phân hệ chuyên môn chính: **01 Quản lý hồ sơ bệnh án & Lượt khám** và **02 Tích hợp và tiền xử lý dữ liệu**. Bên trái cũng hiển thị trạng thái `HL7/FHIR Gateway: Online` và thẻ trạng thái `AI-CDSS Trực tuyến` ở góc dưới.

### 6.1. Mục 01 — Quản lý Hồ sơ Bệnh án & Lượt Khám

Đây là bàn làm việc trung tâm để bác sĩ rà soát danh sách bệnh nhân suy tim, xử lý lịch hẹn và mở lượt khám lâm sàng:

- **Tạo hồ sơ mới:** Nhấn nút xanh **+ Tạo hồ sơ bệnh án mới** ở góc trên bên phải màn hình khi tiếp nhận bệnh nhân chưa có bệnh án.
- **Tìm kiếm & lọc danh sách:** dùng ô **Tìm kiếm theo Mã BN, Họ tên hoặc CCCD...**; bật nút **Bệnh nhân của tôi** để chỉ xem các bệnh nhân được phân công trực tiếp; nhấn **Lịch hẹn hôm nay (1.2)** hoặc lọc tại dropdown **Tất cả trạng thái khám**.

**Bảng 6.1: Hướng dẫn đọc bảng Danh sách bệnh nhân suy tim (Mục 01)**

| CỘT TRÊN BẢNG | NỘI DUNG HIỂN THỊ & CÁCH ĐỌC |
|---|---|
| **MÃ BN & HỌ TÊN** | Hiển thị tên, mã bệnh nhân, bác sĩ phụ trách. Hộp cảnh báo màu đỏ xuất hiện ngay dưới tên nếu bệnh nhân vừa gửi sinh hiệu bất thường (VD: cân nặng, huyết áp, khó thở khi nằm, phù hai chi dưới). |
| **TUỔI / GIỚI** | Thông tin hành chính cơ bản phục vụ phân tầng nguy cơ nhanh (VD: 60 tuổi • Nam). |
| **PHÂN LOẠI SUY TIM** | Nhãn kiểu hình phân suất tống máu: HFrEF (giảm), HFmrEF (giảm nhẹ), HFpEF (bảo tồn). |
| **CHỈ SỐ LVEF** | Giá trị phân suất tống máu thất trái tính theo phần trăm (VD: 35%, 38%). |
| **PHÂN ĐỘ NYHA** | Phân độ chức năng tim theo NYHA (VD: NYHA II). |
| **KHUNG GIỜ HẸN (1.2)** | Hiển thị các lịch hẹn kèm lý do khám. Với lịch **Chờ xác nhận**, bác sĩ nhấn nút xanh **Xác nhận lịch hẹn** để chuyển thành nhãn **Đã xác nhận** (đồng thời gửi thông báo sang Tab 5.4 của bệnh nhân). |
| **TRẠNG THÁI KHÁM** | Trạng thái lượt khám hiện tại: Chờ khám, Đang khám hoặc Đã hoàn tất. |
| **THAO TÁC** | Nhấn nút **Mở lượt khám** để đi tới màn hình Doctor Dashboard Chi Tiết của bệnh nhân đó. |

### 6.2. Màn hình Doctor Dashboard Chi Tiết (Mở lượt khám)

Khi nhấn **Mở lượt khám** tại một dòng bệnh nhân, hệ thống mở màn hình chi tiết gồm 2 cột độc lập để vừa rà soát phản hồi tại nhà, vừa ghi nhận thông tin khám theo mẫu chuẩn.

**Cột trái — Cảnh báo sinh hiệu & xác nhận từ bệnh nhân**

- **Thẻ xác nhận uống thuốc:** hiển thị loại thuốc, liều lượng, thời gian bệnh nhân nhấn xác nhận ở Tab 5.3 và nhãn `Hướng dẫn • Chờ xác nhận`. Bác sĩ nhấn nút **Xác nhận đã ghi nhận** để lưu nhận thông tin tuân thủ dùng thuốc.
- **Thẻ cảnh báo sinh hiệu vượt ngưỡng / lịch hẹn:** hiển thị chi tiết chỉ số cân nặng, HA, nhịp tim, mức phù và triệu chứng mà bệnh nhân gửi từ Tab 5.1. Sau khi đánh giá, bác sĩ nhấn **Đã nhận / Xử lý cảnh báo** để hoàn tất xử lý.

**Cột phải — Ghi nhận & cập nhật thông tin khám (1.4)**

- **B1.** Tại dropdown **Mẫu bệnh án chuẩn (6.3)**, chọn đúng biểu mẫu đang áp dụng do Admin cấu hình (VD: `mẫu test v1 (HF-GERIATRIC-V1 - v1.0)`). Giao diện tự động hiển thị nhãn Đang áp dụng và đối tượng áp dụng của mẫu.
- **B2.** Nhập các chỉ số lâm sàng bắt buộc (có dấu `*`) và tùy chọn được sinh động từ mẫu: **Chỉ số LVEF (%) \***, **Phân độ NYHA \***, **Đánh giá Frailty \***, **Bệnh đồng mắc (THA, ĐTĐ, CKD, Rung nhĩ, COPD) \***, **Mức độ phù ngoại biên (1–5) \***, các ô tích **Biểu hiện không điển hình người cao tuổi** (Lú lẫn / Sảng, Mệt nhiều / Chán ăn, Sụt cân, Giảm vận động), **Điện giải đồ (Na+ / K+)** và các trường tùy chỉnh Admin bổ sung.
- **B3.** Ghi rõ tóm tắt diễn biến tại ô **Nhận định lâm sàng, đánh giá triệu chứng & chỉ định tái khám \***.
- **B4.** Nhấn nút **Lưu ghi nhận lượt khám**. Kiểm tra thông báo xác nhận lưu thành công ở góc trên màn hình.

![Hình 6.1: Sơ đồ 3 luồng tương tác khép kín giữa Bệnh nhân — Hệ thống — Bác sĩ — Admin](images/hinh-6-1-luong-tuong-tac.png)

*Hình 6.1: Sơ đồ 3 luồng tương tác khép kín giữa Bệnh nhân — Hệ thống — Bác sĩ — Admin.*

### 6.3. Mục 02 — Tích Hợp và Tiền Xử Lý Dữ Liệu (ETL Pipeline)

Phân hệ này giám sát luồng trao đổi gói tin theo chuẩn y tế quốc tế (HL7/FHIR và DICOMweb) từ 3 hệ thống nguồn bệnh viện giả lập và quá trình chuẩn hóa thành bộ 211 biến `snake_case` sẵn sàng cung cấp cho phân hệ phân tích lâm sàng. Nhấn nút **Làm mới kết nối** ở góc trên phải để cập nhật lại độ trễ và trạng thái.

**Bảng 6.2: Ba thẻ giám sát nguồn dữ liệu bệnh viện ở Mục 02 (ETL Pipeline)**

| NGUỒN DỮ LIỆU | CHUẨN GIAO THỨC | TRẠNG THÁI (VÍ DỤ) | ĐỘ TRỄ & DỮ LIỆU ĐẦU VÀO MÔ PHỎNG |
|---|---|---|---|
| **HIS / EMR** | HL7 / FHIR R4 | Connected | Độ trễ VD: 42 ms (1,420 gói/24h). Dữ liệu hành chính, bệnh án điện tử, triệu chứng lâm sàng. |
| **LIS (Xét nghiệm)** | HL7 v2.5 (ORU^R01) | Syncing | Độ trễ VD: 78 ms (3,890 gói/24h). Sinh hóa máu: NT-proBNP, Creatinine, K+, điện giải đồ. |
| **PACS / RIS (CĐHA)** | DICOMweb / WADO-RS | Connected | Độ trễ VD: 125 ms (640 gói/24h). Siêu âm tim (LVEF Simpson), giãn thất trái, X-quang ngực. |

**Cách tra cứu & xử lý tại bảng "Nhật Ký Tiếp Nhận Dữ Liệu (Ingestion Log)":**

- **B1.** Sử dụng ô **Tìm Mã BN, Tên hoặc Mã gói...** cùng 2 bộ lọc **Mọi nguồn viện** và **Mọi trạng thái** để rà soát gói tin cần kiểm tra.
- **B2.** Đọc cột `NỘI DUNG GÓI TIN & ĐỊNH DẠNG` (VD: mã `PKT-9041` từ LIS chứa NT-proBNP, Creatinine, K+; mã `PKT-9042` từ PACS/RIS chứa kết quả siêu âm tim LVEF Simpson).
- **B3.** Kiểm tra cột `TRẠNG THÁI CHUẨN HÓA`: nhãn xanh lá **Đã chuẩn hóa (211 biến snake_case)** đi kèm chữ **Hoàn tất**; nhãn vàng **Thiếu dữ liệu** cho biết gói tin còn khuyết chỉ số cần bác sĩ/nhân viên bổ sung qua nút thao tác xử lý lỗi ở cột `THAO TÁC XỬ LÝ LỖI`.

![Hình 6.2: Cơ chế ETL Pipeline (Mục 02) chuẩn hóa 211 biến và điểm chờ tích hợp động cơ AI-CDSS 4 tầng](images/hinh-6-2-etl-pipeline.png)

*Hình 6.2: Cơ chế ETL Pipeline (Mục 02) chuẩn hóa 211 biến và điểm chờ tích hợp động cơ AI-CDSS 4 tầng.*

### 6.4. Ghi chú về thiết kế AI-CDSS & Cơ chế Human-in-the-Loop

Trong kiến trúc mục tiêu của báo cáo CardioCare (Chương 3), sau khi dữ liệu từ ETL Pipeline được chuẩn hóa 211 biến, động cơ AI-CDSS 4 tầng gồm `Diagnosis → Lab/Test → Treatment → MedSafety` sẽ đề xuất phân loại EF, cận lâm sàng, phác đồ 4 trụ cột (ARNI/ACEi/ARB, Chẹn beta, MRA, SGLT2i) và kiểm tra tương tác thuốc. Bác sĩ đóng vai trò kiểm duyệt cuối cùng (Human-in-the-Loop): chọn **Accept** (Đồng ý) hoặc **Override** (Ghi đè kèm lý do bắt buộc, hệ thống tuyệt đối không tự ý ngừng thuốc) và mọi quyết định đều được ghi vết vào Audit Log.

**Lưu ý thực tế bản demo:** Trên video demo và bản triển khai hiện tại, hệ thống mới kích hoạt tới bước giám sát ETL Pipeline (Mục 02) cùng cảnh báo/xác nhận dựa trên luật và ngưỡng tĩnh; giao diện suy luận học máy trực tiếp từ 4 mô hình AI-CDSS chưa được tích hợp vào bản demo này và sẽ được phát triển tiếp ở giai đoạn sau.

---

## PHẦN 7. KỊCH BẢN KIỂM THỬ ĐẦU–CUỐI (E2E CHECKLIST)

Bảng dưới đây tổng hợp 10 bước kiểm thử thực hành liên hoàn xuyên suốt cả 3 tài khoản nhằm xác nhận khả năng đồng bộ dữ liệu theo thời gian thực của CardioCare. Người kiểm thử hoặc giảng viên có thể đánh dấu trực tiếp vào cột cuối.

**Bảng 7.1: Checklist kiểm thử tích hợp 3 phân hệ (End-to-End Walkthrough)**

| BƯỚC | VAI TRÒ | THAO TÁC THỰC HIỆN | KẾT QUẢ MONG ĐỢI | ĐẠT |
|---|---|---|---|---|
| 1 | `ADMIN` | Đăng nhập `minhquantran2006`; kiểm tra 4 thẻ chỉ số và tab 6.1 Người Dùng. | Hiển thị tổng tài khoản hoạt động, Gateway Online, RBAC + JWT, Audit Logs. | ☐ |
| 2 | `ADMIN` | Mở tab 6.2 Phân Quyền RBAC; thử bấm Tắt/Bật 4 chức năng BS rồi nhấn Mặc định. | Trạng thái "Chức năng bác sĩ bị bật" đổi linh hoạt và quay lại 4/4. | ☐ |
| 3 | `ADMIN` | Mở tab 6.3 Mẫu Bệnh Án → + Tạo mẫu mới; thêm 1 trường tùy chỉnh (`snake_case`); chọn Đang áp dụng và nhấn Lưu & Xuất bản mẫu. | Mẫu mới hiện trong bảng 6.3 với trạng thái Đang áp dụng; Audit Log ghi `BPC_6.3`. | ☐ |
| 4 | `PATIENT` | Đăng nhập `minhquantram`; ở Tab 5.1 nhập cân nặng 67.2, HA 130/80, nhịp 82, phù mức 3, chọn triệu chứng; nhấn Gửi chỉ số. | Bản ghi hiện trong Lịch sử đã gửi kèm cảnh báo biến động màu đỏ (nếu vượt ngưỡng). | ☐ |
| 5 | `PATIENT` | Ở cột phải Tab 5.1 chọn Ngày khám, Khung giờ, nhập Lý do khám; nhấn Đặt lịch khám. | Lịch hẹn mới hiện ở Danh sách lịch khám (Chờ xác nhận) và có thông báo ở Tab 5.4. | ☐ |
| 6 | `PATIENT` | Mở Tab 5.3 Kế hoạch & Hướng dẫn; nhấn Xác nhận uống thuốc ở 1 loại thuốc (VD: Bisoprolol 2.5mg). | Nút đổi sang "Đã gửi xác nhận", hiện banner đồng bộ Nhật ký. | ☐ |
| 7 | `DOCTOR` | Đăng nhập `minhquantran06`; ở Mục 01 kiểm tra dòng bệnh nhân `minhquantram` và bấm Xác nhận lịch hẹn. | Hộp cảnh báo sinh hiệu đỏ hiển thị dưới tên BN; nhãn lịch hẹn đổi thành Đã xác nhận. | ☐ |
| 8 | `DOCTOR` | Nhấn Mở lượt khám; ở cột trái nhấn Xác nhận đã ghi nhận (thuốc) và Đã nhận / Xử lý cảnh báo (sinh hiệu). | Các thông báo chờ xử lý được cập nhật trạng thái xác nhận đầy đủ. | ☐ |
| 9 | `DOCTOR` | Ở cột phải chọn đúng mẫu bệnh án vừa tạo ở bước 3, điền các trường `*` và nhận định; nhấn Lưu ghi nhận lượt khám. | Biểu mẫu sinh đúng trường tùy chỉnh của Admin; thông báo lưu lượt khám thành công. | ☐ |
| 10 | `DOCTOR / ADMIN` | Bác sĩ kiểm tra Mục 02 (ETL Pipeline & lọc gói tin); Admin quay lại Tab 6.4 xem Audit Log và Tab 6.5 bấm Tạo bản Backup Ngay. | ETL hiển thị gói tin HL7/FHIR/DICOMweb; Audit ghi đủ `BPC_6.3`, `BPC_5.3`, `OPEN_VISIT`, `BOOK_APPOINTMENT`; tạo file `.sql.gz` thành công. | ☐ |

---

## PHẦN 8. XỬ LÝ SỰ CỐ THƯỜNG GẶP (FAQ & TROUBLESHOOTING)

**Bảng 8.1: Hướng dẫn tự xử lý các lỗi thường gặp khi vận hành hệ thống**

| TÌNH HUỐNG / LỖI GẶP PHẢI | NGUYÊN NHÂN THƯỜNG GẶP | CÁCH KHẮC PHỤC |
|---|---|---|
| Không đăng nhập được hoặc báo sai thông tin. | Gõ thừa khoảng trắng, sai chữ hoa/thường hoặc quên mật khẩu. | Kiểm tra lại đúng tên đăng nhập/mật khẩu ở Bảng 2.1. Nếu vẫn lỗi, bấm "Quên mật khẩu?" và nhờ Admin xử lý ở tab 6.1. |
| Vừa đăng ký tài khoản mới nhưng không vào được Dashboard. | Tài khoản mới đang ở hàng đợi phê duyệt của Admin. | Đăng nhập tài khoản Admin → tab 6.1 Người Dùng → bấm "Cấp quyền & Tạo tài khoản". |
| Bệnh nhân gửi chỉ số nhưng Bác sĩ chưa thấy ngay. | Trang Bác sĩ chưa làm mới dữ liệu hoặc bệnh nhân chưa được gán đúng bác sĩ phụ trách. | Tại Admin (6.1), kiểm tra cột "BÁC SĨ KHÁM (BN)" đã chọn đúng bác sĩ; sau đó tải lại trang (F5) ở màn hình Bác sĩ. |
| Bác sĩ không thấy đủ các chức năng chuyên môn. | Một hoặc nhiều quyền trong nhóm 4 quyền của Bác sĩ đang bị tắt ở Ma trận RBAC. | Vào Admin → tab 6.2 Phân Quyền RBAC → nhấn "Bật 4 chức năng BS" hoặc "Mặc định". |
| Mẫu bệnh án Admin vừa tạo không hiện khi Bác sĩ mở lượt khám. | Mẫu đang để ở trạng thái "Bản nháp" thay vì "Đang áp dụng". | Vào Admin → tab 6.3 Mẫu Bệnh Án → mở cấu hình mẫu và đổi trạng thái sang "Đang áp dụng (Hiện cho bác sĩ)". |
| Gói tin trong bảng Ingestion Log (Mục 02) hiện nhãn vàng "Thiếu dữ liệu". | Gói tin giả lập mô phỏng thiếu một số trường (ví dụ điện giải đồ). | Sử dụng bộ lọc "Mọi trạng thái" để rà soát và dùng nút thao tác xử lý lỗi ở cột "THAO TÁC XỬ LÝ LỖI" của dòng đó. |
| Bảng dữ liệu bị cắt ngang hoặc khó thao tác trên điện thoại. | Giao diện Admin và Doctor có nhiều cột bảng chi tiết tối ưu cho màn hình rộng. | Chuyển sang laptop/PC hoặc xoay ngang thiết bị; đảm bảo dùng Chrome/Edge/Safari phiên bản mới. |
| Hiển thị khác nhau giữa "CADIOCARE" và "CardioCare". | Logo web và tên miền dùng "cadiocare" (thiếu chữ r), còn văn bản báo cáo dùng "CardioCare". | Đây là cùng một hệ thống; luôn truy cập đúng đường dẫn [https://cadiocare-75pg.vercel.app/](https://cadiocare-75pg.vercel.app/). |

---

## PHỤ LỤC. BẢNG THUẬT NGỮ VIẾT TẮT & TÀI LIỆU THAM CHIẾU

**Bảng P.1: Bảng giải thích các thuật ngữ y khoa và kỹ thuật xuất hiện trên giao diện**

| THUẬT NGỮ / VIẾT TẮT | GIẢI NGHĨA ĐẦY ĐỦ & VAI TRÒ TRONG HỆ THỐNG CARDIOCARE |
|---|---|
| **AI-CDSS** | Artificial Intelligence – Clinical Decision Support System: Hệ thống hỗ trợ quyết định lâm sàng bằng trí tuệ nhân tạo (thiết kế 4 tầng: Diagnosis, Lab/Test, Treatment, MedSafety). |
| **Audit Log** | Nhật ký kiểm toán ghi vết mọi thao tác quan trọng (thời gian, IP, người thực hiện, mã hành động) tại tab 6.4. |
| **DICOMweb / WADO-RS** | Chuẩn trao đổi hình ảnh y tế qua web, dùng cho nguồn dữ liệu PACS/RIS ở Mục 02. |
| **ETL Pipeline** | Extract – Transform – Load: Luồng trích xuất, làm sạch và chuẩn hóa gói tin y tế thô thành bộ 211 biến `snake_case`. |
| **Frailty** | Hội chứng suy yếu/lão suy ở bệnh nhân suy tim cao tuổi, được đưa vào mẫu bệnh án động `HF-GERIATRIC-V1`. |
| **GDMT** | Guideline-Directed Medical Therapy: Phác đồ điều trị nội khoa 4 trụ cột theo khuyến cáo suy tim (ARNI/ACEi/ARB, Chẹn beta, MRA, SGLT2i). |
| **HFrEF / HFmrEF / HFpEF** | Ba nhóm phân loại suy tim theo phân suất tống máu thất trái (LVEF): giảm (≤ 40%), giảm nhẹ (41–49%) và bảo tồn (≥ 50%). |
| **HIS / EMR** | Hệ thống thông tin bệnh viện và bệnh án điện tử (cung cấp hành chính, triệu chứng, tiền sử). |
| **HL7 / FHIR R4 & v2.5** | Chuẩn giao tiếp trao đổi dữ liệu y tế điện tử quốc tế dùng để mô phỏng tích hợp giữa HIS/EMR, LIS và CardioCare. |
| **Human-in-the-Loop (HITL)** | Nguyên tắc có sự kiểm duyệt của con người: AI chỉ gợi ý, bác sĩ giữ quyền phê duyệt (Accept) hoặc ghi đè (Override kèm lý do). |
| **JWT** | JSON Web Token: Cơ chế mã xác thực phiên làm việc gửi kèm mỗi yêu cầu API giữa giao diện và Backend FastAPI. |
| **LIS** | Laboratory Information System: Hệ thống thông tin phòng xét nghiệm (NT-proBNP, Creatinine, K+...). |
| **LVEF** | Left Ventricular Ejection Fraction: Phân suất tống máu thất trái (%), chỉ số cốt lõi từ siêu âm tim. |
| **NYHA** | Phân độ khó thở/chức năng tim theo Hiệp hội Tim mạch New York (I đến IV). |
| **PACS / RIS** | Hệ thống lưu trữ, truyền nhận hình ảnh và thông tin chẩn đoán hình ảnh y tế. |
| **RBAC** | Role-Based Access Control: Cơ chế kiểm soát truy cập theo vai trò (Admin, Doctor, Patient, Y tế). |
| **Synthetic Data – Zero PII** | Dữ liệu tổng hợp giả lập không chứa thông tin định danh cá nhân (Personally Identifiable Information) của bệnh nhân thật. |

### Tài liệu tham chiếu & phạm vi xác thực

- **Ứng dụng web triển khai:** [https://cadiocare-75pg.vercel.app/](https://cadiocare-75pg.vercel.app/)
- **Liên kết GitHub Pull Request:** [https://github.com/fossbk-spec/ktpmud-project/pull/98](https://github.com/fossbk-spec/ktpmud-project/pull/98)
- **Video demo hệ thống:** `video_1.mp4` (thời lượng 04:24 — toàn bộ luồng Đăng nhập/Đăng ký, Admin 6.1–6.5, Bệnh nhân 5.1–5.4, Bác sĩ 01/Chi tiết/02 ETL).
- **Báo cáo đồ án môn học:** `N07- 07_Trần Minh Quân_08_Vũ Ngọc Quang_09_Đỗ Việt Anh1.1.pdf` — Nhóm N07, GVHD ThS. Hoàng Quang Huy, Trường Điện – Điện tử, Đại học Bách khoa Hà Nội (2026).
- **Hướng dẫn chuyên môn tham khảo trong đồ án:** Bộ Y tế, Quyết định số 1875/QĐ-BYT về Hướng dẫn chẩn đoán và điều trị suy tim cấp và mạn (2022).

