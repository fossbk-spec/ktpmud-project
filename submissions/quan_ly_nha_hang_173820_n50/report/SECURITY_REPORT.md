# Báo cáo Bảo mật & An toàn Dữ liệu — Hệ thống Lamsu (`CS-25`)

- **Nhóm:** `173820_n50` (`quan_ly_nha_hang_173820_n50`)
- **Phạm vi rà soát:** Mã nguồn Backend (`src/lamsu-server`), ứng dụng Client (`src/lamsu-app`), cấu hình triển khai (Render/Vercel) và dữ liệu công khai trên Pull Request #111.

---

## 1. Tổng quan cơ chế bảo mật đã triển khai (kèm minh chứng mã nguồn)

| Hạng mục (OWASP API Top 10 / Bảo mật ứng dụng) | Cơ chế đã triển khai trong mã nguồn | Minh chứng file / kiểm thử |
|---|---|---|
| **API1: Broken Object Level Authorization (BOLA / IDOR)** | Khóa phạm vi truy cập theo `branchId` (với `manager`/`staff`) và theo `tableId` (với `guest`). Mọi `tableId`/`branchId` gửi từ client khi `guest` gọi món hoặc `manager` truy vấn đều bị ghi đè/đối chiếu bằng dữ liệu thật của tài khoản trong DB. | `src/lamsu-server/src/feature/table/table.service.js` (`_verifyTablePermission`, `getTableById`), `order.service.js` (`createOrAppendOrder`, `payOrder`), đã kiểm chứng tự động tại `TC-05, TC-06, TC-09, TC-14` (`report/TEST_REPORT.md`). |
| **API2: Broken Authentication** | Mật khẩu băm bằng `bcrypt` (10 rounds salt); xác thực bằng cặp JWT (`Access Token` hết hạn `1h`, `Refresh Token` hết hạn `7d`); middleware `verifyToken` chặn mọi request thiếu/sai/hết hạn token với HTTP `401`. | `src/lamsu-server/src/middleware/auth.middleware.js` (100% coverage tại `TC-02, TC-03, TC-04`), `src/lamsu-server/src/feature/auth/auth.service.js`. |
| **API3: Broken Object Property Level Authorization / Chống sửa giá** | Khi tạo hoặc cộng dồn đơn hàng, máy chủ **không tin tưởng giá gửi từ client** mà luôn tra cứu lại giá niêm yết (`price` / `discountPrice > 0`) và trạng thái còn món (`isAvailable`, `isDeleted: false`) trực tiếp từ collection `Menu`. | `src/lamsu-server/src/feature/order/order.service.js` (`createOrAppendOrder`), đã kiểm chứng tự động tại `TC-10, TC-11`. |
| **API5: Broken Function Level Authorization (RBAC)** | Phân quyền 4 vai trò cố định (`admin`, `manager`, `staff`, `guest`) tại `src/common/k.js` ở cả Backend lẫn ẩn/hiện giao diện Client (`RoleManager` trong `lamsu-app`). Các thao tác nhạy cảm như hủy toàn bộ đơn (`cancelOrder`), xóa bàn (`deleteTable`), sửa cấu trúc bàn chỉ cho phép `admin`/`manager`. | `src/lamsu-server/src/common/k.js`, `order.service.js` (`cancelOrder`), `table.service.js` (`updateTable`, `deleteTable`), kiểm chứng tại `TC-15`. |
| **Bảo vệ dữ liệu đầu ra (Output Sanitization)** | Schema `Auth` loại bỏ các trường nhạy cảm (`password`, `refreshToken`, `__v`) trong transform `toJSON` để không vô tình trả về trong response API. | `src/lamsu-server/src/models/auth.model.js`. |
| **Quản lý bí mật & Zero PII trên repo công khai** | Sử dụng `.env.example` (chỉ chứa biến mẫu), loại trừ `.env` trong `.gitignore`; `submission.json` và toàn bộ tài liệu Markdown chỉ dùng mã thành viên ẩn danh (`173820_n50_tv1`, `173820_n50_tv2`), không đưa MSSV thật, email cá nhân, mật khẩu thật hay API key lên PR công khai. | `src/lamsu-server/.env.example`, `src/lamsu-server/.gitignore`, `submission.json`, kết quả chạy `scripts/validate_submission.py`. |

---

## 2. Các lỗ hổng, rủi ro tồn đọng & kế hoạch khắc phục (Công khai minh bạch)

Nhóm đánh giá trung thực các điểm yếu bảo mật còn tồn tại trong phiên bản MVP hiện tại (chưa đạt chuẩn production doanh nghiệp) và xếp thứ tự ưu tiên xử lý:

