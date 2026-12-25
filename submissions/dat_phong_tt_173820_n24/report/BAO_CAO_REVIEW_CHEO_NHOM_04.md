# BÁO CÁO REVIEW CHÉO

## NHÓM 04 – SOCCER BOOKER (CS-18)

| **Học phần** | Kỹ thuật Phần mềm Ứng dụng (ET3260) – Lớp 173820 |
|---|---|
| **Nhóm** | Nhóm 04 (173820_n04) |
| **Đề tài** | Soccer Booker – Hệ thống đặt sân bóng đá trực tuyến |
| **Pull Request** | PR #78 – [https://github.com/fossbk-spec/ktpmud-project/pull/78](https://github.com/fossbk-spec/ktpmud-project/pull/78) |
| **Nhánh** | `votandat-K69HUST:submit/dat_san_bong_da-173820_n04` |
| **Commit đối chiếu** | `196e49823b020e0f683d00e0034eeb2dc5c1618a` |
| **Ngày review** | 20/12/2026 |

# 1. Đánh giá tổng quan theo 4 nhóm tiêu chí môn học

## 1.1. Cấu trúc nộp bài & Tuân thủ quy định

- **`submission.json`:** PR có thông tin đúng đề tài CS-18, slug `dat_san_bong_da`, nhóm `173820_n04`. Tại commit cuối `196e498`, nhóm đã thực hiện loại bỏ MSSV khỏi `submission.json` và repo, chuyển sang mã thành viên ẩn danh `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`.

- **`README.md`:** Có các nội dung giới thiệu sản phẩm, phạm vi MVP, kiến trúc, công nghệ, hướng dẫn chạy, tài khoản demo và liên kết minh chứng. Phân biệt chế độ Static SPA sử dụng `localMockAdapter`/`localStorage` với chế độ Full-Stack sử dụng Vercel và Neon PostgreSQL.

- **Tài liệu báo cáo:** Có `ADR.md`, `ERD_Data_Dictionary.md`, `RTM.md`, `Security_Performance_AI_Report.md`, `Survey_Report_Anonymized.md`, `Test_Report_v1.md`, `openapi.yaml`, `test_plan.md`, báo cáo cuối kỳ và hướng dẫn sử dụng.

- **Dung lượng & quyền riêng tư:** README công bố báo cáo DOCX khoảng 3,06 MB, slide PDF khoảng 5,55 MB và PPTX khoảng 9,28 MB, đều dưới giới hạn 10 MB. Báo cáo bảo mật khai báo dữ liệu tài khoản, số điện thoại và dữ liệu sân mẫu là synthetic, không sử dụng dữ liệu cá nhân thật.

- **CI:** PR có bình luận tự động xác nhận bài nộp hợp lệ về cấu trúc tại commit `196e498`.

- **Tồn đọng:** Báo cáo kiểm thử và báo cáo bảo mật chưa đồng bộ hoàn toàn về số lượng test và thời điểm đo. Cần cập nhật tài liệu chi tiết để phản ánh nhất quán trạng thái bản cuối.

## 1.2. Sản phẩm & Chức năng MVP

- **Phạm vi MVP:** Soccer Booker giải quyết bài toán tìm kiếm và đặt sân bóng đá trực tuyến, phục vụ hai vai trò CLIENT và PITCH_OWNER.

- **Các chức năng chính:** đăng ký, đăng nhập, quản lý hồ sơ và đổi mật khẩu; tìm kiếm 10 cụm sân tại Hà Nội, lọc theo khu vực và bản đồ GPS; đặt sân theo 6 khung giờ, giữ chỗ 4 giờ và kiểm soát đặt trùng; cổng chủ sân quản lý sân, giá, dịch vụ, lịch đặt, duyệt cọc và doanh thu; module ghép kèo giao hữu, đánh giá và bình luận.

- **Triển khai trực tuyến:** README cung cấp hai phiên bản gồm Static SPA trên GitHub Pages và Full-Stack trên Vercel + Neon PostgreSQL, có API Health riêng.

