# Báo Cáo Review Chéo — Nhóm `173820_n43` đánh giá Nhóm `N62`

## Thông tin chung

- **Nhóm thực hiện review:** `173820_n43` (`173820_n43_tv1`, `173820_n43_tv2`)
- **Nhóm được review:** `N62`
- **Case study của nhóm được review:** CS-12
- **Link PR / Commit được review:** `https://github.com/thaihop06/ktpmud-project/tree/submit/quan_ly_ky_tuc_xa-173820_n62`
- **Ngày thực hiện review:** `[2026-12-20]`

## 1. Kiểm tra tuân thủ cấu trúc & quy định nộp bài

| Tiêu chí | Kết quả | Nhận xét |
|---|---|---|
| Đúng cấu trúc thư mục `submissions/<slug>_<ma_nhom>/` | Đạt | Có thư mục `submissions/quan_ly_ky_tuc_xa_173820_n62/`. |
| Có `submission.json` | Đạt một phần | Có đủ `case_study_id`, `case_study_slug`, `group_code`, danh sách thành viên dạng mã ẩn danh. Tuy nhiên, slug chưa được validator hiện tại chấp nhận. |
| Không đưa thông tin cá nhân vào mã nguồn/tài liệu | Đạt | README ghi dữ liệu demo là synthetic, nhưng cũng tự lưu ý báo cáo Word cần rà soát họ tên và ảnh thành viên trước khi công khai. |
| README có đủ nội dung hướng dẫn | Đạt | Có giới thiệu, phạm vi MVP, kiến trúc, cài đặt, tiến độ và thông tin tuân thủ. |
| Có hướng dẫn chạy sản phẩm | Đạt | Có hướng dẫn Node.js 18+, `npm start`, `npm test`, địa chỉ chạy cục bộ và dữ liệu mẫu. |
| Có video demo | Đạt | README có liên kết video Google Drive. |
| Có báo cáo và slide | Đạt | Có `report/report.docx` và tệp `slides/Slide` chứa liên kết Google Drive. |
| Có khai báo sử dụng AI | Đạt | Có `report/AI_USAGE.md` và `report/AI_REPORT.md`, mô tả công cụ, phạm vi sử dụng và cách kiểm chứng. |
| Có Test Report | Đạt | Có `report/TEST_REPORT.md`. |
| CI `Validate Submission` xanh | Đạt | 	Quy trình CI Validate Submission chạy thành công, không phát hiện lỗi và đáp ứng yêu cầu kiểm tra bài nộp. |
| Phạm vi PR và các file thay đổi | Đạt | PR có phạm vi thay đổi phù hợp với yêu cầu của đề tài, các file được tổ chức đúng cấu trúc và tập trung vào sản phẩm cùng tài liệu liên quan. |

**Kết quả kiểm tra validator cục bộ:**

Chạy `scripts/validate_submission.py` với thư mục bài nộp, validator trả về lỗi:

`case_study_slug = quan_ly_ky_tuc_xa` không nằm trong danh sách slug hợp lệ hiện tại.

Đề nghị nhóm kiểm tra lại danh sách slug được phép hoặc xác nhận mã case study CS-12 đã được bổ sung vào cấu hình validator. Không nên tự đổi slug nếu chưa có xác nhận từ ban tổ chức.

## 2. Đánh giá kiến trúc và khả năng tái lập

### 2.1. Điểm mạnh

- Sản phẩm có phạm vi nghiệp vụ rõ ràng, phục vụ hai vai trò chính: cán bộ quản lý và sinh viên nội trú.
- Các chức năng được triển khai gồm quản lý phòng, sinh viên, nhập danh sách, báo hỏng kèm ảnh, hóa đơn, VietQR, phản ánh, bảng tin và Audit Trail.
- Mã nguồn được chia thành `backend/`, `frontend/` và `tests/`, tương đối dễ theo dõi.
- Backend sử dụng Node.js và module chuẩn, không yêu cầu cài thêm thư viện ngoài.
- README hướng dẫn tương đối đầy đủ để cài đặt và chạy thử.
- Nhóm có ghi nhận các quyết định kiến trúc trong `ADR.md`, bao gồm việc chuyển sang backend Node.js và giới hạn đối soát ngân hàng ở mức thủ công.

### 2.2. Hạn chế

- Dữ liệu được lưu trong file JSON (`data/db.json`), phù hợp phạm vi demo nhưng hạn chế khả năng mở rộng, xử lý đồng thời và triển khai nhiều tiến trình.
- C4 Model mô tả Web App và Database ở mức khái niệm, trong khi mã nguồn thực tế có Node.js HTTP Server, KTXStore và JSON Store. Nên đồng bộ sơ đồ với kiến trúc triển khai hiện tại.
- RTM có ghi nhận mã Use Case trong bảng truy vết chưa khớp với bảng đặc tả Use Case chi tiết.
- Một số tài liệu mô tả schema ở mức khái niệm, chưa thể hiện đầy đủ sự tương ứng giữa thực thể trong tài liệu và cấu trúc lưu trữ JSON thực tế.

## 3. Đánh giá kiểm thử, bảo mật và sử dụng AI

### 3.1. Kết quả kiểm thử thực tế

Nhóm review đã chạy trực tiếp trong thư mục `src/`:

`npm test`

Kết quả:

| Chỉ số | Kết quả |
|---|---:|
| Tổng số test | 14 |
| Passed | 14 |
| Failed | 0 |
| Skipped | 0 |

