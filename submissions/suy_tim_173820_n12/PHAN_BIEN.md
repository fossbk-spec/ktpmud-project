# Trả lời phản biện — nhóm N12 (CRE-HINT, CS-2)

Trả lời 3 câu hỏi phản biện của giảng viên cho [PR #109](https://github.com/fossbk-spec/ktpmud-project/pull/109). Thời gian ghi theo giờ Việt Nam (UTC+7). Theo mục IX của đề, mỗi thành viên tự viết phần trả lời của mình: Câu 1 do `173820_n12_tv2` trả lời, Câu 2 do `173820_n12_tv1`, Câu 3 do `173820_n12_tv3`. Đoạn trả lời của từng thành viên giữ nguyên lời của người viết; nhóm chỉ gắn thêm link minh chứng ngay bên dưới. Các phụ lục minh chứng (bảng, chi tiết kiểm chứng) do AI hỗ trợ soạn ngày 22/12 và `173820_n12_tv2` rà lại, khai báo ở mục I trong [AI_USAGE.md](AI_USAGE.md).

Cách tự kiểm chứng các mốc dưới đây: `git log --format="%h %cd %s" --date=iso main..submit/suy_tim-173820_n12`, hoặc tab [Commits của PR #109](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits).

## Câu 1. Phần nào hoàn thành trước hạn 23:59 20/12, phần nào bổ sung sau hạn

*Người trả lời: `173820_n12_tv2`.*

Nhóm xác nhận bài nộp có **hai commit sau hạn**. Commit cuối trước hạn là [`79d1eea`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/79d1eea) (19/12 22:40). Sau đó không có commit nào cho tới khi nhóm đọc email nhắc của giảng viên.

**Trước hạn (đến `79d1eea`, 19/12 22:40)** — toàn bộ nội dung chính của bài nộp:

| Phần | Commit đầu tiên có phần này |
|---|---|
| Thư mục nộp, `submission.json` (members dạng `N12-TV1..3`, **không có MSSV**), README 6 mục, phiếu 10 câu, SDLC, SRS/RTM, 6 ADR, ERD + schema, OpenAPI 55 endpoint, báo cáo kiểm thử, bảo mật/toàn vẹn, đánh giá, backlog, báo cáo + slide bản công khai, mã nguồn | [`61b2e09`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/61b2e09) (19/12 20:49) |
| Link video demo bản 11 phút trong README | [`6eef5d0`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/6eef5d0) (19/12 21:11) |
| Review chéo nhóm 07 ([`report/PEER_REVIEW_N07.md`](report/PEER_REVIEW_N07.md)) | [`14c7fc9`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/14c7fc9) (19/12 21:52) |
| Bảng phân công đầy đủ, khai báo AI của các thành viên | [`659dcf1`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/659dcf1) (19/12 22:18) |
| Tổng hợp khảo sát 13 phản hồi, bài học cá nhân (Câu 6, Câu 10) | [`0c8b2c6`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/0c8b2c6) (19/12 22:36) |
| Mã nguồn theo CRE-HINT `main` sau khi gộp PR #2, 15/15 test | [`cb8f188`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/cb8f188), [`79d1eea`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/79d1eea) (19/12 22:40) |

**Sau hạn** — chỉ 7 tệp, +68/−10 dòng (`git diff --stat 79d1eea aee4a59`):

| Commit | Thời điểm | Nội dung | Lý do |
|---|---|---|---|
| [`2d0e6ca`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/2d0e6ca) | 21/12 03:36 | Thêm [`report/ReviewCheo_N27.md`](report/ReviewCheo_N27.md); đổi `members` thành `173820_n12_tv1..3`; ghi mã mới trong [CONTRIBUTIONS.md](CONTRIBUTIONS.md); thêm mục H trong AI_USAGE; thêm B-18 vào backlog; README trỏ tới bài review mới | Email nhắc của giảng viên công bố phân công N07 → N12 → N27 và định dạng mã thành viên. Trước đó nhóm đã review N07 (không đúng nhóm được giao) và `members` đã không có MSSV nhưng chưa đúng định dạng mới |
| [`aee4a59`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/aee4a59) | 21/12 08:21 | Đổi link video chính sang bản 5 phút 13 giây; giữ bản 11 phút làm bản đầy đủ | Bản 11 phút (đã có trước hạn) dài hơn yêu cầu 3–5 phút |

Nhóm hiểu hai commit này làm cả bài bị tính nộp muộn dưới 24 giờ theo mục VIII.4 và chấp nhận mức trừ đó; nhóm vẫn chọn bổ sung để không thiếu mục review chéo đúng phân công. Tệp `PHAN_BIEN.md` này nộp trong giai đoạn phản biện.

## Câu 2. Nhận xét quan trọng nhất cho N27 và cách nhóm kiểm chứng

*Người trả lời: `173820_n12_tv1`.*

Nhóm thực hiện review chéo sản phẩm HFCARE của N27 bằng phương pháp rà soát mã nguồn và tài liệu tại commit 531cd38. Nhận xét quan trọng nhất của nhóm là báo cáo Word công khai của N27 vẫn chứa thông tin đăng nhập và mật khẩu demo của ba vai trò tại mục 4.5.1, Bảng 4.3, mặc dù N27 đã ghi nhận vấn đề này tại mục SEC-01 trong báo cáo bảo mật. Nhóm đánh giá đây là vấn đề cần ưu tiên vì repository được công khai, tiềm ẩn nguy cơ truy cập trái phép và chưa đáp ứng yêu cầu bảo mật của đề bài. Để kiểm chứng, nhóm sử dụng python-docx trích xuất nội dung báo cáo Word và đối chiếu với báo cáo bảo mật của N27, từ đó đề xuất loại bỏ thông tin xác thực khỏi tài liệu công khai và thay đổi mật khẩu demo. Ngoài ra, nhóm đối chiếu mã nguồn app.py và workflow.py, qua đó xác định nguyên nhân của lỗi CORS INT01 là thiếu Idempotency-Key trong danh sách header được phép. Phát hiện này phù hợp với kết quả được ghi nhận trong báo cáo kiểm thử của N27. Nhóm không trực tiếp chạy ứng dụng, chạy bộ kiểm thử hoặc đăng nhập bản demo của N27, do đó các nhận xét được giới hạn trong phạm vi rà soát tĩnh mã nguồn và tài liệu.

**Minh chứng:**
- Bài review: [`report/ReviewCheo_N27.md`](report/ReviewCheo_N27.md) (mục 1 phạm vi và phương pháp; KT−1, KT−2 ở mục 4), thêm ở commit [`2d0e6ca`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/2d0e6ca).
- Commit N27 được rà: [`531cd38`](https://github.com/fossbk-spec/ktpmud-project/pull/90/commits/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0) (đầu nhánh [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90)).
- SEC-01 trong báo cáo bảo mật N27: [`Bao-cao-bao-mat.md` L102](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md#L102).
- CORS: [`app.py` L111](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/src/src/mvp/app.py#L111) (danh sách `allow_headers`) và [`workflow.py` L821–L823](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/src/src/mvp/workflow.py#L821-L823) (đọc header `Idempotency-Key`); kết quả INT01/BUG-01 trong [Test Report N27 L109](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#L109).

#### Phụ lục minh chứng câu 2 (AI hỗ trợ soạn, `173820_n12_tv2` rà lại)

**Nhận xét KT−1 — [KT−1](report/ReviewCheo_N27.md#4-kỹ-thuật-điểm-cần-cải-thiện): báo cáo Word công khai của N27 (`report/Báo cáo sản phẩm.docx`, mục 4.5.1, Bảng 4.3) vẫn liệt kê tên đăng nhập và mật khẩu của ba vai trò cho bản demo Railway.** N27 đã tự ghi lỗi này là [SEC-01](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md#L102) nhưng bản nộp chưa xử lý. Nhóm chọn đây là nhận xét quan trọng nhất vì repo công khai: nếu mật khẩu còn hiệu lực thì ai đọc PR cũng có thể đăng nhập bản demo với quyền quản trị (nhóm không thử đăng nhập nên không khẳng định mật khẩu còn dùng được), và đề cấm đưa mật khẩu lên GitHub. Đề xuất: xoá cột mật khẩu ở bản công khai và đổi mật khẩu trên Railway, vì lịch sử git vẫn giữ bản cũ.

Nhận xét kỹ thuật quan trọng thứ hai là [KT−2](report/ReviewCheo_N27.md#4-kỹ-thuật-điểm-cần-cải-thiện): lỗi CORS INT01 mà N27 đã tái hiện nhưng chưa sửa có nguyên nhân cụ thể là [`app.py` L111](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/src/src/mvp/app.py#L111) thiếu `Idempotency-Key` trong `allow_headers`, trong khi [`workflow.py` L823](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/src/src/mvp/workflow.py#L821-L823) đọc header đó; sửa bằng một dòng.

**Cách nhóm đã kiểm chứng (21/12, khi viết bài):**

1. Lấy đúng mã N27 đang nộp: `git fetch https://github.com/fossbk-spec/ktpmud-project refs/pull/90/head`, rà tại commit [`531cd38`](https://github.com/fossbk-spec/ktpmud-project/pull/90/commits/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0). Mọi link trong bài review đều cố định vào commit này.
2. **Đối chiếu khẳng định trong báo cáo của N27 với mã**: với INT01, so danh sách `allow_headers` trong `app.py` với header mà `workflow.py` yêu cầu; với "nhận lượt đồng thời chưa thử", đọc câu SQL trong [`visits.py` L146–L159](https://github.com/fossbk-spec/ktpmud-project/blob/531cd38e5ddc5af2c5cb2bbf960e68e8f8b43ee0/submissions/suy_tim_173820_n27/src/src/mvp/visits.py#L146-L159) để kết luận thiết kế đã chống nhận trùng (KT+1) nhưng còn thiếu ca kiểm thử (KT−4).
3. **Trích văn bản từ tệp Word** của N27 bằng `python-docx` để xác nhận Bảng 4.3 còn mật khẩu. Nhóm **không** thử đăng nhập Railway bằng các mật khẩu đó và **không** chép lại chúng vào bài review.
4. Đọc Test Report, báo cáo bảo mật, đánh giá AI, README của N27 để mọi số liệu trích (66/67 ca, 59,59% coverage…) đều ghi là số N27 tự báo cáo.

**Giới hạn đã ghi trong bài:** nhóm **không chạy** bộ test hay ứng dụng của N27 và không dùng thử bản demo ([ReviewCheo_N27.md §1](report/ReviewCheo_N27.md#1-phạm-vi-và-phương-pháp)). Nhận xét về hành vi đồng thời dựa trên đọc SQL, chưa chạy kiểm chứng.

**Kiểm chứng bổ sung làm sau, ngày 22/12** (khi trả lời phản biện):

- Đầu nhánh PR #90 vẫn là `531cd38` (`git ls-remote … refs/pull/90/head`), tức N27 chưa đổi gì sau khi nhóm review; các nhận xét vẫn áp dụng cho bản N27 đang nộp.
- Chạy script kiểm tra 23 link tới mã/tài liệu N27 trong bài review: cả 23 tệp tồn tại tại `531cd38` và số dòng được trích nằm trong tệp.

Điều nhóm học được từ N27 (khoá lạc quan `row_version` + `If-Match`) đã đưa vào backlog CRE-HINT: [#20](https://github.com/truonghoanglong364/CRE-HINT/issues/20).

## Câu 3. PR #57 và PR #109

*Người trả lời: `173820_n12_tv3`.*

Nhóm em xác nhận PR #109 là bản nộp chính thức cuối kỳ. PR #57 do em tạo ngày 25/11/2026 nhằm nộp sản phẩm MVP và báo cáo tiến độ Tuần 11. So với phiên bản trước, PR #109 đã bổ sung đầy đủ các tài liệu về đặc tả yêu cầu, thiết kế hệ thống, kiểm thử, đánh giá và phản biện chéo. Về mã nguồn, nhóm đã khắc phục lỗi xác thực khi cập nhật hồ sơ bệnh nhân, lỗi API /api/me và tình trạng cấp trùng số thứ tự khi tiếp nhận đồng thời. Nhóm cũng bổ sung 15 ca kiểm thử tự động, tích hợp GitHub Actions và thay MSSV bằng mã thành viên theo quy định. Vì vậy, nhóm em đề nghị thầy sử dụng PR #109 làm căn cứ đánh giá cuối kỳ.

**Minh chứng:**
- Tài liệu bổ sung: bảng tài liệu trong [README §3](README.md#3-kiến-trúc--công-nghệ) (SRS/RTM, ADR, ERD, OpenAPI, báo cáo kiểm thử, đánh giá, review chéo).
- Sửa lỗi mã nguồn: [CRE-HINT PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2), gộp vào `main` tại [`534ff10`](https://github.com/truonghoanglong364/CRE-HINT/commit/534ff10). Test hồi quy: `TC-API-03` (`/api/me`), `TC-API-04` (hồ sơ cần đăng nhập, đúng chủ), `TC-API-07` (hai quầy tiếp nhận cùng lúc không trùng số) trong [TEST_REPORT.md](report/TEST_REPORT.md). Ghi chú trung thực: `TC-API-07` cũng qua trên mã cũ, nên lỗi trùng số được sửa theo thiết kế (cấp số trong một câu `UPDATE` có điều kiện) nhưng chưa tái hiện được bằng test ([TEST_REPORT.md, ghi chú TC-API-07](report/TEST_REPORT.md)).
- 15 test và CI: [TEST_REPORT.md](report/TEST_REPORT.md), workflow [`ci.yml`](src/.github/workflows/ci.yml).
- Mã thành viên: [`submission.json`](submission.json), đổi ở commit [`2d0e6ca`](https://github.com/fossbk-spec/ktpmud-project/pull/109/commits/2d0e6ca).

#### Phụ lục minh chứng câu 3 (AI hỗ trợ soạn, `173820_n12_tv2` rà lại)

**Nhóm xác nhận [PR #109](https://github.com/fossbk-spec/ktpmud-project/pull/109) là bản nộp chính thức cuối kỳ.** [PR #57](https://github.com/fossbk-spec/ktpmud-project/pull/57) là bản nộp giữa kỳ (Tuần 11) ngày 25/11/2026, gồm 2 commit của tài khoản `NguyenTung` (`173820_n12_tv3`): [`b7c0469`](https://github.com/fossbk-spec/ktpmud-project/pull/57/commits/b7c0469) và [`8f8c552`](https://github.com/fossbk-spec/ktpmud-project/pull/57/commits/8f8c552). Nhóm đã đóng PR #57 ngày 22/12/2026 (do `173820_n12_tv2` thực hiện) để tránh nhầm lẫn khi chấm.

| Tiêu chí | PR #57 (25/11) | PR #109 (bản chính thức) |
|---|---|---|
| Mục đích | Nộp MVP và báo cáo Tuần 11 | Nộp cuối kỳ theo đề Bài kiểm tra 3 |
| `members` trong `submission.json` | Ghi MSSV thật (vi phạm quy định repo công khai) | `173820_n12_tv1..3`, không có MSSV ([submission.json](submission.json)) |
| Tài liệu | README, 1 báo cáo Word Tuần 11, 1 ảnh chụp | Phiếu 10 câu, SDLC, SRS/RTM, 6 ADR, ERD + data dictionary + schema, OpenAPI 55 endpoint, báo cáo kiểm thử, bảo mật, đánh giá, khảo sát 13 phản hồi, backlog, AI_USAGE, CONTRIBUTIONS, review chéo, báo cáo + slide bản cuối (bảng tài liệu trong [README §3](README.md#3-kiến-trúc--công-nghệ)) |
| Mã nguồn | Bản chụp CRE-HINT ngày 25/11, chưa có các sửa lỗi bảo mật | CRE-HINT `main` [`534ff10`](https://github.com/truonghoanglong364/CRE-HINT/commit/534ff10) sau khi gộp [PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2): sửa `/api/me` lỗi 500 và API hồ sơ không xác thực, cấp số hàng đợi nguyên tử, giao dịch khi công bố, 7 index, bỏ mật khẩu viết cứng |
| Kiểm thử | Script `test.js` in kết quả bằng `console.log`, không có CI | 15 test `node:test` (12 API tích hợp + 3 đơn vị), CI GitHub Actions ([TEST_REPORT.md](report/TEST_REPORT.md)) |
| Mật khẩu demo | Mật khẩu demo viết cứng trong `seed.js` | Lấy từ biến môi trường `SEED_PASSWORD`, `VITE_DEMO_PASSWORD`; không có trong repo |

PR #57 đã đóng nhưng nội dung commit vẫn xem được, trong đó có MSSV và mật khẩu demo. Nhóm đề nghị giảng viên gỡ hẳn nội dung đó khỏi repo môn học nếu cần, vì nhóm không có quyền xoá lịch sử của `fossbk-spec/ktpmud-project`.
