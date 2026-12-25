# PinkBook Manager – Nhóm 33

**Đề tài:** Xây dựng hệ thống quản lý cửa hàng bán sách  
**Mã lớp:** 173820 · **Nhóm:** 33 · **Case study:** CS-11 – `quan_ly_cua_hang_sach`

PinkBook Manager là ứng dụng web hỗ trợ chủ cửa hàng và nhân viên quản lý sách, thể loại, nhà cung cấp, nhập hàng, tồn kho, bán hàng, hóa đơn, khách hàng/thành viên, nhân viên, ca làm, chấm công và thống kê.

## 1. Giới thiệu sản phẩm

| Nội dung | Liên kết |
|---|---|
| Demo trực tuyến | https://pinkbook-manager-y6s4.onrender.com/ |
| Video demo | https://drive.google.com/file/d/1UVahj_k3X556_hbujgJtjcTJxQke5k4p/view?usp=sharing |
| Hướng dẫn sử dụng | https://docs.google.com/document/d/1VR33jNvNNc6B-4dYQPXoVerrHPAuqvfX/edit?usp=sharing |
| Biểu mẫu khảo sát | https://forms.gle/KiB4yzAJjXHqcG2j8 |
| Repository và hồ sơ nộp | https://github.com/daohailinh10-code/ktpmud-project/tree/submit/quan_ly_cua_hang_sach_173820_n33/submissions/quan_ly_cua_hang_sach_173820_n33 |
|Slide| https://docs.google.com/presentation/d/1e8jKBWSMOQAuiH0rUObF-8_vhUqyN8vj/edit?usp=drive_web&ouid=115887530517145317194&rtpof=true
|Báo cáo| https://docs.google.com/document/d/1cyVJWawqcmF5AEP5C6MT3q66LKtQ7kS6/edit?usp=drive_link&ouid=115887530517145317194&rtpof=true&sd=true
**Thông tin đăng nhập demo:** được cung cấp riêng cho giảng viên/nhóm qua kênh nộp bài; không công khai số điện thoại hoặc mật khẩu trên repository.


## 2. Phạm vi chức năng

1. Quản lý sách, thể loại, giá và vị trí lưu trữ.
2. Quản lý nhà cung cấp, nhập hàng, phiếu nhập và tồn kho.
3. Bán hàng tại quầy, hóa đơn và cập nhật tồn kho.
4. Quản lý hồ sơ khách hàng, thành viên và điểm tích lũy.
5. Quản lý tài khoản nhân viên, phân quyền, ca làm và chấm công.
6. Thống kê hoạt động bán hàng, kho, khách hàng và nhân viên.

**Ngoài phạm vi MVP/chưa nghiệm thu:** đồng bộ nhiều chi nhánh theo thời gian thực, tích hợp máy quét mã vạch chuyên dụng, máy in hóa đơn và cổng thanh toán trực tuyến.

## 3. Công nghệ

- JavaScript ES Modules.
- Node.js `>=22.12.0`.
- React `19.3.1`, Vite `8.3.5`.
- Express `5.3.0`.
- PGlite `0.5.12` mặc định; hỗ trợ PostgreSQL qua `DATABASE_URL`.
- Node.js Test Runner cho kiểm thử runtime.

## 4. Cài đặt và chạy local

Yêu cầu: Node.js 22.12.0 trở lên, npm và Git.

Từ thư mục gốc repository:

~~~bash
cd submissions/quan_ly_cua_hang_sach_173820_n33/src
npm ci
npm run dev
~~~

Frontend Vite mặc định: http://127.0.0.1:5173  
Backend API mặc định: http://127.0.0.1:3001

Build và chạy production local:

~~~bash
npm run build
npm start
~~~

Chạy kiểm thử:

~~~bash
npm test
~~~

Lệnh `npm test` chạy runtime test và build frontend. Cấu hình PostgreSQL (nếu sử dụng) cần được cung cấp qua biến môi trường; không commit file `.env`, token, mật khẩu riêng hoặc dữ liệu khách hàng thật lên Git.

### Tài khoản local

Cơ sở dữ liệu local mới có thể khởi tạo tài khoản chủ cửa hàng theo thông tin trong README của mã nguồn ứng dụng. Mật khẩu local mặc định không phải tài khoản demo trực tuyến; cần đổi mật khẩu sau khi đăng nhập và chỉ dùng dữ liệu tổng hợp để kiểm thử.

## 5. Phân công thành viên

| Thành viên | Vai trò chính | Nhiệm vụ |
|---|---|---|
| Thành viên 1 | Thiết kế sản phẩm, BA, Frontend | Phân tích yêu cầu, thiết kế sản phẩm/giao diện, phát triển frontend; phối hợp làm slide và báo cáo. |
| Thành viên 2 | Kiểm thử sản phẩm, Backend | Phát triển backend/API, kiểm thử các luồng nghiệp vụ; phối hợp làm slide và báo cáo. |

Hai thành viên cùng tham gia thống nhất yêu cầu, tích hợp, rà soát sản phẩm và hoàn thiện hồ sơ. Chi tiết tại [PHAN_CONG.md](PHAN_CONG.md).

## 6. Kết quả khảo sát người dùng

Khảo sát có **13 phản hồi**, các biểu đồ dùng thang điểm **1–5**.

| Tiêu chí | Số phản hồi theo mức 1→5 | Trung bình |
|---|---|---:|
| Dễ sử dụng và thao tác chức năng | 0, 0, 1, 8, 4 | 4,23/5 |
| Tốc độ tải trang và xử lý thao tác | 1, 1, 3, 5, 3 | 3,62/5 |
| Đánh giá tổng quát sản phẩm | 0, 1, 0, 6, 6 | 4,31/5 |
| Giao diện dễ nhìn, bố cục hợp lý | 0, 0, 0, 9, 4 | 4,31/5 |

