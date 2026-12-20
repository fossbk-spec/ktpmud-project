# BÁO CÁO REVIEW CHÉO - NHÓM 43

* **Đề tài được review:** Xây dựng phần mềm quản lý nhà cho thuê (Nhà 57 Giảng Võ)
* **Nhóm thực hiện:** Nhóm 43
* **Nhóm review:** Nhóm 62

## 1. Đánh giá tổng quan

Báo cáo của Nhóm 43 được đầu tư rất công phu, trình bày chỉn chu và có cấu trúc mạch lạc. Nhóm đã bám sát quy trình phát triển phần mềm bài bản từ khâu khảo sát thực tế, phân tích yêu cầu, thiết kế hệ thống (UML, C4, ERD) cho đến hiện thực hóa sản phẩm với giao diện đẹp mắt, tính ứng dụng cao.

* **Mức độ hoàn thiện:** Rất tốt (đầy đủ 6 chương, có ma trận truy vết RTM rõ ràng và ảnh chụp sản phẩm chạy thực tế).
* **Tính ứng dụng:** Thực tế, giải quyết tốt các bài toán quản lý nhà trọ/chung cư mini (cụ thể hóa tại địa chỉ 57 Giảng Võ).

## 2. Điểm mạnh nổi bật

1. **Phân tích yêu cầu bài bản và chặt chẽ:**
   * Đã xác định rõ 2 tác nhân (`Chủ nhà/Quản lý` và `Người thuê`) cùng bảng so sánh quyền hạn trực quan, dễ theo dõi.
   * Bộ **29 User Stories** và **32 Functional Requirements (FR)** được xây dựng rất chi tiết, bao quát đầy đủ các nghiệp vụ cốt lõi.
   * **Yêu cầu phi chức năng (NFR)** được lượng hóa rõ ràng bằng các tiêu chí đo lường cụ thể (như API $\le 800\text{ ms}$, Dashboard $\le 2\text{ s}$, CPU $\le 70\%$, RAM $\le 2\text{ GB}$, mật khẩu băm `bcrypt/Argon2`, lỗi phân quyền trả HTTP `403`).
   * Có **Ma trận truy vết yêu cầu (RTM)** ánh xạ xuyên suốt từ `FR` $\rightarrow$ `User Story` $\rightarrow$ `Use Case`, đảm bảo tính nhất quán và không bỏ sót chức năng.

2. **Thiết kế hệ thống & Cơ sở dữ liệu hợp lý:**
   * Sơ đồ **C1, C2 (C4 Model)** rõ ràng, thể hiện chuẩn xác kiến trúc và luồng giao tiếp giữa Frontend (`React/Vite/Tailwind`), Backend (`Node.js/Express`) và Database (`PostgreSQL`).
   * **ERD** được chuẩn hóa tốt với 10 bảng (`users`, `tenants`, `rooms`, `contracts`, `utility_readings`, `invoices`, `invoice_items`, `payments`, `incidents`, `notifications`), có tách riêng `invoice_items` và `payments` giúp hệ thống linh hoạt hỗ trợ thanh toán nhiều đợt.

3. **Sản phẩm hoàn thiện, giao diện hiện đại:**
   * Giao diện web được thiết kế đẹp mắt, màu sắc hài hòa, bố cục thoáng và thân thiện với người dùng.
   * Đã hiện thực hóa đầy đủ các màn hình chức năng chính từ đăng nhập, thống kê, quản lý phòng, người thuê, hợp đồng, điện nước, hóa đơn đến báo cáo sự cố.

## 3. Một số góp ý nhỏ để báo cáo hoàn thiện hơn

Dưới đây là một vài gợi ý nhỏ giúp báo cáo của nhóm thêm phần trọn vẹn:

* **Về hình thức trình bày:** Có thể rà soát lại phần đánh số mục từ Chương 3 đến Chương 6 cho đồng bộ hoàn toàn với Mục lục, đồng thời bổ sung thêm mô tả ngắn (tên tài liệu, tác giả) cho các đường link ở mục **Tài liệu tham khảo**.
* **Về biểu đồ & ERD:**
  * Nên thêm một **Biểu đồ Use Case tổng quát** trước khi đi vào 8 biểu đồ Use Case chi tiết để người đọc dễ nắm bắt bức tranh toàn cảnh.
  * Có thể bổ sung thêm các trường mã hiển thị như `contract_code` (bảng `CONTRACTS`) hoặc `invoice_code` (bảng `INVOICES`) vào sơ đồ ERD để khớp hoàn toàn với thông tin đang hiển thị trên giao diện sản phẩm.
* **Về phần Kết quả sản phẩm (Chương 6):** Nếu bổ sung thêm một vài ảnh chụp giao diện phía **Người thuê (Tenant)** cùng một mục ngắn về **Kết luận & Hướng phát triển** thì báo cáo sẽ rất hoàn chỉnh.

## 4. Nhận xét chung

Nhìn chung, đây là một đồ án có chất lượng tốt, thể hiện sự nghiêm túc và đầu tư kỹ lưỡng của Nhóm 43 cả về mặt tài liệu phân tích thiết kế lẫn sản phẩm thực tế. Các chức năng đều đáp ứng tốt bài toán đặt ra, giao diện trực quan và dễ sử dụng. Những góp ý ở trên chỉ mang tính chất tinh chỉnh nhỏ để báo cáo thêm phần hoàn hảo.

*Nhóm review chân thành cảm ơn và chúc Nhóm 43 hoàn thiện tốt đồ án môn học!*