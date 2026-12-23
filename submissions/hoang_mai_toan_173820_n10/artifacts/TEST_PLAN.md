# TEST_PLAN — TRACK B — NHÓM 10

**Phiên bản:** 2.0  
**Trạng thái:** Kế hoạch kiểm thử; không thay thế báo cáo kết quả thực tế.

## 1. Phạm vi

Kiểm thử bài “Ước lượng kết quả trước khi tính đúng” cho phép nhân/chia: fixture, quy tắc ước lượng, validation, chấm phía server, không tiết lộ đáp án, lưu tiến độ, giao diện và hồi quy luồng luyện tập cũ.

## 2. Điều kiện và lệnh

- Node.js: kiểm thử dự kiến trên Node.js 22.x và 24.x theo workflow; ghi đúng phiên bản thực tế của từng lần chạy.
- Cài dependencies: `npm ci`.
- Chạy test: `npm test`.
- Chạy ứng dụng: `npm start`.

Chỉ đánh dấu PASS khi có log thực tế. CI chỉ được ghi PASS khi workflow run tương ứng hoàn tất thành công.

## 3. Ma trận kiểm thử

| ID | Nhóm | Dữ liệu/thao tác | Kết quả mong đợi |
|---|---|---|---|
| TC-EST-01 | Fixture | Đọc bộ fixture | Có ít nhất 12 fixture với ID riêng biệt. |
| TC-EST-02 | Deterministic | Chấm lặp cùng fixture và cùng đầu vào | Kết quả giống nhau. |
| TC-EST-03 | Normal | Nhập giá trị nằm trong khoảng chấp nhận | Được chấp nhận là ước lượng hợp lý. |
| TC-EST-04 | Boundary | Nhập tại biên dưới và biên trên | Kết quả tuân theo quy tắc biên đã định nghĩa. |
| TC-EST-05 | Range | Nhập khoảng giao với khoảng chấp nhận | Được chấp nhận theo quy tắc giao khoảng. |
| TC-EST-06 | Invalid | Để trống hoặc nhập sai định dạng | Server từ chối đầu vào. |
| TC-EST-07 | Invalid | Nhập giá trị không hợp lệ/ngoài phạm vi | Không được chấp nhận là ước lượng hợp lý. |
| TC-EST-08 | Exact scoring | Nộp kết quả chính xác cho phép nhân và phép chia | Server chấm đúng/sai theo fixture. |
| TC-EST-09 | Flow | Nộp kết quả chính xác trước khi ước lượng được chấp nhận | Server không cho bỏ qua bước ước lượng. |
| TC-EST-10 | Security | Gọi GET trước khi nộp | Response không chứa đáp án mục tiêu hoặc kết quả chính xác. |
| TC-EST-11 | Persistence | Nộp câu trả lời rồi tải lại trang | Trạng thái/tiến độ được khôi phục từ server. |
| TC-EST-12 | Regression | Mở và làm thử dạng luyện tập cũ | Luồng cũ không bị thay đổi ngoài phạm vi yêu cầu. |
| TC-EST-13 | Accessibility | Dùng bàn phím để di chuyển, nhập và nộp | Điều khiển chính thao tác được; nhãn và feedback có thể nhận biết. |

## 4. Kiểm thử thủ công giao diện

- Mở bài từ luồng chương trình học ở bài phép nhân và phép chia.
- Xác nhận có hai giai đoạn: ước lượng rồi tính chính xác.
- Tải lại trang giữa chừng để kiểm tra khôi phục trạng thái.
- Thử chỉ dùng bàn phím; quan sát focus và thông báo feedback.
- Ghi lại trình duyệt, phiên bản, thao tác và kết quả trong `TEST_REPORT.md`.

## 5. Ghi nhận kết quả

Ghi lệnh, môi trường, số test pass/fail/skip, commit SHA, log và link CI (nếu có) trong `TEST_REPORT.md`. Không chuyển trạng thái sang PASS khi chưa có bằng chứng tương ứng.
