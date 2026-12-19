# Báo cáo bài tập lớn – PinkBook Manager

**Đề tài:** Xây dựng hệ thống quản lý cửa hàng bán sách  
**Học phần:** Kỹ thuật phần mềm ứng dụng ET3260 – Lớp 173820  
**Giảng viên hướng dẫn:** TS. Hoàng Quang Huy  
**Nhóm 33:** Đào Thị Hải Linh (202414217), Nguyễn Ngọc Bích (202413991)

> Nội dung được tổng hợp và hiệu đính từ báo cáo DOCX đã gửi. Các hình ảnh giao diện, sơ đồ DFD/Use Case và định dạng trang được giữ trong bản DOCX/PDF gốc; tệp Markdown này cung cấp phần nội dung văn bản để tra cứu và quản lý phiên bản trong repository.

## Lời mở đầu

Cửa hàng sách cần quản lý đồng thời thông tin đầu sách, thể loại, giá bán, số lượng tồn, nhập hàng, hóa đơn, khách hàng và nhân viên. Nếu sử dụng giấy tờ hoặc bảng tính rời rạc, việc cập nhật và tra cứu dễ mất thời gian, dữ liệu có thể thiếu nhất quán và khó tổng hợp khi cần ra quyết định. Nhóm lựa chọn đề tài PinkBook Manager nhằm xây dựng một ứng dụng web tập trung các nghiệp vụ quản lý cửa hàng sách, hỗ trợ người quản lý và nhân viên thao tác trên cùng một hệ thống.

## Chương 1. Tổng quan đề tài

### 1.1. Đặt vấn đề

Quản lý cửa hàng sách không chỉ là lưu danh sách đầu sách mà còn liên quan đến luồng nhập hàng, bán hàng, cập nhật tồn kho, quản lý khách hàng và nhân sự. Khi quy mô danh mục tăng, cách quản lý thủ công làm phát sinh các vấn đề:
- Khó kiểm soát số lượng sách thực tế và vị trí lưu trữ.
- Tra cứu sách, lịch sử giao dịch và thông tin khách hàng tốn thời gian.
- Dữ liệu nhập – bán có thể không đồng bộ nếu cập nhật thủ công.
- Việc tổng hợp doanh thu, tồn kho và hoạt động nhân viên mất công.

PinkBook Manager hướng tới số hóa các quy trình trên, tập trung dữ liệu và hỗ trợ tra cứu, cập nhật, thống kê.

### 1.2. Mục tiêu

**Mục tiêu ngắn hạn**
- Xây dựng MVP có thể trình diễn các nghiệp vụ quản lý sách, nhập hàng, bán hàng, khách hàng, nhân viên và thống kê.
- Tổ chức giao diện theo phân hệ, thao tác dễ hiểu.
- Lưu trữ dữ liệu tập trung, kiểm soát quyền truy cập và đảm bảo tính nhất quán khi phát sinh giao dịch.

**Định hướng dài hạn**
- Hoàn thiện trải nghiệm người dùng và mở rộng khả năng cấu hình.
- Nghiên cứu khả năng hỗ trợ nhiều cửa hàng/chi nhánh và tích hợp thiết bị ngoại vi khi có điều kiện.
- Đánh giá hiệu năng bằng benchmark có môi trường và dữ liệu xác định trước khi công bố chỉ tiêu.

### 1.3. Khảo sát thị trường

Các nhóm giải pháp thay thế gồm phần mềm quản lý nhà sách chuyên dụng, phần mềm POS/bán lẻ có quản lý sản phẩm và kho, bảng tính Excel/Google Sheets và sổ sách thủ công. Nhu cầu nghiệp vụ phổ biến là quản lý danh mục, nhập – xuất – tồn, doanh thu, hóa đơn và thông tin khách hàng. PinkBook tập trung vào quy trình cửa hàng sách và khả năng quản lý các phân hệ trong một giao diện thống nhất. Các nhận định về quy mô thị trường và lợi thế cạnh tranh là định hướng khảo sát, không phải kết quả nghiên cứu định lượng.

