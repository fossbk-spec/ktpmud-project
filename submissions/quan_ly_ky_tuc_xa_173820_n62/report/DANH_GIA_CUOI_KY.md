# Phiếu trả lời đánh giá cuối kỳ đồ án — Nhóm 173820_n62

> Bản dự thảo tổng hợp từ hồ sơ repository và tài liệu người dùng cung cấp. Điền link PR chính thức và thông tin cá nhân trên bản nộp riêng. Không đưa MSSV/email thật vào repository công khai.

| Trường | Nội dung |
|---|---|
| Lớp / Nhóm | 173820 / 173820_n62 (Nhóm 62) |
| Case study | CS-12 — Hệ thống Quản lý Ký túc xá B5 HUST |
| Thành viên | 173820_tv1; 173820_tv2 (mã ẩn danh) |
| Ngày kiểm tra | 20/12/2026 |
| Nhánh | `submit/quan_ly_ky_tuc_xa-173820_n62` |
| Commit workspace | `2ae5e7d9541218284847de0fa19e5d91a7f83d80` |
| Link Pull Request | **Nhóm điền link PR chính thức** |

## 1. Tái dựng toàn bộ quy trình SDLC

**Câu hỏi:** Trình bày các giai đoạn nhóm đã thực hiện từ xác định vấn đề, khảo sát, yêu cầu, thiết kế, lập trình, kiểm thử, triển khai đến đánh giá. Nêu đầu vào, đầu ra, người chịu trách nhiệm và quyết định quan trọng của từng giai đoạn.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

| Giai đoạn | Đầu vào/hoạt động | Artifact đầu ra | Trách nhiệm theo hồ sơ |
|---|---|---|---|
| Khởi tạo/phạm vi | Chọn bài toán KTX B5, xác định quản lý và sinh viên là hai vai trò | [README](../README.md), [submission.json](../submission.json) | tv1 điều phối; tv1, tv2 cùng phân tích |
| Khảo sát/yêu cầu | Tìm hiểu quy trình quản lý giấy/Excel, báo hỏng qua Zalo; xác định chức năng | [SRS](./SRS.md), [TRACEABILITY](./TRACEABILITY.md) | tv1, tv2 |
| Thiết kế | Thiết kế kiến trúc, ERD, hợp đồng API, quyết định kỹ thuật | [C4_MODEL](./C4_MODEL.md), [ERD/data dictionary](./ERD_AND_DATA_DICTIONARY.md), [openapi.yaml](./openapi.yaml), [ADR](./ADR.md) | tv2 chính ERD/backend; tv1 phối hợp |
| Xây dựng | SPA và backend Node.js không phụ thuộc thư viện ngoài; seed dữ liệu synthetic | `src/frontend/index.html`, `src/backend/{server,store,seedData,audit}.js` | tv1 chính frontend; tv2 chính backend |
| Kiểm thử/rà soát | Unit/E2E, RBAC, validation, rollback, audit, dữ liệu synthetic | [TEST_REPORT](./TEST_REPORT.md), `src/tests`, [AI_REPORT](./AI_REPORT.md) | tv2 chính; cả hai rà soát |
| Demo/đánh giá | Trình diễn các luồng; tổng hợp khảo sát người dùng | `report.docx`, 19 phản hồi; tóm tắt tại [TEST_REPORT](./TEST_REPORT.md) | tv1, tv2 |
| Đóng gói/nộp | Đồng bộ code/tài liệu, slide, khai báo AI và phân công | README, [AI_USAGE](./AI_USAGE.md), [CONTRIBUTIONS](./CONTRIBUTIONS.md) | tv1 tổng hợp/nộp; tv2 phối hợp |

Quyết định lớn là chuyển từ SPA chỉ dùng `localStorage` sang backend Node.js + kho JSON để có RBAC phía server, audit và rollback. Bằng chứng ở ADR-001. Hồ sơ hiện không có liên kết Issue/Milestone hoặc biên bản phê duyệt nên nhóm không khẳng định đã có các artifact đó.

**Khác biệt phiên bản cần nói rõ:** `report.docx` còn mô tả demo giữa kỳ là SPA tĩnh dùng localStorage, trong khi code và Markdown hiện tại mô tả backend Node.js. Cần thống nhất cách giải thích hai bản/kiểu triển khai trước khi nộp.

## 2. Truy vết từ vấn đề đến sản phẩm

**Câu hỏi:** Chọn ít nhất hai yêu cầu quan trọng và chứng minh chuỗi truy vết: vấn đề người dùng → yêu cầu/User Story → acceptance criteria → thiết kế → mã nguồn/API/database → test case → kết quả demo. Nêu khoảng trống nếu có.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

