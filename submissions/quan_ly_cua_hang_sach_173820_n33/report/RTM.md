# Requirements Traceability Matrix (RTM)

RTM liên kết yêu cầu trong `SRS.md` với backlog và ca kiểm thử. Trạng thái dưới đây phản ánh **mức độ có tài liệu/ca kiểm thử**, không khẳng định tất cả đã được chạy thành công trên commit nộp cuối.

| SRS ID | Yêu cầu tóm tắt | Backlog | Test case | Bằng chứng / trạng thái |
|---|---|---|---|---|
| FR-01 | Đăng nhập, đăng xuất | PB-01 | TC-01, TC-02 | Có luồng trong `tests/runtime.test.js`; cần chạy lại trên commit cuối |
| FR-02 | Phân quyền theo vai trò | PB-02, PB-03 | TC-03, TC-04 | Có kiểm tra vai trò trong runtime test; cần bổ sung kiểm thử âm cho từng quyền |
| FR-03 | Quản lý/tìm kiếm sách | PB-03 | TC-05 | Runtime test có tạo sách; tìm kiếm cần kiểm tra thêm |
| FR-04 | Quản lý thể loại | PB-04 | TC-06 | Ca kiểm thử đề xuất, cần chạy và lưu log |
| FR-05 | Quản lý giá | PB-04 | TC-07 | Runtime test có cập nhật giá; cần kiểm tra quyền nhân viên |
| FR-06 | Theo dõi tồn và nhập sách | PB-05, PB-06 | TC-08, TC-09 | Runtime test có nhập/bán và đối chiếu tồn; cần chạy lại trên commit cuối |
| FR-07 | Giỏ hàng, hóa đơn và thanh toán | PB-07, PB-08 | TC-10, TC-11 | Runtime test có bán tại quầy; hủy hóa đơn cần xác minh theo luồng hiện hành |
| FR-08 | Quản lý khách hàng | PB-09 | TC-12 | Runtime test có tạo/cập nhật khách; cần chạy lại |
| FR-09 | Tích điểm thành viên | PB-10 | TC-13 | Runtime test có kiểm tra điểm phát sinh; cần kiểm thử thêm trường hợp dùng điểm |
| FR-10 | Quản lý tài khoản nhân viên | PB-02 | TC-02, TC-03 | Runtime test có đăng ký, duyệt và đăng nhập nhân viên |
| FR-11 | Phân ca và chấm công | PB-11, PB-12 | TC-14 | Runtime test có phân ca/chấm công; cần lưu kết quả chạy cuối |
| FR-12 | Thống kê | PB-13 | TC-15 | Ca đối chiếu báo cáo cần chạy với dữ liệu kiểm thử |
| FR-13 | Nhật ký và sao lưu/khôi phục | PB-14 | TC-16 | Có bảng audit và script backup/restore; cần kiểm thử khôi phục riêng |

## Quy ước trạng thái
- **Có mã/ca kiểm thử:** đã tìm thấy logic hoặc ca kiểm thử liên quan trong repository.
- **Cần chạy lại:** phải thực thi trên đúng commit bàn giao và lưu log.
- **Cần bổ sung:** chưa có đủ bằng chứng trực tiếp cho yêu cầu.

RTM cần được cập nhật khi thay đổi mã SRS, backlog hoặc bộ kiểm thử.