- **Video demo:** README cung cấp video Google Drive dài 5 phút 21 giây, được mô tả là trình diễn luồng tìm sân, đặt sân, giữ chỗ, chủ sân duyệt cọc và chốt hóa đơn. Nội dung video chưa được xác minh độc lập trong lần review này.

- **Thanh toán:** Nhóm công khai giới hạn MVP: chưa tích hợp cổng thanh toán ngân hàng/VNPay thực tế; hiện sử dụng quy trình báo chuyển khoản và xác nhận cọc thủ công.

- **Đánh giá:** Phạm vi sản phẩm tương đối rộng, có phân biệt rõ các chế độ dữ liệu và giới hạn triển khai, tránh tuyên bố thanh toán tự động khi chưa thực hiện.

## 1.3. Kiến trúc, CSDL/ERD, API & Kiểm thử

- **Kiến trúc:** Frontend sử dụng React 19, TypeScript 5, Vite 8; backend sử dụng Node.js 20, Express 4 và PostgreSQL. Kiến trúc chia frontend và backend thành các module chức năng riêng.

- **Hai chế độ hoạt động:** `VITE_USE_MOCK_DB=true` sử dụng `localMockAdapter` và `localStorage`; `VITE_USE_MOCK_DB=false` kết nối backend PostgreSQL trên Neon.

- **CSDL:** Có bộ migration SQL từ V1 đến V10. Schema V1 thiết kế các bảng `users`, `roles`, `pitch_complexes`, `pitches`, `time_slots`, `bookings`, `booking_status_history`, `financial_entries` và các bảng liên quan.

- **Chống đặt trùng:** Sử dụng partial unique index `uq_booking_reserved_slot` trên `(pitch_id, booking_date, time_slot_id)`, giới hạn các trạng thái đặt sân đang giữ chỗ hoặc đã xác nhận. Đây là biện pháp bảo vệ toàn vẹn dữ liệu ngay tại tầng PostgreSQL.

- **Giao dịch:** API tạo booking sử dụng `withTransaction()` với mức cô lập `REPEATABLE READ`; kiểm tra sân, khung giờ hoạt động, khung giờ bị khóa và tạo đơn giữ chỗ 4 giờ.

- **API:** Có `openapi.yaml`, các router riêng cho xác thực, người dùng, sân bóng, đặt sân, chủ sân, doanh thu, đánh giá, bình luận và ghép kèo.

- **Kiểm thử:** Báo cáo bản cuối công bố 221/221 test PASS, gồm 212 FE tests và 9 BE tests. Tuy nhiên, bảng kết quả chi tiết trong `Test_Report_v1.md` vẫn ghi 198/198 FE tests; báo cáo bảo mật có phần kết quả đo ngày 02/12 ghi 202/202 test. Chưa có bảng kết quả chi tiết tương ứng với toàn bộ 212 FE và 9 BE tests trong tài liệu kiểm thử được đối chiếu.

- **Đánh giá:** Nền tảng kiến trúc và thiết kế CSDL tốt. Cần cải thiện khả năng truy vết từ kết quả test tổng quan tới log chạy và từng nhóm test cụ thể.

## 1.4. Bảo mật, Hiệu năng & Minh bạch AI

- **Xác thực và phân quyền:** Có middleware `requireAuth`, `requireRole`; JWT được sử dụng để xác định người dùng và vai trò.

- **Chống IDOR:** Báo cáo bảo mật mô tả việc kiểm tra `ownerUserId`, giới hạn quyền truy cập dữ liệu sân, đơn đặt sân và bài ghép kèo theo chủ sở hữu.

- **Kiểm tra dữ liệu đầu vào:** Sử dụng Zod Schema để kiểm tra thông tin tài khoản, giá sân, dịch vụ, nội dung bài ghép kèo và số điện thoại.

