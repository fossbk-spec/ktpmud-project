# Component Lab — Website tra cứu, mua bán và quản lý linh kiện điện tử

**Nhóm:** 173820_n31 | **Case study:** CS-23 (`linh_kien`) | **Bản nộp:** 20/12/2026

## 1. Giới thiệu sản phẩm

Component Lab giải quyết nhu cầu tra cứu, so sánh và mua linh kiện điện tử của sinh viên, người học kỹ thuật; đồng thời giúp cửa hàng quản lý hàng hóa, đơn hàng và tồn kho trên một hệ thống tập trung.

**Người dùng đích:** Khách hàng, nhân viên và chủ cửa hàng.

### Tính năng chính của MVP

- Tìm kiếm, lọc, xem thông số, tài liệu kỹ thuật và so sánh linh kiện.
- Lập danh sách vật tư (BOM), quản lý giỏ hàng và đặt hàng COD.
- Theo dõi, xác nhận và xử lý đơn hàng, giữ tồn để hạn chế bán vượt tồn.
- Quản lý danh mục, nhà cung cấp, vị trí kho, phiếu nhập/xuất/chuyển/điều chỉnh tồn.
- Xác thực, phân quyền, nhật ký hoạt động và thống kê doanh thu.

**Website:** [Component Lab](https://website-linh-kien.onrender.com/)

**Video demo:** [Xem video demo Component Lab](https://youtu.be/wWhzb2p8-Rg)

**Mã nguồn gốc:** [website-linh-kien](https://github.com/tranlam592006-beep/website-linh-kien)

**Pull Request nộp bài:** [PR #89](https://github.com/fossbk-spec/ktpmud-project/pull/89)

### Khảo sát nhu cầu (tổng hợp ẩn danh)

Khảo sát được thu thập qua Google Forms với 28 người tham gia; số liệu phân nhóm như sau:

| Đối tượng | Số người | Tỷ lệ |
|---|---:|---:|
| Sinh viên/người mua linh kiện | 26 | 92,9% |
| Chủ cửa hàng/người quản lý | 2 | 7,1% |
| **Tổng** | **28** | **100%** |

Do phần lớn mẫu là người mua, kết quả khảo sát chủ yếu phản ánh nhu cầu nhóm này; không khái quát hóa cho toàn bộ cửa hàng. Nội dung khảo sát và nhận xét định tính được trình bày trong [báo cáo tổng hợp](report/Bao_cao_173820_n31.docx). Không công khai dữ liệu phản hồi cá nhân hoặc đường dẫn quản trị biểu mẫu.

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Tra cứu, tìm kiếm, lọc và so sánh linh kiện |
| ✅ Đã làm | BOM, giỏ hàng, đặt hàng COD và theo dõi đơn |
| ✅ Đã làm | Giữ tồn, quản lý đơn hàng, sản phẩm và tồn kho |
| ✅ Đã làm | Phiếu nhập, xuất, xuất bán, chuyển và điều chỉnh kho |
| ✅ Đã làm | Xác thực, phân quyền, nhật ký hoạt động, báo cáo doanh thu |
| ✅ Đã làm | Kiểm thử tự động các nghiệp vụ cốt lõi; sao lưu/khôi phục có kiểm thử |
| ⬜ Chưa làm | Đánh giá hiệu năng với dữ liệu quy mô lớn |
| ⬜ Chưa làm | Kiểm thử đầy đủ trên nhiều trình duyệt, thiết bị và môi trường triển khai |
| ⬜ Chưa làm | Sao lưu tự động định kỳ trên môi trường triển khai |
| ⬜ Chưa làm | Kiểm thử xâm nhập chuyên sâu và rà soát toàn diện lỗ hổng phụ thuộc |
| 🚫 Ngoài phạm vi | Thanh toán trực tuyến, tích hợp đơn vị vận chuyển, hóa đơn điện tử, công nợ, hoàn trả sau giao và chatbot AI |

Trạng thái Đã làm mô tả phạm vi triển khai của mã nguồn và minh chứng hiện có, không đồng nghĩa mọi thành phần đã qua nghiệm thu độc lập.

## 3. Kiến trúc & công nghệ

Ứng dụng phân tách giao diện, API, tầng nghiệp vụ và cơ sở dữ liệu. Xác thực, phân quyền, đặt hàng, xác nhận chứng từ và cập nhật tồn được xử lý phía máy chủ.

```mermaid
flowchart LR
    U["Khách hàng / Nhân viên / Chủ cửa hàng"] --> F["React Frontend"]
    F --> A["Express REST API"]
    A --> S["Tầng nghiệp vụ"]
    S --> D[("PGlite / PostgreSQL")]
```

| Thành phần | Công nghệ |
|---|---|
| Frontend | React 19.3.1, Vite 8.3.5 |
| Backend | Node.js 24+, Express 5.3.0 |
| Cơ sở dữ liệu | PGlite 0.5.12; hỗ trợ PostgreSQL qua adapter pg |
| Kiểm thử | Node.js Test Runner |
| Triển khai | Render |
| Quản lý phiên bản | Git, GitHub |

### Cấu trúc và tài liệu kỹ thuật

- [src/frontend/](src/frontend/): Giao diện người dùng.
- [src/server/](src/server/): API, nghiệp vụ, cơ sở dữ liệu và bảo mật.
- [src/tests/](src/tests/): Kiểm thử tự động.
- [src/scripts/](src/scripts/): Tiện ích hỗ trợ chạy và sao lưu.
- [SRS – Đặc tả yêu cầu](report/SRS.md).
- [C4 Model – Kiến trúc](report/C4.md).
- [ERD – 14 bảng dữ liệu](report/ERD.md) và [schema SQL](src/server/schema.sql).
- [OpenAPI 3.0.3 – Đặc tả API](report/OPENAPI.yaml) (5 tuyến cụ thể và 22 hành động nghiệp vụ, mô tả 27 URL cụ thể).
- [RTM – Ma trận truy vết yêu cầu](src/docs/TRACEABILITY.md).

## 4. Cài đặt & cách sử dụng

### Môi trường

Node.js từ phiên bản 24, npm, Git và trình duyệt web. Cần Internet để cài thư viện lần đầu. Cơ sở dữ liệu mặc định PGlite giúp chạy local mà không cần PostgreSQL server riêng.

### Cài đặt và chạy

```bash
git clone --branch submit/linh_kien-173820_n31 https://github.com/tranlam592006-beep/ktpmud-project.git
cd ktpmud-project/submissions/linh_kien_173820_n31/src
npm ci
npm run dev
```

Truy cập http://localhost:5173/.

### Build và chạy production

Dừng tiến trình dev trước khi chạy bản production để tránh hai backend cùng truy cập thư mục dữ liệu.

```bash
npm run build
npm start
```

Truy cập http://localhost:3001/.

### Tài khoản và dữ liệu mẫu

Lần khởi chạy đầu tạo dữ liệu minh họa. Tài khoản chủ cửa hàng local có email `owner@nhom31.local`; mật khẩu khởi tạo được lưu cục bộ trong `data/first-login.txt`. Khách hàng có thể đăng ký qua giao diện; chủ cửa hàng có thể tạo nhân viên và phân quyền. Không tải file mật khẩu, dữ liệu cục bộ hoặc file .env lên GitHub. Thông tin đăng nhập demo trực tuyến nếu cần sẽ được cung cấp riêng, không đăng công khai mật khẩu.

### Kịch bản sử dụng

1. Khách hàng tìm kiếm linh kiện, xem chi tiết và so sánh → tạo BOM cho dự án.
2. Khách hàng đăng nhập → thêm linh kiện vào giỏ → nhập thông tin nhận hàng → đặt COD → xem đơn chờ xác nhận và lượng hàng giữ.
3. Chủ cửa hàng/nhân viên có quyền → xác nhận đơn → lập và xác nhận phiếu xuất bán → cập nhật giao hàng → hoàn thành và đối chiếu doanh thu.
4. Nhân viên có quyền → lập phiếu nhập → xác nhận phiếu → đối chiếu tồn tại vị trí và lịch sử biến động.

Xem [Hướng dẫn sử dụng](report/Huong_Dan_Su_Dung_Web_Component_Lab.docx) và [video demo](https://youtu.be/wWhzb2p8-Rg).

### Kiểm thử

Từ thư mục `src/`, chạy:

```bash
npm test
```

Kết quả lần chạy bổ sung được nhóm ghi nhận ngày 20/12/2026:

| Chỉ tiêu | Kết quả |
|---|---:|
| Tổng ca kiểm thử | 31 |
| Thành công | 31 |
| Thất bại | 0 |
| Bỏ qua | 0 |
| Tỷ lệ thành công | 100% |
| Tổng thời gian | 19,07 giây |

Bộ kiểm thử bao gồm xác thực, phân quyền, giỏ hàng/BOM, giữ tồn và chống đặt vượt tồn, các nghiệp vụ kho, giao dịch, sao lưu/khôi phục và dữ liệu đồng thời. Tỷ lệ thành công không phải độ bao phủ mã nguồn; log local không thay thế CI trên commit nộp cuối.

**Minh chứng:** [Test Report](report/TEST_REPORT.md) · [Log 1](report/Test_Result_01.png.webp) · [Log 2](report/Test_Result_02.png.webp).

Ảnh E2E minh họa: [Giỏ hàng](report/e2e-01-cart-redacted.png) · [Đơn chờ xác nhận](report/e2e-01-order-pending-redacted.png) · [Tồn kho](report/e2e-01-stock-overview.png). Các ảnh chỉ chứng minh những bước được thể hiện.

## 5. Hướng phát triển Tuần 11–15

Bảng dưới đây tổng hợp theo lộ trình của môn học, trạng thái cập nhật tại ngày 20/12/2026. Không khẳng định tất cả công việc đã hoàn thành đúng hạn từng tuần.

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành và minh chứng | Trạng thái |
|:---:|---|---|---|---|---|
| 11 | Chuẩn hóa MVP | Chốt yêu cầu, chức năng, giao diện và README | tv1, tv2, tv3 | [SRS](report/SRS.md), mã nguồn | ✅ Đã làm |
| 12 | Kiểm thử | Kiểm thử đặt hàng, xác thực, kho và phân quyền | tv2, tv3 | [Test Report](report/TEST_REPORT.md), 31/31 PASS trong lần chạy được ghi nhận | ✅ Đã làm |
| 13 | Bảo mật và AI | Rà soát phân quyền, xử lý dữ liệu và khai báo AI | tv2, tv3 | [Bảo mật và đánh giá AI](report/SECURITY_AI_REPORT.md), [AI_USAGE](AI_USAGE.md) | ✅ Đã làm báo cáo; còn giới hạn kiểm thử |
| 14 | Review chéo và demo | Rà soát nhóm N33 và quay video | tv1, tv3 | [Review chéo N33](report/ReviewCheo_N33.md), [video](https://youtu.be/wWhzb2p8-Rg) | ✅ Đã làm |
| 15 | Nghiệm thu | Hoàn thiện tài liệu, nộp PR và chuẩn bị bảo vệ | tv1, tv2, tv3 | [Báo cáo](report/Bao_cao_173820_n31.docx), [slide](slides/Slide_173820_n31.pptx), README | ✅ Tài liệu đã bổ sung; chờ xác nhận CI/PR |

### Danh mục hồ sơ nộp

| Hồ sơ | Minh chứng |
|---|---|
| Thông tin đăng ký | [submission.json](submission.json) |
| Yêu cầu và truy vết | [SRS](report/SRS.md), [RTM](src/docs/TRACEABILITY.md) |
| Kiến trúc, dữ liệu và API | [C4](report/C4.md), [ERD](report/ERD.md), [OpenAPI](report/OPENAPI.yaml) |
| Kiểm thử | [TEST_REPORT](report/TEST_REPORT.md) |
| Bảo mật và đánh giá AI | [SECURITY_AI_REPORT](report/SECURITY_AI_REPORT.md) |
| Khai báo sử dụng AI | [AI_USAGE](AI_USAGE.md) |
| Review chéo N33 | [ReviewCheo_N33](report/ReviewCheo_N33.md) |
| Báo cáo và khảo sát tổng hợp | [Báo cáo Word](report/Bao_cao_173820_n31.docx) |
| Slide bảo vệ | [Slide](slides/Slide_173820_n31.pptx) |
| Hướng dẫn sử dụng | [Hướng dẫn](report/Huong_Dan_Su_Dung_Web_Component_Lab.docx) |
| Video demo | [YouTube](https://youtu.be/wWhzb2p8-Rg) |
| Mã nguồn | [src/](src/) |

## 6. Nhóm & tuân thủ

**Mã nhóm:** 173820_n31. Danh sách thành viên được ẩn danh theo quy định.

### Bảng phân công/đóng góp

| Mã thành viên | Mảng phụ trách chính | Đầu việc |
|---|---|---|
| 173820_n31_tv1 | Phân tích yêu cầu và frontend | Khảo sát, SRS, giao diện người dùng, BOM/giỏ hàng, tổng hợp báo cáo và slide |
| 173820_n31_tv2 | Backend và dữ liệu | API, nghiệp vụ đơn/kho, cơ sở dữ liệu, C4, ERD, OpenAPI, kiểm soát bảo mật |
| 173820_n31_tv3 | Kiểm thử, tài liệu và bàn giao | Kiểm thử tự động, test report, review chéo, hướng dẫn sử dụng, video demo, quản lý hồ sơ GitHub |

Cả ba thành viên phối hợp tích hợp, rà soát lỗi, chạy thử sản phẩm, chuẩn bị báo cáo và bảo vệ. Bảng mô tả phân công theo mảng; không quy đổi thành tỷ lệ công sức nếu chưa có minh chứng.

### Tuân thủ và AI

- Dữ liệu demo là synthetic; thông tin khảo sát được trình bày ở dạng tổng hợp ẩn danh.
- Không công khai họ tên đầy đủ, MSSV thật, email cá nhân, điểm số, mật khẩu, API key, token hoặc file .env.
- Bảng đối chiếu mã thành viên với thông tin thật chỉ dùng trong bài nộp riêng trên MS Teams.
- Nhóm sử dụng ChatGPT để hỗ trợ phân tích, thiết kế, viết/sửa mã nguồn, đề xuất kiểm thử, review chéo, báo cáo và slide. AI không phải chức năng nghiệp vụ của website.
- Nhóm chịu trách nhiệm kiểm tra, chỉnh sửa, xác minh nội dung do AI hỗ trợ và kết quả kiểm thử thực tế. Chi tiết: [AI_USAGE.md](AI_USAGE.md).
- Không có bộ dữ liệu lớn bên ngoài được khai báo cho bản demo hiện tại.
- Bản nộp cuối cần đồng bộ commit dùng để chấm với bài làm PDF trên Teams. Trạng thái CI và commit SHA được xác nhận trên [PR #89](https://github.com/fossbk-spec/ktpmud-project/pull/89).
