# Nhật Ký Lỗi & Điểm Chưa Hợp Lý (`Test_error.md`)

> File dùng để ghi nhận tập trung các lỗi và vấn đề UX/logic phát hiện trong quá trình test thực tế, kèm ngày giờ phát hiện, nguyên nhân gốc rễ và hướng khắc phục để xử lý tập trung.

---

## Ngày `30/11/2026`

### 1. [UX / Phân quyền] Nút `"Chuyển sau (Giữ 4h)"` dễ gây hiểu nhầm & không tách vai trò `PITCH_OWNER` khi đặt sân
- **Thời gian phát hiện:** `2026-11-30 17:28`
- **Vị trí code:**
  - `frontend/src/pages/player/CheckoutPage.tsx` (dòng `365–373`)
  - `frontend/src/shared/api/localMockAdapter.ts` (`getCurrentUser`, dòng `783–800`)
- **Mô tả hiện tượng:**
  - Khi người dùng đang ở trang thanh toán cọc (`/#/checkout`) và bấm nút `"Chuyển sau (Giữ 4h)"`, hệ thống chuyển sang `/#/profile` và hiển thị tài khoản `PITCH_OWNER`.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - Nút `"Chuyển sau (Giữ 4h)"` thực chất chỉ gọi `navigate("/profile", { state: { tab: "history" } })` để xem lại lịch sử đơn giữ chỗ 4h, **không hề đổi tài khoản**.
  - Tuy nhiên, hệ thống cho phép tài khoản `PITCH_OWNER` (`owner@soccerbooker.vn`) vào đặt sân ở `/#/booking` mà không có cảnh báo hay tách phiên rõ ràng, nên nếu trước đó trình duyệt đang đăng nhập sẵn `PITCH_OWNER` thì khi về `/#/profile` sẽ thấy tài khoản Chủ sân → gây hiểu nhầm là bấm nút đó tự nhảy sang `PITCH_OWNER`.
  - Ngoài ra, nhãn `"Chuyển sau (Giữ 4h)"` hơi tối nghĩa (dễ hiểu nhầm là "chuyển sang màn hình/tài khoản khác" thay vì "chuyển khoản cọc sau").
- **Hướng khắc phục đề xuất:**
  - Đổi nhãn nút thành `"Thanh toán sau (Giữ 4h)"`.
  - Hiển thị banner/badge nhắc rõ khi đang đăng nhập vai `PITCH_OWNER` ở các trang Player (`/#/booking`, `/#/checkout`, `/#/profile`), kèm nút chuyển nhanh về `/#/admin` hoặc chuyển tài khoản Khách hàng.

---

### 2. [Thiếu UI] Khách hàng (`CLIENT`) chưa có giao diện Đổi mật khẩu trên trang Hồ sơ
- **Thời gian phát hiện:** `2026-11-30 17:16` (ghi nhận bổ sung vào danh sách fix chung `17:34`)
- **Vị trí code:**
  - `frontend/src/pages/player/ProfilePage.tsx`
  - `frontend/src/features/account/components/PlayerProfileSidebar.tsx`
  - `frontend/src/shared/api/localMockAdapter.ts` (dòng `944–952` đã có `PATCH /users/me/password`)
- **Mô tả hiện tượng:**
  - Tài khoản `PITCH_OWNER` đổi được mật khẩu tại `/#/admin/settings` (lưu vào `localStorage`), nhưng tài khoản `CLIENT` vào `/#/profile` không có tab/form nào để đổi mật khẩu.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - `ProfilePage.tsx` hiện chỉ gắn 3 tab (`profile`, `history`, `terms`), chưa tái sử dụng `SecurityTab` / `useSecurityForm` như bên `SettingsPage.tsx`.
- **Hướng khắc phục đề xuất:**
  - Thêm tab `"Bảo mật / Đổi mật khẩu"` vào `PlayerProfileSidebar.tsx` và `ProfilePage.tsx`, kết nối `PATCH /users/me/password`.

---

