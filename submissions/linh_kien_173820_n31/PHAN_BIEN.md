# PHẢN BIỆN BÀI NỘP CUỐI KỲ – COMPONENT LAB

- **Nhóm:** 173820_n31
- **Case study:** CS-23 – Website bán linh kiện điện tử
- **Pull Request:** [fossbk-spec/ktpmud-project#89][pr]
- **Nhánh nộp:** `submit/linh_kien-173820_n31`
- **Phiên bản bài nộp dùng để đối chiếu:** [f57fc906853f7827f97439c70a34d9300d53c269][commit]

Các liên kết minh chứng dưới đây trỏ tới phiên bản mã nguồn và hồ sơ đã nộp trong PR #89, nhằm bảo đảm khả năng truy vết.

## Câu 1. Chọn một yêu cầu chức năng quan trọng và truy vết đặc tả → mã nguồn → test → demo trong PR

**Yêu cầu được chọn: FR07 – Đặt hàng COD và giữ tồn kho.**

Đây là chức năng quan trọng vì liên kết quá trình mua hàng của khách với quản lý kho của cửa hàng. Khi đặt hàng, hệ thống phải kiểm tra lại giá và lượng tồn khả dụng, lưu giá tại thời điểm đặt, tạo đơn ở trạng thái chờ xác nhận và giữ hàng nhưng chưa trừ tồn vật lý. Việc đặt lại cùng một yêu cầu không được tạo thêm đơn hoặc giữ hàng nhiều lần. Tồn khả dụng được tính bằng tồn vật lý trừ lượng hàng đã giữ.

### Bảng truy vết

| Giai đoạn | Nội dung đối chiếu | Minh chứng trong PR #89 |
| --- | --- | --- |
| Đặc tả | FR07, UC11 và UC32: đặt hàng, kiểm tra giá/tồn, lưu giá, giao dịch và mã yêu cầu chống trùng. | [SRS – Điều kiện nghiệp vụ quan trọng][srs]; [TRACEABILITY – dòng FR 07 / UC 11,32][rtm] |
| Mã nguồn API | Khách hàng gửi yêu cầu tới `POST /api/action/order.create`; lớp API chuyển nghiệp vụ vào giao dịch cơ sở dữ liệu. | [src/server/app.js, dòng 141–150][api] |
| Mã nguồn nghiệp vụ | `order.create` kiểm tra quyền khách hàng, `request_key`, giỏ hàng, tồn khả dụng và tổng tiền; lưu thông tin dòng hàng cùng giá hiện hành, tạo đơn có lịch sử trạng thái `pending`, xóa giỏ và ghi audit. Nếu giá thay đổi hoặc không đủ tồn, từ chối yêu cầu. | [src/server/service.js, dòng 302–375][order]; [cách tính tồn và lượng giữ, dòng 59–66][balances] |
| Kiểm thử | TC05 xác nhận đặt đơn giữ hàng nhưng không giảm tồn vật lý; TC06 xác nhận gửi lại yêu cầu ba lần trả về cùng mã đơn; TC07 xác nhận giá đã lưu không đổi và từ chối đặt với giá cũ; TC20 kiểm tra tranh chấp đơn vị hàng cuối. | [TC05–TC07, business.test.js dòng 122–161][tests]; [TC20, business.test.js dòng 345–376][race]; [TEST_REPORT – kết quả bổ sung 20/12/2026][report] |
| Demo | Kịch bản E2E-01: khách chọn linh kiện, thêm giỏ, đặt COD và theo dõi đơn chờ xác nhận; cửa hàng tiếp tục xử lý đơn. | [TEST_REPORT – mục 4.1, bước 2–3][e2e]; [ảnh giỏ hàng][cart]; [ảnh đơn ĐH-00006 chờ xác nhận][pending]; [README – hướng dẫn và video demo][readme]; [video demo][video] |

**Kết quả:** Bằng chứng kiểm thử ngày 20/12/2026 ghi nhận TC05, TC06, TC07 và TC20 đều PASS. Ảnh E2E minh họa giỏ hàng và đơn ở trạng thái chờ xác nhận. Ảnh giao diện minh họa luồng sử dụng; việc xác nhận lượng giữ, giá snapshot và tính chống trùng dựa trên các assertion trong mã kiểm thử, không chỉ dựa trên ảnh. [Log chi tiết][log1] và [ảnh tổng hợp][log2].

## Câu 2. Trường hợp biên/lỗi nào nhóm xử lý khó nhất và minh chứng bằng test/video ở đâu?

**Trường hợp nhóm chọn: nhiều khách hàng đồng thời đặt mua đơn vị linh kiện cuối cùng (TC20).**

Nếu hai yêu cầu cùng đọc được tồn khả dụng bằng 1 rồi cùng tạo đơn, hệ thống có thể bán vượt tồn mặc dù kiểm tra tồn ở từng yêu cầu riêng lẻ. Điểm khó là phải bảo đảm kiểm tra tồn và tạo đơn trong một giao dịch, không để yêu cầu khác thay đổi trạng thái kho xen giữa hai bước.

### Cách nhóm xử lý

1. Hệ thống xác định lượng giữ từ các đơn ở trạng thái `pending` hoặc `confirmed`; tồn khả dụng = tồn vật lý − lượng giữ. [service.js, dòng 59–66][balances].
2. API thực hiện nghiệp vụ trong transaction. Adapter PostgreSQL dùng khóa giao dịch `pg_advisory_xact_lock(310031)`; adapter PGlite dùng cơ chế transaction của PGlite. [app.js, dòng 141–150][api]; [db.js, dòng 16–39][db].
3. Trước khi tạo đơn, `order.create` đọc lại cân đối tồn; nếu tồn khả dụng nhỏ hơn số lượng yêu cầu, trả lỗi nghiệp vụ 409. Đơn thành công giữ hàng thông qua trạng thái đơn và các dòng hàng, không trừ tồn vật lý tại bước đặt. [service.js, dòng 328–375][order-stock].

### Kiểm chứng

| Nội dung | Giá trị / Kết quả |
| --- | --- |
| Thiết lập | Dùng phiếu điều chỉnh để đưa tồn vật lý của sản phẩm kiểm thử về 1; tạo 20 khách hàng giả lập, mỗi giỏ có 1 đơn vị. |
| Thực hiện | Gọi 20 yêu cầu đặt hàng thông qua `Promise.allSettled`, với mã yêu cầu khác nhau. |
| Kỳ vọng | Chỉ 1 yêu cầu thành công; tồn khả dụng sau đó bằng 0. |
| Kết quả ghi nhận | TC20 PASS; 1/20 yêu cầu hoàn thành thành công, 19/20 không thành công; tồn khả dụng bằng 0. |

**Minh chứng trực tiếp:** [TC20 – business.test.js, dòng 345–376][race], đặc biệt hai assertion tại [dòng 374–375][race-assert]. [Ảnh log TC20][log1]; [TEST_REPORT – mục 3.2 và kết quả bổ sung][report].

Kiểm thử này chứng minh hai điều kiện được assertion kiểm tra trong môi trường chạy test: chỉ một yêu cầu thành công và không còn hàng khả dụng. Test không xác nhận riêng mã HTTP của từng yêu cầu thất bại và không thay thế kiểm thử tải trên môi trường triển khai. Nhóm không dùng video demo thông thường làm minh chứng thay cho ca tranh chấp đồng thời.

## Câu 3. Phần AI hỗ trợ trong bài nộp: chỉ một nội dung cụ thể và cách nhóm kiểm chứng lại trước khi nộp

**Nội dung cụ thể:** Nhóm sử dụng ChatGPT để hỗ trợ trình bày phần tổng hợp kết quả kiểm thử của báo cáo (bảng số ca thành công/thất bại và phân nhóm chức năng), dựa trên ảnh log chạy `npm test` do nhóm cung cấp. AI hỗ trợ diễn đạt và tổ chức thông tin, không thay thế việc thực thi kiểm thử và không tạo số liệu kết quả.

**Cách kiểm chứng trước khi nộp:**

1. Nhóm trực tiếp chạy `npm test` trên máy Windows ngày 20/12/2026 bằng Node.js Test Runner, lưu lại ảnh kết quả. [TEST_REPORT – môi trường và kết quả bổ sung][report]; [ảnh log chi tiết][log1]; [ảnh tổng hợp][log2].
2. Đối chiếu tên và mục đích của ca kiểm thử với mã nguồn trong [business.test.js][business-test]. Ví dụ, nhóm đặt hàng và giữ tồn kho tương ứng các ca 05–07 và 20, có assertion cụ thể và được ghi nhận PASS.
3. Đối chiếu bảng tổng hợp với dòng thống kê cuối log: 31 test, 31 pass, 0 fail, 0 skipped; thời gian 19.066,8439 ms (làm tròn 19,07 giây). Chỉ ghi tỷ lệ đạt 100% đối với 31 ca đã chạy; không suy diễn đây là độ bao phủ mã nguồn 100%, kết quả kiểm thử tải hoặc xác nhận tất cả chức năng đều hoàn hảo.
4. Công khai phạm vi hỗ trợ và trách nhiệm kiểm chứng của nhóm trong [AI_USAGE.md][ai]. Nhóm chịu trách nhiệm về nội dung cuối cùng; AI không phải là chức năng tích hợp vào sản phẩm.

**Minh chứng:** [AI_USAGE.md, mục 1–3][ai] (AI hỗ trợ tài liệu/kiểm thử và trách nhiệm kiểm chứng); [TEST_REPORT.md, phần kết quả kiểm thử bổ sung][report] (bảng kết quả); [hai ảnh log đã nộp: chi tiết][log1] và [tổng hợp][log2] (số liệu thực tế).

---

Nhóm chịu trách nhiệm về các câu trả lời và minh chứng trên. Tệp phản biện không chứa MSSV, thông tin liên hệ cá nhân, mật khẩu hoặc khóa API.

[pr]: https://github.com/fossbk-spec/ktpmud-project/pull/89
[commit]: https://github.com/fossbk-spec/ktpmud-project/pull/89/commits/f57fc906853f7827f97439c70a34d9300d53c269
[video]: https://youtu.be/wWhzb2p8-Rg
[srs]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/SRS.md
[rtm]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/docs/TRACEABILITY.md
[api]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/server/app.js#L141-L150
[order]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/server/service.js#L302-L375
[balances]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/server/service.js#L59-L66
[tests]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/tests/business.test.js#L122-L161
[race]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/tests/business.test.js#L345-L376
[report]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/TEST_REPORT.md#kết-quả-kiểm-thử-bổ-sung-ngày-20122026
[e2e]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/TEST_REPORT.md#41-kịch-bản-e2e-01--mua-linh-kiện-và-xử-lý-đơn-hàng-thủ-công
[cart]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/evidence/e2e-01-cart-redacted.png
[pending]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/evidence/e2e-01-order-pending-redacted.png
[readme]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/README.md
[log1]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/Test_Result_01.png.webp
[log2]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/report/Test_Result_02.png.webp
[db]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/server/db.js#L16-L39
[order-stock]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/server/service.js#L328-L375
[race-assert]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/tests/business.test.js#L374-L375
[business-test]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/src/tests/business.test.js
[ai]: https://github.com/tranlam592006-beep/ktpmud-project/blob/f57fc906853f7827f97439c70a34d9300d53c269/submissions/linh_kien_173820_n31/AI_USAGE.md
