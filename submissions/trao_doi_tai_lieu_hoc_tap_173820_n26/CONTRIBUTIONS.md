# Bảng phân công và đóng góp — nhóm 26

Repo công khai nên thành viên được ghi bằng mã `TV1–TV3` và tài khoản GitHub; bảng ánh xạ sang họ tên, MSSV nằm trong bài PDF nộp trên MS Teams / hệ thống chấm bài.

| Mã | GitHub | Vai trò chính |
|---|---|---|
| 173820_n26_tv1 | [`DangDuyarch`](https://github.com/DangDuyarch) | Phân tích nghiệp vụ (BA), khảo sát, SRS/BDD/RTM, Hướng dẫn sử dụng, biên tập báo cáo & slide, tổng hợp nộp PR |
| 173820_n26_tv2 | [`nguyenhoangsonc2-afk`](https://github.com/nguyenhoangsonc2-afk) | Backend (`server.js`), thiết kế CSDL & API, tích hợp Gemini API, bảo mật BE, triển khai Render |
| 173820_n26_tv3 | [`dbquy`](https://github.com/dbquy) | Frontend (`src/public/`), dữ liệu mẫu, kiểm thử 35 API test & giao diện, quay/dựng Video demo |

## Phân công theo giai đoạn

| Giai đoạn / sản phẩm | 173820_n26_tv1 | 173820_n26_tv2 | 173820_n26_tv3 |
|---|---|---|---|
| Chọn đề tài, xác định vấn đề, bảng phạm vi In/Out-of-Scope | **Chính** | Hỗ trợ | Hỗ trợ |
| Khảo sát nhu cầu trước phát triển (23 câu hỏi, 18 phản hồi Google Forms) | **Chính** ([Form khảo sát](https://forms.gle/aS5UjpfFy19n7ef79)) | Hỗ trợ | Hỗ trợ |
| SRS: 11 nhóm FR, 10 nhóm NFR (ISO/IEC 25010), 17 User Stories, kịch bản BDD, RTM | **Chính** ([`b71e94f`](https://github.com/DangDuyarch/ktpmud-project/commit/b71e94f5965fb0d1aacd66a227ca4991e89dc393)) | Hỗ trợ (đối chiếu API/DB) | Hỗ trợ (đối chiếu UI) |
| Sơ đồ phân cấp chức năng, Use Case, DFD mức 0–1 | **Chính** | Hỗ trợ | Hỗ trợ |
| Kiến trúc hệ thống C4 (C1–C2), chuyển Modular Monolith, ERD & Data Dictionary | Hỗ trợ (tài liệu hóa C4) | **Chính** ([`DATA_DICTIONARY.md`](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/report/DATA_DICTIONARY.md)) | Hỗ trợ (đối chiếu luồng FE) |
| Backend (`server.js`, `scripts/create-admin.js`): SQLite WAL, Auth/RBAC, SSE realtime, Gemini API | | **Chính** ([`39c37c3`](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)) | |
| Frontend (`src/public/`: `index.html`, `app.js`, `styles.css`, `theme.css`, `fx.js`) & dữ liệu mẫu | | Hỗ trợ (ghép API) | **Chính** ([`src/public`](https://github.com/DangDuyarch/ktpmud-project/tree/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/public)) |
| Kiểm thử tự động 35 test API (`src/test/api.test.js`, `npm test`) & Báo cáo kiểm thử | | Hỗ trợ (rà soát bảo mật BE, đo P95) | **Chính** ([`api.test.js`](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/test/api.test.js), [`8cfc5b9`](https://github.com/DangDuyarch/ktpmud-project/commit/8cfc5b902187fa7d68bb6f8c5cd784c555f1d692)) |
| Rà soát bảo mật 6 hạng mục (T01–T06) & đo hiệu năng P95 (500 lượt/endpoint trên Render) | | **Chính** | Hỗ trợ (kiểm thử kịch bản) |
| Triển khai Render (`ktpmud-hethongtraodoitailieusinhvienv3.onrender.com`) & UptimeRobot | | **Chính** | Hỗ trợ (test bản deploy) |
| Khảo sát sau trải nghiệm sản phẩm (35 phản hồi, 29/11–09/12/2026) & tổng hợp số liệu | **Chính** ([Form trải nghiệm](https://docs.google.com/forms/d/e/1FAIpQLSfLrAmfcYKNNmQcXANU-2W21jhBe9Swbgc9HMs2S8iMhYb7Lg/viewform), [Bảng tổng hợp](https://docs.google.com/spreadsheets/d/1xAAzV5ldFnA0EEqvCRLGUhjgwFGmVk45dJ3MCOiRCP0/edit?resourcekey=&gid=700017518#gid=700017518)) | Hỗ trợ (thu thập mẫu) | Hỗ trợ (thu thập mẫu) |
| Tài liệu dự án (Hướng dẫn sử dụng PDF, `README.md`, `AI_USAGE.md`, Báo cáo & Slide) | **Chính** (HDSD, [Báo cáo đồ án](https://docs.google.com/document/d/1MH5Y0L524x87KI9ld3RonZU-LMMsrson/edit?tab=t.0), Slide) | **Chính** (`README.md`, [`e5cdcd5`](https://github.com/DangDuyarch/ktpmud-project/commit/e5cdcd5784d87b5e7499ce9067c7818fff1ea8ba)) | Hỗ trợ (kiểm thử giao diện & phần UI/Test trong báo cáo) |
| Video demo các luồng chính (kịch bản, quay dựng, kiểm tra bản deploy) | Hỗ trợ (kịch bản luồng nghiệp vụ) | Hỗ trợ (hỗ trợ kỹ thuật/dữ liệu demo) | **Chính** (quay, dựng Video demo) |

## Tỷ lệ đóng góp (nhóm tự đánh giá, thống nhất)

| Mã | Tỷ lệ | Lý giải phân bổ công việc |
|---|---|---|
| 173820_n26_tv1 | 33% | Phụ trách toàn bộ mảng BA & tài liệu hướng dẫn (khảo sát 2 vòng n = 18 và n = 35, SRS/BDD/RTM, sơ đồ nghiệp vụ, Hướng dẫn sử dụng PDF, biên tập báo cáo, slide & tổng hợp nộp nhánh `submit`); khối lượng công việc tài liệu lớn nhưng ít thể hiện qua số dòng code trên git |
| 173820_n26_tv2 | 34% | Phụ trách phần lõi kỹ thuật: thiết kế kiến trúc/CSDL (`DATA_DICTIONARY.md`), toàn bộ Backend (`server.js`), tích hợp Gemini API, triển khai Render, rà soát bảo mật & đo hiệu năng P95 |
| 173820_n26_tv3 | 33% | Phụ trách toàn bộ Frontend (`src/public/`), dữ liệu mẫu, xây dựng & thực thi bộ 35 test API tự động (`src/test/api.test.js`), báo cáo kiểm thử và quay dựng Video demo |

## Bằng chứng trên git và tài liệu (cập nhật đến 19/12/2026)

| Mã | Phạm vi đóng góp thể hiện trên lịch sử & artifact | Liên kết bằng chứng |
|---|---|---|
| TV1 | Tài liệu SRS/Requirement ID, kiến trúc C4, Hướng dẫn sử dụng, `AI_USAGE.md`, báo cáo đồ án, khảo sát 2 vòng (Google Forms/Sheets) và tổng hợp nộp lên nhánh `submit` | [`b71e94f`](https://github.com/DangDuyarch/ktpmud-project/commit/b71e94f5965fb0d1aacd66a227ca4991e89dc393), [`e5cdcd5`](https://github.com/DangDuyarch/ktpmud-project/commit/e5cdcd5784d87b5e7499ce9067c7818fff1ea8ba), [Nhánh nộp `submit`](https://github.com/DangDuyarch/ktpmud-project/commits/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/), [Báo cáo đồ án](https://docs.google.com/document/d/1MH5Y0L524x87KI9ld3RonZU-LMMsrson/edit?tab=t.0), [Form khảo sát nhu cầu](https://forms.gle/aS5UjpfFy19n7ef79), [Bảng tổng hợp n = 35](https://docs.google.com/spreadsheets/d/1xAAzV5ldFnA0EEqvCRLGUhjgwFGmVk45dJ3MCOiRCP0/edit?resourcekey=&gid=700017518#gid=700017518) |
| TV2 | Mã nguồn Backend (`src/server.js`, `scripts/create-admin.js`), ERD & `DATA_DICTIONARY.md`, `README.md`, cấu hình triển khai Render (phát triển trên repo nguồn và gộp vào nhánh nộp) | [Repo nguồn](https://github.com/nguyenhoangsonc2-afk/KTPMUD_hethongtraodoitailieusinhvienv3), [Lịch sử commit `main`](https://github.com/nguyenhoangsonc2-afk/KTPMUD_hethongtraodoitailieusinhvienv3/commits/main/), [`DATA_DICTIONARY.md`](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/report/DATA_DICTIONARY.md), [`389df6d`](https://github.com/DangDuyarch/ktpmud-project/commit/389df6d4aefa55e5ce639263c73be09523cade8b), [`39c37c3`](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492) |
| TV3 | Giao diện Frontend (`src/public/`), dữ liệu mẫu, bộ 35 test API (`src/test/api.test.js`), Báo cáo kiểm thử và Video demo (gộp vào nhánh nộp) | [`src/public`](https://github.com/DangDuyarch/ktpmud-project/tree/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/public), [`api.test.js`](https://github.com/DangDuyarch/ktpmud-project/blob/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src/test/api.test.js), [`39c37c3`](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492), [`8cfc5b9`](https://github.com/DangDuyarch/ktpmud-project/commit/8cfc5b902187fa7d68bb6f8c5cd784c555f1d692) |

## Giải trình minh bạch về lịch sử Git

- Số dòng code trên nhánh nộp không phản ánh đầy đủ công sức thực tế: tài liệu phân tích (SRS/BDD/RTM), khảo sát 2 vòng trên Google Forms/Sheets, tài liệu Hướng dẫn sử dụng, Video demo và kiểm thử thủ công/UX không nằm hoàn toàn trong diff code.
- Trong quá trình làm việc, mã nguồn được phát triển trên repo [`nguyenhoangsonc2-afk/KTPMUD_hethongtraodoitailieusinhvienv3`](https://github.com/nguyenhoangsonc2-afk/KTPMUD_hethongtraodoitailieusinhvienv3/commits/main/), sau đó 173820_n26_tv1 tổng hợp cùng bộ tài liệu để nộp lên nhánh `submit/trao_doi_tai_lieu_hoc_tap-173820_n26` của repo [`DangDuyarch/ktpmud-project`](https://github.com/DangDuyarch/ktpmud-project/commits/submit/trao_doi_tai_lieu_hoc_tap-173820_n26/) qua các commit gộp (trong đó có [`39c37c3`](https://github.com/DangDuyarch/ktpmud-project/commit/39c37c34f2538e3d79b729699aa6bde3db278492)). Vì vậy trên nhánh nộp, tác giả push hiển thị tập trung ở tài khoản `DangDuyarch`.
- Phần nội dung, tài liệu hoặc mã nguồn có sử dụng công cụ AI hỗ trợ được khai báo rõ trong [`AI_USAGE.md`](AI_USAGE.md); thành viên phụ trách phần nào chịu trách nhiệm kiểm chứng và giải trình phần đó khi bảo vệ.