### 3. [Bug nghiêm trọng] Tạo / Sửa Khu sân (`Venue`) của Chủ sân bị mất dữ liệu nhập vào
- **Thời gian phát hiện:** `2026-11-30 17:36`
- **Vị trí code:**
  - `frontend/src/features/venue/components/admin/PitchManagementTab.tsx` (`onVenueSubmit`, dòng `102–120`)
  - `frontend/src/shared/api/localMockAdapter.ts` (`parseBody`, dòng `742–758`; `POST /admin/venues`, dòng `1464–1487`; `PUT /admin/venues/:id`, dòng `1489–1505`)
- **Mô tả hiện tượng:**
  - Khi Chủ sân thêm khu sân mới, hệ thống luôn tạo ra tên `"Cụm sân mới"` / địa chỉ `"Hà Nội"` thay vì tên và địa chỉ vừa nhập; khi sửa khu sân thì không lưu được thay đổi.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - `PitchManagementTab.tsx` dòng 108 đóng gói dữ liệu JSON vào `FormData` dưới dạng **`Blob`**:
    `formData.append("venue", new Blob([venueJson], { type: "application/json" }));`
  - Nhưng hàm `parseBody()` trong `localMockAdapter.ts` dòng 745 **chỉ xử lý `if (typeof value === "string")`**, bỏ qua `value instanceof Blob`. Kết quả là `body` trả về `{}` rỗng.
- **Hướng khắc phục đề xuất:**
  - Chuyển `parseBody()` thành `async parseBody(config)` để đọc `await value.text()` và `JSON.parse(...)` khi `value instanceof Blob` (và giữ `File` ảnh nếu cần tạo object URL xem trước).

---

### 4. [Bug nghiêm trọng] Tạo Khu sân xong không hiện trong dropdown chọn Khu sân
- **Thời gian phát hiện:** `2026-11-30 17:36`
- **Vị trí code:**
  - `frontend/src/features/venue/components/admin/PitchManagementTab.tsx` (dòng `124–138`)
- **Mô tả hiện tượng:**
  - Sau khi bấm lưu khu sân mới, thông báo thành công hiện lên nhưng khu sân mới không xuất hiện trong dropdown `"Chọn Khu Sân"` cũng như trên `AdminTopBar` cho tới khi F5 lại trang.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - Trong `onVenueSubmit`, sau khi gọi `getFields()`, code chỉ gán kết quả vào biến cục bộ `formatted` rồi không cập nhật vào state `facilities` của `VenueProvider` (Context dùng chung cho dropdown & topbar).
- **Hướng khắc phục đề xuất:**
  - Bổ sung hàm `refreshFacilities()` trong `VenueProvider` và gọi ngay sau khi Tạo / Sửa / Xóa khu sân; đồng thời tự chọn luôn `selectedVenueId` sang `id` của khu sân vừa tạo.

---

### 5. [Bug nghiêm trọng] Thêm Sân con (`Pitch`) không hoạt động khi đang chọn `"Tất cả khu sân"`
- **Thời gian phát hiện:** `2026-11-30 17:36`
- **Vị trí code:**
  - `frontend/src/features/venue/components/admin/PitchManagementTab.tsx` (dòng `166`, `238`)
  - `frontend/src/shared/api/localMockAdapter.ts` (dòng `1534`)
- **Mô tả hiện tượng:**
  - Nếu trên thanh `AdminTopBar` đang chọn `"Tất cả khu sân"` (`selectedVenueId === "all"`), vào phần thêm sân con bấm Lưu sẽ không tạo được sân con nào trong danh sách.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - `Number("all")` trả về `NaN`, khiến frontend gọi `POST /admin/venues/NaN/pitches`.
  - Route trong `localMockAdapter.ts` chỉ khớp regex `/^\/admin\/venues\/(\d+)\/pitches$/` (chỉ nhận chữ số) → request rơi vào fallback `{}` ở cuối file và không lưu gì vào `db.pitches`.
- **Hướng khắc phục đề xuất:**
  - Trong `PitchManagementTab.tsx`, nếu `selectedVenueId === "all"` hoặc không phải số hợp lệ, tự động fallback `selectedVenueId` về `facilities[0]?.id` (hoặc disable nút thêm sân con kèm nhắc chọn 1 khu sân cụ thể).

