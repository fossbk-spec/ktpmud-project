# Phản biện cuối kỳ – An Tâm v1.0, nhóm N01

Nhóm dùng commit [`1599a9be1ad959c5c1a46a23ade263ab5ff932f4`][ban-nop] của [PR #92][pr] để chấm. Các đường dẫn dưới đây tính từ [thư mục nộp bài của N01][thu-muc] tại commit này.

## Câu 1

> **Câu hỏi:** Trong `report/` và `slides/` còn file tuần 6 lẫn với bản cuối kỳ: file nào là bản chính thức để chấm, và nhóm xác nhận các số liệu/kết quả trong bản chính thức khớp với mã nguồn trong PR bằng cách nào?

**Trả lời** *(Phụ trách chính: `173820_n01_tv3` — BA, Kiểm thử & Tài liệu)*

Nhóm đề nghị chấm hai tệp **[report/N01-Report.docx][bao-cao]** và **[slides/N01-Slide.pptx][slide]**, đúng theo [README, mục 1][readme]. Ở [commit `0e69016`][t15], nhóm thêm hai tệp này và xóa `report/BaoCao_Tuan6.docx`, `slides/Slide_Tuan6.pptx`, `slides/Slide_Tuan6_v2.pptx`. Ba tên cũ xuất hiện trong phần thay đổi của PR vì Git ghi nhận thao tác xóa. Có thể kiểm tra trực tiếp hai thư mục [report/][report-dir] và [slides/][slides-dir] tại bản chấm.

### Đối chiếu các kết quả chính

| Nội dung trong báo cáo và slide | Cách kiểm tra và kết quả |
| --- | --- |
| Kiểm thử tự động (mục 7.2, slide 76) | Lần chạy lại ngày 22/12/2026 với Node.js `v24.22.3` đạt **60/60 ca backend** và **36/36 ca frontend**, tổng **96/96**, không có ca lỗi hoặc bỏ qua. Kết quả khớp [báo cáo kiểm thử, mục 1][test]. [CI của PR][ci] xác nhận cấu trúc bài nộp. |
| Kiểm thử trên web (mục 7.2, slide 76) | [Biên bản ngày 04/12, TC1–TC9][e2e] ghi **9/9 kịch bản đạt**, **399/400 yêu cầu HTTP trả 2xx**. Một lần tải lại chi tiết đơn nháp sau khi xóa trả 404. Kịch bản xóa vẫn hoàn tất. |
| Hiệu năng (mục 7.2, slide 76) | [Phép đo tuần 13 trên 2.523 cữ][hieu-nang] ghi thời gian trung bình của `tickMedication()` từ **3,53 xuống 0,31 ms**, giảm **91,2%**. Đối chiếu [migration v4][index] và [`openDoses()`][open-doses] cho thấy nhóm đã lập chỉ mục trạng thái và giới hạn truy vấn vào các cữ `SCHEDULED` hoặc `PENDING`. |
| Khảo sát (mục 7.4, slide 80) | Tính lại cột đánh giá chung của [6 phiếu ẩn danh][csv] được `(9 + 10 + 10 + 9 + 9 + 9) / 6 = 9,33` trên 10. Đây là [đánh giá trải nghiệm của 6 sinh viên][khao-sat]. Mẫu này chưa cho phép kết luận về hiệu quả điều trị. |

Trước khi chạy lại, nhóm so sánh mã băm Git của các tệp cục bộ với [cây tệp tại `1599a9b`][cay-ma]. Cả 156 tệp thuộc `backend/`, `frontend/`, `shared/`, `scripts/` và hai tệp `package*.json` trong `src/` đều trùng khớp. Có thể tái lập từ thư mục gốc của kho tại commit này theo [README, mục 4][chay] và [các lệnh trong `package.json`][npm].

```sh
cd submissions/dai_thao_duong_173820_n01/src
npm run setup
npm test
node -p "require('./backend/src/drugs.json').length"
```

Lệnh cuối trả về `19828`, khớp số thuốc ở slide 66–67. [Độ phủ dòng 95,07% backend và 86,94% frontend][coverage] là số đo ngày 01/12 trên các mô-đun đã kiểm thử, chưa bao gồm kiểm thử DOM cho giao diện React. [Kết quả `npm audit` ngày 02/12][audit] ghi nhận 0 lỗ hổng sau khi nâng cấp gói `ws`. Các số liệu về độ phủ, bảo mật, hiệu năng và kiểm thử trên web được đối chiếu với biên bản từng đợt, chưa đo lại trong lần phản biện này.

## Câu 2

> **Câu hỏi:** Chọn một khẳng định quan trọng nhất trong báo cáo: chỉ rõ minh chứng trong PR (file, mục, kết quả chạy) và giải thích điều gì sẽ làm khẳng định đó sai.

**Trả lời** *(Phụ trách chính: `173820_n01_tv1` — Trưởng nhóm, Backend & Triển khai)*

Khi thiết bị đã ghép gửi đồng thời hai yêu cầu hợp lệ cho cùng một cữ đang mở và chưa được xác nhận, hệ thống chỉ ghi **một xác nhận gốc** cho `doseId` đó, với một yêu cầu trả HTTP `201` và yêu cầu còn lại trả HTTP `409`. Nhóm chọn [TC-28, mục 6.8, Bảng 35 của báo cáo][bao-cao] vì một lần bấm lặp không được tạo thêm một lần uống trong lịch sử.

1. **Cách thử.** [Ca TC-28 trong `api.test.js`][tc28] lấy một cữ sáng, dùng `Promise.all` gửi hai lệnh `POST /api/v1/doses/{doseId}/confirmations` bằng cùng phiên thiết bị, rồi đọc trực tiếp bảng `confirmations` theo `doseId`.
2. **Kết quả chạy lại.** Ca kiểm thử đạt cả hai điều kiện ở dòng 508–509. Hai phản hồi sau khi sắp xếp là `[201, 409]` và số bản ghi của cữ là `1`.
3. **Cơ chế.** [`recordConfirmation()`][ghi] kiểm tra `lastConfirmationId` và từ chối lần xác nhận lặp. Việc thêm xác nhận, cập nhật cữ và ghi nhật ký nằm trong [cùng giao dịch SQLite][giao-dich]. [Chỉ mục duy nhất `one_initial_confirmation`][unique] ràng buộc mỗi `doseId` có tối đa một bản ghi với `correctsConfirmationId` bằng `NULL`. Một bản đính chính hợp lệ tham chiếu bản ghi trước nên vẫn lưu được lịch sử.

Chạy riêng ca này từ thư mục `src/` bằng lệnh sau.

```sh
npm --prefix backend test -- --test-name-pattern="concurrent refresh and dose confirmation"
```

**Điều kiện bác bỏ.** Kết luận bị bác bỏ nếu số bản ghi xác nhận gốc (`correctsConfirmationId` bằng `NULL`) của cùng một `doseId` khác `1`, hoặc cặp mã phản hồi HTTP sau khi sắp xếp khác `[201, 409]`. [Môi trường thử][fixture] dùng một máy chủ và SQLite trong bộ nhớ. Phép thử chỉ xét những yêu cầu đã tới máy chủ. Khả năng gửi lại khi mất kết nối được xét riêng ở câu 3.1.

## Câu 3

> **Câu hỏi:** Từ nhận xét review chéo nhóm nhận được, nhóm đã sửa điểm nào, điểm nào không sửa và vì sao? Chỉ rõ commit tương ứng.

**Trả lời** *(Phụ trách chính: `173820_n01_tv2` — Frontend, UX/UI & Mobile; đối chiếu phần backend và tài liệu cùng `173820_n01_tv1`, `173820_n01_tv3`)*

[N37 đánh giá An Tâm][review] trên bản [`0b23932`][t14] ngày 20/12. **Bản chấm chưa có commit sửa mã, đặc tả API hay kiểm thử theo ba góp ý của N37.** Nhóm đã [đóng băng mã nguồn từ tuần 14][dong-bang] và phiếu review được ghi vào Git sau commit đóng gói hồ sơ cuối kỳ. Trong giai đoạn phản biện, nhóm giữ nguyên mã nguồn tại commit `1599a9b` để bảo đảm khả năng tái lập kết quả của bản nộp ngày 20/12. Nhóm đã kiểm chứng độc lập từng góp ý dưới đây và ghi nhận các hạng mục cần sửa vào kế hoạch sau `v1.0`.

[So sánh bản N37 xem với bản chấm][diff] cho thấy N01 chỉ có thêm hai commit. Ngày 20/12, theo giờ Việt Nam, [`0e69016`][t15] cập nhật hồ sơ lúc 22:04. N37 ghi phiếu review vào [`7498f88`][n37-commit] lúc 22:05. Đến 22:20, [`1599a9b`][ban-nop] chỉ sửa `CONTRIBUTIONS.md`. Các thay đổi dưới đây được phân biệt theo thời điểm để tránh tính phần đã làm từ trước thành kết quả sửa sau review.

### 3.1. Xác nhận rời hàng đợi khi máy chủ trả HTTP 503

**Chưa sửa.** Nhóm thử lại [`syncQueue()`][queue] với hai xác nhận chờ gửi theo thứ tự A, B và giả lập phản hồi bằng `fetch`. Khi mất kết nối lúc gửi A, cả A và B còn chờ. Khi A nhận HTTP 503 không kèm mã lỗi riêng và B thành công, ứng dụng báo một mục bị từ chối, một mục gửi thành công và hàng đợi trống. A sẽ không tự gửi lại. Kết quả khớp [thử nghiệm của N37, mục 3.1][n37-1].

Nguyên nhân là [lớp HTTP][http] tạo mã `HTTP_503`, còn [`isNetworkError()`][network] chỉ nhận `NETWORK_ERROR`. Nhóm ưu tiên sửa lỗi này vì mất một mục trong hàng đợi có thể khiến lịch sử thiếu một lần xác nhận. Khi thử lại cần giữ `takenAt` ban đầu, giới hạn số lần thử lại và đối chiếu trạng thái khi gặp `409 DOSE_ALREADY_CONFIRMED`. Tiêu chí kiểm tra là cho A gặp 503 một lần rồi phục hồi, sau đó xác minh A và B mỗi mục chỉ có một xác nhận gốc.

### 3.2. Kỳ báo cáo và hai API lấy danh sách, tải PDF

**Góp ý về kỳ báo cáo là đúng.** [Commit `0e4951a`][t13] chuyển lựa chọn 60 ngày thành 7 ngày ở [backend][ky-be] và [frontend][ky-fe]. [OpenAPI chính][openapi] vẫn cho phép `30, 60, 90`. Vì vậy, nhận định trên slide 83 rằng OpenAPI khớp mã nguồn chưa chính xác ở trường này. Khi rà soát mở rộng toàn bộ hồ sơ, nhóm ghi nhận thêm hai tài liệu phụ trợ là [Đặc tả API, dòng 246][api-doc] và [bản markdown hướng dẫn sử dụng, dòng 181][hdsd-md] cũng còn ghi kỳ `30, 60, 90` ngày. Nhóm giữ các kỳ `7, 30, 90` ngày theo slide 69–70 và [TC8][e2e], đồng thời đưa việc đồng bộ `periodDays` ở cả ba tài liệu trên cho khớp với [kiểm thử chấp nhận 7 ngày và từ chối 60 ngày][period-test] vào kế hoạch sau `v1.0`.

Về [hai thao tác GET mà N37 đề cập][n37-2], nhóm đã mô tả `GET /patients/{patientId}/reports` và `GET /reports/{reportId}/download` trong [OpenAPI mở rộng, dòng 306–340][get-api] từ [`040af5c`][t11]. Cần hợp nhất vào tài liệu chính để người tích hợp tìm thấy cả hai thao tác cùng với lệnh tạo báo cáo.

### 3.3. Phân biệt xử lý xong với tạo PDF thành công

**Đã có ca kiểm tra tải tệp, còn thiếu bước tự động đọc kỳ trong PDF.** N37 [nhận xét đúng][n37-3] rằng [ca kiểm tra danh sách][list-test] chấp nhận cả `READY` và `FAILED`. Nhóm giữ điều kiện này vì ca đó kiểm tra khoảng ngày, mã báo cáo trong danh sách và việc xử lý đã kết thúc. [Ca tải PDF qua API][pdf-test] kiểm tra riêng kết quả thành công. Ca này yêu cầu báo cáo 30 ngày phải ở trạng thái `READY`, tải về HTTP 200, đúng kiểu `application/pdf` và bắt đầu bằng `%PDF-`. [Ca thiếu phông chữ][font-test] kiểm tra riêng `FAILED` và đường dẫn tải bằng `null`. Hai kiểm tra này đã có từ [`040af5c`][t11].

**Kết quả kiểm tra bổ sung ngày 22/12/2026.** Dùng hồ sơ giả lập trên SQLite trong bộ nhớ, cố định ngày cuối kỳ là 22/10/2026, thực hiện đúng trình tự: gửi yêu cầu tạo báo cáo qua [API báo cáo][report-api] → chạy [`tickClinical()`][worker] → gọi danh sách xác nhận trạng thái `READY` → tải tệp PDF (tải trước khi xử lý xong trả `409 REPORT_NOT_READY`) → dùng `pdftotext` đối chiếu [tiêu đề và khoảng ngày][pdf-dates] trong PDF với danh sách trả về. Lần kiểm tra này tách riêng khỏi 96 ca đã nộp.

| Kỳ yêu cầu | Kết quả API | Khoảng ngày trên danh sách và trong PDF |
| --- | --- | --- |
| 7 ngày | 202 → `READY` → tải 200 | 16/10/2026 – 22/10/2026 |
| 30 ngày | 202 → `READY` → tải 200 | 23/09/2026 – 22/10/2026 |
| 60 ngày | 400 `VALIDATION_ERROR` | Số báo cáo trước và sau yêu cầu đều là 2 |
| 90 ngày | 202 → `READY` → tải 200 | 25/07/2026 – 22/10/2026 |

Cả ba tệp tải thành công đều bắt đầu bằng `%PDF-` và ghi đúng kỳ. Việc còn lại là đưa phép đối chiếu các ngày này vào bộ kiểm thử tự động để phát hiện trường hợp tạo đúng định dạng PDF nhưng sai kỳ.

[pr]: https://github.com/fossbk-spec/ktpmud-project/pull/92
[cay-ma]: https://github.com/bblizzardd/ktpmud-project/tree/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src
[ban-nop]: https://github.com/fossbk-spec/ktpmud-project/commit/1599a9be1ad959c5c1a46a23ade263ab5ff932f4
[thu-muc]: https://github.com/bblizzardd/ktpmud-project/tree/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01
[bao-cao]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/N01-Report.docx
[slide]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/slides/N01-Slide.pptx
[readme]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/README.md?plain=1#L18
[t15]: https://github.com/fossbk-spec/ktpmud-project/commit/0e69016bb98a23da2aae21ddc56957f4cc98fd95
[report-dir]: https://github.com/bblizzardd/ktpmud-project/tree/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report
[slides-dir]: https://github.com/bblizzardd/ktpmud-project/tree/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/slides
[test]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/Test_Report_v1.md?plain=1#L11-L19
[ci]: https://github.com/fossbk-spec/ktpmud-project/pull/92#issuecomment-7300674249
[e2e]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/Test_Report_v1.md?plain=1#L95-L108
[hieu-nang]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/BaoCao_BaoMat_HieuNang_T13.md?plain=1#L41-L69
[index]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/db.js#L70-L80
[open-doses]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/medication.js#L132-L180
[csv]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/survey_mvp_responses_anonymized.csv
[khao-sat]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/Survey_MVP_Results.md?plain=1#L9-L38
[chay]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/README.md?plain=1#L69-L85
[npm]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/package.json#L16-L17
[coverage]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/Test_Report_v1.md?plain=1#L29-L67
[audit]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/report/BaoCao_BaoMat_HieuNang_T13.md?plain=1#L29-L37
[tc28]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/test/api.test.js#L492-L510
[ghi]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/medication.js#L596-L623
[giao-dich]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/db.js#L122-L130
[unique]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/db.js#L29-L30
[fixture]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/test/api.test.js#L23-L41
[review]: https://github.com/quangtfpearl/ktpmud-project/blob/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912/submissions/quan_ly_thiet_bi_y_te_173820_n37/report/ReviewCheo_N01.md?plain=1#L1-L11
[t14]: https://github.com/fossbk-spec/ktpmud-project/commit/0b23932e86dabd22f6d8cf8b9d8998489664af92
[dong-bang]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/README.md?plain=1#L121
[diff]: https://github.com/fossbk-spec/ktpmud-project/compare/0b23932e86dabd22f6d8cf8b9d8998489664af92...1599a9be1ad959c5c1a46a23ade263ab5ff932f4
[n37-commit]: https://github.com/quangtfpearl/ktpmud-project/commit/7498f880268f96e10cf48170f6a7830e1b2d3ac9
[queue]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/frontend/src/device/deviceClient.js#L108-L134
[n37-1]: https://github.com/quangtfpearl/ktpmud-project/blob/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912/submissions/quan_ly_thiet_bi_y_te_173820_n37/report/ReviewCheo_N01.md?plain=1#L20-L35
[http]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/frontend/src/api/http.js#L59-L68
[network]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/frontend/src/api/errors.js#L39-L43
[t13]: https://github.com/fossbk-spec/ktpmud-project/commit/0e4951a3112d83ac19d13c5e0a4f20d060c471b8
[ky-be]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/clinical.js#L22
[ky-fe]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/frontend/src/domain/constants.js#L162
[openapi]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/docs/api/openapi.yaml#L621-L640
[api-doc]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/docs/api/%C4%90%E1%BA%B7c%20t%E1%BA%A3%20API.md?plain=1#L246
[hdsd-md]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/docs/HUONG_DAN_SU_DUNG.md?plain=1#L181
[period-test]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/test/api.test.js#L437-L467
[n37-2]: https://github.com/quangtfpearl/ktpmud-project/blob/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912/submissions/quan_ly_thiet_bi_y_te_173820_n37/report/ReviewCheo_N01.md?plain=1#L37-L43
[get-api]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/docs/openapi-v1-mo-rong.yaml#L306-L340
[t11]: https://github.com/fossbk-spec/ktpmud-project/commit/040af5c0fe9499680d81329f67020bcd0f71d5ce
[n37-3]: https://github.com/quangtfpearl/ktpmud-project/blob/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912/submissions/quan_ly_thiet_bi_y_te_173820_n37/report/ReviewCheo_N01.md?plain=1#L45-L49
[list-test]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/test/integration-v1.test.js#L474-L481
[pdf-test]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/test/api.test.js#L452-L480
[font-test]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/test/clinical.test.js#L66-L77
[report-api]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/clinical.js#L141-L168
[worker]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/clinical.js#L285-L303
[pdf-dates]: https://github.com/bblizzardd/ktpmud-project/blob/1599a9be1ad959c5c1a46a23ade263ab5ff932f4/submissions/dai_thao_duong_173820_n01/src/backend/src/report-pdf.js#L96-L100