### A. Import sinh viên

- Vấn đề: quản lý dữ liệu thủ công, tốn thời gian và dễ sai.
- Yêu cầu: FR-01/US-01, nạp batch, kiểm tra dữ liệu và sức chứa.
- Thiết kế: `students` tham chiếu `rooms`; các quy tắc trong [ERD/data dictionary](./ERD_AND_DATA_DICTIONARY.md).
- API/code: `POST /api/v1/students/import` trong [OpenAPI](./openapi.yaml), triển khai ở `src/backend/server.js` và `store.js`.
- Test: UT-05 validation; E2E-03 email lỗi trả 400, phòng đầy trả 409 và batch rollback; xem [TEST_REPORT](./TEST_REPORT.md).
- Kết luận: test tự động có bằng chứng; chưa có log đo import 100 dòng qua UI cho từng định dạng, nên chưa kết luận đạt NFR ≤3 giây.

### B. Báo hỏng CSVC

- Vấn đề: tin nhắn báo hỏng có thể trôi, khó theo dõi theo phòng.
- Yêu cầu: FR-02/US-02, gửi mô tả/ảnh và cập nhật trạng thái.
- Thiết kế: thực thể `repairs`, kiểm tra MIME/kích thước ảnh; xem ERD/data dictionary.
- API: `POST /api/v1/repairs`, `PATCH /api/v1/repairs/{id}` trong [OpenAPI](./openapi.yaml).
- Test: E2E-05 xác nhận PNG tạo phiếu (201), PDF bị từ chối (415), cập nhật DONE (200); xem [TEST_REPORT](./TEST_REPORT.md).
- Kết luận: luồng API được test; phản hồi khảo sát còn ghi nhận một trường hợp nút/điều hướng cần rà soát UI.

## 3. Quản lý thay đổi và quyết định kỹ thuật

**Câu hỏi:** Nêu hai thay đổi lớn so với kế hoạch ban đầu. Phân tích nguyên nhân, tác động đến phạm vi/kiến trúc/tiến độ/chất lượng và cách nhóm phê duyệt hoặc kiểm soát thay đổi.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

1. **SPA localStorage → backend Node.js/KTXStore.** Bản giữa kỳ không đồng bộ được dữ liệu giữa trình duyệt và không thực thi RBAC ở server. Backend thêm API, kho JSON, audit, validation và rollback. Lợi ích là kiểm soát truy cập và tái lập test tốt hơn; đánh đổi là phải quản lý server, file dữ liệu; JSON chưa có index hay khóa ghi đồng thời đa tiến trình. Bằng chứng: ADR-001, README và commit được liệt kê tại [CONTRIBUTIONS](./CONTRIBUTIONS.md).
2. **Loại bản nháp Express/CORS và khóa phạm vi static file.** Nháp có dependency chưa khai báo, nguy cơ phục vụ lộ code/data và credential demo cứng. Bản hiện tại dùng `node:http`, chỉ phục vụ frontend; E2E-00 kiểm tra đường dẫn backend trả 404. Bằng chứng: ADR-001/003, [AI_USAGE](./AI_USAGE.md), [TEST_REPORT](./TEST_REPORT.md).

VietQR chỉ tạo thông tin chuyển khoản; quản lý xác nhận thủ công, chưa có webhook ngân hàng. Đây là giới hạn phạm vi được nêu trong ADR-002. Hồ sơ có ADR/commit nhưng không có biên bản họp hoặc Issue, nên nếu giảng viên hỏi quy trình phê duyệt, nhóm cần kể đúng cách nhóm đã thống nhất thực tế.

## 4. Chất lượng triển khai và khả năng tái lập

**Câu hỏi:** Chứng minh người khác có thể cài đặt, chạy, kiểm thử và tái hiện ít nhất ba kịch bản chính của hệ thống. Nêu lỗi còn tồn tại và giới hạn phiên bản hiện tại.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

Theo [README](../README.md), cần Node.js 18+, vào `src/`, chạy `npm start` (local `127.0.0.1:5000`), `npm test` hoặc `npm run test:coverage`; không cần package ngoài. Bản demo web được README dẫn: https://quanlyktxb5hust-6fb3.vercel.app/

Ba kịch bản: (1) quản lý import SV, thử batch lỗi; (2) SV gửi phiếu sửa chữa kèm ảnh, quản lý cập nhật; (3) SV tạo VietQR, quản lý đối soát/duyệt thủ công — không chuyển tiền thật.

