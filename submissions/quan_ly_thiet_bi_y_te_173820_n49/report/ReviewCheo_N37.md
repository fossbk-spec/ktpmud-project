# Báo Cáo Review Chéo Nhóm 37 (`N37`) — Nhóm `173820_n49`

- **Nhóm thực hiện review:** `173820_n49` (`173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`)
- **Nhóm được review chéo:** **Nhóm 37 (`N37` — lớp `173820`)**
- **Đề tài / Sản phẩm được review:** **MedEquip — Hệ thống Quản lý Thiết bị Y tế** (`CS-9: quan_ly_thiet_bi_y_te`)
- **Link PR tham chiếu của Nhóm 37:** https://github.com/fossbk-spec/ktpmud-project/pull/102
- **Địa chỉ web triển khai trong video demo:** https://ktpmud-demo.onrender.com
- **Ngày thực hiện review:** `2026-12-25`

---

## 1. Ấn tượng ban đầu & giao diện (Góc nhìn người dùng web)

- Điểm cộng đầu tiên là sản phẩm của **Nhóm 37** đã được đưa lên chạy trực tuyến thật (`https://ktpmud-demo.onrender.com`), không phải bản tĩnh hay ảnh mô phỏng. Khi chuyển trang có hiển thị trạng thái *"Đang tải dữ liệu..."*, giúp người dùng biết hệ thống đang xử lý chứ không bị cảm giác đơ trang.
- Giao diện sử dụng tông xanh ngọc đậm kết hợp nền trắng nhìn rất sạch sẽ, sáng sủa và phù hợp với môi trường bệnh viện/y tế. Màn hình đăng nhập chia đôi gọn gàng, có nút ẩn/hiện mật khẩu tiện lợi, dòng mô tả *"Mỗi thiết bị. Một hành trình được theo dõi."* ngắn gọn và truyền tải đúng tinh thần của phần mềm.
- Khi vào bên trong, thanh menu bên trái bố trí thoáng, dễ tìm; góc trên bên phải luôn hiển thị rõ tên tài khoản và vai trò đang đăng nhập (`admin / Quản trị hệ thống`) nên không bị rối.

---

## 2. Những tính năng thực tế quan sát được trên web của Nhóm 37

Qua quá trình xem video demo vận hành thực tế (`04:30`) trên web MedEquip của Nhóm 37, các phân hệ hiển thị khá rõ ràng:

- **Tổng quan vận hành (`#/overview`):** Vừa vào là nắm ngay được số tài khoản đang hoạt động / đã khóa (`9 đang hoạt động · 0 đã khóa`), tổng số vai trò trong hệ thống (`7 vai trò`) và đặc biệt là bảng **Nhật ký hoạt động gần đây** ghi chi tiết thời điểm, người thao tác, hành động và đối tượng liên quan (`Thiết bị #75`, `Tài khoản #10`, `Vai trò #8`). Với môi trường bệnh viện cần truy vết trách nhiệm khi có sự cố, bảng nhật ký này rất thiết thực.
- **Quản lý Tài khoản (`#/accounts`):** Có đầy đủ các thao tác cần thiết cho người quản trị như xem danh sách tài khoản, tìm kiếm theo mã/tên, thêm mới, tải lại danh sách, xem chi tiết, khóa tài khoản (rất cần khi nhân sự nghỉ việc hoặc chuyển khoa) và gán vai trò.
- **Quản lý Vai trò và quyền (`#/roles` — điểm sáng nhất của phần demo):** Bộ quyền không làm qua loa mà được tách chi tiết theo đúng quy trình thực tế trong bệnh viện: *đọc/ghi hồ sơ thiết bị, phân công thiết bị, báo hỏng, xử lý sửa chữa, ghi bảo hành – bảo trì – kiểm định, nhập kho và cấp phát vật tư, nghiệm thu sau sửa chữa, nhận thiết bị về khoa…* Một chi tiết nhỏ nhưng rất tinh tế là 2 vai trò trọng yếu (*Quản trị hệ thống* và *Ban giám đốc*) chỉ hiện nút *Chi tiết* chứ không cho *Chỉnh sửa* tùy tiện, giúp tránh lỗi thao tác nhầm làm hỏng phân quyền hệ thống.
- **Tài khoản của tôi (`#/profile`):** Ngoài xem hồ sơ cá nhân và đổi mật khẩu, web còn có mục **Phiên truy cập** cho phép người dùng tự kiểm tra lịch sử đăng nhập theo thiết bị, thời gian hoạt động và bấm **Thu hồi** khi phát hiện phiên lạ. Đây là tính năng bảo mật rất đáng khen, tạo cảm giác chuyên nghiệp và an tâm khi sử dụng.

