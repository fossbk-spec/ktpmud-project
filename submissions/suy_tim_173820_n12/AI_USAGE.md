# Khai báo sử dụng AI — nhóm N12 (CRE-HINT)

Khai báo theo mục VII của đề đánh giá cuối kỳ. Nguyên tắc nhóm áp dụng: AI chỉ hỗ trợ; mọi đầu ra được thành viên phụ trách đọc lại, chạy thử hoặc đối chiếu nguồn trước khi dùng; thành viên phụ trách chịu trách nhiệm giải thích phần đó khi bảo vệ.

Cách nhận biết mã do AI hỗ trợ trong git: commit có dòng `Co-Authored-By: Claude ...`.

## 1. Tổng hợp

| # | Công cụ / nhà cung cấp / mô hình | Thành viên dùng | Thời điểm | Nhiệm vụ | Người chịu trách nhiệm cuối |
|---|---|---|---|---|---|
| A | Claude Code (Anthropic), Claude Opus 4.7 và Opus 5.5 | TV2 | 25/11 – 02/12/2026 | Sinh mã backend + frontend cho các tính năng Tuần 11–12 | TV2 |
| B | Claude (Anthropic) trong Claude Projects, Claude Opus 5.5 | TV2 | 15/12/2026 | Đối chiếu báo cáo với yêu cầu cuối kỳ, lập danh sách thiếu | TV2, TV1 |
| C | Claude (Anthropic) trong Claude Projects, Claude Opus 5.5 | TV2 | 19/12/2026 | Sửa báo cáo theo nhận xét của giảng viên; chạy 7 ca kiểm thử trên bản demo, chụp ảnh giao diện | TV1 (báo cáo), TV2 (kiểm thử) |
| D | Claude (Anthropic) trong Claude Projects + Claude Code, Claude Opus 5.5 | TV2 | 19–20/12/2026 | Sửa lỗi, test tự động, CI, OpenAPI, ERD sinh tự động, tài liệu nộp bài cuối kỳ (thư mục này), bản nháp phiếu trả lời | TV2 (mã), cả nhóm (tài liệu) |
| E | ChatGPT (OpenAI) | TV1 | 10–12/2026 | Gợi ý, rà soát câu hỏi khảo sát và câu chữ trong báo cáo; TV1 tự chỉnh lại nội dung theo quy trình nghiệp vụ nhóm đã thống nhất | TV1 |
| F | Claude (Anthropic) trong Claude Projects, Claude Opus 5.5 | TV2 | 19/12/2026 | Đọc PR #98 của nhóm 07, soạn bản nháp review chéo ([`report/PEER_REVIEW_N07.md`](report/PEER_REVIEW_N07.md)) | TV2 |
| H | Claude Code (Anthropic), Claude Opus 5.5 | TV2 | 21/12/2026 | Đọc tĩnh PR #90 của nhóm 27 (README, báo cáo, mã FastAPI), soạn bản nháp review chéo theo phân công ([`report/ReviewCheo_N27.md`](report/ReviewCheo_N27.md)) | TV2 |
| I | Claude Code (Anthropic), Claude Opus 5.5 | TV2 | 22/12/2026 | Soạn bản đầu `PHAN_BIEN.md` (bảng mốc commit, so PR #57 với PR #109, kiểm tra 23 link review N27); sau đó đưa phần trả lời câu 2 của TV1 và câu 3 của TV3 vào, chỉ gắn link minh chứng, giữ nguyên lời; bản đầu chuyển thành phụ lục minh chứng | TV2 (phụ lục), TV1 (câu 2), TV3 (câu 3) |
| J | Claude (Anthropic) trong Claude Projects, Claude Opus 5.6 | TV2 | 23/12/2026 | Cập nhật báo cáo và slide theo bản v1.0, soạn poster A4, bổ sung hướng dẫn sử dụng do nhóm viết, ghép hồ sơ đánh giá cuối kỳ, soạn bản nháp phần đính chính ở mục 3 | TV2 |
| G | Gemini (Google) | TV3 | 11/2026 | Gợi ý bố cục, bảng màu cho đợt thiết kế lại giao diện ([PR #1](https://github.com/truonghoanglong364/CRE-HINT/pull/1)); TV3 tự viết mã và kiểm tra trên trình duyệt | TV3 |

## 2. Chi tiết

### A. Sinh mã tính năng Tuần 11–12 (Claude Code)

- **Commit:** [`c6c60ba`](https://github.com/truonghoanglong364/CRE-HINT/commit/c6c60ba), [`840c619`](https://github.com/truonghoanglong364/CRE-HINT/commit/840c619), [`da91c5d`](https://github.com/truonghoanglong364/CRE-HINT/commit/da91c5d), [`ea8998e`](https://github.com/truonghoanglong364/CRE-HINT/commit/ea8998e), [`5c1f6dd`](https://github.com/truonghoanglong364/CRE-HINT/commit/5c1f6dd), [`e9ae2d7`](https://github.com/truonghoanglong364/CRE-HINT/commit/e9ae2d7), [`257c3b5`](https://github.com/truonghoanglong364/CRE-HINT/commit/257c3b5), [`6cd3e4e`](https://github.com/truonghoanglong364/CRE-HINT/commit/6cd3e4e), [`5fb867e`](https://github.com/truonghoanglong364/CRE-HINT/commit/5fb867e).
- **Mô tả prompt chính:** "chuyển việc nhập sinh hiệu từ bệnh nhân sang nhân viên y tế lúc tiếp nhận, gắn với lượt khám"; "gộp nhánh giao diện mới với luồng tiếp nhận"; "cho bác sĩ duyệt từng khối gợi ý AI, từ chối phải có lý do"; "kê đơn từng thuốc, đồng bộ sang bệnh nhân khi công bố, bệnh nhân đánh dấu đã uống/bỏ liều, bác sĩ thấy tỷ lệ tuân thủ"; "giữ đơn chưa lưu khi tải lại trang".
- **Đầu ra dùng / sửa / bỏ:** dùng phần lớn mã sinh ra; TV2 chỉnh luồng theo quy trình nghiệp vụ của nhóm (ví dụ bác sĩ chỉ thấy lượt đã được chuyển cho mình) và dữ liệu seed.
- **Kiểm chứng:** TV2 chạy thử từng luồng trên máy và trên bản Render; sau đó 7 ca kiểm thử thủ công ngày 19/12 (báo cáo bảng 6.1).
- **Hạn chế/lỗi AI phát hiện sau:** `GET /api/me` chọn cột không tồn tại (BUG-01) và `PUT /api/patients/:userId/profile` thiếu xác thực (BUG-04) không được phát hiện lúc sinh mã; các thao tác ghi nhiều bảng khi công bố không nằm trong giao dịch. Đều được sửa ở mục D.

### B. Đối chiếu báo cáo với yêu cầu (15/12)

- **Prompt:** đọc báo cáo, slide và đề cuối kỳ; liệt kê những gì còn thiếu so với 10 câu hỏi và phần hồ sơ.
- **Đầu ra:** danh sách thiếu (khảo sát, OpenAPI, AI_USAGE, ADR, README, test/CI), phát hiện báo cáo ghi 9 bảng/23 endpoint trong khi mã có 18 bảng/55 endpoint, phát hiện slide chứa MSSV và mật khẩu demo.
- **Kiểm chứng:** TV2 đối chiếu lại với mã nguồn và đề.

### C. Sửa báo cáo và kiểm thử trên bản demo (19/12)

- **Prompt:** "sửa báo cáo theo 5 nhận xét của thầy" (thêm mục web + tài khoản demo, form khảo sát, timeline, kết luận, Zero PII, giới hạn AI, kết quả thực tế TC-01…07, ảnh giao diện; tạo bản công khai không MSSV/mật khẩu).
- **Đầu ra dùng:** báo cáo v2 (chương 7–11 mới, bảng 6.1), ảnh giao diện trong [`report/screenshots/`](report/screenshots/). Mục 2.4 (kết quả khảo sát) để trống chờ dữ liệu thật, không để AI tự điền.
- **Kiểm chứng:** TV1 đọc lại toàn bộ báo cáo; kết quả kiểm thử kèm mã HTTP và ảnh chụp thực tế.
- **Lỗi AI phát hiện:** số liệu AI đếm lại từ mã (số cột bảng `visits`, số FR mức Must) có chỗ sai và được sửa khi đối chiếu (chi tiết ở mục D).

### D. Chuẩn bị bài nộp cuối kỳ (19–20/12)

- **Prompt:** "chuẩn bị PR nộp bài theo đề cuối kỳ: README, OpenAPI từ mã thật, ERD, SRS/RTM, AI_USAGE, ADR, báo cáo kiểm thử, bảng phân công, bản nháp trả lời 10 câu; thêm test + CI, sửa lỗi API hồ sơ không xác thực và /api/me; không commit MSSV, email, mật khẩu, .env, điểm".
- **Đầu ra dùng:** [CRE-HINT PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2) (sửa lỗi, giao dịch công bố, bỏ mật khẩu cứng, cập nhật phụ thuộc, 15 test, CI, OpenAPI, schema), các tệp trong `report/`, README, tệp này, [`DANH_GIA_CUOI_KY.md`](DANH_GIA_CUOI_KY.md), các GitHub Issue backlog #3–#16.
- **Đầu ra bị loại / sửa:** các ô cần dữ liệu thật (khảo sát, video, lý do commit lạ, bài học cá nhân) để trống cho nhóm điền thay vì để AI đoán.
- **Kiểm chứng:**
  - Mã: CI xanh; chạy bộ test trên mã cũ để xác nhận test bắt được BUG-01 và BUG-04; TV2 review diff trước khi gộp PR #2.
  - OpenAPI: so tự động 55 path/phương thức với `server.js`, kiểm tra hợp lệ bằng `openapi-spec-validator`.
  - ERD, data dictionary, `schema.sql`: sinh bằng script từ CSDL thật, không vẽ tay.
  - Số liệu (coverage, benchmark, số bảng, số endpoint, số commit): lấy từ lệnh chạy thật, lệnh ghi trong [TEST_REPORT.md](report/TEST_REPORT.md).
  - Tài liệu: TV2 đọc toàn bộ; TV1, TV3 đọc và đồng ý phần bài học cá nhân, khai báo AI của mình (19/12).
- **Hạn chế/lỗi AI phát hiện:** test đồng thời TC-API-07 vẫn qua trên mã cũ (không chứng minh được race condition); AI ban đầu đếm sai số cột bảng `visits` và số FR mức Must, đã sửa sau khi đối chiếu lại với mã và SRS.

### F. Review chéo nhóm 07 (19/12)

- **Prompt:** "viết bài review chéo cho PR #98 của nhóm 07 theo 10 câu của đề cuối kỳ, có minh chứng file/dòng"; sau đó "giảm bớt giọng phê bình, giữ đúng sự thật".
- **Đầu ra dùng:** [`report/PEER_REVIEW_N07.md`](report/PEER_REVIEW_N07.md). Bài không chép lại mật khẩu, họ tên, MSSV của nhóm 07.
- **Kiểm chứng:** từng nhận xét gắn với đường dẫn file và số dòng trong commit `370bd65` của PR #98; TV2 đọc lại trước khi nộp. Chưa chạy thử bản deploy của nhóm 07, bài ghi rõ giới hạn này.

### H. Review chéo nhóm 27 theo phân công (21/12)

- **Prompt:** "review chéo PR #90 của nhóm 27 theo đúng định dạng ReviewCheo; mọi nhận xét phải có link tới file/dòng ở commit cụ thể".
- **Đầu ra dùng:** [`report/ReviewCheo_N27.md`](report/ReviewCheo_N27.md); một mục học được đưa vào backlog N12 ([CRE-HINT #20](https://github.com/truonghoanglong364/CRE-HINT/issues/20)).
- **Kiểm chứng:** mỗi link dòng mã được mở lại để đối chiếu nội dung; AI không chạy mã của nhóm 27 và bài ghi rõ giới hạn này. Bài không chép lại mật khẩu demo tìm thấy trong báo cáo của nhóm 27.
- **Người chịu trách nhiệm:** TV2.

### I. Trả lời phản biện (22/12)

- **Prompt:** "trả lời 3 câu phản biện của giảng viên trong PHAN_BIEN.md, mốc thời gian lấy từ lịch sử commit thật, mỗi khẳng định có link minh chứng".
- **Kiểm chứng:** mốc giờ lấy từ `git log` của nhánh nộp; khác biệt PR #57/#109 lấy từ `git diff` của hai nhánh; link review N27 kiểm bằng script đối chiếu tệp và số dòng tại commit `531cd38`. AI không ghi lại MSSV hay mật khẩu tìm thấy trong PR #57.
- **Cập nhật cùng ngày:** TV1 và TV3 gửi phần trả lời của mình (câu 2, câu 3). AI chỉ gắn link minh chứng dưới mỗi đoạn, không đổi ý; phần AI soạn trước đó chuyển thành phụ lục và ghi rõ do AI hỗ trợ. Việc TV1, TV3 có dùng AI khi viết đoạn của mình hay không do từng bạn khai báo.
- **Người chịu trách nhiệm:** TV2 (câu 1, phụ lục), TV1 (câu 2), TV3 (câu 3).

### J. Hồ sơ bổ sung (23/12)

- **Prompt:** "xem hồ sơ còn thiếu gì so với yêu cầu của thầy", "check giúp slide và báo cáo cuối kỳ", "thiết kế poster theo yêu cầu", "gom bài kiểm tra số 1, số 2 và số 3 thành một file có bìa, mục lục".
- **Đầu ra dùng:** [báo cáo](report/BaoCao_CuoiKy_N12.pdf), [slide](slides/Slide_BaoVe_N12.pdf), [hướng dẫn sử dụng](report/HuongDanSuDung_N12.pdf), [poster](report/Poster_N12.pdf); hồ sơ đánh giá cuối kỳ (chỉ nộp trên MS Teams và Drive).
- **Kiểm chứng:** chạy lại 15/15 test tự động của CRE-HINT; đối chiếu số liệu với mã nguồn và PR; TV2 xác nhận các tài khoản demo đăng nhập được.
- **Hạn chế/lỗi AI phát hiện:** bản đầu ngày 23/12 ghi BUG-06 (lịch làm việc) chỉ gặp khi chạy trên máy cá nhân. Log Render và lần gọi thử API trên bản demo cho thấy lỗi có cả trên bản triển khai; đã sửa trong báo cáo, slide và hướng dẫn sử dụng.
- **Người chịu trách nhiệm:** TV2.

## 3. Dữ liệu đã đưa vào AI

- Mã nguồn CRE-HINT (công khai), đề đánh giá, nhận xét của giảng viên, báo cáo và slide của nhóm.
- Báo cáo/slide gốc có họ tên và MSSV thành viên; mật khẩu tài khoản demo (dữ liệu giả) được nhắc trong hội thoại. **Không** có dữ liệu bệnh nhân thật nào được đưa vào AI.
- **Đính chính ngày 23/12/2026:** bản trước của tệp này ghi rằng không có token Turso hay `JWT_SECRET` nào được đưa vào AI. Câu đó sai. Ngày 19/12/2026, một ảnh chụp trang cấu hình Render gửi cho Claude có hiện giá trị `JWT_SECRET` và token Turso của bản demo. Hai giá trị này không nằm trong repo hay tài liệu nộp.
- **Xử lý:** TV2 đã đổi `JWT_SECRET` và thu hồi token Turso cũ, thay bằng token mới, lúc 12:01 ngày 23/12/2026. Kiểm tra log: gói Turso nhóm đang dùng không có audit log. Log ứng dụng trên Render từ 19:33 ngày 19/12 đến 12:01 ngày 23/12 ghi các lần khởi động, triển khai và một lỗi lúc 20:55 ngày 19/12. Đây là lỗi câu SQL ở API lịch làm việc (BUG-06 trong báo cáo, chưa sửa). Log không ghi từng lượt truy cập, nên nhóm chưa đủ dữ liệu để kết luận có hay không có truy cập bất thường từ 19/12 đến lúc đổi khoá.
- **Bài học:** xoá MSSV khỏi tài liệu và che giá trị biến môi trường trong ảnh chụp trước khi gửi cho công cụ AI; nếu lỡ gửi khoá thì đổi khoá ngay trong ngày.
