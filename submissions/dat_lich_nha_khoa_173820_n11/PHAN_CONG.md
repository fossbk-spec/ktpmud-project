# Phân công và đóng góp cá nhân của nhóm N11

Nhóm phát triển hệ thống đặt lịch khám tại Nha khoa Ngọc Diệu. Bảng dưới đây trình bày trách nhiệm theo mục 1.1 của [báo cáo cuối kỳ](report/Bao_Cao_Cuoi_Ky.pdf). Các thành viên cùng tham gia biên soạn báo cáo và chuẩn bị slide.

Các ký hiệu TV1, TV2 và TV3 trong báo cáo, slide và nhật ký trước đây lần lượt tương ứng với ba dòng dưới đây. [Tệp khai báo](submission.json) dùng mã đầy đủ của lớp và nhóm.

| Mã thành viên và vai trò | Phạm vi phụ trách | Kết quả đối chiếu |
|---|---|---|
| 173820_n11_tv1 – BA | Phân tích nhu cầu, mô hình hóa quy trình đặt lịch, xác định yêu cầu và tiêu chí nghiệm thu | [Yêu cầu và truy vết](report/SRS_RTM.md), [phản hồi người dùng](report/User_Feedback.md), [quy trình phát triển](report/SDLC.md) |
| 173820_n11_tv2 – BE | Thiết kế cơ sở dữ liệu, xử lý nghiệp vụ, phân quyền, tích hợp ứng dụng, thông báo và triển khai | [Thiết kế dữ liệu](report/Database_Design.md), [SQL và Edge Functions](src/supabase), [đặc tả API](report/openapi.json), [kiểm thử kỹ thuật](report/evidence) |
| 173820_n11_tv3 – FE | Xây dựng giao diện, xử lý tương tác, kiểm tra bố cục trên máy tính và điện thoại, chuẩn bị trình diễn | [Kiểm thử giao diện](report/UI_Test_Report.md), [kịch bản D1–D3](report/Demo_Scenarios.md), [slide](slides/Slide_Cuoi_Ky.pdf) |

## Minh chứng đóng góp trên GitHub

Nhóm tích hợp mã sản phẩm trên một máy trước khi nộp. Bảng sau ghi nhận các lần bàn giao trên [PR #65](https://github.com/fossbk-spec/ktpmud-project/pull/65) ngày 20/12/2026 theo giờ Việt Nam. TV2 đưa bản mã đã tích hợp lên kho học phần. Phạm vi phát triển của từng thành viên được trình bày ở bảng phân công phía trên.

| Thành viên | Giờ | Commit | Nội dung bàn giao |
|---|---|---|---|
| TV1 – BA | 00:29:31 | [edada2ec](https://github.com/phg-nam/ktpmud-project/commit/edada2ec0831f70060a5fe2716baf050e24a3885) | 8 tệp gồm README, bảng phân công, báo cáo, SDLC, SRS/RTM, dữ liệu khảo sát, phân tích phản hồi và đánh giá kết quả. |
| TV2 – BE | 00:29:43 | [dedae2cc](https://github.com/phg-nam/ktpmud-project/commit/dedae2cc1fc774755579ea089a6cf10d72b47e62) | 91 tệp của bản mã tích hợp gồm ứng dụng, tài nguyên giao diện, PWA, migration, hàm máy chủ và kiểm thử. |
| TV2 – BE | 00:32:10 | [85aa9557](https://github.com/phg-nam/ktpmud-project/commit/85aa95578a5064748c7330905f57ca98cd1e297b) | 18 tệp gồm thông tin bài nộp, khai báo AI, quyết định kiến trúc, sơ đồ, thiết kế dữ liệu, đặc tả API và nhật ký kiểm thử. |
| TV2 – BE | 00:46:45 | [f7ede8d3](https://github.com/phg-nam/ktpmud-project/commit/f7ede8d3a5d315fa18ea0244631b29a7432be5bf) | Bổ sung hai tệp cấu hình của ứng dụng là `src/.gitignore` và `src/.oxlintrc.json`. |
| TV3 – FE | 00:19:31 | [1d2a5518](https://github.com/phg-nam/ktpmud-project/commit/1d2a551831785bfebf8d6b87b7442fe50e2879e6) | 22 tệp gồm [báo cáo kiểm thử](report/Test_Report_v1.md), kịch bản demo, báo cáo giao diện, 16 ảnh, mã chạy thử, nhật ký và slide. |

## Bài học cá nhân

### TV1 – Phân tích nghiệp vụ

Qua dự án, em nắm được kỹ năng phân tích và mô hình hóa quy trình nghiệp vụ khép kín qua các giai đoạn đặt lịch, tiếp nhận, xác nhận, nhắc hẹn, đổi và hủy lịch. Bài học giá trị nhất với em là cách bóc tách yêu cầu của khách hàng thành điều kiện triển khai cụ thể. Đặc tả chặt chẽ luồng chuyển trạng thái lịch hẹn và các nhánh ngoại lệ giúp đội lập trình tránh bỏ sót điều kiện xử lý.

Đối chiếu [US05–US06 và tiêu chí nghiệm thu](report/SRS_RTM.md), [sơ đồ trạng thái ở trang 08](report/ktpm.drawio) và [kịch bản đổi, hủy lịch D3](report/Demo_Scenarios.md).

### TV2 – Xử lý nghiệp vụ và dữ liệu

Qua dự án, em nắm được kỹ năng thiết kế cơ sở dữ liệu và cấu hình cơ chế xác thực người dùng trên nền tảng Supabase. Em cũng học cách cấu hình `.gitignore` và kiểm tra đúng phần mở rộng `.xlsx` để tránh đẩy nhầm bảng tính nội bộ lên GitHub. Việc thiết lập kết nối triển khai tự động giữa GitHub và Vercel giúp em thành thạo hơn trong việc cập nhật, đồng bộ phiên bản và triển khai PWA.

Đối chiếu [schema và hồ sơ người dùng](src/supabase/setup.sql), [cấu hình Git](src/.gitignore), [cấu hình Vercel](src/vercel.json) và [kết quả kiểm thử PWA](report/evidence/pwa.txt).

### TV3 – Giao diện và trải nghiệm

Qua dự án, em học được cách xây dựng giao diện bằng React 19 và Vite 8. Tách dữ liệu dịch vụ, bảng giá và mô tả thành các tệp JavaScript riêng giúp em cập nhật nội dung mà không cần sửa từng thẻ hiển thị. Khi điều chỉnh bố cục, em dùng khung 4:3 cho ảnh bác sĩ và phụ tá, còn ảnh dịch vụ và bảng giá thay đổi theo độ rộng màn hình. Em cũng học cách cấu hình Vercel chuyển yêu cầu ở đường dẫn con về `/index.html` để tránh lỗi 404 khi người dùng tải lại trang.

Đối chiếu [dữ liệu dịch vụ](src/src/content/serviceInfo.js), [bảng giá](src/src/content/priceList.js), [quy tắc hiển thị ảnh](src/src/pages.css), [định tuyến trên Vercel](src/vercel.json) và [ảnh thử ở hai độ rộng](report/UI_Test_Report.md).
