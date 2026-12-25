# CS-25: Lamsu — Hệ thống Quản lý Chuỗi Nhà hàng (`quan_ly_nha_hang_173820_n50`)

> Nền tảng quản lý vận hành chuỗi nhà hàng đa chi nhánh kết hợp ứng dụng đa nền tảng Flutter (Quản trị chuỗi, Quản lý chi nhánh, Nhân viên, Máy tính bảng tại bàn — Guest Tablet) và máy chủ RESTful API Node.js/Express + MongoDB, số hóa khép kín từ đón khách, gọi món tại bàn, thanh toán VietQR động đến báo cáo doanh thu Dashboard KPI.

- **Case study:** `CS-25` (`quan_ly_nha_hang`) — Nhóm `173820_n50` (đã được giảng viên duyệt slug chính thức)
- **LIVE WEB APP (Vercel):** https://lamsu-app.vercel.app/
- **BACKEND API (Render):** Triển khai từ `src/lamsu-server` (`render.yaml`, kèm `/health` và Swagger `/docs`)
- **VIDEO DEMO:** https://drive.google.com/file/d/1Lzhunrs_JakZy2AiuVhgK7cdadi0SS6O/view?usp=drive_link
- **Tài liệu phản biện cuối kỳ:** [`PHAN_BIEN.md`](PHAN_BIEN.md) | **Khai báo AI:** [`AI_USAGE.md`](AI_USAGE.md) | **Báo cáo kiểm thử:** [`report/TEST_REPORT.md`](report/TEST_REPORT.md) | **Báo cáo bảo mật:** [`report/SECURITY_REPORT.md`](report/SECURITY_REPORT.md)

---

### Sản phẩm Demo, Dữ liệu mẫu & Tài khoản Demo (0 PII — dữ liệu giả lập)

Hệ thống chạy trực tiếp tại **https://lamsu-app.vercel.app/** và đã được nạp sẵn bộ dữ liệu mẫu giả lập (synthetic) để giảng viên kiểm tra ngay các luồng chính mà không cần khởi tạo lại từ đầu:

- **Dữ liệu mẫu đã nạp sẵn:** `02` chi nhánh (`CN01`, `CN02`), `05` hồ sơ nhân sự, `06` bàn ăn, `08` món ăn trong thực đơn (có giá gốc & giá khuyến mãi), `03` đơn hàng đã thanh toán (hiển thị sẵn biểu đồ/KPI doanh thu trên Dashboard) và `01` bàn đang có khách phục vụ đồng bộ lên máy tính bảng `table01`.
- **Lưu ý kỹ thuật khi truy cập lần đầu:** Backend chạy trên gói miễn phí Render Free Tier nên lần gửi yêu cầu đầu tiên sau thời gian nghỉ có thể cần ~20–40 giây để đánh thức máy chủ (cold-start); các thao tác tiếp theo phản hồi bình thường.

| Vai trò | Tên đăng nhập (Email / Username) | Mật khẩu | Phạm vi kiểm thử nhanh trên bản Live |
|---|---|---|---|
| **Quản trị viên chuỗi (`admin`)** | `admin@gmail.com` | `123456` | Quản lý toàn chuỗi, chi nhánh (`CN01`/`CN02`), nhân sự, thực đơn, xem Dashboard KPI & so sánh chi nhánh |
| **Quản lý chi nhánh (`manager`)** | `manager1@gmail.com` | `123456` | Điều hành phạm vi chi nhánh `CN01`, sơ đồ bàn (Check-in / Đặt bàn / Check-out), cấp tài khoản bàn & nhân sự cơ sở |
| **Máy tính bảng tại bàn (`guest`)** | `table01` | `123456` | Trải nghiệm Guest Tablet Bàn 01 (`CN01`): tự đồng bộ lời chào khách mỗi 4s, duyệt thực đơn, gọi/cộng dồn món & quét mã VietQR thanh toán |

### Cam kết luồng trình diễn trực tiếp khi bảo vệ (Live Defense Flow)

Nhóm cam kết trình diễn trực tiếp trên sản phẩm đang chạy tại **https://lamsu-app.vercel.app/** (khởi động làm nóng Backend trước giờ bảo vệ 5 phút) theo đúng 4 bước liên vai trò sau:

