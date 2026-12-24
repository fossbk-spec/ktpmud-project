# BÁO CÁO REVIEW CHÉO SẢN PHẨM – MÔN KỸ THUẬT PHẦN MỀM ỨNG DỤNG

* **Nhóm thực hiện đánh giá:** Nhóm 26
* **Nhóm được đánh giá:** Nhóm 03
* **Đề tài:** Hệ thống hỗ trợ theo dõi tiến độ và lập kế hoạch học tập cho sinh viên
* **Thời gian kiểm tra:** 21:45, ngày 20/12/2026

---

## I. Minh chứng kiểm tra và Phạm vi đánh giá

Nhóm 26 đã tiến hành rà soát toàn bộ các kênh nộp bài của Nhóm 03 trước thời điểm thực hiện review:

| Kênh kiểm tra | Kết quả thực tế |
| :--- | :--- |
| **GitHub Repository / Pull Requests** | Không có thông tin, không có Pull Request cập nhật hay mã nguồn sản phẩm cuối kỳ. |
| **Microsoft Teams** | Không có thông tin nộp bài, đường dẫn sản phẩm hay báo cáo cuối kỳ. |
| **Google Drive** | Chỉ có duy nhất bản báo cáo tiến độ và slide thuyết trình tuần 06; không có báo cáo cuối kỳ hay tài liệu kỹ thuật bổ sung. |

* **Phần có thể đánh giá được:** Tài liệu báo cáo tiến độ và slide thuyết trình bản tuần 06 hiện có trên Google Drive.
* **Phần không thể đánh giá được:** Chức năng thực tế của sản phẩm (giao diện, API, cơ sở dữ liệu, độ chính xác thuật toán tính GPA/CPA và kiểm tra điều kiện tiên quyết), kết quả kiểm thử tự động, cũng như tiến độ hoàn thiện cuối kỳ do không có sản phẩm/báo cáo.

*(Nhóm 26 đã gửi email báo cáo tình trạng trên và được giảng viên xác nhận Nhóm 03 thiếu bài).*

---

## II. Nhận xét chi tiết dựa trên bản báo cáo và slide tuần 06

### 1. Các lỗi nghiêm trọng và thiếu sót lớn
* **Bỏ trống hoàn toàn phần thiết kế Cơ sở dữ liệu (CSDL):** Cả trong báo cáo Word (Mục 3.2) lẫn Slide 22 đều đang bỏ trống, chỉ có tiêu đề mục mà chưa có sơ đồ thực thể liên kết (ERD), từ điển dữ liệu (Data Dictionary) và mã kịch bản SQL/DDL.
* **Lệch quy trình và Timeline thực hiện:** Tại Slide 5, nhóm đang lập kế hoạch theo mô hình Waterfall kéo dài 15 tuần (Tuần 4–6 mới thiết kế, Tuần 7–10 mới bắt đầu lập trình). Lộ trình này không bám sát chuẩn Sprint 1 (Tuần 2–3) của môn học, vốn yêu cầu phải chốt xong Thiết kế kiến trúc C4, CSDL và khung REST API.
* **Thiếu các sản phẩm bàn giao của Sprint 1 và phần Kiểm thử:** Tài liệu hiện chưa có khung mã nguồn REST API Gateway, file đặc tả `openapi.yaml`, danh mục Test Cases cụ thể, tiêu chí DoD/DoR cũng như bảng phân chia tỷ lệ phần trăm đóng góp của từng thành viên.
* **Phần khảo sát thực trạng và sơ đồ C1 còn sơ sài:** Báo cáo thiếu bảng phân tích khoảng trống (Gap Matrix) để so sánh, làm nổi bật điểm khác biệt với các hệ thống sẵn có của nhà trường (`ctt.hust` / `qldt`). Đồng thời, sơ đồ C4 mức 1 (C1) chưa thể hiện được các nguồn dữ liệu bên ngoài (như tính năng import bảng điểm) hay vai trò của Cố vấn học tập/Quản trị viên.

### 2. Các điểm thiếu thống nhất về mặt nội dung
* **Mâu thuẫn trong mô hình C4 mức C2 (hình đúng, chữ sai):** Trong phần thuyết minh ở Mục 3.1.2 của báo cáo Word, nhóm mô tả sơ đồ C2 chỉ gồm *Sinh viên* và *Hệ thống* (bản chất chỉ là lặp lại khái niệm của mức C1). Ngược lại, phần hình vẽ (Hình 3.2 trong báo cáo và Slide 21) lại phân rã đúng 4 khối gồm: *Sinh viên → Web Frontend → Backend Services → MySQL*.
* **Lỗ hổng trong bảng truy vết RTM và User Story:** **US-02** (*Xem chương trình học*) được viết đầy đủ kịch bản Gherkin ở phần đặc tả nhưng lại không xuất hiện trong bảng ma trận truy vết RTM (bảng nhảy thẳng từ US-01 sang US-03) và chưa khớp với mã FR nào. Bên cạnh đó, **FR-03** yêu cầu chức năng *cập nhật thông tin cá nhân*, nhưng **US-01** chỉ mới mô tả kịch bản *Đăng nhập*.

---

## III. Kiến nghị
Nhóm 03 cần sớm hoàn thiện phần thiết kế CSDL (ERD, Data Dictionary, Schema SQL), đồng bộ lại nội dung thuyết minh sơ đồ C4 mức C2 và bảng RTM, đồng thời cập nhật bổ sung khung API, Test Cases và triển khai sản phẩm thực tế để phục vụ các đợt đánh giá tiếp theo.
