# SRS — HaHa Farm CS-24
## Mục tiêu/phạm vi
Chủ trại cần quản lý dữ liệu, theo dõi tồn, nhân công, công việc và thu chi, nhân viên ghi nhận hoạt động được giao. Khảo sát tại một mô hình trại gà và khảo sát trải nghiệm; không suy rộng mọi trại. Phạm vi nền gà; đa loài demo online là phần mở rộng chưa có source đúng phiên bản.
## Yêu cầu chức năng
| ID | Yêu cầu | Tiêu chí nghiệm thu |
|---|---|---|
| FR01 | Đăng ký, login/logout theo mã trại | Đăng ký trại trống, sai mật khẩu từ chối, logout vô hiệu session |
| FR02 | Phân quyền | Nhân viên chỉ truy cập đàn được gán; không duyệt, không quản lý tài chính |
| FR03 | Đàn/chuồng | Nhập/sửa/tách/xuất đàn, kiểm tra sức chứa và ngày |
| FR04 | Nhật ký cho ăn/sức khỏe | Ghi nhận đúng đàn, vật tư, ngày, số lượng; nhân viên tạo pending |
| FR05 | Duyệt | Chủ trại duyệt/từ chối; không trừ tồn trước duyệt, không âm |
| FR06 | Kho | Nhập/xuất/điều chỉnh theo vật tư và đơn vị; cảnh báo tồn |
| FR07 | Nhân công/chấm công | Gán đàn, ghi ngày công, dùng đơn giá chốt và không cộng trùng |
| FR08 | Báo cáo | Tổng hợp thu chi theo thời gian/đàn, xuất Excel; không đếm trùng |
| FR09 | Lịch và audit | Lưu nhiệm vụ và dấu vết thao tác |
| FR10 | Demo | Không cần login; chỉnh sửa phiên không sửa trại thật |
| FR11 | Đa loài (online) | Chọn gà/cá/dê/ong/vịt; UI và đơn vị phù hợp từng loài |
| FR12 | Thu hoạch theo lô (online) | Trứng hỏng không cộng tồn bán; truy xuất lô |
| FR13 | Cảnh báo và dự báo | Cảnh báo rule/threshold; tính nhu cầu theo giả định; không có cam kết AI chẩn đoán |
## Phi chức năng
NFR01 thao tác thường <=1s; NFR02 tổng hợp/xuất Excel hướng tới <=3s; NFR03 uptime mục tiêu 99,5%; NFR04 phân quyền và bảo mật; NFR05 dễ dùng, phản hồi rõ; NFR06 không commit PII/secret, dữ liệu demo giả lập. Chỉ có benchmark lõi, chưa chứng minh SLA đầu cuối. Khảo sát không thay cho đo latency.
## Use case bổ sung vào mục lục báo cáo
UC01 nhật ký; UC02 cảnh báo (đã có rule, AI/dự báo chưa xác minh); UC03 nhân công; UC04 chuồng; UC05 đàn; UC06 kho thức ăn; UC07 thiết bị; UC08 báo cáo; UC09 giao việc; UC10 phê duyệt; UC11 nhân viên ghi nhận; UC12 báo cáo công việc. Tên use case tóm tắt theo nghiệp vụ; cần đối chiếu mục lục và mã gốc khi sửa PDF.