Tốc độ là tiêu chí có điểm trung bình thấp nhất. Do mẫu khảo sát chỉ có 13 phản hồi, kết quả mang tính tham khảo, không đại diện cho toàn bộ người dùng mục tiêu. Bảng phân bố chi tiết và phản hồi trải nghiệm trực tiếp tại [report/KET_QUA_KHAO_SAT.md](report/KET_QUA_KHAO_SAT.md).

**Lưu ý hiệu chỉnh:** Biểu đồ đánh giá tổng quát trong báo cáo thể hiện thang 1–5 (1 phản hồi mức 2, 6 phản hồi mức 4, 6 phản hồi mức 5). Không dùng đoạn mô tả cũ ghi 6, 7, 8 điểm vì không khớp biểu đồ.

## 7. Kiểm thử và giới hạn xác nhận

Dự án có kiểm thử runtime bằng Node.js Test Runner và build frontend. Tài liệu kiểm thử ghi nhận một lần CI lịch sử thành công trên commit cũ; kết quả đó không thay thế việc chạy lại trên commit bàn giao hiện tại.

Báo cáo hiện chưa xác nhận có log `npm test` gắn với commit cuối của nhánh nộp. Lần kiểm thử gần nhất được mô tả trong báo cáo DOCX còn lỗi đối chiếu điểm tích lũy. Vì vậy, không tuyên bố toàn bộ kiểm thử đã PASS cho đến khi chạy lại và lưu log.

Xem [report/TEST_RESULTS.md](report/TEST_RESULTS.md) và [report/TEST_CASES.md](report/TEST_CASES.md).

## 8. Chỉ mục minh chứng và tài liệu dự án

- [Chỉ mục minh chứng 10 nội dung đánh giá](EVIDENCE_INDEX.md)



- [Báo cáo nội dung Markdown](report/BAO_CAO_NOI_DUNG.md)
- [SRS – Đặc tả yêu cầu](report/SRS.md)
- [RTM – Ma trận truy vết yêu cầu](report/RTM.md)
- [ADR – Quyết định kiến trúc](report/ADR.md)
- [C4 – Kiến trúc hệ thống](report/C4.md)
- [ERD – Mô hình dữ liệu](report/ERD.md) · [Data Dictionary](report/DATA_DICTIONARY.md)
- [C4 – Kiến trúc hệ thống](report/C4.md) · [UML Use Case/Activity/Sequence](report/UML_DIAGRAMS.md)
- [API Diagram](report/API_DIAGRAM.md) · [OpenAPI](report/OPENAPI.yaml) · [API request/response và mã lỗi](report/API_EXAMPLES.md)
- [Database schema, migration và bảo vệ PII/PHI](report/DATABASE_MIGRATIONS_AND_PRIVACY.md)
- [Test cases](report/TEST_CASES.md) · [Test results](report/TEST_RESULTS.md) · [Coverage và kế hoạch cải tiến](report/TEST_COVERAGE_AND_IMPROVEMENTS.md)
- [Kết quả khảo sát](report/KET_QUA_KHAO_SAT.md)
- [Phân công thành viên](PHAN_CONG.md)
- [Đánh giá chéo Nhóm 56 của Nhóm 33](report/ReviewCheo_N56.md)
- [Dàn ý slide](slides/OUTLINE.md)
- [Nội dung thuyết trình](slides/NOI_DUNG_THUYET_TRINH.md)
- [AI Usage](AI_USAGE.md)
- [Báo cáo đánh giá bảo mật và rủi ro](SECURITY_REPORT.md)
- [Đánh giá chéo](CROSS_REVIEW.md)

## 9. Hướng phát triển Tuần 11–15

Trong giai đoạn tiếp theo, nhóm ưu tiên hoàn thiện các nghiệp vụ còn thiếu minh chứng, bổ sung kiểm thử phân quyền và toàn vẹn dữ liệu, kiểm tra backup/restore, cải thiện tốc độ và hoàn thiện trải nghiệm tra cứu vị trí sách. Các nội dung chưa triển khai như đồng bộ nhiều chi nhánh, máy quét mã vạch chuyên dụng và thanh toán trực tuyến tiếp tục nằm trong backlog.

Kế hoạch tổng thể được triển khai qua các giai đoạn khảo sát, phân tích – thiết kế, phát triển, kiểm thử, hoàn thiện tài liệu và bàn giao. Trong giai đoạn tuần 11–15, nhóm tập trung hoàn thiện các nghiệp vụ quản lý cốt lõi, nhập hàng/bán hàng/kho, xác thực và kiểm thử, giao diện/tài liệu, sau đó tổng hợp sản phẩm và hồ sơ bàn giao.

Trạng thái kiểm thử và triển khai phải được cập nhật theo bằng chứng thực tế của commit cuối, không suy ra chỉ từ kế hoạch.

## 10. Tuân thủ và dữ liệu

- Dữ liệu mẫu trong môi trường demo là dữ liệu tổng hợp.
- Không đưa mật khẩu cá nhân, token, API key hoặc dữ liệu khách hàng thật vào repository.
- Nội dung AI hỗ trợ phải được thành viên kiểm tra và chịu trách nhiệm; xem [AI_USAGE.md](AI_USAGE.md).
- Phản hồi người dùng được ẩn danh; không công khai số điện thoại hoặc địa chỉ cá nhân.
