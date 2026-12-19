# SRS rút gọn, backlog và ma trận truy vết (RTM) — CRE-HINT

Bản đầy đủ của SRS v1.0 (mô tả use case, sơ đồ BPC, use case, DFD, activity) nằm trong báo cáo [`BaoCao_CuoiKy_N12.pdf`](BaoCao_CuoiKy_N12.pdf) mục 3. Tệp này cập nhật trạng thái từng yêu cầu theo mã thật tại commit ghi trong [README](../README.md), và nối mỗi yêu cầu tới endpoint, bảng, mã nguồn, test.

Ký hiệu test: `TC-0x` là ca kiểm thử thủ công trên bản demo (báo cáo bảng 6.1, [TEST_REPORT.md](TEST_REPORT.md)); `TC-API-xx`, `TC-UNIT-xx` là test tự động trong [`src/backend/test/`](../src/backend/test/).

## 1. Phạm vi MVP (project charter rút gọn)

- **Mục tiêu:** số hoá vòng đời một lượt khám ngoại trú của bệnh nhân suy tim, từ đăng ký đến công bố kết quả và theo dõi dùng thuốc, cho 3 vai trò.
- **Trong phạm vi:** UC1–UC5, phần đăng nhập/phân quyền của UC6, AI-CDSS dạng mô phỏng.
- **Ngoài phạm vi:** mô hình AI thật, kết nối HIS/LIS thật, thiết bị đo tại nhà, quản trị viên qua giao diện.
- **Ràng buộc:** 3 thành viên, 1 học kỳ, hạ tầng miễn phí (Render, Turso), dữ liệu synthetic (Zero PII/PHI).

## 2. Backlog sản phẩm (user story + acceptance criteria)

| ID | User story | Acceptance criteria (Given/When/Then rút gọn) | FR | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|
| US-01 | Là **nhân viên y tế**, tôi muốn tiếp nhận bệnh nhân, đo sinh hiệu và cấp số để chuyển cho bác sĩ | Cho lượt `registered`: khi nhập đủ sinh hiệu hợp lệ và chọn bác sĩ → lượt thành `waiting`, có `queue_number` = lớn nhất trong ngày + 1; SpO2 ngoài 0–100 hoặc chỉ số ≤ 0 → 400; tiếp nhận lần hai → 409; hai quầy cùng lúc không trùng số | FR-1.3 | M | ✅ |
| US-02 | Là **bệnh nhân**, tôi muốn thấy số thứ tự và số người phía trước | Sau tiếp nhận, `GET /api/visits/mine` trả `queue_number` và `peopleAhead` | FR-5.1 | M | ✅ |
| US-03 | Là **bác sĩ**, tôi muốn gọi, bắt đầu khám hoặc báo vắng | Trạng thái đi `waiting → called → in_progress` hoặc `absent`; bệnh nhân nhận thông báo | FR-1.4, FR-5.4 | M | ✅ |
| US-04 | Là **bác sĩ**, tôi muốn xem gợi ý AI-CDSS và quyết định từng khối | Chưa có dữ liệu HIS → 400; có → 4 khối, `simulated = true`; từ chối thiếu lý do → 400; duyệt đủ 4 khối → `review_status` khác `pending` | FR-2.x, FR-3.x | M | ✅ |
| US-05 | Là **bác sĩ**, tôi muốn lưu nháp nhiều lần và khôi phục bản cũ | Mỗi lần lưu tạo một hàng `visit_versions`; khôi phục đưa nội dung cũ về và tạo phiên bản mới | FR-4.1–4.3 | M | ✅ |
| US-06 | Là **bệnh nhân**, tôi chỉ muốn thấy kết quả khi bác sĩ đã xác nhận | Trước `publish`: kết luận, đơn thuốc, ngày tái khám trả `null`; sau `publish`: đầy đủ, có thông báo | FR-4.5, FR-5.2, NFR-05 | M | ✅ |
| US-07 | Là **bệnh nhân**, tôi muốn đánh dấu đã uống / bỏ liều để bác sĩ theo dõi | Ghi liều cho thuốc của mình → 200; thuốc của người khác → 404; bỏ liều không lý do → 400; bác sĩ thấy % tuân thủ | (mới, đề xuất FR-5.5) | S | ✅ |
| US-08 | Là **bệnh nhân**, tôi muốn gửi chỉ số đo tại nhà | — | FR-5.3 | M | ⬜ Thay bằng US-01 ([ADR-005](adr/ADR-005-sinh-hieu-do-nhan-vien-nhap.md)) |
| US-09 | Là **người dùng**, tôi muốn đăng nhập và chỉ làm được việc của vai trò mình | Sai mật khẩu → 401; không token → 401; sai vai trò → 403; bệnh nhân không xem/sửa dữ liệu người khác | FR-6.1, FR-6.2 | M | ✅ |
| US-10 | Là **quản trị viên**, tôi muốn quản lý tài khoản và danh mục | — | UC6 | C | ⬜ Chưa làm |

