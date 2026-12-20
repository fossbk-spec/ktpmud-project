# TEST REPORT v1 — COMPONENT LAB (NHÓM 31)

**Kỳ nộp:** Tuần 12 — kiểm thử & tích hợp · **Ngày ghi nhận:** 30/11/2026  
**Sản phẩm:** Website tra cứu, mua bán và quản lý kho linh kiện điện tử  
**Nguồn mã kiểm thử:** `src/tests/business.test.js` (Node.js Test Runner).  
**Nguồn minh chứng mới:** ảnh chụp kết quả `npm test`, `npm run build` và 3 ảnh giao diện E2E-01 do thành viên nhóm cung cấp ngày 30/11/2026. Các ảnh gốc chứa thông tin người nhận ở giao diện khách hàng; **bản đã ẩn thông tin được chuẩn bị riêng, chưa commit vào PR**.  
**Nguồn tham chiếu lịch sử:** `src/docs/TEST-RESULTS.md` (kiểm thử bản bàn giao 26–27/10/2026).  
**E2E thủ công (30/11/2026):** Thành viên nhóm xác nhận đã thực hiện đủ sáu bước E2E-01 trên website với dữ liệu thử nghiệm. **Chưa có ảnh, mã đơn thử, số lượng tồn trước/sau hoặc log trình duyệt để đối chiếu độc lập.**

## 1. Mục tiêu và phạm vi

- Đối chiếu hành vi backend/API/cơ sở dữ liệu theo yêu cầu chức năng: xác thực và phân quyền, giỏ/BOM, đặt đơn COD, giữ hàng, phiếu kho, lịch sử, bảo mật, giao dịch và khôi phục dữ liệu.
- Kiểm tra hồi quy các ca tự động đã được hiện thực trong `src/tests/business.test.js`.
- Phân biệt kết quả **được quan sát trong lần chạy mới** và các thử nghiệm **chưa có bằng chứng trong lần chạy này**.

## 2. Môi trường và cách chạy

Lệnh đã được nhóm chạy tại thư mục mã nguồn: `npm test` và `npm run build`. Mã nguồn định nghĩa script `test`: `node --test tests/*.test.js` và script `build`: `vite build --config frontend/vite.config.js` trong `src/package.json`.

| Thuộc tính | Kết quả ghi nhận |
|---|---|
| Ngày | 30/11/2026 |
| Người chạy | Thành viên Nhóm 31 (cung cấp ảnh Terminal) |
| Nền tảng | Windows PowerShell (thấy trong ảnh build), cấu hình phần cứng chưa ghi nhận; ảnh `npm test` chưa ghi rõ hệ điều hành |
| Node.js/npm | Phiên bản trong lần chạy chưa được ghi nhận (dự án yêu cầu Node.js >= 24) |
| Bộ test | `src/tests/business.test.js` |
| Database kiểm thử | Bộ test sử dụng CSDL thử theo cấu hình mã nguồn; không lấy dữ liệu thật |
| Build production | **PASS (ảnh ngày 30/11)** — Vite v8.3.5, 1.570 modules transformed, `✓ built in 330ms`, tạo `frontend/dist/index.html`, CSS và JS |
| CI GitHub | Không dùng kết quả `npm test`/`npm run build` cục bộ để suy ra CI nộp bài đã xanh |

## 3. Tổng hợp kết quả Test Report v1

| Chỉ tiêu | Kết quả |
|---|---|
| Ca kiểm thử có dấu đạt trong ảnh | **31** |
| Ca kiểm thử có dấu lỗi trong ảnh | **0** |
| Tỷ lệ đạt của **31 ca hiển thị** | **31/31 = 100%** |
| Phạm vi | Backend/API/DB và nghiệp vụ được kiểm bằng bộ Node.js Test Runner |
| Lỗi mới quan sát trên ảnh | Chưa thấy |
| Build production (`npm run build`) | **PASS** — Vite 8.3.5; 1.570 module; hoàn thành trong 330 ms theo ảnh Terminal |
| Độ bao phủ dòng/nhánh hoặc ≥ 60% module | **Chưa đo**, không được suy ra từ 31/31 PASS |

### 3.1. Kiểm tra build frontend production

Ảnh Terminal ngày 30/11/2026 cho thấy lệnh `npm run build` trả về `✓ built in 330ms` và quay lại dấu nhắc PowerShell, không có lỗi. Đầu ra được hiển thị:

