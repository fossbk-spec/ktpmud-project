# ADR-005: Sinh hiệu do nhân viên y tế nhập khi tiếp nhận (thay FR-5.3)

- **Trạng thái:** Chấp nhận · **Ngày:** 25/11/2026 · **Commit:** [`c6c60ba`](https://github.com/truonghoanglong364/CRE-HINT/commit/c6c60ba), gộp với UI mới ở [`840c619`](https://github.com/truonghoanglong364/CRE-HINT/commit/840c619)

## Kế hoạch ban đầu
SRS FR-5.3: bệnh nhân tự gửi chỉ số đo tại nhà (`POST /api/vitals`, trang `AddVitals` phía bệnh nhân).

## Lý do thay đổi
- Khi chạy thử luồng khám, bác sĩ cần sinh hiệu **của chính lượt khám** để ra quyết định; chỉ số bệnh nhân tự nhập không gắn với lượt khám nào và không rõ ai đo.
- Quy trình nghiệp vụ (báo cáo Hình 2.1) có bước đo sinh hiệu tại quầy tiếp đón; dữ liệu do nhân viên đo đáng tin hơn.
- Dữ liệu AI-CDSS mô phỏng cần sinh hiệu có nguồn gốc rõ ràng.

## Thay đổi
- Bỏ `POST /api/vitals` và trang nhập của bệnh nhân. Thêm `POST /api/visits/:id/check-in` (nhân viên y tế): đo sinh hiệu, chọn bác sĩ, cấp số, chuyển hàng đợi.
- Bảng `vitals` thêm `visit_id` và `recorded_by` (migration `ALTER TABLE` tự chạy).
- Bác sĩ chỉ thấy lượt khám đã được chuyển cho mình.

## Tác động
| Mặt | Tác động |
|---|---|
| Phạm vi | FR-5.3 không còn đúng nguyên văn; bệnh nhân chỉ **xem** lịch sử sinh hiệu. Theo dõi tại nhà chuyển sang hướng phát triển (thiết bị đo kết nối). |
| Kiến trúc | Thêm 1 endpoint, 2 cột, đổi luồng hàng đợi. |
| Tiến độ | 1 ngày trong Tuần 12. |
| Chất lượng | Ca kiểm thử TC-07 viết lại theo luồng mới (báo cáo mục 6.1). Báo cáo bản 05/12 vẫn còn câu FR-5.3 cũ: sai lệch tài liệu, đã ghi trong bảng Đã làm/Chưa làm. |

## Cách kiểm soát
TV2 thực hiện thay đổi. Nhóm không mở Issue hay lập biên bản riêng; bằng chứng còn lại là commit, ca kiểm thử TC-07 được viết lại trong báo cáo, và ADR này (viết bù ở Tuần 15). Bài học: thay đổi yêu cầu cần ghi Issue và cập nhật SRS cùng lúc với mã.
