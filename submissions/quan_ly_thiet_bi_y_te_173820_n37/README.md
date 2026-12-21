# MedEquip · CS-9 · N37

## 1. Giới thiệu sản phẩm

MedEquip giúp khoa sử dụng, phòng vật tư, kỹ thuật viên và ban giám đốc cùng theo dõi tình trạng thiết bị và lịch sử xử lý. Quản trị viên cấp quyền truy cập. Đề tài `quan_ly_thiet_bi_y_te` thuộc lớp 173820.

- Quản lý hồ sơ từng máy từ tiếp nhận, nghiệm thu đến khi ngừng sử dụng.
- Theo dõi sự cố từ lúc khoa báo hỏng đến lúc nhận lại máy sau sửa.
- Ghi nhận bảo trì, kiểm định và xử lý kết quả không đạt.
- Quản lý số dư vật tư, cấp phát cho khoa và truy xuất lô cần thu hồi.
- So sánh tình trạng thiết bị và chi phí sửa chữa theo khoa.

[Video demo MedEquip (6 phút 27 giây)](https://drive.google.com/file/d/1JbXmGoMz2vB9oYkse6Qqk_GbLmPTAHYy/view) · [Phiếu khảo sát người dùng](https://docs.google.com/forms/d/e/1FAIpQLSfdOIfZs1ppRitymiofGnGRNzDI_7PlWgoZIGyTmcFnECsQOQ/viewform) · [Kết quả khảo sát ẩn danh](report/Khao-sat.md)

[Mở MedEquip trên Render](https://ktpmud-demo.onrender.com/) · [Báo cáo](report/Bao-cao-cuoi-ky.pdf) · [Slide bảo vệ (PDF, 48 trang)](slides/N37-MedEquip-Slide-bao-ve.pdf) · [Hướng dẫn thao tác](report/Huong-dan-su-dung.pdf) · [Danh mục minh chứng](report/Minh-chung.md)

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| Đã làm | Năm vai trò, phân quyền theo khoa, tìm và chọn trong một ô, danh mục, Excel, xóa mềm và khôi phục, bàn giao, vận hành, sửa chữa, kiểm định, kho theo lô, biểu đồ và nhật ký. |
| Đã kiểm tra | 50 ca backend, 8 Gateway, 5 máy khách, 15 Edge. [Độ phủ](report/Coverage.md). [Kết quả và giới hạn](report/Test-Report-Final.md). |
| Chưa làm | Chưa đo p95 dưới tải, chưa diễn tập khôi phục định kỳ, chưa đánh giá tại một bệnh viện đang vận hành. |
| Ngoài phạm vi V12 | Giao dịch tài sản trước đây, hồ sơ bệnh nhân, kết nối máy vật lý, mô hình AI trong sản phẩm. Dữ liệu lịch sử được giữ khi nâng cấp. |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
  U["Năm vai trò"] --> W["React trong trình duyệt"]
  W -->|"HTTP cục bộ hoặc HTTPS trực tuyến"| G["Spring Cloud Gateway MVC"]
  G --> B["Spring Boot · nghiệp vụ và phân quyền"]
  B -->|"Spring JDBC · Flyway V1–V12"| D[("PostgreSQL")]
```

| Thư mục | Công nghệ và chức năng |
|---|---|
| [src/frontend](src/frontend/) | React 19.3.1, TypeScript 7.0.2, Vite 8.3.4, ExcelJS 4.4.0 và Playwright 1.64.1 |
| [src/backend](src/backend/) | Java 21, Spring Boot 3.5.16, Spring Security, PostgreSQL 14.22 trong môi trường thử nghiệm |
| [src/gateway](src/gateway/) | Cổng vào riêng cho ứng dụng web và API. Cấu hình phiên bản tại [pom.xml](src/gateway/pom.xml). |
| [src/scripts](src/scripts/) | Chuẩn bị công cụ, đóng gói, chạy và kiểm tra trên Windows |

[C4](report/C4-Model.md) · [Từ điển dữ liệu và ERD](report/CSDL.md) · [OpenAPI](report/API.md)

## 4. Cài đặt & cách sử dụng

### Chạy bản đóng gói trên Windows x64

Cần PowerShell, kết nối mạng lần đầu và các cổng 54329, 8080, 8081 còn trống. Microsoft Edge dùng cho kiểm thử giao diện. Chạy từ thư mục chứa README này. Giữ nguyên cấu trúc `src/`. Công cụ cục bộ được chuẩn bị bằng các script của dự án. Lần tải đầu phụ thuộc đường truyền.

**Cửa sổ 1** · Chuẩn bị công cụ, kiểm thử, đóng gói giao diện cùng backend và khởi động PostgreSQL riêng của dự án.

```powershell
Set-Location .\src
.\scripts\setup-tools.ps1
.\scripts\setup-frontend-tools.ps1
.\scripts\build-deployment.ps1
.\scripts\start-database.ps1
. .\scripts\environment.ps1
& "$env:JAVA_HOME\bin\java.exe" "-Djava.net.preferIPv4Stack=true" -jar .\backend\target\qltbyt-backend-0.1.0-SNAPSHOT.jar
```

**Cửa sổ 2** · Từ thư mục chứa README, sau khi backend báo đã khởi động, chạy Gateway.

```powershell
Set-Location .\src
.\scripts\start-gateway.ps1
```

Mở [ứng dụng qua Gateway](http://127.0.0.1:8081/) và [Swagger cục bộ](http://127.0.0.1:8080/swagger-ui/index.html). Dừng từng dịch vụ bằng Ctrl+C, sau đó chạy `.\scripts\stop-database.ps1` từ `src`. Dữ liệu cục bộ được giữ giữa các lần chạy.

**Tài khoản thử.** Khi khởi tạo cơ sở dữ liệu trống, bản cục bộ tạo admin, director, manager, manager2, technician và staff. Tra giá trị APP_DEMO_PASSWORD do script sinh riêng trong tệp cấu hình cục bộ. Dữ liệu online có thêm tài khoản trình diễn và bộ mẫu riêng. Không đưa mật khẩu vào Git. Trên web, vai trò Quản lý phòng vật tư hiển thị là Quản lý thiết bị.

### Chạy lại kiểm thử

Từ `src`, khi đã có công cụ và thư viện, chạy từng bộ riêng. Lệnh build-deployment ở trên đã bao gồm kiểm thử backend và Gateway.

```powershell
.\scripts\test-frontend.ps1
.\scripts\test-backend.ps1 -BundleWeb
.\scripts\build-gateway.ps1
```

Để chạy Edge, dùng bản đóng gói đang chạy trên hai cửa sổ riêng và **cơ sở dữ liệu thử nghiệm riêng** vì bài thử tạo thêm hồ sơ. Từ cửa sổ thứ ba ở `src` chạy

```powershell
. .\scripts\frontend-environment.ps1
$env:E2E_BASE_URL = 'http://127.0.0.1:8081'
Invoke-FrontendTask 'test:e2e'
```

### Ba kịch bản sử dụng

1. **Tiếp nhận thiết bị.** manager tải mẫu Excel, nhập mã mới, tên, khoa và loại máy hợp lệ. Kiểm tra bản xem trước và xác nhận. Máy xuất hiện ở bước chờ nghiệm thu. manager2 kiểm tra độc lập, sau đó staff của khoa nhận xác nhận bàn giao. [Ảnh nhập Excel](report/anh-nhap-excel.png).
2. **Sửa chữa.** staff chọn máy đang sử dụng tại khoa và báo hỏng. technician nhận phiếu, ghi chi phí và kết quả đã phục hồi. manager nghiệm thu. staff đúng khoa xác nhận nhận lại. Kiểm tra trạng thái máy và lịch sử trên cùng phiếu. [Ảnh báo hỏng](report/anh-bao-hong.png).
3. **Cấp vật tư.** manager nhập hai lô còn hạn của một mã vật tư mới, lần lượt 3 và 4 đơn vị. Cho lô đầu hết hạn sớm hơn. Cấp 5 đơn vị cho một khoa và kiểm tra sổ giao dịch. Hệ thống lấy 3 từ lô đầu, 2 từ lô sau, còn 2 đơn vị khả dụng. [Ảnh cấp phát](report/anh-cap-phat.png).

## 5. Hướng phát triển Tuần 11–15

Các tuần dưới đây theo mẫu README của lớp. Mốc ngày dùng để đối chiếu với nhật ký Git. [Tiến độ và quyết định](report/SDLC.md) ghi rõ thời điểm thực hiện.

| Tuần | Mục tiêu và đầu việc | Phụ trách theo phần việc | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|
| 11 | Chốt luồng chính, phân công | 173820_n37_tv1, 173820_n37_tv3 | Đặc tả và hướng dẫn chạy | Có bản đầu, PR chung nộp bổ sung ngày 09/12 |
| 12 | Kiểm thử nghiệp vụ và giao diện | 173820_n37_tv2, 173820_n37_tv3 | Có kết quả và khả năng tái lập | Đã có báo cáo v1 và kết quả V12 |
| 13 | Rà soát quyền truy cập và AI | 173820_n37_tv2, 173820_n37_tv3 | Có minh chứng và giới hạn | Đã có báo cáo, chưa đo tải |
| 14 | Hoàn thiện sản phẩm và đối chiếu phản hồi | Cả nhóm | Có review chéo, video và phiên bản chốt | Đã bổ sung [review N01](report/ReviewCheo_N01.md) và video ngày 20/12. Có thay đổi mã sau 14/12. |
| 15 | Đồng bộ V12 và hồ sơ bảo vệ | Cả nhóm | Tài liệu khớp mã, đủ sản phẩm và tag | Đã chạy kiểm thử V12. Chờ tài liệu bổ sung và duyệt bản nộp. |

## 6. Nhóm & tuân thủ

N37 · 173820_n37. 173820_n37_tv1 phụ trách tài liệu và tham gia frontend, 173820_n37_tv2 kiểm thử và tài liệu, 173820_n37_tv3 phụ trách backend và triển khai. [Phân công và tỷ lệ](report/Phan-cong-dong-gop.md).

Bản công khai dùng mã thành viên nội bộ. Dữ liệu nghiệp vụ minh họa và kiểm thử là giả lập, không thu thập thông tin bệnh nhân. Tài khoản thử được cấp qua kênh riêng. Nhóm dùng Codex hỗ trợ phân tích yêu cầu và lập trình. [Khai báo phạm vi hỗ trợ](AI_USAGE.md) có cả công việc biên tập và kiểm tra hồ sơ.

**Review chéo.** [Nhận xét sản phẩm An Tâm của N01](report/ReviewCheo_N01.md) theo phân công N37 → N01.

Nhóm chốt hồ sơ tại [tag v1.0](https://github.com/quangtfpearl/ktpmud-project/tree/v1.0/submissions/quan_ly_thiet_bi_y_te_173820_n37). Phiên bản ứng dụng dùng để kiểm thử là `23b5c66`. Video hiện dài 6 phút 27 giây, vượt thời lượng yêu cầu 3–5 phút.