| Đầu ra | Kích thước | Gzip theo Vite |
|---|---:|---:|
| `frontend/dist/index.html` | 0,41 kB | 0,30 kB |
| `frontend/dist/assets/index-*.css` | 14,11 kB | 3,99 kB |
| `frontend/dist/assets/index-*.js` | 279,40 kB | 85,14 kB |

**Diễn giải:** Build thành công xác nhận frontend biên dịch được ở cấu hình hiện tại, nhưng **chưa chứng minh giao diện hoạt động đúng trong trình duyệt hay deployment Render ổn định**. Các thông số này chỉ là kết quả một lần build cục bộ, không phải benchmark hiệu năng hệ thống.

### 3.2. Kết quả từng ca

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

### 3.3. Ý nghĩa nghiệp vụ của kết quả

- **Tài khoản và bảo mật:** Chặn đăng ký vai trò chủ, truy cập sai quyền và truy cập dữ liệu đơn/BOM của người khác; kiểm tra khóa tài khoản, thu hồi quyền, CSRF và origin.
- **Mua hàng:** Kiểm tra giữ hàng khi đặt, không trừ tồn vật lý trước xuất kho, chống tạo đơn trùng, giá đơn bất biến, không hủy đơn đã xác nhận.
- **Kho:** Phiếu nháp không làm đổi tồn; xác nhận nhập/xuất tác động số dư đúng một lần; chuyển vị trí bảo toàn tổng tồn; kiểm kê không làm tồn thấp hơn lượng giữ.
- **Tính nhất quán và khôi phục:** Ca tranh chấp đơn vị hàng cuối, rollback khi lỗi ghi, đồng thời thêm giỏ, sao lưu/khôi phục và khóa tiến trình đều được hiển thị PASS.

## 4. Kiểm thử tích hợp, E2E và việc còn thiếu

### 4.1. Kịch bản E2E-01 — Mua linh kiện và xử lý đơn hàng (thủ công)

- **Ngày nhóm báo cáo:** 30/11/2026.
- **Môi trường:** Website linh kiện điện tử; nhóm cho biết đã thao tác trên giao diện thực tế bằng dữ liệu thử nghiệm. Trình duyệt, phiên bản và URL dùng trong từng bước chưa được ghi lại.
- **Trạng thái:** **6/6 bước đã thực hiện theo xác nhận của thành viên**; chưa được người kiểm tra độc lập xác nhận và **chưa có ảnh minh chứng được commit**. Không tự động coi là bằng chứng E2E có thể tái lập.
- **Dữ liệu kiểm thử:** Chỉ dùng tài khoản, sản phẩm, địa chỉ, số điện thoại giả lập. Không công khai mật khẩu hoặc dữ liệu người dùng thật.

| Bước | Thao tác kiểm thử do nhóm xác nhận đã thực hiện | Kết quả cần đối chiếu bằng minh chứng | Ghi nhận |
|---|---|---|---|
| 1 | Đăng nhập tài khoản khách hàng thử nghiệm | Đăng nhập thành công và hiển thị chức năng khách | Đã thực hiện (nhóm xác nhận) |
| 2 | Tìm linh kiện còn hàng; thêm vào giỏ | Giỏ có sản phẩm đã chọn và số lượng chính xác | Có ảnh giỏ hàng Arduino Nano ×1 và tụ 100 nF ×3, tổng 99.500đ |
| 3 | Đặt hàng COD bằng thông tin giả lập | Có mã đơn, đơn ban đầu ở trạng thái Chờ xác nhận | Nhóm xác nhận; có ảnh đơn Chờ xác nhận `ĐH-00006` |
| 4 | Đăng nhập nhân viên/chủ; xác nhận đơn | Đơn chuyển Đã xác nhận, quyền thao tác hợp lệ | Đã thực hiện (nhóm xác nhận) |
| 5 | Xác nhận xuất kho; cập nhật trạng thái | Có phiếu xuất; đơn chuyển theo trạng thái hợp lệ | Đã thực hiện (nhóm xác nhận) |
| 6 | Kiểm tra đơn Hoàn thành và tồn kho | Có trạng thái Hoàn thành; tồn thực tế giảm đúng số lượng xuất | Đã thực hiện (nhóm xác nhận) |

#### 4.1.1. Đối chiếu ba ảnh minh chứng nhận ngày 30/11/2026

