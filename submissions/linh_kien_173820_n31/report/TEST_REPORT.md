# TEST REPORT v1 — COMPONENT LAB (NHÓM 31)

**Kỳ nộp:** Tuần 12 — kiểm thử & tích hợp · **Ngày ghi nhận:** 30/11/2026  
**Sản phẩm:** Website tra cứu, mua bán và quản lý kho linh kiện điện tử  
**Nguồn mã kiểm thử:** `src/tests/business.test.js` (Node.js Test Runner).  
**Nguồn minh chứng mới:** ảnh chụp kết quả chạy lệnh `npm test` do thành viên nhóm cung cấp trong cuộc trò chuyện ngày 30/11/2026. **Ảnh gốc chưa được commit vào PR.**  
**Nguồn tham chiếu lịch sử:** `src/docs/TEST-RESULTS.md` (kiểm thử bản bàn giao 26–27/10/2026).

## 1. Mục tiêu và phạm vi

- Đối chiếu hành vi backend/API/cơ sở dữ liệu theo yêu cầu chức năng: xác thực và phân quyền, giỏ/BOM, đặt đơn COD, giữ hàng, phiếu kho, lịch sử, bảo mật, giao dịch và khôi phục dữ liệu.
- Kiểm tra hồi quy các ca tự động đã được hiện thực trong `src/tests/business.test.js`.
- Phân biệt kết quả **được quan sát trong lần chạy mới** và các thử nghiệm **chưa có bằng chứng trong lần chạy này**.

## 2. Môi trường và cách chạy

Lệnh được dùng: `npm test` tại thư mục mã nguồn. Mã nguồn định nghĩa script `test`: `node --test tests/*.test.js` trong `src/package.json`.

| Thuộc tính | Kết quả ghi nhận |
|---|---|
| Ngày | 30/11/2026 |
| Người chạy | Thành viên Nhóm 31 (cung cấp ảnh Terminal) |
| Nền tảng | Máy của thành viên; hệ điều hành và cấu hình cụ thể chưa được ghi nhận |
| Node.js/npm | Phiên bản trong lần chạy chưa được ghi nhận (dự án yêu cầu Node.js >= 24) |
| Bộ test | `src/tests/business.test.js` |
| Database kiểm thử | Bộ test sử dụng CSDL thử theo cấu hình mã nguồn; không lấy dữ liệu thật |
| CI GitHub | Không dùng kết quả `npm test` để suy ra CI nộp bài đã xanh |

## 3. Tổng hợp kết quả Test Report v1

| Chỉ tiêu | Kết quả |
|---|---|
| Ca kiểm thử có dấu đạt trong ảnh | **31** |
| Ca kiểm thử có dấu lỗi trong ảnh | **0** |
| Tỷ lệ đạt của **31 ca hiển thị** | **31/31 = 100%** |
| Phạm vi | Backend/API/DB và nghiệp vụ được kiểm bằng bộ Node.js Test Runner |
| Lỗi mới quan sát trên ảnh | Chưa thấy |
| Độ bao phủ dòng/nhánh hoặc ≥ 60% module | **Chưa đo**, không được suy ra từ 31/31 PASS |

### 3.1. Kết quả từng ca

Các tên trường hợp kiểm thử dưới đây được đối chiếu trực tiếp với `src/tests/business.test.js`; trạng thái PASS lấy từ dấu ✓ tương ứng trên ảnh kết quả mà nhóm gửi.

| Mã | Nhóm chức năng | Trường hợp kiểm thử | Kết quả |
|---|---|---|---|
| TC01 | Xác thực, phiên và phân quyền | Public registration cannot choose owner role | PASS |
| TC02 | Xác thực, phiên và phân quyền | Login and authenticated session | PASS |
| TC03 | Xác thực, phiên và phân quyền | Unauthenticated / customer / employee admin calls rejected | PASS |
| TC04 | Giỏ/BOM, đặt hàng và trạng thái | Cart and BOM do not reserve stock | PASS |
| TC05 | Giỏ/BOM, đặt hàng và trạng thái | Checkout atomically reserves but does not reduce physical stock | PASS |
| TC06 | Giỏ/BOM, đặt hàng và trạng thái | Retry same checkout three times returns same order | PASS |
| TC07 | Giỏ/BOM, đặt hàng và trạng thái | Price snapshot is immutable and checkout detects changed price | PASS |
| TC08 | Giỏ/BOM, đặt hàng và trạng thái | Own data enforcement for orders and BOM | PASS |
| TC09 | Giỏ/BOM, đặt hàng và trạng thái | Invalid transitions rejected | PASS |
| TC10 | Giỏ/BOM, đặt hàng và trạng thái | Confirmed order cannot be cancelled | PASS |
| TC11 | Nhập xuất, kho, doanh thu | Draft voucher has no stock effect | PASS |
| TC12 | Nhập xuất, kho, doanh thu | Sale confirmation decreases physical and releases reservation exactly once | PASS |
| TC13 | Nhập xuất, kho, doanh thu | Confirmed vouchers cannot be changed; duplicate sale forbidden | PASS |
| TC14 | Nhập xuất, kho, doanh thu | Revenue only recognizes completed COD orders | PASS |
| TC15 | Nhập xuất, kho, doanh thu | Cancellation releases once, preserves history | PASS |
| TC16 | Nhập xuất, kho, doanh thu | Receiving stock only on confirmation and idempotent | PASS |
| TC17 | Nhập xuất, kho, doanh thu | Transfer conserves total and records both locations | PASS |
| TC18 | Nhập xuất, kho, doanh thu | Failed multi-line voucher leaves all stock unchanged | PASS |
| TC19 | Nhập xuất, kho, doanh thu | Adjustment detects stale stock and cannot go below reservation | PASS |
| TC20 | Tranh chấp tồn kho | Race for last unit: only one of 20 checkouts succeeds | PASS |
| TC21 | Bảo mật & quyền truy cập | Employee price injection blocked even with product permission | PASS |
| TC22 | Bảo mật & quyền truy cập | Permission revocation effective in existing session | PASS |
| TC23 | Bảo mật & quyền truy cập | Locked customer loses session but existing orders stay | PASS |
| TC24 | Bảo mật & quyền truy cập | Owner account protected and audit excludes password | PASS |
| TC25 | Bảo mật & quyền truy cập | Negative quantities / invalid date ranges rejected | PASS |
| TC26 | Bảo mật & quyền truy cập | CSRF missing header and foreign origin rejected | PASS |
| TC27 | Transaction, sao lưu và đồng thời | Database transaction rollback after actual write | PASS |
| TC28 | Transaction, sao lưu và đồng thời | Backup restore into clean database preserves orders and stock | PASS |
| TC29 | Transaction, sao lưu và đồng thời | Sale works when available is zero because the stock belongs to that reservation | PASS |
| TC30 | Transaction, sao lưu và đồng thời | Concurrent add-to-cart increments instead of losing updates | PASS |
| TC31 | Transaction, sao lưu và đồng thời | File database survives close and reopen; exclusive data lock works | PASS |

