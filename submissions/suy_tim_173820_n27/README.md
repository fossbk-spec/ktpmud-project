# HFCARE · CS-2 · Nhóm 173820_n27

## 1. Giới thiệu sản phẩm

HFCARE hỗ trợ nhân viên y tế và bác sĩ quản lý hồ sơ, tiếp nhận dữ liệu và xử lý lượt khám cho người cao tuổi mắc suy tim. Web có hồ sơ và dấu hiệu sinh tồn, hàng chờ chuyển cho bác sĩ, biểu mẫu khám, màn hình xem lại và xác nhận, cùng phần quản trị tài khoản và nhật ký thao tác. [Báo cáo nhóm](report/BaoCao_N27.docx).

- [Demo chính](https://hfcare.up.railway.app/) chạy từ nhánh `demo/web`.
- [Demo đối chiếu](https://hfcarewf.up.railway.app/) là môi trường riêng của bản `test-workflow`.

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
| --- | --- |
| Đã triển khai trong bản web | Đăng nhập theo vai trò, quản lý hồ sơ và lượt khám, hàng chờ, biểu mẫu v2, nhập dữ liệu mẫu, xem lại và xác nhận lượt, tra cứu nhật ký. |
| Đang kiểm thử | Luồng giữa nhân viên y tế và bác sĩ, quyền theo vai trò, kiểm tra dữ liệu thiếu và các trường hợp cập nhật đồng thời. |
| Ngoài phạm vi bài nộp | Kết nối trực tiếp HIS/LIS/PACS, dùng dữ liệu bệnh án thật và đánh giá lâm sàng các module hỗ trợ. |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
    U["Nhân viên y tế / Bác sĩ / Quản trị"] --> W["HFCARE Web"]
    W -->|"HTTP / JSON"| A["FastAPI"]
    A --> P[("PostgreSQL")]
```

Web dùng HTML, CSS và JavaScript. Backend dùng Python 3.13, FastAPI và PostgreSQL 16 trở lên. Node.js 22 dùng để kiểm tra JavaScript. [SRS, C4, UML và thiết kế MVP](report/thiet-ke-mvp/docs/SRS-v1.0.md) lấy từ `8c0b232` của nhánh `submit/suy_tim-nhom27`.

Bản web lấy từ commit `225637a` của nhánh `test-workflow`. Trong thư mục `src/`, frontend ở `web/`, backend ở `src/mvp/`, OpenAPI ở `api/`, schema và migration ở `database/`. `mvp-stub/` lưu khung API chạy trong RAM của nhánh submit để đối chiếu với thiết kế.

## 4. Cài đặt & cách sử dụng

Cần Python 3.13, PostgreSQL 16 trở lên đang chạy cục bộ, cùng `psql` và `createdb` trong PATH. Chạy các lệnh sau bằng PowerShell 7 từ thư mục `submissions/suy_tim_173820_n27/src`. Dùng một database mẫu mới. Sửa tài khoản và cổng trong kết nối cho khớp máy đang dùng. Nếu PostgreSQL yêu cầu mật khẩu, cấu hình xác thực cục bộ trước khi chạy.

```powershell
$venv = Join-Path $env:TEMP 'n27-submit-venv'
py -3.13 -m venv $venv
$python = Join-Path $venv 'Scripts/python.exe'
& $python -m pip install -r requirements-dev.txt

createdb -h 127.0.0.1 -p 5432 -U postgres n27_submit_demo
if ($LASTEXITCODE -ne 0) { throw 'Cần tạo thành công một cơ sở dữ liệu mẫu mới.' }
$env:MVP_DATABASE_URL = 'postgresql://postgres@127.0.0.1:5432/n27_submit_demo'
$files = @('database/schema.sql', 'database/seed.sql')
$files += Get-ChildItem 'database/migrations' -Filter '*.sql' |
    Where-Object Name -Match '^(00[5-9]|01[0-3])_' |
    Sort-Object Name | ForEach-Object FullName
foreach ($file in $files) {
    psql -X -v ON_ERROR_STOP=1 $env:MVP_DATABASE_URL -f $file
    if ($LASTEXITCODE -ne 0) { throw "Không nạp được $file" }
}

$env:MVP_DATA_DIR = Join-Path $env:TEMP 'n27-submit-app-data'
$env:MVP_SEED_DOCTOR_PASSWORD = Read-Host 'Mật khẩu mẫu cho doctor_demo' -MaskInput
$env:MVP_SEED_ADMIN_PASSWORD = Read-Host 'Mật khẩu mẫu cho admin_demo' -MaskInput
& $python scripts/run_mvp.py
```

Mở `http://127.0.0.1:8000`. Tài khoản mẫu `doctor_demo` và `admin_demo` được gán mật khẩu ở lần khởi động đầu tiên. Quản trị viên có thể tạo tài khoản nhân viên y tế trong giao diện.

1. Nhân viên y tế tạo hồ sơ mẫu, nhập thông tin lượt khám và chuyển lượt vào hàng chờ.
2. Bác sĩ nhận lượt từ hàng chờ, rà dữ liệu và xác nhận khi đủ thông tin.
3. Quản trị viên tra cứu nhật ký và đối chiếu thao tác với tài khoản thực hiện.

Nếu dùng Docker Compose, đặt `N27_DB_PASSWORD` bằng chuỗi hex, đặt `N27_AUTH_SECRET` và `N27_CREDENTIAL_KEY` tối thiểu 32 ký tự, rồi chọn mật khẩu cho `N27_DOCTOR_PASSWORD` và `N27_ADMIN_PASSWORD` trong môi trường của terminal. Chạy `docker compose up --build` từ thư mục ứng dụng. PostgreSQL nạp dữ liệu mô phỏng khi tạo volume lần đầu.

Chạy nhóm kiểm thử nhanh của bản web từ thư mục `src/` của bài nộp:

```powershell
& $python -m pytest -q tests/test_auth.py tests/test_rules.py
node --check web/app.js
node --check web/api-client.js
```

## 5. Hướng phát triển Tuần 11–15

| Tuần theo trang nộp bài | Đầu việc | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
| --- | --- | --- | --- | --- |
| 11 | Chốt phạm vi và README | 202414049, 202414097, 202414050 | README đủ sáu mục, xác định commit nguồn | Có bản rà soát |
| 12 | Kiểm thử và tích hợp | 202414049, 202414097, 202414050 | Chạy lại luồng chính trên bản đóng gói | Đang kiểm tra |
| 13 | Rà bảo mật, hiệu năng và AI | Nhóm 173820_n27 | Có báo cáo, giới hạn và căn cứ kiểm tra | Theo kế hoạch |
| 14 | Review chéo và video | Nhóm 173820_n27 | Có phản hồi review, chốt mã và video demo | Theo kế hoạch |
| 15 | Nghiệm thu | Nhóm 173820_n27 | PR cuối, slide và tag v1.0 | Theo kế hoạch |

## 6. Nhóm & tuân thủ

- Lớp 173820, nhóm N27. MSSV 202414049 phụ trách Product Owner và phân tích yêu cầu, 202414097 phụ trách Scrum Master và backend, 202414050 phụ trách frontend và QA.
- Bản chạy lại sử dụng dữ liệu synthetic từ seed và dữ liệu mẫu tạo trong quá trình kiểm thử. Mật khẩu local nhập khi chạy.
- Codex hỗ trợ đóng gói bài nộp, chuẩn bị hướng dẫn chạy và thực hiện kiểm thử trên bản đóng gói.