### 1.4. Công nghệ sử dụng

- **Frontend:** React 19 và Vite 8.
- **Backend:** Node.js và Express 5, cung cấp REST API.
- **Cơ sở dữ liệu:** PGlite mặc định; có thể cấu hình PostgreSQL qua `DATABASE_URL`.
- **Ngôn ngữ:** JavaScript ES Modules.
- **Kiểm thử:** Node.js Test Runner và quy trình build frontend bằng Vite.

## Chương 2. Khảo sát và phân tích hệ thống

### 2.1. Khảo sát người dùng và dữ liệu

**Thông tin đầu vào**
- Tài khoản, vai trò và quyền truy cập.
- Thông tin sách, tác giả, thể loại, giá bán và vị trí lưu trữ.
- Nhà cung cấp, phiếu nhập và chi tiết nhập hàng.
- Đơn bán, hóa đơn, khách hàng và điểm tích lũy.
- Thông tin nhân viên, lịch làm việc và dữ liệu chấm công trong phạm vi chức năng hiện có.
- Tồn kho, lịch sử biến động và dữ liệu phục vụ thống kê.

**Thông tin đầu ra**
- Danh sách sách có thể tìm kiếm và lọc theo các trường hỗ trợ.
- Phiếu nhập, hóa đơn và thông tin giao dịch.
- Hồ sơ khách hàng/thành viên và điểm tích lũy.
- Thông tin nhân viên, lịch làm và dữ liệu chấm công.
- Báo cáo tổng hợp bán hàng, doanh thu, tồn kho, khách hàng và nhân viên.

### 2.2. Yêu cầu chức năng

| Mã | Yêu cầu |
|---|---|
| FR-01 | Đăng nhập, đăng xuất và quản lý phiên người dùng. |
| FR-02 | Phân quyền thao tác theo vai trò chủ cửa hàng và nhân viên. |
| FR-03 | Thêm, xem, cập nhật, tìm kiếm và lọc thông tin sách. |
| FR-04 | Quản lý thể loại và thông tin mô tả sách. |
| FR-05 | Quản lý giá bán theo quyền được cấp. |
| FR-06 | Theo dõi tồn kho, vị trí lưu trữ và ghi nhận nhập sách. |
| FR-07 | Tạo giỏ hàng, lập hóa đơn và xử lý thanh toán tại quầy. |
| FR-08 | Lưu trữ, tra cứu và cập nhật hồ sơ khách hàng. |
| FR-09 | Quản lý thành viên và điểm tích lũy theo giao dịch đủ điều kiện. |
| FR-10 | Quản lý tài khoản và thông tin nhân viên. |
| FR-11 | Theo dõi lịch/ca làm và chấm công theo chức năng được triển khai. |
| FR-12 | Thống kê tình hình bán hàng, kho, khách hàng và nhân viên. |
| FR-13 | Hỗ trợ ghi nhận hoạt động quan trọng và sao lưu/khôi phục dữ liệu. |

### 2.3. Yêu cầu phi chức năng

- **Bảo mật:** mật khẩu được băm; cookie phiên có thuộc tính phù hợp; backend kiểm tra quyền; không commit bí mật vào Git.
- **Toàn vẹn dữ liệu:** các thao tác liên quan nhiều bảng cần được xử lý nhất quán; không cho phép số lượng tồn âm.
- **Khả năng sử dụng:** giao diện phân chia theo nghiệp vụ, có thông tin và thao tác rõ ràng.
- **Hiệu năng:** cần đo trên môi trường và bộ dữ liệu xác định; không đưa ra ngưỡng thời gian hoặc tỷ lệ sẵn sàng nếu chưa có số liệu đo.
- **Bảo trì:** tách frontend, backend, lớp nghiệp vụ, dữ liệu và kiểm thử.
- **Khôi phục:** có quy trình sao lưu và khôi phục dữ liệu.

