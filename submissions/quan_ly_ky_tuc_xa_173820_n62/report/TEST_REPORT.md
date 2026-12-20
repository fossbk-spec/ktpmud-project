# TEST REPORT — Hệ thống quản lý ký túc xá B5 HUST

## 1. Thông tin chung

| Thuộc tính | Nội dung |
|---|---|
| Dự án | Hệ thống quản lý ký túc xá B5 HUST |
| Nhóm | Nhóm 62 — Lớp 173820 |
| Cơ sở lập tài liệu | Báo cáo BTL và slide PDF do nhóm cung cấp |
| Phạm vi | Kiểm thử chức năng, yêu cầu phi chức năng và phản hồi trải nghiệm demo |
| Trạng thái tài liệu | Kết hợp test case, kết quả chạy backend được ghi nhận trước các chỉnh sửa bảo mật và cập nhật assertion gần nhất, cùng bằng chứng khảo sát có trong tài liệu nguồn |

## 2. Mục tiêu kiểm thử

- Kiểm tra các nghiệp vụ chính của hệ thống theo 12 yêu cầu chức năng.
- Đối chiếu các yêu cầu phi chức năng về hiệu năng, tương thích, khả năng sử dụng, độ tin cậy và bảo mật.
- Tổng hợp phản hồi từ người dùng đã trải nghiệm bản demo.
- Xác định các điểm cần sửa hoặc cần kiểm thử bổ sung trước khi nghiệm thu.

## 3. Phạm vi kiểm thử

### 3.1. Các nhóm chức năng

1. Xác thực và tài khoản.
2. Quản lý sinh viên và chỗ ở.
3. Quản lý phòng và cơ sở vật chất.
4. Sửa chữa và phản ánh.
5. Hóa đơn và thu phí.
6. Dashboard, báo cáo và bảng tin.

### 3.2. Các yêu cầu phi chức năng

- Hiệu năng chuyển trang và nhập dữ liệu Excel.
- Tương thích định dạng Excel/CSV và VietQR.
- Responsive trên máy tính, máy tính bảng và điện thoại.
- Sao lưu, khôi phục, transaction và xác nhận thao tác xóa.
- Phân quyền RBAC, bảo vệ thông tin xác thực và đổi mật khẩu; email reset tự động chưa cấu hình.

## 4. Test case chức năng

**Quy ước trạng thái:**
- `Chưa có kết quả chi tiết`: tài liệu nguồn có yêu cầu/use case hoặc hình ảnh demo nhưng không có log kiểm thử đủ để kết luận Pass/Fail.
- Không tự đánh dấu Pass chỉ dựa trên việc có ảnh giao diện.

