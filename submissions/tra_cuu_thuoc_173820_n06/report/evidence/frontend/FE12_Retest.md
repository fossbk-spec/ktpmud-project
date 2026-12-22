# FE12 — Bản sửa và hướng dẫn kiểm thử hồi quy

Ngày: 16/12/2026.

## 1. Lỗi đã ghi nhận

Kết quả ban đầu: frontend 14/15 case Pass. FE12 Fail vì sau khi kiểm tra tương tác nhanh từ danh sách nhập tay, người dùng xóa thuốc nhưng kết quả của danh sách trước vẫn còn hiển thị. Xem `report/Test_Report_Final.md` và ảnh FE12 đã lưu trong `report/evidence/frontend/screenshots/`.

## 2. Bản sửa đề xuất

File: `src/frontend/src/App.tsx` (dựa trên update16).

- Xóa kết quả phân tích và lỗi cũ khi chỉnh sửa, thêm, xóa thuốc hoặc thay đổi thông tin của đơn nhập tay.
- Dùng revision của dữ liệu đầu vào để bỏ qua phản hồi cũ nếu dữ liệu đã thay đổi trong khi yêu cầu đang xử lý.
- Phân biệt trạng thái nút kiểm tra nhanh và lưu đơn.

Đã kiểm tra cú pháp TSX bằng Babel parser: Pass. Chưa chạy TypeScript build hoặc kiểm thử trình duyệt trên bản vá vì môi trường này không có bộ dependency frontend của dự án. **FE12 vẫn là Fail đã ghi nhận, chờ kiểm thử hồi quy; không tính bản sửa đề xuất là Pass.** Lưu đơn là thao tác ghi dữ liệu; nếu người dùng sửa trong lúc lưu, request lưu đã gửi vẫn có thể ghi phiên bản cũ. Nên đợi thao tác hoàn tất trước khi chỉnh tiếp.

## 3. Áp dụng tại máy phát triển

Sao lưu hoặc đối chiếu `frontend/src/App.tsx` hiện tại trước. Nếu dự án đang dùng bản mới hơn update16, hợp nhất thay đổi theo [patch](fix_FE12.patch) thay vì ghi đè toàn bộ.

PowerShell:

```powershell
cd "$HOME\Downloads\thamthuoc-deploy\frontend"
npm run build
npm run dev
```

Khởi động backend theo README dự án.

## 4. Kiểm thử lại và chụp minh chứng

| ID | Thao tác | Kỳ vọng | Kết quả |
|---|---|---|---|
| FE12a | Nhập 2 thuốc mẫu → kiểm tra nhanh → xóa 1 thuốc | Kết quả cũ biến mất; nút kiểm tra nhanh không cho gửi khi chưa đủ thuốc | Chờ xác nhận |
| FE12b | Kiểm tra nhanh → sửa thông tin hoặc thêm thuốc | Phần kết quả cũ biến mất; khi kiểm tra lại hiển thị danh sách mới | Chờ xác nhận |
| FE12c | Khi đang kiểm tra nhanh, thay đổi danh sách nếu UI cho phép | Phản hồi từ danh sách cũ không khôi phục kết quả lỗi thời | Chờ xác nhận |
| FE12d | Kiểm tra nhanh; lưu và phân tích đơn nhập tay | Hai thao tác vẫn hoạt động; nút hiển thị đúng trạng thái | Chờ xác nhận |

Lưu ảnh trước/sau thao tác tại `report/evidence/frontend/screenshots/`; dùng dữ liệu tổng hợp. Chỉ cập nhật trạng thái FE12 trong Test_Report_Final, RTM, báo cáo Word và README khi đã chạy lại trên đúng bản sẽ nộp. Không đổi 14/15 thành 15/15 chỉ vì có bản vá.
