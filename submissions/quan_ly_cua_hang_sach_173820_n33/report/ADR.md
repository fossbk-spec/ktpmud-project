# Architecture Decision Records (ADR)

## ADR-001 – Dùng React và Vite cho giao diện
- **Trạng thái:** Accepted
- **Bối cảnh:** Ứng dụng có nhiều phân hệ quản trị và cần giao diện tương tác theo trạng thái.
- **Quyết định:** Dùng React 19 và Vite 8.
- **Lý do:** Component hóa giao diện, hệ sinh thái phổ biến, dev server/build tích hợp.
- **Hệ quả:** Cần Node.js tương thích và bước build frontend trước khi phục vụ production.

## ADR-002 – Dùng Express làm REST backend
- **Trạng thái:** Accepted
- **Bối cảnh:** Frontend cần giao tiếp với lớp nghiệp vụ và kiểm tra quyền tập trung.
- **Quyết định:** Dùng Node.js + Express 5, API trả JSON.
- **Hệ quả:** Middleware chịu trách nhiệm kiểm tra request, phiên, giới hạn tần suất và ánh xạ lỗi.

## ADR-003 – Hỗ trợ PGlite và PostgreSQL
- **Trạng thái:** Accepted
- **Bối cảnh:** Nhóm cần môi trường local dễ khởi chạy, đồng thời hỗ trợ database PostgreSQL khi triển khai.
- **Quyết định:** Adapter trong `server/db.js` chọn PGlite khi không có `DATABASE_URL`, hoặc PostgreSQL pool khi có cấu hình.
- **Hệ quả:** Cần kiểm tra tính tương thích SQL và hành vi transaction trên cả hai môi trường mục tiêu.

## ADR-004 – Lưu một số cấu trúc giao dịch dưới dạng JSONB
- **Trạng thái:** Accepted
- **Bối cảnh:** Dòng đơn hàng, phiếu kho, giỏ hàng và thuộc tính sách có cấu trúc linh hoạt.
- **Quyết định:** Dùng JSONB cho `lines`, `history`, `specs`, `attributes` và dữ liệu trước/sau audit.
- **Hệ quả:** Linh hoạt khi thay đổi cấu trúc, nhưng cần validate ở backend; truy vấn phân tích sâu và ràng buộc tham chiếu không mạnh như mô hình chuẩn hóa hoàn toàn.

## ADR-005 – Xác thực bằng cookie phiên HttpOnly
- **Trạng thái:** Accepted
- **Bối cảnh:** Trình duyệt cần duy trì phiên người dùng và giảm nguy cơ JavaScript đọc token.
- **Quyết định:** Sinh token ngẫu nhiên, lưu digest trong bảng `sessions`, gửi cookie HttpOnly, SameSite=Strict; Secure bật theo cấu hình môi trường.
- **Hệ quả:** Cần HTTPS và cấu hình COOKIE_SECURE phù hợp khi triển khai công khai; cần kiểm thử hết hạn và đăng xuất.

## ADR-006 – Phân quyền ở backend
- **Trạng thái:** Accepted
- **Bối cảnh:** Ẩn nút trên giao diện không đủ bảo vệ dữ liệu.
- **Quyết định:** Các lệnh nghiệp vụ gọi hàm kiểm tra vai trò/quyền trong service backend.
- **Hệ quả:** Cần ca kiểm thử âm để xác nhận nhân viên không thể gọi trực tiếp API vượt quyền.