- **XSS:** Báo cáo bảo mật công bố không sử dụng `dangerouslySetInnerHTML`, `eval()`, `outerHTML`, `document.write` và `innerHTML` trong mã production.

- **Quản lý secret:** Báo cáo khai báo không có file `.env` thật hoặc khóa bí mật được đưa vào gói nộp. Tuy nhiên, kiểm tra `src/demo_backend/src/middleware/auth.js:3` phát hiện JWT có khóa dự phòng viết cứng. Đây là điểm cần khắc phục.

- **CORS:** `src/demo_backend/src/app.js:17–27` cho phép mọi origin khi biến môi trường không được cấu hình hoặc có giá trị `*`. Cần giới hạn origin cụ thể.

- **Hiệu năng:** Báo cáo ghi nhận áp dụng React.lazy, Suspense, code-splitting, lazy-load bản đồ Leaflet và chuẩn hóa ngày theo múi giờ Việt Nam. Có số liệu tối ưu API availability từ 2396 ms xuống 636 ms trên môi trường sin1.

- **Minh bạch AI:** Báo cáo nêu các rủi ro AI tạo ra như bỏ sót kiểm tra quyền sở hữu IDOR, xử lý Blob trong FormData và lỗi múi giờ. Nhóm mô tả cách phát hiện và khắc phục thông qua kiểm thử thực tế.

# 2. Điểm mạnh nổi bật của Nhóm 04 (5 điểm kèm bằng chứng)

1. **Thiết kế kiến trúc hai chế độ dữ liệu linh hoạt.** Hệ thống hỗ trợ Static SPA với `localMockAdapter` và Full-Stack với Express + Neon PostgreSQL. Điều này cho phép demo giao diện ngay cả khi không có backend, đồng thời vẫn có kiến trúc triển khai thực tế.

   **Bằng chứng:** `README.md`, mục 3; `src/frontend`; `src/demo_backend`.

2. **Thiết kế CSDL có cơ chế chống đặt trùng ở tầng database.** Partial unique index `uq_booking_reserved_slot` giới hạn một đơn đặt sân đang hoạt động trên mỗi sân, ngày và khung giờ. API tạo booking còn sử dụng transaction `REPEATABLE READ`.

   **Bằng chứng:** `src/demo_backend/sql/V1__soccer_booker_demo_schema.sql:239–242`; `src/demo_backend/src/routes/bookings.routes.js:25–119`.

3. **Có phân quyền và kiểm soát quyền sở hữu dữ liệu.** Nhóm phân biệt CLIENT và PITCH_OWNER, có kiểm tra quyền truy cập đơn đặt sân theo người đặt hoặc chủ sân, đồng thời báo cáo đã kiểm thử các trường hợp truy cập chéo giữa các chủ sân.

   **Bằng chứng:** `src/demo_backend/src/middleware/auth.js:38–64`; `report/Security_Performance_AI_Report.md`, mục 1.1.

4. **Bộ kiểm thử có phạm vi nghiệp vụ tương đối rộng.** Có kiểm thử các luồng đặt sân, giữ chỗ 4 giờ, hủy, đổi lịch, duyệt cọc, chốt hóa đơn, quản lý dịch vụ và ghép kèo. Báo cáo bản cuối công bố 221 test PASS.

   **Bằng chứng:** `report/Test_Report_v1.md`, mục 2 và 3; `src/demo_backend/tests/` và các test frontend.

5. **Hồ sơ kỹ thuật và minh bạch AI tương đối đầy đủ.** Nhóm chuẩn bị ERD, API Specification, RTM, ADR, khảo sát, báo cáo bảo mật, hiệu năng và AI_USAGE. Nhóm có ghi nhận các lỗi do AI đề xuất và cách kiểm chứng, sửa lỗi.

   **Bằng chứng:** `AI_USAGE.md`; `report/Security_Performance_AI_Report.md`; `report/ERD_Data_Dictionary.md`; `report/RTM.md`.

