# Bảng phân công và đóng góp (nhóm 05, lớp 173820)

Repo công khai nên chỉ ghi mã thành viên. Bảng đối chiếu mã với họ tên, MSSV nằm trong bài làm PDF nộp trên Teams. Nhóm thống nhất mỗi thành viên đóng góp **33,3%**, mỗi người chịu trách nhiệm trọn vẹn một vai trò.

- Repo phát triển: https://github.com/Zeref52/diet-control-system-KTPMUD-173820 (gọi tắt là `repo`)
- Tài khoản GitHub: tv1 dùng `Zeref52`/`DDEAF52`, tv2 dùng `hoang ld`, tv3 dùng `namfa7071-hash`

## 1. Phân công theo vai trò

| Mã | Vai trò | Phụ trách chính | Minh chứng (commit, PR trong `repo`) |
|---|---|---|---|
| tv1 | BA / Tester, quản lý Pull Request | Khảo sát, SRS, RTM, User Stories, BDD; danh sách ca kiểm thử và kiểm thử hệ thống; bộ test tích hợp đầu tiên và CI; tích hợp, review và merge Pull Request; triển khai online; báo cáo, slide, bài nộp | [PR #10](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/pull/10) test tích hợp + CI; [PR #13](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/pull/13) hoàn thiện sản phẩm, deploy Vercel; [PR #17](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/pull/17) test, độ phủ 80%; [PR #20](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/pull/20) thiết lập kế hoạch 5 bước; [PR #21](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/pull/21) thành phần món, tự thêm món; [PR #22](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/pull/22) OpenAPI; PR #94 bài nộp |
| tv2 | Frontend | Web App React tiếng Việt (TailAdmin), các trang tổng quan, nhật ký, thực phẩm, báo cáo, cảnh báo; giao diện điện thoại; kiểm thử phần giao diện; video demo, ảnh chụp màn hình | Commit [313d23e](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/313d23e) đưa frontend lên repo; [d14b6c7](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/d14b6c7), [bdbee64](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/bdbee64) nối API hồ sơ; video demo và `report/screenshots/` |
| tv3 | Backend | Thiết kế CSDL và ERD, REST API Express, chuyển sang PostgreSQL, bảo mật (CORS, giới hạn đăng nhập, audit log), xuất PDF, bộ test backend, Test Report cuối, OpenAPI | [ccc0aaf](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/ccc0aaf) kết nối PostgreSQL; [1d04b20](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/1d04b20) chuyển API sang PostgreSQL; [c1ba1c2](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/c1ba1c2) rà soát bảo mật, hồ sơ sức khỏe; [2f9f356](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/2f9f356) giới hạn CORS, rate limit; [e51e5f3](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/e51e5f3) hoàn thiện API và test tích hợp; [0dfceae](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/0dfceae) Test Report; [d45e5de](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/commit/d45e5de) ERD |

## 2. Việc theo giai đoạn

| Giai đoạn | tv1 | tv2 | tv3 |
|---|---|---|---|
| Tuần 1 - 7: yêu cầu, thiết kế | Khảo sát Google Forms, SRS, RTM, BDD | Wireframe, luồng nhập liệu | Use Case Specs, ERD, schema, seed, OpenAPI ban đầu |
| Tuần 8 - 11: nền tảng | CI, 20 test tích hợp | Dựng giao diện React | Auth, kết nối PostgreSQL |
| Tuần 12 - 14: hoàn thiện, khóa code | Danh sách ca kiểm thử, Test Report v1 - v3, báo cáo bảo mật và AI | Ghép giao diện với API | Hoàn thiện 9 nhóm API, cảnh báo, PDF, bảo mật, 78 test |
| Tuần 15 - 16: theo góp ý, nộp bài | Deploy Vercel + Neon, kế hoạch theo BMI, thành phần món, tổng hợp báo cáo, slide, khảo sát, review chéo N06 | Kiểm thử giao diện trên điện thoại, ảnh chụp, video demo | Kiểm thử chéo phần backend, Test Report cuối, OpenAPI, tài khoản demo |

## 3. Xác nhận

Mỗi thành viên đã đọc bảng này và có thể giải thích phần việc của mình khi bảo vệ.