| Test ID | Yêu cầu | Nội dung kiểm thử | Kết quả mong đợi | Trạng thái theo tài liệu nguồn |
|---|---|---|---|---|
| TC-01 | FR-01 | Nhập file danh sách sinh viên `.xlsx`, `.xls`, `.csv`; thử file 100 dòng | Dữ liệu được nhập chính xác; đạt mục tiêu thời gian không quá 3 giây | Chưa có kết quả đo/log chi tiết |
| TC-02 | FR-02 | Sinh viên gửi yêu cầu sửa chữa kèm mô tả và ảnh | Yêu cầu được lưu và hiển thị cho quản lý | API test E2E-05 kiểm tra PNG được nhận và PDF bị từ chối; chưa có test UI đầy đủ |
| TC-03 | FR-03 | Tạo mã VietQR từ hóa đơn; quét bằng ứng dụng ngân hàng | QR chứa đúng số tiền và nội dung chuyển khoản | E2E-04 kiểm tra URL/số tiền/nội dung (`HD1001`); chưa có biên bản quét bằng app ngân hàng |
| TC-04 | FR-04 | Quản lý kiểm tra giao dịch và cập nhật trạng thái hóa đơn | Trạng thái thu tiền được cập nhật đúng sau khi kiểm tra | E2E-04 kiểm tra cập nhật trạng thái; đối soát giao dịch thật vẫn thủ công |
| TC-05 | FR-05 | Đăng nhập lần lượt bằng tài khoản quản lý và sinh viên; thử truy cập chức năng trái quyền | Sinh viên bị chặn khỏi chức năng quản lý | E2E-02 có kiểm tra chặn quyền API; chưa có test UI đầy đủ |
| TC-06 | FR-06 | Kiểm tra đổi mật khẩu sau khi xác thực và thông báo khi quên mật khẩu | Đổi mật khẩu thành công với mật khẩu hiện tại đúng; màn hình quên mật khẩu đưa hướng dẫn chung, không xác nhận email có tài khoản | Chưa có kết quả chạy được ghi nhận sau các chỉnh sửa bảo mật gần nhất |
| TC-07 | FR-07 | Sinh viên xem/cập nhật hồ sơ và gửi yêu cầu trả phòng | Thông tin được cập nhật; yêu cầu trả phòng được ghi nhận | Có đặc tả use case; chưa có log test |
| TC-08 | FR-08 | Quản lý thêm/sửa/xóa phòng và cập nhật CSVC | Dữ liệu phòng và CSVC được cập nhật đúng | Có màn hình demo; chưa có log test CRUD |
| TC-09 | FR-09 | Quản lý tiếp nhận yêu cầu và cập nhật trạng thái xử lý | Trạng thái được lưu; sinh viên có thể theo dõi | E2E-05 kiểm tra luồng API cập nhật trạng thái (chặn `DONE` thiếu phản hồi `400` → `DONE` `200`); chưa có test UI đầy đủ |
| TC-10 | FR-10 | Sinh viên gửi phản ánh/khiếu nại | Phản ánh được ghi nhận để quản lý xử lý | Có màn hình demo; chưa có log test |
| TC-11 | FR-11 | Quản lý xem Dashboard và xuất dữ liệu | Thống kê hiển thị; file Excel/CSV được xuất đúng | Có giao diện Dashboard; chưa có kết quả kiểm tra file xuất |
| TC-12 | FR-12 | Quản lý đăng thông báo chung/riêng; sinh viên xem thông báo | Thông báo được lưu và hiển thị đúng đối tượng | Có màn hình demo; chưa có log test |

## 5. Kiểm thử yêu cầu phi chức năng

| NFR ID | Tiêu chí | Cách kiểm chứng được nêu trong báo cáo | Bằng chứng/kết quả hiện có |
|---|---|---|---|
| NFR-01 | Chuyển trang ≤ 100 ms | Dùng Chrome DevTools/Network, đo 10 lần và lấy trung bình | Chưa có số liệu đo trong tài liệu |
| NFR-02 | Nhập 100 sinh viên ≤ 3,0 giây | Dùng file Excel mẫu 100 dòng, lặp 5 lần | Chưa có log thời gian |
| NFR-03 | Đọc `.xlsx`, `.xls`, `.csv` | Thử đủ 3 định dạng, kiểm tra dữ liệu và font tiếng Việt | Chưa có bảng kết quả từng định dạng |
| NFR-04 | VietQR tương thích Napas 247 | Quét bằng MB Bank và ít nhất một ứng dụng ngân hàng khác | Có QR demo; chưa có biên bản kiểm tra ngân hàng |
| NFR-05 | Responsive | Thử Desktop, Tablet, Mobile và điện thoại thật | Khảo sát có người dùng trải nghiệm trên cả máy tính và điện thoại; có phản hồi về cỡ chữ/bảng trên điện thoại |
| NFR-06 | Sao lưu và khôi phục | Khôi phục bản sao lưu ở môi trường thử, so sánh số bản ghi | E2E-06 kiểm tra API backup/restore và xác nhận số lượng sinh viên qua `/api/health`; chưa có diễn tập phục hồi/retention ngoài test |
| NFR-07 | Transaction và rollback | Nạp file có một dòng sai; xác nhận không lưu dữ liệu dở dang | E2E-03 kiểm tra rollback import qua API; chưa đo luồng file Excel UI |
| NFR-08 | Xác nhận trước khi xóa | Bấm xóa, chọn hủy và kiểm tra dữ liệu còn nguyên | Chưa có log kiểm thử |
| NFR-09 | RBAC | Đăng nhập sinh viên và truy cập đường dẫn chức năng quản lý | E2E-02 ghi nhận API trả 403 với thao tác trái quyền; chưa có test UI đầy đủ |
| NFR-10 | Khôi phục quyền truy cập an toàn | Kiểm tra đổi mật khẩu, thông báo chung khi quên mật khẩu và không lộ email tồn tại | Email reset tự động chưa cấu hình; chưa có kết quả chạy lại sau chỉnh sửa |

