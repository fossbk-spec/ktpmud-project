# HFCARE · CS-2 · Nhóm 173820_n27

## 1. Giới thiệu sản phẩm

HFCARE hỗ trợ nhân viên y tế tiếp nhận và bác sĩ xử lý lượt khám cho người cao tuổi mắc suy tim. Hệ thống lưu hồ sơ, sinh hiệu và dữ liệu khám theo từng lượt. Quản trị viên quản lý tài khoản, quyền, phiên bản biểu mẫu và nhật ký. [Báo cáo nhóm](<report/N27-27-Trần-Nguyễn-Hoàng-Hải-35-Phạm-Huy-Đức-38-Đào-Việt-Đức.docx>) · [Slide](<Slide/N27 - 27 Trần Nguyễn Hoàng Hải - 35 Phạm Huy Đức - 38 Đào Việt Đức (6).pptx>)

- [Demo chính](https://hfcare.up.railway.app/) chạy từ nhánh `demo/web`.
- [Demo đối chiếu](https://hfcarewf.up.railway.app/) là môi trường riêng của bản thử nghiệm luồng khám.

- [Xem backlog: việc còn mở](#backlog-vi%E1%BB%87c-c%C3%B2n-m%E1%BB%9F)

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
| --- | --- |
| Đã làm | Nhân viên y tế tạo hồ sơ, mở lượt khám, nhập sinh hiệu và gửi lượt vào hàng chờ. |
| Đã làm | Bác sĩ nhận lượt, ghi nhận dữ liệu, xem lại và xác nhận. Bốn module hỗ trợ dùng quy tắc mô phỏng; bác sĩ xem xét kết quả. |
| Đã làm | Quản trị viên sao chép biểu mẫu, chọn số phiên bản và phát hành. Lượt khám đã tạo giữ nguyên phiên bản lúc tiếp nhận. |
| Chưa làm đầy đủ | Y lệnh cận lâm sàng độc lập ([FR06](docs/RTM.md#fr06)) và quy trình ký, quản lý phiên bản kế hoạch điều trị đầy đủ ([FR29](docs/RTM.md#fr29)). |
| Ngoài phạm vi | Kết nối trực tiếp HIS/LIS/PACS, ứng dụng bệnh nhân và thẩm định lâm sàng. |

Bản nộp chỉ dùng dữ liệu mô phỏng.

## 3. Kiến trúc & công nghệ

Frontend dùng HTML, CSS và JavaScript. Backend dùng Python 3.13, FastAPI và PostgreSQL 16 trở lên. Bản nộp đồng bộ mã web với `demo/web` tại commit `78fab9f` và khởi tạo biểu mẫu `v2.1` khi cài mới. [SRS](docs/SRS.md) · [C4, ERD và luồng xử lý](docs/architecture/architecture.md) · [OpenAPI](src/api/openapi.yaml)

## 4. Cài đặt & cách sử dụng

Chạy trong PowerShell 7 từ thư mục `submissions/suy_tim_173820_n27/src`. Cần Python 3.13, PostgreSQL đang chạy, cùng `psql` và `createdb` trong PATH. Đổi tài khoản hoặc cổng nếu môi trường PostgreSQL cục bộ dùng cấu hình khác. Tệp `database/init.sql` dành cho CSDL mới và nạp sẵn biểu mẫu `v2.1`.

```powershell
$venv = Join-Path $env:TEMP 'n27-submit-venv'
py -3.13 -m venv $venv
$python = Join-Path $venv 'Scripts/python.exe'
& $python -m pip install -r requirements-dev.txt

createdb -h 127.0.0.1 -p 5432 -U postgres n27_submit_demo
if ($LASTEXITCODE -ne 0) { throw 'Cần tạo thành công cơ sở dữ liệu mới.' }
$env:MVP_DATABASE_URL = 'postgresql://postgres@127.0.0.1:5432/n27_submit_demo'
psql -X -v ON_ERROR_STOP=1 $env:MVP_DATABASE_URL -f database/init.sql
if ($LASTEXITCODE -ne 0) { throw 'Không nạp được database/init.sql.' }

$env:MVP_SEED_DOCTOR_PASSWORD = Read-Host 'Mật khẩu mẫu cho doctor_demo' -MaskInput
$env:MVP_SEED_ADMIN_PASSWORD = Read-Host 'Mật khẩu mẫu cho admin_demo' -MaskInput
$env:MVP_CREDENTIAL_KEY = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
& $python scripts/run_mvp.py
```

Mở `http://127.0.0.1:8000`. Hai tài khoản mẫu nhận mật khẩu ở lần khởi động đầu tiên. Dùng tài khoản quản trị để cấp tài khoản nhân viên y tế.

1. Nhân viên y tế tạo hồ sơ mô phỏng, mở lượt dùng `v2.1`, nhập sinh hiệu và gửi lượt vào hàng chờ.
2. Bác sĩ nhận lượt, xem lại dữ liệu, bổ sung trường còn thiếu và xác nhận.
3. Quản trị viên mở **Biểu mẫu & Phiên bản**, tạo bản nháp từ `v2.1` và thử sửa hai số phiên bản. Bản nháp giữ cấu trúc dữ liệu của bản gốc.

Với Docker Compose, đặt `N27_DB_PASSWORD` bằng chuỗi hex. Đặt `N27_AUTH_SECRET` và `N27_CREDENTIAL_KEY` tối thiểu 32 ký tự, cùng mật khẩu cho `N27_DOCTOR_PASSWORD` và `N27_ADMIN_PASSWORD`. Chạy `docker compose up --build` từ thư mục ứng dụng. PostgreSQL nạp `init.sql` khi khởi tạo volume lần đầu.

Chạy kiểm thử nhanh từ thư mục ứng dụng.

```powershell
& $python -m pytest -q tests/test_gateway.py tests/test_forms_login_pages.py
node --check web/app.js
node --check web/static-runtime.js
```

Để chạy E2E, tạo một CSDL mẫu riêng và nạp cùng `database/init.sql`. Trong terminal mới, đặt `MVP_TEST_PG_HOST`, `MVP_TEST_PG_PORT`, `MVP_TEST_PG_USER` và `MVP_TEST_PG_TEMPLATE` theo CSDL đó, rồi chạy `python -m pytest -q tests/test_mvp_e2e.py` bằng Python của môi trường ảo. Mỗi ca tạo và dọn một bản sao CSDL kiểm thử riêng.

## 5. Hướng phát triển Tuần 11–15

Nhóm tổng hợp tiến độ đến **15/12/2026** từ [User Story và tiêu chí nghiệm thu](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#user-stories), [RTM](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#rtm-fr), lịch sử commit, PR và báo cáo kiểm thử. Tuần trong bảng là mốc kế hoạch. Cột trạng thái ghi kết quả có minh chứng tại thời điểm rà soát. Mục 6 ghi vai trò chung. Phân công chưa có bằng chứng được ghi **Cần xác nhận**.

| Tuần | Mục tiêu | Đầu việc | Người phụ trách | Tiêu chí hoàn thành | Trạng thái | Link minh chứng |
| --- | --- | --- | --- | --- | --- | --- |
| 11 | Chốt phạm vi và kiến trúc | Đối chiếu [SRS](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/SRS.md), C4 và RTM. Tách chức năng chạy được, mô phỏng và mở rộng. | Cần xác nhận | Truy được yêu cầu chính tới thiết kế. Có phân công cho tuần 12–15. | Có thiết kế và RTM. Phân công từng tuần còn thiếu căn cứ. | [PR thiết kế #1](https://github.com/tnhh175/ktpmud-project/pull/1) · [C4](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/architecture/architecture.md) · [Cập nhật 01/12](https://github.com/tnhh175/ktpmud-project/commit/f2bae1f30c801b7f045f1e1c1f242bac38a77bb4) |
| 12 | Nối tiếp nhận với khám | Nhân viên y tế gửi lượt vào hàng chờ. Bác sĩ nhận lượt, nhập và xác nhận dữ liệu. | Cần xác nhận | Lượt gắn đúng hồ sơ. Hai bác sĩ nhận cùng lúc thì chỉ một người thành công. | PY13 và PY16 đạt trên `7581fef`. Chưa thử nhận đồng thời. | [FR47](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr47) · [FR49](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr49) · [Test Report](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#3-kết-quả-thực-thi) |
| 13 | Kiểm tra quyền, biểu mẫu và mô phỏng | Rà nhật ký, phát hành mẫu và chạy bốn mô-đun M1–M4. | Cần xác nhận | Đúng quyền, lượt cũ giữ mẫu cũ. Có kết quả và giới hạn từng mô-đun. | Trên `7581fef`, PY17, PY18 và 34/34 ca mô phỏng đã chọn đạt. SEC-01 còn mở. | [Sửa sao chép mẫu](https://github.com/tnhh175/ktpmud-project/commit/6027340eeff21f3780d247204004bf04bc188738) · [Bảo mật](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md#5-phát-hiện-và-rủi-ro) · [Đánh giá AI](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Danh-gia-AI.md#3-kết-quả-theo-module) |
| 14 | Rà soát và chuẩn bị demo | Cài mới, chạy lại kiểm thử, review chéo, chốt mã và quay demo. | Cần xác nhận | Cài theo README. Có kết quả thử, liên kết nhận xét chéo, mốc chốt mã và video 3–5 phút. | Báo cáo 08/12: 66/67 tại mã nguồn 7581fef; chưa chạy lại trên commit chấm. **INT01 chưa đạt** (CORS). | [Mã 7581fef](https://github.com/tnhh175/ktpmud-project/commit/7581fef7bcf12ac61a3b373d87554657558a15fa) · [Kết quả gốc](https://github.com/tnhh175/ktpmud-project/commit/395da457b9dd649295f46c82a7f6778621cb6062) |
| 15 | Chốt bản nộp | Rà phạm vi, khảo sát, đóng góp, nhật ký dùng AI, báo cáo, slide và demo. | Cần xác nhận | Có ba kịch bản tái hiện được và ít nhất ba cải tiến có căn cứ. Phiếu Teams và PR cùng commit, CI đạt. | CI của PR #90 chỉ xác nhận cấu trúc bài nộp. **Cần xác nhận** phản hồi và commit chấm. | [Phạm vi 15/12](https://github.com/tnhh175/ktpmud-project/commit/e5317721d05ea4218af24b551974e8434bafdc06) · [PR nộp #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) |

Nhóm đưa [ba báo cáo lên nhánh nộp ngày 08/12](https://github.com/tnhh175/ktpmud-project/commit/7263ab67590c6640dea3448a0c1a42139a66af6a), sau các mốc 30/11 và 07/12 trong [lộ trình môn học](https://fossbk-spec.github.io/ktpmud-book/nop_bai). **Cần xác nhận** lý do chênh lệch. Kết quả trên `7581fef` đã gồm các ca mô phỏng. Nhóm chưa đánh giá độ chính xác lâm sàng.

Xem [sửa lượt đã xác nhận · FR50](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr50) → [TC04](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#tc04) và [phát hành mẫu · FR43](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr43) → [TC06](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#tc06) trong RTM ngày 01/12 (khi đó chưa chạy). [Báo cáo 08/12](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#3-kết-quả-thực-thi) ghi nhận PY16 và PY18 tương ứng đã đạt trên `7581fef`.

### Backlog: việc còn mở

#### Việc bắt buộc trước hạn nộp 20/12/2026

| Việc | Ưu tiên | Người phụ trách | Bằng chứng/tiêu chí xong |
| --- | --- | --- | --- |
| Video demo | Bắt buộc | Cần xác nhận | Link mở được. Video 3–5 phút ghi mốc cho ba luồng đề xuất gồm tiếp nhận → nhận khám, sửa lượt đã xác nhận và phát hành mẫu. |
| Báo cáo phản hồi người dùng (Câu 6) | Bắt buộc | Cần xác nhận | Chờ thầy xác nhận hình thức minh chứng từ phản hồi sau demo; hồ sơ ẩn danh và có ít nhất ba cải tiến theo ưu tiên khi đủ căn cứ. |
| Khai báo sử dụng AI | Bắt buộc | Cần xác nhận | `report/AI_USAGE.md` có phần của từng thành viên, nêu công cụ, việc đã làm, đầu ra sử dụng, cách kiểm chứng và người chịu trách nhiệm. |
| Hồ sơ công khai | Bắt buộc | Cần xác nhận | Kiểm tra quyền mở tài liệu, ẩn danh khảo sát, rà [SEC-01](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Bao-cao-bao-mat.md#5-phát-hiện-và-rủi-ro). Hồ sơ không còn dữ liệu cá nhân hay thông tin đăng nhập. |
| Đối chiếu PDF và commit chấm | Bắt buộc | Cần xác nhận | Đầu phiếu PDF trên Teams có link [PR #90](https://github.com/fossbk-spec/ktpmud-project/pull/90) và đúng mã commit dùng để chấm. Nội dung khớp bản đó, CI kiểm tra cấu trúc đạt. |

#### Việc kỹ thuật còn mở

| Việc | Ưu tiên | Người phụ trách | Bằng chứng/tiêu chí xong |
| --- | --- | --- | --- |
| [INT01 · CORS](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#5-lỗi-và-giới-hạn) | Cần xác nhận | Cần xác nhận | Chạy lại trên commit chấm khi web và API khác cổng. Chỉ đóng khi yêu cầu `OPTIONS` hợp lệ trả HTTP 200 thay vì 400. Nếu còn lỗi, ghi môi trường và kết quả. |
| [DOC-01 · Cấu hình xuất dữ liệu](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#5-lỗi-và-giới-hạn) | Cần xác nhận | Cần xác nhận | Bổ sung hướng dẫn cấu hình an toàn, cài mới theo README và lưu kết quả xuất thành công với dữ liệu mô phỏng hợp lệ. |

#### Cải tiến từ phản hồi người dùng

CT-01 đến CT-03 là ba dòng chờ xác nhận, chưa tính là cải tiến có minh chứng. Mã CT chỉ dùng để truy vết.

| Mã | Phản hồi ẩn danh và minh chứng | Cải tiến và yêu cầu liên quan | Ưu tiên và lý do | Người phụ trách | Tiêu chí nghiệm thu | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| CT-01 | Chờ ghi nhận | Cần xác nhận | Cần xác nhận | Cần xác nhận | Cần xác nhận | Chờ thầy xác nhận |
| CT-02 | Chờ ghi nhận | Cần xác nhận | Cần xác nhận | Cần xác nhận | Cần xác nhận | Chờ thầy xác nhận |
| CT-03 | Chờ ghi nhận | Cần xác nhận | Cần xác nhận | Cần xác nhận | Cần xác nhận | Chờ thầy xác nhận |

Với mỗi góp ý, ghi vai trò người góp ý, vướng mắc và mã minh chứng ẩn danh. Mô tả bối cảnh theo mẫu “phần đã xem khi demo; thao tác trực tiếp nếu có”. Tách góp ý khỏi giải pháp của nhóm. Khi xếp ưu tiên, cân nhắc nguy cơ sai dữ liệu, sai quyền, mức cản trở công việc và tần suất có bằng chứng.

#### Lộ trình kỹ thuật sau tuần 15

[P1 và P2](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#quy-uoc) là ưu tiên nghiệp vụ của User Story. **Cần xác nhận** thứ tự trong từng mức, người thực hiện và thời điểm triển khai. Các ca kỹ thuật này có căn cứ từ [phạm vi chưa kiểm thử](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/report/Test-Report-v1.md#5-lỗi-và-giới-hạn).

| Mức nghiệp vụ | Việc còn mở và căn cứ | Điều kiện để đóng việc |
| --- | --- | --- |
| P1 | Kiểm tra hai bác sĩ cùng nhận một lượt. [US-039](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-039) · [BDD55](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd55) | Hai yêu cầu đồng thời chỉ tạo một phân công. Yêu cầu còn lại nhận thông báo xung đột. |
| P1 | Thử khôi phục trên CSDL riêng. [US-035](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-035) · [NFR09](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#nfr09) | Đối chiếu được dữ liệu, phiên bản mẫu, quyền và các tệp cần thiết sau khôi phục. |
| P1 | Thử toàn luồng M1–M4 qua API. [US-043](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-043) · [BDD60](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd60) · [BDD61](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd61) | Chỉ ghi hoàn tất khi đủ điều kiện. Xác nhận lượt riêng không tự chuyển cả bốn mô-đun sang hoàn tất. |
| P2 | Kiểm tra đánh giá lại sau khi sửa dữ liệu. [US-016](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#us-016) · [BDD24](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/user-stories.md#bdd24) | Tạo lần chạy mới, giữ kết quả cũ và đánh dấu lần cần xem lại. |

Hai chức năng [y lệnh cận lâm sàng độc lập](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr06) và [ký, quản lý phiên bản kế hoạch điều trị](https://github.com/tnhh175/ktpmud-project/blob/e5317721d05ea4218af24b551974e8434bafdc06/submissions/suy_tim_173820_n27/docs/RTM.md#fr29) hiện mới có một phần. **Cần xác nhận** phạm vi, tiêu chí và lịch triển khai tiếp theo.

## 6. Nhóm & tuân thủ

- Lớp 173820, nhóm N27. MSSV 202414049 phụ trách Product Owner và phân tích yêu cầu, 202414097 phụ trách Scrum Master và backend, 202414050 phụ trách frontend và QA.
- Tệp khởi tạo chỉ có cấu hình biểu mẫu, phân quyền và tài khoản mẫu. Hồ sơ dùng khi chạy demo phải là dữ liệu mô phỏng.
- Codex hỗ trợ đóng gói bài nộp, chuẩn bị hướng dẫn chạy và kiểm thử bản đóng gói.
