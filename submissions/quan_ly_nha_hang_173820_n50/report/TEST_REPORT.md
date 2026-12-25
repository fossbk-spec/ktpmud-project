# Báo cáo Kiểm thử — Hệ thống Quản lý Chuỗi Nhà hàng Lamsu (`CS-25`)

- **Nhóm:** `173820_n50` (`quan_ly_nha_hang_173820_n50`)
- **Phạm vi kiểm thử:** Backend RESTful API (`src/lamsu-server`) và kịch bản tích hợp End-to-End (E2E) trên bản triển khai thực tế (`https://lamsu-app.vercel.app/`).
- **Môi trường chạy kiểm thử tự động:** Node.js `v24.19.0` (`node:test` + `node:assert/strict` + V8 coverage tích hợp, không phụ thuộc mạng hay MongoDB ngoài).

---

## 1. Lệnh tái lập kiểm thử tự động (Reproducible Test Command)

Người chấm hoặc thành viên khác có thể chạy lại toàn bộ 16 ca kiểm thử tự động ngay sau khi clone PR (không cần cài đặt thêm gói ngoài hay thiết lập `.env`):

```bash
cd submissions/quan_ly_nha_hang_173820_n50/src/lamsu-server
node --test --experimental-test-coverage tests/business_logic.test.js
```

Hoặc sau khi chạy `npm install`:

```bash
npm test
```

---

## 2. Kết quả chạy kiểm thử tự động (Live Execution Log)

Chạy ngày `2026-12-25` trên bộ mã nguồn thực tế trong `src/lamsu-server/src/`:

```text
[BENCHMARK] 200 full order+pay lifecycles: P50=0.049ms | P95=0.187ms | P99=0.927ms
✔ TC-01: Core constants & response envelopes return standardized HTTP/App codes (2.1537ms)
✔ TC-02: verifyToken rejects requests missing Authorization header (401) (0.2498ms)
✔ TC-03: verifyToken rejects tampered or expired JWT (401) (1.0287ms)
✔ TC-04: verifyToken decodes valid Bearer JWT and attaches req.user (0.2105ms)
✔ TC-05: Manager getTables is strictly scoped to own branchId (cross-branch isolation) (1.0132ms)
✔ TC-06: IDOR protection — Manager CN01 cannot check-in table belonging to CN02 (0.7959ms)
✔ TC-07: checkInTable transitions available -> occupied, stores customer & opens TableHistory (0.4807ms)
✔ TC-08: reserveTable rejects occupied table with 409 ConflictError (0.6165ms)
✔ TC-09: IDOR protection — Guest tablet01 can read own table01 but is denied table02 (0.5463ms)
✔ TC-10: createOrAppendOrder enforces server-side pricing (discountPrice > 0) and ignores guest spoofed tableId (2.9997ms)
✔ TC-11: createOrAppendOrder rejects sold-out menu item (isAvailable = false) (0.3381ms)
✔ TC-12: Calling createOrAppendOrder on serving table appends items & recalculates totals (0.5547ms)
✔ TC-13: KDS updateOrderItemStatus to cancelled recalculates order totalAmount accurately (0.5697ms)
✔ TC-14: IDOR protection — Guest tablet02 cannot pay order belonging to tablet01 (0.479ms)
✔ TC-15: payOrder settles bill, closes TableHistory, releases table to available, and cancelOrder blocks staff (1.306ms)
✔ TC-16: Micro-benchmark (200 iterations of createOrAppendOrder + payOrder lifecycle) (19.3395ms)
ℹ tests 16 | pass 16 | fail 0 | duration_ms 181.5109
```

---

## 3. Độ phủ mã nguồn (V8 Code Coverage)

| Mô-đun thực thi (`src/lamsu-server/src/...`) | Line % | Branch % | Funcs % | Ghi chú |
|---|---:|---:|---:|---|
| `common/k.js` | **100.00%** | **100.00%** | **100.00%** | Toàn bộ mã HTTP/App & danh sách vai trò |
| `core/error.response.js` | **100.00%** | **100.00%** | **100.00%** | `ErrorResponse`, `BadRequest`, `Conflict`, `NotFound` |
| `core/success.response.js` | **100.00%** | **100.00%** | **100.00%** | Chuẩn hóa envelope phản hồi 200 |
| `middleware/auth.middleware.js` | **100.00%** | **100.00%** | **100.00%** | Xác thực Bearer JWT, chặn thiếu/hết hạn/sai chữ ký |
| `feature/order/order.service.js` | **58.29%** | **59.15%** | **68.75%** | Phủ luồng lõi: gọi/cộng dồn món, giá server, KDS hủy món, thanh toán, chặn IDOR |
| `feature/table/table.service.js` | **37.82%** | **43.10%** | **44.44%** | Phủ luồng lõi: cô lập chi nhánh, check-in, đặt trước xung đột 409, chặn IDOR bàn |
| **Tổng hợp các tệp được nạp** | **51.01%** | **56.94%** | **63.41%** | Chưa bao gồm `branch`, `staff`, `menu`, `dashboard`, `upload` |

---

## 4. Ma trận ca kiểm thử tự động & E2E

### 4.1. Kiểm thử tự động nghiệp vụ & bảo mật (16/16 PASS)

