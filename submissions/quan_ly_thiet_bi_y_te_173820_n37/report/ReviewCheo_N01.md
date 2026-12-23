# Review chéo sản phẩm An Tâm của nhóm N01

**Nhóm thực hiện** N37, lớp 173820  
**Nhóm được review** N01, đề tài CS-5, hỗ trợ theo dõi điều trị ngoại trú cho người mắc đái tháo đường type 2  
**Phiên bản đối chiếu** [PR #92](https://github.com/fossbk-spec/ktpmud-project/pull/92), [commit 0b23932](https://github.com/bblizzardd/ktpmud-project/tree/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01), ngày rà soát 20/12/2026

## 1. Phạm vi và nhận xét chung

N37 tập trung vào hai thao tác liên quan trực tiếp đến người chăm sóc, gồm xác nhận cữ thuốc khi kết nối chập chờn và xuất báo cáo theo kỳ. Nhóm đối chiếu README, mã nguồn, đặc tả OpenAPI và các ca kiểm thử của N01. Riêng phần đồng bộ, nhóm thử hàm xử lý hàng đợi với dữ liệu giả lập trong môi trường JavaScript tách biệt.

Điểm đáng giữ là người chăm sóc có thể sửa giờ uống mà vẫn truy lại được lần xác nhận đầu tiên. Vấn đề cần ưu tiên là một xác nhận chưa gửi thành công có thể rời hàng đợi khi máy chủ tạm thời trả lỗi. Người dùng sau đó phải tự đối chiếu xem cữ nào đã được ghi nhận.

## 2. Điểm làm tốt

- **Lưu vết khi đính chính.** Hệ thống kiểm tra bản ghi được sửa có phải xác nhận mới nhất của cùng cữ hay không. Khi hợp lệ, hệ thống thêm bản ghi liên kết với lần trước, cập nhật trạng thái cữ và ghi nhật ký trong cùng giao dịch. [Mã xử lý](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/src/medication.js#L596-L623) và [ca kiểm thử tích hợp](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/test/integration-v1.test.js#L347-L367) cho thấy cách nhóm kiểm tra quyền, chặn xác nhận lặp và giữ lịch sử.
- **Kiểm thử sát ranh giới thời gian.** [Bộ kiểm thử cữ thuốc](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/test/medication.test.js#L125-L157) xét cả hai mốc đúng 60 phút trước và sau giờ hẹn, cùng hai giá trị vượt mốc một mili giây. Nhóm còn có [ca kiểm thử qua nửa đêm](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/test/medication.test.js#L206-L221). Các trường hợp này giúp phát hiện sai lệch khi đổi ngày hoặc thay đổi phép so sánh thời gian.

## 3. Các vấn đề và đề xuất

### 3.1. Ưu tiên cao – Giữ xác nhận chưa đồng bộ khi máy chủ trả lỗi tạm thời

**Cách kiểm tra.** Mỗi lần thử bắt đầu với hai xác nhận giả lập A và B theo thứ tự gửi. Thiết bị ở trạng thái trực tuyến và có phiên giả lập. N37 dùng trực tiếp phần thân [syncQueue](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/frontend/src/device/deviceClient.js#L108-L134) và [isNetworkError](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/frontend/src/api/errors.js#L39-L43) tại commit trên. Hàm đọc và cập nhật điện thoại dùng bộ nhớ tạm. Hàm gửi xác nhận trả kết quả theo bảng cho A và luôn thành công cho B nếu được gọi.

| Kết quả giả lập cho A | Thứ tự gọi | Gửi thành công | Đã có trước | Bị từ chối | Hàng đợi sau lượt gửi |
|---|---|---:|---:|---:|---|
| Thành công | A → B | 2 | 0 | 0 | Trống |
| Mất kết nối (`NETWORK_ERROR`) | A | 0 | 0 | 0 | A, B |
| Máy chủ tạm thời không đáp ứng (`HTTP_503`) | A → B | 1 | 0 | 1 | Trống |
| Đã xác nhận trước đó (`DOSE_ALREADY_CONFIRMED`) | A → B | 1 | 1 | 0 | Trống |

Khi mất kết nối, cả A và B vẫn chờ gửi. Với HTTP 503 không có mã lỗi riêng, [lớp gọi API](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/frontend/src/api/http.js#L59-L68) tạo mã `HTTP_503`. Hàm đồng bộ xếp A vào danh sách bị từ chối, tiếp tục gửi B và ghi lại hàng đợi trống. [Giao diện mô phỏng](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/frontend/src/device/PhoneDock.jsx#L17-L25) có cảnh báo, nhưng lần đồng bộ sau sẽ không tự gửi lại A. Thử nghiệm chỉ xác định trạng thái hàng đợi phía máy khách, chưa xác định dữ liệu trên máy chủ thực tế.

**Đề xuất.** Với lỗi tạm thời như 503, giữ lại xác nhận chưa gửi cùng giờ đã ghi ban đầu, hiển thị số mục chờ và cho phép thử lại có giới hạn. Khi nhận phản hồi đã xác nhận, đối chiếu trạng thái hiện tại để tránh ghi trùng.

**Tiêu chí kiểm tra lại.** Cho A gặp lỗi 503 một lần rồi trả thành công. Sau lần đầu, A vẫn ở trạng thái chờ. Sau khi gửi lại, A và B mỗi mục chỉ có một xác nhận trên máy chủ, hàng đợi trống và giờ ghi nhận ban đầu được giữ nguyên.

### 3.2. Ưu tiên cao – Đồng bộ kỳ báo cáo giữa OpenAPI và backend

[OpenAPI](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/docs/api/openapi.yaml#L621-L659) liệt kê `periodDays` là 30, 60, 90. Trong khi đó, [backend](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/src/clinical.js#L22) nhận 7, 30, 90 và [README](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/README.md#L14) cũng mô tả ba kỳ này. Một ứng dụng tạo theo đặc tả có thể bỏ mất lựa chọn 7 ngày và cho chọn 60 ngày dù máy chủ sẽ từ chối. [TC8 của N01](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/report/Test_Report_v1.md#L107) ghi nhận đã xuất thành công báo cáo 7 ngày.

Ngoài ra, backend đã hỗ trợ [liệt kê báo cáo và tải PDF](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/src/clinical.js#L141-L168). [Giao diện](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/frontend/src/api/caregiver.js#L102-L105) gọi cả hai thao tác, nhưng đặc tả còn thiếu `GET /patients/{patientId}/reports` và `GET /reports/{reportId}/download`.

**Đề xuất và cách kiểm tra lại.** Sửa danh sách kỳ thành 7, 30, 90 và mô tả hai thao tác GET. Với một hồ sơ giả lập được phép truy cập, kiểm tra từng kỳ hợp lệ nhận HTTP 202, kỳ 60 ngày bị từ chối và không tạo yêu cầu mới. Sau khi xử lý xong, đối chiếu khoảng ngày trong danh sách với nội dung PDF tải về.

### 3.3. Ưu tiên trung bình – Phân biệt tạo báo cáo thành công với kết thúc xử lý

[Ca tích hợp kiểm tra danh sách báo cáo](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/test/integration-v1.test.js#L474-L481) chấp nhận cả `READY` và `FAILED`. Điều kiện này kiểm tra việc kết thúc xử lý, nhưng riêng ca này vẫn có thể đạt khi không tạo được PDF. N01 đã có [ca riêng cho bộ xử lý PDF](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/src/backend/test/clinical.test.js#L50-L77), gồm tạo tệp thành công và xử lý lỗi phông chữ.

**Đề xuất và cách kiểm tra lại.** Giữ ca kiểm tra trạng thái hiện có. Bổ sung một ca tích hợp chạy từ yêu cầu tạo báo cáo đến tải tệp với phông chữ hợp lệ. Ca này chỉ đạt khi trạng thái là `READY`, tải về nhận HTTP 200, tệp bắt đầu bằng `%PDF-` và chứa đúng kỳ đã chọn. Kiểm tra riêng trường hợp thiếu phông chữ, kỳ vọng `FAILED` và không có đường dẫn tải.

## 4. Kết luận và giới hạn

N37 đề nghị N01 ưu tiên xử lý hàng đợi khi kết nối không ổn định, sau đó đồng bộ đặc tả và bổ sung kiểm thử tải PDF. [Báo cáo kiểm thử của N01](https://github.com/bblizzardd/ktpmud-project/blob/0b23932e86dabd22f6d8cf8b9d8998489664af92/submissions/dai_thao_duong_173820_n01/report/Test_Report_v1.md#L11-L19) ghi nhận 60 ca backend và 36 ca frontend đạt. N37 chưa chạy lại toàn bộ 96 ca, chưa kiểm thử trực tiếp bản triển khai của N01 và không đánh giá tính phù hợp lâm sàng. Bốn tình huống ở mục 3.1 là kết quả thử riêng trên hàm đồng bộ.