## 3. Trạng thái yêu cầu phi chức năng

| NFR | Nội dung | Cách đo | Kết quả | Bằng chứng |
|---|---|---|---|---|
| NFR-01 | API hàng đợi, danh sách bệnh nhân p95 < 500 ms | Benchmark cục bộ truy vấn hàng đợi 20.000 lượt | 0,13 ms/truy vấn (có index). **Chưa đo p95 trên bản Render** | [TEST_REPORT.md §4](TEST_REPORT.md#4-benchmark-truy-vấn-hàng-đợi) |
| NFR-02 | bcrypt 10 vòng, JWT 12 giờ | Đọc mã | Đạt | [`server.js#L88`](../src/backend/server.js#L88), [`#L125`](../src/backend/server.js#L125) |
| NFR-03 | `PRAGMA foreign_keys = ON`, cascade | Đọc mã, lược đồ | Đạt một phần: bật FK, có CASCADE/SET NULL; chưa có RESTRICT cho danh mục | [`schema.sql`](schema.sql) |
| NFR-04 | Tải lần đầu < 2 s | Kích thước build | JS 387 KB (gzip 103 KB), CSS 44 KB. Chưa đo thời gian tải thực | `npm run build` |
| NFR-05 | Privacy Gate | Test tự động + thủ công | Đạt | `TC-API-08`, TC-06 |

## 4. RTM

`S` = [`src/backend/server.js`](../src/backend/server.js), `D` = [`src/backend/database.js`](../src/backend/database.js), `M` = [`src/backend/medications.js`](../src/backend/medications.js).

| FR | Mô tả | Báo cáo | Endpoint | Mã nguồn | Bảng | Test | Commit | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| FR-1.1 | Liên kết hồ sơ, mã BNxxxx | 3.2 | `POST /api/register` | [S#L88](../src/backend/server.js#L88) | users, patients | TC-API-02, TC-01 | `cea862c` | ✅ |
| FR-1.2 | Đặt lịch, tạo lượt | 3.2 | `POST /api/visits`, `POST /api/visits/reception` | [S#L298](../src/backend/server.js#L298), [S#L534](../src/backend/server.js#L534) | visits | TC-API-06, TC-02 | `cea862c`, `5c1f6dd` | ✅ |
| FR-1.3 | Tiếp nhận, cấp số | 3.2 | `POST /api/visits/{id}/check-in` | [S#L557](../src/backend/server.js#L557) | visits, vitals | TC-API-06, TC-API-07, TC-02, TC-07 | `c6c60ba`, PR #2 | ✅ |
| FR-1.4 | Vòng đời lượt khám | 3.2 | `POST /api/visits/{id}/call`, `/start`, `/absent` | [S#L599](../src/backend/server.js#L599) | visits, notifications | TC-03 | `cea862c` | ✅ (chưa có test tự động) |
| FR-1.5 | Tra cứu, xuất bệnh án | 3.2 | `GET /api/patients`, `GET /api/patients/{userId}/export` | [S#L209](../src/backend/server.js#L209), [S#L998](../src/backend/server.js#L998) | patients, visits, vitals | TC-API-05, TC-01 | `0c848fd` | ✅ |
| FR-2.1–2.3 | Dữ liệu HIS mô phỏng, kiểm tra thiếu/trùng | 3.2 | `POST /api/visits/{id}/mock-hospital-data` | [S#L385](../src/backend/server.js#L385) | hospital_data | TC-API-09, TC-04 | `cea862c` | ✅ (kiểm tra thiếu/trùng là giá trị cố định, mô phỏng) |
| FR-3.1–3.4 | 4 khối gợi ý AI | 3.2, 7.2 | `POST /api/visits/{id}/ai-support` | [S#L405](../src/backend/server.js#L405) | ai_support | TC-API-09, TC-04 | `cea862c` | ✅ mô phỏng |
| FR-3.5 | Bác sĩ phản hồi gợi ý | 3.2 | `PUT /api/visits/{id}/ai-review/{block}`, `.../accept-all` | [S#L454](../src/backend/server.js#L454) | ai_block_reviews | TC-API-09, TC-04 | `5c1f6dd` | ✅ |
| FR-4.1–4.2 | Kết luận nháp, phiên bản | 3.2 | `PUT /api/visits/{id}/draft` | [S#L489](../src/backend/server.js#L489), [S#L67](../src/backend/server.js#L67) | visits, visit_versions, prescription_items | TC-API-08, TC-05 | `cea862c`, `6cd3e4e` | ✅ |
| FR-4.3 | Khôi phục phiên bản | 3.2 | `POST /api/visits/{id}/restore-version` | [S#L503](../src/backend/server.js#L503) | visit_versions | TC-05 | `cea862c` | ✅ (chưa có test tự động) |
| FR-4.4, FR-6.3 | Mẫu kết quả | 3.2 | `GET/POST /api/templates`, `POST /api/templates/{id}/use` | [S#L963](../src/backend/server.js#L963) | result_templates | TC-05 | `0c848fd` | ✅ |
| FR-4.5 | Công bố | 3.2 | `POST /api/visits/{id}/publish` | [S#L516](../src/backend/server.js#L516) | visits, visit_versions, patient_medications, notifications | TC-API-08, TC-API-11, TC-06 | `cea862c`, `6cd3e4e`, PR #2 | ✅ |
| FR-5.1 | Xem hàng đợi cá nhân | 3.2 | `GET /api/visits/mine` | [S#L314](../src/backend/server.js#L314) | visits | TC-02 | `e9ae2d7` | ✅ |
| FR-5.2 | Chỉ xem kết quả đã công bố | 3.2 | `GET /api/visits/mine` | [S#L58](../src/backend/server.js#L58) (`publicVisit`) | visits | TC-API-08, TC-06 | `cea862c` | ✅ |
| FR-5.3 | Bệnh nhân gửi sinh hiệu | 3.2 | (đã bỏ `POST /api/vitals`) | — | vitals | TC-07 (viết lại) | `c6c60ba` | ⬜ Thay đổi |
| FR-5.4 | Thông báo | 3.2 | `GET /api/notifications` | [S#L649](../src/backend/server.js#L649) | notifications | TC-03, TC-06 | `cea862c` | ✅ |
| (FR-5.5) | Theo dõi dùng thuốc | ADR-006 | `GET /api/medications/mine`, `POST /api/medications/{id}/doses` | [S#L256](../src/backend/server.js#L256), [M#L179](../src/backend/medications.js#L179) | patient_medications, medication_doses | TC-API-10, TC-UNIT-01..03 | `6cd3e4e` | ✅ |
| FR-6.1 | Đăng ký, đăng nhập JWT | 3.2 | `POST /api/register`, `POST /api/login`, `GET /api/me` | [S#L125](../src/backend/server.js#L125), [S#L154](../src/backend/server.js#L154) | users | TC-API-02, TC-API-03, TC-01 | `cea862c`, PR #2 | ✅ |
| FR-6.2 | RBAC | 3.2 | mọi route | [S#L25](../src/backend/server.js#L25), [S#L36](../src/backend/server.js#L36) | users | TC-API-04, TC-API-05, TC-01 | `cea862c`, PR #2 | ✅ |

## 5. Hai chuỗi truy vết chi tiết

### Chuỗi A — Bệnh nhân không được thấy kết luận chưa xác nhận (Privacy Gate)

| Mắt xích | Nội dung | Bằng chứng |
|---|---|---|
| Vấn đề người dùng | Bác sĩ sửa kết luận nhiều lần; nếu bệnh nhân đọc được bản nháp (chẩn đoán thử, liều chưa chốt) sẽ hoang mang hoặc uống sai thuốc | Báo cáo 2.1, 2.4 |
| Yêu cầu | FR-4.5, FR-5.2, NFR-05; user story US-06 | Mục 2–4 ở trên |
| Acceptance criteria | Trước publish: `exam_notes`, `result_text`, `prescription`, `follow_up_at` = `null`, `prescription_items` = `[]`; sau publish: đầy đủ + thông báo | US-06 |
| Thiết kế | `result_status` draft/published trên `visits`; bản chụp `visit_versions`; sequence diagram báo cáo 4.4; [ADR-004](adr/ADR-004-phien-ban-va-privacy-gate.md) | [ERD.md](ERD.md) |
| Mã nguồn / API / CSDL | `publicVisit()` [S#L58](../src/backend/server.js#L58); `GET /api/visits/mine` [S#L314](../src/backend/server.js#L314); `POST /api/visits/{id}/publish` trong giao dịch [S#L516](../src/backend/server.js#L516), [D#L34](../src/backend/database.js#L34); bảng `visits`, `visit_versions` | [openapi.yaml](openapi.yaml) `PatientVisit` |
| Test | `TC-API-08` (nháp bị ẩn, công bố xong thấy 1 thuốc, ≥ 2 phiên bản), `TC-API-11` (rollback); TC-06 thủ công | [api.test.js#L129](../src/backend/test/api.test.js#L129) |
| Kết quả demo | 19/12: trước công bố trả rỗng; sau công bố bệnh nhân BN0013 thấy kết luận, 2 thuốc, ngày tái khám 19/01/2027 | [screenshots/patient_result.png](screenshots/patient_result.png), báo cáo Hình 5.6 |
| Khoảng trống | Bác sĩ khác vẫn sửa/công bố được lượt khám không phải của mình; sau công bố bác sĩ vẫn lưu nháp được và làm kết quả quay về `draft` (bệnh nhân mất quyền xem cho đến khi công bố lại). Đã ghi vào backlog | [BACKLOG_ROADMAP.md](BACKLOG_ROADMAP.md) |

### Chuỗi B — Tiếp nhận và cấp số thứ tự không trùng

| Mắt xích | Nội dung | Bằng chứng |
|---|---|---|
| Vấn đề người dùng | Nhân viên y tế và bác sĩ không biết lượt khám đang ở bước nào; bệnh nhân không biết còn bao nhiêu người phía trước | Báo cáo 2.1 |
| Yêu cầu | FR-1.3, FR-5.1; US-01, US-02 | Mục 2–4 |
| Acceptance criteria | Số tăng dần theo ngày; sinh hiệu ngoài ngưỡng → 400; tiếp nhận lại → 409; đồng thời không trùng số | US-01 |
| Thiết kế | Activity diagram báo cáo Hình 3.11; [ADR-005](adr/ADR-005-sinh-hieu-do-nhan-vien-nhap.md); index `(visit_date, queue_number)` | [ERD.md](ERD.md) |
| Mã nguồn / API / CSDL | `parseVitals` [S#L174](../src/backend/server.js#L174); `check-in` [S#L557](../src/backend/server.js#L557); câu UPDATE nguyên tử [S#L573](../src/backend/server.js#L573); bảng `visits`, `vitals` | [openapi.yaml](openapi.yaml) |
| Test | `TC-API-06`, `TC-API-07`; TC-02, TC-07 thủ công | [api.test.js#L100](../src/backend/test/api.test.js#L100) |
| Kết quả demo | 19/12: lượt 1 nhận số #1, lượt 2 số #2, tiếp nhận lại → 409, SpO2 = 150 → 400 | [screenshots/reception.png](screenshots/reception.png), [screenshots/queue.png](screenshots/queue.png) |
| Khoảng trống | `TC-API-07` cũng qua trên mã cũ (SQLite cục bộ xử lý tuần tự nên không tái hiện được tranh chấp); rủi ro trùng số trên Turso chỉ được lập luận, chưa đo được. Chưa có ràng buộc UNIQUE(visit_date, queue_number) vì dữ liệu cũ có thể đã trùng | [DATA_INTEGRITY_SECURITY.md](DATA_INTEGRITY_SECURITY.md) |
