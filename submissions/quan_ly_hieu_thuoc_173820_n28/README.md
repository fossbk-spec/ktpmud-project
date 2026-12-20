# Phần mềm quản lý hiệu thuốc — quan_ly_hieu_thuoc_173820_n28

> Ứng dụng desktop giúp chủ hiệu thuốc gia đình tự động hóa bán hàng, quản lý kho thuốc (kể cả hạn sử dụng), nhập hàng và theo dõi doanh thu thay cho sổ sách và Excel.

## 1. Giới thiệu sản phẩm

- **Case study (slug):** quan_ly_hieu_thuoc · **Mã lớp:** 173820 · **Nhóm:** N28
- **Bài toán:** Ở mô hình hiệu thuốc gia đình, một người phải vừa đứng quầy, vừa quản lý kho, vừa hạch toán thu chi. Ghi chép thủ công làm tra cứu chậm, khó kiểm soát hạn sử dụng thuốc và dễ sai sót khi đối soát tiền.
- **Người dùng đích:** Chủ nhà thuốc / người quản lý (toàn quyền, theo dõi kho và doanh thu); nhân viên bán hàng / dược sĩ đứng quầy (tra cứu thuốc, lập hóa đơn).
- **Tính năng chính của MVP:**
  1. Quản lý thuốc: thêm, sửa, xóa, tìm theo tên hoặc mã thuốc, theo dõi tồn kho và cảnh báo thuốc sắp hết hạn.
  2. Bán hàng: tìm khách hàng và thuốc, lập hóa đơn, tự trừ tồn kho.
  3. Nhập hàng và quản lý nhà cung cấp: lập phiếu nhập, tự cộng tồn kho.
  4. Quản lý khách hàng: lưu thông tin theo mã khách hàng, tìm theo tên hoặc số điện thoại.
  5. Báo cáo và thống kê doanh thu, chi phí, lợi nhuận; quản lý tài khoản đăng nhập.
- **Demo:** `https://drive.google.com/drive/folders/1qAURnztQ2D8s_WRqDNM11exBHIWJh6fI?usp=drive_link` 

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Quản lý thuốc; quản lý khách hàng; bán hàng và lập hóa đơn; quản lý nhà cung cấp; quản lý nhập hàng; báo cáo và thống kê; quản lý tài khoản (đăng nhập, đổi mật khẩu, cấp tài khoản); cảnh báo thuốc sắp hết hạn. Kết nối SQL Server qua JDBC; mô hình phân lớp UI – Model – DAO – Utils; có Test Report thủ công ghi nhận 37/37 Pass ở biên bản cũ; sau rà soát tĩnh, 4 ca TC-08, TC-09, TC-18 và TC-27 đã chuyển sang chưa xác minh/cần chạy lại. |
| ✅ Đã rà soát, còn nợ kỹ thuật | Đã lập báo cáo bảo mật; các tồn tại chưa khắc phục gồm mật khẩu chưa băm, credential CSDL hard-code, phân quyền chủ yếu ở giao diện, chưa có lockout/audit log/backup tự động. Chi tiết tại [Security Review](report/09_SECURITY_REVIEW.md). |
| 🚧 Chưa hoàn thiện | Kiểm thử tự động JUnit chưa có bằng chứng chạy; bốn test case TC-08, TC-09, TC-18 và TC-27 cần chạy lại/đối chiếu bổ sung. |
| ⬜ Chưa làm / chưa xác nhận hoàn thiện | Đăng ký khách VIP; lưu tuổi, diễn biến bệnh và cách dùng thuốc của khách (hiện bảng Khách Hàng chỉ có trường ghi chú). |
| 🚫 Ngoài phạm vi | Quản lý chuỗi nhiều chi nhánh và đồng bộ dữ liệu trực tuyến; kết nối máy quét mã vạch và máy in hóa đơn nhiệt; thanh toán tự động. |

Nhóm ghi nhận thẳng rằng sản phẩm mới đảm bảo các chức năng cơ bản, câu lệnh SQL chưa tối ưu và mã nguồn cần được dọn gọn thêm.

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
  U[Chủ nhà thuốc / Dược sĩ] --> UI[Giao diện Java Swing]
  subgraph APP[Ứng dụng desktop Java]
    UI --> BL[Lớp nghiệp vụ - Model]
    BL --> DAO[Lớp truy cập dữ liệu - DAO]
    DAO --- UT[Utils]
  end
  DAO -->|JDBC| DB[(SQL Server)]
