# DEMO, PHÂN CÔNG, ĐÓNG GÓP & TỰ ĐÁNH GIÁ (Câu 10)

## 1. Phân công
| Thành viên | Vai trò | Công việc |
|---|---|---|
| Thành viên 01 | BA | Phân tích yêu cầu, Use Case, báo cáo, thuyết trình; TC-01–06, 17–20, 32–34; README, submission.json, tổng hợp báo cáo, review chéo, phạm vi AI |
| Thành viên 02 | BE | Backend/logic, CSDL, script SQL; TC-21–31, 36; mật khẩu, chuỗi kết nối, truy vấn SQL; xử lý góp ý, code freeze, tag v1.0; slide |
| Thành viên 03 | FE | Giao diện; TC-07–16, 35, 37; môi trường, mở PR; phân quyền, kiểm tra dữ liệu nhập; video demo; README bản cuối, slide |

## 2. Ghi chú đóng góp Git
Theo lịch sử Git, tài khoản tranvan130106-hub đã đẩy mã và hồ sơ lên GitHub; PR #85 là PR lịch sử từ nhánh cũ. Nhóm tạo PR #112 từ nhánh nộp đúng quy ước `submit/quan_ly_hieu_thuoc-173820_n28` để dùng cho lượt review hiện tại. Lịch sử Git không phản ánh đầy đủ đóng góp riêng từng người; phân công được ghi ở mục 1 và README.

## 3. Video demo (3–5 phút)
README có liên kết thư mục Drive. Kịch bản: giới thiệu phạm vi; đăng nhập/phân quyền hello và nv01; quản lý thuốc/cảnh báo hạn; bán hàng và tồn trước/sau; nhập hàng; báo cáo; kết luận các giới hạn. Quay bằng dữ liệu mô phỏng, che thông tin kết nối/mật khẩu.

## 4. Tự đánh giá
Hoàn thành các luồng MVP theo báo cáo (FR-04 đã cắt một phần theo ADR-001); test hộp đen thủ công 37/37 theo Test Report.
- Điểm mạnh: transaction cho bán/nhập và cập nhật tồn; kiến trúc UI–Model–DAO–Utils; ghi nhận quyết định và nợ kỹ thuật bằng ADR.
- Hạn chế: một cơ sở/một máy; một hạn dùng cho mỗi mã thuốc; chưa có mã vạch, máy in nhiệt, thanh toán QR.
- Nợ kỹ thuật: băm mật khẩu; chuyển credential ra cấu hình; kiểm tra quyền ở tầng xử lý; lockout, audit log, backup/restore; bảng lô thuốc; snapshot giá bán; tối ưu SQL.
- Mức sẵn sàng: phù hợp demo/đánh giá MVP trong môi trường kiểm soát; chưa nên triển khai với dữ liệu thật trước khi xử lý rủi ro bảo mật.

## 5. Khai báo AI
Chi tiết công cụ, nhiệm vụ, kiểm chứng và hạn chế AI xem `AI_USAGE.md`. AI chỉ hỗ trợ; nhóm chịu trách nhiệm rà soát và xác nhận nội dung cuối.