[TEST_REPORT](./TEST_REPORT.md) ghi 14/14 unit/E2E đạt, 0 fail/skip; lần chạy mới trong workspace mất 177,75 ms; line coverage 72,71%, branch 59,28%, function 82,42%. Có test token/RBAC, rollback, bill, ảnh, audit, backup/restore. Chi tiết xem phần phụ lục minh chứng ở cuối tài liệu.

Giới hạn: kho JSON đơn tiến trình, không index/khóa ghi đa tiến trình; chưa thấy bằng chứng CI; các phép đo UI/NFR và quét QR nhiều ngân hàng chưa có log chi tiết; có phản hồi về cỡ chữ/bảng mobile. `report.docx` chưa đồng bộ mô tả backend cuối với demo localStorage giữa kỳ, cần phân biệt rõ hai phiên bản.

## 5. Đánh giá kết quả project

**Câu hỏi:** Xác định các chỉ số dùng để đánh giá project và so sánh kết quả với mục tiêu ban đầu. Phân biệt chỉ số chức năng, chất lượng kỹ thuật và tác động đến người dùng/nghiệp vụ.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

| Nhóm chỉ số | Mục tiêu/phương pháp | Kết quả có bằng chứng | Kết luận |
|---|---|---|---|
| Chức năng/backend | 12 nhóm chức năng; test các luồng trọng yếu | 14/14 test tự động đạt; gồm RBAC, import rollback, bills, repairs, audit, backup/restore | Đạt phần đã test; không suy ra mọi UI use case đã test |
| Chất lượng kỹ thuật | npm run test:coverage | Lần chạy mới 177,75 ms; line 72,71%, branch 59,28%, function 82,42% | Đo backend; chưa đại diện coverage frontend |
| Hiệu năng NFR | chuyển trang ≤100 ms; import 100 SV ≤3 s | Chưa có log/bảng đo chi tiết trong TEST_REPORT | Chưa đủ bằng chứng kết luận đạt |
| Người dùng | khảo sát demo | 19 phản hồi; 4,17/5 trên 8 tiêu chí trong `report.docx`; 16/17 (94,1%) không gặp trở ngại | Tích cực trong mẫu nhỏ, không suy rộng toàn KTX |
| Nhu cầu/nghiệp vụ | tổng hợp đề xuất | 12/19 chọn đọc ảnh đồng hồ điện/nước; 9/19 chọn thông báo tự động; 2/17 nêu chữ/bảng nhỏ trên mobile | Backlog theo phản hồi, chưa đo tác động vận hành trước/sau |

Nguồn: [TEST_REPORT](./TEST_REPORT.md), `report.docx`, [SRS](./SRS.md). Chưa có số liệu đo giảm thời gian xử lý hoặc chi phí thật.

## 6. Khảo sát và phản hồi người dùng

**Câu hỏi:** Mô tả đối tượng, số lượng, cách tuyển chọn, nhiệm vụ dùng thử, câu hỏi khảo sát và cách bảo vệ dữ liệu. Tổng hợp phản hồi tích cực, vấn đề chính và ít nhất ba cải tiến ưu tiên.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

Báo cáo Word ghi nhận 19 người thử; 10/19 đã trải nghiệm cả hai vai trò; 15/19 dùng điện thoại ít nhất một phần. Câu hỏi trở ngại có 17 phản hồi: 16/17 không gặp trở ngại, 2/17 ghi nhận chữ/bảng nhỏ trên điện thoại, 1/17 nêu nút/điều hướng cần kiểm tra. Câu hỏi tương lai cho phép chọn nhiều: đọc ảnh đồng hồ 12/19, thông báo tự động 9/19, chat 7/19. Vì mẫu nhỏ và cách tuyển chọn không được ghi đủ, không suy rộng ra cư dân toàn KTX.

Hồ sơ hiện có biểu đồ/tóm tắt trong `report.docx` và bảng tại TEST_REPORT mục 6. Chưa thấy form gốc, raw data ẩn danh, nguyên văn nhiệm vụ/câu hỏi hay bằng chứng đồng ý trong report; chỉ bổ sung nếu nhóm thực sự có.

Ưu tiên cải tiến: **P1** tăng cỡ chữ/tối ưu bảng và kiểm thử nút mobile; **P1** thông báo trạng thái hóa đơn/sửa chữa; **P2** nghiên cứu đọc ảnh đồng hồ có bước kiểm tra sai số; **P2** bổ sung kiểm thử UI trên điện thoại thật và ghi log. Thứ tự dựa trên phản hồi và độ an toàn nghiệp vụ, không coi đề xuất là chức năng đã có.