## 6. Kết quả khảo sát người dùng bản demo

Báo cáo Word có biểu đồ khảo sát với **19 câu trả lời** cho các câu hỏi về vai trò tài khoản, thiết bị trải nghiệm và ưu tiên nâng cấp. Câu hỏi về bất tiện khi thao tác có **17 câu trả lời**.

### 6.1. Tài khoản đã trải nghiệm

| Loại tài khoản | Số lượng | Tỷ lệ |
|---|---:|---:|
| Tài khoản Người Quản lý | 3 | 15,8% |
| Tài khoản Sinh viên Nội trú | 6 | 31,6% |
| Đã trải nghiệm cả hai vai trò | 10 | 52,6% |
| **Tổng** | **19** | **100%** |

### 6.2. Thiết bị trải nghiệm

| Thiết bị | Số lượng | Tỷ lệ |
|---|---:|---:|
| Máy tính / Laptop | 4 | 21,1% |
| Điện thoại di động | 7 | 36,8% |
| Cả máy tính và điện thoại | 8 | 42,1% |
| **Tổng** | **19** | **100%** |

### 6.3. Bất tiện được ghi nhận

Câu hỏi này có 17 câu trả lời; biểu đồ cho phép người tham gia chọn nhiều vấn đề nên tổng tỷ lệ có thể vượt 100%.

| Phản hồi | Số lượt chọn | Tỷ lệ hiển thị |
|---|---:|---:|
| Không gặp lỗi hay trở ngại, thao tác mượt | 16 | 94,1% |
| Bảng dữ liệu hoặc chữ hiển thị hơi nhỏ trên điện thoại | 2 | 11,8% |
| Có ý kiến cần kiểm tra thêm nút bấm/điều hướng trang | 1 | 5,9% |

**Hàm ý:** Cần rà soát kích thước chữ, bảng dữ liệu và thao tác nút bấm/điều hướng trên thiết bị di động.

### 6.4. Tính năng được ưu tiên cho phiên bản tiếp theo

Câu hỏi có 19 câu trả lời. Người tham gia có thể chọn nhiều phương án.

| Tính năng được đề xuất | Số lượt chọn | Tỷ lệ |
|---|---:|---:|
| Quét ảnh đồng hồ điện/nước để tự động tính tiền hóa đơn | 12 | 63,2% |
| Gửi thông báo tự động qua Zalo OA hoặc email HUST | 9 | 47,4% |
| Kênh chat trực tiếp giữa sinh viên và ban quản lý | 7 | 36,8% |
| Theo dõi thời hạn nội trú | 1 | 5,3% |
| Tích hợp AI để đánh giá spam/lọc yêu cầu | 1 | 5,3% |
| Đăng ký gửi xe tháng | 1 | 5,3% |

**Hàm ý:** Quét ảnh đồng hồ điện/nước là đề xuất được quan tâm nhiều nhất trong khảo sát. Các tính năng này được ghi nhận là đề xuất cho phiên bản nâng cấp; không mặc định là đã được triển khai trong bản demo hiện tại.

## 7. Minh chứng demo được trình bày

Báo cáo và slide có hình ảnh các màn hình:

- Đăng nhập.
- Dashboard thống kê và biểu đồ.
- Quản lý tài khoản sinh viên.
- Quản lý phòng và cơ sở vật chất.
- Báo hỏng thiết bị cơ sở vật chất.
- Tiếp nhận phản ánh/khiếu nại.
- Quản lý hóa đơn.
- Bảng tin/thông báo.
- Mã QR demo.