1. **Bước 1 — Vai trò Quản trị chuỗi (`admin@gmail.com`):** Mở Dashboard KPI để ghi nhận số liệu doanh thu/đơn hàng hiện tại, kiểm tra bảng so sánh chi nhánh `CN01`/`CN02` và danh mục thực đơn.
2. **Bước 2 — Vai trò Quản lý chi nhánh (`manager1@gmail.com`):** Mở *Sơ đồ bàn* chi nhánh `CN01`, thực hiện **Check-in** khách mới (tên khách mẫu + số lượng người) vào Bàn 01 → bàn chuyển trạng thái `occupied`.
3. **Bước 3 — Vai trò Máy tính bảng tại bàn (`table01`):** Mở trên cửa sổ/tab thứ hai → chứng minh Tablet tự đồng bộ hiển thị tên khách chào mừng trong `<= 4 giây` → chọn món từ thực đơn và bấm **Gọi món** (có thể gọi thêm món để kiểm chứng cộng dồn đơn và tính giá từ server) → mở màn hình **Thanh toán**, sinh mã **VietQR động** đúng số tiền và xác nhận thanh toán.
4. **Bước 4 — Xác nhận khép kín chu trình & Kiểm thử tự động:** Quay lại màn hình `manager1@gmail.com` chứng minh Bàn 01 tự động trở về trạng thái trống (`available`), quay lại `admin@gmail.com` chứng minh doanh thu Dashboard tăng đúng bằng giá trị hóa đơn vừa thanh toán; đồng thời chạy trực tiếp lệnh `node --test --experimental-test-coverage tests/business_logic.test.js` chứng minh `16/16` test nghiệp vụ & bảo mật PASS tại chỗ.

---

## 1. Giới thiệu sản phẩm

- **Bài toán / người dùng đích:**
  - **Khách hàng nghiệp vụ (Customer):** Chủ chuỗi / Ban điều hành nhà hàng cần tập trung dữ liệu đa chi nhánh, kiểm soát doanh thu minh bạch và loại bỏ sai sót ghi chép thủ công.
  - **Người dùng cuối (End-user):**
    1. **Quản trị viên chuỗi (`admin`):** Quản lý toàn bộ chi nhánh, bổ nhiệm/gỡ quản lý cơ sở, cấp tài khoản phân cấp, quản lý thực đơn chung và so sánh KPI giữa các chi nhánh.
    2. **Quản lý chi nhánh (`manager`):** Điều hành phạm vi một chi nhánh (`branchId`), quản lý hồ sơ nhân sự, sơ đồ bàn ăn, tài khoản Tablet bàn, thực đơn, hủy đơn và theo dõi cảnh báo vận hành.
    3. **Nhân viên cơ sở (`staff`):** Đón khách check-in/đặt bàn, hỗ trợ gọi món và xác nhận thanh toán tại quầy.
    4. **Thực khách tại bàn (`guest` — Guest Tablet):** Duyệt thực đơn còn món trên máy tính bảng tại bàn, tự gọi hoặc gọi thêm món, theo dõi đơn đang dùng và quét mã VietQR thanh toán.

- **Tính năng chính của MVP:**
  1. **Xác thực đa vai trò & Cô lập chi nhánh (RBAC):** Đăng nhập Email/Username, cấp phát tài khoản phân cấp (`admin`, `manager`, `staff`, `guest`), xác thực JWT (Access Token 1h / Refresh Token 7d), băm mật khẩu `bcrypt` (10 rounds) và khóa phạm vi dữ liệu theo `branchId` / `tableId`.
  2. **Quản lý chuỗi Chi nhánh, Nhân sự & Thực đơn:** CRUD chi nhánh, bật/tắt trạng thái đồng bộ nhân sự, quản lý hồ sơ nhân viên (tìm kiếm, phân trang, thống kê), quản lý thực đơn (giá gốc/khuyến mãi, món nổi bật, bật/tắt còn–hết, xóa mềm/khôi phục, tải ảnh `/uploads`).
  3. **Quản lý Sơ đồ bàn, Phiên sử dụng & Guest Tablet:** Quản lý bàn ăn theo sức chứa (2/4/6/8), đặt trước (`reserved`), check-in (`occupied`), mở/đóng `TableHistory`, cấp tài khoản Tablet bàn (`role: guest`) tự đồng bộ trạng thái bàn mỗi 4 giây và hiển thị lời chào cá nhân hóa.
  4. **Gọi món, Tính tiền phía máy chủ & Thanh toán VietQR:** Gọi món/cộng dồn món vào đơn đang phục vụ (`serving`), tính tiền chuẩn phía máy chủ từ bảng `Menu` (chống sửa giá client), sinh mã VietQR động (`img.vietqr.io`) và tự động đóng `TableHistory`, giải phóng bàn về `available` khi thanh toán (`cash`, `banking`, `card`). *(Lưu ý: Backend đã có API hàng đợi bếp KDS `/api/orders/kitchen` và cập nhật trạng thái từng món, nhưng Frontend Flutter chưa có màn hình giao diện riêng cho Bếp.)*
  5. **Dashboard KPI, Cảnh báo vận hành & Báo cáo doanh thu đa kỳ:** Tổng hợp KPI ngày, % tăng trưởng so với hôm qua, so sánh hiệu quả từng chi nhánh, khung giờ cao điểm (`peak-hours`), món bán chạy (`best-sellers`), cảnh báo vận hành (`alerts`) và báo cáo doanh thu (`today`, `7days`, `month`, `year`).

