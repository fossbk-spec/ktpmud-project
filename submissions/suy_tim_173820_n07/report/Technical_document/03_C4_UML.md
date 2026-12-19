# 03. SYSTEM ARCHITECTURE AND UML DIAGRAMS
# KIẾN TRÚC HỆ THỐNG VÀ CÁC SƠ ĐỒ UML – CARDIOCARE

## 1. KIẾN TRÚC HỆ THỐNG THEO MÔ HÌNH C4

Mô hình C4 (Context, Containers, Components, Code) là phương pháp mô tả kiến trúc phần mềm thông qua bốn cấp độ, từ tổng quan hệ thống đến cấu trúc chi tiết bên trong mã nguồn. Việc sử dụng mô hình này giúp thể hiện rõ phạm vi, các thành phần chính và mối quan hệ giữa chúng trong hệ thống CardioCare.

### 1.1. C1 – System Context Diagram

Sơ đồ C1 mô tả CardioCare ở góc nhìn tổng quan, thể hiện ranh giới hệ thống, các nhóm người dùng tương tác và mối quan hệ giữa hệ thống với các tác nhân bên ngoài. Sơ đồ giúp xác định vị trí và vai trò của CardioCare trong bối cảnh sử dụng.

![C1 - System Context Diagram](images/C1.png)

### 1.2. C2 – Container Diagram

Sơ đồ C2 mô tả cấu trúc tổng thể bên trong CardioCare thông qua các container chính. Sơ đồ thể hiện mối quan hệ giữa giao diện người dùng, backend xử lý nghiệp vụ và hệ quản trị cơ sở dữ liệu, qua đó làm rõ cách các thành phần chính phối hợp để cung cấp chức năng cho người dùng.

![C2 - Container Diagram](images/C2.png)

### 1.3. C3 – Component Diagram

Sơ đồ C3 đi sâu vào cấu trúc của từng container, thể hiện các thành phần chức năng chính và mối quan hệ giữa chúng. Đối với CardioCare, sơ đồ tập trung mô tả cách tổ chức các module giao diện, xử lý nghiệp vụ và quản lý dữ liệu, giúp làm rõ trách nhiệm của từng thành phần trong hệ thống.

![C3 - Component Diagram](images/C3.png)

### 1.4. C4 – Code Diagram

Sơ đồ C4 mô tả cấu trúc ở mức mã nguồn, thể hiện các lớp, đối tượng hoặc thành phần lập trình tiêu biểu bên trong một module cụ thể. Đây là cấp độ chi tiết nhất trong mô hình C4, giúp liên hệ kiến trúc đã mô tả ở các cấp trên với cách tổ chức mã nguồn thực tế.

![C4 - Code Diagram](images/C4.png)

## 2. CLASS DIAGRAM – SƠ ĐỒ LỚP

Class Diagram là sơ đồ UML mô tả cấu trúc tĩnh của hệ thống thông qua các lớp, thuộc tính, phương thức và mối quan hệ giữa chúng. Sơ đồ giúp thể hiện cách tổ chức dữ liệu và trách nhiệm của các đối tượng trong hệ thống.

Đối với CardioCare, sơ đồ lớp tập trung vào các thực thể và thành phần phục vụ quản lý tài khoản, thông tin bệnh nhân, dữ liệu sức khỏe và các hoạt động liên quan. Qua đó, sơ đồ hỗ trợ làm rõ cấu trúc đối tượng và mối liên hệ giữa các thành phần trong quá trình xử lý nghiệp vụ.

![CardioCare - Class Diagram](images/classdia.png)

## 3. SEQUENCE DIAGRAM – SƠ ĐỒ TUẦN TỰ

Sequence Diagram là sơ đồ UML mô tả trình tự tương tác giữa các đối tượng hoặc thành phần trong hệ thống theo thời gian. Sơ đồ thể hiện các thông điệp được trao đổi giữa các thành phần, qua đó làm rõ luồng xử lý của một chức năng cụ thể.

