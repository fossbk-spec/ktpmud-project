# Đánh giá AI và luật mô phỏng — HFCARE

**Nhóm:** 173820_n27 — HFCARE, CS-2.  
**Phiên bản tài liệu:** 1.0.  
**Ngày kiểm tra:** 08/12/2026.  
**Nhánh:** `submit/suy_tim-173820_n27`.  
**Mã nguồn được kiểm tra:** [`7581fef`](https://github.com/tnhh175/ktpmud-project/commit/7581fef7bcf12ac61a3b373d87554657558a15fa).  
**Bằng chứng dùng chung:** [kết quả kiểm thử và quét](evidence/ket-qua-kiem-thu-2026-12-08.json).  
**Tài liệu liên quan:** [Test Report](Test-Report-v1.md), [bảo mật](Bao-cao-bao-mat.md), [đánh giá AI](Danh-gia-AI.md).

## Mục lục

1. [Đối tượng và phạm vi đánh giá](#1-đối-tượng-và-phạm-vi-đánh-giá)
2. [Thiết kế bộ ca](#2-thiết-kế-bộ-ca)
3. [Kết quả theo module](#3-kết-quả-theo-module)
4. [Đo thời gian chạy](#4-đo-thời-gian-chạy)
5. [Rủi ro và giới hạn](#5-rủi-ro-và-giới-hạn)
6. [Tiêu chí tích hợp AI thực tế](#6-tiêu-chí-tích-hợp-ai-thực-tế)
7. [Kết luận](#7-kết-luận)

## 1. Đối tượng và phạm vi đánh giá

Bản nộp hiện triển khai bốn module hỗ trợ bằng **luật mô phỏng deterministic**, không phải bốn mô hình học máy đã được huấn luyện/thẩm định. Phạm vi môn học ưu tiên nền tảng dữ liệu, hồ sơ/lượt và quản trị; phần mock minh họa khả năng nối tiếp với nhóm AI.

[SRS](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/docs/SRS.md), [workflow_mock.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/workflow_mock.py) và [his_v2/rules.py](https://github.com/tnhh175/ktpmud-project/blob/7581fef7bcf12ac61a3b373d87554657558a15fa/submissions/suy_tim_173820_n27/src/src/mvp/his_v2/rules.py) là căn cứ phân biệt hiện thực và định hướng. Bộ JSON nền có `engine=mock-rules`, `syntheticOnly=true`, `rulesVersion=mock-1.1`; với mapping v2, profile và các nhánh Python tạo kết quả theo `mock-2.0`. 27 mục trong mảng rules nền không phải tổng mọi điều kiện v2.

Đối tượng đánh giá gồm cấu trúc đầu ra, xử lý dữ liệu thiếu, quy tắc biên đang triển khai, quan hệ ngữ cảnh và giới hạn hỗ trợ. **Không đánh giá hiệu quả lâm sàng, độ chính xác chẩn đoán hay lợi ích giảm xét nghiệm/chi phí** khi chưa có bộ ca độc lập được chuyên gia xác nhận.

| Module | Vai trò mô phỏng | Nội dung đánh giá |
| --- | --- | --- |
| M1 Diagnosis | Nhận định ban đầu từ dữ liệu khám; không tự gán xác suất hoặc EF chưa có. | Stage tạm thời, thiếu dữ liệu, cảnh báo theo ngưỡng và tính xác định. |
| M2 Lab/Test | Bổ sung phân nhóm từ dữ liệu cận lâm sàng và gợi ý kiểm tra. | Biên EF, ngữ cảnh M1, đề xuất có cấu trúc, dữ liệu EF còn thiếu. |
| M3 Treatment | Gợi ý nhóm phương án để bác sĩ xem xét. | Điều kiện ổn định, thận/điện giải, thiếu dữ liệu và nhánh theo kiểu hình. |
| M4 MedSafety | Cảnh báo theo nhóm thuốc và dữ liệu liên quan. | Kết hợp thuốc, biên điện giải/thận, liên kết cảnh báo–thuốc và giới hạn bao phủ. |

## 2. Thiết kế bộ ca

Dùng dữ liệu synthetic, không lấy bản ghi người bệnh từ bệnh viện làm tập đánh giá. Ca AI10–AI34 khai báo input và expected rõ trong [script](evidence/verify_reports.py); kết quả lưu tại `focused.results` trong [bằng chứng](evidence/ket-qua-kiem-thu-2026-12-08.json). Không gọi expected này là nhãn bác sĩ hoặc gold standard: đây là **kiểm tra hồi quy theo quy ước mock đang triển khai**, được thiết kế sau khi đọc đặc tả/mã.

- Ca thiếu/unknown/0/false và kiểm cấu trúc đầu ra.
- Ca M1 có triệu chứng/nguy cơ, NYHA, cấp tính và biên ngưỡng SpO2 của mock.
- Ca M2 sát biên EF 40/41/49/50, chưa có EF, có ngữ cảnh M1 và gợi ý xét nghiệm.
- Ca M3 có/thiếu bằng chứng ổn định hoặc dữ liệu kali, các kiểu hình và dấu hiệu sung huyết.
- Ca M4 kết hợp nhóm thuốc, biên kali/eGFR, thuốc chưa ánh xạ, đa thuốc và trường frailty chưa được chốt ngưỡng.

Các giá trị/ngưỡng trong tên ca chỉ phục vụ kiểm tra quy ước mã nguồn hiện tại, không phải hướng dẫn chẩn đoán hoặc điều trị. Bộ ca gọi trực tiếp hàm `run_module`; chưa thay thế kiểm tra toàn bộ điều kiện nhận dữ liệu, quyền và chốt kết quả qua UI/HTTP.

## 3. Kết quả theo module

| Mã | Nội dung kiểm tra | Kết quả |
| --- | --- | --- |
| AI01 | Nhận diện đúng cơ chế mô phỏng | Đạt |
| AI02 | Phân biệt trạng thái thiếu với số 0/false | Đạt |
| AI03 | Null không thỏa điều kiện ngưỡng số | Đạt |
| AI04 | M1: trả đầu ra đúng schema và báo thiếu dữ liệu với snapshot rỗng | Đạt |
| AI05 | M2: trả đầu ra đúng schema và báo thiếu dữ liệu với snapshot rỗng | Đạt |
| AI06 | M3: trả đầu ra đúng schema và báo thiếu dữ liệu với snapshot rỗng | Đạt |
| AI07 | M4: trả đầu ra đúng schema và báo thiếu dữ liệu với snapshot rỗng | Đạt |
| AI08 | Tính xác định của M1 và không sửa snapshot đầu vào | Đạt |
| AI09 | Kịch bản synthetic stage C và NSAID tạo cảnh báo 4.3 gắn đúng thuốc | Đạt |
| AI10 | M1 có triệu chứng: stage C tạm thời | Đạt |
| AI11 | M1 NYHA IV và kháng trị khi nghỉ: stage D mô phỏng | Đạt |
| AI12 | M1 triệu chứng âm tính đã xác nhận, có nguy cơ | Đạt |
| AI13 | M1 cấp và SpO2 89: cảnh báo theo ngưỡng mô phỏng | Đạt |
| AI14 | M1 cấp và SpO2 90: đúng biên ngưỡng mô phỏng | Đạt |
| AI15 | M2 EF 40%: phân nhóm theo quy ước đang triển khai | Đạt |
| AI16 | M2 EF 41%: phân nhóm theo quy ước đang triển khai | Đạt |
| AI17 | M2 EF 49%: phân nhóm theo quy ước đang triển khai | Đạt |
| AI18 | M2 EF 50% và rối loạn tâm trương | Đạt |
| AI19 | M2 không triệu chứng, EF giảm: stage B mô phỏng | Đạt |
| AI20 | M2 thiếu EF: không tự gán kiểu hình | Đạt |
| AI21 | M2 ngữ cảnh M1 stage C: gợi ý các xét nghiệm đã cấu hình | Đạt |
| AI22 | M3 đủ dấu hiệu ổn định và dữ liệu thận/điện giải theo luật | Đạt |
| AI23 | M3 thiếu kali: không coi là không chống chỉ định | Đạt |
| AI24 | M3 huyết áp 89: không áp dụng nhánh ổn định | Đạt |
| AI25 | M3 kiểu hình HFmrEF: nhánh gợi ý đã cấu hình | Đạt |
| AI26 | M3 kiểu hình HFpEF: nhánh gợi ý đã cấu hình | Đạt |
| AI27 | M3 HFrEF và sung huyết: nhánh 3.2 | Đạt |
| AI28 | M4 ACEI và ARNI: cảnh báo gắn thuốc | Đạt |
| AI29 | M4 MRA và kali 5.1: nhánh nguy cơ đã cấu hình | Đạt |
| AI30 | M4 MRA và kali 5.0: đúng biên ngưỡng, không tự cảnh báo 4.2 | Đạt |
| AI31 | M4 ARB và eGFR 29: nhánh nguy cơ đã cấu hình | Đạt |
| AI32 | M4 thuốc chưa ánh xạ: giữ cảnh báo giới hạn bao phủ | Đạt |
| AI33 | M4 đa thuốc, suy giảm nhận thức và giảm HA tư thế | Đạt |
| AI34 | M4 không tự suy frailty từ điểm CFS chưa chốt ngưỡng | Đạt |

**34/34 ca kỹ thuật được chọn đạt.** Không suy thành accuracy 100%, không suy mọi quy tắc đã được kiểm hoặc mọi loại thuốc/tương tác đều được bao phủ. Các ca AI01–AI03 kiểm cơ chế dùng chung; AI04–AI07 kiểm bốn đầu ra khi thiếu; AI08 kiểm tính xác định M1; các ca còn lại kiểm các nhánh cụ thể.

### 3.1 Nhận xét chính

- M1 không tự tạo xác suất đã hiệu chỉnh; thiếu EF không bị tự đổi thành kiểu hình có số liệu.
- M2 phân biệt các biên EF đang được cấu hình; đề xuất không tự trở thành kết quả đo. Chưa đo chất lượng chỉ định, phát hiện xét nghiệm thừa hoặc giảm thời gian khám.
- M3 thiếu kali hoặc dấu hiệu ổn định không đi vào nhánh bốn trụ đã thử; kết quả còn thiếu cần bác sĩ đánh giá. Chưa có bằng chứng đúng thuốc/liều trên bộ ca lâm sàng.
- M4 gắn cảnh báo thử với ID thuốc synthetic và giữ `auto_change_medication=false`. Thuốc chưa ánh xạ giữ giới hạn bao phủ; không có cảnh báo không đồng nghĩa an toàn.
- Ca NSAID có ngữ cảnh stage C tạo luật 4.3, mức `Quan trọng`. Việc quy đổi mức này sang nhãn/màu và yêu cầu cảnh báo của bệnh viện cần xác nhận; báo cáo không tự coi đã đạt cảnh báo đỏ.
- Điểm frailty/CFS chưa có ngưỡng được chốt trong quy ước, nên module không tự suy tình trạng suy yếu từ điểm đó. Cần đối chiếu lại với nhóm chuyên môn trước tích hợp thật.

## 4. Đo thời gian chạy

Đo thêm **30 lần/module**, sau một lần warm-up, tuần tự trong một tiến trình Python, không bật coverage ở lần đo cuối. Dùng snapshot v2 synthetic rỗng, có validation đầu ra; không gồm HTTP, PostgreSQL, trình duyệt, mạng hoặc chạy mô hình bên ngoài. p95 dùng quan sát thứ 29 trong 30 thời gian đã sắp tăng (nearest-rank).

| Module | Số lần đo | p50 (ms) | p95 (ms) | Lớn nhất (ms) |
| --- | ---: | ---: | ---: | ---: |
| M1 | 30 | 1.420 | 1.901 | 2.053 |
| M2 | 30 | 1.711 | 2.647 | 3.442 |
| M3 | 30 | 1.466 | 1.859 | 2.361 |
| M4 | 30 | 1.269 | 1.845 | 2.774 |

Đây là baseline vi mô của hàm ở một loại đầu vào, **không phải benchmark hiệu năng hệ thống**. Không dùng các số này để khẳng định mọi ca/mọi tải đáp ứng 100 ms hoặc thời gian trả lời của Railway. Chưa đo tải đồng thời, dữ liệu bệnh án lớn, nhiều thuốc, lỗi dịch vụ hay kết nối AI thực.

## 5. Rủi ro và giới hạn

| Rủi ro | Biện pháp/hiện trạng | Bằng chứng còn cần |
| --- | --- | --- |
| Thiếu dữ liệu thành bình thường/an toàn | Có value_state, dataGaps và nhãn mock; các ca được chọn đã thử. | Kiểm điều kiện UI/API, danh sách rỗng đã xác nhận, đơn vị và dữ liệu thuốc chưa ánh xạ. |
| Kết quả lỗi thời sau sửa dữ liệu | Thiết kế có input hash, snapshot, phiên bản và lịch sử. | Bộ E2E đầy đủ chạy/chốt/đổi đầu vào/chạy lại từng module, bao gồm xung đột. |
| Luật chưa đủ hoặc chưa đúng y khoa | Mock chưa thẩm định; expected của bộ ca hồi quy không độc lập với triển khai. | Bộ ca có nhãn kỳ vọng do chuyên gia/nhóm AI thống nhất và nguồn phiên bản hóa. |
| Cảnh báo thuốc không bao phủ hết | Có coverage incomplete và cảnh báo giới hạn. | Đa hoạt chất, nhóm thuốc chưa ánh xạ, liều, dị ứng, nhiều điều kiện và các trường hợp âm tính đúng. |
| Quyết định vượt vai trò hỗ trợ | Kết quả mock không phải đơn/y lệnh; có quyết định bác sĩ. | Kiểm quyền, thao tác chấp nhận/từ chối/điều chỉnh và khóa theo trạng thái qua HTTP/UI. |
| Tự động suy dữ liệu/đầu ra | Không hiệu chỉnh xác suất hoặc tự chọn ngưỡng frailty chưa chốt. | Đối chiếu mọi phép tính và dữ liệu suy ra với nguồn đã thống nhất. |
| Lộ dữ liệu khi nối AI thật | Hiện chưa gọi mô hình bên ngoài trong các ca thử. | Rà payload, giả danh, quyền sử dụng/lưu giữ dữ liệu và bảo mật dịch vụ AI. |

Chưa có tập train/validation/test mô hình, gold labels độc lập, kiểm định người dùng hoặc thẩm định lâm sàng. Vì vậy **chưa tính precision, recall, F1, sensitivity/specificity hoặc AUC**. Không tạo số liệu ước lượng để lấp các mục này.

## 6. Tiêu chí tích hợp AI thực tế

1. Chốt hợp đồng từng module: đầu vào, đơn vị, trạng thái thiếu, điều kiện bắt buộc theo thao tác và đầu ra được phép.
2. Đóng phiên bản quy tắc/mô hình/prompt và tài liệu nguồn; xác định người chịu trách nhiệm duyệt.
3. Lập bộ ca độc lập được người có chuyên môn rà; tách khỏi ca dùng khi phát triển, ghi cách tạo/ẩn danh và phân bố.
4. Chọn chỉ số theo bài toán, ngưỡng chấp nhận và cách xử lý dữ liệu thiếu trước chạy; báo cáo cả sai âm/sai dương và các phân nhóm cần thiết.
5. Kiểm ngoại lệ, lỗi/stale, timeout, chạy lại, quyền, quan hệ upstream và quyết định bác sĩ qua một vòng HTTP/UI đầy đủ.
6. Đo độ trễ và tỷ lệ lỗi theo cấu hình/tải; rà dữ liệu truyền ra, bảo mật và khả năng quay lại phiên bản trước.

Các tiêu chí này là việc cần có khi chuyển từ mock sang AI thật, chưa được ghi là đã hoàn thành. Báo cáo AI phục vụ mốc bàn giao của môn học trong phạm vi mock hiện tại; việc phạm vi đó đáp ứng phần chấm AI đến đâu cần theo phạm vi giảng viên đã duyệt.

## 7. Kết luận

HFCARE đã có cơ chế mock hỗ trợ demo M1–M4; bộ kiểm tra kỹ thuật được chọn đạt 34/34 và có số đo thời gian hàm trong điều kiện được mô tả. **Chưa có bằng chứng về độ chính xác hoặc hiệu quả lâm sàng của bốn module.** Báo cáo làm rõ kết quả hiện có, khả năng bàn giao nền tảng cho nhóm AI và những bằng chứng cần bổ sung; không trình bày luật mô phỏng như mô hình AI đã được kiểm định.