## 7. Cơ sở dữ liệu và ERD

**Câu hỏi:** Bảo vệ ERD hiện tại: thực thể, thuộc tính, khóa chính/ngoại, cardinality, ràng buộc và cách xử lý lịch sử dữ liệu. Chọn một quan hệ quan trọng và giải thích vì sao thiết kế tránh được bất nhất hoặc dư thừa không cần thiết. Nêu bằng chứng schema/migration, dữ liệu mẫu và code truy cập dữ liệu.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

Runtime là JSON `data/db.json`, gồm `managerAccount`, `rooms`, `students`, `bills`, `repairs`, `feedbacks`, `notices`; audit ghi riêng `data/audit.jsonl`. ERD/data dictionary ở [ERD_AND_DATA_DICTIONARY](./ERD_AND_DATA_DICTIONARY.md).

ID/mã như `rooms.id`, `students.mssv`, `bills.id`, `repairs.id` đóng vai trò khóa; `rooms.id` là tham chiếu logic từ SV, bills, repairs. Vì không dùng RDBMS/migration, các quan hệ này do code validation kiểm tra, không phải FK được DBMS cưỡng chế. Một phòng có nhiều SV, bills và phiếu sửa chữa. Ràng buộc gồm sức chứa, bill duy nhất theo phòng/kỳ, phí không âm, RBAC trạng thái bill, loại/kích thước ảnh.

Quan hệ phòng–sinh viên: trạng thái đầy/trống và occupancy được tính lại từ SV đang ở để tránh lưu trùng nguồn. Trade-off: phù hợp demo nhỏ, nhưng không có index/row lock. Một số người gửi repair/feedback đang lưu chuỗi tên+mã thay vì FK chuẩn hóa. Audit nối tiếp và bill có paidAt; backup/restore qua API, chưa chứng minh backup tự chạy hàng ngày.

Hồ sơ có ERD/data dictionary và seed data nhưng không có schema/migration RDBMS. Cần gọi đây là mô hình logic cộng JSON implementation, không khẳng định DBMS cưỡng chế FK.

## 8. Toàn vẹn, hiệu năng và bảo mật dữ liệu

**Câu hỏi:** Phân tích một truy vấn hoặc luồng ghi dữ liệu quan trọng. Nêu transaction, validation, index, phân quyền, backup, xử lý lỗi/truy cập đồng thời phù hợp với project.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

Luồng import: quản lý lấy Bearer token; endpoint kiểm tra vai trò, trường bắt buộc, email/điện thoại, trùng lặp và sức chứa; có dòng lỗi thì rollback batch; ghi JSON qua file tạm rồi rename; audit ghi import/rollback. E2E-03 xác nhận email lỗi trả 400 và phòng đầy trả 409. RBAC kiểm tra 401/403; E2E-06 kiểm tra backup/restore. Nguồn: [TEST_REPORT](./TEST_REPORT.md), [ERD](./ERD_AND_DATA_DICTIONARY.md).

Đây không phải transaction đa bảng của PostgreSQL: không có query plan/index B-Tree/row lock và chưa giải quyết ghi đồng thời nhiều process. Không tuyên bố benchmark truy vấn khi chưa có số liệu. Dữ liệu seed synthetic, API có token và vai trò, static file bị giới hạn. Tuy nhiên ADR/ERD ghi mật khẩu còn lưu dạng có thể đọc trong JSON để tương thích luồng khôi phục demo; production cần hash chậm có salt, reset token hết hạn, HTTPS, session bền vững và diễn tập backup/restore. Không dùng credential hoặc dữ liệu demo trong vận hành thật.

## 9. Thiết kế API

**Câu hỏi:** Chọn ít nhất ba endpoint quan trọng và bảo vệ URI, phương thức HTTP, request/response, validation, status, lỗi, xác thực/phân quyền, idempotency, pagination hoặc versioning khi phù hợp.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

[OpenAPI](./openapi.yaml) dùng Bearer opaque session token và version prefix `/api/v1`.

| Endpoint | Thiết kế | Validation/quyền/lỗi |
|---|---|---|
| `POST /api/v1/students/import` | POST tạo batch SV | MANAGER; 400 dữ liệu sai; 409 trùng/phòng đầy; rollback batch |
| `POST /api/v1/repairs` | POST tạo phiếu báo hỏng | STUDENT; kiểm tra mô tả/ảnh; 201 thành công, 400 dữ liệu sai, 413 ảnh quá lớn, 415 MIME không hỗ trợ |
| `PATCH /api/v1/bills/{id}/status` | PATCH trạng thái bill | MANAGER duyệt; 403 không quyền, 404 không có ID, 400 trạng thái sai |

