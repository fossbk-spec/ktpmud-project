# Khai báo sử dụng AI trong dự án MedEquip

## 1. Quyết định của nhóm

Nhóm N37 đã trao đổi với một số người làm việc tại bệnh viện để tìm hiểu quy trình quản lý thiết bị. Nhóm chọn công nghệ, thiết kế hệ thống và quyết định phạm vi của từng phiên bản. Những trao đổi ban đầu chưa đủ để đánh giá khả năng vận hành tại một bệnh viện cụ thể.

Ở phiên bản đầu, quản trị viên còn được tham gia nghiệp vụ. Nhóm quyết định tách quyền quản trị khỏi vận hành, bổ sung vai trò giám đốc và chuyển sang [mô hình năm vai trò](report/SDLC.md). Ở V12, nhóm bỏ nghiệp vụ mua sắm, thanh lý và điều chuyển, đồng thời chọn xóa mềm để có thể tra cứu và khôi phục hồ sơ máy ngừng sử dụng.

## 2. Nhật ký sử dụng Codex

Đại diện nhóm sử dụng Codex của OpenAI. Phiên bản mô hình của từng lần sử dụng chưa được ghi lại đầy đủ. Nhật ký tóm tắt yêu cầu đã ẩn thông tin riêng. Cột phụ trách thể hiện [phân công theo sản phẩm](report/Phan-cong-dong-gop.md), không xác nhận ai đã trực tiếp nhập từng yêu cầu. MedEquip V12 không sử dụng AI để xử lý nghiệp vụ bệnh viện.

| Thời điểm | Yêu cầu của nhóm | Phần Codex hỗ trợ và cách kiểm chứng | Phụ trách |
|---|---|---|---|
| Tháng 10/2026 | Phân tích yêu cầu theo vai trò và khoa | Gợi ý trường hợp nhân viên làm việc tại nhiều khoa, liên kết yêu cầu với ca kiểm thử trong [SRS](report/SRS.md) và [ma trận truy vết](report/RTM.md). | tv1, tv3 |
| Tháng 10–12/2026 | Xây dựng ứng dụng theo thiết kế của nhóm | Viết, sửa mã React, Spring Boot, Gateway, SQL và mã kiểm thử. Đối chiếu [mã nguồn](src/) với [kết quả chạy thử](report/Test-Report-Final.md). | tv1, tv3 |
| 16–18/12/2026 | Tách quyền, bỏ nghiệp vụ tài sản, thêm Excel và xóa mềm | Sửa API, giao diện và cấu trúc dữ liệu. Kiểm tra [quyền đã gỡ](report/evidence/backend.md#be-30) và [khả năng khôi phục hồ sơ](report/evidence/backend.md#be-10). | tv1, tv2, tv3 |
| 19–20/12/2026 | Kiểm thử và chuẩn bị hồ sơ công khai | Chạy các bộ thử, xuất [OpenAPI](report/API.md) và [cấu trúc dữ liệu](report/CSDL.md), hỗ trợ biên tập báo cáo, sơ đồ, README và ẩn danh tài liệu. [Danh mục minh chứng](report/Minh-chung.md). | tv1, tv2, tv3 |
| 20/12/2026 | Review chéo N01 | Đối chiếu mã nguồn tại commit `0b23932` với OpenAPI, thử riêng hàm đồng bộ trong bốn tình huống giả lập và soạn [bản nhận xét](report/ReviewCheo_N01.md). N37 chưa chạy lại toàn bộ 96 ca của N01. | Nhóm N37 |
| 20/12/2026 | Tổng hợp khảo sát và video | Codex tổng hợp số lượt theo từng câu, tính điểm trung bình, tách câu hỏi về phiên bản cũ và hỗ trợ cập nhật báo cáo, README. Dữ liệu gốc do người dùng thử cung cấp. [Kết quả ẩn danh](report/Khao-sat.md). | Nhóm N37 |

Mã viết gọn trong bảng tương ứng với `173820_n37_tv1` (tài liệu và giao diện), `173820_n37_tv2` (kiểm thử và tài liệu), `173820_n37_tv3` (backend và triển khai).

## 3. Kiểm chứng kết quả

- **Thao tác trực tiếp.** Nhóm dùng Swagger để thử tạo hồ sơ máy, báo hỏng và xử lý phiếu sửa chữa theo từng vai trò. Khi dùng thử giao diện, nhóm phát hiện ô cấp phát không chọn được vật tư và yêu cầu sửa.
- **Kiểm thử tự động.** [BE-21](report/evidence/backend.md#be-21) xác nhận giám đốc được xem danh sách thiết bị, còn cả giám đốc và quản trị viên đều không được tạo máy. [BE-16](report/evidence/backend.md#be-16) kiểm tra hệ thống từ chối toàn bộ lô nhập Excel nếu một dòng sai. [Các ca trên Edge](report/evidence/edge.md) kiểm tra thao tác qua giao diện.

Nhóm chịu trách nhiệm đánh giá kết quả, lựa chọn thay đổi và duyệt nội dung trước khi nộp.
