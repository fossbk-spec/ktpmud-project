# Kiểm định toàn bộ quy trình SDLC và kết quả project — nhóm N12

| | | | |
|---|---|---|---|
| **Mã lớp** | 173820 | **Nhóm** | N12 |
| **Tên project** | CRE-HINT — Quản lý bệnh nhân suy tim ngoại trú | **Case study** | CS-2 `suy_tim` |
| **Thành viên** | TV1, TV2, TV3 (họ tên, MSSV ghi trong bản PDF trên MS Teams) | **Ngày kiểm tra** | 20/12/2026 |
| **Link Pull Request** | [fossbk-spec/ktpmud-project#109](https://github.com/fossbk-spec/ktpmud-project/pull/109) | **Commit hash dùng để chấm** | commit mới nhất của PR #109 tại hạn nộp (tab Commits) |

Mọi đường dẫn tương đối bên dưới trỏ vào thư mục `submissions/suy_tim_173820_n12/` trong PR. Mã nguồn được chụp trong [`src/`](src/) tại commit CRE-HINT ghi ở [README](README.md).

---

## Câu 1. Tái dựng quy trình SDLC (10 điểm)

Nhóm đi qua 8 giai đoạn, không theo thác nước thuần mà lặp ở phần lập trình–kiểm thử (Tuần 9–15). Timeline (Gantt), bảng đầu vào/đầu ra/người phụ trách/quyết định từng giai đoạn: [report/SDLC.md](report/SDLC.md).

| Giai đoạn | Đầu ra chính | Phụ trách | Quyết định quan trọng | Artifact |
|---|---|---|---|---|
| Xác định vấn đề (T1–2) | Bài toán, stakeholder | TV1 | Tập trung vòng đời lượt khám ngoại trú, 3 vai trò | Báo cáo 2.1–2.2 |
| Khảo sát (T3–4, T14) | Quy trình nghiệp vụ, Google Form | TV1 | Khảo sát nhân viên y tế, không hỏi thông tin cá nhân | Báo cáo Hình 2.1, [SURVEY.md](report/SURVEY.md) |
| Yêu cầu (T5–6) | UC1–6, FR/NFR MoSCoW, RTM | TV1, TV2 | Privacy Gate bắt buộc; AI chỉ gợi ý | [SRS_RTM.md](report/SRS_RTM.md) |
| Thiết kế (T7–8) | C4, DFD, ERD, ADR | TV2 | Monolith + SQLite/libSQL, JWT, phiên bản bệnh án | [adr/](report/adr/), [ERD.md](report/ERD.md) |
| Lập trình (T6–12) | Repo CRE-HINT | TV1 (demo đầu), TV3 (UI), TV2 (backend) | Đổi sang Turso (09/11); sinh hiệu do nhân viên nhập (25/11); đơn thuốc có cấu trúc | [`cea862c`](https://github.com/truonghoanglong364/CRE-HINT/commit/cea862c), [PR #1](https://github.com/truonghoanglong364/CRE-HINT/pull/1), [`c6c60ba`](https://github.com/truonghoanglong364/CRE-HINT/commit/c6c60ba), [`6cd3e4e`](https://github.com/truonghoanglong364/CRE-HINT/commit/6cd3e4e) |
| Kiểm thử (T14–15) | 7 ca thủ công, 15 test tự động, coverage, benchmark | TV1, TV2 | Sửa lỗi bảo mật trước khi nộp; thêm CI | [TEST_REPORT.md](report/TEST_REPORT.md), [PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2) |
| Triển khai (T9→) | Render + Turso, CI | TV2 | Một dịch vụ cho API + SPA | `src/render.yaml`, https://cre-hint.onrender.com |
| Đánh giá (T14–15) | Bảng chỉ số, khảo sát, backlog | Cả nhóm | Công khai giới hạn thay vì suy diễn | [EVALUATION.md](report/EVALUATION.md), [BACKLOG_ROADMAP.md](report/BACKLOG_ROADMAP.md) |

**Thực tế khác lý thuyết ở đâu:** nhóm không dùng Issue/Milestone trong quá trình làm (chỉ có 2 PR, phần lớn đẩy thẳng `main`); kiểm thử tự động đến muộn nên BUG-01 tồn tại hơn một tháng; tài liệu thiết kế (9 bảng, 23 endpoint) tụt hậu so với mã (18 bảng, 55 endpoint) và chỉ được đồng bộ lại ở Tuần 15 bằng tài liệu sinh tự động. Từ 19/12 backlog chuyển lên [GitHub Issues](https://github.com/truonghoanglong364/CRE-HINT/milestone/1) và mọi thay đổi đi qua PR có CI.

## Câu 2. Truy vết từ vấn đề đến sản phẩm (8 điểm)

RTM đầy đủ 25 FR (endpoint, dòng mã, bảng, test, commit, trạng thái): [report/SRS_RTM.md §4](report/SRS_RTM.md#4-rtm). Hai chuỗi chi tiết: [§5](report/SRS_RTM.md#5-hai-chuỗi-truy-vết-chi-tiết).

**Chuỗi A — Privacy Gate.** Vấn đề: bệnh nhân không được đọc kết luận còn đang soạn → FR-4.5, FR-5.2, NFR-05, US-06 → AC: trước publish các trường kết luận/đơn thuốc `null`, sau publish đầy đủ + thông báo → thiết kế `result_status` + `visit_versions` ([ADR-004](report/adr/ADR-004-phien-ban-va-privacy-gate.md)) → mã `publicVisit()` [server.js#L58](src/backend/server.js#L58), `GET /api/visits/mine` [#L314](src/backend/server.js#L314), `POST /api/visits/{id}/publish` trong giao dịch [#L516](src/backend/server.js#L516) → test `TC-API-08`, `TC-API-11`, TC-06 → demo: [patient_result.png](report/screenshots/patient_result.png).

**Chuỗi B — Tiếp nhận, cấp số không trùng.** Vấn đề: không biết lượt khám ở bước nào, bệnh nhân không biết còn bao nhiêu người → FR-1.3, FR-5.1, US-01/02 → AC: số tăng theo ngày, sinh hiệu sai 400, tiếp nhận lại 409, đồng thời không trùng → thiết kế activity diagram, [ADR-005](report/adr/ADR-005-sinh-hieu-do-nhan-vien-nhap.md), index `(visit_date, queue_number)` → mã `parseVitals` [#L174](src/backend/server.js#L174), `check-in` [#L557](src/backend/server.js#L557) → test `TC-API-06`, `TC-API-07`, TC-02, TC-07 → demo: [reception.png](report/screenshots/reception.png).

**Khoảng trống phát hiện:** FR-5.3 (bệnh nhân tự gửi sinh hiệu) không còn trong sản phẩm; tính năng theo dõi thuốc có trong sản phẩm nhưng chưa có trong SRS (đề xuất FR-5.5); 7/25 FR chưa có test tự động; Chuỗi A hở ở chỗ lưu nháp sau khi công bố làm kết quả quay về nháp (BUG-05, [issue #5](https://github.com/truonghoanglong364/CRE-HINT/issues/5)); Chuỗi B chưa chứng minh được race condition bằng test.

## Câu 3. Quản lý thay đổi và quyết định kỹ thuật (6 điểm)

**Thay đổi 1 — Sinh hiệu do nhân viên y tế nhập khi tiếp nhận, thay cho bệnh nhân tự nhập** ([ADR-005](report/adr/ADR-005-sinh-hieu-do-nhan-vien-nhap.md), commit [`c6c60ba`](https://github.com/truonghoanglong364/CRE-HINT/commit/c6c60ba), 25/11).
- Nguyên nhân: bác sĩ cần sinh hiệu gắn với chính lượt khám và rõ người đo; dữ liệu tự nhập không gắn lượt khám nào.
- Tác động: *phạm vi* bỏ FR-5.3; *kiến trúc* bỏ `POST /api/vitals`, thêm `POST /api/visits/{id}/check-in`, thêm cột `vitals.visit_id`, `recorded_by`; *tiến độ* khoảng 1 ngày Tuần 12; *chất lượng* TC-07 viết lại, báo cáo bản 05/12 còn câu FR-5.3 cũ (sai lệch tài liệu).
- Kiểm soát: không có Issue/biên bản, chỉ có commit và ADR viết bù → nhóm tự nhận là điểm yếu.

**Thay đổi 2 — Chuyển CSDL từ `better-sqlite3` sang libSQL/Turso** ([ADR-002](report/adr/ADR-002-sqlite-libsql-turso.md), commit [`0c848fd`](https://github.com/truonghoanglong364/CRE-HINT/commit/0c848fd), 09/11).
- Nguyên nhân: Render gói miễn phí không có ổ đĩa bền, file SQLite mất sau mỗi lần khởi động lại.
- Tác động: *kiến trúc* mọi truy cập CSDL thành bất đồng bộ (787 dòng `server.js` thay đổi), migration phải tự chạy khi khởi động; *chất lượng* phát sinh rủi ro ghi đồng thời qua mạng (cấp số trùng) → xử lý ngày 19/12 bằng UPDATE nguyên tử; nợ kỹ thuật bảng `users_legacy`.
- Kiểm soát: lưu ý các commit này mang tên một tác giả không liên quan đến nhóm ([CONTRIBUTIONS.md](CONTRIBUTIONS.md#commit-khong-thuoc-thanh-vien)); nhóm tiếp nhận và kiểm thử lại.

(Thay đổi phạm vi thứ ba: đơn thuốc có cấu trúc + theo dõi tuân thủ — [ADR-006](report/adr/ADR-006-don-thuoc-co-cau-truc.md).) Nợ kỹ thuật không che giấu: [BACKLOG_ROADMAP.md](report/BACKLOG_ROADMAP.md#nợ-kỹ-thuật-đã-ghi-nhận).

## Câu 4. Chất lượng triển khai và khả năng tái lập (6 điểm)

- **Cài, chạy, test:** [README §4](README.md#4-cài-đặt--cách-sử-dụng): `npm run install:all` → `npm run seed` → `npm start` → `npm run dev`; `npm test`. Không cần `.env` khi chạy cục bộ; mật khẩu demo không ghi cứng (biến `SEED_PASSWORD`, thiếu thì seed tự sinh và in ra).
- **CI:** [`ci.yml`](src/.github/workflows/ci.yml) cài từ đầu trên máy sạch và chạy test backend + lint/build frontend; xanh trên [PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2).
- **Commit hash:** mã trong `src/` = CRE-HINT tại commit ghi trong README; bản PR chấm = commit ở đầu bài.
- **Ba kịch bản tái hiện** (README §4): tiếp nhận + hàng đợi; khám + AI mô phỏng + Privacy Gate; dùng thuốc. Mỗi kịch bản có test tự động tương ứng và ca thủ công có ảnh. Video demo 5 phút 13 giây: [Google Drive](https://drive.google.com/file/d/116mHASgzGCK9C4WLY94iUZByHhyd2gyL/view?usp=sharing) (bản đầy đủ 11 phút: [link](https://drive.google.com/file/d/12l2FLTwja_LVEJzjqDhibc7sgyDbjvDN/view?usp=sharing)).
- **Test report:** [TEST_REPORT.md](report/TEST_REPORT.md) — 15/15 pass, coverage, benchmark, 7/7 ca thủ công.
- **Lỗi còn tồn tại và giới hạn:** BUG-03, BUG-05 chưa sửa; bản Render ngủ khi không dùng (lần đầu ~1 phút); AI là mô phỏng; chưa có test giao diện; chưa đo p95 trên production; chưa diễn tập khôi phục sao lưu. Biến môi trường production (`TURSO_*`, `JWT_SECRET`, `VITE_DEMO_PASSWORD`) đều được liệt kê trong `.env.example` và `render.yaml`.

## Câu 5. Đánh giá kết quả project (10 điểm)

Bảng mục tiêu – chỉ số – phương pháp – kết quả – kết luận, tách 3 nhóm: [EVALUATION.md](report/EVALUATION.md).

| Nhóm | Chỉ số tiêu biểu | Kết quả | Kết luận |
|---|---|---|---|
| Chức năng | FR mức Must đạt | 20/21 (FR-5.3 thay đổi có chủ đích) | Đạt |
| Chức năng | Ca kiểm thử luồng chính | 7/7 trên bản demo | Đạt |
| Kỹ thuật | Test tự động / coverage | 15/15; `server.js` 59,5% dòng | Luồng chính được phủ |
| Kỹ thuật | p95 API hàng đợi (NFR-01 < 500 ms) | 4,5 ms cục bộ; chưa đo production | Chỉ kết luận cho môi trường cục bộ |
| Kỹ thuật | Truy vấn hàng đợi 100.000 lượt | 0,17 ms có index / 6,9 ms không index | Index hiệu quả |
| Kỹ thuật | Lỗ hổng phụ thuộc | 6 → 0 sau cập nhật | Đạt |
| Người dùng | Mức hữu ích (khảo sát 13 người) | 4,08/5; 10/13 chấm 4–5; nhắc thuốc 3,92, nhắc tái khám 4,00 | Tích cực nhưng chấm trên mô tả, mẫu nhỏ |

Nhóm **không** khẳng định tác động lâm sàng hay tiết kiệm thời gian vì chưa có người dùng thật và chưa đo thời gian một lượt khám.

## Câu 6. Khảo sát và phản hồi người dùng (10 điểm)

Chi tiết: [SURVEY.md](report/SURVEY.md).

- **Đối tượng, cách tuyển:** bác sĩ, điều dưỡng, nhân viên tiếp nhận làm việc với bệnh nhân suy tim; mẫu thuận tiện qua quen biết, không ngẫu nhiên, thu ngày 19/12/2026. **Số lượng:** 13 phản hồi (11 bác sĩ/điều dưỡng, 2 tiếp nhận); 8/13 thuộc tim mạch, 11/13 có theo dõi bệnh nhân suy tim.
- **Cách đánh giá:** form mô tả quy trình CRE-HINT rồi hỏi mức hữu ích; chưa yêu cầu dùng thử bản demo (đợt sau dùng thử: [#6](https://github.com/truonghoanglong364/CRE-HINT/issues/6)).
- **Câu hỏi (28):** vai trò, chuyên khoa, kinh nghiệm; cách bệnh nhân gửi chỉ số và khó khăn; chỉ số và ngưỡng cảnh báo, ai nhận; nhắc thuốc/tái khám; thời điểm vào hàng đợi; mức hữu ích 1–5; 3 chức năng ưu tiên; câu hỏi mở.
- **Bảo vệ dữ liệu:** form không hỏi họ tên, email, điện thoại; repo chỉ chứa số liệu tổng hợp, bảng gốc do nhóm giữ.
- **Kết quả chính:** hữu ích 4,08/5 (10/13 chấm 4–5); 9/13 đồng ý vào hàng đợi sau tiếp nhận (khớp thiết kế); khó khăn lớn nhất là dữ liệu rải rác và khó phát hiện bất thường (8/13 mỗi ý). **Vấn đề:** cảnh báo bất thường là ưu tiên số 1 (11/13) nhưng ngưỡng đang cố định trong mã; 12/13 muốn thông báo đẩy, sản phẩm chỉ có thông báo trong ứng dụng.
- **Ba cải tiến ưu tiên → backlog:** (1) ngưỡng mặc định + bác sĩ chỉnh theo bệnh nhân, cân nặng theo mức thay đổi [#17](https://github.com/truonghoanglong364/CRE-HINT/issues/17); (2) thông báo đẩy cho cảnh báo ưu tiên [#18](https://github.com/truonghoanglong364/CRE-HINT/issues/18); (3) biểu đồ xu hướng sinh hiệu phía bác sĩ [#19](https://github.com/truonghoanglong364/CRE-HINT/issues/19).
- **Giới hạn:** mẫu nhỏ, không đại diện; 5/13 ngoài chuyên khoa tim mạch (đã tách nhóm, kết quả tương tự); chấm trên mô tả; không khảo sát bệnh nhân trực tiếp.

## Câu 7. Thiết kế cơ sở dữ liệu và ERD (10 điểm)

- **ERD có phiên bản:** v1 (báo cáo, 9 bảng, vẽ tay) → v2 (19/12, **sinh tự động** từ CSDL thật: 18 bảng, 25 khoá ngoại): [ERD.md](report/ERD.md), [ảnh](report/ERD_v2_20261219.png). **Data dictionary** sinh tự động ở cuối ERD.md. **Schema:** [schema.sql](report/schema.sql); migration tự chạy trong [`database.js`](src/backend/database.js). **Dữ liệu mẫu:** [`seed.js`](src/backend/seed.js). **Mã truy cập dữ liệu:** `server.js`, `medications.js` (SQL tham số hoá).
- **Khoá, cardinality, ràng buộc:** `users` 1–0..1 `patients` (UNIQUE `user_id`); `visits` là trục: 1–N `vitals`, `visit_versions`, `prescription_items`, `hospital_data` → `ai_support` → 0..4 `ai_block_reviews` (UNIQUE `ai_support_id, block`); CHECK cho mọi cột trạng thái; `ON DELETE CASCADE` cho dữ liệu phụ thuộc, `SET NULL` cho người thực hiện.
- **Lịch sử dữ liệu:** kết luận → `visit_versions` bất biến; gợi ý AI giữ nguyên văn, quyết định bác sĩ tách riêng; phác đồ cũ chuyển `stopped`; sinh hiệu chỉ thêm.
- **Quan hệ được bảo vệ:** `prescription_items` (đơn nháp của lượt khám) tách khỏi `patient_medications` (phác đồ đã công bố, chụp lại khi publish) và `medication_doses` chỉ trỏ vào bản đã công bố. Nhờ đó bác sĩ sửa nháp không làm hỏng nhật ký liều của bệnh nhân, và bệnh nhân không thấy đơn chưa công bố. Lặp `drug_name, dose` là dư thừa có chủ đích (bản chụp). `UNIQUE(medication_id, dose_date, slot)` chặn ghi trùng. Phân tích: [ERD.md](report/ERD.md#quan-hệ-được-bảo-vệ-visits--prescription_items--patient_medications--medication_doses).
- **Trade-off tự nhận:** FK bệnh nhân trỏ `users` thay vì `patients`; `slots` dạng chuỗi CSV; chưa xoá mềm; `visits` 32 cột; bảng `users_legacy` di sản.

## Câu 8. Toàn vẹn, hiệu năng và bảo mật dữ liệu (7 điểm)

Phân tích: [DATA_INTEGRITY_SECURITY.md](report/DATA_INTEGRITY_SECURITY.md).

- **Luồng ghi được phân tích:** tiếp nhận (`check-in`) và công bố (`publish`).
- **Race condition:** cấp số cũ đọc `MAX+1` rồi ghi ở hai câu → có thể trùng số. Nay cấp số trong một `UPDATE ... WHERE id = ? AND status = 'registered'`, `changes = 0` → 409 ([server.js#L573](src/backend/server.js#L573)). Test `TC-API-07` (tự nhận: chưa tái hiện được lỗi trên mã cũ).
- **Transaction:** công bố ghi 4 bảng; trước đây lỗi giữa chừng có thể làm bệnh nhân mất toàn bộ thuốc đang dùng. Nay chạy trong `db.transaction` ([database.js#L34](src/backend/database.js#L34)); test `TC-API-11` chứng minh rollback.
- **Validation:** `parseVitals`, `normalizeItems` ở server; CHECK trong CSDL.
- **Index + query plan:** 7 index mới; hàng đợi chuyển từ `SCAN visits + TEMP B-TREE` sang `SEARCH USING INDEX`, 6,9 ms → 0,17 ms trên 100.000 lượt ([TEST_REPORT.md §4](report/TEST_REPORT.md#4-benchmark-truy-vấn-hàng-đợi)).
- **Phân quyền:** JWT + `allowRoles`, kiểm tra sở hữu cho dữ liệu bệnh nhân; sửa BUG-04 (API hồ sơ không xác thực). Còn mở: tự đăng ký vai trò bác sĩ, bác sĩ thao tác mọi lượt ([#3](https://github.com/truonghoanglong364/CRE-HINT/issues/3), [#4](https://github.com/truonghoanglong364/CRE-HINT/issues/4)).
- **Backup/restore:** dựa vào khôi phục theo thời điểm của Turso, **chưa diễn tập** ([#11](https://github.com/truonghoanglong364/CRE-HINT/issues/11)); khôi phục logic qua `visit_versions` đã kiểm thử (TC-05).

## Câu 9. Thiết kế API (8 điểm)

- **OpenAPI:** [openapi.yaml](report/openapi.yaml) — 55 thao tác, khớp 55/55 với route trong mã (so tự động), hợp lệ theo `openapi-spec-validator`; có schema, ví dụ request/response, mã lỗi.
- **Ba endpoint được bảo vệ:** [API_DESIGN.md](report/API_DESIGN.md)
  1. `POST /api/visits/{id}/check-in` — chuyển trạng thái nên dùng POST trên tài nguyên con; 400/401/403/404/409; chống tiếp nhận hai lần.
  2. `GET /api/visits/mine` — danh tính lấy từ token, không nhận id (chống IDOR); Privacy Gate.
  3. `PUT /api/visits/{id}/ai-review/{block}` — PUT idempotent theo `(ai_support_id, block)`; quy tắc validation theo quyết định.
- **Test API:** 11 test tích hợp ([api.test.js](src/backend/test/api.test.js)).
- **Tự nhận:** chưa phân trang, chưa versioning trong URI, response trộn snake_case/camelCase, lỗi chưa có mã máy đọc được.

## Câu 10. Phản biện tổng thể và kế hoạch sau Tuần 15 (10 điểm)

**Mức độ hoàn thành:** MVP chạy được, luồng chính đầy đủ; tài liệu đã đồng bộ với mã; còn thiếu bằng chứng người dùng.

**Ba điểm mạnh**
1. Privacy Gate + phiên bản bệnh án + giao dịch khi công bố: dữ liệu kết luận vừa có lịch sử vừa không lộ cho bệnh nhân khi chưa duyệt (giảng viên cũng ghi nhận là điểm khác biệt).
2. AI-CDSS minh bạch: ghi rõ là mô phỏng (`simulated: true`), bác sĩ duyệt từng khối, từ chối phải có lý do, văn bản gốc được giữ.
3. Truy vết và tái lập: RTM nối tới dòng mã và test; ERD/OpenAPI sinh từ mã; CI trên mỗi PR.

**Ba hạn chế / rủi ro còn lại**
1. Phân quyền chưa đủ cho dùng thật (tự đăng ký vai trò bác sĩ, bác sĩ thấy mọi lượt khám).
2. Chưa có bằng chứng hiệu năng production và phản hồi người dùng sau dùng thử.
3. Quy trình nhóm: ít PR/Issue, tài liệu tụt hậu so với mã, có commit của người ngoài nhóm trong lịch sử.

**Nợ kỹ thuật, mức sẵn sàng, kế hoạch:** [BACKLOG_ROADMAP.md](report/BACKLOG_ROADMAP.md) — sẵn sàng cho demo học tập; chỉ thử nghiệm nội bộ sau khi xong B-01…B-03; không dùng cho bệnh nhân thật. Backlog 14 mục có ưu tiên trên [GitHub Issues #3–#16](https://github.com/truonghoanglong364/CRE-HINT/milestone/1).

**Đóng góp và bài học cá nhân** (bảng phân công: [CONTRIBUTIONS.md](CONTRIBUTIONS.md))

| Thành viên | Phần đóng góp chính | Link commit/PR | Bài học cá nhân |
|---|---|---|---|
| TV1 | BA, SRS, sơ đồ, khảo sát, kiểm thử thủ công, biên tập báo cáo; bản demo đầu | [`cea862c`](https://github.com/truonghoanglong364/CRE-HINT/commit/cea862c) | Em viết bản demo đầu và tài liệu yêu cầu từ sớm, nhưng không cập nhật theo mã: đến cuối kỳ báo cáo vẫn ghi 9 bảng, 23 endpoint trong khi mã đã có 18 bảng, 55 endpoint, và FR-5.3 vẫn ghi bệnh nhân tự nhập sinh hiệu dù luồng đã đổi sang nhân viên nhập. Kiểm thử thủ công dồn vào ngày cuối nên một buổi chạy 7 ca đã lộ 4 lỗi. Lần sau em sẽ cập nhật RTM và chạy lại ca kiểm thử sau mỗi đợt gộp mã, và gửi khảo sát ngay khi có bản demo thay vì đợi cuối kỳ. |
| TV2 | Backend, thiết kế hệ thống, triển khai, sửa lỗi, test, CI | [commits](https://github.com/truonghoanglong364/CRE-HINT/commits/main?author=truonghoanglong364), [PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2) | Phần lớn mã Tuần 11–12 em viết cùng Claude Code và chỉ chạy thử bằng tay, nên hai lỗi (`/api/me` lỗi 500, API sửa hồ sơ không cần đăng nhập) và mật khẩu demo viết cứng trong mã nằm trong sản phẩm đến tận tuần cuối mới phát hiện. Từ đó em viết test trước khi nhận mã do AI sinh, bật CI để mỗi PR đều phải qua test, và không để mật khẩu hay khoá nào trong mã nguồn. Việc lịch sử repo có commit của người ngoài nhóm cũng cho em thấy cần bảo vệ nhánh `main` và chỉ gộp qua PR có review ngay từ đầu. |
| TV3 | Thiết kế lại giao diện, hệ thống thiết kế, slide | [PR #1](https://github.com/truonghoanglong364/CRE-HINT/pull/1) | PR #1 của em gộp cả việc thiết kế lại giao diện vào một commit, sửa hơn 20 tệp, nên khi gộp với luồng tiếp nhận mới bị xung đột nhiều và phải sửa tay. Em học được là nên chia PR nhỏ theo từng màn hình và cập nhật nhánh chính thường xuyên. Với slide, bản đầu có MSSV, mật khẩu demo và email tài khoản demo cũ không đăng nhập được; từ đó em kiểm tra lại mọi thông tin trên slide với bản demo thật và tách riêng dữ liệu cá nhân trước khi đưa lên chỗ công khai. |

---

**Xác nhận của nhóm:** nội dung phản ánh đúng quá trình thực hiện; mọi sử dụng AI đã khai báo trong [AI_USAGE.md](AI_USAGE.md); dữ liệu khảo sát đã ẩn danh; từng thành viên giải thích được phần việc của mình.