Các hình ảnh này chứng minh nhóm có trình bày giao diện demo cho các module nêu trên; chúng không thay thế log kiểm thử chức năng hoặc số liệu hiệu năng.

## 8. Vấn đề cần khắc phục / kiểm thử lại

| Mức ưu tiên | Vấn đề | Hành động đề xuất |
|---|---|---|
| Cao | Chữ và bảng dữ liệu nhỏ trên điện thoại | Điều chỉnh responsive, cỡ chữ, độ rộng cột và thao tác cuộn |
| Cao | Nút bấm/điều hướng có phản hồi cần kiểm tra thêm | Kiểm thử lại các nút chính và luồng chuyển trang |
| Cao | Chưa có bằng chứng đo hiệu năng | Ghi lại thời gian chuyển trang và nhập 100 dòng Excel |
| Cao | Chưa có bằng chứng quét QR trên ứng dụng ngân hàng | Kiểm tra số tiền và nội dung QR bằng các ứng dụng được nêu |
| Trung bình | Chưa có bằng chứng backup/restore và rollback | Bổ sung test log cho sao lưu, khôi phục và transaction |
| Trung bình | Đối soát ngân hàng còn thủ công | Ghi rõ giới hạn; xem xét API ngân hàng ở phiên bản sau |
| Trung bình | Thông báo thời gian thực chưa được xác nhận | Kiểm thử và phát triển theo phạm vi thực tế của phiên bản |

## 9. Kết quả kiểm thử tự động (Node.js `node:test`)

Ngày chạy: `2026-12-20` · Lệnh: `cd src && npm run test:coverage` · Môi trường: Node.js `v26.13.1`, zero external dependencies (tự khởi tạo server tạm trên `127.0.0.1` với tệp DB/audit tạm thời và dọn dẹp sau khi chạy).

**Giới hạn thời điểm:** Đây là kết quả được ghi nhận trước các chỉnh sửa bảo mật hiện tại (hashing, đổi/reset mật khẩu, lọc phản ánh theo người dùng, escaping UI, giới hạn mật khẩu ở backend) và trước các bổ sung assertion mới nhất trong `unit.test.js` / `e2e.test.js`. Bộ test chưa được chạy lại sau các chỉnh sửa đó; 14/14 không phải bằng chứng rằng phiên bản hiện tại đã pass.

