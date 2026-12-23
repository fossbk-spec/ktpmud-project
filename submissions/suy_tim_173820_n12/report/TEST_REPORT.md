# Báo cáo kiểm thử — CRE-HINT

Hai lớp kiểm thử: (1) 7 ca thủ công TC-01…TC-07 chạy trên bản triển khai ngày 19/12/2026; (2) 15 test tự động chạy trên CI cho mỗi pull request từ ngày 19/12/2026.

## 1. Môi trường

| Mục | Giá trị |
|---|---|
| Mã nguồn | `src/` = CRE-HINT tại commit ghi trong [README](../README.md); thủ công chạy trên commit `5fb867e` (trước khi sửa lỗi) |
| Runtime | Node.js 22 (CI `ubuntu-latest`), Node 20 trở lên vẫn chạy được |
| CSDL khi test tự động | SQLite file tạm, tạo mới mỗi lần chạy, xoá khi xong; không cần mạng, không cần `.env` |
| CI | [`.github/workflows/ci.yml`](../src/.github/workflows/ci.yml): job *Backend tests* (`npm ci && npm test`), job *Frontend lint + build* |
| Kết quả CI | Xanh trên [CRE-HINT PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2) (tab Checks) |

Tái lập:

```bash
cd src/backend && npm ci && npm test              # 15 test
npm run test:coverage                              # độ phủ
npm run bench                                      # benchmark truy vấn hàng đợi
cd ../frontend && npm ci && npm run lint && npm run build
```

## 2. Test tự động (19/12/2026, nhánh `main` sau khi gộp PR #2)

| ID | Nội dung | Yêu cầu | Kết quả |
|---|---|---|---|
| TC-API-01 | Health check | — | Pass |
| TC-API-02 | Đăng nhập bằng mã BN; sai mật khẩu 401; thiếu dữ liệu 400 | FR-6.1 | Pass |
| TC-API-03 | `/api/me` trả 200 và đúng họ tên, mã BN (hồi quy BUG-01) | FR-6.1 | Pass |
| TC-API-04 | Sửa hồ sơ: không token 401, người khác 403, chính mình 200 (hồi quy BUG-04) | FR-6.2 | Pass |
| TC-API-05 | Bệnh nhân gọi API bác sĩ 403, xem sinh hiệu người khác 403 | FR-6.2 | Pass |
| TC-API-06 | Tiếp nhận: SpO2 150 → 400, hợp lệ → `waiting` số 1, tiếp nhận lại → 409 | FR-1.3 | Pass |
| TC-API-07 | Hai tiếp nhận đồng thời nhận hai số khác nhau | FR-1.3 | Pass (xem ghi chú) |
| TC-API-08 | Privacy Gate: nháp bị ẩn, công bố xong thấy kết luận và 1 thuốc, có ≥ 2 phiên bản | FR-4.2, 4.5, 5.2 | Pass |
| TC-API-09 | AI-CDSS: thiếu HIS → 400, `simulated = true`, từ chối thiếu lý do → 400, accept-all → `accepted` | FR-2.x, 3.x | Pass |
| TC-API-10 | Ghi liều: thuốc người khác 404, bỏ liều thiếu lý do 400, đã uống 200 | FR-5.5 (đề xuất) | Pass |
| TC-API-11 | Giao dịch: lỗi sau khi ghi → rollback, số phiên bản không đổi | FR-4.5 | Pass |
| TC-API-12 | Lượt đã tiếp nhận cho ngày khác: hàng đợi bác sĩ hôm nay báo số lượt chờ ở ngày đó; xem đúng ngày thì thấy lượt | FR-1.3, FR-1.4 | Pass |
| TC-UNIT-01 | `normalizeItems` chuẩn hoá dòng thuốc, lọc buổi lạ | FR-4.1 | Pass |
| TC-UNIT-02 | `normalizeItems` từ chối thiếu tên, thiếu buổi, số ngày ngoài 1–365 | FR-4.1 | Pass |
| TC-UNIT-03 | `addDays` qua tháng, qua năm | — | Pass |

Đầu ra thực tế:

```
✔ TC-API-01 health check trả 200 (774.801964ms)
✔ TC-API-02 đăng nhập bằng mã bệnh nhân; sai mật khẩu trả 401 (89.569012ms)
✔ TC-API-03 /api/me trả thông tin người dùng (hồi quy lỗi 500 cũ) (4.674916ms)
✔ TC-API-04 sửa hồ sơ bệnh nhân cần đăng nhập và đúng chủ hồ sơ (9.139502ms)
✔ TC-API-05 phân quyền: bệnh nhân không xem được danh sách bệnh nhân hay chỉ số người khác (5.870322ms)
✔ TC-API-06 tiếp nhận: kiểm tra sinh hiệu, cấp số, chặn tiếp nhận hai lần (12.473301ms)
✔ TC-API-07 hai quầy tiếp nhận cùng lúc không cấp trùng số thứ tự (15.144849ms)
✔ TC-API-08 Privacy Gate: bệnh nhân không thấy bản nháp, chỉ thấy sau khi công bố (17.788934ms)
✔ TC-API-09 AI-CDSS: bác sĩ từ chối gợi ý phải ghi lý do (13.451813ms)
✔ TC-API-10 bệnh nhân ghi nhận liều thuốc của mình; không ghi được thuốc người khác (9.858762ms)
✔ TC-API-11 giao dịch công bố: lỗi giữa chừng thì không ghi gì (rollback) (1.304602ms)
✔ TC-API-12 lượt khám ngày khác đã tiếp nhận: hàng đợi bác sĩ báo ngày còn bệnh nhân chờ (13.770041ms)
✔ TC-UNIT-01 normalizeItems nhận dòng thuốc hợp lệ và lọc buổi uống lạ (1.394569ms)
✔ TC-UNIT-02 normalizeItems từ chối thiếu tên thuốc, thiếu buổi uống, số ngày ngoài 1-365 (0.220321ms)
✔ TC-UNIT-03 addDays cộng ngày theo UTC, qua tháng (0.315648ms)
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1169.823318
```

**Kiểm chứng test bắt được lỗi:** chạy cùng bộ test trên `server.js` cũ (commit `5fb867e`, chỉ thêm phần export để test được): TC-API-03 và TC-API-04 **thất bại**, đúng hai lỗi BUG-01 và BUG-04. Các ca còn lại qua.

**Ghi chú TC-API-07:** trên mã cũ ca này cũng qua, vì SQLite cục bộ chạy các câu lệnh của một tiến trình lần lượt nên không tái hiện được tranh chấp. Bản sửa (cấp số trong một câu `UPDATE ... WHERE status = 'registered'`) loại bỏ khoảng hở giữa đọc `MAX` và ghi; rủi ro trên Turso qua mạng được lập luận, chưa đo được.

## 3. Độ phủ (`npm run test:coverage`)

| Tệp | Dòng | Nhánh | Hàm |
|---|---|---|---|
| `database.js` | 91,0% | 69,6% | 100% |
| `medications.js` | 95,8% | 71,3% | 85,0% |
| `server.js` | 59,5% | 59,7% | 48,8% |

Phần `server.js` chưa phủ: thống kê bác sĩ, lịch làm việc, ICD-10, SOAP, chỉ định xét nghiệm, tương tác thuốc, ký số, mẫu kết quả, xuất bệnh án, các nhánh `catch` 500. Đây là các chức năng phụ ngoài luồng chính; chúng mới chỉ được thử thủ công.

## 4. Benchmark truy vấn hàng đợi

`npm run bench` tạo N lượt khám giả lập trên CSDL tạm rồi đo truy vấn hàng đợi một ngày (50 lần, lấy trung bình), có index `idx_visits_date_queue` và khi ép bỏ index (`NOT INDEXED`):

```
Đã tạo 20000 lượt khám giả lập.
Có index idx_visits_date_queue: 0.23 ms/truy vấn | plan: SEARCH visits USING INDEX idx_visits_date_queue (visit_date=?)
Ép không dùng index (NOT INDEXED): 1.43 ms/truy vấn | plan: SCAN visits ; USE TEMP B-TREE FOR ORDER BY
Đã tạo 100000 lượt khám giả lập.
Có index idx_visits_date_queue: 0.17 ms/truy vấn | plan: SEARCH visits USING INDEX idx_visits_date_queue (visit_date=?)
Ép không dùng index (NOT INDEXED): 6.86 ms/truy vấn | plan: SCAN visits ; USE TEMP B-TREE FOR ORDER BY
```

Độ trễ HTTP của 4 API đọc chính trên server cục bộ, dữ liệu seed, 200 lượt tuần tự mỗi API (`scripts/bench-api.js`):

| API | n | p50 (ms) | p95 (ms) | max (ms) |
|---|---|---|---|---|
| GET /api/visits/queue (bác sĩ) | 200 | 3.0 | 4.5 | 8.8 |
| GET /api/patients (bác sĩ) | 200 | 3.4 | 6.6 | 10.9 |
| GET /api/visits/mine (bệnh nhân) | 200 | 1.7 | 2.3 | 6.2 |
| GET /api/medications/mine (bệnh nhân) | 200 | 2.0 | 2.3 | 6.3 |