---

### 6. [Lệch dữ liệu] Form Thêm Sân con cấu hình 11 khung giờ nhưng hệ thống đặt sân chỉ dùng 6 khung giờ
- **Thời gian phát hiện:** `2026-11-30 17:36`
- **Vị trí code:**
  - `frontend/src/features/venue/utils/pitchManagement.utils.ts`
  - `frontend/src/shared/api/localMockAdapter.ts` (`timeSlots` 6 khung giờ `06:00–22:00`)
- **Mô tả hiện tượng:**
  - Chủ sân nhập bảng giá cho 11 khung giờ khi tạo sân con, nhưng khi đặt sân ở `/#/booking/:fieldId` hoặc xem lịch ở `/#/admin/schedule` chỉ hiển thị 6 khung giờ.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - `pitchManagement.utils.ts` khởi tạo 11 slot mặc định (theo thiết kế cũ), trong khi `localMockAdapter.ts` chuẩn hóa còn 6 khung giờ `06:00–22:00`. Các slot từ 7 đến 11 bị bỏ qua khi tính giá đặt sân.
- **Hướng khắc phục đề xuất:**
  - Đồng bộ form giá khung giờ trong `PitchManagementTab` / `pitchManagement.utils.ts` về đúng 6 khung giờ chuẩn `06:00–22:00` khớp với `localMockAdapter.ts`.

---

### 7. [UI / Hardcode Label] Tab `Thông tin cá nhân` của Chủ sân luôn hiển thị chữ `"Quản trị viên"`
- **Thời gian phát hiện:** `2026-11-30 17:44`
- **Vị trí code:**
  - `frontend/src/features/account/components/admin/ProfileTab.tsx` (dòng `40`, `58`, `67`, `144`)
  - `frontend/src/features/account/hooks/useProfileForm.ts` (dòng `37`)
- **Mô tả hiện tượng:**
  - Trong giao diện Chủ sân (`/#/admin/settings` → tab *Thông tin cá nhân*), badge bên trái luôn hiển thị `"Quản trị viên"` dù tài khoản là Chủ sân (`PITCH_OWNER`).
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - `ProfileTab.tsx` dòng 67 gắn cứng text `"Quản trị viên"` (không map theo `adminInfo?.role`: `PITCH_OWNER` → `"Chủ sân"`, `ADMIN` → `"Quản trị viên"`).
  - Trong `useProfileForm.ts` dòng 37 fallback mặc định là `"ADMIN"` nếu `raw.role` rỗng.
- **Hướng khắc phục đề xuất:**
  - Map nhãn hiển thị theo `adminInfo?.role` (`PITCH_OWNER` → `"Chủ sân"`, `CLIENT` → `"Khách hàng"`, `ADMIN` → `"Quản trị viên"`) và dùng nhất quán trên cả badge lẫn mô tả trang.

---

### 8. [Bảo mật / Phân quyền Multi-tenant] Chủ sân xem & chỉnh sửa được toàn bộ cụm sân của chủ khác (thiếu lọc `ownerUserId`)
- **Thời gian phát hiện:** `2026-11-30 17:51`
- **Vị trí code:**
  - `frontend/src/shared/api/localMockAdapter.ts` (`venues` seed, `GET /admin/venues` dòng `1451–1462`, `PUT/DELETE /admin/venues/:id`, `GET/POST /admin/venues/:id/pitches`, `GET /admin/bookings`, `GET /admin/bookings/schedules`, `PATCH /admin/bookings/:id/status`, `GET /admin/dashboard/stats`)
- **Mô tả hiện tượng:**
  - Tài khoản demo mang tên `"Chủ sân Demo Bách Khoa"` (`id: 1`) vào `/#/admin/settings` xem/sửa được toàn bộ 10 cụm sân Hà Nội (Thành Phát, Mỹ Đình, Định Công...); đồng thời nếu đăng ký 1 tài khoản Chủ sân mới thì vẫn thấy và thao tác được trên tất cả sân của người khác.
