# Nhật Ký Quyết Định Kiến Trúc & Quản Lý Thay Đổi (`ADR.md`)

> **Học phần:** ET3260 — Nhóm `173820_n04` (`CS-18`: Soccer Booker)  
> **Mục đích:** Ghi nhận minh bạch các thay đổi lớn so với kế hoạch ban đầu, phân tích nguyên nhân, tác động và cơ chế kiểm soát (phục vụ kiểm định Câu 3 & Mục III).

---

## ADR-01: Bổ sung chế độ Dual-Mode (Static SPA GitHub Pages + Express/Neon Serverless) thay vì triển khai cụm Spring Boot Microservices nặng

- **Trạng thái:** Đã phê duyệt & triển khai (`Tuần 11 – Tuần 14`, commits `4001cda`, `66ef3fa`)
- **Bối cảnh & Nguyên nhân thay đổi:**
  - Thiết kế lý thuyết ban đầu đề xuất nhiều microservice Spring Boot + API Gateway + PostgreSQL riêng lẻ.
  - Khi triển khai thực tế trong khuôn khổ đồ án sinh viên (không có hạ tầng cloud trả phí, cần demo ổn định 24/7 và người chấm cài chạy ≤ 15 phút trên máy sạch), kiến trúc microservices nhiều container gây chi phí vận hành cao, dễ lỗi môi trường Docker/JDK và cold-start chậm trên các gói free tier.
- **Quyết định:**
  - Xây dựng kiến trúc **Dual-Mode** dùng chung một Frontend React 19 + TypeScript + Vite 8:
    1. **Static SPA (`VITE_USE_MOCK_DB=true` trên GitHub Pages):** Tầng `localMockAdapter.ts` mô phỏng đầy đủ hợp đồng REST API trên `localStorage`, chạy 24/7 không cần cài DB, cài và test máy sạch trong < 5 phút.
    2. **Live Full-Stack (`VITE_USE_MOCK_DB=false` trên Vercel + Neon PostgreSQL 16):** Backend Express.js Serverless (`src/demo_backend/`) kết nối trực tiếp PostgreSQL 16 trên Neon với 10 bản migration (`V1`–`V10`), JWT thực thụ và đồng bộ đa người dùng theo thời gian thực.
- **Tác động:**
  - *Phạm vi:* Loại bỏ module Giải đấu/BXH (Nhánh 3) khỏi MVP để tập trung làm sâu Nhánh 1, 2, 4 và Ghép kèo.
  - *Tiến độ & Chất lượng:* Rút ngắn thời gian triển khai CI/CD, đạt `212/212` test Frontend (`26` file) và `9/9` test Backend (`2` file) = **`221/221` test cases PASS 100%** (bao gồm test tranh chấp 10 request đồng thời trên DB thật và test bảo mật OWASP A05).
- **Trade-off / Nợ kỹ thuật:** Phải duy trì đồng bộ hợp đồng API giữa `compat.routes.js` (Live DB) và `localMockAdapter.ts` (Static SPA). Nhóm kiểm soát bằng bộ test tự động ở cả 2 phía.

---

## ADR-02: Mở rộng quản lý Dịch vụ đi kèm (`booking_services`), Chốt hóa đơn, Ghi chú cọc & Tách riêng Thống kê Doanh thu

- **Trạng thái:** Đã phê duyệt & triển khai (`Tuần 14 – Tuần 15`, commits `11e9406`, `1f91918`, `c50ef2a`, `995e14e`, `8a0ed8f`, `92fae7b`)
- **Bối cảnh & Nguyên nhân thay đổi:**
  - Trong quá trình kiểm thử thực tế và quay thử demo, nhóm phát hiện 3 thiếu sót nghiệp vụ quan trọng:
    1. Khách có thể chọn dịch vụ (nước uống, thuê bóng, áo pít, trọng tài) nhưng chưa có bảng `booking_services` để cộng dồn vào hóa đơn thực tế khi chủ sân thanh toán sau trận.
    2. Ghi chú xác nhận chuyển khoản cọc từ khách hàng (`CheckoutPage`) chưa hiển thị trên bảng đơn của Chủ sân (`OrdersPage`).
    3. Dashboard doanh thu chỉ cộng gộp tiền sân, không tách được doanh thu tiền sân với dịch vụ đi kèm và chưa có so sánh tổng doanh thu khu sân theo tháng.
