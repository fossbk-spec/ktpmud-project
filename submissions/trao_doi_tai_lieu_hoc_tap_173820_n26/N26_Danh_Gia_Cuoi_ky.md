# ĐÁNH GIÁ CUỐI KỲ ĐỒ ÁN

## KIỂM ĐỊNH TOÀN BỘ QUY TRÌNH SDLC VÀ KẾT QUẢ PROJECT

| Mục | Nội dung | Mục | Nội dung |
|---|---|---|---|
| Mã lớp | 173820 | Nhóm | 26 |
| Tên project | Hệ thống trao đổi tài liệu học tập sinh viên | Case study | trao_doi_tai_lieu_hoc_tap |
| Thành viên | 173820_n26_tv1<br>173820_n26_tv2<br>173820_n26_tv3<br>(Thông tin về các thành viên có trong file CONTRIBUTIONS) | Ngày kiểm tra | 20/12/2026 |
| Link Pull Request | [PR #86 (fossbk-spec/ktpmud-project)](https://github.com/fossbk-spec/ktpmud-project/pull/86) | Commit hash dùng để chấm |[4e0ab68ceecb5245d59559dc41b191ab998c0840](https://github.com/DangDuyarch/ktpmud-project/commit/4a4579635adf22b9e833907b656c4679a9769bf2) |

---

## Câu 1. Tái dựng toàn bộ quy trình SDLC của project (10 điểm)

Nhóm 26 đã triển khai dự án theo vòng đời phát triển phần mềm (SDLC) gồm 6 giai đoạn liên tiếp trong 15 tuần:

| Giai đoạn | Thời gian | Đầu vào | Đầu ra (Artifact) | Người chịu trách nhiệm | Quyết định quan trọng |
|---|---|---|---|---|---|
| 1. Xác định vấn đề & Khảo sát | Tuần 1–3 | Thực trạng trao đổi sách cũ rời rạc trên Facebook | Phiếu khảo sát Google Forms (18 phản hồi tháng 10/2026); Bảng phạm vi In/Out-of-Scope (Mục 2.1) | 173820_n26_tv1 (BA) | Loại trừ cổng thanh toán trung gian và vận chuyển liên tỉnh; tập trung giao dịch trực tiếp tại các Landmark trong trường |
| 2. Phân tích & Đặc tả yêu cầu | Tuần 3–5 | Kết quả khảo sát nhu cầu sinh viên | 11 nhóm FR (FR-01–FR-11), 10 nhóm NFR (NFR-01–NFR-10), 17 User Stories & kịch bản BDD, Ma trận truy vết RTM (Bảng 5.1) | 173820_n26_tv1 (BA) | Chuẩn hóa NFR theo ISO/IEC 25010 và truy vết 2 chiều theo ISO/IEC/IEEE 29148 |
| 3. Thiết kế hệ thống & CSDL | Tuần 4–6 | Tài liệu SRS, User Stories | Sơ đồ phân cấp chức năng (Hình 4.1), Use Case (Hình 4.2), DFD mức 0–1 (Hình 4.3, 4.4), C4 mức C1–C2 (Hình 6.1.1, 6.1.2), ERD & Data Dictionary (8 bảng) | 173820_n26_tv2 (BE), 173820_n26_tv3 (FE) | Chọn kiến trúc Modular Monolith (Node.js/Express + SQLite) cho MVP thay vì Microservices để đảm bảo tiến độ 15 tuần |
| 4. Lập trình & Tích hợp AI | Tuần 7–12 | Thiết kế CSDL, API và UI/UX | Mã nguồn server.js, public/index.html, public/app.js, styles.css, theme.css, script create-admin.js; tích hợp Gemini API (OCR & gợi ý đề cương) | 173820_n26_tv2 (BE/AI), 173820_n26_tv3 (FE) | Sử dụng better-sqlite3 (chế độ WAL) và SSE cho chat/thông báo realtime; tích hợp `GEMINI_API_KEY` dạng tùy chọn để có fallback thủ công |
| 5. Kiểm thử & Bảo mật | Tuần 12–13 | Mã nguồn MVP, kịch bản BDD | Bộ 35 test API tự động (src/test/api.test.js, chạy qua npm test); Báo cáo rà soát bảo mật 6 hạng mục (T01–T06); Báo cáo đo hiệu năng P95 | 173820_n26_tv3 (Tester), 173820_n26_tv2 (BE) | Áp dụng giới hạn đăng nhập sai (HTTP 429), vô hiệu token sau logout/khóa tài khoản, kiểm tra 5/5 security headers |
| 6. Triển khai & Đánh giá | Tuần 13–15 | Bản build đạt kiểm thử | Website trực tuyến trên Render (ktpmud-hethongtraodoitailieusinhvienv3.onrender.com), cấu hình UptimeRobot ping mỗi 10 phút; khảo sát 35 người dùng (29/11–09/12/2026); README.md, Báo cáo, Slide, AI_USAGE.md | Cả nhóm (173820_n26_tv1, 173820_n26_tv2, 173820_n26_tv3) | Cấu hình ping định kỳ nhằm giảm khả năng spin-down/cold start; không bảo đảm uptime 24/7 và không khắc phục rủi ro mất dữ liệu trên ephemeral disk. PostgreSQL, object storage và backup/restore là hạng mục cần xem xét ở giai đoạn tiếp theo. |

Bằng chứng PR:
- Sơ đồ C4 mức 1 - 2: [Commit b71e94f (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/b71e94f5965fb0d1aacd66a227ca4991e89dc393)
- Bộ kiểm thử: [Commit 39c37c3 (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- Server.js: [Commit 39c37c3 (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- Public: [Commit 39c37c3 (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- README và cấu hình triển khai: [Commit 39c37c3 (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- AI_USAGE: [Commit e5cdcd5 (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/e5cdcd5784d87b5e7499ce9067c7818fff1ea8ba)
- ERD: [Commit 389df6d (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/389df6d4aefa55e5ce639263c73be09523cade8b)
- DATA DICTIONARY: [Commit 389df6d (DangDuyarch/ktpmud-project)](https://github.com/DangDuyarch/ktpmud-project/commit/389df6d4aefa55e5ce639263c73be09523cade8b)

---

## Câu 2. Truy vết từ vấn đề đến sản phẩm (8 điểm)

Nhóm chọn 2 yêu cầu cốt lõi để chứng minh chuỗi truy vết đầy đủ từ vấn đề người dùng đến kết quả demo:

**Chuỗi 1: Tìm kiếm, lọc đa tiêu chí và gợi ý sách theo đề cương (FR-03, FR-05 / US-04, US-06)**

- Vấn đề người dùng: 15/18 người khảo sát từng không tìm được tài liệu cần học vì thông tin phân mảnh trên hội nhóm; 16/18 người ưu tiên tính năng tìm theo môn học và 10/18 người chọn tìm theo tên sách.
- Yêu cầu / User Story: FR-03 (Tìm kiếm, lọc và sắp xếp), FR-05 (Trợ lý AI OCR & gợi ý theo đề cương); US-04 (AI OCR điền sẵn thông tin bìa sách) và US-06 (Tìm kiếm/lọc theo từ khóa, môn học, Landmark).
- Acceptance Criteria (BDD):
  - Với US-04, người dùng tải ảnh bìa hợp lệ; hệ thống trả về các trường nhận diện được khi dịch vụ AI khả dụng; người dùng rà soát/chỉnh sửa trước khi lưu. Nếu thiếu `GEMINI_API_KEY` hoặc dịch vụ AI lỗi, người dùng có thể nhập thủ công.
  - Với US-06, nhập từ khóa/tiêu chí hợp lệ thì hệ thống trả danh sách phù hợp; nếu không có kết quả thì hiển thị thông báo tương ứng.
- Thiết kế: Tiến trình 3.0 Tìm kiếm & module AI trong DFD mức 1 (Hình 4.4); API Server gọi Gemini API qua REST/HTTPS (Hình 6.1.2).
- Mã nguồn / API / Database:
  - Backend: server.js (xử lý các endpoint `GET /api/listings`, `POST /api/ai/extract-cover`, `POST /api/ai/recommend`).
  - Frontend: public/app.js (trang Khám phá & Trợ lý AI).
  - Database: Bảng BOOKS và BOOK_POSTS.
- Test case: TC-09 (tìm theo tên), TC-11 (lọc thuộc tính và sắp xếp giá), TC-12 (sắp xếp theo khoảng cách), TC-16 (gợi ý theo đề cương và xử lý khi thiếu `GEMINI_API_KEY`) — theo báo cáo kiểm thử đều Pass.

**Chuỗi 2: Yêu cầu trao đổi, nhắn tin hẹn gặp & bảo vệ SĐT (FR-06, FR-07, FR-08 / US-08, US-09, US-11, US-13)**

- Vấn đề người dùng: Sinh viên ngại lừa đảo trên nhóm ẩn danh, lo ngại lộ SĐT cá nhân và khó chốt điểm bàn giao trực tiếp an toàn.
- Yêu cầu / User Story: FR-06 (Quản lý yêu cầu trao đổi), FR-07 (Hẹn gặp & bảo vệ SĐT), FR-08 (Chat & thông báo SSE); US-08 (gửi yêu cầu), US-09 (chấp nhận/từ chối), US-11 (nhắn tin), US-13 (đánh giá 1–5 sao).
- Acceptance Criteria (BDD): Chỉ chủ bài đăng mới duyệt được yêu cầu đang "Chờ phản hồi"; SĐT chỉ hiển thị sau khi yêu cầu được chấp nhận và đúng quyền riêng tư; tin nhắn rỗng bị từ chối; chỉ đánh giá được sau khi giao dịch hoàn tất.
- Thiết kế: Tiến trình 4.0 Quản lý giao dịch & Nhắn tin trong DFD mức 1 (Hình 4.4); các bảng EXCHANGE_REQUESTS, TRANSACTIONS, MESSAGES, MEETINGS, REVIEWS trong ERD (Hình 6.2.2).
- Mã nguồn / API / Database:
  - Backend: server.js (các endpoint `/api/requests`, `/api/requests/:id`, `/api/messages/:key`, kênh SSE realtime).
  - Frontend: public/app.js (màn hình Trao đổi & Tin nhắn).
- Test case: TC-17 đến TC-20 (vòng đời yêu cầu), TC-21–TC-22 (quyền xem SĐT, hẹn gặp), TC-23–TC-26 (chat, thông báo, SSE), TC-27–TC-28 (đánh giá) — theo báo cáo kiểm thử đều Pass.

Bằng chứng:
- Requirement ID: [Commit b71e94f (Tài liệu đặc tả & yêu cầu)](https://github.com/DangDuyarch/ktpmud-project/commit/b71e94f5965fb0d1aacd66a227ca4991e89dc393)
- Bảng dữ liệu (DATA DICTIONARY): [Commit 389df6d (DATA_DICTIONARY)](https://github.com/DangDuyarch/ktpmud-project/commit/389df6d4aefa55e5ce639263c73be09523cade8b)
- Endpoint (src/server.js): [Commit 39c37c3 (src/server.js)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- Tài liệu kiến trúc thiết kế (ARCHITECTURE): [Commit b71e94f (ARCHITECTURE)](https://github.com/DangDuyarch/ktpmud-project/commit/b71e94f5965fb0d1aacd66a227ca4991e89dc393)

---

## Câu 3. Quản lý thay đổi và quyết định kỹ thuật (6 điểm)

**Thay đổi 1: Đơn giản hóa kiến trúc từ Microservices (thiết kế ban đầu) sang Modular Monolith (MVP)**

- Thiết kế ban đầu: Sơ đồ C2 cũ đề xuất ReactJS, Mobile App Flutter, API Gateway, các dịch vụ Auth, Book & AI, Trade & Chat, PostgreSQL, Redis và RabbitMQ.
- Nguyên nhân thay đổi: Nguồn lực nhóm 3 sinh viên trong 15 tuần và giới hạn gói miễn phí của Render không phù hợp để vận hành cụm nhiều container phân tán (tốn tài nguyên RAM, phức tạp cấu hình CI/CD và gỡ lỗi).
- Tác động:
  - Phạm vi: Tạm hoãn Mobile App Flutter, Redis Cache, RabbitMQ và tách dịch vụ Microservices sang lộ trình sau Tuần 15 (đã phân định tại Mục 6.1.3).
  - Kiến trúc & Chất lượng: MVP thực tế hợp nhất backend trong server.js (Node.js/Express), dùng SQLite (better-sqlite3) và Web HTML/CSS/JavaScript. Cách làm giảm độ phức tạp triển khai trong 15 tuần. Kết quả 35/35 là kết quả test API, không tự chứng minh hệ thống hoàn thiện toàn diện hoặc chịu tải lớn.

**Thay đổi 2: Bổ sung ping định kỳ để giảm khả năng cold start trên Render (không phải giải pháp bảo đảm máy chủ không ngủ).**

- Kế hoạch ban đầu: Triển khai ứng dụng lên Render Free và mặc định máy chủ chạy 24/7 với dữ liệu lưu cục bộ trên ổ đĩa (SQLite + thư mục /uploads).
- Nguyên nhân thay đổi: Trong quá trình chạy thử thực tế, Render Free tự động đưa máy chủ vào trạng thái ngủ (spin-down) sau 15 phút không có request gây độ trễ khởi động lại (cold start), và ổ đĩa tạm thời (ephemeral filesystem) có thể làm mất ảnh bìa/dữ liệu khi container khởi động lại.
- Tác động & Giải pháp: UptimeRobot/Cron-job.org gửi HTTP request định kỳ có thể giảm khả năng spin-down tùy chính sách nền tảng, nhưng không bảo đảm uptime 24/7. Ping không làm ổ đĩa tạm trở thành lưu trữ bền vững; SQLite và /uploads vẫn có nguy cơ mất khi redeploy/restart. PostgreSQL/object storage và backup/restore là roadmap nếu chưa triển khai.

Bằng chứng:
- Lịch sử thay đổi phiên bản mã nguồn (lịch sử commit): [Nhánh main — nguyenhoangsonc2-afk/KTPMUD_hethongtraodoitailieusinhvienv3](https://github.com/nguyenhoangsonc2-afk/KTPMUD_hethongtraodoitailieusinhvienv3/commits/main/)
- Lịch sử cập nhật tài liệu sản phẩm: [Nhánh submit — DangDuyarch/ktpmud-project](https://github.com/DangDuyarch/ktpmud-project/commits/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/)

---

## Câu 4. Chất lượng triển khai và khả năng tái lập (6 điểm)

- Hướng dẫn cài đặt, chạy và kiểm thử (tham chiếu README.md & package.json):
  - Cài đặt thư viện: `npm install`
  - Cấu hình môi trường: Sử dụng Node.js 20 trở lên và cài đặt các thư viện bằng `npm install`. Có thể thiết lập các biến môi trường trong terminal trước khi chạy ứng dụng bằng `npm start`.
  - Cấu hình AI: Biến `GEMINI_API_KEY` được sử dụng để kích hoạt chức năng AI nhận diện thông tin bìa tài liệu và hỗ trợ trích từ khóa. Khi không có API key, chức năng nhận diện ảnh bìa không hoạt động; chức năng gợi ý tài liệu vẫn có thể sử dụng phương pháp so khớp từ khóa. Biến `AI_MODEL` cho phép cấu hình mô hình AI sử dụng.
  - Cấu hình xác thực: Biến `EMAIL_VERIFICATION` cho phép bật chế độ xác thực email bằng mã khi được đặt thành `code`. Theo cấu hình mặc định, xác thực email bị tắt. Chức năng gửi email thực tế chưa được tích hợp nên không được xem là đã kiểm thử gửi email thành công.
  - Bảo vệ thông tin nhạy cảm: File `.env` đã được thêm vào `.gitignore` để tránh đưa thông tin cấu hình cục bộ lên repository. Không commit API key, mật khẩu thật hoặc các thông tin xác thực bí mật. Khi cần chia sẻ cấu hình cho thành viên khác, chỉ sử dụng file mẫu không chứa thông tin bí mật.
  - Kiểm thử: Khi không có API key hợp lệ, chỉ kiểm thử các chức năng không phụ thuộc vào dịch vụ AI và nhánh xử lý thay thế tương ứng. Chỉ xác nhận tích hợp AI hoạt động sau khi thực hiện thành công lời gọi API với thông tin xác thực hợp lệ.
  - Chạy ứng dụng: `npm start` (hoặc tạo admin mẫu bằng `node scripts/create-admin.js`).
  - Chạy kiểm thử tự động: `npm test` (theo package.json). Theo báo cáo, bộ test API đạt 35/35 Pass.
  - Phiên bản Node.js >= 20.
- 3 kịch bản chính có thể tái hiện ngay trên bản deploy ([Website CampusShelf — Render](https://ktpmud-hethongtraodoitailieusinhvienv3.onrender.com/))
  - Đăng nhập & Tìm kiếm: sử dụng tài khoản demo riêng được cấp cho buổi chấm; không ghi mật khẩu trong báo cáo, README công khai hoặc repository. Sau khi đăng nhập, vào Khám phá và thử lọc theo môn học/Landmark.
  - Trợ lý AI gợi ý theo đề cương: Vào mục Trợ lý AI → nhập nội dung (ví dụ: "biến đổi Laplace") → bấm Gợi ý tài liệu để xem sách khớp.
  - Quản trị & Kiểm duyệt: sử dụng tài khoản Admin demo được cấp qua kênh phù hợp; không công khai mật khẩu trong tài liệu/repository. Kiểm tra các chức năng quản lý người dùng, tin đăng và báo cáo trong phạm vi quyền được cấp.
- Giới hạn & lỗi còn tồn tại đã công khai:
  - Ổ đĩa Render Free có thể không bền vững; dữ liệu SQLite và `/uploads` có nguy cơ mất khi redeploy/restart. Chưa có bằng chứng trong hồ sơ hiện tại về backup/restore production đã được triển khai và kiểm thử.

Bằng chứng:
- README: [Commit 39c37c3 (README.md)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- Test report: [Commit 8cfc5b9 (Báo cáo kiểm thử)](https://github.com/DangDuyarch/ktpmud-project/commit/8cfc5b902187fa7d68bb6f8c5cd784c555f1d692)
- Video demo: [Google Drive — Video demo Nhóm 26](https://drive.google.com/drive/folders/15siWrY2diRFxOO40EWFUFy8VUqJAclsO)

---

## Câu 5. Đánh giá kết quả project (10 điểm)

| Nhóm chỉ số | Mục tiêu ban đầu | Phương pháp đo | Kết quả thực tế | Kết luận |
|---|---|---|---|---|
| Chức năng | Hoàn thiện các luồng nghiệp vụ cốt lõi (tài khoản, tin đăng, tìm kiếm, trao đổi, chat, đánh giá, quản trị) | Kiểm thử hộp đen qua HTTP (src/test/api.test.js, ngày 30/11/2026) | 35/35 Test Case Pass (100%), 0 Fail | Đạt trong phạm vi API MVP |
| Hiệu năng (Kỹ thuật) | GET / P95 ≤ 1000 ms; các API còn lại P95 ≤ 500 ms | 1 lượt warm-up + 500 lượt đo/endpoint trên Render (ngày 08/12/2026) | GET /: P95 = 842,15 ms; /api/health: 418,30 ms; /api/meta: 498,42 ms; /api/auth/demo-accounts: 456,80 ms; /api/listings: 479,50 ms (HTTP 200: 500/500) | Đạt ngưỡng P95 tham khảo; chưa đo tải đồng thời 500 CCU |
| Bảo mật (Kỹ thuật) | Phân quyền rõ User/Admin, giới hạn đăng nhập sai, bảo vệ HTTPS & header | Kiểm tra 6 hạng mục T01–T06 | 6/6 Đạt (T01 HTTP 200, T02 đủ 5/5 header, T03 HTTP 401 khi chưa đăng nhập vào Admin, T04 không lộ mật khẩu, T05 HTTP 429 khi sai nhiều lần, T06 bắt buộc HTTPS) | Đạt mức cơ bản |
| Trải nghiệm người dùng | Điểm hài lòng cao, dễ thao tác | Khảo sát sau trải nghiệm (29/11–09/12/2026, n = 35) | Hài lòng tổng thể 4,37/5 (40% 5/5; 57,1% 4/5); tốc độ tìm kiếm & AI 4,26/5; độ ổn định 4,20/5 | Đạt mức tích cực |
| Tính năng AI | Hỗ trợ OCR bìa sách & gợi ý tài liệu hữu ích | Khảo sát người dùng (n = 35) | AI OCR: 30/35 (85,7%) chính xác và hữu ích, 0 sai lệch lớn; AI gợi ý: 28/35 (80,0%) chính xác và hữu ích | Khả quan về UX |

---

## Câu 6. Khảo sát và phản hồi người dùng (10 điểm)

- Khảo sát nhu cầu trước phát triển (tháng 10/2026):
  1. Mẫu: 18 người trả lời qua Google Forms (đa số là sinh viên năm 3 tại ĐHBK Hà Nội).
  2. Kết quả nổi bật: 14/18 có nhu cầu thường xuyên/vài lần; 15/18 từng khó tìm tài liệu; 17/18 còn tài liệu cũ có giá trị; 17/18 đánh giá ý tưởng hệ thống là Rất/Khá hữu ích. Kênh tìm kiếm chính là bạn bè (15 lượt), thư viện (14), Facebook (11).
  3. Lưu ý giới hạn mẫu: Mẫu nhỏ (18 người), không khái quát cho toàn bộ sinh viên.
- Khảo sát sau trải nghiệm sản phẩm (29/11–09/12/2026):
  1. Mẫu: 35 phản hồi ẩn danh thu thập qua Google Forms sau hoạt động giới thiệu/trải nghiệm sản phẩm theo quy trình của nhóm. Trong quá trình đánh giá, nhóm đã ghi nhận phản hồi tự báo cáo của người tham gia thông qua khảo sát và tổng hợp kết quả trong bảng tổng hợp khảo sát. Người tham gia được xác định theo hình thức trải nghiệm thực tế hoặc quan sát demo theo đúng hoạt động đã thực hiện. Nhóm không sử dụng kết quả khảo sát để kết luận về sự thay đổi trước–sau trên cùng một nhóm người tham gia do không có dữ liệu ghép cặp tương ứng.
  2. Điểm tích cực: Đăng ký (34/35 đạt), đăng nhập/đăng xuất (33/35 đạt), tạo bài đăng (33/35 đạt); điểm hài lòng trung bình 4,37/5.
  3. Kết quả khảo sát ghi nhận 5/35 lượt phản hồi đề cập đến vấn đề A và 3/35 lượt phản hồi đề cập đến vấn đề B. Đây là các ý kiến phản ánh vấn đề hoặc nhu cầu cải thiện của người tham gia, không đồng nghĩa với số lỗi kỹ thuật đã được xác nhận. Các phản hồi cần được phân loại và kiểm tra thêm thông qua kiểm thử hoặc tái hiện tình huống trước khi kết luận về lỗi của hệ thống.
- 3 cải tiến được ưu tiên (Backlog):
  1. Ưu tiên 1: Tối ưu trải nghiệm tải/nén ảnh bìa và thông báo trạng thái rõ ràng khi gọi API AI OCR.
  2. Ưu tiên 2: Tinh chỉnh CSS responsive trên màn hình điện thoại nhỏ (đặc biệt các bảng và bộ lọc).
  3. Ưu tiên 3: Cải thiện tốc độ phản hồi và xử lý trạng thái chờ (loading state) khi máy chủ Render khởi động lại.

Bằng chứng:
- Link khảo sát: [Google Forms — Phiếu khảo sát trải nghiệm](https://docs.google.com/forms/d/e/1FAIpQLSfLrAmfcYKNNmQcXANU-2W21jhBe9Swbgc9HMs2S8iMhYb7Lg/viewform)
- Dữ liệu và bảng tổng hợp định lượng/định tính: [Google Sheets — Tổng hợp kết quả khảo sát](https://docs.google.com/spreadsheets/d/1xAAzV5ldFnA0EEqvCRLGUhjgwFGmVk45dJ3MCOiRCP0/edit?resourcekey=&gid=700017518#gid=700017518)

---

## Câu 7. Thiết kế cơ sở dữ liệu và ERD (10 điểm)

- Tổng quan 8 thực thể chính (Hình 6.2.2 & Data Dictionary Mục 6.2.3):
  - USER (PK: user_id), BOOKS (PK: book_id), BOOK_POSTS (PK: post_id, FK: book_id, owner_id), EXCHANGE_REQUESTS (PK: request_id, FK: post_id, requester_id, offered_post_id), TRANSACTIONS (PK: transaction_id, FK: request_id UNIQUE), MESSAGES (PK: message_id, FK: sender_id, receiver_id, transaction_id), MEETINGS (PK: meeting_id, FK: transaction_id, created_by), REVIEWS (PK: review_id, FK: transaction_id, reviewer_id, reviewed_user_id).
- Bảo vệ một quan hệ quan trọng chống dư thừa và bất nhất:
  - Nhóm tách riêng thực thể BOOKS (dữ liệu định danh chung của tài liệu: title, author, publisher, category) và BOOK_POSTS (thông tin từng lượt đăng: owner_id, description, condition, status).
  - Lý do: Nếu gộp chung thành 1 bảng, khi 10 sinh viên cùng đăng bán cuốn Giải tích 3, thông tin tên sách/tác giả/NXB sẽ bị lặp 10 lần. Nếu cần chuẩn hóa tên tác giả hoặc thể loại, phải sửa 10 dòng và dễ sinh bất nhất dữ liệu (update anomaly). Tách bảng đảm bảo chuẩn 3NF, cho phép một đầu sách có nhiều bài đăng (1:N) độc lập về tình trạng và trạng thái.
- Xử lý lịch sử & ràng buộc: Dùng trường status và mốc thời gian (created_at, completed_at, meeting_time) để lưu vết trạng thái giao dịch/cuộc hẹn thay vì xóa cứng; ràng buộc UNIQUE trên USER.email và TRANSACTIONS.request_id (đảm bảo 1 yêu cầu chỉ sinh tối đa 1 giao dịch), CHECK 0–5 cho reputation_score và CHECK 1–5 cho rating.

Bằng chứng:
- ERD: [Commit 389df6d (Sơ đồ ERD)](https://github.com/DangDuyarch/ktpmud-project/commit/389df6d4aefa55e5ce639263c73be09523cade8b)
- DATA_DICTIONARY: [Commit 389df6d (DATA_DICTIONARY)](https://github.com/DangDuyarch/ktpmud-project/commit/389df6d4aefa55e5ce639263c73be09523cade8b)

---

## Câu 8. Toàn vẹn, hiệu năng và bảo mật dữ liệu (7 điểm)

- Phân tích luồng ghi quan trọng: Chấp nhận yêu cầu trao đổi & Tạo giao dịch (`POST /api/exchanges` → `PATCH /api/exchanges/:id`).
- Toàn vẹn & Race condition: Hệ thống kiểm tra trạng thái bài đăng còn khả dụng trước khi tạo yêu cầu; chỉ cho phép chủ bài đăng xử lý yêu cầu đang ở trạng thái "Chờ phản hồi"; khi đã chấp nhận/từ chối sẽ từ chối xử lý lại (TC-18, TC-19, TC-20). Với SQLite chế độ WAL (Write-Ahead Logging), các thao tác đọc và ghi có thể diễn ra đồng thời tốt hơn mà ít khóa toàn bộ bảng.
- Validation & Bảo mật:
  - Từ chối dữ liệu đầu vào thiếu/sai định dạng (đã kiểm thử trong 13 test case Validation ở NFR-02).
  - Kiểm soát quyền sở hữu và phân quyền RBAC (student/admin) qua Bearer Token; vô hiệu hóa token ngay sau khi đăng xuất (TC-05) hoặc bị khóa tài khoản (TC-33).
  - Giới hạn số lần đăng nhập sai liên tiếp trả về HTTP 429 (T05).
  - Chỉ hiển thị SĐT của đối tác theo trạng thái chấp nhận trao đổi và cài đặt riêng tư (TC-21).
- Rủi ro & Phương án Backup: Rủi ro hiện tại là dữ liệu SQLite và `/uploads` có thể mất khi restart/redeploy trên ổ đĩa tạm. Chưa khẳng định backup tự động đã hoạt động nếu không có log và lần restore thử nghiệm. Phương án tiếp theo là PostgreSQL/object storage bền vững, backup định kỳ và kiểm thử restore.

Bằng chứng:
- Tạo index: [src/server.js (L197–L201)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L197-L201)
- Toàn vẹn dữ liệu: [src/server.js (L57)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L57)
- Cơ chế nâng cấp (Migration): [src/server.js (L185–L201)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L185-L201)
- Cấu hình phân quyền (hàm requireAuth): [src/server.js (L332)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L332)

---

## Câu 9. Thiết kế API (8 điểm)

Nhóm lựa chọn 4 endpoint quan trọng của CampusShelf để phân tích thiết kế URI, phương thức HTTP, dữ liệu đầu vào/đầu ra, xác thực, phân quyền, validation và xử lý lỗi. Các endpoint được triển khai trong `src/server.js`; kết quả kiểm thử được đối chiếu với `src/test/api.test.js`.

### 9.1. Tổng quan các endpoint

| Endpoint | Phương thức | Mục đích | Xác thực |
|---|---|---|---|
| /api/auth/login | POST | Đăng nhập và cấp token phiên | Không yêu cầu token |
| /api/listings | GET | Tìm kiếm, lọc và sắp xếp tài liệu | Không bắt buộc; hỗ trợ token để lấy bài của mình |
| /api/ai/extract-cover | POST | Nhận diện thông tin trên ảnh bìa bằng Gemini API | Bearer Token |
| /api/exchanges/:id | PATCH | Cập nhật trạng thái yêu cầu trao đổi | Bearer Token; kiểm tra vai trò của người tham gia |

### 9.2. Phân tích thiết kế từng endpoint

**1. Đăng nhập — POST /api/auth/login**

- Request: JSON gồm `email` và `password`.

Ví dụ:

```json
{
  "email": "student@example.com",
  "password": "matkhau123"
}
```

- Xử lý: Backend chuẩn hóa email, kiểm tra thông tin đăng nhập với dữ liệu người dùng, kiểm tra trạng thái tài khoản và giới hạn số lần đăng nhập sai. Khi hợp lệ, hệ thống tạo token phiên và trả về thông tin người dùng công khai.
- Response thành công — HTTP 200:

```json
{
  "token": "<session_token>",
  "user": {
    "id": 12,
    "name": "Sinh viên",
    "email": "student@example.com",
    "role": "student"
  }
}
```

Ví dụ trên chỉ minh họa các trường chính; response thực tế còn có thể chứa các trường hồ sơ công khai khác.

- Xử lý lỗi:
  - `401 Unauthorized`: Email hoặc mật khẩu không đúng.
  - `403 Forbidden`: Tài khoản bị khóa hoặc chưa xác thực email trong chế độ yêu cầu xác thực.
  - `429 Too Many Requests`: Vượt giới hạn đăng nhập sai.

Lý do thiết kế: Đăng nhập là endpoint công khai để người dùng có thể nhận token trước khi truy cập các chức năng cần xác thực. Các endpoint riêng tư sử dụng token trong header `Authorization: Bearer <token>` để backend xác định người dùng và kiểm tra quyền.

Bằng chứng:
- server.js: [Commit 39c37c3 (src/server.js)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- /api/auth/login: [src/server.js (L432–L443)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L432C1-L443)

**2. Tìm kiếm tài liệu — GET /api/listings**

- Request: Sử dụng query parameters để tìm kiếm, lọc và sắp xếp, không cần gửi JSON body.

Ví dụ:

```text
GET /api/listings?q=Giai+tich&course=MI1111&sort=price_asc
```

Các tham số được triển khai gồm `q`, `mode`, `course`, `condition`, `category`, `location`, `max_price`, `sort`, `mine`, `lat` và `lng`. Tham số `sort` hỗ trợ sắp xếp theo giá tăng dần (`price_asc`) hoặc khoảng cách (`near`) khi cung cấp tọa độ; mặc định sắp xếp theo ID bài đăng giảm dần. Tham số `mine=1` yêu cầu đăng nhập.

- Response thành công — HTTP 200: Trả về mảng JSON các bài đăng phù hợp. Nếu không có kết quả, trả về mảng rỗng.
- Xử lý lỗi: Khi gọi `mine=1` mà không có token hợp lệ, endpoint trả `401 Unauthorized`. Những bài đăng bị ẩn, bị gỡ hoặc đã xóa được xử lý theo trạng thái và quyền của người xem.
- Validation và truy vấn: Backend xây dựng điều kiện lọc theo các tham số được hỗ trợ và sử dụng câu truy vấn có tham số cho các giá trị đầu vào.

Lý do thiết kế: Dùng GET phù hợp với thao tác đọc dữ liệu, cho phép kết hợp nhiều tiêu chí tìm kiếm mà không làm thay đổi trạng thái hệ thống.

Bằng chứng:
- server.js: [Commit 39c37c3 (src/server.js)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- GET /api/listings: [src/server.js (L519–L594)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L519-L594)

Giới hạn: Endpoint hiện chưa thể hiện cơ chế phân trang trong phần xử lý đã kiểm tra; nhóm không khẳng định API đã hỗ trợ pagination.

**3. Nhận diện ảnh bìa — POST /api/ai/extract-cover**

- Request: Gửi dữ liệu `multipart/form-data`, trong đó trường `image` chứa tệp ảnh. Endpoint yêu cầu Bearer Token.
- Xử lý: Backend kiểm tra cấu hình `GEMINI_API_KEY`, tiếp nhận ảnh qua middleware upload trong bộ nhớ và gọi Gemini API để trích xuất thông tin. Các trường được xử lý gồm `title`, `author`, `course`, `category` và `condition`.
- Response thành công — HTTP 200: Trả về JSON chứa các trường đã trích xuất. Ví dụ minh họa cấu trúc:

```json
{
  "title": "Giáo trình Xử lý tín hiệu số",
  "author": "Tác giả",
  "course": "Xử lý tín hiệu số",
  "category": "Giáo trình",
  "condition": "Tốt"
}
```

Giá trị trên chỉ là ví dụ định dạng, không phải kết quả OCR đã được xác minh từ một ảnh cụ thể.

- Xử lý lỗi:
  - `401 Unauthorized`: Không có token hợp lệ.
  - `400 Bad Request`: Không gửi ảnh khi dịch vụ đã qua bước kiểm tra cấu hình.
  - `429 Too Many Requests`: Vượt giới hạn sử dụng AI.
  - `502 Bad Gateway`: Dịch vụ AI lỗi hoặc không trả được dữ liệu JSON hợp lệ.
  - `503 Service Unavailable`: Máy chủ chưa cấu hình `GEMINI_API_KEY`.

Ảnh đầu vào được giới hạn dung lượng 5 MB và bộ lọc upload chỉ chấp nhận các định dạng JPG, PNG, WEBP hoặc GIF.

Lý do thiết kế: Dùng POST vì endpoint tiếp nhận dữ liệu ảnh và thực hiện xử lý với dịch vụ bên ngoài. Giới hạn dung lượng, định dạng và số lần gọi giúp kiểm soát đầu vào và hạn chế việc sử dụng AI quá mức.

Bằng chứng:
- server.js: [Commit 39c37c3 (src/server.js)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- POST /api/ai/extract-cover: [src/server.js (L906–L936)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L906-L936)

**4. Cập nhật yêu cầu trao đổi — PATCH /api/exchanges/:id**

- Request: Gửi Bearer Token và JSON body chứa trạng thái cần chuyển đổi.

Ví dụ:

```json
{
  "status": "Đã chấp nhận"
}
```

Các trạng thái được endpoint xử lý gồm `Đã chấp nhận`, `Đã từ chối`, `Đã hoàn tất` và `Đã hủy`.

- Xử lý: Backend xác định yêu cầu trao đổi, kiểm tra người gọi có phải chủ bài đăng hoặc người gửi yêu cầu hay không, xác minh trạng thái hiện tại và quyền thực hiện chuyển đổi. Khi giao dịch hoàn tất, hệ thống cập nhật trạng thái bài đăng và xử lý các yêu cầu khác còn liên quan trong một transaction SQLite.
- Response thành công — HTTP 200:

```json
{
  "ok": true,
  "status": "Đã chấp nhận"
}
```

- Xử lý lỗi:
  - `400 Bad Request`: Trạng thái không hợp lệ.
  - `403 Forbidden`: Người gọi không có quyền thực hiện thao tác.
  - `404 Not Found`: Không tìm thấy yêu cầu hoặc người gọi không phải người tham gia yêu cầu.
  - `409 Conflict`: Trạng thái hiện tại không cho phép chuyển đổi hoặc bài đăng không còn khả dụng.

Lý do thiết kế: PATCH phù hợp với thao tác cập nhật trạng thái thay vì thay thế toàn bộ tài nguyên. Việc kiểm tra quyền và trạng thái hiện tại giúp ngăn người dùng tự chấp nhận yêu cầu của mình hoặc xử lý lại yêu cầu đã được giải quyết.

Bằng chứng:
- server.js: [Commit 39c37c3 (src/server.js)](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)
- PATCH /api/exchanges/:id: [src/server.js (L662–L694)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/server.js#L662-L694)
- src/test/api.test.js: [Commit 01531f7 (src/test/api.test.js)](https://github.com/DangDuyarch/ktpmud-project/commit/01531f7931f06f35d8f7684f7fcc80866b938243)

---

## Câu 10. Phản biện tổng thể và kế hoạch sau Tuần 15 (10 điểm)

- Tự đánh giá mức độ hoàn thành: Nhóm đã xây dựng và triển khai MVP Web CampusShelf với các luồng nghiệp vụ chính trong phạm vi đã xác định. Báo cáo ghi nhận 35/35 API test Pass, P95 trên 5 endpoint và điểm hài lòng 4,37/5 (n = 35). Các số liệu này không chứng minh hệ thống đã hoàn thiện toàn diện, đã kiểm thử E2E hoặc chịu tải đồng thời lớn.
- 3 điểm mạnh:
  - Có bộ tài liệu SDLC gồm SRS, BDD, RTM, C4 và ERD; mức độ truy vết cần được chứng minh bằng link PR/commit tương ứng.
  - Tích hợp Trợ lý AI thực tiễn (OCR ảnh bìa & gợi ý đề cương) kèm cơ chế fallback nhập tay an toàn.
  - Có bộ kiểm thử API tự động 35/35 Pass và một số kiểm tra bảo mật cơ bản được báo cáo; không suy rộng thành chứng nhận bảo mật toàn diện.
- 3 hạn chế & nợ kỹ thuật còn lại:
  - Lưu trữ dữ liệu: SQLite và `/uploads` trên ổ đĩa tạm Render Free có rủi ro mất dữ liệu khi restart/redeploy; hiện chưa có bằng chứng backup/restore production đã được thực hiện và kiểm thử.
  - Kiểm thử AI & tải: Chưa đo độ chính xác định lượng AI OCR trên tập ảnh chuẩn có nhãn; chưa có load test đồng thời 500 CCU và chưa có bằng chứng E2E đầy đủ cho realtime.
  - Tính năng mở rộng: Chưa có Mobile App (Flutter) và định vị điểm hẹn vẫn là danh sách Landmark tĩnh thay vì GPS động.
- Kế hoạch cải tiến sau Tuần 15 (theo thứ tự ưu tiên):
  - Ưu tiên 1 (Hạ tầng): Chuyển SQLite và `/uploads` sang PostgreSQL/object storage bền vững; thiết lập backup định kỳ và kiểm thử restore. Tiêu chí nghiệm thu: dữ liệu/ảnh còn nguyên sau restart/redeploy và có log backup cùng biên bản restore thành công.
  - Ưu tiên 2 (Chất lượng & AI): Xây dựng tập ảnh bìa có nhãn để đo precision/recall hoặc tỷ lệ trường trích xuất đúng; bổ sung test E2E giao diện, realtime trên hai phiên trình duyệt và load test theo kịch bản/tải mục tiêu rõ ràng.
  - Ưu tiên 3 (Mở rộng): Tích hợp gửi OTP qua email `@sis.hust.edu.vn`, bổ sung Redis Cache, RabbitMQ và phát triển Mobile App (Flutter).
- Đóng góp & Bài học cá nhân của từng thành viên:
  - 173820_n26_tv1 (BA): Phụ trách khảo sát, User Stories, BDD, RTM và biên tập báo cáo.
    Bài học: Phải phân định rõ phạm vi In/Out-of-Scope ngay từ đầu để tránh viết kịch bản BDD lan man theo mẫu thương mại điện tử chung.
  - 173820_n26_tv2 (BE/AI/Deploy): Phụ trách thiết kế CSDL, server.js, tích hợp Gemini API, kiểm thử API & bảo mật, triển khai Render.
    Bài học: Luôn đánh giá đặc tính hạ tầng đám mây (spin-down, ephemeral disk) từ sớm và luôn giữ sự trung thực giữa sơ đồ kiến trúc (C2) với mã nguồn đang chạy.
  - 173820_n26_tv3 (FE/Tester): Phụ trách giao diện public/ (HTML/CSS/JS), tạo dữ liệu mẫu và thực thi kiểm thử.
    Bài học: Kiểm thử giao diện đa thiết bị (đặc biệt màn hình điện thoại nhỏ) và kiểm tra ràng buộc đầu vào phía client sớm sẽ giảm đáng kể lỗi UX người dùng phản ánh.

Bằng chứng:
- Bảng phân công thành viên: [CONTRIBUTIONS.md (nhánh submit)](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/CONTRIBUTIONS.md)