- **Nguyên nhân chi tiết (Tại vì sao lỗi):**
  - Toàn bộ 10 cụm sân mẫu ban đầu đều gán `ownerUserId: 1` (thuộc về 1 chủ duy nhất), trong khi tên hiển thị của user `id: 1` lại đặt là `"Chủ sân Demo Bách Khoa"`.
  - Tất cả endpoint `/admin/*` trong `localMockAdapter.ts` hiện chỉ kiểm tra `v.isActive` mà **không kiểm tra quyền sở hữu `v.ownerUserId === currentUser.id`** (tiềm ẩn lỗi IDOR giữa các Chủ sân).
- **Hướng khắc phục đề xuất:**
  - Trong dữ liệu mẫu, tách rõ chủ sở hữu: ví dụ tài khoản `"Chủ sân Demo Bách Khoa"` (`id: 1`) chỉ sở hữu các cụm sân của mình (vd Bách Khoa & lân cận), các cụm sân khác gán `ownerUserId` khác (hoặc đổi tên tài khoản demo thành `"Chủ hệ thống / Chủ cụm sân Demo"` nếu muốn demo quản lý cả 10 sân).
  - Thêm kiểm tra `v.ownerUserId === currentUser.id` (trả `403` nếu không phải chủ sở hữu) trên toàn bộ endpoint `/admin/venues*`, `/admin/pitches*`, `/admin/bookings*`, `/admin/services*`, `/admin/dashboard/*`.

---

### 9. [Yêu cầu dữ liệu Demo] Tạo thêm tài khoản Chủ sân & Khách hàng mẫu để test phân quyền
- **Thời gian ghi chú:** `2026-11-30 17:53`
- **Vị trí cần cập nhật khi sửa:**
  - `frontend/src/shared/api/localMockAdapter.ts` (`users` & `venues` seed)
  - `frontend/src/features/auth/components/LoginForm.tsx` (gợi ý / nút điền nhanh tài khoản demo nếu cần)
  - `README.md` (cập nhật danh sách tài khoản mẫu synthetic)
- **Nội dung yêu cầu:**
  - Tạo **2 tài khoản Chủ sân (`PITCH_OWNER`)** quản lý **2 cụm sân riêng biệt** (mỗi chủ chỉ thấy & quản lý cụm sân của mình khi vào `/#/admin`, không xem/sửa được sân của chủ kia).
  - Tạo thêm **1 tài khoản Khách hàng demo (`CLIENT`)** (tổng cộng 2 tài khoản Khách hàng mẫu dùng dữ liệu synthetic để tiện test đặt sân/ghép kèo giữa 2 người chơi khác nhau).

---

### 10. [UI/UX Form Chủ sân] Các ô nhập thông tin quá bé, xếp ngang khó nhìn & cần hộp nhập riêng lớn cho Thêm sân / Dịch vụ mới
- **Thời gian ghi chú:** `2026-11-30 18:04`
- **Vị trí cần cập nhật khi sửa:**
  - `frontend/src/features/venue/components/admin/PitchManagementTab.tsx` (form Thêm/Sửa Khu sân & Thêm/Sửa Sân con)
  - `frontend/src/features/venue/components/admin/ServiceManagementPanel.tsx` (form Thêm/Sửa Dịch vụ đi kèm)
  - `frontend/src/features/account/components/admin/ProfileTab.tsx` (các ô thông tin cá nhân)
- **Vấn đề hiện tại:**
  - Các ô điền thông tin đang xếp nhiều cột ngang và kích thước nhỏ, chữ dài bị khuất không đọc hết nội dung, bất tiện khi nhập mới và chỉnh sửa.
- **Yêu cầu thiết kế lại:**
  - Chuyển các trường nhập thông tin sang **bố cục chiều dọc (1 cột rộng, dễ đọc)**.
  - Riêng phần **Thêm/Sửa Khu sân, Sân con mới và Dịch vụ đi kèm mới** phải mở ra **1 hộp thoại / khung văn bản riêng kích thước lớn** (modal hoặc form tách riêng rộng rãi, `textarea` lớn cho mô tả/địa chỉ) để nhìn rõ toàn bộ nội dung khi nhập và chỉnh sửa.