## 2. Phạm vi MVP (Đã làm / Chưa làm)

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Hoàn thiện đặc tả yêu cầu (24 FR, 10 NFR theo ISO/IEC 25010, FDD, Use Case, 03 Activity Diagram, DFD 0–1, RTM phủ 24/24 FR, SRS IEEE 830); hoàn thiện sơ đồ kiến trúc C4 (C1–C2) và ERD 7 collection (`report/images/`); hoàn thiện Backend RESTful API (`src/lamsu-server` — 9 cụm route, 7 collection MongoDB, Swagger `/docs`, `/health`, deploy Render) và ứng dụng Flutter đa nền tảng (`src/lamsu-app` — 16 màn hình, Clean Architecture + BLoC, Guest Tablet, VietQR, Dashboard, deploy Vercel); nạp dữ liệu mẫu & 3 tài khoản demo live; xây dựng bộ kiểm thử tự động `16/16 PASS` (`tests/business_logic.test.js`), báo cáo kiểm thử (`report/TEST_REPORT.md`), báo cáo bảo mật (`report/SECURITY_REPORT.md`), khai báo AI (`AI_USAGE.md`), khảo sát thực tế ẩn danh (`n = 6`), báo cáo & slide bản cuối kỳ ẩn danh. |
| ⬜ Chưa làm | Màn hình giao diện riêng cho bộ phận Bếp (KDS UI trên Flutter — hiện mới có API KDS ở Backend); kiểm thử Widget/Integration tự động phía Flutter và Load Test trên MongoDB Atlas thực tế; nâng cấp đồng bộ thời gian thực WebSocket/SSE thay polling 4s; Webhook đối soát chuyển khoản VietQR tự động từ ngân hàng; in hóa đơn nhiệt tại quầy; review chéo độc lập từ nhóm khác. |
| 🚫 Ngoài phạm vi | Hạch toán kế toán thuế/hóa đơn điện tử, quản lý định lượng tồn kho nguyên vật liệu chi tiết, mô hình SaaS đa chủ chuỗi (`multi-tenant`) và tích hợp ứng dụng giao đồ ăn bên thứ ba. |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
    Admin["Quản trị viên (Admin)"] --> Client
    Manager["Quản lý chi nhánh (Manager)"] --> Client
    Staff["Nhân viên cơ sở (Staff)"] --> Client
    Guest["Thực khách tại bàn (Guest Tablet)"] --> Client

    subgraph Lamsu["Hệ thống Quản lý Chuỗi Nhà hàng Lamsu"]
        Client["lamsu-app\nFlutter (Clean Architecture + BLoC)\nWeb (Vercel) / Android / iOS / Desktop"]
        API["lamsu-server\nNode.js + Express 5 + Mongoose 9\nJWT + RBAC + Swagger (/docs)\nCloud (Render)"]
        DB[("MongoDB\n7 collections:\nauth, branches, staffs, tables,\ntablehistories, menu, orders")]
        Uploads["Static Storage\n(/uploads ảnh món ăn)"]
    end

    VietQR["Dịch vụ ngoài: VietQR\n(img.vietqr.io)"]

    Client -- "HTTPS / REST JSON (Bearer JWT)" --> API
    API -- "ODM Queries" --> DB
    API -- "Đọc / Ghi ảnh" --> Uploads
    Client -- "Sinh mã QR chuyển khoản động" --> VietQR