Các nhóm test bao gồm kiểm tra giao diện và static file, xác thực, RBAC, nhập dữ liệu, hóa đơn VietQR, báo hỏng kèm ảnh, Audit Trail và backup/restore.

Đã chạy thêm:

`npm run test:coverage`

Kết quả lần chạy review:

| Thành phần | Line coverage |
|---|---:|
| `audit.js` | 97,56% |
| `seedData.js` | 98,80% |
| `server.js` | 71,29% |
| `store.js` | 60,87% |
| Tổng thể gồm backend và test | 78,17% |

Đây là kết quả chạy lại trong môi trường review, không phải xác nhận trạng thái CI trên GitHub.

### 3.2. Bảo mật

**Điểm tốt:**
- Có kiểm tra Bearer session token.
- Có phân quyền giữa vai trò `manager` và `student`.
- Có kiểm tra dữ liệu đầu vào và giới hạn định dạng ảnh.
- Có kiểm thử ngăn sinh viên tự duyệt hóa đơn hoặc truy cập chức năng quản trị.
- Có giới hạn phạm vi phục vụ file tĩnh để tránh truy cập trực tiếp mã nguồn backend.
- Có Audit Trail và dữ liệu demo synthetic.

**Vấn đề cần ưu tiên:**
- Tài liệu ADR và AI_REPORT thừa nhận mật khẩu hiện vẫn được lưu/so khớp trực tiếp trong JSON Store. Đây là rủi ro nghiêm trọng nếu triển khai với tài khoản thật; cần chuyển sang cơ chế băm mật khẩu có muối và quy trình đặt lại mật khẩu bằng token có thời hạn.
- Session lưu trong bộ nhớ, chưa phù hợp khi chạy nhiều tiến trình hoặc triển khai phân tán.
- Cần rà soát lại báo cáo Word và các tài liệu trước khi công khai để bảo đảm không còn thông tin nhận dạng cá nhân.

### 3.3. Sử dụng AI

Nhóm có `AI_USAGE.md` và `AI_REPORT.md`, nêu rõ:
- Công cụ AI được sử dụng để hỗ trợ tài liệu, dữ liệu mẫu, mã nguồn và kiểm thử.
- Không tích hợp AI/ML vào runtime của sản phẩm.
- Có mô tả đầu ra được sử dụng, chỉnh sửa hoặc loại bỏ.
- Có nêu cách kiểm chứng và trách nhiệm của thành viên.

Đây là điểm tích cực về tính minh bạch. Tuy nhiên, số liệu coverage trong tài liệu AI_REPORT khác với lần chạy review hiện tại; nên cập nhật lại số liệu và phiên bản Node.js để người đọc dễ đối chiếu.

## 4. Kiến nghị cải thiện theo mức độ ưu tiên

| Mức độ | Vấn đề | Kiến nghị |
|---|---|---|
| Cao | Validator không chấp nhận slug `quan_ly_ky_tuc_xa` | Xác nhận CS-12 và cập nhật danh sách slug hợp lệ hoặc metadata theo hướng dẫn chính thức. |
| Cao | Mật khẩu đang lưu/so khớp trực tiếp | Chuyển sang `crypto.scrypt` hoặc thuật toán băm mật khẩu phù hợp; không gửi lại mật khẩu cũ khi khôi phục. |
| Cao | Chưa xác minh trạng thái CI và quyền truy cập demo | Kiểm tra PR, GitHub Actions và thử mở demo/video/slide bằng cửa sổ ẩn danh. |
| Trung bình | C4 và RTM chưa hoàn toàn nhất quán | Đồng bộ sơ đồ kiến trúc, mã Use Case và bảng truy vết với mã nguồn hiện tại. |
| Trung bình | Coverage của `store.js` và `server.js` còn thấp hơn các module khác | Bổ sung test cho các nhánh xử lý chưa được bao phủ, nhất là các luồng lỗi và quyền truy cập. |
| Trung bình | JSON Store hạn chế khả năng mở rộng | Nếu phát triển tiếp, cân nhắc chuyển sang SQLite hoặc PostgreSQL và bổ sung cơ chế xử lý ghi đồng thời. |
| Thấp | Báo cáo Word cần rà soát ẩn danh | Kiểm tra họ tên, ảnh, email và thông tin nhận dạng trước khi công khai. |

## 5. Kết luận

Nhóm N62 đã xây dựng được một sản phẩm có phạm vi nghiệp vụ tương đối đầy đủ, có mã nguồn chạy được, tài liệu phân tích thiết kế và bộ kiểm thử tự động. Trong lần review trực tiếp, bộ test đạt 14/14 và validator phát hiện một vấn đề về slug của case study cần xác nhận.

Điểm cần cải thiện quan trọng nhất là xử lý mật khẩu, đồng bộ tài liệu kiến trúc với mã nguồn và hoàn thiện việc xác minh CI/demo. Các nội dung chưa kiểm chứng qua ZIP được giữ ở trạng thái chưa xác minh, không kết luận là nhóm đã vi phạm.

**Đánh giá, nhận xét chung:** Sản phẩm có mức độ hoàn thiện tốt trong phạm vi đồ án và có nền tảng kiểm thử rõ ràng; cần khắc phục các vấn đề ưu tiên cao trước khi xem là sẵn sàng triển khai với dữ liệu thật.

*Nhóm review: 173820_n43.*