---

### 11. [UI/UX Điều hướng] Thiết kế lại trang `Cài đặt & Ngân hàng` thành màn hình 4 ô tùy chọn → bấm vào chuyển hẳn sang trang con có nút Quay lại
- **Thời gian ghi chú:** `2026-11-30 18:04`
- **Vị trí cần cập nhật khi sửa:**
  - `frontend/src/pages/admin/SettingsPage.tsx` (dòng `101–150`)
  - `frontend/src/App.tsx` (nếu tách sub-route `/admin/settings/:section`)
  - `frontend/src/layouts/admin/AdminTopBar.tsx` (link điều hướng nhanh ở dropdown avatar, dòng `205`, `216`)
- **Vấn đề hiện tại:**
  - Giao diện đang chia 2 cột cố định (cột trái giữ 4 mục *Quản lý Sân bóng*, *Thông tin cá nhân*, *Bảo mật*, *Thông báo*; cột phải hiện nội dung), làm thu hẹp không gian hiển thị các form ở bên phải.
- **Yêu cầu thiết kế lại:**
  - Khi vào `/#/admin/settings` chỉ hiển thị **4 ô tùy chọn lớn** (không có cột menu cố định bên trái).
  - Khi bấm vào từng ô sẽ **chuyển hẳn sang trang chi tiết toàn chiều rộng của phần đó** (như điều hướng trang con), phía trên có **nút Quay lại** để trở về màn hình 4 ô chọn mục khác khi cần.

---

### 12. [Tổng hợp Rà soát — `18:28`] Các lỗi Màu sắc / Tương phản / `<select>` trên cả Client & Chủ sân
- **Thời gian phát hiện:** `2026-11-30 18:28`
- **Danh sách chi tiết:**
  1. **`CheckoutPage.tsx` (dòng `87–92`, `175–184`) [Cao]:** Thiếu nền xanh lá + `PlayerNavBar`; kế thừa nền tối `#1b2f20` & `color: #fff` từ `body` (`index.css:53–59`) nên khi rỗng tiêu đề `text-slate-900` bị tối trên nền tối, còn nút quay lại `text-gray-600` khó đọc; card trắng lệch tông tổng thể.
  2. **`PaymentResultPage.tsx` (dòng `45–78`) [Cao]:** Thiếu nền xanh lá + `PlayerNavBar`; trong hộp `bg-gray-50`, `<span className="font-medium">{displayTxnRef}</span>` (dòng `71`) không set màu tối nên kế thừa `color: #fff` → **chữ trắng trên nền xám nhạt (tàng hình)**.
  3. **`PlayerBookingHistory.tsx` (dòng `330–353`) [Cao]:** Trong modal Đổi lịch (`bg-white`), `<input type="date">` và `<select>`/`<option>` thiếu `bg-white text-slate-900`, kế thừa `color: #fff` từ `body` → **chữ trắng trên nền trắng**.
  4. **`PitchManagementTab.tsx` (dòng `235–246`, `494–502`) & `ServiceManagementPanel.tsx` (dòng `168–175`) [Nghiêm trọng]:** Thẻ `<select>` dùng `text-white` nhưng `<option>` thiếu `bg-white text-slate-900` → trên Chrome/Edge Windows **dropdown xổ xuống bị chữ trắng trên nền trắng**.
  5. **`MatchPage.tsx` (dòng `110`) [Trung bình]:** Dùng nền `bg-slate-100`, lệch tông với `bg-gradient-to-b from-[#005E2E] to-[#29721D]` của toàn bộ các trang Player khác.
  6. **`BookingConfirmModal.tsx` (`61–162`) & `SelectedSlotsBar.tsx` (`31–59`) [Trung bình]:** Còn các class `dark:bg-slate-900`, `dark:text-slate-100`, khiến máy bật Windows Dark Mode bị chuyển màu tối lệch tông card sáng.
  7. **`BookingPage.tsx` (`88–107`), `FieldSchedulePage.tsx` (`47–52`), `FilterBar.tsx` (`54–68`) [Trung bình]:** `<input type="date">` trên nền tối thiếu `[color-scheme:dark]` nên icon lịch mặc định màu đen bị chìm.
  8. **Độ tương phản & đồng bộ token [Thấp–TB]:** `SecurityTab`, `SettleInvoiceModal`, `ActivityLogTable`, `PitchPerformanceChart`, `BookingSlotsTable` dùng `text-white/30`–`text-white/40` quá mờ; 3 tab trong `SettingsPage` (`ProfileTab`, `SecurityTab`, `PitchManagementTab`) dùng 3 màu nền input khác nhau (`#0f4d2a`, `#126827`, `#29721d/40`).