```

- **Ngôn ngữ / Framework & phiên bản:**
  - **Client (`src/lamsu-app`):** Flutter / Dart SDK `^3.11.5`, kiến trúc Clean Architecture + BLoC (`core_bloc`), `freezed ^3.1.0`, `injectable_generator`, `google_fonts`, `flutter_svg`, `image_picker`, đồng bộ cục bộ qua `LiveSyncBus` và phân quyền giao diện qua `RoleManager`.
  - **Backend (`src/lamsu-server`):** Node.js `>= 18.0.0`, Express `^5.2.1`, Mongoose `^9.10.1`, `jsonwebtoken ^9.0.3`, `bcrypt ^6.0.0`, `cors ^2.8.6`, `dotenv ^18.0.2`, `swagger-autogen ^2.23.7`, `swagger-ui-express ^5.0.1`, cấu hình triển khai Render (`render.yaml`).
  - **Cơ sở dữ liệu:** MongoDB (7 collection: `auth`, `branches`, `staffs`, `tables`, `tablehistories`, `menu`, `orders`).
- **Sơ đồ kiến trúc chi tiết:** Xem tại [`report/images/c4_level1_context.png`](report/images/c4_level1_context.png), [`report/images/c4_level2_container.png`](report/images/c4_level2_container.png) và [`report/images/erd_lamsu.png`](report/images/erd_lamsu.png).

## 4. Cài đặt, kiểm thử & cách sử dụng

**Yêu cầu môi trường:**
- Node.js `>= 18.0.0` (khuyến nghị Node 20+ / 24+ để chạy bộ test `node:test`) và npm
- MongoDB (cục bộ tại `mongodb://127.0.0.1:27017/lamsudatabase` hoặc MongoDB Atlas) nếu tự dựng server riêng
- Flutter SDK (hỗ trợ Dart `^3.11.5`) nếu chạy ứng dụng phía Client ở máy cục bộ

**1. Chạy bộ kiểm thử tự động Backend (không cần MongoDB, chạy ngay sau khi clone):**

```bash
cd src/lamsu-server
node --test --experimental-test-coverage tests/business_logic.test.js
```

Kết quả kỳ vọng: `16/16 PASS` (kiểm chứng JWT middleware, cô lập chi nhánh, chống IDOR bàn/đơn hàng, tính giá phía server, cộng dồn đơn, KDS hủy món, thanh toán giải phóng bàn và micro-benchmark 200 vòng). Chi tiết xem tại [`report/TEST_REPORT.md`](report/TEST_REPORT.md).

**2. Khởi chạy Backend (`src/lamsu-server`):**

```bash
cd src/lamsu-server
npm install

# Tạo file .env từ mẫu (chỉnh MONGODB_URI và JWT_SECRET)
cp .env.example .env

# Sinh tài liệu Swagger và chạy server (mặc định cổng 3000)
npm start
```

Sau khi chạy thành công:
- Kiểm tra trạng thái dịch vụ & MongoDB: `GET http://localhost:3000/health`
- Mở tài liệu OpenAPI / Swagger UI tương tác: `http://localhost:3000/docs`

**3. Khởi chạy Frontend (`src/lamsu-app`):**

```bash
cd src/lamsu-app
flutter pub get
flutter run -d chrome
```