| Mã TC | Nhóm kiểm thử | Đầu vào / Kịch bản | Kết quả kỳ vọng | Trạng thái |
|---|---|---|---|:---:|
| TC-01 | Core/Response | Khởi tạo `ConflictError`, `NotFoundError`, `SuccessResponse` | Đúng HTTP code `409/404/200` và payload chuẩn | ✅ PASS |
| TC-02 | Auth Middleware | Request thiếu header `Authorization` | Trả `401` (`CODE_TOKEN_INVALID`) | ✅ PASS |
| TC-03 | Auth Middleware | JWT sai chữ ký hoặc hết hạn (`exp` quá khứ) | Trả `401` (`CODE_TOKEN_INVALID`) | ✅ PASS |
| TC-04 | Auth Middleware | Bearer JWT hợp lệ | Gán `req.user = { idUser, role }`, gọi `next()` | ✅ PASS |
| TC-05 | RBAC Isolation | `manager1` gọi `getTables` kèm `branchId = CN02` | Bỏ qua `branchId` giả mạo, chỉ trả bàn `CN01` | ✅ PASS |
| TC-06 | IDOR Protection | `manager1` (CN01) gọi `checkInTable` cho bàn `CN02` | Chặn với `BadRequestError` (`CODE_UNAUTHORIZED_ACTION`) | ✅ PASS |
| TC-07 | Table Lifecycle | `manager1` check-in khách vào `table1` đang `available` | Bàn chuyển `occupied`, lưu `currentCustomer`, mở `TableHistory` | ✅ PASS |
| TC-08 | Concurrency/State | `reserveTable` trên bàn đang `occupied` | Từ chối với `409 ConflictError` | ✅ PASS |
| TC-09 | IDOR Protection | `guest1` (`table01`) đọc bàn `table01` vs bàn `table02` | Đọc `table01` thành công; chặn đọc `table02` | ✅ PASS |
| TC-10 | Anti-Tampering | `guest1` gửi `tableId = table2` và giả mạo `price = 1` | Server ghi đè `tableId = table1`, tính `2*199.000 + 45.000 = 443.000đ` | ✅ PASS |
| TC-11 | Menu Guard | Gọi món có `isAvailable = false` | Từ chối với `BadRequestError` (`CODE_INVALID_FORMAT`) | ✅ PASS |
| TC-12 | Order Append | Gọi thêm món khi bàn đã có đơn `serving` | Cộng dồn vào cùng Order ID, tính lại `totalAmount = 289.000đ` | ✅ PASS |
| TC-13 | KDS Recalculation | Cập nhật 1 món sang `cancelled` | Tự động trừ giá món bị hủy (`totalAmount = 90.000đ`) | ✅ PASS |
| TC-14 | IDOR Protection | `guest2` (`table02`) gọi `payOrder` cho đơn của `table01` | Chặn với `BadRequestError` (`CODE_UNAUTHORIZED_ACTION`) | ✅ PASS |
| TC-15 | Settlement & RBAC | `staff` thử `cancelOrder`; `guest1` thanh toán `banking` giảm 18k | Chặn `staff`; đơn `paid`, `finalAmount = 380.000đ`, đóng `TableHistory`, bàn về `available` | ✅ PASS |
| TC-16 | Micro-benchmark | 200 vòng đời `createOrAppendOrder` + `payOrder` | `P50 = 0.049ms`, `P95 = 0.187ms`, `P99 = 0.927ms` (`< 50ms`) | ✅ PASS |

### 4.2. Kiểm thử thủ công E2E trên bản triển khai thực tế (`https://lamsu-app.vercel.app/`)

| Kịch bản E2E | Tài khoản kiểm thử | Luồng kiểm chứng | Kết quả |
|---|---|---|:---:|
| E2E-01: Quản trị chuỗi & Dashboard | `admin@gmail.com` / `123456` | Đăng nhập → Xem KPI tổng chuỗi, so sánh chi nhánh `CN01`/`CN02`, duyệt thực đơn & nhân sự | ✅ Đạt |
| E2E-02: Quản lý chi nhánh Check-in bàn | `manager1@gmail.com` / `123456` | Đăng nhập → Sơ đồ bàn `CN01` → Check-in khách vào Bàn 01 → Kiểm tra bàn chuyển `occupied` | ✅ Đạt |
| E2E-03: Guest Tablet đồng bộ 4s, gọi món & VietQR | `table01` / `123456` | Đăng nhập Tablet Bàn 01 → Nhận lời chào trong `<= 4s` → Gọi món → Mở VietQR → Thanh toán → Bàn tự về `available` | ✅ Đạt |

---

## 5. Giới hạn kiểm thử hiện tại (Công khai minh bạch)

1. **Chưa có kiểm thử tích hợp trên MongoDB Atlas thực tế / Replica Set Transaction:** Bộ test tự động sử dụng mô phỏng in-memory cho Mongoose model để chạy nhanh và độc lập offline; do đó chưa đo được độ trễ truy vấn mạng tới MongoDB Atlas và chưa kiểm thử race condition ở mức cơ sở dữ liệu khi hai yêu cầu ghi đồng thời.
2. **Chưa có Flutter Widget Test & Integration Test cho UI:** Toàn bộ giao diện `src/lamsu-app` hiện mới được kiểm thử thủ công theo 3 kịch bản E2E trên trình duyệt Web (Vercel) và thiết bị giả lập, chưa có bộ `flutter test` tự động cho từng BLoC/Widget.
3. **Độ phủ chưa bao trùm toàn bộ 8 phân hệ Backend:** Hiện tập trung vào các phân hệ rủi ro cao nhất (`auth.middleware`, `table.service`, `order.service`); các dịch vụ `branch`, `staff`, `menu`, `dashboard` và `upload` cần được mở rộng unit test ở giai đoạn tiếp theo.
4. **Chưa thực hiện kiểm thử chịu tải (Load Testing):** Số liệu `P50/P95/P99` ở TC-16 phản ánh hiệu năng xử lý logic tầng service trong bộ nhớ, không đại diện cho thông lượng HTTP thực tế trên gói miễn phí Render Free Tier (có hiện tượng cold-start ~20–40 giây khi không có truy cập).
