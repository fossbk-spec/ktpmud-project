# HFCARE · CS-2 · Nhóm 173820_n27

## 1. Giới thiệu sản phẩm

HFCARE hỗ trợ nhân viên y tế tiếp nhận và bác sĩ xử lý lượt khám cho người cao tuổi mắc suy tim. Hệ thống lưu hồ sơ, sinh hiệu và dữ liệu khám theo từng lượt. Quản trị viên quản lý tài khoản, quyền, phiên bản biểu mẫu và nhật ký. [Báo cáo nhóm](<report/N27-27-Trần-Nguyễn-Hoàng-Hải-35-Phạm-Huy-Đức-38-Đào-Việt-Đức.docx>) · [Slide](<Slide/N27 - 27 Trần Nguyễn Hoàng Hải - 35 Phạm Huy Đức - 38 Đào Việt Đức (6).pptx>)

- [Demo chính](https://hfcare.up.railway.app/) chạy từ nhánh `demo/web`.
- [Demo đối chiếu](https://hfcarewf.up.railway.app/) là môi trường riêng của bản thử nghiệm luồng khám.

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

| Tuần | Trọng tâm | Kết quả bàn giao |
| --- | --- | --- |
| 11 | Chốt yêu cầu và kiến trúc | SRS, phạm vi MVP, C4 |
| 12 | Tích hợp tiếp nhận và khám | Luồng hồ sơ, lượt khám và hàng chờ |
| 13 | Tích hợp quyền và dữ liệu mô phỏng | Biểu mẫu, nhật ký, luồng hỗ trợ bác sĩ |
| 14 | Rà soát và chạy lại kịch bản | Hướng dẫn cài đặt và các ca kiểm thử của bản web |
| 15 | Chốt bài nộp | Bản cài mới, báo cáo và slide |

## 6. Nhóm & tuân thủ

- Lớp 173820, nhóm N27. MSSV 202414049 phụ trách Product Owner và phân tích yêu cầu, 202414097 phụ trách Scrum Master và backend, 202414050 phụ trách frontend và QA.
- Tệp khởi tạo chỉ có cấu hình biểu mẫu, phân quyền và tài khoản mẫu. Hồ sơ dùng khi chạy demo phải là dữ liệu mô phỏng.
- Codex hỗ trợ đóng gói bài nộp, chuẩn bị hướng dẫn chạy và kiểm thử bản đóng gói.