# 3. Góp ý cải thiện chi tiết (Phân mức P0 / P1 / P2)

| **Mức** | **Vấn đề phát hiện & bằng chứng** | **Đề xuất khắc phục cụ thể** |
|---|---|---|
| **P1** | JWT có khóa bí mật dự phòng viết cứng. Bằng chứng: `src/demo_backend/src/middleware/auth.js:3` khai báo `process.env.JWT_SECRET \|\| "soccer-booker-demo-secret-key-2026"`. Nếu môi trường triển khai thiếu `JWT_SECRET`, ứng dụng vẫn ký và xác thực token bằng khóa mặc định đã biết. | Bỏ hoàn toàn khóa mặc định. Bắt buộc cấu hình `JWT_SECRET` từ biến môi trường; ứng dụng cần dừng khởi động hoặc báo lỗi cấu hình nếu thiếu. Nếu khóa mặc định đã từng được dùng trên môi trường công khai, cần thay khóa và vô hiệu hóa các phiên token cũ. |
| **P1** | CORS mặc định cho phép mọi origin. Bằng chứng: `src/demo_backend/src/app.js:17–27` đặt `corsOriginOption = true` khi `CORS_ORIGIN` không có hoặc bằng `*`, đồng thời bật `credentials: true`. | Đổi sang allowlist cụ thể gồm domain frontend production và localhost chỉ trong môi trường development. Không dùng `true` làm mặc định khi thiếu biến môi trường. Kiểm tra preflight và request có credentials sau khi thay đổi. |
| **P1** | Số liệu kiểm thử giữa các tài liệu chưa đồng nhất: README và phần đầu `Test_Report_v1.md` công bố 221/221 (212 FE + 9 BE), nhưng bảng mục 2 vẫn ghi 198/198. Báo cáo bảo mật mục 2.2 ghi 202/202 tại ngày 02/12. | Cập nhật bảng kiểm thử chi tiết theo bản cuối: số file, số test FE, số test BE, kết quả PASS/FAIL và thời gian chạy. Tách rõ số liệu lịch sử 198, 202 với số liệu bản cuối 221. Đính kèm log chạy thực tế tương ứng. |
| **P1** | Chưa có bằng chứng kiểm thử độc lập đầy đủ cho chế độ Live DB trong báo cáo test: phần phương pháp của `Test_Report_v1.md` ghi môi trường `VITE_USE_MOCK_DB=true`, sử dụng `localMockAdapter`/`localStorage`, trong khi sản phẩm cuối còn có backend PostgreSQL. Báo cáo có 9 BE tests nhưng chưa có bảng chi tiết tương ứng trong tài liệu được đối chiếu. | Bổ sung test report riêng cho backend Live DB, mô tả môi trường PostgreSQL, migration, API, xác thực, phân quyền, tranh chấp đặt sân và các trường hợp lỗi. Phân biệt test mock với test tích hợp database thật. |
| **P2** | Phần tồn đọng trong Test Report chưa cập nhật theo sản phẩm cuối: `report/Test_Report_v1.md:60–67` vẫn mô tả giới hạn Zero-DB và một số kế hoạch Tuần 14 như bổ sung đổi mật khẩu, khóa slot, trong khi README bản cuối công bố đã có chế độ Live DB và các chức năng này. | Chuyển các nội dung đã hoàn thành thành lịch sử thay đổi hoặc xóa khỏi danh sách tồn đọng. Chỉ giữ những hạng mục thực sự chưa triển khai. |
| **P2** | Số liệu hiệu năng chưa có mốc đo bản cuối đồng bộ: `Security_Performance_AI_Report.md:35–45` vẫn sử dụng số liệu đo ngày 02/12, trong đó có 202 test, trong khi phần đầu báo cáo đã cập nhật tới 16/12 với 221 test và tối ưu availability. | Ghi rõ số liệu ngày 02/12 là baseline. Bổ sung bảng đo trước/sau tối ưu, thời điểm đo, môi trường, số lần thử và kết quả bản cuối. |
| **P2** | Cần bổ sung kiểm thử biên cho luồng đặt sân và thời gian giữ chỗ: nên thể hiện rõ các trường hợp hai request đồng thời, đơn hết hạn đúng thời điểm, chủ sân khóa slot trong lúc khách đặt và đổi lịch sang slot đã có người giữ. | Bổ sung các test case tích hợp trực tiếp trên PostgreSQL cho các trường hợp trên; xác minh unique index và transaction hoạt động đúng khi có tranh chấp. |
| **P2** | Cần làm rõ mức độ hoàn thiện của chức năng thanh toán: hệ thống sử dụng báo chuyển khoản và chủ sân xác nhận thủ công, chưa tích hợp cổng thanh toán tự động. | Giữ rõ trạng thái “đã làm/giả lập/ngoài phạm vi” trong README và slide. Không mô tả tính năng này là thanh toán tự động. |

