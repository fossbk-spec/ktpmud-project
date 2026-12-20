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
| ✅ Đã làm | Quản lý thuốc; quản lý khách hàng; bán hàng và lập hóa đơn; quản lý nhà cung cấp; quản lý nhập hàng; báo cáo và thống kê; quản lý tài khoản (đăng nhập, đổi mật khẩu, cấp tài khoản); cảnh báo thuốc sắp hết hạn. Kết nối SQL Server qua JDBC; mô hình phân lớp UI – Model – DAO – Utils; hoàn thành kiểm thử chức năng thủ công (37 test case trong `report/Test_Report_v1.md`). |
| 🚧 Đang làm | Bổ sung kiểm thử tự động (JUnit) và rà soát bảo mật. |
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
git clone -b feat/submit-quan-ly-hieu-thuoc-n28 https://github.com/tranvan130106-hub/ktpmud-project.git
cd ktpmud-project/submissions/quan_ly_hieu_thuoc_173820_n28
```

1. Mở SQL Server Management Studio, chạy lần lượt 2 script tạo CSDL và dữ liệu mẫu nằm ngay trong thư mục nộp bài của nhóm: `database_pharmarcy.sql` (tạo CSDL, bảng và dữ liệu thuốc/hóa đơn mẫu) và `danh sách tài khoản.sql` (tạo dữ liệu tài khoản đăng nhập mẫu).
2. Cấu hình chuỗi kết nối SQL Server (tên server `.\SQLEXPRESS`, tên CSDL, tài khoản SQL Server) tại `src/main/java/com/pharmarcy/utils/DatabaseConnect.java`. Không commit thông tin đăng nhập thật.
3. Mở dự án Maven bằng Apache NetBeans IDE (Maven tự động tải các thư viện phụ thuộc trong `pom.xml`), chạy lớp chính `com.pharmarcy.main.Pharmarcy`.
4. Kiểm thử: đã hoàn thành kiểm thử hộp đen thủ công 37 test case (chi tiết xem tại report/Test_Report_v1.md); kịch bản test tự động sẽ được bổ sung ở các tuần tiếp theo.

**Tài khoản và dữ liệu mẫu (synthetic):** do 2 script SQL ở bước 1 tạo; tên khách, số điện thoại, nhà cung cấp và thuốc đều là dữ liệu mô phỏng, không liên quan người thật. Tài khoản demo: tên đăng nhập hello, mật khẩu 12345.

**Kịch bản sử dụng:**
1. *Bán thuốc cho khách:* đăng nhập → vào màn hình Bán hàng → tìm khách theo số điện thoại (hoặc tạo mới) → tìm và thêm thuốc kèm số lượng → lập hóa đơn. Kết quả: hóa đơn có đủ ngày, khách, danh sách thuốc, thành tiền, tổng tiền; tồn kho của các thuốc giảm đúng số lượng. Ảnh: `docs/screenshot-01.png`.
2. *Nhập hàng từ nhà cung cấp:* vào Quản lý nhập hàng → chọn nhà cung cấp → thêm thuốc, số lượng, đơn giá nhập → lưu phiếu. Kết quả: phiếu nhập được lưu và tồn kho tăng tương ứng. Ảnh: `docs/screenshot-02.png`.
3. *Xem báo cáo doanh thu:* vào Báo cáo và thống kê → chọn ngày, tháng hoặc năm. Kết quả: hiển thị doanh thu, chi phí, lợi nhuận của kỳ đã chọn, khớp với các hóa đơn và phiếu nhập đã lập. Ảnh: `docs/screenshot-03.png`.

## 5. Hướng phát triển Tuần 11–15

Hạn nộp mỗi mốc là 23:59 của ngày ghi trong cột đầu. Thông báo của giảng viên đánh số các mốc này là tuần 12 đến tuần 16 (cùng ngày), nên nhóm ghi kèm ngày để không nhầm.

| Tuần (hạn nộp) | Mục tiêu | Đầu việc chính | Phụ trách (mã thành viên) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| T11 (25/11) | Nộp PR #1 | Viết README đủ 6 mục, `submission.json`, validate `[PASSED]`, lập backlog trên Issue | 173820_n28_tv1 (README, `submission.json`), 173820_n28_tv2 (hướng dẫn cài đặt, `.sql`), 173820_n28_tv3 (ảnh chụp, video demo, mở PR) | CI xanh; README chạy được theo hướng dẫn | ✅ |
| T12 (30/11) | Kiểm thử | Viết kịch bản và test cho luồng bán hàng, nhập hàng, báo cáo; Test Report v1 trong `report/Test_Report_v1.md`; sửa lỗi chặn luồng chính | 173820_n28_tv1 (TC-01–06, 17–20, 32–34; tổng hợp báo cáo), 173820_n28_tv2 (TC-21–31, 36; script `.sql`), 173820_n28_tv3 (TC-07–16, 35, 37; môi trường, mở PR) | Test Report v1 nộp đúng hạn; luồng chính không lỗi nghiêm trọng | ✅ |
| T13 (7/12) | Bảo mật và đánh giá AI | Rà soát phân quyền, kiểm tra dữ liệu nhập, khai báo phạm vi AI hỗ trợ | 173820_n28_tv1–tv3 | Có báo cáo bảo mật và AI trong hồ sơ | Có tài liệu; còn nợ bảo mật được ghi rõ |
| T14 (14/12) | Review chéo và code freeze | Review mã nguồn nhóm khác, ghi nhận góp ý và chuẩn bị video demo | 173820_n28_tv1–tv3 | Có review chéo và video demo truy cập được | Review chéo có trong report; link demo cần kiểm tra quyền truy cập |
| T15 (20/12) | Bản cuối | Hoàn thiện báo cáo, slide, README, tag `v1.0` | 173820_n28_tv1–tv3 | PR có đủ mã nguồn, báo cáo, slide, video, README | Chưa đủ: báo cáo Word và slide chưa có trong nhánh này; mã nguồn ứng dụng cần xác nhận đầy đủ |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** N28 · **Mã lớp:** 173820
- **Thành viên (mã ẩn danh – vai trò):**
  - 173820_n28_tv1 – Phân tích nghiệp vụ (BA), viết báo cáo, thuyết trình
  - 173820_n28_tv2 – Lập trình backend (BE), viết báo cáo, làm slide
  - 173820_n28_tv3 – Lập trình giao diện (FE), viết báo cáo, làm slide
- **Zero PII/PHI:** toàn bộ dữ liệu mẫu trong CSDL, báo cáo và ảnh chụp màn hình là dữ liệu mô phỏng; không có dữ liệu bệnh nhân hay khách hàng thật.
- **Công cụ AI đã dùng và phạm vi hỗ trợ:** Sử dụng Gemini và ChatGPT để hỗ trợ sinh dữ liệu mẫu trong script SQL, gợi ý xử lý ngoại lệ kết nối JDBC và rà soát định dạng tài liệu Markdown (toàn bộ mã nguồn nghiệp vụ và giao diện do nhóm tự thiết kế, kiểm thử và tích hợp).
- **Dữ liệu lớn (>10MB):** không có.


## 7. Ghi chú trạng thái tệp trong nhánh nộp

Tại thời điểm rà soát nhánh `feat/submit-quan-ly-hieu-thuoc-n28`, các tài liệu Markdown, SQL, Test Report, Security Review, Review chéo và CSV khảo sát có trong thư mục nộp. Thư mục `slides/` hiện chỉ có `.gitkeep`; chưa có tệp slide. Các ảnh minh họa được nhắc trong README cần được kiểm tra/bổ sung nếu chưa có trong repository. Báo cáo đồ án Word và ảnh ERD PNG chưa được tìm thấy trong nhánh này. Không coi các tệp đó là đã nộp cho đến khi chúng xuất hiện và mở được từ GitHub.

Mã nguồn ứng dụng cần được kiểm tra đủ trong thư mục `src/`; không suy ra rằng đã có mã nguồn chỉ từ `pom.xml` hoặc hướng dẫn cài đặt.