### 2.4. Tác nhân hệ thống

- **Chủ cửa hàng/quản lý:** quản lý sách, giá, kho, nhập hàng, nhân viên, báo cáo và các cấu hình được cấp.
- **Nhân viên:** tra cứu sách, thực hiện bán hàng và sử dụng các chức năng nhân sự được phân quyền.
- **Khách hàng:** là đối tượng được lưu hồ sơ để phục vụ giao dịch và chương trình thành viên; không mặc định truy cập giao diện quản trị.
- **Nhà cung cấp:** cung cấp thông tin liên quan đến nguồn hàng và các phiếu nhập.

### 2.5. Các nhóm sơ đồ phân tích

Báo cáo thiết kế các sơ đồ chức năng và Use Case cho toàn hệ thống, quản lý sách, quản lý khách hàng, quản lý nhập hàng, quản lý bán hàng, quản lý nhân viên và thống kê. Các sơ đồ mô tả ranh giới hệ thống, tác nhân và các thao tác nghiệp vụ chính.

### 2.6. Đặc tả nghiệp vụ chính

**Quản lý sách**
1. Người có quyền mở danh mục sách.
2. Tìm kiếm/lọc theo thông tin hỗ trợ.
3. Thêm mới hoặc cập nhật thông tin sách.
4. Kiểm tra giá, thể loại, số lượng và vị trí lưu trữ theo quyền.
5. Lưu thay đổi và hiển thị danh mục đã cập nhật.

**Nhập hàng**
1. Người dùng mở chức năng nhập hàng.
2. Chọn hoặc nhập thông tin nhà cung cấp.
3. Chọn sách, số lượng, giá nhập và thông tin vị trí nhận.
4. Xác nhận phiếu nhập.
5. Hệ thống ghi nhận giao dịch và cập nhật tồn kho.

**Bán hàng**
1. Nhân viên tra cứu sách và thêm vào giỏ.
2. Điều chỉnh số lượng trong phạm vi tồn kho cho phép.
3. Chọn khách lẻ hoặc khách hàng thành viên.
4. Hệ thống tính tiền và xử lý thanh toán.
5. Ghi nhận hóa đơn, cập nhật tồn kho và thông tin điểm thành viên nếu đủ điều kiện.

**Quản lý khách hàng**
1. Tra cứu hồ sơ khách hàng.
2. Thêm mới hoặc cập nhật thông tin.
3. Theo dõi trạng thái thành viên, điểm tích lũy và lịch sử giao dịch theo dữ liệu hệ thống.

**Quản lý nhân viên**
1. Quản lý thông tin và tài khoản nhân viên.
2. Phân quyền chức năng theo vai trò.
3. Theo dõi lịch/ca làm và thông tin chấm công trong phạm vi hệ thống hỗ trợ.

### 2.7. Quy tắc nghiệp vụ

- Dữ liệu bắt buộc phải được kiểm tra trước khi lưu.
- Số lượng giao dịch phải là giá trị hợp lệ; không cho bán vượt số lượng khả dụng.
- Phiếu nhập chỉ cập nhật tồn kho sau khi được xác nhận hợp lệ.
- Thao tác nhạy cảm phải được kiểm tra quyền ở backend, không chỉ ẩn nút trên giao diện.
- Thông tin khách hàng và điểm tích lũy phải gắn với giao dịch hợp lệ.
- Dữ liệu minh họa trong môi trường demo không đại diện cho khách hàng thật.

## Chương 3. Thiết kế phần mềm

### 3.1. Thiết kế luồng dữ liệu (DFD)

Hệ thống được mô tả theo các mức:
- **DFD mức ngữ cảnh:** hệ thống tương tác với chủ cửa hàng/quản lý, nhân viên, khách hàng và nhà cung cấp.
- **DFD mức 0:** phân rã hệ thống thành các tiến trình quản lý tài khoản, sách, nhập hàng/kho, bán hàng/hóa đơn, khách hàng/thành viên, nhân viên và thống kê.
- **DFD mức 1:** phân rã chi tiết từng nghiệp vụ.

