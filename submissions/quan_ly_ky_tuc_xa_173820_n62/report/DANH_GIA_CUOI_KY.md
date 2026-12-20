# Phiếu trả lời đánh giá cuối kỳ đồ án — Nhóm 173820_n62

| Trường | Nội dung |
|---|---|
| Lớp / Nhóm | 173820 / 173820_n62 (Nhóm 62) |
| Tên project | Hệ thống Quản lý Ký túc xá B5 HUST (`quan_ly_ky_tuc_xa_173820_n62`) |
| Case study | CS-12 |
| Thành viên | 173820_tv1; 173820_tv2 (mã ẩn danh) |
| Ngày kiểm tra | 20/12/2026 |
| Nhánh | `submit/quan_ly_ky_tuc_xa-173820_n62` |
| Commit HEAD đã xác minh | `82728c76f146351e8f6dc689a60664282bcdfcaf` (HEAD trước các chỉnh sửa phiếu hiện tại) |
| Link Pull Request | Chưa xác minh được URL. `CONTRIBUTIONS.md` ghi commit `5e67395` với mô tả “PR #1”, nhưng không lưu liên kết; không suy đoán URL. |

## 1. Tái dựng toàn bộ quy trình SDLC

**Câu hỏi:** Trình bày các giai đoạn nhóm đã thực hiện từ xác định vấn đề, khảo sát, yêu cầu, thiết kế, lập trình, kiểm thử, triển khai đến đánh giá. Nêu đầu vào, đầu ra, người chịu trách nhiệm và quyết định quan trọng của từng giai đoạn.

**Trả lời:**



| Giai đoạn | Đầu vào/hoạt động | Artifact đầu ra | Trách nhiệm theo hồ sơ |
|---|---|---|---|
| Khởi tạo/phạm vi | Chọn bài toán KTX B5, xác định quản lý và sinh viên là hai vai trò | [README](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/README.md), [submission.json](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/submission.json) | tv1 điều phối; tv1, tv2 cùng phân tích |
| Khảo sát/yêu cầu | Tìm hiểu quy trình quản lý giấy/Excel, báo hỏng qua Zalo; xác định chức năng | [SRS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/SRS.md), [TRACEABILITY](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TRACEABILITY.md) | tv1, tv2 |
| Thiết kế | Thiết kế kiến trúc, ERD, hợp đồng API, quyết định kỹ thuật | [C4_MODEL](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/C4_MODEL.md), [ERD/data dictionary](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md), [openapi.yaml](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml), [ADR](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ADR.md) | tv2 chính ERD/backend; tv1 phối hợp |
| Xây dựng | SPA và backend Node.js không phụ thuộc thư viện ngoài; seed dữ liệu synthetic | `src/frontend/index.html`, `src/backend/{server,store,seedData,audit}.js` | tv1 chính frontend; tv2 chính backend |
| Kiểm thử/rà soát | Unit/E2E, RBAC, validation, rollback, audit, dữ liệu synthetic | [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md), `src/tests`, [AI_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_REPORT.md) | tv2 chính; cả hai rà soát |
| Demo/đánh giá | Trình diễn các luồng; tổng hợp khảo sát người dùng | `report.docx`, 19 phản hồi; tóm tắt tại [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md) | tv1, tv2 |
| Đóng gói/nộp | Đồng bộ code/tài liệu, slide, khai báo AI và phân công | README, [AI_USAGE](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_USAGE.md), [CONTRIBUTIONS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md) | tv1 tổng hợp/nộp; tv2 phối hợp |

Quyết định lớn là chuyển từ SPA chỉ dùng `localStorage` sang backend Node.js + kho JSON để có RBAC phía server, audit và rollback. Bằng chứng ở ADR-001. Hồ sơ không có liên kết Issue/Milestone hoặc biên bản phê duyệt nên không khẳng định đã có các artifact đó.

