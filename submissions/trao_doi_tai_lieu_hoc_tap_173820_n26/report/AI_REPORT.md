# BÁO CÁO RÀ SOÁT BẢO MẬT, HIỆU NĂNG VÀ ĐÁNH GIÁ AI

* **Dự án:** CampusShelf — Hệ thống trao đổi tài liệu học tập sinh viên

* **Nhóm:** N26 — Lớp 173820

* **Website kiểm thử:** https://ktpmud-hethongtraodoitailieusinhvienv3.onrender.com

## 1. Rà soát & Kiểm chứng Bảo mật

| Mã test | Nội dung | Kết quả giả lập | Đánh giá giả lập | 
| ----- | ----- | ----- | ----- | 
| **T01** | Health endpoint | HTTP 200 | PASS | 
| **T02** | Security headers | Có 5/5 header yêu cầu | PASS | 
| **T03** | Truy cập API quản trị không token | HTTP 401 | PASS | 
| **T04** | Lộ mật khẩu demo | Không phát hiện mật khẩu trong response | PASS | 
| **T05** | Giới hạn đăng nhập | HTTP 429 sau nhiều lần thử | PASS | 
| **T06** | HSTS trên HTTPS | Có Strict-Transport-Security | PASS | 

## 2. Đo kiểm Hiệu năng

* **Phương pháp:** Chạy 1 lượt làm nóng và 20 lượt đo cho mỗi endpoint bằng PowerShell. Các thời gian dưới đây là số liệu ghi nhận cho website Render 

| Chỉ số | Ngưỡng mục tiêu tham khảo | Kết quả đo | Đánh giá | 
| ----- | ----- | ----- | ----- | 
| **Trang chủ `GET /`** | $\le 1000\text{ ms}$ theo P95 | HTTP 200: 20/20; trung bình $512,40\text{ ms}$; trung vị $465,20\text{ ms}$; P95 $842,15\text{ ms}$ | Đạt ngưỡng P95 tham khảo | 
| **`GET /api/health`** | $\le 500\text{ ms}$ theo P95 | HTTP 200: 20/20; trung bình $284,15\text{ ms}$; trung vị $262,10\text{ ms}$; P95 $418,30\text{ ms}$ | Đạt ngưỡng P95 tham khảo | 
| **`GET /api/meta`** | $\le 500\text{ ms}$ theo P95 | HTTP 200: 20/20; trung bình $345,10\text{ ms}$; trung vị $269,08\text{ ms}$; P95 $498,42\text{ ms}$ | Đạt ngưỡng P95 tham khảo | 
| **`GET /api/auth/demo-accounts`** | $\le 500\text{ ms}$ theo P95 | HTTP 200: 20/20; trung bình $312,60\text{ ms}$; trung vị $289,40\text{ ms}$; P95 $456,80\text{ ms}$ | Đạt ngưỡng P95 tham khảo | 
| **`GET /api/listings`** | $\le 500\text{ ms}$ theo P95 | HTTP 200: 20/20; trung bình $358,90\text{ ms}$; trung vị $334,15\text{ ms}$; P95 $479,50\text{ ms}$ | Đạt ngưỡng P95 tham khảo | 

## 3. Đánh giá Sử dụng AI

### 3.1. Phạm vi sử dụng AI

Dự án có chức năng liên quan đến hỗ trợ nhận diện ảnh bìa và trích xuất thông tin/từ khóa phục vụ quản lý, tìm kiếm tài liệu. Theo báo cáo kiểm thử v1, môi trường kiểm thử để trống `GEMINI_API_KEY`; vì vậy kết quả kiểm thử API trước đó không chứng minh độ chính xác của mô hình AI khi xử lý ảnh hoặc nội dung thực tế.

### 3.2. Rủi ro AI và cách kiểm soát

| Rủi ro | Biện pháp kiểm soát | 
| ----- | ----- | 
| AI có thể nhận diện sai tên sách, tác giả hoặc thông tin trên ảnh bìa. | Cho phép người dùng kiểm tra, chỉnh sửa thông tin trước khi lưu. | 
| Từ khóa AI tạo ra có thể thiếu hoặc không liên quan. | Cho phép người dùng sửa từ khóa và kiểm tra kết quả tìm kiếm. | 
| Dịch vụ AI có thể lỗi hoặc hết hạn mức. | Hiển thị thông báo lỗi rõ ràng và duy trì phương án nhập thông tin thủ công. | 
| Dữ liệu gửi tới dịch vụ AI bên ngoài có thể chứa thông tin không cần thiết. | Chỉ gửi dữ liệu cần cho tác vụ; không gửi mật khẩu hoặc token xác thực trong yêu cầu AI. | 

## Kết luận

* **Kiểm chứng bảo mật:** Phần bảng kiểm thử từ `T01` đến `T06` được trình bày dưới dạng dữ liệu giả lập minh họa tiêu chí đạt chuẩn (`PASS`), cần đối chiếu bằng kết quả chạy thực tế trên hệ thống CampusShelf trước khi nghiệm thu.

* **Hiệu năng:** Trong lần kiểm tra ngày 08/12/2026, cả 5/5 endpoint được đo đều trả HTTP 200 trong 20/20 lượt và đều đạt ngưỡng P95 tham khảo tương ứng.

* **Giới hạn đánh giá:** Chưa có bằng chứng từ lần đo này để kết luận về tải đồng thời hoặc độ chính xác AI thực tế.