| Minh chứng | Quan sát trực tiếp | Phạm vi xác minh |
|---|---|---|
| E2E-01-IMG01 — giỏ hàng | Arduino Nano (`ARD-NANO`) ×1, thành tiền 95.000đ; tụ gốm 100 nF (`CAP-100N`) ×3, thành tiền 4.500đ; tổng **99.500đ**; có biểu mẫu đặt COD | Xác minh giao diện giỏ và thông tin giao dịch dự kiến, chưa chứng minh nút đặt hàng đã tạo đơn |
| E2E-01-IMG02 — danh sách đơn | Đơn `ĐH-00006`, lúc **23:48:12 ngày 30/11/2026**, tiền hàng **99.500đ**, trạng thái **Chờ xác nhận** | Phù hợp với tổng tiền ở ảnh giỏ; xác minh đơn đã tồn tại và trạng thái ban đầu |
| E2E-01-IMG03 — tồn kho | Tổng tồn thực tế **322**, đang giữ **47**; `ARD-NANO`: 48 thực tế / 2 đang giữ / 46 khả dụng; `CAP-100N`: 47 thực tế / 20 đang giữ / 27 khả dụng | Xác minh giao diện báo cáo tồn ở một thời điểm; chưa chứng minh số đang giữ của riêng `ĐH-00006`, hoặc mức tồn giảm sau khi xuất đơn đó |

**Đánh giá:** Ảnh `ĐH-00001` trong danh sách có trạng thái *Hoàn thành* là **đơn khác**; không sử dụng nó làm minh chứng `ĐH-00006` đã hoàn thành. Tại thời điểm chụp, `ĐH-00006` vẫn *Chờ xác nhận*. Do đó ảnh nhận được hiện **chưa chứng minh trực tiếp bước 4, 5, 6 của chính đơn kiểm thử** mặc dù thành viên nhóm đã báo cáo thực hiện đủ sáu bước.

**Trạng thái lưu file:** Ba ảnh đã được ẩn tên, số điện thoại và địa chỉ trong bản sao chuẩn bị cho việc nộp; hiện **chưa được đưa lên GitHub**. Khi tải lên, đặt:
- `report/evidence/e2e-01-cart-redacted.png`
- `report/evidence/e2e-01-order-pending-redacted.png`
- `report/evidence/e2e-01-stock-overview.png`

**Minh chứng cần bổ sung để nghiệm thu đầy đủ:** ảnh đơn **`ĐH-00006` Hoàn thành**, phiếu xuất kho liên kết với chính đơn đó và ảnh/số liệu tồn trước–sau của hai mã sản phẩm. Chỉ dùng dữ liệu giả lập, che thông tin nhận hàng, tài khoản và cookie/token. Các ảnh chụp toàn cảnh tồn kho không thay thế được chứng cứ đối chiếu tồn trước/sau cùng một đơn.

### 4.2. Bảng trạng thái các hạng mục kiểm thử

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Backend/API và nghiệp vụ DB | **PASS trong 31 ca mới** | Ảnh log ngày 30/11 |
| Giao diện End-to-End trên trình duyệt | **Nhóm báo cáo 6/6 bước; có 3 ảnh một phần** | Ảnh xác minh giỏ, đơn `ĐH-00006` Chờ xác nhận và tồn tổng hợp; chưa chứng minh hoàn thành/xuất của đơn này; xem mục 4.1 |
| Cài đặt theo README trên máy sạch | **Chưa có bằng chứng** | Cần thử `npm ci`, khởi chạy `npm run dev` |
| Build frontend production | **PASS (ảnh ngày 30/11)** | Vite 8.3.5; 1.570 module; `✓ built in 330ms`; không thay thế kiểm thử UI/E2E |
| Rà soát Audit Trail / logging | **Có ca liên quan PASS**, chưa nghiệm thu thủ công | TC24; kiểm chứng nhật ký thay đổi giá, quyền và đơn |
| Test độ bao phủ ≥60% module cốt lõi | **Chưa đo** | Cần công bố danh sách module cốt lõi và phương pháp đo |
| Kiểm thử nhiều trình duyệt / kích cỡ | **Chưa có bằng chứng mới** | Chrome, Edge, Firefox; desktop và mobile |
| Thử tải lớn và RPO/RTO | **Chưa kiểm chứng** | Thực hiện và lập báo cáo riêng nếu cần |

## 5. Lỗi, rủi ro và giới hạn