401 là token thiếu/sai; 403 là thiếu quyền. Danh sách chưa ghi nhận idempotency key hoặc pagination; import cần tránh retry lặp từ client. Bằng chứng test tại TEST_REPORT; handler ở `src/backend/server.js`, logic ở `store.js`.

## 10. Phản biện tổng thể và kế hoạch sau Tuần 15

**Câu hỏi:** Tự đánh giá mức độ hoàn thành. Nêu ba điểm mạnh, ba hạn chế/rủi ro, nợ kỹ thuật, mức sẵn sàng triển khai và kế hoạch cải tiến ưu tiên. Mỗi thành viên nêu phần đóng góp và một bài học cá nhân.

**Trả lời:**

Minh chứng chi tiết và giới hạn bằng chứng: phụ lục minh chứng được gộp ở cuối tài liệu.

**Mức hoàn thành:** MVP/prototype có SPA, backend/API cục bộ, hai vai trò, dữ liệu synthetic, test tự động và artifact phân tích/thiết kế. Chưa sẵn sàng vận hành KTX thật.

**Ba điểm mạnh:** (1) truy vết yêu cầu tới API/schema/test cho luồng chính; (2) 14/14 unit/E2E đạt, bao gồm RBAC/rollback/ảnh/backup; (3) dữ liệu demo synthetic, có audit, AI usage và contribution report.

**Ba hạn chế/rủi ro:** (1) JSON đơn tiến trình, thiếu index và khóa ghi đồng thời; (2) mật khẩu dạng có thể đọc trong JSON và đối soát ngân hàng thủ công; (3) một số NFR/UI thiếu log, khảo sát nhỏ, report.docx chưa đồng bộ mô tả backend cuối.

**Roadmap:** P0 thống nhất báo cáo Word/README, xác nhận PR và commit; P1 hash mật khẩu/reset token/HTTPS, backup có quy trình, mobile và NFR logs; P2 SQLite/PostgreSQL, migration/FK/index/transaction và kiểm tra concurrency; P3 thông báo, tích hợp ngân hàng được phê duyệt, OCR đồng hồ và mở rộng tòa nhà sau kiểm thử.

Theo [CONTRIBUTIONS](./CONTRIBUTIONS.md), tv1 chính PM/điều phối, UI/UX/frontend, tổng hợp báo cáo/slide; tv2 chính ERD/backend/dữ liệu/test/bảo mật AI; cả hai cùng BA và khảo sát. Git không phản ánh hết đóng góp ngoài GitHub. **Mỗi thành viên tự viết một bài học cá nhân** trước bảo vệ; hồ sơ hiện không có nội dung đó nên không tự bịa.

## Tài liệu đối chiếu

[README](../README.md) · [SRS](./SRS.md) · [TRACEABILITY](./TRACEABILITY.md) · [ADR](./ADR.md) · [C4](./C4_MODEL.md) · [ERD](./ERD_AND_DATA_DICTIONARY.md) · [OpenAPI](./openapi.yaml) · [TEST_REPORT](./TEST_REPORT.md) · [AI_USAGE](./AI_USAGE.md) · [CONTRIBUTIONS](./CONTRIBUTIONS.md)

> Thành viên cần tự xác nhận số liệu, trải nghiệm, phần đóng góp và hiểu nội dung để trả lời khi bảo vệ.

---

# Minh chứng chi tiết được gộp theo từng câu

# Phụ lục minh chứng đánh giá cuối kỳ — Nhóm 173820_n62

> Ghi rõ bằng chứng có thể kiểm tra và việc chưa có bằng chứng. Không tạo kết quả khảo sát, phép đo UI hoặc hoạt động PR giả.

## 0. Biên bản kiểm tra có thể tái lập

- Ngày: 20/12/2026.
- Nhánh: submit/quan_ly_ky_tuc_xa-173820_n62.
- Commit HEAD: 2ae5e7d9541218284847de0fa19e5d91a7f83d80.
- Môi trường: Node.js v26.13.1; npm 11.20.0.
- Lệnh: từ thư mục src, npm run test:coverage.
- Kết quả lần chạy workspace: 14 tests, 14 pass, 0 fail, 0 skipped, exit code 0; runner duration 177.7484 ms.
- Coverage: line 72.71%, branch 59.28%, function 82.42%.
- Phạm vi: unit/backend/API trong src/tests/unit.test.js và src/tests/e2e.test.js. Không bao gồm đo UI bằng Chrome, import Excel thật qua browser hoặc quét QR bằng app ngân hàng.
- TEST_REPORT.md và README ghi lần chạy trước 404.08 ms. Thời gian thay đổi theo môi trường/lần chạy; dùng số mới 177.75 ms cho lần chạy này.

