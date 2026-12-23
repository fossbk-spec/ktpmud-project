# TEST_REPORT — TRACK B — NHÓM 10

**Trạng thái báo cáo:** Có kết quả test tự động cục bộ; kiểm thử tích hợp, thủ công và CI vẫn cần bổ sung bằng chứng.

## 1. Môi trường đã ghi nhận

- Repository fork: `https://github.com/vie-nv23/ktpmud-bkt-vuontoan-starter`
- Branch mục tiêu: `submit/hoang_mai_toan-10`
- Node.js: 24.x (người thực hiện đã chọn giữ Node.js 24; cần ghi lại output chính xác của `node -v` nếu cần hồ sơ tái lập).
- Commit SHA: **Chưa ghi nhận trong báo cáo này**. Bổ sung SHA của commit chứa phiên bản code được test bằng `git rev-parse HEAD`.
- CI run: **Chưa có URL run được xác minh**.

## 2. Kết quả test tự động cục bộ

Người thực hiện đã chạy `npm test` trong thư mục dự án. Lệnh gọi `node --test` và trả về:

| Hạng mục | Kết quả |
|---|---:|
| Tổng số test | 4 |
| PASS | 4 |
| FAIL | 0 |
| Cancelled | 0 |
| Skipped | 0 |
| Todo | 0 |

Các test được báo cáo:

1. B-02: Có ít nhất 12 fixture synthetic tất định với ID duy nhất — PASS.
2. B-03: Chấm ước lượng tất định, xử lý biên và khoảng — PASS.
3. B-08: Đầu vào ước lượng không hợp lệ và biên — PASS.
4. B-08: Chấm kết quả chính xác cho phép nhân và phép chia — PASS.

## 3. Những mục chưa được xác nhận

| Hạng mục | Trạng thái | Bằng chứng cần bổ sung |
|---|---|---|
| `npm ci` từ checkout sạch | Chưa xác minh | Log chạy hoàn chỉnh, không bị ngắt. |
| Kiểm thử API không lộ đáp án | Chưa có test tự động được báo cáo | Response thực tế hoặc test API chuyên biệt. |
| Lưu tiến độ và khôi phục sau refresh | Chưa có test tích hợp được báo cáo | Thử nghiệm với database và tài khoản test. |
| Kiểm thử UI/bàn phím | Chưa có biên bản | Trình duyệt, thao tác và kết quả. |
| Regression các dạng bài cũ | Chưa có kết quả riêng | Log hoặc biên bản thử hồi quy. |
| CI Pull Request | Chưa xác minh | URL workflow run thành công. |
| `npm audit` | Chưa chạy/ghi nhận | Kết quả audit và đánh giá rủi ro. |

## 4. Kết luận

Tại thời điểm lập báo cáo, có bằng chứng cho thấy 4 test tự động hiện có đều PASS trên môi trường cục bộ. Kết quả này chưa chứng minh toàn bộ tiêu chí B-01 đến B-12 đã được nghiệm thu. Cần bổ sung bằng chứng cho cài đặt sạch, API, persistence, UI/accessibility, regression và CI trước khi kết luận hoàn tất.