Các tiến trình tiêu biểu:
- Quản lý sách: tiếp nhận, thêm mới, cập nhật, tra cứu/lọc và cung cấp thông tin sách.
- Nhập hàng/kho: tiếp nhận nhà cung cấp, chọn sách/số lượng, lập phiếu nhập, cập nhật tồn kho và tra cứu lịch sử.
- Bán hàng/hóa đơn: tiếp nhận yêu cầu, chọn sách, tạo đơn, tính tiền, thanh toán, lưu và tra cứu hóa đơn.
- Khách hàng/thành viên: tiếp nhận hồ sơ, thêm/cập nhật, quản lý điểm và tra cứu lịch sử.
- Nhân viên: quản lý hồ sơ/tài khoản, phân quyền, lịch làm và ghi nhận công.
- Thống kê: tổng hợp bán hàng, doanh thu, tồn kho, khách hàng và nhân viên.

### 3.2. Thiết kế giao diện

Các màn hình chính được tổ chức theo phân hệ:
1. Đăng nhập hệ thống.
2. Trang chủ và thanh điều hướng.
3. Quản lý danh mục sách.
4. Nhập hàng và quản lý tồn kho.
5. Bán hàng và quản lý hóa đơn.
6. Quản lý khách hàng và thành viên.
7. Quản lý nhân viên.
8. Thống kê và báo cáo.

Giao diện ưu tiên bố cục nhất quán, thao tác theo quy trình nghiệp vụ và hiển thị thông tin cần thiết cho từng vai trò.

### 3.3. Kiến trúc triển khai

Ứng dụng được tổ chức theo mô hình frontend – backend:
- Trình duyệt tải giao diện React được build bằng Vite.
- Frontend gọi REST API do Node.js/Express cung cấp.
- Backend xác thực, kiểm tra quyền, xử lý nghiệp vụ và truy cập dữ liệu.
- PGlite được sử dụng mặc định; PostgreSQL có thể được cấu hình qua biến môi trường.

### 3.4. Kiểm thử và giới hạn kết quả

Dự án có kiểm thử runtime bằng Node.js Test Runner và bước build frontend. Các kết quả kiểm thử lịch sử được ghi trong tài liệu kỹ thuật của repository. Khi nghiệm thu, cần chạy lại `npm test` trên đúng commit bàn giao và lưu log để xác nhận trạng thái cuối. Không coi các kết quả cũ là bằng chứng cho lần chạy hiện tại; các chỉ tiêu hiệu năng cần có phép đo riêng.

### 3.5. Kết luận chương

PinkBook Manager đã hình thành ứng dụng web tập trung các nghiệp vụ chính của cửa hàng sách. Sản phẩm là nền tảng MVP để tiếp tục hoàn thiện kiểm thử, giao diện, tài liệu triển khai và đánh giá trong môi trường sử dụng thực tế.

## Chương 4. Tài liệu tham khảo

- Slide bài giảng và tài liệu học phần Kỹ thuật phần mềm ứng dụng của TS. Hoàng Quang Huy.
- Tài liệu tham khảo về phần mềm quản lý bán hàng và nhà sách.
- KiotViet: https://www.kiotviet.vn/
- Mã nguồn PinkBook Manager: https://github.com/daohailinh10-code/tao-web-quan-li
- Bản demo: https://pinkbook-manager-y6s4.onrender.com/
- Công cụ hỗ trợ tham khảo và rà soát: ChatGPT, Gemini.

## Phụ lục: thông tin nhóm

- Lớp: 173820.
- Nhóm: N33.
- Đào Thị Hải Linh – 202414217.
- Nguyễn Ngọc Bích – 202413991.
- Case study: `CS-11` – `quan_ly_cua_hang_sach`.