# 4. Kết luận

Bài nộp PR #78 của Nhóm 04 (173820_n04) có chất lượng kỹ thuật khá tốt, thể hiện qua kiến trúc frontend/backend tách biệt, khả năng vận hành hai chế độ dữ liệu, thiết kế CSDL PostgreSQL có partial unique index chống đặt trùng, phân quyền theo vai trò và chủ sở hữu dữ liệu, cùng bộ hồ sơ SDLC tương đối đầy đủ.

Những điểm mạnh đáng ghi nhận nhất là cơ chế chống đặt trùng ở tầng database, việc xây dựng luồng đặt sân và quản lý sân tương đối hoàn chỉnh, cùng sự đầu tư vào kiểm thử và báo cáo minh bạch AI.

Tuy nhiên, cần ưu tiên khắc phục hai vấn đề bảo mật P1 là khóa JWT mặc định và CORS cho phép mọi origin. Đồng thời, nhóm cần đồng bộ số liệu kiểm thử giữa README, Test Report và Security Report, cũng như bổ sung minh chứng kiểm thử backend trên PostgreSQL thật để tăng độ tin cậy của kết quả công bố.

Các vấn đề P2 chủ yếu liên quan đến tính nhất quán tài liệu, cập nhật số liệu hiệu năng và mở rộng kiểm thử các tình huống biên.

**Đánh giá chung:** Nhóm 04 có nền tảng sản phẩm và hồ sơ kỹ thuật tốt, mức độ đầu tư đáng ghi nhận. Nếu xử lý đầy đủ các vấn đề bảo mật và đồng bộ tài liệu nêu trên, bài nộp sẽ có độ hoàn thiện và khả năng kiểm chứng cao hơn đáng kể.

# 5. Nguồn đối chiếu & phạm vi xác minh

- **Pull Request #78:** [https://github.com/fossbk-spec/ktpmud-project/pull/78](https://github.com/fossbk-spec/ktpmud-project/pull/78)
- **README:** `submissions/dat_san_bong_da_173820_n04/README.md`
- **Test Report:** `report/Test_Report_v1.md`
- **Security Report:** `report/Security_Performance_AI_Report.md`
- **JWT Middleware:** `src/demo_backend/src/middleware/auth.js`
- **CORS Configuration:** `src/demo_backend/src/app.js`
- **Booking API:** `src/demo_backend/src/routes/bookings.routes.js`
- **Database Schema:** `src/demo_backend/sql/V1__soccer_booker_demo_schema.sql`

**Phạm vi xác minh:** Đối chiếu tài liệu và mã nguồn hiển thị công khai trên nhánh PR tại commit `196e498`. Chưa chạy lại toàn bộ test, chưa thực hiện penetration test và chưa xác minh độc lập video/demo trực tuyến. File ZIP tải lên trong cuộc trao đổi không chứa thư mục bài nộp `submissions/dat_san_bong_da_173820_n04/`, nên không được sử dụng làm căn cứ kiểm thử cục bộ.