| Test ID | Kết quả lần chạy | Tệp kiểm chứng |
|---|---|---|
| E2E-00 | Pass: SPA 200; backend/server.js 404 | src/tests/e2e.test.js |
| E2E-01 | Pass: health check; token thiếu/sai 401 | src/tests/e2e.test.js |
| E2E-02 | Pass: RBAC; student bị chặn endpoint quản trị/tự duyệt bill, 403 | src/tests/e2e.test.js |
| E2E-03 | Pass: import lỗi 400, phòng đầy 409, rollback | src/tests/e2e.test.js |
| E2E-04 | Pass: VietQR/bill; bill trùng kỳ 409, manager duyệt PAID | src/tests/e2e.test.js |
| E2E-05 | Pass: ảnh PDF 415; PNG tạo phiếu 201; cập nhật DONE 200 | src/tests/e2e.test.js |
| E2E-06 | Pass: phản ánh/thông báo, audit CSV và backup/restore JSON | src/tests/e2e.test.js |
| UT-01…UT-07 | Pass: seed, sức chứa, VietQR, password helper, validation, audit, RBAC | src/tests/unit.test.js |

## Q1 — SDLC, phạm vi và trách nhiệm

Có bằng chứng: README.md mục 1–5 ghi bài toán, MVP, công nghệ, lệnh chạy, lịch tuần và vai trò. SRS.md ghi yêu cầu/actor. TRACEABILITY.md nối FR–US–UC–module–schema–test. C4_MODEL.md, ERD_AND_DATA_DICTIONARY.md, openapi.yaml là artifact thiết kế. ADR.md ghi quyết định kỹ thuật. CONTRIBUTIONS.md ghi phân vai/commit.

Trình bày theo thứ tự khởi tạo → khảo sát/yêu cầu → thiết kế → code → kiểm thử → demo/đánh giá → đóng gói; ở mỗi giai đoạn nêu đầu vào, đầu ra và tv1/tv2 theo CONTRIBUTIONS.md.

Khoảng trống: chưa thấy Issue/Milestone/biên bản nhóm/CI. Timeline README là hồ sơ nhóm tự tổng hợp, không phải log độc lập. Không khẳng định có Issue/phê duyệt nếu thiếu URL/biên bản.

## Q2 — Truy vết từ vấn đề đến sản phẩm

### A. Import sinh viên
- Vấn đề/yêu cầu: SRS FR-01; TRACEABILITY FR-01 → US-01 → UC-01 → Student Management → students/rooms → TC-01.
- Thiết kế/schema: ERD_AND_DATA_DICTIONARY.md, students và rooms.
- API: openapi.yaml, POST /api/v1/students/import.
- Code: src/backend/server.js handler import; src/backend/store.js persistence/validation.
- Test thực thi: src/tests/e2e.test.js E2E-03; test run mục 0 pass với lỗi 400, phòng đầy 409 và rollback.
- Giới hạn: chứng minh API/payload test, không chứng minh UI Excel 100 dòng ≤3 giây hoặc đọc đủ xlsx/xls/csv trong browser.

### B. Sửa chữa CSVC
- Vấn đề/yêu cầu: SRS FR-02/FR-09; TRACEABILITY US-02/US-09.
- Thiết kế: repairs và quy tắc ảnh ở ERD_AND_DATA_DICTIONARY.md.
- API: POST /api/v1/repairs, PATCH /api/v1/repairs/{id} trong openapi.yaml.
- Test: E2E-05, PDF 415, PNG tạo phiếu 201, cập nhật DONE 200.
- Giới hạn: backend/API có test; không chứng minh mọi nút UI mọi viewport. Báo cáo survey còn ghi một phản hồi cần rà nút/điều hướng.

## Q3 — Thay đổi và quyết định kỹ thuật