**Kịch bản sử dụng chính (End-to-End):**
1. **Quản trị chuỗi, thực đơn & Dashboard doanh thu (UC-03):** Đăng nhập `admin@gmail.com` / `123456` → xem KPI tổng chuỗi, bảng so sánh chi nhánh `CN01`/`CN02`, quản lý danh mục chi nhánh, nhân sự và thực đơn.
2. **Tiếp đón khách & đồng bộ Tablet bàn (UC-01):** Đăng nhập `manager1@gmail.com` / `123456` → mở *Sơ đồ bàn* chi nhánh `CN01` → chọn bàn trống (`available`) → bấm *Check-in*, nhập tên khách và số người → hệ thống chuyển bàn sang `occupied`, mở `TableHistory` và Tablet bàn (`table01`) tự đồng bộ trong `<= 4 giây`.
3. **Gọi món tại bàn & Thanh toán VietQR (UC-02):** Đăng nhập `table01` / `123456` trên *Guest Tablet* → chọn món từ thực đơn còn hàng và bấm *Gọi món ngay* (`POST /api/order`) → mở tab *Bữa ăn & Thanh toán*, quét mã VietQR động và xác nhận thanh toán (`POST /api/order/:id/pay`) → hóa đơn chuyển `paid`, tự động đóng `TableHistory` và đưa bàn về `available`.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (Mã TV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP & triển khai | Hoàn thiện Backend (`lamsu-server` trên Render) & Flutter Web (`lamsu-app` trên Vercel), cấu hình Swagger `/docs` & `/health` | `173820_n50_tv1` | Hệ thống chạy live trên Vercel/Render, 3 luồng E2E hoạt động | ✅ |
| 12 | Nạp dữ liệu mẫu & chuẩn hóa nộp bài | Đổi slug `quan_ly_nha_hang` (`CS-25`), ẩn danh `submission.json`, nạp dữ liệu synthetic & 3 tài khoản demo live | `173820_n50_tv1` | Đăng nhập trực tiếp `admin`, `manager`, `guest` trên bản live | ✅ |
| 13 | Khảo sát & đánh giá | Thực hiện khảo sát ẩn danh người dùng (`n = 6`), tổng hợp định lượng/định tính và xếp hạng backlog cải tiến | `173820_n50_tv1` | Hoàn thành biểu đồ khảo sát & danh sách ưu tiên P1–P3 | ✅ |
| 14 | Kiểm thử, bảo mật & tài liệu hóa | Viết bộ 16 unit/security test (`business_logic.test.js`), `TEST_REPORT.md`, `SECURITY_REPORT.md`, `AI_USAGE.md`, cập nhật PDF báo cáo/slide cuối kỳ | `173820_n50_tv1` | 16/16 test PASS, Zero PII trên toàn bộ PR | ✅ |
| 15 | Phản biện & bảo vệ | Nộp `PHAN_BIEN.md` trả lời 3 câu hỏi phản biện PR #111 trước `25/12/2026` và chuẩn bị bảo vệ trực tiếp | `173820_n50_tv1`, `173820_n50_tv2` | Bảo vệ và trình diễn live đạt yêu cầu | 🚧 |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n50` (Lớp `173820`, Nhóm `50`, Case study `CS-25`) · **Thành viên (mã ẩn danh — bảng đối chiếu MSSV đặt riêng trong PDF nộp MS Teams):**
  - `173820_n50_tv1` — Phụ trách toàn bộ kiến trúc hệ thống, Backend API (`lamsu-server`), cơ sở dữ liệu MongoDB, ứng dụng Flutter (`lamsu-app`), triển khai cloud, kiểm thử tự động, bảo mật, khảo sát & tài liệu hóa (`100%` commit mã nguồn và tài liệu trong PR).
  - `173820_n50_tv2` — Thành viên đăng ký nhóm 50 (`0` commit trực tiếp trên repo).
- **Zero PII/PHI:** Xác nhận không ghi MSSV thật, email cá nhân, mật khẩu thật hay API key lên repo công khai; toàn bộ dữ liệu demo, nhân sự, khách hàng và hóa đơn là dữ liệu giả lập (synthetic).
- **Khai báo sử dụng AI:** Khai báo chi tiết đủ 8 mục bắt buộc tại [`AI_USAGE.md`](AI_USAGE.md).
- **Dữ liệu lớn (>10MB):** Không sử dụng bộ dữ liệu lớn; mọi tệp trong bài nộp đều nhỏ hơn 10 MB.

## Cấu trúc thư mục bài nộp

- `PHAN_BIEN.md` — Câu trả lời 3 câu hỏi phản biện PR #111 (kèm minh chứng file/commit/kết quả chạy)
- `AI_USAGE.md` — Khai báo sử dụng AI đầy đủ 8 mục theo quy định cuối kỳ
- `README.md` — Giới thiệu sản phẩm, tài khoản demo, cam kết luồng bảo vệ trực tiếp và hướng dẫn tái lập
- `submission.json` — Thông tin định danh bài nộp (`CS-25`, `quan_ly_nha_hang`, thành viên ẩn danh)
- `report/173820_n50_report.pdf` — Báo cáo tổng kết cuối kỳ (Tuần 1–15, bản ẩn danh gồm C4, ERD, kiểm thử, bảo mật, khảo sát `n = 6`)
- `report/TEST_REPORT.md` — Báo cáo kiểm thử tự động (16/16 PASS, độ phủ V8, benchmark, E2E và giới hạn)
- `report/SECURITY_REPORT.md` — Báo cáo rà soát bảo mật OWASP API Top 10, lỗ hổng tồn đọng và an toàn AI
- `report/images/` — Các sơ đồ kiến trúc C4 (C1–C2), ERD 7 collection và biểu đồ khảo sát thực tế
- `slides/173820_n50_slides.pdf` — Slide bảo vệ cuối kỳ (11 slide, bản ẩn danh)
- `src/lamsu-server/` — Mã nguồn Backend Node.js/Express + bộ test tự động `tests/business_logic.test.js`
- `src/lamsu-app/` — Mã nguồn ứng dụng Flutter Clean Architecture + BLoC
