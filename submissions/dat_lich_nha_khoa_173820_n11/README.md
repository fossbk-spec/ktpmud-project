# N11 · Đặt lịch khám tại Nha khoa Ngọc Diệu

Lớp 173820, nhóm N11, CS-17. [Báo cáo](report/Bao_Cao_Cuoi_Ky.pdf) · [Slide](slides/Slide_Cuoi_Ky.pdf) · [Sơ đồ](report/ktpm.drawio) · [Kịch bản demo](report/Demo_Scenarios.md) · [PR nhóm](https://github.com/fossbk-spec/ktpmud-project/pull/65)

**[Xem video demo N11 trên Google Drive (4 phút 48 giây)](https://drive.google.com/file/d/1WXtyIs0Dzr0oARbCBuXfC8Hv9yJt762X/view?usp=sharing)**

Video minh họa cách khách đặt lịch trực tiếp, chọn dịch vụ từ bảng giá, xem thông báo, kiểm tra điểm thưởng và đổi giờ khám. [Các mốc trong video và kịch bản kiểm thử](report/Demo_Scenarios.md) · [Ảnh giao diện](report/UI_Test_Report.md)

## Tra cứu minh chứng cuối kỳ

[Báo cáo kiểm thử cuối kỳ](report/Test_Report_v1.md) · [Rà soát bảo mật](report/Security_AI_Report.md) · [N11 đánh giá chéo N24 – StayEasy](report/ReviewCheo_N24.md)

Mốc nguồn sản phẩm là `35a3344` ngày 19/12/2026. Để tái lập, dùng thư mục [src](src) trong cùng phiên bản của PR. Commit dùng để chấm được ghi ở đầu phiếu nộp Teams và thuộc [lịch sử PR #65](https://github.com/fossbk-spec/ktpmud-project/pull/65/commits). Hai kho có lịch sử riêng.

| Câu | Cách đối chiếu |
|---|---|
| 1, 3 | [Dòng thời gian và hai thay đổi](report/SDLC.md) → [bốn quyết định kiến trúc](report/Architecture_ADR.md) |
| 2 | [Truy vết US04 và US05](report/SRS_RTM.md) → [kiểm thử](report/Test_Report_v1.md) → [kịch bản](report/Demo_Scenarios.md) |
| 4 | Hướng dẫn mục 4 → [log chạy lại](report/evidence) → [ảnh giao diện và kết quả](report/UI_Test_Report.md) |
| 5, 6 | [Chỉ tiêu, kết quả và ưu tiên](report/Evaluation_Report.md) → [khảo sát nhu cầu và trải nghiệm](report/User_Feedback.md) |
| 7, 8 | [ERD, từ điển, giao dịch](report/Database_Design.md) → [SQL](src/supabase) → [kết quả đo](report/evidence/postgres.txt) |
| 9 | [Đặc tả](report/openapi.json) → [điều kiện và kết quả kiểm thử API](report/API_Test_Report.md) |
| 10 | [Phân công](PHAN_CONG.md) → [lộ trình sau tuần 15](report/Evaluation_Report.md) → [khai báo công cụ](AI_USAGE.md) |

**Đánh giá sau trải nghiệm.** Trong 18 phiếu ngày 17–18/11/2026, 15 phiếu chấm trải nghiệm chung ở mức 4–5. Điểm trung bình là 4,39/5. Xem [bảng điểm đã ẩn danh, nhận xét và ba cải tiến ưu tiên](report/User_Feedback.md). Mẫu này có trước các thay đổi tháng 12.

## 1. Giới thiệu sản phẩm

Người đến khám có thể gửi yêu cầu mà chưa biết cần dịch vụ gì. Nhân sự tiếp nhận cả lịch đặt trực tuyến và lịch nhập hộ, kiểm tra khung giờ, xác nhận rồi theo dõi kết quả từng ca. [Website nhóm](https://ngocdieu.vercel.app/) dùng để tham khảo. Dùng môi trường thử để ghi dữ liệu.

## 2. Phạm vi MVP

Khách vãng lai, thành viên, phó quản trị và quản trị viên có quyền khác nhau. Một mốc nhận tối đa bốn lịch chờ hoặc đã duyệt. Một tài khoản không được có hai lịch đang mở ở cùng mốc. Nhân sự ghi nhận vắng từ phút 25 sau giờ đã xác nhận. Hệ thống phát bản tin 07:30, quét mỗi năm phút trong cửa sổ 15 phút trước giờ hẹn và hỗ trợ Web Push. Khách có thể xem, đổi, hủy, sử dụng điểm và yêu cầu xóa tài khoản theo điều kiện.

[Phạm vi, AC, RTM](report/SRS_RTM.md) · [Nhu cầu và cải tiến](report/User_Feedback.md) · [Phiếu nhu cầu ban đầu](report/Survey_Data.csv)

## 3. Kiến trúc và công nghệ

React 19 và Vite 8 phục vụ UI và PWA. Supabase cung cấp Auth, PostgreSQL, RLS và PostgREST. Edge Functions dùng Deno. Cron tạo thông báo, webhook chuyển sự kiện INSERT cho hàm gửi Web Push. Xem [ADR và hướng dẫn kiểm tra](report/Architecture_ADR.md), [OpenAPI](report/openapi.json), [thử API](report/API_Test_Report.md) và [mã nguồn](src).

## 4. Cài đặt và cách sử dụng

Từ thư mục nhóm, mở PowerShell với Node.js 24 và npm. Làm việc trên một Supabase thử riêng, không dùng dữ liệu khách thật.

```powershell
Set-Location src
npm ci
if (-not (Test-Path .env.local)) { Copy-Item env.example .env.local }
```

Chỉ tạo .env.local lần đầu. Điền VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY của dự án thử. Giữ khóa máy chủ ngoài trình duyệt và Git. Đối chiếu cấu hình đăng ký của Supabase với REQUIRE_OTP đang tắt trong [config.js](src/src/config.js).

1. Trên database mới, chạy [setup.sql](src/supabase/setup.sql) rồi phase2.sql đến phase8.sql **theo số thứ tự** trong [supabase](src/supabase). Bỏ qua phase5_cron.sql và sample.sql trong lượt này. Không chạy lại chuỗi này trên dự án đang dùng.
2. Bật Cron. Dùng phase5_cron.sql đúng một lần cho bản tin 07:30 Việt Nam, rồi phase9.sql cho nhắc hẹn và ngưỡng ghi vắng. Kiểm tra ngoc-dieu-0730 và ngoc-dieu-15m. Tạo tài khoản giả từ app rồi gán quyền quản trị cho đúng tài khoản thử theo chú thích cuối setup.sql.
3. Triển khai [delete-account](src/supabase/functions/delete-account/index.ts) có kiểm tra phiên và [send-notification](src/supabase/functions/send-notification/index.ts) với khóa webhook theo [cấu hình](src/supabase/config.toml). Dùng mã hàm của gói này. Xem [cách cấu hình PWA](src/supabase/SETUP_PWA.md). Cấu hình VAPID và PUSH_HOOK_TOKEN ở máy chủ, webhook INSERT của notifications, timeout theo giới hạn dashboard. Không chạy lại phase7 sau phase9. Dùng địa chỉ quản trị hợp lệ của môi trường thử cho VAPID_SUBJECT.
4. Chạy các lệnh sau trong thư mục có package.json. Để thử trên điện thoại cần HTTPS, cài PWA và cấp quyền thông báo cho đúng tài khoản.

```powershell
npm run lint
npm run build
node --test tests/pwa.test.mjs
node tests/api_contract.mjs
npm run dev
```

Kiểm thử máy chủ, độ bao phủ và PostgreSQL có hướng dẫn [tại đây](report/Architecture_ADR.md). [Kết quả KT01–35](report/Test_Report_v1.md) · [Log kiểm chứng](report/evidence) · [D1 gửi yêu cầu, D2 kiểm tra sức chứa, D3 đổi và hủy](report/Demo_Scenarios.md). Báo cáo bảo mật tuần 13 được giữ để đối chiếu với bản cuối. Dùng các lệnh và phạm vi đo trong bản cuối khi tái lập.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Công việc và vai trò theo phạm vi | Mốc kiểm tra |
|---|---|---|
| 11 | BA cùng FE đối chiếu MVP | Xem [tài liệu vòng đời](report/SDLC.md) và liên kết FR với thao tác |
| 12 | Kiểm thử luồng đặt và quản lý lịch | Báo cáo tuần, rà lại khả năng tái lập trên bản chốt |
| 13 | Rà quyền dữ liệu và AI | Đối chiếu RLS, thay đổi SQL và nhật ký sử dụng công cụ |
| 14 | Cả nhóm rà giao diện, giới hạn và thông báo | Kiểm tra 4 chỗ, đổi giờ và tin đầu ngày |
| 15 | BA, FE, BE tổng hợp minh chứng | Kiểm tra phiên bản SQL 1–9, kịch bản, log, slide và quyền truy cập |

**Kết quả đối chiếu tuần 15.** [Kiểm tra cấu trúc trên PR #65](https://github.com/fossbk-spec/ktpmud-project/pull/65/checks) phải chạy lại sau mỗi lần nộp. Log npm ci là bằng chứng cài gói. Nhóm kiểm tra sản phẩm cục bộ và chưa có bằng chứng về pipeline kiểm thử ứng dụng tự động trên GitHub.

## 6. Nhóm và tuân thủ

Mã thành viên theo [submission.json](submission.json) gồm 173820_n11_tv1 (BA), 173820_n11_tv2 (BE) và 173820_n11_tv3 (FE). Xem [phân công và trạng thái xác nhận](PHAN_CONG.md), [sử dụng AI](AI_USAGE.md). Bản công khai dùng mã thành viên, thông tin liên hệ và hồ sơ bác sĩ minh họa. Hai chân dung gốc được thay bằng ảnh không gian trong bản nộp. Các thay đổi này không tác động tới quy tắc đặt lịch. Chỉ dùng dữ liệu giả trên môi trường thử.

## Đã làm/Chưa làm

| Trạng thái | Nội dung |
|---|---|
| Đã làm | Mã nguồn, schema và migration, API, sơ đồ, kiểm thử cục bộ, đánh giá kỹ thuật, phân tích nhu cầu và 18 phiếu trải nghiệm, báo cáo, slide và [đánh giá chéo N24](report/ReviewCheo_N24.md) |
| Chưa làm hoặc chưa đủ chứng cứ | Lịch theo thời lượng và từng bác sĩ, đo tỷ lệ hoàn thành và thời gian thực hiện trên bản tháng 12, kiểm chứng HTTP trên máy chủ thử, diễn tập khôi phục và đo độ bao phủ toàn ứng dụng |
| Ngoài phạm vi | Bệnh án điện tử, thanh toán trực tuyến và đồng bộ tự động phần mềm khác |