1. SPA localStorage chuyển sang backend Node.js/KTXStore. ADR.md ADR-001 ghi lý do, lựa chọn, tác động/debt; README.md ghi cách chạy; server.js/store.js là source hiện tại; E2E-00/01/02/03/06 kiểm tra boundary/auth/RBAC/rollback/backup. History có frontend cũ 0f7d2b3, b49443c; commit backend liệt kê ở CONTRIBUTIONS.md.
2. Bỏ nháp Express/CORS, giới hạn static serving và bỏ credential cứng. ADR.md ADR-001/003 và AI_USAGE.md ghi lý do; E2E-00 xác nhận /backend/server.js bị chặn 404.

Đây là quyết định ghi trong ADR/code/test. Hồ sơ không có biên bản họp/Issue phê duyệt; nếu được hỏi, thành viên cần mô tả đúng cách nhóm quyết định thực tế.

## Q4 — Tái lập, test và demo

- README.md mục 4 và src/package.json: Node >=18, npm start, npm test, npm run test:coverage; server local 127.0.0.1:5000.
- Bằng chứng thực thi mới: mục 0, Node v26.13.1, exit 0, 14/14 pass.
- Ba kịch bản: quản lý import SV và test batch lỗi; SV gửi repair kèm ảnh/quản lý cập nhật; SV tạo VietQR/quản lý đối soát thủ công. Không chuyển tiền thật.
- Demo/video trong README là bằng chứng trình diễn UI, không thay thế API test.
- Chưa có log CI đính kèm hoặc workflow được xác nhận trong hồ sơ đang rà.
- Vercel là frontend tĩnh; backend repo chạy local. Không gộp hai môi trường thành một production deployment.

## Q5 — Chỉ số kết quả

| Chỉ số | Kết quả | Kết luận |
|---|---|---|
| Unit/E2E tự động | 14 pass, 0 fail/skip | Đạt test đã chạy, không suy ra toàn bộ UI |
| Coverage backend | line 72.71%, branch 59.28%, function 82.42% | Không đại diện coverage frontend |
| Runtime test | 177.7484 ms lần chạy 20/12 | Thời gian runner, không phải performance UI |
| Khảo sát | 19 phản hồi; 4.17/5 trên 8 tiêu chí trong report.docx; 16/17 (94.1%) không gặp trở ngại | Tự báo cáo qua tổng hợp, chưa có raw data |
| Performance UI | TEST_REPORT mục 5 ghi chưa có log đo chi tiết | Chưa đủ căn cứ kết luận đạt NFR 100 ms/3 s |

## Q6 — Khảo sát: nguồn, phép tính, phần còn thiếu

TEST_REPORT.md mục 6 tổng hợp từ report.docx:
- Vai trò: 3 manager + 6 student + 10 cả hai = 19.
- Thiết bị: 4 desktop/laptop + 7 phone + 8 cả hai = 19; có dùng phone là 15/19.
- Trở ngại: 16/17 = 94.1%; chữ/bảng nhỏ 2/17 = 11.8%; nút/điều hướng 1/17 = 5.9%.
- Tính năng: ảnh đồng hồ 12/19 = 63.2%; thông báo 9/19 = 47.4%; chat 7/19 = 36.8%. Cho chọn nhiều nên tỷ lệ không cần cộng thành 100%.

Chưa thấy form gốc, raw response ẩn danh, cách tuyển mẫu, nhiệm vụ/câu hỏi nguyên văn, thời điểm khảo sát hoặc bằng chứng đồng ý. Phụ lục này không thể tái tạo khảo sát đã diễn ra. Nếu nhóm còn file gốc và có quyền chia sẻ, đính kèm bản ẩn danh; nếu không, khai báo hạn chế.

## Q7 — Dữ liệu và ERD

- ERD_AND_DATA_DICTIONARY.md ghi managerAccount, rooms, students, bills, repairs, feedbacks, notices; audit ở JSONL.
- Runtime là data/db.json, code ở src/backend/store.js; seed ở src/backend/seedData.js.
- store.js ghi qua file tạm rồi rename; occupancy/trạng thái room đồng bộ từ student; UT-02 kiểm tra trạng thái phòng; E2E-03 test phòng đầy; E2E-04 test bill trùng kỳ; E2E-05 test ảnh.
- Quan hệ logic không phải SQL FK do không có RDBMS/schema migration. JSON không có SQL index/isolation/row-lock.
- Một số người gửi repair/feedback lưu chuỗi tên+mã; tài liệu ERD ghi đây là debt chuẩn hóa.

## Q8 — Toàn vẹn, hiệu năng, bảo mật