**Khác biệt phiên bản cần nói rõ:** `report.docx` còn mô tả demo giữa kỳ là SPA tĩnh dùng localStorage, trong khi code và Markdown hiện tại mô tả backend Node.js. Phiếu này phân biệt rõ demo giữa kỳ và phiên bản backend hiện tại; `report.docx` được giữ nguyên theo yêu cầu.

### Minh chứng câu 1

• [README — phạm vi, tiến độ, lệnh chạy](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/README.md); [SRS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/SRS.md); [RTM](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TRACEABILITY.md); [C4](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/C4_MODEL.md); [ERD](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md); [OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml); [ADR](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ADR.md); [phân công](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md).
• Mã: [frontend](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/frontend/index.html), [server](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js), [store](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/store.js). Chưa thấy Issue/Milestone, CI hoặc biên bản phê duyệt.
• Commit phần xây dựng: [82728c76f146351e8f6dc689a60664282bcdfcaf](https://github.com/thaihop06/ktpmud-project/commit/82728c76f146351e8f6dc689a60664282bcdfcaf).

## 2. Truy vết từ vấn đề đến sản phẩm

**Câu hỏi:** Chọn ít nhất hai yêu cầu quan trọng và chứng minh chuỗi truy vết: vấn đề người dùng → yêu cầu/User Story → acceptance criteria → thiết kế → mã nguồn/API/database → test case → kết quả demo. Nêu khoảng trống nếu có.

**Trả lời:**



### A. Import sinh viên

- Vấn đề: quản lý dữ liệu thủ công, tốn thời gian và dễ sai.
- Yêu cầu: FR-01/US-01, nạp batch, kiểm tra dữ liệu và sức chứa.
- **Acceptance Criteria:** Email không hợp lệ trả 400 và không lưu một phần batch; phòng vượt sức chứa trả 409 và rollback toàn batch. E2E-03 kiểm tra hai trường hợp. Import 100 sinh viên trong ≤3 giây qua UI chưa được đo.
- Thiết kế: `students` tham chiếu `rooms`; các quy tắc trong [ERD/data dictionary](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md).
- API/code: `POST /api/v1/students/import` trong [OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml), triển khai ở `src/backend/server.js` và `store.js`.
- Test: UT-05 validation; E2E-03 email lỗi trả 400, phòng đầy trả 409 và batch rollback; xem [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md).
- Kết luận: test tự động có bằng chứng; chưa có log đo import 100 dòng qua UI cho từng định dạng, nên chưa kết luận đạt NFR ≤3 giây.

### B. Báo hỏng CSVC

- Vấn đề: tin nhắn báo hỏng có thể trôi, khó theo dõi theo phòng.
- Yêu cầu: FR-02/US-02, gửi mô tả/ảnh và cập nhật trạng thái.
- **Acceptance Criteria:** PNG hợp lệ tạo phiếu với 201; PDF bị từ chối với 415; quản lý cập nhật DONE thành công với 200 và sinh viên theo dõi trạng thái. E2E-05 là bằng chứng cho các trường hợp API này.
- Thiết kế: thực thể `repairs`, kiểm tra MIME/kích thước ảnh; xem ERD/data dictionary.
- API: `POST /api/v1/repairs`, `PATCH /api/v1/repairs/{id}` trong [OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml).
- Test: E2E-05 xác nhận PNG tạo phiếu (201), PDF bị từ chối (415), cập nhật DONE (200); xem [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md).
- Kết luận: luồng API được test; phản hồi khảo sát còn ghi nhận một trường hợp nút/điều hướng cần rà soát UI.

### Minh chứng câu 2

• [RTM](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TRACEABILITY.md), [SRS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/SRS.md), [ERD](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md), [OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml); [handler import](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L540), [handler sửa chữa](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L795).
• [E2E-03](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L137): dữ liệu sai 400, phòng đầy 409/rollback. [E2E-05](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L199): PDF 415, PNG 201, DONE 200. Test API không chứng minh nhập Excel qua UI ≤3 giây hoặc responsive mọi viewport.

• Commit liên quan Câu 2: [82728c76f146351e8f6dc689a60664282bcdfcaf](https://github.com/thaihop06/ktpmud-project/commit/82728c76f146351e8f6dc689a60664282bcdfcaf) · [082f22514f2139af4cfe0a534b6b41a22eca75c0](https://github.com/thaihop06/ktpmud-project/commit/082f22514f2139af4cfe0a534b6b41a22eca75c0).

## 3. Quản lý thay đổi và quyết định kỹ thuật

**Câu hỏi:** Nêu hai thay đổi lớn so với kế hoạch ban đầu. Phân tích nguyên nhân, tác động đến phạm vi/kiến trúc/tiến độ/chất lượng và cách nhóm phê duyệt hoặc kiểm soát thay đổi.

**Trả lời:**



1. **SPA localStorage → backend Node.js/KTXStore.** Bản giữa kỳ không đồng bộ được dữ liệu giữa trình duyệt và không thực thi RBAC ở server. Backend thêm API, kho JSON, audit, validation và rollback. Lợi ích là kiểm soát truy cập và tái lập test tốt hơn; đánh đổi là phải quản lý server, file dữ liệu; JSON chưa có index hay khóa ghi đồng thời đa tiến trình. Bằng chứng: ADR-001, README và commit được liệt kê tại [CONTRIBUTIONS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md).
2. **Loại bản nháp Express/CORS và khóa phạm vi static file.** Nháp có dependency chưa khai báo, nguy cơ phục vụ lộ code/data và credential demo cứng. Bản hiện tại dùng `node:http`, chỉ phục vụ frontend; E2E-00 kiểm tra đường dẫn backend trả 404. Bằng chứng: ADR-001/003, [AI_USAGE](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_USAGE.md), [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md).

VietQR chỉ tạo thông tin chuyển khoản; quản lý xác nhận thủ công, chưa có webhook ngân hàng. Đây là giới hạn phạm vi được nêu trong ADR-002. Hồ sơ có ADR/commit nhưng không có biên bản họp hoặc Issue, nên nếu giảng viên hỏi quy trình phê duyệt, nhóm cần kể đúng cách nhóm đã thống nhất thực tế.

### Minh chứng câu 3

• [ADR-001/002/003](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ADR.md); [AI_USAGE](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_USAGE.md); [CONTRIBUTIONS và commit tiêu biểu](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md).
• [E2E-00](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L95) kiểm tra chặn static file 404; [E2E-02](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L117) kiểm tra RBAC. Chưa có link Issue/biên bản để chứng minh quy trình phê duyệt.
• Commit liên quan Câu 3: [467b3f028f6ed0620011c0f71bdaead58e3e5565](https://github.com/thaihop06/ktpmud-project/commit/467b3f028f6ed0620011c0f71bdaead58e3e5565) · [82728c76f146351e8f6dc689a60664282bcdfcaf](https://github.com/thaihop06/ktpmud-project/commit/82728c76f146351e8f6dc689a60664282bcdfcaf).

## 4. Chất lượng triển khai và khả năng tái lập

**Câu hỏi:** Chứng minh người khác có thể cài đặt, chạy, kiểm thử và tái hiện ít nhất ba kịch bản chính của hệ thống. Nêu lỗi còn tồn tại và giới hạn phiên bản hiện tại.

**Trả lời:**



Theo [README](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/README.md), cần Node.js 18+, vào `src/`, chạy `npm start` (local `127.0.0.1:5000`), `npm test` hoặc `npm run test:coverage`; không cần package ngoài. Bản demo web được README dẫn: https://quanlyktxb5hust-6fb3.vercel.app/

Ba kịch bản: (1) quản lý import SV, thử batch lỗi; (2) SV gửi phiếu sửa chữa kèm ảnh, quản lý cập nhật; (3) SV tạo VietQR, quản lý đối soát/duyệt thủ công — không chuyển tiền thật.

[TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md) lưu mốc 14/14 unit/E2E, 0 fail/skip; thời gian 404,08 ms; line coverage 72,71%, branch 59,28%, function 82,42%. Đây là kết quả trước chỉnh sửa bảo mật gần nhất; chưa chạy lại. Có test token/RBAC, rollback, bill, ảnh, audit, backup/restore. Minh chứng chi tiết được liệt kê ngay dưới câu này.

Giới hạn: kho JSON đơn tiến trình, không index/khóa ghi đa tiến trình; chưa thấy bằng chứng CI; các phép đo UI/NFR và quét QR nhiều ngân hàng chưa có log chi tiết; có phản hồi về cỡ chữ/bảng mobile. `report.docx` chưa đồng bộ mô tả backend cuối với demo localStorage giữa kỳ, cần phân biệt rõ hai phiên bản.

### Minh chứng câu 4

• Tái lập theo [README](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/README.md) và [package.json](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/package.json); test trong [E2E suite](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js) và [unit suite](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/unit.test.js).
• [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md) lưu mốc 14/14, 0 lỗi/skip, coverage line/branch/function 72,71/59,28/82,42% và 404,08 ms. Đây là lần chạy trước các chỉnh sửa bảo mật gần nhất; chưa chạy lại. Mốc HEAD đã xác minh là `82728c76f146351e8f6dc689a60664282bcdfcaf`; phiếu này chưa nằm trong commit đó, nên cần cập nhật hash sau khi chốt.
• E2E-03 import; E2E-05 báo hỏng; E2E-04 hóa đơn/QR; E2E-06 backup/restore. Đây là test backend/API, không phải benchmark browser. [Video demo trên Google Drive](https://drive.google.com/file/d/1wq1493xqtghUf0s9X1OSWTcQ2H7XgMq4/view?usp=sharing). Vercel frontend tĩnh và backend local là hai môi trường khác nhau.

## 5. Đánh giá kết quả project

**Câu hỏi:** Xác định các chỉ số dùng để đánh giá project và so sánh kết quả với mục tiêu ban đầu. Phân biệt chỉ số chức năng, chất lượng kỹ thuật và tác động đến người dùng/nghiệp vụ.

**Trả lời:**



| Nhóm chỉ số | Mục tiêu/phương pháp | Kết quả có bằng chứng | Kết luận |
|---|---|---|---|
| Chức năng/backend | 12 nhóm chức năng; test các luồng trọng yếu | Lần chạy được ghi nhận trước chỉnh sửa bảo mật: 14/14 test đạt; gồm RBAC, import rollback, bills, repairs, audit, backup/restore | Kết quả cũ; cần chạy lại cho bản hiện tại |
| Chất lượng kỹ thuật | npm run test:coverage | 404,08 ms theo mốc ghi trong TEST_REPORT; line 72,71%, branch 59,28%, function 82,42% | Đo backend; chưa đại diện coverage frontend |
| Hiệu năng NFR | chuyển trang ≤100 ms; import 100 SV ≤3 s | Chưa có log/bảng đo chi tiết trong TEST_REPORT | Chưa đủ bằng chứng kết luận đạt |
| Người dùng | khảo sát demo | 19 phản hồi; 4,17/5 trên 8 tiêu chí trong `report.docx`; 16/17 (94,1%) không gặp trở ngại | Tích cực trong mẫu nhỏ, không suy rộng toàn KTX |
| Nhu cầu/nghiệp vụ | tổng hợp đề xuất | 12/19 chọn đọc ảnh đồng hồ điện/nước; 9/19 chọn thông báo tự động; 2/17 nêu chữ/bảng nhỏ trên mobile | Backlog theo phản hồi, chưa đo tác động vận hành trước/sau |

Nguồn: [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md), `report.docx`, [SRS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/SRS.md). Chưa có số liệu đo giảm thời gian xử lý hoặc chi phí thật.

### Minh chứng câu 5

• [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md), [SRS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/SRS.md); kết quả test thực tế nêu ở câu 4.
• Lần chạy test được ghi nhận trước chỉnh sửa bảo mật đạt 14/14; survey tổng hợp 19 phản hồi, 4.17/5, 16/17 (94.1%) không gặp trở ngại theo report.docx/TEST_REPORT.
• NFR giao diện chuyển trang ≤100 ms và nhập 100 sinh viên ≤3 giây chưa có log đo chi tiết; không kết luận đã đạt. Thời gian runner không phải tốc độ UI.
• Bản tổng hợp phương pháp, kết quả và giới hạn khảo sát: [Survey.md](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/Survey.md).
• Commit liên quan Câu 5: [82728c76f146351e8f6dc689a60664282bcdfcaf](https://github.com/thaihop06/ktpmud-project/commit/82728c76f146351e8f6dc689a60664282bcdfcaf).

## 6. Khảo sát và phản hồi người dùng

**Câu hỏi:** Mô tả đối tượng, số lượng, cách tuyển chọn, nhiệm vụ dùng thử, câu hỏi khảo sát và cách bảo vệ dữ liệu. Tổng hợp phản hồi tích cực, vấn đề chính và ít nhất ba cải tiến ưu tiên.

**Trả lời:**



Báo cáo Word ghi nhận 19 người thử; 10/19 đã trải nghiệm cả hai vai trò; 15/19 dùng điện thoại ít nhất một phần. Câu hỏi trở ngại có 17 phản hồi: 16/17 không gặp trở ngại, 2/17 ghi nhận chữ/bảng nhỏ trên điện thoại, 1/17 nêu nút/điều hướng cần kiểm tra. Câu hỏi tương lai cho phép chọn nhiều: đọc ảnh đồng hồ 12/19, thông báo tự động 9/19, chat 7/19. Vì mẫu nhỏ và cách tuyển chọn không được ghi đủ, không suy rộng ra cư dân toàn KTX.

Hồ sơ hiện có biểu đồ/tóm tắt trong `report.docx` và bảng tại TEST_REPORT mục 6; không tìm thấy file form, raw data ẩn danh, nguyên văn nhiệm vụ/câu hỏi hay bằng chứng đồng ý trong repository. Không tạo dữ liệu thay thế; kết luận khảo sát chỉ dựa trên phần tổng hợp hiện có.

Ưu tiên cải tiến: **P1** tăng cỡ chữ/tối ưu bảng và kiểm thử nút mobile; **P1** thông báo trạng thái hóa đơn/sửa chữa; **P2** nghiên cứu đọc ảnh đồng hồ có bước kiểm tra sai số; **P2** bổ sung kiểm thử UI trên điện thoại thật và ghi log. Thứ tự dựa trên phản hồi và độ an toàn nghiệp vụ, không coi đề xuất là chức năng đã có.

### Minh chứng câu 6

• [Survey.md](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/Survey.md) — bản tổng hợp số liệu khảo sát có trong hồ sơ; không kèm phản hồi thô.

• [TEST_REPORT mục 6](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md) và [report.docx](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/report.docx): vai trò 3+6+10=19; dùng điện thoại 7+8=15/19; 16/17=94.1%; chữ/bảng nhỏ 2/17=11.8%; nút/điều hướng 1/17=5.9%; ảnh đồng hồ 12/19=63.2%; thông báo 9/19=47.4%; chat 7/19=36.8%.
• Chưa có form/raw data ẩn danh, cách tuyển mẫu, nhiệm vụ/câu hỏi gốc hoặc consent. Chỉ đính kèm nguồn thật nếu còn lưu; không tạo phản hồi giả.

## 7. Cơ sở dữ liệu và ERD

**Câu hỏi:** Bảo vệ ERD hiện tại: thực thể, thuộc tính, khóa chính/ngoại, cardinality, ràng buộc và cách xử lý lịch sử dữ liệu. Chọn một quan hệ quan trọng và giải thích vì sao thiết kế tránh được bất nhất hoặc dư thừa không cần thiết. Nêu bằng chứng schema/migration, dữ liệu mẫu và code truy cập dữ liệu.

**Trả lời:**



Runtime là JSON `data/db.json`, gồm `managerAccount`, `rooms`, `students`, `bills`, `repairs`, `feedbacks`, `notices`; audit ghi riêng `data/audit.jsonl`. ERD/data dictionary ở [ERD_AND_DATA_DICTIONARY](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md).

ID/mã như `rooms.id`, `students.mssv`, `bills.id`, `repairs.id` đóng vai trò khóa; `rooms.id` là tham chiếu logic từ SV, bills, repairs. Vì không dùng RDBMS/migration, các quan hệ này do code validation kiểm tra, không phải FK được DBMS cưỡng chế. Một phòng có nhiều SV, bills và phiếu sửa chữa. Ràng buộc gồm sức chứa, bill duy nhất theo phòng/kỳ, phí không âm, RBAC trạng thái bill, loại/kích thước ảnh.

Quan hệ phòng–sinh viên: trạng thái đầy/trống và occupancy được tính lại từ SV đang ở để tránh lưu trùng nguồn. Trade-off: phù hợp demo nhỏ, nhưng không có index/row lock. Một số người gửi repair/feedback đang lưu chuỗi tên+mã thay vì FK chuẩn hóa. Audit nối tiếp và bill có paidAt; backup/restore qua API, chưa chứng minh backup tự chạy hàng ngày.

Hồ sơ có ERD/data dictionary và seed data nhưng không có schema/migration RDBMS. Cần gọi đây là mô hình logic cộng JSON implementation, không khẳng định DBMS cưỡng chế FK.

### Minh chứng câu 7

• [ERD và từ điển dữ liệu](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md); [seed](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/seedData.js); [store/đồng bộ phòng](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/store.js#L16); [ghi JSON nguyên tử](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/store.js#L135).
• [UT-02](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/unit.test.js#L53) trạng thái phòng; [E2E-03](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L137) sức chứa/rollback; [E2E-04](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L169) bill trùng kỳ; [E2E-06](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L236) backup/restore.
• JSON không có schema/migration SQL; tham chiếu là logic trong code, không phải FK DBMS. Chưa có index/row lock.

## 8. Toàn vẹn, hiệu năng và bảo mật dữ liệu

**Câu hỏi:** Phân tích một truy vấn hoặc luồng ghi dữ liệu quan trọng. Nêu transaction, validation, index, phân quyền, backup, xử lý lỗi/truy cập đồng thời phù hợp với project.

**Trả lời:**



Luồng import: quản lý lấy Bearer token; endpoint kiểm tra vai trò, trường bắt buộc, email/điện thoại, trùng lặp và sức chứa; có dòng lỗi thì rollback batch; ghi JSON qua file tạm rồi rename; audit ghi import/rollback. E2E-03 xác nhận email lỗi trả 400 và phòng đầy trả 409. RBAC kiểm tra 401/403; E2E-06 kiểm tra backup/restore. Nguồn: [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md), [ERD](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md).

Đây không phải transaction đa bảng của PostgreSQL: không có query plan/index B-Tree/row lock và chưa giải quyết ghi đồng thời nhiều process. Không tuyên bố benchmark truy vấn khi chưa có số liệu. Dữ liệu seed synthetic, API có token và vai trò, static file bị giới hạn. Mật khẩu runtime được băm bằng scrypt với salt riêng; email khôi phục tự động chưa cấu hình nên người dùng cần liên hệ Ban Quản lý. Production vẫn cần reset token hết hạn, HTTPS, session bền vững và diễn tập backup/restore. Không dùng credential hoặc dữ liệu demo trong vận hành thật.

### Minh chứng câu 8

• [Import handler](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L540); [guard session/manager](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L375); [persist](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/store.js#L135); [backup/restore](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L916); [E2E](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js); [unit](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/unit.test.js).
• Lưu ý bảo mật: [KTXStore](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/store.js) chuyển mật khẩu seed/nhập cũ sang scrypt+salt khi khởi tạo; API dữ liệu thông thường không trả mật khẩu/hash/salt. Backup toàn bộ dành riêng cho manager có chứa hash/salt để phục hồi. Email khôi phục tự động chưa cấu hình.

## 9. Thiết kế API

**Câu hỏi:** Chọn ít nhất ba endpoint quan trọng và bảo vệ URI, phương thức HTTP, request/response, validation, status, lỗi, xác thực/phân quyền, idempotency, pagination hoặc versioning khi phù hợp.

**Trả lời:**



[OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml) dùng Bearer opaque session token và version prefix `/api/v1`.

| Endpoint | Thiết kế | Validation/quyền/lỗi |
|---|---|---|
| `POST /api/v1/students/import` | POST tạo batch SV | MANAGER; 400 dữ liệu sai; 409 trùng/phòng đầy; rollback batch |
| `POST /api/v1/repairs` | POST tạo phiếu báo hỏng | STUDENT; kiểm tra mô tả/ảnh; 201 thành công, 400 dữ liệu sai, 413 ảnh quá lớn, 415 MIME không hỗ trợ |
| `PATCH /api/v1/bills/{id}/status` | PATCH trạng thái bill | MANAGER duyệt; 403 không quyền, 404 không có ID, 400 trạng thái sai |

401 là token thiếu/sai; 403 là thiếu quyền. Danh sách chưa ghi nhận idempotency key hoặc pagination; import cần tránh retry lặp từ client. Bằng chứng test tại TEST_REPORT; handler ở `src/backend/server.js`, logic ở `store.js`.

### Ví dụ request/response cho `POST /api/v1/repairs`

Request (Bearer token của sinh viên):

```json
{
  "category": "Điện",
  "description": "Đèn phòng bị chập chờn, cần kiểm tra",
  "image_data": null
}
```

Response thành công `201` (mã phiếu và ngày được sinh theo lúc chạy):

```json
{
  "data": {
    "repair_id": "<id sinh tự động>",
    "room_id": "B5-101",
    "reporter": "<sinh viên demo>",
    "category": "Điện",
    "description": "Đèn phòng bị chập chờn, cần kiểm tra",
    "image_data": null,
    "status": "NEW",
    "manager_reply": "Chờ tiếp nhận",
    "date": "<ngày tạo>"
  }
}
```

Nếu `image_data` dùng MIME PDF, API trả `415` với JSON dạng `{ "error": "<mô tả lỗi định dạng>" }`; nội dung lỗi cụ thể do validator trả về.

### Minh chứng câu 9

• [OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml); [import route](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L540); [repair route](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L795); [backup/restore](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/backend/server.js#L916).
• [E2E-03](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L137), [E2E-04](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L169), [E2E-05](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/src/tests/e2e.test.js#L199), E2E-01/02 về auth/RBAC. /api/v1; 401 token thiếu/sai; 403 sai vai trò; import 400/409; repair 201/413/415; trạng thái bill 400/403/404. Chưa có idempotency key/pagination.

## 10. Phản biện tổng thể và kế hoạch sau Tuần 15

**Câu hỏi:** Tự đánh giá mức độ hoàn thành. Nêu ba điểm mạnh, ba hạn chế/rủi ro, nợ kỹ thuật, mức sẵn sàng triển khai và kế hoạch cải tiến ưu tiên. Mỗi thành viên nêu phần đóng góp và một bài học cá nhân.

**Trả lời:**



**Mức hoàn thành:** MVP/prototype có SPA, backend/API cục bộ, hai vai trò, dữ liệu synthetic, test tự động và artifact phân tích/thiết kế. Chưa sẵn sàng vận hành KTX thật.

**Ba điểm mạnh:** (1) truy vết yêu cầu tới API/schema/test cho luồng chính; (2) lần chạy được ghi nhận trước chỉnh sửa bảo mật có 14/14 unit/E2E đạt, gồm RBAC/rollback/ảnh/backup; (3) dữ liệu demo synthetic, có audit, AI usage và contribution report.

**Ba hạn chế/rủi ro:** (1) JSON đơn tiến trình, thiếu index và khóa ghi đồng thời; (2) email khôi phục tự động chưa cấu hình và đối soát ngân hàng thủ công; (3) một số NFR/UI thiếu log, khảo sát nhỏ, report.docx chưa đồng bộ mô tả backend cuối.

**Roadmap:** P0 ghi rõ khác biệt giữa báo cáo Word demo giữa kỳ và backend hiện tại, đồng thời chốt PR/commit thật; P1 hoàn thiện reset token, HTTPS, session, quy trình backup/restore, giao diện mobile và log NFR; P2 chuyển sang SQLite/PostgreSQL với migration, khóa ngoại, index, transaction và kiểm tra concurrency; P3 nghiên cứu thông báo, tích hợp ngân hàng được phê duyệt, OCR đồng hồ và mở rộng tòa nhà sau kiểm thử.

Theo [CONTRIBUTIONS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md), tv1 chính PM/điều phối, UI/UX/frontend, tổng hợp báo cáo/slide; tv2 chính ERD/backend/dữ liệu/test/bảo mật AI; cả hai cùng BA và khảo sát.

### Bài học cá nhân

- **173820_tv1 — điều phối, UI/UX và frontend:** Qua phần điều phối và làm giao diện, em rút ra cần thống nhất hợp đồng API và dữ liệu với backend sớm, trước khi hoàn thiện màn hình. Tài liệu cũng cần cập nhật cùng code để phần mô tả demo `localStorage` giữa kỳ không bị nhầm với backend Node.js hiện tại. Lần sau em sẽ chốt luồng dữ liệu và tiêu chí nghiệm thu theo từng màn hình ngay từ đầu.
- **173820_tv2 — ERD, backend, dữ liệu và kiểm thử:** Qua phần thiết kế dữ liệu, xây API và kiểm thử, em rút ra phân quyền phải được xác minh ở server; chỉ ẩn nút trên giao diện là chưa đủ. Em cũng học cách gắn mỗi khẳng định chất lượng với test hoặc log cụ thể. Kho JSON phù hợp cho MVP nhỏ, nhưng nếu nhiều tiến trình cùng ghi thì cần DB có transaction và khóa dữ liệu phù hợp.

### Minh chứng câu 10

• [CONTRIBUTIONS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md) ghi phân công: tv1 chính PM/frontend/báo cáo; tv2 chính ERD/backend/test; cả hai cùng BA/khảo sát. [AI_USAGE](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_USAGE.md), [AI_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_REPORT.md), [ADR](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ADR.md) và README là artifact liên quan. Git không phản ánh đầy đủ đóng góp ngoài repository.

## Tài liệu đối chiếu

[README](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/README.md) · [SRS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/SRS.md) · [TRACEABILITY](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TRACEABILITY.md) · [ADR](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ADR.md) · [C4](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/C4_MODEL.md) · [ERD](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/ERD_AND_DATA_DICTIONARY.md) · [OpenAPI](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/openapi.yaml) · [TEST_REPORT](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/TEST_REPORT.md) · [AI_USAGE](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/AI_USAGE.md) · [CONTRIBUTIONS](https://github.com/thaihop06/ktpmud-project/blob/submit/quan_ly_ky_tuc_xa-173820_n62/submissions/quan_ly_ky_tuc_xa_173820_n62/report/CONTRIBUTIONS.md)

## X. Xác nhận của nhóm

Nhóm xác nhận nội dung và số liệu trong phiếu phản ánh đúng hồ sơ, kết quả và phần đóng góp mà các thành viên có thể giải trình khi bảo vệ. Bản repository giữ mã thành viên ẩn danh; trên PDF nộp Teams, đại diện nhóm cần ghi họ tên và MSSV thật.

| Người xác nhận | Họ tên và MSSV trên bản PDF nộp Teams | Chữ ký | Ngày |
|---|---|---|---|
| Đại diện nhóm (mã thành viên trong repository) | Điền thông tin thật | Ký xác nhận | Điền ngày ký |

**Giảng viên đánh giá:** TS. Hoàng Quang Huy

**Nhận xét/điểm:** ....................................................................................................
