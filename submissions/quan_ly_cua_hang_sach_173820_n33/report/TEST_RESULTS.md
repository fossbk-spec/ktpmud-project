# TEST RESULTS – PINKBOOK MANAGER

## 1. Mục đích

Tài liệu ghi nhận kết quả kiểm thử tự động đã có của PinkBook Manager, môi trường thực hiện, phạm vi kiểm thử và các giới hạn khi sử dụng kết quả cho bản nộp hiện tại.

## 2. Môi trường và cách chạy

- Runtime: Node.js 22.12.0 trong lần CI được ghi nhận.
- Hệ điều hành CI: Ubuntu.
- Backend: Node.js + Express.
- Database kiểm thử: PGlite khởi tạo trong thư mục tạm.
- Kiểm thử: Node.js Test Runner.
- Build frontend: Vite.

Chạy lại trên máy local từ thư mục `src`:

```bash
node --version
npm ci
npm test
```

Lệnh `npm test` thực hiện `node --test tests/runtime.test.js`, sau đó chạy `npm run build` nếu runtime test thành công.

## 3. Kết quả CI đã ghi nhận

**PASS – kết quả CI lịch sử (không phải xác nhận cho commit nộp hiện tại).**

| Thuộc tính | Kết quả |
|---|---|
| Repository chạy CI | `daohailinh10-code/tao-web-quan-li` |
| Workflow | `PinkBook test` |
| Lần chạy | #71 |
| Commit | `64bb9935fe3e82a4fcb98805789474573b63f594` |
| Node.js | 22.12.0 |
| Hệ điều hành | Ubuntu |
| Runtime tests | 2 passed |
| Production build | Thành công |
| Kết quả job | Thành công |

Nguồn ghi nhận: [docs/test-result.md – repository mã nguồn PinkBook](https://github.com/daohailinh10-code/tao-web-quan-li/blob/main/docs/test-result.md).

**Phạm vi của kết quả:** đây là kết quả CI lịch sử trên repository mã nguồn và commit nêu trên. Không xem đây là xác nhận rằng nhánh nộp bài hiện tại đã được chạy lại trên đúng commit mới nhất.

## 4. Phạm vi kiểm thử đã được ghi nhận

Các nội dung có trong báo cáo CI lần chạy #71:

- Khởi tạo cơ sở dữ liệu và tài khoản chủ cửa hàng.
- Đăng ký, duyệt, đăng nhập và đăng xuất nhân viên.
- Kiểm tra phiên đăng nhập, trạng thái khóa tài khoản và phân quyền.
- Phân công ca, chấm công và xem lịch làm việc.
- Xuất workbook Excel: MIME type, phần mở rộng `.xlsx` và chữ ký ZIP.
- Quản lý khách hàng và sách.
- Nhập hàng nhanh và bán hàng POS.
- Tích điểm, đổi điểm và hủy hóa đơn.
- Kiểm tra idempotency key của POS để tránh tạo hóa đơn trùng khi gửi lại yêu cầu.
- Kiểm tra lịch sử biến động kho.
- Kiểm tra request thay đổi dữ liệu thiếu JSON content type hoặc có Origin không đáng tin.
- Kiểm tra thông báo đăng nhập khi số điện thoại không tồn tại hoặc mật khẩu sai.
- Build frontend.

## 5. Kiểm thử trên nhánh nộp bài

Nhánh nộp bài: `submit/quan_ly_cua_hang_sach_173820_n33`.

Trong mã nguồn hiện có tệp `src/tests/runtime.test.js`, sử dụng Node.js Test Runner để kiểm thử tích hợp qua HTTP với cơ sở dữ liệu PGlite tạm thời. Nội dung test bao gồm health check, đăng nhập chủ cửa hàng, đăng ký và duyệt nhân viên, phân ca/chấm công, quản lý khách hàng và sách, nhập kho, bán hàng và kiểm tra tồn kho/điểm thành viên.

**Trạng thái xác nhận cho commit nộp cuối:** Chưa có log chạy `npm test` gắn với commit cuối của nhánh nộp trong tài liệu này. Vì vậy, không đánh dấu các ca kiểm thử trên nhánh nộp là Passed chỉ dựa vào kết quả CI lịch sử.

Sau khi chạy lại, bổ sung thông tin:

| Trường cần ghi | Giá trị |
|---|---|
| Commit SHA của nhánh nộp | Chưa ghi nhận |
| Ngày/giờ chạy | Chưa ghi nhận |
| Node.js | Chưa ghi nhận |
| Hệ điều hành | Chưa ghi nhận |
| Lệnh | `npm test` |
| Runtime test | Chờ chạy lại |
| Frontend build | Chờ chạy lại |
| Log / ảnh minh chứng | Chờ bổ sung |

## 6. Lưu ý và hạn chế

- Kết quả CI #71 là bằng chứng cho commit lịch sử, không thay thế việc kiểm thử trên commit bàn giao cuối cùng.
- Báo cáo CI lịch sử có ghi nhận một cảnh báo mức Critical từ dependency audit trong quá trình cài đặt. Cảnh báo này không làm job test/build thất bại; cần chạy `npm audit` riêng để xác định và đánh giá dependency liên quan.
- Cần lưu log đầu ra của `npm test` và ảnh chụp màn hình sau khi chạy trên commit nộp cuối.
- Không sử dụng các con số hoặc kết quả từ tài liệu kiểm thử cũ nếu không có log tương ứng với phiên bản hiện tại.

## 7. Kết luận

PinkBook Manager đã có bằng chứng CI lịch sử cho thấy runtime tests và frontend production build hoàn tất thành công trên repository mã nguồn. Nhóm cần chạy lại `npm test` trên đúng commit cuối của nhánh nộp, sau đó cập nhật SHA, thời gian, kết quả và ảnh minh chứng để hoàn tất hồ sơ kiểm thử.