---

## 3. Một vài góp ý chi tiết để web của Nhóm 37 thân thiện và hoàn thiện hơn

Đứng ở góc độ một người dùng thực tế tại bệnh viện, nhóm `173820_n49` xin gửi vài góp ý chân thành để Nhóm 37 hoàn thiện thêm:

1. **Cải thiện thao tác chọn nhiều quyền (`Ưu tiên Trung bình`):**
   - Ở hộp thoại *Thêm vai trò và quyền*, phần `Quyền thao tác *` hiện đang dùng khung danh sách mặc định bắt buộc *"Giữ Ctrl để chọn nhiều mục"*. Với người dùng phổ thông không rành thao tác máy tính, cách này rất dễ click nhầm làm bỏ chọn toàn bộ các quyền trước đó.
   - **Đề xuất:** Đổi sang dạng **ô tích (checkbox)** gom theo từng nhóm nghiệp vụ (Thiết bị, Bảo trì/Sửa chữa, Kho vật tư, Quản trị) kèm nút chọn nhanh theo nhóm để thao tác mượt và hạn chế sai sót.
2. **Đồng nhất tiếng Việt và thanh chỉ đường (`Ưu tiên Trung bình`):**
   - Trong bảng *Nhật ký hoạt động gần đây* vẫn còn sót từ tiếng Anh chưa Việt hóa như `REGISTERED` đứng cạnh các nhãn tiếng Việt (`Cập nhật quyền`, `Nhận máy`, `Nghiệm thu`).
   - Dòng chỉ đường (breadcrumb) ở đầu trang luôn ghi `Quản lý thiết bị / Tổng quan` (hoặc `/ Tài khoản`, `/ Vai trò / quyền`) trong khi đang ở không gian quản trị tài khoản — chỉnh lại cho khớp tên phân hệ sẽ giúp người dùng định vị dễ hơn.
3. **Làm sạch dữ liệu mẫu, đảm bảo Zero PII & thêm biểu đồ cho trang Tổng quan (`Ưu tiên Cao`):**
   - Trang Tổng quan hiện mới có 2 ô đếm số lượng và bảng log dạng chữ; nếu bổ sung thêm biểu đồ trực quan (tỉ lệ thiết bị đang hoạt động / hỏng / bảo trì) thì người quản lý nhìn vào sẽ nắm bắt nhanh tình hình bệnh viện hơn.
   - Trong danh sách vai trò còn vài mục thử nghiệm cũ như `ABC`, `GIAMDOC`, danh sách tài khoản có hiển thị email cá nhân và tiêu đề tài liệu khi quay video để lộ thông tin cá nhân — nhóm nên dọn sạch dữ liệu test và thay toàn bộ bằng dữ liệu giả lập (synthetic) để đảm bảo Zero PII/PHI.
4. **Trình diễn thêm các màn hình nghiệp vụ chính trong video demo (`Ưu tiên Cao`):**
   - Trong video demo hiện tại (`04:30`), gần 2 phút đầu là lướt tài liệu, còn khi vào web mới chủ yếu đi qua giao diện của tài khoản `admin` và mở thử hộp thoại thêm vai trò (chưa bấm lưu).
   - **Đề xuất:** Bổ sung thêm phần thao tác thực tế của các vai trò khác (*Nhân viên khoa* báo hỏng máy, *Kỹ thuật viên* tiếp nhận sửa chữa, *Quản lý thiết bị* thêm máy / nhập xuất kho vật tư) và bấm lưu dữ liệu thành công để thể hiện trọn vẹn hơn công sức mà Nhóm 37 đã xây dựng.

---

## 4. Tổng kết

Nhìn chung, website **MedEquip** của **Nhóm 37 (`N37`)** có giao diện sạch đẹp, dễ nhìn, triển khai chạy thật ổn định và phần quản trị tài khoản – phân quyền – quản lý phiên truy cập được đầu tư rất kỹ. Chỉ cần tinh chỉnh thêm trải nghiệm chọn quyền (checkbox), Việt hóa triệt để các nhãn trạng thái, dọn dữ liệu test/email cá nhân và demo đầy đủ hơn các luồng nghiệp vụ thiết bị y tế là sản phẩm sẽ cực kỳ thuyết phục đối với người dùng cuối.
