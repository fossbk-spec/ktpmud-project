# PHẢN BIỆN CUỐI KỲ – NHÓM N28

**Phần mềm quản lý hiệu thuốc – Tuệ Tâm Pharmacy**  
**Lớp:** 173820  
**PR chính thức:** [PR #112](https://github.com/fossbk-spec/ktpmud-project/pull/112)  
**Nhánh nộp:** `submit/quan_ly_hieu_thuoc-173820_n28`  
**Commit chốt tại thời điểm lập phản biện:** `ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0`

---

## Câu 1. Xác nhận PR chính thức, khác biệt giữa PR #85 và PR #112

Nhóm xác nhận **PR #112** là bản nộp chính thức để giảng viên review. PR này lấy nội dung từ nhánh `submit/quan_ly_hieu_thuoc-173820_n28` của fork nhóm và hướng tới nhánh `main` của repository gốc.

PR #85 là PR lịch sử, được tạo từ nhánh cũ `feat/submit-quan-ly-hieu-thuoc-n28`. Nhóm đề nghị maintainer đóng PR #85 để tránh có hai đầu mối review; nhóm giữ PR #112 làm đầu mối chính thức và không tự thay đổi trạng thái PR #85.

### Minh chứng đối chiếu

- PR #85 có head commit `51ec25e6a6414b231bf26e9d9f10428ec6253639`; PR #112 có head commit `ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0`.
- Theo đối chiếu Git của nhóm, commit trên PR #112 đi trước 8 commit so với PR #85, không phải bản bị lùi.
- Các tệp có thay đổi trực tiếp được nhóm đối chiếu:
  - `submissions/quan_ly_hieu_thuoc_173820_n28/README.md`
  - `docs/06_TEST_AND_REPRODUCIBILITY.md`
  - `docs/08_DEMO_CONTRIBUTION_AI.md`
  - `report/Test_Report_v1.md`
- Nội dung cập nhật tập trung vào liên kết/trạng thái hồ sơ cuối kỳ, kết quả chạy lại TC-08, TC-09, TC-18, TC-27 và đồng bộ tài liệu kiểm thử, demo, đóng góp.

Liên kết:
- [PR #85](https://github.com/fossbk-spec/ktpmud-project/pull/85)
- [PR #112](https://github.com/fossbk-spec/ktpmud-project/pull/112)
- [Commit chốt](https://github.com/tranvan130106-hub/ktpmud-project/commit/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0)

## Câu 2. Vị trí link demo, hướng dẫn, biểu mẫu và số liệu khảo sát

### 2.1. Video demo

- Trong `README.md` của hồ sơ nộp: mục 1 – Giới thiệu sản phẩm và phần Liên kết hồ sơ – Demo ở cuối tệp.
- Trong `docs/08_DEMO_CONTRIBUTION_AI.md`: mục 3 – Video demo (3–5 phút), nêu kịch bản đăng nhập/phân quyền, quản lý thuốc và cảnh báo hạn, bán hàng, nhập hàng, báo cáo.
- [Thư mục video demo trên Google Drive](https://drive.google.com/file/d/1ttm1F5c_YsbwxWKQv3ejLhuqH8eryyPA/view?usp=sharing).

Lưu ý đối chiếu: báo cáo PDF cuối kỳ có mục 2.10 – Hướng dẫn sử dụng hệ thống ở báo cáo bài tập lớn trước đó (trang 31) nhưng đường dẫn tại đó còn là nhãn “[N28] video demo”; link cụ thể được đặt trong README và tài liệu demo của PR #112.

### 2.2. Hướng dẫn cài đặt, chạy và tái hiện kiểm thử

- `README.md`, mục 4 – Cài đặt & cách sử dụng: yêu cầu môi trường, clone/checkout, chạy script SQL, cấu hình SQL Server, mở Maven project và chạy lớp `com.pharmarcy.main.Pharmarcy`.
- `docs/06_TEST_AND_REPRODUCIBILITY.md`, mục 3 – Quy trình cài đặt và chạy: các bước tái lập môi trường; mục 4 – Kịch bản tái hiện: kiểm tra các luồng bán hàng, nhập hàng và báo cáo.
- Báo cáo đánh giá cuối kỳ, mục Câu 4 – Chất lượng triển khai và khả năng tái lập (trang 17): ghi JDK 26, SQL Server/SSMS, Maven, script tạo CSDL, lớp chạy chính và quy trình test thủ công 37 test case.

### 2.3. Biểu mẫu khảo sát và kết quả định lượng

- `docs/07_EVALUATION_SURVEY.md`, mục 2 – Khảo sát: tên biểu mẫu “Đánh giá trải nghiệm người dùng về Tuệ Tâm Pharmacy”, đối tượng và cách thức khảo sát.
- **Biểu mẫu Microsoft Forms:** [Mở biểu mẫu khảo sát](https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=n7jxBugHT0a0COwbRXA_MRplr3YZ4R9KiSmNGsRYTrVUREQyUkpGSzVLUTlKQlJIWk5HRFFLNTNIVS4u).
- Báo cáo đánh giá cuối kỳ, Câu 6 – Khảo sát và phản hồi người dùng (trang 19–20): nêu đối tượng, cỡ mẫu, phương pháp, tổng hợp định lượng/định tính và giới hạn khảo sát.
- `docs/07_EVALUATION_SURVEY.md`, mục 3 – Kết quả; dữ liệu tổng hợp trong `report/KhaoSat_TongHop_AnDanh.csv`.

**Số liệu chính (n = 6):**

- Điểm tổng thể trung bình 4,33/5; phân bố: 5 điểm có 3 người, 4 điểm có 2 người, 3 điểm có 1 người; không có lựa chọn 1–2 điểm.
- Vai trò tự khai: 3 chủ cửa hàng và 3 nhân viên.
- Lượt sử dụng tính năng (được chọn nhiều): quản lý thuốc 5; bán hàng 5; quản lý khách hàng 4; nhập hàng 4; báo cáo/thống kê 3; quản lý nhà cung cấp 2; tài khoản 2.
- Theo báo cáo cuối kỳ trang 19–20, độ dễ sử dụng có mức đánh giá phân tán hơn các tiêu chí khác; phản hồi định tính nêu nhu cầu thanh toán online. Chủ tiệm cũng góp ý về máy quét mã vạch, máy in nhiệt, thanh toán QR, lưu trữ cục bộ một máy và giao diện một số màn hình.

**Giới hạn và quyền riêng tư:** mẫu khảo sát nhỏ (n = 6), chọn thuận tiện, không đại diện cho toàn bộ nhà thuốc. Báo cáo cuối kỳ nêu biểu mẫu không thu họ tên/liên hệ; thông tin liên hệ chủ tiệm đã được ẩn; số điện thoại trong dữ liệu mẫu là số giả. CSV chỉ công bố số liệu tổng hợp ẩn danh, không phải câu trả lời thô từng người.

## Câu 3. Rủi ro bảo mật và cách xử lý công bố/ẩn danh

Nhóm chọn rủi ro thông tin xác thực kết nối cơ sở dữ liệu được khai báo trực tiếp trong mã nguồn. Nếu credential bị lộ hoặc được tái sử dụng với môi trường thật, người không có quyền có thể tìm cách kết nối SQL Server và tiếp cận dữ liệu lưu trong cơ sở dữ liệu, chẳng hạn thông tin khách hàng hoặc lịch sử giao dịch. Đây là rủi ro cần xử lý trước khi triển khai với dữ liệu thật.

### Minh chứng trong PR và báo cáo

- `src/main/java/com/pharmarcy/utils/DatabaseConnect.java`: vị trí khai báo chuỗi kết nối/thông tin xác thực trong mã nguồn.
- `report/09_SECURITY_REVIEW.md`, mục 4 – Rủi ro còn tồn tại và khuyến nghị, phần Credential hard-code: ghi nhận rủi ro và đề xuất chuyển cấu hình/secret ra ngoài repository.
- Báo cáo đánh giá cuối kỳ, Câu 8 – Toàn vẹn, hiệu năng và bảo mật dữ liệu (trang 23): ghi nhận cấu hình kết nối đặt cứng; Câu 10 – Phản biện tổng thể (trang 26): xếp cấu hình ngoài mã và xử lý mật khẩu vào nhóm ưu tiên P0.
- Báo cáo đánh giá cuối kỳ, Câu 6 (trang 19): nêu biểu mẫu không thu họ tên/liên hệ, thông tin liên hệ chủ tiệm được ẩn và số điện thoại dữ liệu mẫu là số giả.

### Cách nhóm xử lý và công bố

1. Công khai sự tồn tại của rủi ro trong Security Review để phản ánh đúng hiện trạng; không sao chép giá trị credential vào tài liệu phản biện, README hoặc nội dung công khai.
2. Không đưa thông tin đăng nhập thật, mật khẩu, API key, tên, email, số điện thoại, địa chỉ hoặc ảnh nhận dạng của chủ tiệm/người tham gia khảo sát lên repository công khai.
3. Dữ liệu demo/kiểm thử được mô tả là dữ liệu mô phỏng; số liệu khảo sát được công bố ở dạng tổng hợp ẩn danh trong CSV. Báo cáo cuối kỳ cũng nêu thông tin liên hệ chủ tiệm đã ẩn.
4. Trước khi dùng dữ liệu thật, cần chuyển credential sang cấu hình cục bộ/secret store không commit; thay hoặc luân chuyển credential từng xuất hiện trong mã; giới hạn quyền tài khoản CSDL và rà soát lịch sử repository. Đây là khuyến nghị cần thực hiện, không phải hạng mục nhóm tuyên bố đã hoàn thành.

Vì vậy, nhóm xác định sản phẩm hiện phù hợp ở mức thử nghiệm/demo; chưa nên triển khai với dữ liệu khách hàng thật trước khi xử lý các tồn tại bảo mật nêu trên.

---

## Các đường dẫn minh chứng trong repository

- [README.md](../README.md)
- [Hướng dẫn tái lập và kiểm thử](../docs/06_TEST_AND_REPRODUCIBILITY.md)
- [Đánh giá và khảo sát](../docs/07_EVALUATION_SURVEY.md)
- [Demo và đóng góp](../docs/08_DEMO_CONTRIBUTION_AI.md)
- [Dữ liệu khảo sát tổng hợp ẩn danh](KhaoSat_TongHop_AnDanh.csv)
- [Security Review](09_SECURITY_REVIEW.md)
- [Test Report](Test_Report_v1.md)
- [DatabaseConnect.java](../src/main/java/com/pharmarcy/utils/DatabaseConnect.java)

**Nhóm N28 – Phản biện cuối kỳ**