- Import: server.js xác thực manager, validate và trả 400/409; store.js persist; E2E-03 kiểm rollback khi dữ liệu sai/phòng đầy.
- Persistence: ghi file .tmp rồi rename giảm rủi ro file dở; đây là atomic replacement file, không phải SQL transaction đa bảng.
- Backup: server.js có /api/v1/system/backup và /restore; E2E-06 gọi cả hai. Chứng minh endpoint trong test, không chứng minh backup tự động hằng ngày/recovery production.
- RBAC: requireSession/requireManager; E2E-01 test 401; E2E-02 test 403.
- Audit/static: UT-06 test JSONL/CSV; E2E-00 test chặn backend file.

**Mật khẩu cần nói chính xác:** server.js khoảng dòng 114 có helper hashPassword dùng SHA-256, UT-04 test helper. Nhưng seedData.js đặt secret vào field password của student/manager; ADR.md ADR-003 cũng ghi KTXStore giữ password gốc cho luồng demo. Có helper không chứng minh seed/login dùng hash. Kết luận phù hợp: mật khẩu trong JSON còn đọc được; đây là debt. Trước production cần hash chậm có salt, reset token hết hạn và bảo vệ HTTPS/session. Không nói mật khẩu đã được băm an toàn.

## Q9 — API

openapi.yaml mô tả Bearer auth/version /api/v1; server.js là handler; e2e.test.js là test:
1. POST /api/v1/students/import: manager-only, validation, 400/409, rollback; E2E-03.
2. POST /api/v1/repairs: student, kiểm MIME/size, 201 hoặc 400/413/415; E2E-05.
3. PATCH /api/v1/bills/{id}/status: manager duyệt, 403 nếu student; E2E-02/E2E-04.
4. Token thiếu/sai 401; vai trò sai 403; E2E-01/E2E-02.
5. Prefix /api/v1 version hóa REST; /api/* còn hỗ trợ SPA.

Chưa có bằng chứng idempotency key, pagination hoặc response replay; không khẳng định đã có. Import retry cần tránh lặp batch.

## Q10 — Phản biện, đóng góp và roadmap

Điểm mạnh có artifact: RTM/SRS nối yêu cầu; test run 14/14 đạt; dữ liệu synthetic, audit, AI_USAGE và contribution report.

Hạn chế có căn cứ: JSON đơn tiến trình thiếu index/khóa đồng thời; password lưu raw trong seed/runtime JSON; NFR UI/raw survey thiếu log; QR đối soát thủ công; Word chưa đồng bộ mô tả localStorage với backend cuối.

Roadmap: P0 thống nhất report.docx/README, điền URL PR và xác nhận commit; P1 hash mật khẩu/reset token, backup có quy trình, mobile/UI NFR logs; P2 chuyển SQLite/PostgreSQL, migration/FK/index/transaction, concurrency tests; P3 thông báo, tích hợp ngân hàng được phê duyệt, OCR đồng hồ và mở rộng sau test.

CONTRIBUTIONS.md phân vai tv1 chính PM/frontend/tài liệu; tv2 chính backend/ERD/test; cả hai cùng BA/khảo sát. Git history không chứng minh toàn bộ đóng góp ngoài GitHub. Hai thành viên cần tự ghi bài học cá nhân.

## Cần nhóm bổ sung trước khi xuất bản nộp

| Bằng chứng | Trạng thái | Cách bổ sung đúng |
|---|---|---|
| Link PR | Chưa có URL trong hồ sơ | Điền URL PR thật, khớp branch/commit |
| Họ tên/MSSV phiếu | Ẩn danh trong repo | Điền trên PDF/Teams riêng, không commit |
| Survey gốc | Chỉ có tổng hợp | Đính kèm bản ẩn danh nếu còn; không tạo dữ liệu giả |
| UI timing/import 100 | Chưa có log | Đo theo NFR, ghi từng lần/browser/thiết bị/trung bình |
| QR ngân hàng | Chưa có biên bản | Test QR demo, ghi app/ngày/nội dung; không chuyển tiền |
| CI/Issue/biên bản | Chưa thấy artifact | Chỉ thêm link nếu tồn tại |
| Bài học cá nhân | Chưa được ghi | Mỗi thành viên tự viết |
| report.docx | Mô tả SPA cũ | Sửa hoặc ghi rõ phiên bản |

### Mẫu log phép đo thủ công (để trống cho tới khi thực hiện)

| Test/NFR | Ngày giờ | Browser/thiết bị | Input | Mỗi lần đo/số lần | Kết luận | Ảnh/log |
|---|---|---|---|---|---|---|
| Chuyển trang | | | | | | |
| Import 100 sinh viên | | | | | | |
| VietQR | | App ngân hàng | Tài khoản demo | | | |
