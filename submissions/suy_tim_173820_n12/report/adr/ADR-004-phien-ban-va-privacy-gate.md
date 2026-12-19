# ADR-004: Lưu phiên bản bệnh án và Privacy Gate

- **Trạng thái:** Chấp nhận · **Ngày:** Tuần 8, mở rộng 19/12/2026 (giao dịch khi công bố)

## Bối cảnh
Bác sĩ thường sửa kết luận nhiều lần trong một lượt khám. Bệnh nhân không được thấy chẩn đoán còn đang soạn (NFR-05), nhưng cần truy được ai đã sửa gì.

## Quyết định
- `visits` giữ **trạng thái hiện tại** (`result_status` = draft | published, `result_version`).
- Mỗi lần lưu nháp, khôi phục hoặc công bố ghi một **bản chụp bất biến** vào `visit_versions` (kể cả đơn thuốc dạng JSON). Khôi phục không xoá lịch sử mà tạo phiên bản mới.
- `publicVisit()` trong `server.js` là **Privacy Gate**: khi chưa `published`, các trường kết luận, đơn thuốc, ngày tái khám trả `null` cho bệnh nhân.
- Từ 19/12: công bố (cập nhật lượt khám + lưu phiên bản + thay đơn thuốc đang dùng) chạy trong **một giao dịch** (`db.transaction`).

## Phương án đã cân nhắc
- Ghi đè trực tiếp (bản đầu, `PUT /api/visits/:id/result`): đơn giản nhưng mất lịch sử. Endpoint vẫn còn cho luồng cũ, ghi vào nợ kỹ thuật.
- Bảng audit log chung cho mọi bảng: tổng quát hơn nhưng khó hiển thị lịch sử theo lượt khám.

## Hệ quả
- Kiểm chứng: `TC-API-08` (bản nháp bị ẩn, công bố xong mới thấy, có ≥ 2 phiên bản), `TC-API-11` (rollback), ca thủ công TC-05, TC-06.
- Dư thừa có chủ đích: `visit_versions` lặp lại các cột của `visits` vì là bản chụp lịch sử, không phải dữ liệu nguồn.
