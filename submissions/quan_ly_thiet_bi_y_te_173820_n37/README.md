# Quản lý thiết bị y tế — CS-9

## 1. Giới thiệu sản phẩm

Nhóm `173820_n37` triển khai case study `quan_ly_thiet_bi_y_te`. Ứng dụng tập trung hồ sơ thiết bị, lịch sử kỹ thuật và thông tin tồn kho để nhân viên khoa, kỹ thuật viên, cán bộ quản lý thiết bị và quản trị viên theo dõi cùng một dữ liệu theo thẩm quyền. [Bản demo trực tuyến](https://ktpmud-demo-gateway.onrender.com/)

- Tra cứu thiết bị theo khoa, mã, tên và trạng thái. Xem biểu đồ hiện trạng theo khoa và chủng loại.
- Ghi nhận báo hỏng, xử lý sửa chữa, nghiệm thu độc lập và bàn giao lại cho khoa.
- Điều chuyển thiết bị, theo dõi đề xuất mua sắm, kiểm kê và thanh lý.
- Nhập, cấp phát vật tư theo hạn dùng và truy xuất lịch sử theo lô.
- Quản lý tài khoản, vai trò, phạm vi khoa và danh mục dùng chung.

## 2. Phạm vi MVP

| Trạng thái | Phạm vi |
|---|---|
| Đã làm | Giao diện React và API Spring Boot cho hồ sơ thiết bị, nghiệp vụ kỹ thuật, quản lý tài sản, vật tư, danh mục và tài khoản. Gateway định tuyến web và API. Các quyền và giới hạn dữ liệu theo khoa được kiểm tra phía backend. |
| Đã kiểm thử | Backend **43/43** ca, Gateway **8/8** ca, frontend **5/5** ca trên bản sửa ngày điều chuyển. Kết quả và giới hạn ở [Test Report v1](report/Test-Report-v1.md). |
| Chưa hoàn tất | Chưa có số liệu độ bao phủ module và p95 dưới tải. Chưa xác minh toàn bộ các bước trên một máy sạch chỉ bằng README này. Review chéo, video demo và bản phát hành cuối được theo dõi riêng. |
| Ngoài phạm vi | Hồ sơ bệnh án, dữ liệu bệnh nhân, kết nối thiết bị vật lý và mô hình AI chạy trong ứng dụng. |

## 3. Kiến trúc và công nghệ

```mermaid
flowchart LR
  U["Nhân viên khoa, kỹ thuật viên, quản lý, quản trị viên"] --> W["Web UI · React"]
  W -->|"REST JSON qua HTTPS"| G["API Gateway · Spring Cloud Gateway MVC"]
  G -->|"HTTP và Bearer token"| B["Backend · Spring Boot, Spring Security, Spring JDBC"]
  B -->|"Kết nối JDBC"| D[("PostgreSQL · Flyway")]
```

Frontend dùng React 19.3.1, TypeScript 7.0.2, Vite 8.3.4 và pnpm 11.25.0. Backend dùng Java 21, Spring Boot 3.5.16 và PostgreSQL 14.22 trong môi trường kiểm thử. Gateway dùng Spring Cloud Gateway MVC. Khi trình diễn online, Gateway và backend chạy trên Render, dữ liệu PostgreSQL đặt tại Neon.

| Đường dẫn | Nội dung |
|---|---|
| [`src/backend/`](src/backend/) | API, phân quyền, nghiệp vụ, Flyway và kiểm thử tích hợp PostgreSQL |
| [`src/frontend/`](src/frontend/) | Web React, kiểm thử client và Playwright |
| [`src/gateway/`](src/gateway/) | Định tuyến và kiểm thử với upstream mô phỏng |
| [`src/scripts/`](src/scripts/) | Cài công cụ, chạy local và đóng gói trên Windows |
| [`report/`](report/) | Đặc tả, mô hình kiến trúc, kết quả kiểm thử và báo cáo bảo mật/AI |

## 4. Cài đặt và cách sử dụng

Trên Windows x64, mở PowerShell ở thư mục chứa README. Lần đầu cần mạng để tải Java, Maven, Node.js và thư viện. Các lệnh dưới đây chạy từ `src/`:

```powershell
Set-Location src
.\scripts\setup-tools.ps1
.\scripts\setup-frontend-tools.ps1
.\scripts\build-deployment.ps1
.\scripts\start-database.ps1
```

Trong cửa sổ PowerShell thứ hai ở `src/`, chạy `.\scripts\start-backend.ps1`. Trong cửa sổ thứ ba ở `src/`, chạy `.\scripts\start-gateway.ps1`. Mở [giao diện local qua Gateway](http://127.0.0.1:8081/). Lần khởi động sạch tạo dữ liệu giả lập và bốn tài khoản `admin`, `manager`, `staff`, `technician`. Mỗi bản local tự tạo giá trị đăng nhập thử trong cấu hình riêng của máy. Dùng giá trị `APP_DEMO_PASSWORD` trong `.env.local` do script tạo.

Kiểm tra quick test từ `src/`:

```powershell
.\scripts\test-backend.ps1 -BundleWeb
.\scripts\build-gateway.ps1
.\scripts\test-frontend.ps1
```

### Ba kịch bản sử dụng

1. **Tra cứu thiết bị.** Đăng nhập với vai trò quản lý, mở **Thiết bị y tế**, tìm theo mã hoặc tên, thêm bộ lọc khoa rồi mở hồ sơ. Danh sách và hồ sơ tuân theo phạm vi được cấp. [Ảnh danh sách thiết bị giả lập](report/anh-thiet-bi.png)
2. **Đối chiếu thiết bị theo khoa.** Mở **Tổng quan**, chọn một khoa trong biểu đồ, xem số thiết bị theo trạng thái và tỷ lệ của từng chủng loại tại khoa. [Ảnh tổng quan khoa](report/anh-bieu-do-theo-khoa.png)
3. **Cấp vật tư.** Dùng tài khoản quản trị demo, mở **Kho vật tư**, chọn **Nhập kho**, nhập lô và hạn dùng, sau đó cấp một phần cho khoa. Đối chiếu tồn và nơi nhận trong **Tồn theo lô** hoặc **Truy xuất lô**. [Ảnh tồn kho sau cấp phát](report/anh-ton-kho.png)

Thử điều chuyển trên local bằng vai trò có quyền lập hoặc duyệt và nhân viên thuộc khoa đích. Duyệt phiếu đến ngày theo lịch Việt Nam sẽ chuyển phiếu sang chờ nhận, giữ khoa cũ cho đến khi khoa đích xác nhận.

## 5. Hướng phát triển Tuần 11–15

Các mốc dưới đây đối chiếu theo ngày hạn trong hướng dẫn môn học. Vai trò phụ trách nêu theo phân công của nhóm ở mục 6.

| Mốc | Mục tiêu và đầu việc | Phụ trách | Tiêu chí và trạng thái |
|---|---|---|---|
| 25/11 | Chốt phạm vi demo, chuẩn bị hướng dẫn chạy và hồ sơ nhóm | `202414086`, `202414331`, `202414055` | README đủ sáu mục và `submission.json` đưa vào PR nộp bù. |
| 30/11 | Tổng hợp kiểm thử tự động và E2E | `202414331`, `202414055`, `202414086` | Có [Test Report v1](report/Test-Report-v1.md) với môi trường chạy, kết quả và ca điều chuyển hồi quy. |
| 07/12 | Rà soát phân quyền, phiên đăng nhập, cấu hình và đánh giá việc dùng AI | `202414331`, `202414086` | Có [báo cáo bảo mật và đánh giá AI](report/Bao-cao-bao-mat-va-danh-gia-AI.md). Còn thiếu độ bao phủ và số đo hiệu năng dưới tải. |
| 14/12 | Review chéo, chốt mã và quay video demo 3–5 phút | `202414086`, `202414055`, `202414331` | Cần lưu đường dẫn review, xác định phiên bản đóng băng và hoàn thành video. |
| 20/12 | Chuẩn bị bản cuối, slide, video và tag `v1.0` | `202414086`, `202414055`, `202414331` | Cần rà file, cập nhật README và mở PR bản cuối theo tiến độ. |

## 6. Nhóm và tuân thủ

| MSSV | Vai trò chính |
|---|---|
| `202414086` | Tổng hợp và trình bày báo cáo |
| `202414055` | Frontend và kiểm thử giao diện |
| `202414331` | Backend và triển khai bản demo |

Dữ liệu trình diễn và kiểm thử trong bộ nộp là dữ liệu mô phỏng. Hồ sơ nộp định danh thành viên bằng MSSV. Nhóm dùng Codex để hỗ trợ đặc tả, mã, kiểm thử và tổng hợp tài liệu. Kết quả được đối chiếu riêng theo mã, log và môi trường trong báo cáo.
