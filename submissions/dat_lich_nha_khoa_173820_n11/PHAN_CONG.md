# Phân công và đối chiếu đóng góp cá nhân

Bảng phân công dựa trên mục 1.1 báo cáo cuối. Người được giao kiểm tra một tài liệu không mặc nhiên là tác giả duy nhất của tài liệu hoặc mã nguồn liên quan. Lịch sử Git sản phẩm trên máy ghi nhận một tài khoản tích hợp. [PR nhóm](https://github.com/fossbk-spec/ktpmud-project/pull/65) là nơi đối chiếu phiên bản bàn giao.

| Vai trò | Phạm vi theo báo cáo | Tài liệu cần xác nhận |
|---|---|---|
| TV1 · BA | Bài toán, yêu cầu, tiêu chí nghiệm thu, báo cáo và slide | [RTM](report/SRS_RTM.md), [khảo sát](report/User_Feedback.md), [quy trình](report/SDLC.md) |
| TV2 · BE | Cơ sở dữ liệu, tích hợp nghiệp vụ, báo cáo và slide | [SQL và hàm máy chủ](src/supabase), [hợp đồng API](report/openapi.json), [kiểm thử](report/evidence) |
| TV3 · FE | Giao diện, báo cáo, slide và trình diễn | [Luồng thao tác](report/Demo_Scenarios.md), [kiểm thử](report/Test_Report_v1.md), [slide](slides/Slide_Cuoi_Ky.pdf) |

## Đối chiếu đóng góp cá nhân

Chưa đủ liên kết và xác nhận của từng thành viên để kết luận từ số lượng commit. Mỗi người bổ sung phần đã trực tiếp làm, ngày, tệp thay đổi, link commit hoặc PR cá nhân, cách kiểm tra và một bài học. Ghi riêng phần đã làm ngoài Git và người tích hợp. Đối chiếu các mốc cũ với lịch sử tài liệu trước khi công bố.

| Thành viên | Minh chứng có thể kiểm tra theo phân công | Xác nhận đóng góp thực tế, mốc, liên kết và bài học |
|---|---|---|
| TV1 | Đối chiếu Q7, Q9, Q11, Q12 với US01, US04, US05 và bản tin ngày trong [RTM](report/SRS_RTM.md) | Xác nhận |
| TV2 | Truy vết [SQL](report/Database_Design.md), hợp đồng, điều kiện giữ chỗ và [log tranh chỗ](report/evidence/postgres.txt) | Xác nhận |
| TV3 | [Hai kích thước màn hình](report/UI_Test_Report.md), xử lý SLOT_FULL, kiểm thử biên 25 phút và [demo](report/Demo_Scenarios.md) | Xác nhận |

Khi ghi nhận đóng góp, mô tả một việc cụ thể, kết quả quan sát và bài học có thể giải thích khi bảo vệ. Đối chiếu [lịch sử của PR](https://github.com/fossbk-spec/ktpmud-project/pull/65/commits). Nếu chỉ rà soát và sửa tài liệu ở lần nộp này, ghi đúng phạm vi đó.

## Bài học cá nhân theo vai trò

### TV1 – Phân tích nghiệp vụ

Qua dự án , em nắm được kĩ năng phân tích và mô hình hóa quy trình nghiệp vụ khéo kín qua cá giai đoạn : đặt lịch, tiếp nhận xác nhận, nhắc hoặc đổi và hủy lịch. Điểm giá trị nhất là kỹ năng đặc tả chặt chẽ luồng chuyển đổi trạng thái lịch hẹn và các nhánh ngoại lệ để đội lập trình không bỏ sót điều kiện xử lý logic, bóc tách các yêu cầu từ phía khách hàng và chuyển sang yêu cầu triển khai.

Minh chứng để đối chiếu gồm [US01 và AC01](report/SRS_RTM.md) cùng [hai lối đặt lịch trong D1](report/Demo_Scenarios.md).

### TV2 – Xử lý nghiệp vụ và dữ liệu

Qua dự án, em nắm được kỹ năng thiết kế cơ sở dữ liệu và cấu hình cơ chế xác thực người dùng trên nền tảng Supabase, thao tác cấu hình file .gitignore nhằm ngăn đẩy nhầm các tệp dữ liệu nội bộ như bảng tính Excel lên GitHub. Bên cạnh đó, việc thiết lập kết nối triển khai tự động giữa GitHub và Vercel giúp thành viên thành thạo quy trình cập nhật và đồng bộ phiên bản mỗi khi có thay đổi trên mã nguồn và triển khai PWA. 

Minh chứng để đối chiếu gồm [giao dịch giữ chỗ](report/Database_Design.md) và [kết quả thử đồng thời](report/evidence/postgres.txt).

### TV3 – Giao diện và trải nghiệm

Qua dự án , em nắm được kỹ năng xây dựng giao diện web React 19 và Vite 8. Một bài học kỹ thuật thiết thực là cách tách dữ liệu dịch vụ, bảng giá và mô tả thành tệp JavaScript riêng để hiển thị nội dung linh hoạt lên giao diện thay vì gõ cứng trực tiếp vào từng thẻ HTML, chuẩn hóa tỷ lệ khung hình 3:4 cho ảnh bác sĩ, trợ thủ và ảnh dịch vụ nhằm giữ bố cục đồng đều, đồng thời nắm cách cấu hình rewrite trong vercel.json trỏ về /index.html để tránh lỗi 404 khi tải lại trang ở các đường dẫn con trên Vercel.
Minh chứng để đối chiếu gồm [KT18](report/Test_Report_v1.md) và [ảnh trước và sau khi đổi giờ](report/UI_Test_Report.md).