Đối với CardioCare, các sơ đồ tuần tự được sử dụng để minh họa những luồng nghiệp vụ tiêu biểu, giúp theo dõi quá trình tiếp nhận yêu cầu từ người dùng, xử lý tại các thành phần liên quan và trả kết quả về giao diện.

### 3.1. Luồng 1: Bệnh nhân ghi nhận sinh hiệu và tạo cảnh báo

Luồng này mô tả quá trình bệnh nhân nhập các chỉ số theo dõi sức khỏe tại giao
diện Tab51ScheduleVitals. Sau khi người dùng gửi biểu mẫu, hệ thống kiểm tra dữ
liệu đầu vào và xác định loại cảnh báo dựa trên các điều kiện được lập trình trong giao
diện.
Thông tin sinh hiệu sau khi được tạo thành bản ghi sẽ được chuyển đến hàm
pushVitalAndAlertToStorage() thuộc cadiocareStorage.ts. Thành phần xử lý
này thực hiện các công việc chính:
• Lưu thông tin sinh hiệu: Ghi bản ghi theo dõi vào LocalStorage thông qua khóa
cadiocare_5_1_vitals.
• Cập nhật hồ sơ bệnh nhân: Bổ sung thông tin sinh hiệu mới nhất vào hồ sơ bệnh
nhân được lưu trong LocalStorage, giúp giao diện bác sĩ có thể đọc và hiển thị dữ
liệu tương ứng.
• Tạo cảnh báo: Nếu chỉ số được xác định thuộc một loại cảnh báo khác NONE, hệ
thống tạo bản ghi cảnh báo với trạng thái ban đầu là PENDING và lưu vào danh sách
cảnh báo chung.
• Ghi nhật ký hoạt động: Lưu lại thông tin về người thực hiện, thời điểm và nội
dung cập nhật vào danh sách Audit Log.
Sau khi hoàn tất cập nhật, hệ thống phát sự kiện cadiocare-storage-updated
để các thành phần giao diện liên quan tải lại dữ liệu. Nhờ đó, giao diện bác sĩ có thể cập
nhật danh sách hồ sơ và cảnh báo từ vùng lưu trữ dùng chung của trình duyệt.

![CardioCare - Login Sequence Diagram](images/Sequenceluồng1.png)

### 3.2. Luồng 2: Bác sĩ tiếp nhận và xử lý cảnh báo

Luồng này mô tả quá trình bác sĩ theo dõi danh sách cảnh báo được tạo ra từ hoạt
động cập nhật sinh hiệu của bệnh nhân. Tại giao diện bác sĩ, các cảnh báo được đọc từ
vùng lưu trữ LocalStorage thông qua hàm getAlertsForDoctor(), sau đó hiển thị để
bác sĩ xem xét và lựa chọn cảnh báo cần xử lý.
Khi bác sĩ thực hiện thao tác xácnhận, giaodiệngọihàmacknowledgeAlertInStorage()
để cập nhật dữ liệu. Quá trình xử lý bao gồm các bước:
• Cập nhật trạng thái cảnh báo: Tìm cảnh báo theo mã định danh và chuyển trạng
thái từ PENDING sang ACKNOWLEDGED.
• Lưuthôngtinxửlý: Ghinhậntên bácsĩ thực hiện, thời điểm xác nhận và nội dung
ghi chú nếu có vào bản ghi cảnh báo.
• Ghi nhật ký hoạt động: Tạo một bản ghi Audit Log để lưu lại thao tác tiếp nhận
và xác nhận cảnh báo của bác sĩ.
• Gửiphảnhồi cho bệnh nhân: Tạo thông báo phản hồi và lưu vào danh sách thông
34
báo của bệnh nhân trong LocalStorage.
Cuối cùng, hệ thống phát sự kiện cập nhật dữ liệu để giao diện liên quan tải lại
thông tin mới. Trên giao diện bệnh nhân, thông báo phản hồi của bác sĩ được hiển thị
trong khu vực thông báo, giúp bệnh nhân theo dõi trạng thái xử lý thông tin đã gửi.

![CardioCare - Health Data Sequence Diagram](images/sequenceluồng2.png)

---