### 3.2. Ý nghĩa nghiệp vụ của kết quả

- **Tài khoản và bảo mật:** Chặn đăng ký vai trò chủ, truy cập sai quyền và truy cập dữ liệu đơn/BOM của người khác; kiểm tra khóa tài khoản, thu hồi quyền, CSRF và origin.
- **Mua hàng:** Kiểm tra giữ hàng khi đặt, không trừ tồn vật lý trước xuất kho, chống tạo đơn trùng, giá đơn bất biến, không hủy đơn đã xác nhận.
- **Kho:** Phiếu nháp không làm đổi tồn; xác nhận nhập/xuất tác động số dư đúng một lần; chuyển vị trí bảo toàn tổng tồn; kiểm kê không làm tồn thấp hơn lượng giữ.
- **Tính nhất quán và khôi phục:** Ca tranh chấp đơn vị hàng cuối, rollback khi lỗi ghi, đồng thời thêm giỏ, sao lưu/khôi phục và khóa tiến trình đều được hiển thị PASS.

## 4. Kiểm thử tích hợp, E2E và việc còn thiếu

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Backend/API và nghiệp vụ DB | **PASS trong 31 ca mới** | Ảnh log ngày 30/11 |
| Giao diện End-to-End trên trình duyệt | **Chưa chạy lại theo bằng chứng mới** | Tài liệu tháng 10 có ghi nhận Chromium headless, không coi là kết quả của lần chạy 30/11 |
| Cài đặt theo README trên máy sạch | **Chưa có bằng chứng** | Cần thử `npm ci`, khởi chạy `npm run dev` |
| Build frontend | **Chưa có bằng chứng mới** | Chạy `npm run build`; lưu log |
| Rà soát Audit Trail / logging | **Có ca liên quan PASS**, chưa nghiệm thu thủ công | TC24; kiểm chứng nhật ký thay đổi giá, quyền và đơn |
| Test độ bao phủ ≥60% module cốt lõi | **Chưa đo** | Cần công bố danh sách module cốt lõi và phương pháp đo |
| Kiểm thử nhiều trình duyệt / kích cỡ | **Chưa có bằng chứng mới** | Chrome, Edge, Firefox; desktop và mobile |
| Thử tải lớn và RPO/RTO | **Chưa kiểm chứng** | Thực hiện và lập báo cáo riêng nếu cần |

## 5. Lỗi, rủi ro và giới hạn

1. Không quan sát thấy dòng báo FAIL trong 31 test đã chụp; điều này **không có nghĩa toàn bộ phần mềm không còn lỗi**.
2. Kết quả kiểm thử này không xác nhận tốc độ thực tế, tính dễ sử dụng, triển khai Render, tích hợp PostgreSQL server độc lập hay độ bao phủ 60% module.
3. Mục `case_study_slug = linh_kien` của `submission.json` vẫn chưa được hệ thống CI môn học chấp nhận. **Lỗi CI nộp bài độc lập với việc 31 test nghiệp vụ PASS.**
4. Ảnh minh chứng của ngày 30/11 được gửi qua chat, chưa có đường dẫn file ảnh trong PR. Khi cần nghiệm thu bằng chứng lưu trên GitHub, thêm vào `report/evidence/test-2026-11-30.png` mà không chứa thông tin cá nhân.

## 6. Kết luận và bước tiếp theo

Với bằng chứng nhóm cung cấp ngày **30/11/2026**, **31/31 ca kiểm thử nghiệp vụ/backend được hiển thị đạt**, đủ để ghi nhận một kết quả hồi quy tích cực cho **Test Report v1**. Kết luận chỉ áp dụng cho các ca được chạy và nhìn thấy trong ảnh, không thay cho đo coverage hay nghiệm thu E2E/CI.

Nhóm cần bổ sung log `npm run build`, thử chạy README trên môi trường sạch, kiểm tra một hành trình giao diện end-to-end, ghi phiên bản Node/npm và bổ sung ảnh/log nếu được yêu cầu. README của nhóm được cập nhật tham chiếu đến báo cáo này.