| Mức độ | Rủi ro / Điểm yếu đã phát hiện | Vị trí trong mã nguồn | Biện pháp khắc phục đề xuất |
|:---:|---|---|---|
| **Cao** | **Endpoint `POST /api/auth/register` mở công khai tạo tài khoản `admin`:** Phục vụ thuận tiện khi khởi tạo lần đầu/demo trên môi trường trống, nhưng nếu triển khai thực tế sẽ cho phép người lạ tự tạo tài khoản quản trị viên. | `src/lamsu-server/src/feature/auth/auth.route.js` & `auth.service.js` | Khóa endpoint tự đăng ký `admin` sau khi hệ thống đã có tài khoản root đầu tiên, hoặc yêu cầu mã mời (`INVITE_SECRET`) / tạo qua CLI seed nội bộ. |
| **Cao** | **Mật khẩu fallback của `JWT_SECRET` trong mã nguồn (`process.env.JWT_SECRET \|\| 'lamsu_secret'`):** Nếu quên cấu hình biến môi trường khi deploy, hệ thống tự rơi về chuỗi mặc định dễ đoán. | `src/lamsu-server/src/middleware/auth.middleware.js` (dòng 18) & `auth.service.js` | Bắt buộc fail-fast khi khởi động server (`if (!process.env.JWT_SECRET) process.exit(1)`). |
| **Trung bình** | **Lưu `tabletPassword` dạng văn bản thô để quản lý xem lại mã bàn:** Thuận tiện cho quản lý cấp lại đăng nhập máy tính bảng tại bàn, nhưng giảm mức an toàn nếu lộ dữ liệu collection `auth`. | `src/lamsu-server/src/feature/table/table.service.js` (`updateTableGuestAccount`) | Bỏ lưu mật khẩu dạng rõ; thay bằng cơ chế cấp lại mật khẩu 1 lần (one-time reset) hoặc QR pairing token ngắn hạn cho Tablet. |
| **Trung bình** | **Thanh toán VietQR chưa có xác thực Webhook từ ngân hàng:** Hệ thống sinh mã QR động (`img.vietqr.io`) đúng số tiền nhưng trạng thái `paid` dựa trên thao tác xác nhận trên ứng dụng (`payOrder`). | `src/lamsu-server/src/feature/order/order.service.js` (`payOrder`) & `lamsu-app` (`guest_tablet`) | Tích hợp Webhook đối soát giao dịch ngân hàng (Casso / SePay / PayOS) có chữ ký HMAC trước khi tự động chuyển đơn sang `paid`; giới hạn quyền xác nhận `paid` chỉ cho Thu ngân/Hệ thống Webhook. |
| **Trung bình** | **Thiếu Rate Limiting, Helmet & kiểm soát Multi-tenant (`ownerId`):** Chưa có `express-rate-limit` chống brute-force `/api/auth/login`; kiến trúc hiện tại là Single-tenant (1 chuỗi nhà hàng / 1 DB), các tài khoản `admin` khác nhau cùng nhìn thấy chung dữ liệu chi nhánh. | `src/lamsu-server/server.js` | Bổ sung `helmet`, `express-rate-limit` cho tuyến `/api/auth/*`, cấu hình CORS whitelist theo domain Vercel cố định và thêm `tenantId`/`ownerId` nếu mở rộng sang mô hình SaaS đa chuỗi. |
| **Thấp** | **Chưa dùng MongoDB Multi-document Transaction cho `payOrder`:** Việc cập nhật `Order`, đóng `TableHistory` và giải phóng `Table` thực hiện tuần tự 3 lệnh ghi độc lập. | `src/lamsu-server/src/feature/order/order.service.js` (dòng 404–413) | Chuyển sang `mongoose.startSession()` + `withTransaction()` trên MongoDB Replica Set để bảo đảm tính nguyên tử (ACID). |

---

## 3. An toàn & Minh bạch khi sử dụng AI (AI Security & Compliance)

- **Chống rò rỉ dữ liệu vào công cụ AI:** Toàn bộ prompt trao đổi với công cụ AI chỉ chứa cấu trúc mã nguồn, yêu cầu nghiệp vụ và dữ liệu giả lập (synthetic); không gửi chuỗi kết nối MongoDB Atlas thật, khóa JWT production, mật khẩu cá nhân hay danh sách MSSV lên kho công khai.
- **Kiểm chứng đầu ra AI trước khi đưa vào PR:** Mọi mã nguồn kiểm thử và tài liệu do AI hỗ trợ soạn thảo đều được chạy kiểm chứng trực tiếp bằng `node --test`, đối chiếu từng dòng với mã nguồn thật trong `src/lamsu-server` và `src/lamsu-app`, đồng thời chạy `scripts/validate_submission.py` để rà soát tự động khóa bí mật, giới hạn dung lượng tệp (`< 10 MB`) và định dạng nộp bài.
- Chi tiết khai báo đầy đủ 8 mục theo quy định được lưu tại [`AI_USAGE.md`](../AI_USAGE.md).