---

### 13. [Tổng hợp Rà soát — `18:28`] Các lỗi Form, Chuyển hướng & Tính năng đồng bộ bổ sung
- **Thời gian phát hiện:** `2026-11-30 18:28`
- **Danh sách chi tiết:**
  1. **`DateSelector.tsx` (dòng `39–43`) [Cao]:** `BookingField.tsx:131` truyền `minDate={new Date()}` (có giờ phút giây hiện tại) khiến so sánh `date < minDate` **vô hiệu hóa cả ngày hôm nay** trên lịch.
  2. **`CheckoutPage.tsx` (dòng `64`, `85–94`) [Cao]:** Chỉ lấy `bookingData` từ `location.state`; F5 trang là mất dữ liệu đơn vừa đặt (cần fallback `sessionStorage` hoặc `?bookingId=`).
  3. **`RegisterForm.tsx` (`81–111`, `149`, `174–194`) & `RegisterPage.tsx` (`32–40`) [TB]:** Lưu JWT token xong vẫn `navigate("/login")` không gọi `checkAuth()`; ô `"Email"` lại dùng regex SĐT trong khi ô `"Số điện thoại"` không validate; `LoginPage.tsx:57` Google login luôn `navigate("/")` bất kể role.
  4. **`LandingPage.tsx` (`262`, `269–271`, `297–299`) & `PaymentResultPage.tsx` (`88`) [TB]:** Link điều khoản và nút `"Xem lịch sử đặt sân"` điều hướng sang `/profile` nhưng thiếu `{ state: { tab: "terms" / "history" } }`; link `"Cổng quản lý Chủ sân"` hiện công khai cho cả Khách hàng; 3 icon MXH `href="#"`.
  5. **`ResetPasswordPage.tsx` (`26–30`, `166–180`) [TB]:** Thiếu `?token=` trên URL bị khóa nút submit và không có link quay lại `/forgot-password` hoặc `/login`.
  6. **`PlayerProfileSidebar.tsx` (`36`, `52–58`, `82`) & `PlayerProfileForm.tsx` (`35–51`, `99–104`) [TB]:** Sidebar cứng `w-[240px]` trên mobile; form Profile thiếu nút `"Hủy"`, thiếu validate, cho sửa ô Email dù API không đổi email; nút Camera & `"Report và hỗ trợ"` (`PlayerSystemLinks.tsx:19`) là nút chết; `ProfilePage.tsx:361` còn sót 1 câu tiếng Anh; số `"42 Trận"` bị hardcode.
  7. **`AdminTopBar.tsx` (`156–163`) & `ServiceManagementPanel.tsx` (`49–122`) [TB–Cao]:** Ô `"Search for something"` là ô chết và tiếng Anh; các toast/confirm trong `ServiceManagementPanel` viết tiếng Việt không dấu.
  8. **Chức năng vận hành Chủ sân còn thiếu UI [Cao]:** `FieldSchedulePage` chưa có xem lịch tuần, chưa click khóa/mở khóa bảo trì slot (`window.alert` thô sơ); `OrderManagementTable` thiếu nút `"Từ chối cọc"` (`REJECTED`) & modal hóa đơn in được (`window.print()`); `SettingsPage` đang dùng `setState` ngay trong thân hàm render (`67–72`).

---

## Kế hoạch Sửa Đồng Bộ (Theo 4 Đợt / Phase)

