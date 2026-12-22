# Trả lời câu hỏi phản biện Bài kiểm tra 3 — nhóm 173820_n19

- Pull Request: [#107](https://github.com/fossbk-spec/ktpmud-project/pull/107)
- Bản đã nộp ngày 20/12: commit `8297eb1` (tag `v1.0`). Các đường dẫn mã nguồn bên dưới đều trỏ vào commit này.
- Người trả lời: câu 1 do `173820_n19_tv1` viết, câu 2 mỗi thành viên viết phần của mình, câu 3 do `173820_n19_tv2` viết. Nhóm trưởng gom bài và đẩy lên PR, nên commit của file này đứng tên `173820_n19_tv1`.

## Câu 1. Những phần đã sửa sau các lần góp ý

Người trả lời: `173820_n19_tv1`

Thầy góp ý cho nhóm qua mail, qua bảng `Test_loi_web` sau khi dùng thử web, qua nhận xét trên PR #61 và mail ngày 20/12. Các góp ý từ tháng 11 được nhóm sửa trên repo mã nguồn riêng trước khi nộp, nên đã có sẵn trong commit đầu tiên của PR #107 ([`d08680d`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/d08680d289a7c7a0fb5724573976004ca78b4fcc)). Các dòng mã dưới đây là bản trong commit `8297eb1`.

| STT | Góp ý của thầy | Nhóm đã sửa | Minh chứng | Tự đánh giá |
|:---:|---|---|---|---|
| 1 | Mail ngày 02/11: bổ sung đăng nhập bằng Gmail qua Google OAuth | Thêm nút đăng nhập Google. Máy chủ kiểm tra token với Google rồi mới cấp phiên | [`server.js` dòng 341](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/server.js#L341), commit [`9454574`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/94545746d586895db46a3433116a5967fdce476a), TC-15 | Đã làm. Chưa thử lại bằng Gmail thật trên bản mới nhất |
| 2 | Mail ngày 21/11: ai cũng tạo được tài khoản bằng Google, nhưng chưa được xác nhận qua file Excel hoặc giảng viên, nhóm trưởng thì không làm được gì | Gmail không có trong danh sách lớp chỉ tạo tài khoản chờ duyệt. Tài khoản chờ chỉ thấy thông tin của chính mình, không tạo được nhóm. Bỏ cách ghép theo họ tên, MSSV vì dễ vào nhầm tài khoản người khác | [`server.js` dòng 146–152](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/server.js#L146-L152), [dòng 370–388](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/server.js#L370-L388), commit [`596b313`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/596b31394ab66b29b9fe212c5cb51a6cdc07ce0b), [`801276a`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/801276ae59e4b16bd93316489ca42126cb533dcd), TC-20 đến TC-23 | Đã làm, có kiểm thử tự động |
| 3 | Mail ngày 21/11: tạo link giới thiệu, hướng dẫn sử dụng ngay trên web | Thêm trang "HD sử dụng & Giới thiệu", có link ở trang đăng nhập và ở menu của cả ba vai trò | [`guide.html`](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/guide.html), [`login.html` dòng 90](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/login.html#L90), [`layout.js` dòng 19](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/layout.js#L19) | Đã làm |
| 4 | Bảng `Test_loi_web` gửi ngày 03/11, tab giảng viên, lỗi 1: ô tìm kiếm theo tên, Gmail, nhóm chỉ nhập được một ký tự | Nguyên nhân là mỗi lần gõ, bảng vẽ lại cả ô tìm kiếm nên mất con trỏ. Nhóm chỉ gắn sự kiện cho ô tìm kiếm một lần và chỉ vẽ lại phần bảng | [`users.html` dòng 316–321](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/users.html#L316-L321) | Đã sửa |
| 5 | Lỗi 2: chọn một lớp thì tài khoản giảng viên không hiện | Khi lọc theo lớp vẫn giữ tài khoản giảng viên trong danh sách | [`users.html` dòng 424–426](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/users.html#L424-L426) | Đã sửa. Giảng viên chưa được gắn với lớp riêng, vẫn hiện ở mọi lớp |
| 6 | Lỗi 3: giảng viên chưa thấy sản phẩm cuối kỳ của sinh viên | Thêm màn hình sản phẩm cuối kỳ cho giảng viên, xem theo từng nhóm kèm tệp đính kèm | [`product.html` dòng 107](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/product.html#L107) (hàm `renderGV`) | Đã sửa |
| 7 | Lỗi 4: không xem được tệp báo cáo tuần sinh viên đính kèm | Xem trực tiếp `.docx`, `.pdf`, `.xlsx` trên web, có nút tải về | [`reports.html` dòng 533](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/reports.html#L533), [`data.js` dòng 618](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/data.js#L618) (hàm `viewFileUnified`), FR-11 trong [SRS_RTM_ADR.md](report/SRS_RTM_ADR.md) | Đã sửa |
| 8 | Tab sinh viên, nhóm trưởng: sản phẩm cuối kỳ không có chỗ đính kèm tài liệu, slide | Thêm ô chọn nhiều tệp `.docx`, `.pptx`, `.pdf`, `.xlsx`, `.zip`, tải lên máy chủ khi nộp | [`product.html` dòng 52](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/product.html#L52), [dòng 480–511](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/product.html#L480-L511) | Đã sửa |
| 9 | Nhận xét trên PR #61 ngày 16/12: repo công khai còn email cá nhân, MSSV kèm họ tên và mật khẩu mẫu | Tạo nhánh mới từ `main`, mở PR #107 với dữ liệu giả như `user1@example.com`. Mật khẩu demo lấy từ biến môi trường `DEMO_PASSWORD`, không có thì sinh ngẫu nhiên | Commit [`d08680d`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/d08680d289a7c7a0fb5724573976004ca78b4fcc), [`db.js` dòng 217](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/db.js#L217), mục 4 của [README](README.md) | Đã sửa trong PR #107. Lịch sử PR #61 vẫn còn bản cũ |
| 10 | Mail ngày 20/12: thiếu review chéo nhóm 57, `submission.json` còn MSSV | Thêm `ReviewCheo_N57.md`, đổi `members` sang mã thành viên, gỡ MSSV khỏi báo cáo và slide | Commit [`8297eb1`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/8297eb14c6d2d9201454f26a3438fe48e742664e), [ReviewCheo_N57.md](report/ReviewCheo_N57.md), [submission.json](submission.json) | Đã sửa, CI của PR vẫn đạt |

Ngoài góp ý của thầy, khi tự rà soát nhóm phát hiện có thể tải tệp CSDL qua đường dẫn mã hóa như `/database%2Esqlite`. Nhóm đã chặn ở commit [`6cb2e32`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/6cb2e323c0371d15af131340d06ff020c3d164d8) ([`server.js` dòng 103–111](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/server.js#L103-L111)) và thử lại trên web thật ngày 19/12, kết quả trả về 403.

Sau các lần sửa, bộ kiểm thử tăng từ 15 lên 28 ca và cả 28 ca đều đạt (`node --test tests/run_tests.js`, kết quả trong [TEST_REPORT.md](report/TEST_REPORT.md)).

Những phần nhóm chưa sửa được:

- Duyệt tài khoản chờ có MSSV trùng với sinh viên đã có trong lớp vẫn có thể báo lỗi 500. Lỗi này đã ghi ở mục "Hạn chế đã biết" của [README](README.md).
- Chưa thử đăng nhập bằng Gmail thật trên bản mới nhất, chưa thử trên Edge và Firefox.
- Render gói miễn phí không giữ tệp tải lên khi khởi động lại.

## Câu 2. Phân công và đóng góp của từng thành viên

Phân công được ghi ở ba chỗ trong PR:

- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): bảng vai trò, phạm vi phụ trách và tệp minh chứng của từng người.
- Mục 5 của [README](README.md): cột "Phụ trách" trong kế hoạch tuần 11 đến 15.
- Câu 10 của bài kiểm tra nộp trên Teams: bảng phân công kèm commit.

Tất cả commit trong PR #107 đều đứng tên `173820_n19_tv1`, vì nhóm trưởng gom bài và đẩy lên một lần từ máy của mình. Phần việc của `173820_n19_tv2` vì vậy không tách được theo tên người commit, mà thể hiện qua các tệp do bạn ấy làm, liệt kê dưới đây.

### Phần của 173820_n19_tv1 (nhóm trưởng)

Người trả lời: `173820_n19_tv1`

- Máy chủ và CSDL: [`server.js`](src/server.js), [`db.js`](src/db.js), [schema.sql](report/schema.sql), [DATABASE_DESIGN.md](report/DATABASE_DESIGN.md).
- Đăng nhập Google, nhập lớp từ Excel ([`users.html`](src/users.html)), đồng bộ và khôi phục dữ liệu ([`data.js`](src/data.js)).
- Kiểm thử tự động và rà soát bảo mật: [`run_tests.js`](src/tests/run_tests.js), [TEST_REPORT.md](report/TEST_REPORT.md), [SECURITY_AND_AI_REPORT.md](report/SECURITY_AND_AI_REPORT.md).
- Nộp bài trên GitHub và các commit sửa lỗi trong PR #107: `d81cc52`, `9454574`, `596b313`, `801276a`, `c52664f`, `6cb2e32`.

### Phần của 173820_n19_tv2

Người trả lời: `173820_n19_tv2`

- Phân tích yêu cầu: user story, RTM và ADR trong [SRS_RTM_ADR.md](report/SRS_RTM_ADR.md).
- Giao diện Kanban, báo cáo tuần, bảng điểm, sản phẩm demo: [`kanban.html`](src/kanban.html), [`reports.html`](src/reports.html), [`gradebook.html`](src/gradebook.html), [`demo.html`](src/demo.html).
- Khảo sát người dùng: [SURVEY_REPORT.md](report/SURVEY_REPORT.md), [survey_responses_anonymized.csv](report/survey_responses_anonymized.csv).
- Báo cáo và slide cuối kỳ làm chung với nhóm trưởng: [BaoCao_CuoiKy.docx](report/BaoCao_CuoiKy.docx), [Slide_CuoiKy.pptx](slides/Slide_CuoiKy.pptx).

## Câu 3. Bảo vệ một quyết định kỹ thuật

Người trả lời: `173820_n19_tv2`

Nhóm chọn quyết định ADR-02 trong [SRS_RTM_ADR.md](report/SRS_RTM_ADR.md): khi đăng nhập bằng Google, chỉ Gmail trùng khớp hoàn toàn với danh sách lớp mới được vào lớp. Quyết định này xuất phát từ góp ý của thầy: ai cũng tạo được tài khoản bằng Google, nhưng chưa được xác nhận qua file Excel hoặc giảng viên, nhóm trưởng thì không làm được gì.

Phương án thay thế mà nhóm đã cân nhắc, và đã từng làm, là ghép tài khoản theo họ tên hoặc MSSV. Giảng viên thường có họ tên và MSSV của sinh viên trước, Gmail thu sau. Ghép theo họ tên, MSSV giúp sinh viên vào lớp ngay lần đầu mà giảng viên không phải nhập Gmail. Bản trước commit [`801276a`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/801276ae59e4b16bd93316489ca42126cb533dcd) vẫn còn đoạn tìm theo phần trước dấu `@` và MSSV có trong email.

Nhóm bỏ phương án này vì các lý do sau:

- Họ tên trong một lớp có thể trùng, và ai cũng tạo được một Gmail có chứa MSSV của người khác. Với cách ghép cũ, người lạ có thể vào đúng tài khoản của sinh viên khác, xem và sửa công việc, báo cáo của nhóm đó.
- Lỗi này khó phát hiện, vì người bị nhận nhầm không nhận được thông báo nào.
- Trong khi đó, cái giá của cách khớp chính xác chỉ là sinh viên chưa có Gmail trong danh sách phải chờ giảng viên duyệt.

Cách làm hiện tại:

- [`server.js` dòng 370–377](https://github.com/fossbk-spec/ktpmud-project/blob/8297eb14c6d2d9201454f26a3438fe48e742664e/submissions/ke_hoach_hoc_tap_173820_n19/src/server.js#L370-L377) chỉ so khớp với cột `email` hoặc `original_email`, bỏ khoảng trắng và không phân biệt hoa thường.
- Gmail không khớp tạo tài khoản chờ duyệt với mật khẩu ngẫu nhiên, chưa thuộc lớp nào (dòng 379–388).

Kiểm thử chứng minh, trong [TEST_REPORT.md](report/TEST_REPORT.md):

- TC-21: Gmail khớp, kể cả viết hoa, vào đúng lớp. Gmail lạ vào hàng chờ.
- TC-22: trùng họ tên giảng viên hoặc sinh viên, trùng phần trước `@`, hoặc email chứa MSSV đều phải chờ duyệt.
- TC-23: sau khi giảng viên cập nhật Gmail vào danh sách, sinh viên đăng nhập lại thì vào được lớp.

Để giảm việc cho giảng viên, nhóm cho nhập Excel khi còn thiếu Gmail và tự sửa Gmail ghi sai dạng (commit [`c52664f`](https://github.com/fossbk-spec/ktpmud-project/pull/107/commits/c52664f6e12396a2033ac68918c256b31ce95896), TC-28).

Quyết định này còn hai điểm yếu:

- Giảng viên vẫn phải duyệt tay những sinh viên đăng ký bằng Gmail khác với danh sách.
- Khi duyệt tài khoản chờ có MSSV trùng với sinh viên đã có trong lớp, hệ thống có thể báo lỗi 500. Đây là việc ưu tiên số 1 trong kế hoạch sau Tuần 15.
