# Đối chiếu với tài liệu yêu cầu

Nguồn gốc: `docs/Mo-ta-he-thong-quan-ly-thiet-bi-y-te.docx` (6 trang). Bảng này thể hiện các khu vực được triển khai trong mã nguồn. **Chưa có xác nhận nghiệm thu thực tế** trước khi kiểm thử cài đặt trực tiếp + nghiệp vụ.

| Mục | Yêu cầu từ tài liệu | Vị trí triển khai |
|---|---|---|
| 1 | Website nội bộ, không xử lý bệnh án; thiết bị và vật tư tách riêng | `App.jsx`, `DevicesController`, `StockController` |
| 2 | Chỉ khởi tạo 1 Giám đốc, không có tài khoản/phòng/dữ liệu mẫu; bắt đổi mật khẩu lần đầu | `DirectorBootstrap`, `AuthController`, Flyway V1 |
| 3 | 6 vai trò; kiểm tra quyền ở backend ngay cả khi xuất Excel | `Current`, các `Controller`, `ReportsController` |
| 4 | Mã nhân viên duy nhất; CCCD chỉ Giám đốc; tuyển/nghỉ có phê duyệt; phân phòng/ca, quyền hỗ trợ có hạn | `AdminController`, `IdentityCrypto`, `RoomAssignment`, `TemporaryGrantRequest` |
| 5 | Thiết bị theo từng chiếc, chứng từ Kế toán, kho/phòng, điều chuyển, lịch sử, đính kèm, ngừng sử dụng | `DevicesController`, `device_events`, `attachments` |
| 6 | Vật tư mặt hàng/lô/hạn dùng/vị trí; giao dịch tồn; sử dụng theo lô; cấp phát 5 số lượng | `StockController`, `StockLedger`, `material_requests`, `request_allocations` |
| 7 | Báo hỏng khẩn; tiếp nhận, đề xuất, duyệt, giao kỹ thuật, xác nhận; bảo dưỡng/kiểm định có chu kỳ | `OperationsController` (`/repairs`, `/service`), `DeviceEvent` |
| 8 | Chỉ chỉnh dữ liệu trong ca hiện tại; xin sửa sau khóa; người làm hỗ trợ phòng khác ghi theo ca thực tế | `OperationsController` (`/usage`, `/usage/corrections`), `shiftIsOpen`, `TemporaryGrant` |
| 9 | Báo cáo theo quyền, xuất Excel, nhật ký người làm/thời gian/thay đổi, không ghi mật khẩu/CCCD vào log | `ReportsController`, `AuditLog`, `App.audit` |
| 10 | Các luồng bàn giao, nhập mới, cấp phát, sửa chữa, bảo dưỡng có thứ tự nghiệp vụ | `README.md` phần 3/5 và `CHECKLIST.md` |

## Hạn chế cần kiểm thử hoặc mở rộng nếu đưa vào môi trường vận hành thật

- Thiết kế hiện hỗ trợ các luồng và thao tác theo mô tả, nhưng chưa được chạy build/tích hợp và nghiệm thu với database trong môi trường tạo mã nguồn.
- Chưa tích hợp quét mã độc cho tệp tải lên, SMTP thông báo, hệ thống giám sát tập trung, sao lưu tự động, kiểm thử tải hay khôi phục sau sự cố.
- Phiếu vật tư nhận thiếu giữ số lượng còn lại ở vị trí `TRANSIT` để phòng xác nhận tiếp khi xử lý chênh lệch; nếu cần quy trình thanh lý chênh lệch cuối cùng, phải thống nhất quy tắc nghiệp vụ bổ sung.
- Bảo dưỡng/kiểm định hỗ trợ ngày/chu kỳ, phân việc và kết quả. Không tự gửi email/thông báo lịch đến hạn; danh sách gần hạn hiển thị trên trang và tổng quan.
- Giao diện sử dụng bảng cuộn ngang trên di động để giữ đầy đủ dữ liệu ở các màn hình nghiệp vụ nhiều cột.


## Phần nâng cấp mới

Chi tiết 8 yêu cầu bổ sung lấy từ `Nâng cấp hệ thống.docx`: xem `NANG-CAP-11-2026.md`. Việc cài lại không xóa database; Flyway V2 chỉ tạo cấu trúc lưu avatar mới.