| Bộ kiểm thử | Mã test | Nội dung kiểm chứng | Trạng thái |
|---|---|---|:---:|
| `unit.test.js` | UT-01 | `createSeedData`: 18 phòng, 100 SV synthetic, không dùng mật khẩu cứng | ✅ Đạt |
| `unit.test.js` | UT-02 | `compareRoomAsc`, `sortAndSyncRoomsStudents`: cập nhật `Đã đầy` / `Còn trống` / `Đang bảo trì` | ✅ Đạt |
| `unit.test.js` | UT-03 | `buildVietQRUrl`: tính đúng tổng tiền, kiểm tra `transferInfo` chứa `B5-101` và `T112026`, từ chối hóa đơn `<= 0` | ✅ Đạt |
| `unit.test.js` | UT-04 | `hashPassword`, `sanitizeStudent` (xóa `password`, `password_hash`, `password_salt`), `monthToPeriod` / `periodToMonth` | ✅ Đạt |
| `unit.test.js` | UT-05 | `validateStudentRow`, `calcBillTotal`, `isValidImageDataUrl` (`NEG-05` trả `415`, ảnh base64 vượt `2 * 1024 * 1024` ký tự trả `413`) | ✅ Đạt |
| `unit.test.js` | UT-06 | `AuditLogger`: ghi JSONL, lọc sự kiện, đọc lại file, xuất CSV UTF-8 BOM | ✅ Đạt |
| `unit.test.js` | UT-07 | `KTXStore`: đăng nhập sinh token 48 hex chars, RBAC chặn SV tự duyệt hóa đơn, reset DB, xem audit logs (`403`) | ✅ Đạt |
| `e2e.test.js` | E2E-00 | Serve `src/frontend/index.html` (`200`) và chặn truy cập `/backend/server.js` (`404`) | ✅ Đạt |
| `e2e.test.js` | E2E-01 | `/api/health` (`18` phòng, `100` SV) và chặn thiếu/sai Bearer token (`401`) | ✅ Đạt |
| `e2e.test.js` | E2E-02 | `TC-05`, `NEG-04`: RBAC chặn SV truy cập `/api/v1/students`, `/api/reset`, `/api/audit-logs`, tự duyệt hóa đơn (`403`) | ✅ Đạt |
| `e2e.test.js` | E2E-03 | `NEG-01`, `NEG-02`: import lỗi email rollback (`400`), phòng đầy `B5-102` (`409`) | ✅ Đạt |
| `e2e.test.js` | E2E-04 | `TC-03`, `TC-04`, `NEG-03`: VietQR `HD1001` (`1,150,000`, `transfer_note` chứa `HD1001`), chặn trùng kỳ (`409`), duyệt `PAID` | ✅ Đạt |
| `e2e.test.js` | E2E-05 | `TC-02`, `TC-09`, `NEG-05`: ảnh PDF bị chặn (`415`), ảnh PNG tạo phiếu (`201`), chặn đóng `DONE` khi `manager_reply` quá ngắn (`400`) → `DONE` (`200`) | ✅ Đạt |
| `e2e.test.js` | E2E-06 | `TC-10`, `TC-12`, Audit CSV export & Backup/Restore JSON (`200`/`201`), xác nhận `/api/health` giữ `100` sinh viên sau restore | ✅ Đạt |

**Tổng hợp kết quả:** **14/14 đạt** (`0 fail`, `0 skipped`), thời gian chạy **404.08 ms**.

**Độ phủ mã nguồn (`--experimental-test-coverage`):**

| Tệp | Line % | Branch % | Funcs % |
|---|---:|---:|---:|
| `backend/audit.js` | 97.56% | 56.00% | 100.00% |
| `backend/seedData.js` | 98.80% | 92.86% | 100.00% |
| `backend/server.js` | 71.29% | 56.29% | 72.22% |
| `backend/store.js` | 60.87% | 59.21% | 96.30% |
| **Toàn bộ** | **72.71%** | **59.28%** | **82.42%** |

> Ghi chú: Các phép đo trên là kiểm thử tự động trên backend Node.js và API ở lần chạy đã ghi nhận. Các phép đo giao diện trình duyệt (chuyển trang Chrome DevTools, nạp file Excel thật trên UI, quét VietQR bằng app ngân hàng MB Bank) được trình bày thêm trong `report/report.docx` mục 4.5.

## 10. Kết luận kiểm thử

Kết quả lần chạy được ghi nhận trước các chỉnh sửa bảo mật và cập nhật assertion gần nhất cho thấy bộ `unit.test.js` và `e2e.test.js` đạt **14/14 test pass** với độ phủ dòng **72.71%**, bao phủ xác thực Bearer token, RBAC, rollback khi import lỗi, chống trùng hóa đơn, kiểm tra MIME/kích thước ảnh, sinh mã VietQR, ghi/xuất Audit Trail và sao lưu/khôi phục JSON. Kết quả này chưa xác nhận bản mã hiện tại.

Các mục còn nên bổ sung ở giai đoạn sau: kiểm thử UI di động sâu hơn (theo phản hồi khảo sát 2/17 người về chữ/bảng nhỏ trên điện thoại), kiểm thử tự động bằng Playwright trên trình duyệt thật, và biên bản quét VietQR trên nhiều ứng dụng ngân hàng.

## 11. Tài liệu liên quan

- [`SRS.md`](./SRS.md) — Yêu cầu chức năng và phi chức năng.
- [`TRACEABILITY.md`](./TRACEABILITY.md) — Mapping FR, US, UC, module, schema và test case.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Kiến trúc hệ thống.