Giới hạn: số đo trên máy cục bộ (container 4 nhân, SQLite file). Bản Render dùng Turso qua mạng và gói miễn phí ngủ khi không có truy cập (lần đầu khoảng 1 phút), nên **chưa** khẳng định NFR-01 (p95 < 500 ms) trên production.

## 5. Kiểm thử thủ công trên bản triển khai (19/12/2026)

Chạy trên https://cre-hint.onrender.com, commit `5fb867e`, tài khoản bệnh nhân demo BN0013; ảnh trong [`screenshots/`](screenshots/).

| Mã | Kết quả mong đợi | Kết quả thực tế | Đánh giá | Ảnh |
|---|---|---|---|---|
| TC-01 | Bác sĩ vào đúng màn hình; bệnh nhân gọi API bác sĩ bị 403 | Đăng nhập bác sĩ 200, mở hàng đợi 200; sai mật khẩu 401; token bệnh nhân gọi `/api/visits/queue`, `/api/stats/doctor` → 403; token nhân viên gọi `/api/patients` → 403; không token 401 | Đạt | [login.png](screenshots/login.png) |
| TC-02 | `waiting`, số liên tục, bệnh nhân thấy số và người chờ | Tạo lượt trực tiếp 201; tiếp nhận 200, số #1; lượt thứ hai số #2; tiếp nhận lại 409; bệnh nhân thấy #1, 0 người phía trước | Đạt | [reception.png](screenshots/reception.png) |
| TC-03 | `waiting → called → in_progress` hoặc `absent` | Lượt #1 called → in_progress; lượt #2 called → absent; bệnh nhân nhận 2 thông báo | Đạt | [queue.png](screenshots/queue.png) |
| TC-04 | Lưu dữ liệu viện; đủ 4 khối gợi ý | HIS valid, cảnh báo thiếu BNP/NT-proBNP, sinh hiệu lấy từ lần đo tại quầy; 4 khối; đồng ý toàn bộ → 4/4 | Đạt | [ai.png](screenshots/ai.png) |
| TC-05 | 2 phiên bản; khôi phục đúng bản 1 | Bản #1 (Bisoprolol 2,5 mg), #2 (5 mg); khôi phục #1 đúng nội dung, sinh thêm #3 | Đạt | [editor.png](screenshots/editor.png) |
| TC-06 | Nháp bị ẩn; công bố xong thấy đủ | Trước công bố các trường rỗng; sau công bố thấy kết luận, 2 thuốc, ngày tái khám, thông báo | Đạt | [patient_result.png](screenshots/patient_result.png) |
| TC-07 | Sinh hiệu hợp lệ được lưu; vượt ngưỡng bị từ chối | SpO2 150 → 400; cân nặng 0 → 400; bộ hợp lệ lưu và hiện trong lịch sử | Đạt (kèm BUG-02) | [patient_vitals.png](screenshots/patient_vitals.png) |

## 6. Lỗi phát hiện và xử lý

| Mã | Mô tả | Mức | Trạng thái | Bằng chứng sửa |
|---|---|---|---|---|
| BUG-01 | `GET /api/me` luôn 500 (chọn cột `name` không tồn tại) | Trung bình | Đã sửa | PR #2, TC-API-03 |
| BUG-02 | Khôi phục phiên đăng nhập không tải sinh hiệu ở Tổng quan bệnh nhân | Thấp | Đã sửa | PR #2 (`App.jsx`), chưa có test giao diện |
| BUG-03 | Sau khôi phục phiên bản, ô "Hẹn ngày tái khám" phía bác sĩ để trống | Thấp | **Chưa sửa** | Backlog B-07 |
| BUG-04 | `PUT /api/patients/:userId/profile` không cần đăng nhập | **Cao** (ai cũng sửa được hồ sơ) | Đã sửa | PR #2, TC-API-04 |
| BUG-05 | Bác sĩ lưu nháp sau khi đã công bố làm kết quả quay về `draft`, bệnh nhân mất quyền xem | Trung bình | **Chưa sửa** (phát hiện khi viết RTM) | Backlog B-03 |

## 7. Chưa kiểm thử

- Kiểm thử tải và đo p95 trên bản Render/Turso.
- Kiểm thử giao diện tự động (chưa có Playwright/Vitest cho React).
- Kiểm thử bảo mật có công cụ (OWASP ZAP, kiểm thử xâm nhập). `npm audit` ngày 19/12 báo 4 lỗ hổng ở backend (2 cao) và 2 ở frontend (1 nghiêm trọng, trong công cụ build); đã cập nhật phụ thuộc trong PR #2, chạy lại còn 0. Bước `npm audit` chưa đưa vào CI.
- Khôi phục từ bản sao lưu Turso.
