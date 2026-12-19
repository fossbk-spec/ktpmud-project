# ADR-006: Đơn thuốc có cấu trúc và nhật ký dùng thuốc (mở rộng phạm vi)

- **Trạng thái:** Chấp nhận · **Ngày:** 25/11–02/12/2026 · **Commit:** [`6cd3e4e`](https://github.com/truonghoanglong364/CRE-HINT/commit/6cd3e4e), [`5fb867e`](https://github.com/truonghoanglong364/CRE-HINT/commit/5fb867e)

## Kế hoạch ban đầu
Đơn thuốc là một trường văn bản tự do `visits.prescription` (FR-4.1); nhắc uống thuốc chỉ được nêu trong UC5 và bảng hỏi khảo sát, chưa có yêu cầu chức năng cụ thể.

## Lý do thay đổi
- Không thể nhắc uống thuốc hay đo tuân thủ trên văn bản tự do.
- Tuân thủ thuốc là vấn đề chính của bệnh nhân suy tim ngoại trú theo phác đồ Bộ Y tế; trang Thuốc phía bệnh nhân trước đó dùng dữ liệu cứng trong mã.

## Thay đổi
- 3 bảng mới: `prescription_items` (đơn của lượt khám: thuốc, liều, buổi, số ngày), `patient_medications` (bản sao khi công bố, để nhật ký không bị ảnh hưởng khi bác sĩ sửa nháp sau đó), `medication_doses` (mỗi liều: đã uống / bỏ + lý do, UNIQUE theo thuốc–ngày–buổi).
- Công bố đơn mới thay toàn bộ phác đồ đang dùng. Bỏ liều vì tác dụng phụ gửi thông báo cho bác sĩ; bỏ ≥ 2 liều trong 3 ngày tạo cảnh báo.

## Tác động
| Mặt | Tác động |
|---|---|
| Phạm vi | Thêm chức năng ngoài SRS v1.0 (nên bổ sung FR-5.5 "theo dõi dùng thuốc"). |
| Kiến trúc | +3 bảng, module `medications.js` (213 dòng), 3 endpoint. |
| Tiến độ | Khoảng 2 ngày, làm song song báo cáo; không làm chậm mốc 05/12. |
| Chất lượng | Có test đơn vị `TC-UNIT-01..03` và `TC-API-10`. Rủi ro: ngày tính theo UTC, có thể lệch ngày với giờ Việt Nam trước 7:00 sáng. |

## Cách kiểm soát
TV2 thực hiện với hỗ trợ của AI (khai báo trong [AI_USAGE.md](../../AI_USAGE.md)). Thay đổi đẩy thẳng lên `main`, không qua PR; kiểm chứng sau đó bằng ca thủ công TC-06 (bệnh nhân thấy 2 thuốc sau công bố) và test tự động ở PR #2.