```

- **Công nghệ:** Java JDK 26 (giao diện Swing / AWT kết hợp thư viện flatlaf-3.7.1), quản lý dự án bằng Apache Maven (pom.xml), Microsoft SQL Server 2025 (bản Express) kết nối qua JDBC (mssql-jdbc-12.6.1.jre11); phát triển bằng Apache NetBeans IDE, SQL Server Management Studio, Draw.io.
- **CSDL:** chuẩn hóa 3NF gồm 8 bảng: Thuốc, Khách Hàng, Nhà Cung Cấp, Hóa Đơn, Chi Tiết Hóa Đơn, Phiếu Nhập, Chi Tiết Phiếu Nhập, Tài Khoản.
- **Cấu trúc thư mục `src/`:**
```text
src/
└── main/
    └── java/
        └── com/
            └── pharmarcy/
                ├── dao/        # Lớp truy cập dữ liệu (DAO) thao tác với SQL Server
                ├── main/       # Lớp khởi chạy ứng dụng (Pharmarcy.java)
                ├── model/      # Các lớp thực thể dữ liệu (Thuốc, Hóa đơn, Khách hàng,...)
                ├── ui/         # Giao diện người dùng Java Swing
                └── utils/      # Tiện ích kết nối CSDL (DatabaseConnect.java) và phiên đăng nhập (Auth.java)