1. Không quan sát thấy dòng báo FAIL trong 31 test đã chụp; điều này **không có nghĩa toàn bộ phần mềm không còn lỗi**.
2. Kết quả kiểm thử, build và xác nhận thực hiện E2E-01 chưa xác nhận tốc độ thực tế, tính dễ sử dụng, triển khai Render, tích hợp PostgreSQL server độc lập hay độ bao phủ 60% module.
3. Mục `case_study_slug = linh_kien` của `submission.json` vẫn chưa được hệ thống CI môn học chấp nhận. **Lỗi CI nộp bài độc lập với việc 31 test nghiệp vụ PASS.**
4. Hai ảnh minh chứng `npm test` và `npm run build` ngày 30/11 được gửi qua chat, chưa có đường dẫn file ảnh trong PR. Khi cần minh chứng lưu trên GitHub, hãy cắt bỏ đường dẫn Windows/nhận dạng cá nhân rồi thêm vào `report/evidence/test-2026-11-30.png` và `report/evidence/build-2026-11-30.png`.

## 6. Kết luận và bước tiếp theo

Với bằng chứng nhóm cung cấp ngày **30/11/2026**, **31/31 ca kiểm thử nghiệp vụ/backend được hiển thị đạt** và **`npm run build` thành công** (Vite 8.3.5, 1.570 module, 330 ms). Đây là kết quả hồi quy và build tích cực cho **Test Report v1**, nhưng không thay thế đo coverage, nghiệm thu E2E hoặc CI.

Nhóm cho biết đã thực hiện E2E-01 đủ 6 bước và cung cấp 3 ảnh chứng minh một phần; cần bổ sung ảnh trạng thái Hoàn thành, phiếu xuất của chính đơn `ĐH-00006` và đối chiếu tồn trước/sau. Ngoài ra, vẫn cần thử chạy README trên môi trường sạch, ghi phiên bản Node/npm, xác minh tiêu chí ≥60% module cốt lõi và lưu log minh chứng đã che thông tin cá nhân nếu giảng viên yêu cầu. README đã liên kết đến báo cáo này.

## Kết quả kiểm thử bổ sung ngày 20/12/2026

### 1. Môi trường kiểm thử

- Hệ điều hành: Windows.
- Công cụ: Node.js Test Runner, npm.
- Lệnh kiểm thử: npm test.
- Mã nguồn kiểm thử: src/tests/.

### 2. Kết quả tổng hợp

| Chỉ tiêu | Kết quả |
|---|---:|
| Tổng số ca kiểm thử | 31 |
| Thành công | 31 |
| Thất bại | 0 |
| Bỏ qua | 0 |
| Tỷ lệ thành công | 100% |
| Tổng thời gian thực thi | 19,07 giây |

### 3. Kết quả theo nhóm chức năng

| Nhóm chức năng | Mã ca kiểm thử | Kết quả |
|---|---|---|
| Đăng ký, đăng nhập và xác thực | 01–02 | PASS |
| Phân quyền API | 03, 08, 21–24 | PASS |
| Giỏ hàng và BOM | 04, 30 | PASS |
| Đặt hàng và giữ tồn kho | 05–07, 20 | PASS |
| Quản lý trạng thái và hủy đơn | 09–10, 15 | PASS |
| Nhập, xuất, chuyển và điều chỉnh kho | 11–13, 16–19, 29 | PASS |
| Thống kê doanh thu | 14 | PASS |
| Kiểm tra dữ liệu đầu vào và CSRF | 25–26 | PASS |
| Giao dịch, sao lưu và lưu trữ dữ liệu | 27–28, 31 | PASS |

### 4. Các kết quả quan trọng

- Đặt hàng giữ tồn kho mà không làm giảm tồn vật lý.
- Trong 20 yêu cầu đặt mua đồng thời sản phẩm còn một đơn vị, chỉ một yêu cầu thành công.
- API từ chối truy cập trái quyền.
- Phiếu nhập và xuất chỉ tác động đến tồn kho khi xác nhận.
- Giao dịch lỗi được hoàn tác để bảo đảm tính nhất quán dữ liệu.
- Sao lưu và khôi phục bảo toàn đơn hàng và tồn kho.

### 5. Kết luận

Toàn bộ 31 ca kiểm thử tự động đều thành công trong
lần chạy được ghi nhận. Kết quả cho thấy các nghiệp vụ
cốt lõi đáp ứng những kịch bản kiểm thử đã xây dựng.

Kết quả này không đồng nghĩa với độ bao phủ mã nguồn
100% và chưa thay thế kiểm thử hiệu năng quy mô lớn.

### 6. Minh chứng kiểm thử

![Kết quả kiểm thử](Test_Result_01.png.webp)

![Tổng hợp kết quả](Test_Result_02.png.webp)