> Nguyên tắc: Gom sửa theo từng lớp để **không sửa chồng chéo**, đồng bộ giao diện (màu sắc, kích thước form, điều hướng) giữa **Client** và **Chủ sân**, và **chạy `tsc -b` + toàn bộ Vitest + build sau khi hoàn thành** (chỉ push GitHub khi có lệnh xác nhận).

### Phase 1 — Tầng Dữ liệu, Phân quyền & `localMockAdapter.ts` (Nền tảng)
1. **Sửa `parseBody()` đọc được `Blob` trong `FormData`** (lỗi #3) để Tạo/Sửa Khu sân lưu đúng tên, địa chỉ, mô tả.
2. **Tách quyền `ownerUserId` & cập nhật dữ liệu mẫu** (lỗi #8, #9):
   - Tạo **2 tài khoản Chủ sân** (`owner1@soccerbooker.vn`, `owner2@soccerbooker.vn` — dữ liệu synthetic) sở hữu các cụm sân riêng biệt; tạo thêm **1 tài khoản Khách hàng demo** (`client2@soccerbooker.vn`).
   - Lọc & kiểm tra `ownerUserId === currentUser.id` trên toàn bộ API `/admin/*` (trả `403` nếu thao tác sân/đơn của chủ khác).
3. **Bổ sung/đồng bộ API phụ trợ:**
   - Thêm API Khóa / Mở khóa bảo trì slot (`POST/DELETE /admin/pitches/:id/block-slot`), trả về danh sách slot trống thực tế khi đổi lịch, và đồng bộ chuẩn 6 khung giờ `06:00–22:00`.

### Phase 2 — Hệ thống Màu sắc, Tương phản & Điều hướng chung (Theme Sync)
1. **Fix toàn bộ lỗi `<select>`/`<option>` chữ trắng trên nền trắng & `<input type="date">` `[color-scheme:dark]`** trên cả Client (`PlayerBookingHistory`, `BookingPage`) và Chủ sân (`PitchManagementTab`, `ServiceManagementPanel`, `FieldSchedulePage`, `FilterBar`).
2. **Đồng bộ Theme nền xanh lá + `PlayerNavBar` cho mọi trang Player:** `CheckoutPage`, `PaymentResultPage` (fix chữ trắng trên `bg-gray-50`), `MatchPage` (đổi `bg-slate-100` sang gradient xanh), gỡ các class `dark:*` ở `BookingConfirmModal` & `SelectedSlotsBar`, nâng tương phản các text `white/30`–`white/40`.
3. **Chuẩn hóa 1 bộ token màu input/card** cho các trang Admin (`SettingsPage`, `ProfileTab`, `SecurityTab`, `PitchManagementTab`, `ServiceManagementPanel`).

### Phase 3 — Thiết kế lại UI/UX Chủ sân (Form dọc rộng + Hub Cài đặt 4 ô)
1. **Thiết kế lại `SettingsPage.tsx` thành Hub 4 ô tùy chọn (`Cài đặt & Ngân hàng`):**
   - Vào `/#/admin/settings` chỉ hiện 4 thẻ lớn; bấm vào thẻ nào chuyển hẳn sang màn hình toàn chiều rộng của mục đó (dùng URL query `?tab=...` thay cho render-time `setState`), có nút `← Quay lại` ở đầu trang; đồng bộ link trên `AdminTopBar`.
2. **Mở hộp nhập liệu lớn & bố cục dọc cho form Chủ sân:**
   - `PitchManagementTab.tsx` (fix `refreshFacilities()` trong `VenueProvider`, xử lý `"all"`/`NaN`, thêm mô tả khu sân `<textarea>`, đổi form Sân con sang chiều dọc full-width + modal lớn khi Thêm/Sửa Khu sân & Sân con).
   - `ServiceManagementPanel.tsx` (tách thành modal/hộp thoại lớn bố cục dọc khi Thêm/Sửa dịch vụ + sửa toàn bộ toast có dấu).
   - `ProfileTab.tsx` (map đúng nhãn `PITCH_OWNER` → `"Chủ sân"`, bỏ chữ hardcode `"Quản trị viên"`, bố cục dọc thoáng).
3. **Hoàn thiện thao tác Quản lý đơn & Lịch sân:**
   - Thêm nút `"Từ chối cọc"` (`REJECTED` kèm lý do) và modal Hóa đơn in được (`window.print()`) trên `OrderManagementTable`.
   - Thêm xem lịch tuần + modal Khóa/Mở khóa bảo trì slot thay `window.alert` trên `FieldSchedulePage`.
   - Xử lý ô tìm kiếm trên `AdminTopBar` (lọc nhanh hoặc ẩn gọn có chủ đích).

### Phase 4 — Hoàn thiện UX, Form & Điều hướng phía Client (`/#/*`)
1. **Bổ sung tab `"Bảo mật / Đổi mật khẩu"` trên `ProfilePage.tsx`** (lỗi #2), thêm nút `"Hủy"` + validate ở `PlayerProfileForm`, khóa sửa Email giả, fix `w-full md:w-[240px]` trên `PlayerProfileSidebar`, tính số trận thật từ lịch sử, dịch nốt câu tiếng Anh, xử lý/ẩn các nút chết (Camera, Facebook, Hỗ trợ, link MXH `#`).
2. **Sửa lỗi đặt sân & checkout:**
   - Fix `DateSelector.tsx` (`startOfDay`) để chọn được **ngày hôm nay**.
   - `CheckoutPage.tsx`: lưu backup `sessionStorage` / `?bookingId=` tránh mất đơn khi F5; đổi nhãn `"Thanh toán sau (Giữ 4h)"`; hiện cảnh báo rõ nếu đang đăng nhập vai `PITCH_OWNER` ở trang Player + nút về `/#/admin` (lỗi #1).
3. **Sửa điều hướng Auth & Link:**
   - `RegisterForm`/`RegisterPage`: tách rõ validate Email vs SĐT, đồng bộ `checkAuth()` sau đăng ký.
   - `LandingPage` & `PaymentResultPage`: truyền đúng `state: { tab: "history" / "terms" }`, ẩn link `/admin` với `CLIENT`.
   - `ResetPasswordPage`: thêm link quay lại `/forgot-password` & `/login` khi thiếu token.
4. **Kiểm thử hồi quy toàn hệ thống:** Cập nhật & bổ sung test cho phân quyền `ownerUserId`, Thêm/Sửa Khu sân & Sân con, Đổi mật khẩu Client, `DateSelector`, rồi chạy `tsc -b`, toàn bộ Vitest và `npm run build`.

---

## Trạng thái xử lý các lỗi (`Cập nhật 02/12/2026`)
- ✅ **Toàn bộ 13 mục lỗi & yêu cầu UX ở trên (#1 → #13) đã được khắc phục đồng bộ** (kèm bổ sung thông báo `DEPOSIT_CONFIRMED` cho Khách hàng, chuẩn hóa ngày địa phương `yyyy-MM-dd`, và đồng bộ `auth:unauthorized` giữa `apiClient` & `AuthProvider`).
- ✅ **Mục #14 (Phát hiện & đã khắc phục `01/12/2026`):**
  - **Cô lập phiên đăng nhập theo từng Tab (`tokenStorage.ts`, `AuthProvider.tsx`, `localMockAdapter.ts`):** Chuyển token/role/email/avatar từ `localStorage` sang `sessionStorage` để mở song song Tab Khách & Tab Chủ sân không bị đè phiên đăng nhập của nhau (trong khi vẫn dùng chung `localStorage` `soccer_booker_static_db_v1`).
  - **Reset `VenueProvider.tsx` khi đổi Chủ sân:** Lắng nghe `currentUserId`/`currentToken` để tự reset `selectedVenueId` và tải lại cụm sân của chủ mới, tránh lỗi `403` do giữ `venueId` của chủ cũ.
  - **Sửa nút Back ở `BookingField.tsx`:** Đổi `navigate(-1)` sang `navigate("/booking")` để không lùi nhầm về `/#/admin`.
- ✅ **Kiểm chứng sau khi sửa:** `tsc --noEmit` (`0` lỗi), `Vitest` (**24/24 files, 202/202 tests PASS**), `npm run build` (**`18.77s`**).






