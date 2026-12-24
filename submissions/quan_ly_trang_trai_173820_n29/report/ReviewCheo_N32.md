\# BÁO CÁO REVIEW CHÉO – NHÓM 32



\## 1. Thông tin chung



\- Nhóm thực hiện review: N29 – HaHa Farm.

\- Nhóm được review: N32 – Nội thất Khanh Vân.

\- Mã lớp: 173820.

\- Ngày review: 20/12/2026.

\- Pull Request:

&#x20; https://github.com/fossbk-spec/ktpmud-project/pull/101



Phạm vi review: README, cấu trúc mã nguồn, tài liệu

kiểm thử và hồ sơ nộp bài trên GitHub.



Phương pháp: rà soát tĩnh tài liệu và mã nguồn.

Chưa trực tiếp triển khai hệ thống hoặc chạy lại

các bộ kiểm thử của nhóm 32.



\## 2. Ưu điểm



\### 2.1. Phân tích và triển khai nghiệp vụ



\- Đề tài có tính ứng dụng thực tế, hướng đến

&#x20; hoạt động quản lý cửa hàng nội thất.

\- Các chức năng quản lý sản phẩm, đơn hàng,

&#x20; tồn kho theo xưởng, công nợ và báo giá

&#x20; được phân chia tương đối rõ ràng.

\- Có hỗ trợ tìm kiếm tiếng Việt, xử lý kích thước

&#x20; sản phẩm và tính giá theo công thức.

\- Quan tâm đến các tình huống nghiệp vụ như

&#x20; bán vượt tồn kho, đặt cọc và thay đổi giá.



\### 2.2. Kiến trúc và mã nguồn



\- Sử dụng Vue 3 cho frontend, FastAPI cho

&#x20; backend và PostgreSQL cho cơ sở dữ liệu.

\- Mã nguồn được phân chia thành các lớp xử lý

&#x20; nghiệp vụ, API và thành phần tích hợp.

\- Có migration cơ sở dữ liệu, Docker Compose

&#x20; và hướng dẫn triển khai.

\- Có cơ chế xử lý tác vụ nền và hỗ trợ

&#x20; đồng bộ dữ liệu ngoại tuyến.



\### 2.3. Kiểm thử



Theo report/TestReport\_v1.md, nhóm báo cáo:



\- Backend: 236 ca kiểm thử pytest.

\- Frontend: 31 ca kiểm thử Vitest.

\- Tổng cộng: 267 ca kiểm thử tự động.

\- Độ phủ mã nguồn backend: 80%.



Báo cáo có phân loại kiểm thử đơn vị, tích hợp,

API, bảo mật và giao diện.



Điểm tốt là nhóm đã trình bày cả những trường hợp

chưa kiểm thử thay vì khẳng định tất cả chức năng

đã được xác minh trong môi trường thực tế.



Các kết quả trên do nhóm 32 báo cáo, chưa được

nhóm review chạy lại độc lập.



\### 2.4. Bảo mật



\- Có cơ chế xác thực và phân quyền người dùng.

\- Có kiểm thử hạn chế quyền truy cập thông tin

&#x20; giá vốn và giá sàn của nhân viên.

\- Có cơ chế chống xử lý giao dịch trùng lặp.

\- Có nhật ký thao tác và kiểm tra tính toàn vẹn

&#x20; dữ liệu bằng chuỗi băm.



\## 3. Hạn chế và đề xuất cải thiện



\### 3.1. Đồng bộ tài liệu



README còn một số đường dẫn và trạng thái tài liệu

chưa thống nhất với các file hiện có trong PR.



Đề xuất:

\- Cập nhật đường dẫn video demo trực tiếp trong README.

\- Kiểm tra lại đường dẫn slide và báo cáo bảo mật.

\- Đồng bộ trạng thái hoàn thành với phiên bản cuối kỳ.



\### 3.2. Kiểm thử thực tế trên thiết bị di động



Báo cáo kiểm thử ghi nhận các ca MB-10 đến MB-15

chưa được thực hiện trên thiết bị thật.



Đề xuất bổ sung kiểm thử:



\- Cài đặt PWA trên điện thoại.

\- Mất kết nối mạng và kết nối trở lại.

\- Đồng bộ dữ liệu khi thay đổi ngoại tuyến.

\- Thông báo khi ứng dụng chạy nền.



\### 3.3. Kiểm thử nghiệp vụ đồng thời



Đề xuất bổ sung hoặc cung cấp minh chứng rõ hơn

cho các tình huống:



\- Hai nhân viên cùng bán sản phẩm cuối cùng trong kho.

\- Hai thiết bị đồng thời cập nhật một đơn hàng.

\- Hệ thống nhận lại thông báo thanh toán nhiều lần.



Cần bảo đảm hệ thống không phát sinh tồn kho âm,

đơn hàng trùng hoặc ghi nhận thanh toán nhiều lần.



\### 3.4. Triển khai thực tế



Một số chức năng tích hợp hóa đơn điện tử vẫn đang

được kiểm thử với nhà cung cấp mô phỏng.



Chỉ tiêu độ sẵn sàng 99,5% cũng chưa được đánh giá

trong quá trình vận hành thực tế.



Đề xuất phân biệt rõ chức năng đã triển khai,

chức năng đã kiểm thử và chức năng dự kiến mở rộng.



\### 3.5. Thông tin cá nhân



Cần rà soát submission.json, README và các tài liệu

công khai để thay MSSV thật bằng mã thành viên

ẩn danh theo hướng dẫn mới nhất của giảng viên.



Không công khai thông tin cá nhân không cần thiết.



\## 4. Đánh giá chung



Nhóm 32 đã xây dựng được hệ thống quản lý nội thất

có phạm vi nghiệp vụ tương đối đầy đủ, kiến trúc

rõ ràng và chú trọng kiểm thử, bảo mật.



Điểm cần cải thiện chủ yếu là tính nhất quán của

tài liệu, minh chứng kiểm thử trên thiết bị thực tế

và xác nhận các chức năng tích hợp bên ngoài.



Nhóm 29 đề xuất nhóm 32 tiếp tục hoàn thiện các

nội dung trên trước khi kết thúc dự án.