- **Quyết định:**
  - Thêm migration `V8` (dịch vụ chuẩn cho toàn bộ 10 cụm sân) và `V9` (bảng `booking_services` lưu snapshot `service_name`, `unit`, `unit_price`, `quantity`, `total_price`).
  - Chuẩn hóa luồng: `POST /player/bookings` lưu dịch vụ đặt trước → `POST /bookings/:id/deposit-reports` lưu ghi chú cọc → `POST /admin/bookings/:id/settle` cộng thêm dịch vụ phát sinh và tính chính xác số tiền cần thu còn lại.
  - Mở rộng `GET /admin/dashboard/stats` trả thêm `pitchRevenue`, `serviceRevenue`, `serviceBreakdown` và `monthlyRevenue`, hiển thị bằng 3 component riêng (`RevenueBreakdownCards`, `ServiceBreakdownPanel`, `MonthlyRevenueChart`).
- **Tác động:** Không phá vỡ tương thích ngược (`totalRevenue` vẫn giữ nguyên tên trường), tăng tính thực tiễn của bài toán vận hành sân bóng.

---

## ADR-03: Đồng bộ giao diện Chủ sân với Khách hàng, Loại bỏ tài khoản trùng lặp & Lưu Ảnh/Mô tả khu sân vào PostgreSQL (`V10`)

- **Trạng thái:** Đã phê duyệt & triển khai (`Tuần 15`, commits `e3120af`, `2c636fe`)
- **Bối cảnh & Nguyên nhân thay đổi:**
  - Trước `V10`, tài khoản `owner@soccerbooker.vn` và `owner_bk@soccerbooker.vn` gây nhầm lẫn quyền quản lý cụm sân Bách Khoa; Chủ sân sau khi đăng nhập bị đẩy thẳng vào `/#/admin` khó chuyển sang giao diện Trang chủ/Đặt sân/Ghép kèo như người dùng bình thường; form sửa khu sân gửi `FormData` không tương thích với Express JSON trên Vercel Serverless nên ảnh và mô tả khu sân không lưu vào DB.
- **Quyết định:**
  - Migration `V10`: thêm cột `description TEXT` và `image_url TEXT` vào `pitch_complexes`, chuyển cụm sân `4–10` sang `owner2@soccerbooker.vn` và đóng tài khoản `owner@soccerbooker.vn` (`status = 'CLOSED'`).
  - Nén ảnh upload trên trình duyệt bằng Canvas (max width `1000px`, JPEG quality `0.8`) gửi qua JSON `POST/PUT /admin/venues` (`express.json({ limit: "10mb" })`) để lưu bền vững vào Neon PostgreSQL và hiển thị tức thì ở `VenueCard` + `BookingField`.
  - Bổ sung trang **Đánh giá & Phản hồi (`/#/admin/feedback`)** cho Chủ sân.
  - Đồng bộ toàn bộ tài khoản Chủ sân sau đăng nhập vào Trang chủ (`/`) với đầy đủ `Trang chủ | Đặt sân | Ghép kèo | Hồ sơ` và thêm nút `Quản lý sân` (`/admin`) trên `PlayerNavBar` + nút `Về Trang chủ` trên `AdminSideBar`.
- **Trade-off / Nợ kỹ thuật:** Lưu ảnh dạng base64 trong PostgreSQL phù hợp cho quy mô demo `10` cụm sân (`~40–120 KB/ảnh`, tổng response `~0.8–1.5 MB < 4.5 MB` giới hạn Vercel); ở quy mô production (`>50` cụm sân) cần chuyển sang Object Storage/CDN (Cloudinary/S3/Vercel Blob) và chỉ lưu URL ngắn trong DB.