```
## 4. Cài đặt & cách sử dụng

**Yêu cầu môi trường:** Java Development Kit (`JDK 26`), Microsoft SQL Server 2025 (bản Express) kèm SQL Server Management Studio, Apache Maven (`pom.xml` tự động tải thư viện `mssql-jdbc-12.6.1.jre11` và `flatlaf-3.7.1`).

```bash
git clone -b submit/quan_ly_hieu_thuoc-173820_n28 https://github.com/tranvan130106-hub/ktpmud-project.git
cd ktpmud-project/submissions/quan_ly_hieu_thuoc_173820_n28
```

1. Mở SQL Server Management Studio, chạy lần lượt 2 script tạo CSDL và dữ liệu mẫu nằm ngay trong thư mục nộp bài của nhóm: `database_pharmarcy.sql` (tạo CSDL, bảng và dữ liệu thuốc/hóa đơn mẫu) và `danh sách tài khoản.sql` (tạo dữ liệu tài khoản đăng nhập mẫu).
2. Cấu hình chuỗi kết nối SQL Server (tên server `.\SQLEXPRESS`, tên CSDL, tài khoản SQL Server) tại `src/main/java/com/pharmarcy/utils/DatabaseConnect.java`. Không commit thông tin đăng nhập thật.
3. Mở dự án Maven bằng Apache NetBeans IDE (Maven tự động tải các thư viện phụ thuộc trong `pom.xml`), chạy lớp chính `com.pharmarcy.main.Pharmarcy`.
4. Kiểm thử: biên bản cũ ghi 37/37 test thủ công Pass; sau rà soát tĩnh, TC-08, TC-09, TC-18 và TC-27 được chuyển sang chưa xác minh/cần chạy lại. Báo cáo không khẳng định 37 ca đều đạt; chưa có log JUnit/CI hoặc evidence độc lập để tái xác minh toàn bộ kết quả.

**Tài khoản và dữ liệu mẫu (synthetic):** do 2 script SQL ở bước 1 tạo; tên khách, số điện thoại, nhà cung cấp và thuốc đều là dữ liệu mô phỏng, không liên quan người thật. Tài khoản demo: tên đăng nhập hello, mật khẩu 12345.

**Kịch bản sử dụng:**
1. *Bán thuốc cho khách:* đăng nhập → vào màn hình Bán hàng → tìm khách theo số điện thoại (hoặc tạo mới) → tìm và thêm thuốc kèm số lượng → lập hóa đơn. Kết quả: hóa đơn có đủ ngày, khách, danh sách thuốc, thành tiền, tổng tiền; tồn kho của các thuốc giảm đúng số lượng.
2. *Nhập hàng từ nhà cung cấp:* vào Quản lý nhập hàng → chọn nhà cung cấp → thêm thuốc, số lượng, đơn giá nhập → lưu phiếu. Kết quả: phiếu nhập được lưu và tồn kho tăng tương ứng.
3. *Xem báo cáo doanh thu:* vào Báo cáo và thống kê → chọn ngày, tháng hoặc năm. Kết quả: hiển thị doanh thu, chi phí, lợi nhuận của kỳ đã chọn, khớp với các hóa đơn và phiếu nhập đã lập.

## 5. Hướng phát triển Tuần 11–15

Hạn nộp mỗi mốc là 23:59 của ngày ghi trong cột đầu. Thông báo của giảng viên đánh số các mốc này là tuần 12 đến tuần 16 (cùng ngày), nên nhóm ghi kèm ngày để không nhầm.

| Tuần (hạn nộp) | Mục tiêu | Đầu việc chính | Phụ trách (mã thành viên) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| T11 (25/11) | Nộp PR #1 | Viết README đủ 6 mục, `submission.json`, validate `[PASSED]`, lập backlog trên Issue | 173820_n28_tv1 (README, `submission.json`), 173820_n28_tv2 (hướng dẫn cài đặt, `.sql`), 173820_n28_tv3 (video demo, mở PR) | README, `submission.json` và hồ sơ mốc đầu được đưa lên nhánh nộp | ✅ |
| T12 (30/11) | Kiểm thử | Viết kịch bản và test cho luồng bán hàng, nhập hàng, báo cáo; Test Report v1 trong `report/Test_Report_v1.md`; sửa lỗi chặn luồng chính | 173820_n28_tv1 (TC-01–06, 17–20, 32–34; tổng hợp báo cáo), 173820_n28_tv2 (TC-21–31, 36; script `.sql`), 173820_n28_tv3 (TC-07–16, 35, 37; môi trường, mở PR) | Test Report v1 nộp đúng hạn; luồng chính không lỗi nghiêm trọng | ✅ |
| T13 (7/12) | Bảo mật và đánh giá AI | Rà soát phân quyền, kiểm tra dữ liệu nhập, khai báo phạm vi AI hỗ trợ | 173820_n28_tv1–tv3 | Có báo cáo bảo mật và AI trong hồ sơ | ✅ Hoàn thành |
| T14 (14/12) | Review chéo và code freeze | Review mã nguồn nhóm khác, ghi nhận góp ý và chuẩn bị video demo | 173820_n28_tv1–tv3 | Có báo cáo review chéo và đường dẫn video demo được khai báo trong README | ✅ Hoàn thành |
| T15 (20/12) | Bản cuối | Hoàn thiện báo cáo, slide, README và chuẩn bị bản nộp cuối | 173820_n28_tv1–tv3 | Nhánh nộp có mã nguồn, báo cáo, slide, video demo được dẫn link và README hoàn chỉnh | ✅ Hoàn thành |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** N28 · **Mã lớp:** 173820
- **Thành viên (mã ẩn danh – vai trò):**
  - 173820_n28_tv1 – Phân tích nghiệp vụ (BA), viết báo cáo, thuyết trình
  - 173820_n28_tv2 – Lập trình backend (BE), viết báo cáo, làm slide
  - 173820_n28_tv3 – Lập trình giao diện (FE), viết báo cáo, làm slide
- **Zero PII/PHI:** toàn bộ dữ liệu mẫu trong CSDL, báo cáo và ảnh chụp màn hình là dữ liệu mô phỏng; không có dữ liệu bệnh nhân hay khách hàng thật.
- **Công cụ AI đã dùng và phạm vi hỗ trợ:** Gemini, ChatGPT và Claude được dùng hỗ trợ phân tích/thiết kế, dữ liệu mẫu, gợi ý xử lý lỗi, rà soát mã và tài liệu. Phạm vi, đầu ra và cách kiểm chứng được khai báo tại [AI_USAGE.md](AI_USAGE.md). Sản phẩm không có AI trong lúc chạy.
- **Dữ liệu lớn (>10MB):** không có.


## 7. Ghi chú trạng thái hồ sơ trong nhánh nộp

Tại thời điểm cập nhật, hồ sơ trên nhánh `submit/quan_ly_hieu_thuoc-173820_n28` có mã nguồn Java, `pom.xml`, script SQL, tài liệu 01–08, quyết định kiến trúc, ERD, báo cáo Word, slide, Test Report, Security Review, Review chéo và dữ liệu khảo sát.

### Liên kết hồ sơ
- [Báo cáo đồ án (Word)](report/BaoCao_DoAn_N28.docx)
- [Slide thuyết trình (PowerPoint)](slides/BaoCao_DoAn_N28.pptx)
- [Test Report](report/Test_Report_v1.md) · [Security Review](report/09_SECURITY_REVIEW.md) · [Review chéo N10](report/ReviewCheo_N10.md)
- [Khai báo sử dụng AI](AI_USAGE.md) · [CSV khảo sát ẩn danh](report/KhaoSat_TongHop_AnDanh.csv)
- [Tài liệu ERD](docs/ERD.md) · [Sơ đồ ERD PNG](docs/ERD_v1.1.png) · [ERD DOT](docs/ERD_v1.1.dot) · [Tài liệu 01–08 và quyết định](docs/)
- [Mã nguồn](src/) · [Cấu hình Maven](pom.xml) · [Script tạo CSDL](database_pharmarcy.sql) · [Script tài khoản mẫu](danh%20s%C3%A1ch%20t%C3%A0i%20kho%E1%BA%A3n.sql)

**Demo:** [Mở thư mục video demo trên Google Drive](https://drive.google.com/drive/folders/1qAURnztQ2D8s_WRqDNM11exBHIWJh6fI?usp=drive_link). Link đã được ghi nhận trong hồ sơ nhưng công cụ kiểm tra hiện không xác minh được quyền truy cập; nhóm cần bảo đảm người chấm có quyền xem.

**CI/PR:** Hồ sơ đang được gửi qua [Pull Request #112](https://github.com/fossbk-spec/ktpmud-project/pull/112) từ nhánh `submit/quan_ly_hieu_thuoc-173820_n28` tới `fossbk-spec/ktpmud-project:main`. PR #85 là PR cũ từ nhánh trước, được giữ nguyên để tránh mất lịch sử; PR #112 là PR hiện dùng để review. Chưa kết luận CI PASS/FAIL hoặc PR được chấp nhận cho đến khi workflow chạy xong và giảng viên review.
