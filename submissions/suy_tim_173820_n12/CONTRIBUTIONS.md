# Bảng phân công và đóng góp — nhóm N12

Repo công khai nên thành viên được ghi bằng mã thành viên (`TV1` = `173820_n12_tv1`, `TV2` = `173820_n12_tv2`, `TV3` = `173820_n12_tv3`, giống trường `members` trong `submission.json`) và tài khoản GitHub; bảng ánh xạ sang họ tên, MSSV chỉ nằm trong bài PDF nộp trên MS Teams.

| Mã | GitHub | Vai trò chính |
|---|---|---|
| TV1 (`173820_n12_tv1`) | [`ngnth26`](https://github.com/ngnth26) | Trưởng nhóm, BA, kiểm thử, báo cáo |
| TV2 (`173820_n12_tv2`) | [`truonghoanglong364`](https://github.com/truonghoanglong364) | Backend, thiết kế hệ thống, triển khai, tích hợp |
| TV3 (`173820_n12_tv3`) | [`nguyentungf`](https://github.com/nguyentungf) | Frontend, UI/UX, slide |

## Phân công theo giai đoạn

| Giai đoạn / sản phẩm | TV1 | TV2 | TV3 |
|---|---|---|---|
| Chọn đề tài, stakeholder, quy trình nghiệp vụ (báo cáo ch. 2) | **Chính** | Hỗ trợ | Hỗ trợ |
| Bảng hỏi khảo sát, tổng hợp khảo sát | **Chính** | | Hỗ trợ |
| SRS: FR/NFR, use case, RTM (ch. 3) | **Chính** | Hỗ trợ (đối chiếu mã) | |
| Kiến trúc C4, ADR, ERD, API (ch. 4) | Hỗ trợ | **Chính** | |
| Sơ đồ BPC, use case, DFD, activity | **Chính** | Hỗ trợ | Hỗ trợ |
| Bản demo đầu tiên (backend + frontend cơ bản) | **Chính** ([`cea862c`](https://github.com/truonghoanglong364/CRE-HINT/commit/cea862c)) | | |
| Backend: tiếp nhận, AI-CDSS duyệt từng khối, đơn thuốc, tuân thủ, sửa lỗi, test, CI | | **Chính** | |
| Frontend: thiết kế lại toàn bộ giao diện, hệ thống thiết kế, khả năng truy cập | | Hỗ trợ (ghép luồng) | **Chính** ([PR #1](https://github.com/truonghoanglong364/CRE-HINT/pull/1)) |
| Triển khai Render/Turso | | **Chính** | |
| Kiểm thử thủ công 7 ca, ảnh giao diện | **Chính** | Hỗ trợ | |
| Báo cáo cuối kỳ | **Chính** (biên tập) | Phần kỹ thuật ch. 4–6 | Phần giao diện ch. 5 |
| Slide bảo vệ | Hỗ trợ | Hỗ trợ | **Chính** |
| Video demo | Kịch bản 3 luồng demo | **Chính** (quay, dựng, tải lên) | Kiểm tra giao diện trước khi quay |
| Review chéo N27 theo phân công ([`ReviewCheo_N27.md`](report/ReviewCheo_N27.md)); bổ sung N07 ([`PEER_REVIEW_N07.md`](report/PEER_REVIEW_N07.md)) | Yêu cầu, tài liệu, tổng hợp | **Chính** (đọc PR, soạn bài review) | Giao diện, trải nghiệm người dùng |

## Tỷ lệ đóng góp (nhóm tự đánh giá, thống nhất)

| Mã | Tỷ lệ | Ghi chú |
|---|---|---|
| TV1 | 33% | Phân tích, tài liệu, kiểm thử chiếm khối lượng lớn nhưng ít thể hiện trên git |
| TV2 | 34% | Phần lớn commit mã nguồn sau Tuần 10 |
| TV3 | 33% | Một PR lớn về giao diện, slide |

## Bằng chứng trên git (repo CRE-HINT, nhánh `main` đến 19/12/2026)

| Mã | Commit / PR | Dòng thêm / xoá (trừ lockfile) | Liên kết |
|---|---|---|---|
| TV1 | 1 commit (bản demo đầu, 21/10) | +7.321 / −0 | [`cea862c`](https://github.com/truonghoanglong364/CRE-HINT/commit/cea862c) |
| TV2 | 8 commit + gộp PR #1 (25/11–02/12), PR #2 (19/12) | +2.956 / −779 (trước PR #2) | [commits](https://github.com/truonghoanglong364/CRE-HINT/commits/main?author=truonghoanglong364), [PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2) |
| TV3 | 1 PR, 1 commit (18/11) | +5.022 / −4.336 | [PR #1](https://github.com/truonghoanglong364/CRE-HINT/pull/1), [`d9c8404`](https://github.com/truonghoanglong364/CRE-HINT/commit/d9c8404) |

Số dòng không phản ánh công sức: bản demo đầu và PR giao diện gồm nhiều CSS; tài liệu, sơ đồ, khảo sát, kiểm thử thủ công không nằm trong git. Một phần mã của TV2 được viết với trợ giúp của AI (khai báo trong [AI_USAGE.md](AI_USAGE.md)); TV2 chịu trách nhiệm giải thích phần đó.

<a id="commit-khong-thuoc-thanh-vien"></a>
## Commit không thuộc thành viên nhóm

7 commit ngày 09/11/2026 ([`0c848fd`](https://github.com/truonghoanglong364/CRE-HINT/commit/0c848fd) đến [`f68aa05`](https://github.com/truonghoanglong364/CRE-HINT/commit/f68aa05)) mang tên tác giả `nguyentien111203`, không gắn tài khoản GitHub nào và **không phải thành viên nhóm N12** (nhóm chỉ có 3 người). Nội dung: chuyển CSDL sang libSQL/Turso, cấu hình Render, một số chức năng bác sĩ, favicon, lưu phiên đăng nhập (+1.046 / −745 dòng).

Người này không có liên hệ gì với nhóm và không tham gia project; không thành viên nào viết các commit này. Nhóm không xác định được vì sao chúng xuất hiện trong lịch sử repo.

Nhóm không tính các commit này vào tỷ lệ đóng góp của ai. Các quyết định kỹ thuật trong đó (ADR-002) đã được nhóm tiếp nhận, giải thích và kiểm thử lại.
