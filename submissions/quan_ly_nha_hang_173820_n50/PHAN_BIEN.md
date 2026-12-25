# Giải trình Phản biện Bài nộp Cuối kỳ — Nhóm N50 (`173820_n50`)

- **Pull Request:** https://github.com/fossbk-spec/ktpmud-project/pull/111
- **Thư mục nộp bài chính thức:** `submissions/quan_ly_nha_hang_173820_n50`
- **Case Study:** `CS-25` (`quan_ly_nha_hang`) — Lớp `173820`, Nhóm `50`
- **Thành viên (mã ẩn danh):** `173820_n50_tv1`, `173820_n50_tv2` *(không đưa MSSV thật, email cá nhân hay khóa bí mật lên repo công khai; bảng đối chiếu MSSV đặt riêng trong PDF nộp MS Teams)*
- **Ngày cập nhật phản biện:** `25/12/2026`

---

## Câu 1

> **Câu hỏi:** *"Slug `quan_ly_nha_hang` CS-25 đã được duyệt và nhóm đã đổi đúng: xác nhận đây là bản chính thức và nêu phần việc hoàn thành sau bản tuần 6, minh chứng bằng commit/file."*

### 1.1. Xác nhận bản nộp chính thức

Nhóm `173820_n50` xác nhận thư mục **`submissions/quan_ly_nha_hang_173820_n50`** trên **PR #111** (nhánh `submit/chuoi_nha_hang-173820_n50`) là **bản nộp cuối kỳ chính thức duy nhất** của nhóm cho đề tài **CS-25 (`quan_ly_nha_hang`)**. Thông tin định danh đã được chuẩn hóa đúng theo email duyệt slug của giảng viên tại [`submission.json`](submission.json) (`case_study_slug: "quan_ly_nha_hang"`, `case_study_id: "CS-25"`, `group_code: "173820_n50"`, `members: ["173820_n50_tv1", "173820_n50_tv2"]`), xác nhận qua commit `4214b54`.

### 1.2. Phần việc đã hoàn thành sau bản Tuần 6 (kèm minh chứng commit & file)

Sau mốc Tuần 6 (khi nhóm mới hoàn thành phân tích yêu cầu, Use Case, FDD, DFD, RTM và dự thảo SRS), nhóm đã hoàn thiện toàn bộ giai đoạn Thiết kế – Hiện thực – Triển khai – Kiểm thử – Đánh giá như sau:

| Giai đoạn / Hạng mục hoàn thành sau Tuần 6 | Chi tiết kết quả đạt được | Minh chứng cụ thể (Commit / File trong PR #111) |
|---|---|---|
| **1. Xây dựng hoàn chỉnh Backend RESTful API (`lamsu-server`)** | Hiện thực 8 phân hệ nghiệp vụ (`auth`, `branch`, `staff`, `table` + `tablehistory`, `menu`, `order`, `dashboard`, `upload`) với 9 cụm route, 7 collection MongoDB, xác thực JWT (1h/7d) + `bcrypt` (10 rounds), Swagger OpenAPI (`/docs`), `/health` và cấu hình cloud Render (`render.yaml`). | Commit `50fe16e` (`Add source`); các tệp trong `src/lamsu-server/server.js`, `src/lamsu-server/swagger.js`, `src/lamsu-server/render.yaml`, `src/lamsu-server/src/feature/` và `src/lamsu-server/src/models/`. *(Upstream repo nguồn: `lamsu-server@b11ce03`, `58bf687`, `be9baf6`.)* |
| **2. Xây dựng hoàn chỉnh Ứng dụng Flutter đa nền tảng (`lamsu-app`)** | Hiện thực 16 tính năng giao diện theo Clean Architecture + BLoC (`core_bloc`), phân quyền UI `RoleManager`, đồng bộ trạng thái `LiveSyncBus`, màn hình `GuestTabletView` tự polling mỗi 4s, tích hợp mã chuyển khoản động VietQR (`img.vietqr.io`) và cấu hình triển khai Web trên Vercel (`vercel.json`). | Commit `50fe16e`; các tệp trong `src/lamsu-app/lib/feature/`, `src/lamsu-app/core_bloc/`, `src/lamsu-app/vercel.json`. *(Upstream repo nguồn: `lamsu-app@903b5a0`, `6b431f0`, `aed49ee`.)* |
| **3. Triển khai sản phẩm Live, nạp dữ liệu mẫu & Video Demo** | Đưa Web App lên **https://lamsu-app.vercel.app/** kết nối Backend trên Render, nạp sẵn dữ liệu giả lập (2 chi nhánh `CN01`/`CN02`, 5 nhân sự, 6 bàn, 8 món, 3 đơn đã thanh toán, 1 bàn đang phục vụ) cùng 3 tài khoản demo đa vai trò và quay Video Demo đầy đủ luồng chính. | Commit `4214b54` & bản cập nhật phản biện `25/12/2026`; minh chứng trong [`README.md`](README.md) (mục *Sản phẩm Demo, Dữ liệu mẫu & Tài khoản Demo* và link Video Demo). |
| **4. Chuẩn hóa thư mục nộp bài, ẩn danh PII & tài liệu hóa kiến trúc** | Đổi đúng thư mục `submissions/quan_ly_nha_hang_173820_n50`, ẩn danh `members` trong `submission.json`, hoàn thiện sơ đồ C4 mức C1–C2, ERD 7 collection và tổng hợp khảo sát thực tế người dùng ẩn danh (`n = 6`). | Commit `4214b54` (`submission.json`); bản cập nhật `25/12/2026`: `report/images/c4_level1_context.png`, `report/images/c4_level2_container.png`, `report/images/erd_lamsu.png`, `report/images/survey_charts_collage.png`. |
| **5. Kiểm thử tự động, rà soát Bảo mật, Khai báo AI & Báo cáo/Slide cuối kỳ** | Bổ sung bộ 16 test tự động không phụ thuộc mạng (`16/16 PASS`), báo cáo kiểm thử, báo cáo bảo mật OWASP, khai báo `AI_USAGE.md` đủ 8 mục và thay thế báo cáo/slide bản Tuần 6 bằng bản tổng kết cuối kỳ ẩn danh (0 MSSV). | Bản cập nhật `25/12/2026`: `src/lamsu-server/tests/business_logic.test.js`, `report/TEST_REPORT.md`, `report/SECURITY_REPORT.md`, `AI_USAGE.md`, `report/173820_n50_report.pdf`, `slides/173820_n50_slides.pdf`. |

---

## Câu 2

> **Câu hỏi:** *"PR chưa có test report, báo cáo bảo mật/AI, `AI_USAGE.md` và review chéo; báo cáo/slide còn bản tuần 6: nhóm giải thích, bổ sung các mục còn thiếu trong bản cập nhật và nêu rõ phần nào không bổ sung được."*

### 2.1. Giải thích nguyên nhân còn thiếu ở lần nộp trước

1. **Hiểu nhầm kênh nộp tài liệu cuối kỳ:** Ở đợt nộp ngày `20/12/2026` (commit `9078485`, `50fe16e`, `4214b54`), nhóm mới tổng hợp phần kiểm thử, bảo mật, khảo sát và khai báo AI vào **Phiếu trả lời PDF nộp trên MS Teams Assignment**, nhưng hiểu nhầm rằng không cần tách thành các tệp độc lập (`TEST_REPORT.md`, `SECURITY_REPORT.md`, `AI_USAGE.md`) trong thư mục PR trên GitHub.
2. **Báo cáo và slide chưa cập nhật từ bản Tuần 6:** Ở commit `9078485` và `782f6a2`, tệp báo cáo và slide trong `report/` và `slides/` vẫn dựa trên bản Tuần 6 (chỉ gồm các mục 1–7 về đặc tả SRS/RTM, thiếu phần kiến trúc C4/ERD, hiện thực, kiểm thử, bảo mật, khảo sát và còn dính MSSV trên trang bìa).

### 2.2. Các hạng mục ĐÃ bổ sung đầy đủ trong bản cập nhật này (kèm minh chứng)

| Hạng mục còn thiếu | Tệp đã bổ sung / cập nhật trong PR #111 | Minh chứng cụ thể về nội dung & kết quả kiểm chứng |
|---|---|---|
| **1. Kiểm thử tự động & Test Report** | [`src/lamsu-server/tests/business_logic.test.js`](src/lamsu-server/tests/business_logic.test.js) & [`report/TEST_REPORT.md`](report/TEST_REPORT.md) | Chạy thực tế bằng `node --test --experimental-test-coverage tests/business_logic.test.js` đạt **`16/16 PASS`** (`181.51 ms`), kiểm chứng trực tiếp mã nguồn production: `auth.middleware.js` (`100%` line/branch/func), `k.js` (`100%`), `error/success.response.js` (`100%`), `order.service.js` (`58.29%` line), `table.service.js` (`37.82%` line); micro-benchmark 200 vòng `createOrAppendOrder + payOrder` đạt **`P50 = 0.049ms | P95 = 0.187ms | P99 = 0.927ms`**; kèm ma trận kiểm thử E2E 3 vai trò trên bản live và mục giới hạn kiểm thử. |
| **2. Báo cáo Bảo mật & An toàn AI** | [`report/SECURITY_REPORT.md`](report/SECURITY_REPORT.md) | Đối chiếu OWASP API Top 10 (BOLA/IDOR đã test tại `TC-05/06/09/14`, JWT/bcrypt, chống sửa giá phía server tại `TC-10`, `toJSON` ẩn trường nhạy cảm trong `auth.model.js`, Zero PII); công khai trung thực **6 lỗ hổng / nợ kỹ thuật** cần xử lý trước khi lên production (`POST /api/auth/register` mở công khai, fallback `JWT_SECRET`, `tabletPassword`, thiếu Webhook VietQR, thiếu rate-limit/helmet, thiếu MongoDB Transaction cho `payOrder`). |
| **3. Khai báo sử dụng AI** | [`AI_USAGE.md`](AI_USAGE.md) | Đầy đủ **8 mục bắt buộc** theo Mục VII đề Đánh giá cuối kỳ: công cụ/mô hình (Antigravity/Gemini, ChatGPT), thành viên sử dụng (`173820_n50_tv1`) & mốc thời gian, danh sách nhiệm vụ, mô tả prompt ẩn danh, đầu ra chấp nhận/sửa/loại bỏ, quy trình kiểm chứng, các lỗi AI đã phát hiện (suy diễn màn hình UI Bếp riêng, sai chữ ký `SuccessResponse` ở lần chạy `TC-01` đầu tiên) và người chịu trách nhiệm cuối cùng (`173820_n50_tv1`). |
| **4. Báo cáo & Slide bản Cuối kỳ (thay bản Tuần 6 + ẩn danh 0 PII)** | [`report/173820_n50_report.pdf`](report/173820_n50_report.pdf), [`slides/173820_n50_slides.pdf`](slides/173820_n50_slides.pdf) & thư mục [`report/images/`](report/images/) | Đã xóa bỏ hai file `.docx`/`.pptx` bản Tuần 6 cũ (`BTL_N50_...`), thay bằng bản PDF tổng kết Tuần 1–15 (Báo cáo cuối kỳ + 11 Slide bảo vệ) có đầy đủ sơ đồ C4 mức C1–C2, ERD 7 collection, kiến trúc mã nguồn, kết quả test `16/16`, rà soát bảo mật, biểu đồ khảo sát thực tế `n = 6`, backlog cải tiến và cam kết bảo vệ; **đã loại bỏ hoàn toàn MSSV thật** trên toàn bộ trang bìa và nội dung. |

### 2.3. Các phần KHÔNG thể bổ sung được trong bản cập nhật này (Nêu rõ trung thực)

Nhóm tuân thủ nguyên tắc minh bạch, **không tự tạo giả lập minh chứng** và công khai rõ 3 phần chưa thể bổ sung kịp trước hạn `25/12/2026`:

1. **Review chéo độc lập từ nhóm khác (`review chéo`):** Nhóm chưa có biên bản review chéo thực tế từ một nhóm bạn khác trong lớp và tuyệt đối không tự bịa đặt nhận xét review chéo. Để bù đắp một phần khâu rà soát chất lượng, nhóm đã thực hiện tự rà soát kỹ thuật có bằng chứng tự động (`16/16` unit/security test, danh sách 6 rủi ro bảo mật tại `report/SECURITY_REPORT.md`, chạy bộ kiểm tra tự động `scripts/validate_submission.py`) kết hợp khảo sát trải nghiệm ẩn danh từ 6 người dùng thử độc lập (`n = 6`, trình bày tại `report/173820_n50_report.pdf` Mục 5 và `report/images/survey_charts_collage.png`).
2. **Kiểm thử tự động phía giao diện Flutter (`flutter test`) và Load Test / Transaction Test trên MongoDB Atlas thực tế:** Bộ test tự động hiện tại mới kiểm chứng tầng nghiệp vụ Backend bằng in-memory mock; chưa kịp viết Widget/Integration Test cho 16 màn hình Flutter và chưa đo tải HTTP đồng thời trên môi trường cloud (đã công khai rõ tại `report/TEST_REPORT.md` Mục 5).
3. **Màn hình giao diện riêng cho bộ phận Bếp (KDS UI) & Webhook đối soát VietQR tự động:** Hiện Backend đã có API KDS (`src/lamsu-server/src/feature/order/order.service.js`: `getKitchenOrders`, `updateOrderItemStatus`), nhưng ứng dụng Flutter chưa có màn hình Bếp riêng và việc xác nhận thanh toán VietQR vẫn xác nhận thủ công trên ứng dụng. Nhóm không vội chắp vá tính năng mới ngay sát hạn nộp để tránh ảnh hưởng độ ổn định của bản demo bảo vệ, đồng thời đã ghi rõ vào mục *Chưa làm* tại [`README.md`](README.md) Mục 2 và lộ trình cải tiến tại [`report/173820_n50_report.pdf`](report/173820_n50_report.pdf) Mục 5.1.

---

## Câu 3

> **Câu hỏi:** *"Sản phẩm demo chạy ở đâu, dữ liệu mẫu và tài khoản demo hai vai trò thế nào? Chỉ rõ trong README và cam kết luồng trình diễn trực tiếp khi bảo vệ."*

### 3.1. Địa chỉ chạy sản phẩm demo, dữ liệu mẫu và tài khoản demo (đã chỉ rõ đầu `README.md`)

Tất cả thông tin dưới đây đã được trình bày rõ ngay phần đầu tệp [`README.md`](README.md) (mục *Sản phẩm Demo, Dữ liệu mẫu & Tài khoản Demo*):

- **Nơi chạy sản phẩm demo:**
  - **Frontend Web App (Vercel — truy cập trực tiếp trên trình duyệt):** **https://lamsu-app.vercel.app/** (cấu hình tại `src/lamsu-app/vercel.json`).
  - **Backend RESTful API (Render):** Triển khai từ `src/lamsu-server` (cấu hình tại `src/lamsu-server/render.yaml`, có endpoint kiểm tra sức khỏe `/health` và tài liệu Swagger `/docs`).
  - **Video Demo dự phòng (đã quay đủ luồng chính):** https://drive.google.com/file/d/1Lzhunrs_JakZy2AiuVhgK7cdadi0SS6O/view?usp=drive_link.
- **Dữ liệu mẫu đã nạp sẵn (dữ liệu giả lập synthetic, 0 PII):** `02` chi nhánh (`CN01`, `CN02`), `05` nhân sự, `06` bàn ăn, `08` món ăn trong thực đơn (gồm món giá gốc & món khuyến mãi), `03` đơn hàng đã thanh toán để Dashboard hiển thị ngay chỉ số doanh thu/KPI và `01` bàn đang phục vụ đồng bộ với máy tính bảng `table01`.
- **Tài khoản demo đa vai trò (3 vai trò đang hoạt động trực tiếp trên bản live — vượt yêu cầu tối thiểu 2 vai trò):**

| Vai trò | Tên đăng nhập | Mật khẩu | Luồng kiểm thử chính |
|---|---|---|---|
| **Quản trị viên chuỗi (`admin`)** | `admin@gmail.com` | `123456` | Xem Dashboard KPI tổng chuỗi, so sánh chi nhánh `CN01`/`CN02`, quản trị chi nhánh, nhân sự & thực đơn |
| **Quản lý chi nhánh (`manager`)** | `manager1@gmail.com` | `123456` | Quản lý sơ đồ bàn chi nhánh `CN01`, thao tác Check-in / Đặt bàn / Check-out, quản lý tài khoản bàn |
| **Máy tính bảng tại bàn (`guest`)** | `table01` | `123456` | Nhận lời chào tự động (polling 4s), chọn/cộng dồn món, sinh mã VietQR động & xác nhận thanh toán |

### 3.2. Cam kết luồng trình diễn trực tiếp khi bảo vệ

Nhóm cam kết trình diễn trực tiếp **không cắt ghép** trên bản web live **https://lamsu-app.vercel.app/** (đồng thời đã ghi nguyên văn cam kết trong [`README.md`](README.md) mục *Cam kết luồng trình diễn trực tiếp khi bảo vệ*):

1. **Chuẩn bị trước giờ bảo vệ 5 phút:** Truy cập đánh thức Backend trên Render Free Tier (tránh độ trễ cold-start 20–40 giây) và mở sẵn 2 cửa sổ trình duyệt (cửa sổ quản trị/quản lý và cửa sổ ẩn danh dành cho Tablet bàn `table01`).
2. **Bước 1 (Vai trò `admin` — `admin@gmail.com`):** Trình bày Dashboard KPI, ghi nhận mốc doanh thu/số đơn trước khi giao dịch, duyệt danh sách chi nhánh `CN01`/`CN02` và thực đơn.
3. **Bước 2 (Vai trò `manager` — `manager1@gmail.com`):** Mở *Sơ đồ bàn* chi nhánh `CN01`, thực hiện **Check-in** một lượt khách mới vào Bàn 01 → chứng minh bàn chuyển trạng thái `occupied`.
4. **Bước 3 (Vai trò `guest` — `table01`):** Chuyển sang cửa sổ Guest Tablet Bàn 01 → chứng minh lời chào tên khách tự động đồng bộ trong `<= 4 giây` → chọn món, gọi món (và gọi thêm món để chứng minh cơ chế cộng dồn đơn hàng + tính tiền phía máy chủ) → mở thanh toán **VietQR động** đúng số tiền và xác nhận thanh toán.
5. **Bước 4 (Kiểm chứng vòng tròn khép kín & chạy test tại chỗ):** Quay lại màn hình `manager1@gmail.com` xác nhận Bàn 01 tự động trở về trạng thái trống (`available`); quay lại `admin@gmail.com` xác nhận doanh thu Dashboard cộng đúng giá trị hóa đơn vừa thanh toán; cuối cùng chạy trực tiếp lệnh `node --test --experimental-test-coverage tests/business_logic.test.js` ngay trên terminal để chứng minh `16/16` test tự động PASS.
6. **Phương án dự phòng rủi ro mạng phòng bảo vệ:** Nhóm chuẩn bị sẵn môi trường chạy cục bộ (`localhost`) từ chính mã nguồn trong PR #111 cùng Video Demo dự phòng nếu mạng tại phòng bảo vệ gặp sự cố gián đoạn kết nối cloud.
