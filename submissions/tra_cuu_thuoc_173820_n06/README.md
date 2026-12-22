# ThamThuoc v1.1 — Hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc

> **CS-10 · Nhóm N06 · Lớp 173820 · Cập nhật 22/12/2026.** ThamThuoc là ứng dụng web hỗ trợ tra cứu thuốc, đọc đơn thuốc và rà soát tương tác dựa trên cơ sở dữ liệu tham chiếu. Sản phẩm phục vụ học tập và tham khảo, không thay thế tư vấn của bác sĩ hoặc dược sĩ.

## 1. Giới thiệu sản phẩm

**Bài toán / người dùng đích:** Người dùng phổ thông có thể gặp khó khăn khi đọc tên thuốc, hàm lượng và hướng dẫn trên đơn thuốc, tìm thông tin của sản phẩm hoặc đối chiếu nhiều loại thuốc. ThamThuoc hướng đến người dân, người bệnh, người chăm sóc, sinh viên và người có nhu cầu tham khảo dữ liệu thuốc.

**Tính năng chính của MVP:**

1. Tra cứu thuốc theo tên, gợi ý từ khóa, xem chi tiết và sản phẩm cùng hoạt chất.
2. Nhận diện thuốc từ ảnh bao bì, vỉ, chai hoặc nhãn thuốc và đối chiếu danh mục.
3. Đọc đơn thuốc từ ảnh, nhập thủ công, chỉnh sửa/xác nhận thông tin và phân tích lại.
4. Rà soát tương tác và trùng hoạt chất dựa trên dữ liệu tham chiếu; thông báo khi thiếu thông tin.
5. Quản lý hồ sơ, lịch sử tra cứu/đơn thuốc/bao bì theo phiên trình duyệt; rà soát tương tác liên đơn.

Phiên bản v1.1 cải tiến giao diện sáng/tối, bố cục hiển thị kết quả, thao tác chỉnh sửa và chọn sản phẩm, phân loại lịch sử, trình bày cảnh báo và bổ sung gợi ý nhóm chỉ định thuốc bằng AI (không chẩn đoán bệnh).

### Sản phẩm và tài liệu trình diễn

| Nội dung | Liên kết |
|---|---|
| Website demo | [ThamThuoc](https://thamthuoc.vercel.app/) |
| Backend API | [Render](https://thamthuoc-deploy.onrender.com/) |
| Swagger UI | [API Docs](https://thamthuoc-deploy.onrender.com/docs) |
| OpenAPI JSON trực tuyến | [openapi.json](https://thamthuoc-deploy.onrender.com/openapi.json) |
| Health check | [GET /health](https://thamthuoc-deploy.onrender.com/health) |
| Video demo | [Desktop](https://drive.google.com/file/d/1d3SoJ5G4BDEb3Iatj8pakIBBVAFskzay/view?usp=sharing) · [Mobile](https://drive.google.com/file/d/1rBR1glyW_p8lCGiQtu-D66c3U5J4shd9/view?usp=sharing) |
| Hướng dẫn sử dụng | [HDSD](https://www.canva.com/design/DAHdKpqm4bY/AXYogWp8ATDlWhix_N_VyA/edit) |
| Khảo sát người dùng | [Google Forms](https://forms.gle/hTaw1T8yVAW5DXkh7) · [Báo cáo](report/Survey_Report.md) |
| Pull Request bài nộp | [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60) |
| Phản biện cuối kỳ | [PHAN_BIEN.md](PHAN_BIEN.md) · [Review chéo N28](report/ReviewCheo_N28.md) |
| Mã nguồn triển khai riêng | [thamthuoc-deploy](https://github.com/kanzz236/thamthuoc-deploy) (có thể cần quyền truy cập) |

**Tài khoản demo:** Không yêu cầu đăng nhập. Truy cập trực tiếp website. Hồ sơ trong ứng dụng dùng để tổ chức các đơn thuốc mẫu, không phải tài khoản xác thực.

## 2. Phạm vi MVP

**Bảng Đã làm / Chưa làm:**

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Tra cứu thuốc; gợi ý; chi tiết và cùng hoạt chất; nhận diện ảnh bao bì/đơn thuốc; nhập đơn thủ công; chọn sản phẩm; chỉnh sửa và phân tích lại; rà soát tương tác/trùng hoạt chất; quản lý hồ sơ, lịch sử và liên đơn. |
| ✅ Đã làm | Tích hợp React–FastAPI–SQLite, dịch vụ OCR Groq Vision, giao diện sáng/tối, thông báo tiến trình và lỗi; triển khai web trên Vercel và Render. |
| ✅ Đã làm | Bộ kiểm thử backend, đánh giá OCR bước đầu, kiểm thử frontend thủ công, khảo sát 24 phản hồi, báo cáo cuối kỳ, SRS/RTM, OpenAPI, khai báo AI và bảng phân công. Đã hoàn thành review chéo N28 (xem demo và đọc mã nguồn) và bổ sung phản biện cuối kỳ ngày 22/12. |
| 🚧 Đang hoàn thiện | Khắc phục lỗi FE12 (kết quả kiểm tra nhanh cũ khi xóa thuốc), cải thiện OCR/tốc độ và khả năng đọc chế độ tối; rà slide/video và đối chiếu phiên bản chấm. |
| ⬜ Chưa làm | Đăng nhập tài khoản và phân quyền hoàn chỉnh; lưu trữ bền vững trên cloud; kiểm thử tải, kiểm thử responsive đầy đủ, đánh giá bảo mật chuyên sâu và đánh giá lâm sàng. |
| 🚫 Ngoài phạm vi | Tra cứu thuốc theo triệu chứng, chẩn đoán bệnh, kê đơn tự động, lựa chọn phác đồ điều trị, tự động thay thế thuốc hoặc thay thế tư vấn của bác sĩ/dược sĩ. |

### 2.1. Kết quả kiểm thử ngày 16/12/2026

| Hạng mục | Kết quả | Minh chứng |
|---|---|---|
| Backend — pytest (lần chạy nền) | **99/99 lượt đạt** sau sửa lỗi parser ngày kê (trước sửa 97/99). | [Log sau sửa](report/evidence/backend/pytest_after.txt) · [JUnit XML](report/evidence/backend/junit_after.xml) |
| Line coverage backend | **60,8%** (3067/5044 câu lệnh); API 87,4%, services 55,5%. | [Coverage XML](report/evidence/backend/coverage_after.xml) |
| Backend — kiểm thử bảo mật bổ sung | **103/103 lượt đạt trên bản sao đã vá** (99 cũ + 4 mới); chờ tích hợp, chưa đo lại coverage. | [Security & AI Evaluation](report/Security_AI_Evaluation.md) · [Log](report/evidence/security/security_after_pytest.txt) |
| Frontend — thủ công | **14/15 ca đạt (93,3%)**; FE12 chưa đạt. | [Báo cáo frontend](report/evidence/frontend/TEST_REPORT_FRONTEND.md) · [Ảnh lỗi](report/evidence/frontend/screenshots/ThamThuoc_FE_stale_result.jpg) |
| OCR — 4 ảnh khác nhau | Đúng 9/13 tên thuốc: Recall **69,2%**, Precision **81,8%**, F1 **75,0%**. | [Đánh giá OCR](report/evidence/ocr/OCR_Evaluation.md) · [CSV](report/evidence/ocr/ocr_cases.csv) |
| Truy vết yêu cầu | 35 yêu cầu chức năng, 26 phi chức năng, 8 nghiệp vụ và 13 người dùng được lập ma trận. | [RTM](report/RTM.md) |

Kết quả backend dùng SQLite giả lập và mô phỏng HTTP của dịch vụ AI; frontend được kiểm tra trực tiếp trên Chrome desktop; OCR là đối chiếu đầu ra với nội dung ảnh mẫu. Coverage không phải độ chính xác OCR, tỷ lệ test đạt không chứng minh dữ liệu y khoa chính xác. Kết quả chỉ áp dụng cho phiên bản và phạm vi đã kiểm thử; chưa xác minh SHA bản triển khai trùng commit nộp cuối.

Xem [Test Report Final](report/Test_Report_Final.md) và [minh chứng kiểm thử](report/evidence/).

### 2.2. Khảo sát người dùng

24 phản hồi đánh giá 8 tiêu chí theo thang 1–5; có 6 góp ý tự do.

| Tiêu chí | Điểm trung bình / 5 |
|---|---:|
| Giao diện | 4,33 |
| Tra cứu thuốc | 4,29 |
| OCR | 4,04 |
| Đối chiếu thuốc | 4,17 |
| Kiểm tra tương tác | 4,17 |
| Tốc độ | 3,75 |
| Độ tin cậy cảm nhận | 4,17 |
| Hài lòng tổng thể | **4,17** |

22/24 người (91,7%) chọn hài lòng hoặc rất hài lòng về trải nghiệm tổng thể. Người dùng đánh giá tốt giao diện và nhận diện bao bì; góp ý chính là tốc độ phân tích đơn, khả năng đọc chữ trong dark mode và nguồn xác thực thông tin. Thống kê phản ánh cảm nhận người dùng, không phải độ chính xác lâm sàng.

- [Báo cáo khảo sát](report/Survey_Report.md)
- [Biểu đồ gốc](report/evidence/survey/survey_chart.webp)
- [Dữ liệu tổng hợp CSV](report/evidence/survey/survey_summary.csv) · [Góp ý ẩn danh](report/evidence/survey/survey_feedback.csv)

## 3. Kiến trúc & công nghệ

```mermaid
flowchart TD
    U[Người dùng] --> FE["React / TypeScript · Vercel"]
    FE <-->|HTTPS REST JSON| BE["FastAPI · Render"]
    BE <-->|Ảnh đơn / bao bì| OCR["Groq Vision API"]
    OCR --> P["Parser và chuẩn hóa"]
    BE --> P
    P --> M["Đối chiếu sản phẩm / hoạt chất"]
    DB[("SQLite · danh mục, tương tác, lịch sử, hồ sơ")] <--> M
    M --> I["Rà soát tương tác theo luật và CSDL"]
    DB <--> I
    M --> H["Gợi ý nhóm chỉ định (tùy chọn)"]
    H <-->|Dữ liệu chỉ định đã đối chiếu| OCR
    I --> BE
    H --> BE
    BE <--> DB
```

Backend điều phối OCR, parser, đối chiếu danh mục, xác minh hoạt chất, phân tích tương tác và lưu lịch sử. Các chức năng tra cứu và rà soát tương tác dùng cơ sở dữ liệu/quy tắc; AI không tự xác minh hoạt chất hoặc tạo bản ghi tương tác. Giao diện hiển thị kết quả, mức độ đầy đủ và cảnh báo; người dùng kiểm tra thông tin OCR trước khi sử dụng.

| Thành phần | Công nghệ |
|---|---|
| Frontend | React 18, TypeScript 5.6, Vite 6, Tailwind CSS 3.4, Axios, Lucide React |
| Backend | Python 3.12, FastAPI (API version 2.1.0), Uvicorn, Pydantic |
| Database | SQLite, SQLAlchemy 2.x |
| OCR trực tuyến | Groq Vision API; model mặc định mã nguồn `qwen/qwen3.8-27b` (phụ thuộc cấu hình tài khoản) |
| OCR/AI local (tùy chọn) | PaddleOCR, Ollama, Qwen2.5:3b |
| Xử lý | RapidFuzz, Pillow, Requests, quy tắc/parser |
| Kiểm thử | pytest, pytest-cov, HTTPX/FastAPI TestClient; kiểm tra build TypeScript/Vite; test UI thủ công |
| Triển khai và quản lý phiên bản | Vercel, Render, Git, GitHub |

### 3.1. Cấu trúc mã nguồn

```text
src/
├── backend/
│   ├── api/                         # REST API
│   ├── database/                    # SQLAlchemy, models, migration
│   ├── schemas/                     # schema dữ liệu
│   ├── services/                    # OCR, parser, matching, tương tác, profile
│   ├── utils/
│   ├── tests/                       # bộ test backend
│   ├── main.py
│   ├── prepare_database.py
│   ├── requirements-deploy.txt
│   ├── requirements-test.txt
│   └── .coveragerc
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── data/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── index.css
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   └── vercel.json
├── .gitignore
└── render.yaml
```

### 3.2. Dữ liệu tham chiếu

Thống kê danh mục đã ghi nhận trong báo cáo và health check giai đoạn triển khai (có thể thay đổi theo bản CSDL):

| Nội dung | Số bản ghi |
|---|---:|
| Thuốc | 19.890 |
| Hoạt chất | 1.265 |
| Thuốc có liên kết hoạt chất | 14.704 |
| Liên kết thuốc – hoạt chất | 28.628 |
| Liên kết đã xác minh trong CSDL | 27.295 |
| Liên kết chờ xác minh | 1.333 |
| Tương tác thuốc | 532 |
| Ghi chú tương tác hoạt chất | 710 |

Nguồn dữ liệu và tham khảo:

- Bộ Y tế (2021), [Quyết định 5948/QĐ-BYT ngày 30/12/2021](https://storage-vnportal.vnpt.vn/bte-khdn/4336/vanban/quyet-dinh-5948-qd-byt.pdf) về Danh mục tương tác thuốc chống chỉ định trong thực hành lâm sàng.
- [Hội Dược sĩ Bệnh viện Việt Nam](https://www.duocsivietnamvahp.com/) — tham khảo tra cứu tương tác thuốc.
- [Nhà thuốc FPT Long Châu](https://nhathuoclongchau.com.vn/) và [Thuốc Biệt Dược](https://thuocbietduoc.com.vn/) — tham khảo thông tin thuốc/sản phẩm.

Các nguồn và dữ liệu được trình bày chi tiết hơn trong báo cáo Word, [database.md](report/architecture/database.md) và [AI_USAGE.md](AI_USAGE.md). Trạng thái đã xác minh trong CSDL là trạng thái liên kết dữ liệu, không đồng nghĩa với đánh giá lâm sàng độc lập.

### 3.3. Bảo mật và phạm vi AI

- Không cần đăng nhập. Frontend tạo token phiên trình duyệt; API nhận `X-Client-Token`, backend dùng SHA-256 làm `owner_id` để phân tách lịch sử/hồ sơ theo phiên.
- Backend có thể ghi nhận địa chỉ IP nhưng IP không phải cơ chế xác thực/chủ sở hữu. Cơ chế phiên không thay thế xác thực tài khoản/phân quyền đầy đủ.
- Khóa Groq chỉ nằm trong biến môi trường backend, không công khai trên frontend. CORS giới hạn origin được cấu hình.
- Groq Vision xử lý ảnh gốc; không tải ảnh chứa thông tin bệnh nhân. Mặc định nội dung OCR thô được hạn chế trả về (`OCR_INCLUDE_RAW_TEXT=0`); đây không phải phương pháp ẩn danh ảnh trước khi gửi.
- Gợi ý nhóm chỉ định sử dụng dữ liệu chỉ định của thuốc đã đối chiếu, không chẩn đoán bệnh. [Khai báo AI](AI_USAGE.md) nêu phạm vi sử dụng AI trong sản phẩm và quá trình phát triển.
- Chưa thực hiện audit bảo mật đầy đủ, quét toàn bộ lịch sử Git hay kiểm thử đồng thời quy mô lớn. Không sử dụng sản phẩm để lưu hồ sơ sức khỏe thật.

## 4. Cài đặt & cách sử dụng

### 4.1. Môi trường

- Python 3.12 (nhóm phát triển trên Windows 10/11), pip, Git.
- Node.js 22 (khuyến nghị), npm.
- File danh mục thuốc `catalog.db.gz` hoặc `sql_app.db`.
- Internet và khóa Groq hợp lệ nếu sử dụng chức năng nhận diện hình ảnh/gợi ý AI. Tra cứu, nhập tay và rà soát theo luật không cần gọi AI trong cấu hình mặc định.
- Hướng dẫn sử dụng chế độ Groq, không bắt buộc cài PaddleOCR/Ollama.

### 4.2. Lấy mã nguồn

Mở PowerShell tại thư mục muốn tải mã nguồn:

```powershell
git clone -b submit/tra_cuu_thuoc-173820_n06 --single-branch https://github.com/kanzz236/ktpmud-project.git
cd ktpmud-project/submissions/tra_cuu_thuoc_173820_n06
```

Nếu đang chấm một commit cụ thể, checkout đúng commit trong bài PDF Teams. Nếu đã clone repo, chỉ mở terminal tại thư mục nhóm.

### 4.3. Cài đặt backend

```powershell
cd src/backend
python -m venv .venv
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-deploy.txt
```

### 4.4. Cấu hình backend

Tạo file `.env` trong `src/backend/` (chỉ sử dụng tại máy local, không commit):

```dotenv
CLOUD_DEPLOY=1
LLM_MODE=groq
LLM_EXPLAIN=0
GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_VISION_MODEL=qwen/qwen3.8-27b
GROQ_TIMEOUT=90
GROQ_MAX_COMPLETION_TOKENS=4096
REQUIRE_EXISTING_DB=1
OCR_INCLUDE_RAW_TEXT=0
CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173
```

Thay giá trị tượng trưng bằng khóa của bạn tại [Groq Console](https://console.groq.com/keys); nếu chưa có khóa, để trống và chỉ thử các chức năng không cần AI. Model cần khả dụng trên tài khoản Groq. Chế độ `CLOUD_DEPLOY=1` chọn Groq và tắt diễn giải bằng Ollama, phù hợp gói dependency deploy.

### 4.5. Chuẩn bị cơ sở dữ liệu

`catalog.db.gz` có dung lượng khoảng 25,4 MiB, vượt giới hạn 10 MB của repo môn học nên không commit vào bài nộp.

- **Tải danh mục thuốc:** [catalog.db.gz — Google Drive](https://drive.google.com/file/d/1gCsG5EnoVkzjZTN2uChXIFo03jwb037i/view?usp=sharing) (liên kết do nhóm cung cấp).
- Nguồn dự phòng: kho triển khai [thamthuoc-deploy](https://github.com/kanzz236/thamthuoc-deploy), file `backend/catalog.db.gz`.

Tải file từ Google Drive, giữ tên `catalog.db.gz`, chép vào `src/backend/`; chỉ sử dụng bản danh mục đã được rà soát và không chứa hồ sơ/lịch sử cá nhân.

Nếu tải Drive không thành công và có quyền truy cập repo triển khai, có thể lấy bản danh mục dự phòng bằng PowerShell từ thư mục `src/backend/`:

```powershell
$catalogRepo = Join-Path $env:TEMP ("thamthuoc-catalog-" + [Guid]::NewGuid().ToString("N"))
git clone --depth 1 --branch main https://github.com/kanzz236/thamthuoc-deploy.git $catalogRepo
if ($LASTEXITCODE -ne 0) { throw "Không tải được repo dữ liệu; cần xin quyền truy cập hoặc file danh mục từ nhóm." }
Copy-Item (Join-Path $catalogRepo "backend\catalog.db.gz") .\catalog.db.gz
```

Chỉ dùng bản danh mục đã rà soát, không có lịch sử/hồ sơ thật. Trường hợp không có quyền hoặc file đã được chuyển vị trí, yêu cầu nhóm cung cấp bản dữ liệu được phép chia sẻ. **Trước khi nộp, kiểm tra link Google Drive ở cửa sổ ẩn danh, bảo đảm giảng viên có quyền xem/tải.** Quyền tải chưa được kiểm tra độc lập. Không thay bằng CSDL trống nếu muốn kiểm tra chức năng tra cứu.

Khôi phục và kiểm tra file:

```powershell
python prepare_database.py
Test-Path .\sql_app.db
```

Script giữ nguyên `sql_app.db` đã tồn tại; không ghi đè dữ liệu. Nếu cần thay danh mục, sao lưu file cũ trước khi khôi phục.

### 4.6. Chạy backend

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Tại một terminal khác:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health | ConvertTo-Json -Depth 10
```

Kiểm tra `ready=true`, CSDL sẵn sàng và Groq đã được cấu hình nếu cần quét ảnh.

- API: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs
- OpenAPI JSON: http://127.0.0.1:8000/openapi.json

Lưu ý các API nghiệp vụ nhận header `X-Client-Token` gồm 64 ký tự hex chữ thường. Frontend tự tạo token; kiểm tra API thủ công bằng hướng dẫn tại [OpenAPI_Guide.md](report/architecture/OpenAPI_Guide.md). Thiếu token có thể trả 401 mặc dù website không yêu cầu người dùng đăng nhập.

### 4.7. Chạy frontend

Mở terminal PowerShell thứ hai tại thư mục nhóm:

```powershell
cd src/frontend
npm ci
```

Tạo `.env.local` trong `src/frontend/`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

```powershell
npm run dev
```

Mở http://localhost:5173 hoặc địa chỉ Vite hiển thị trong terminal. Giữ cả terminal backend và frontend đang chạy.

Kiểm tra build production:

```powershell
npm run build
```

### 4.8. Chạy kiểm thử backend và frontend

**Backend:** tại `src/backend/`, trong môi trường ảo đã kích hoạt, bảo đảm có `tests/`, `requirements-test.txt` và `.coveragerc`.

```powershell
python -m pip install -r requirements-deploy.txt -r requirements-test.txt
python -m pytest --collect-only -q
python -m pytest tests -v --tb=short --cov=. --cov-config=.coveragerc --cov-report=term-missing --cov-report=html --cov-report=xml --junitxml=pytest_junit.xml 2>&1 | Tee-Object -FilePath pytest_result.txt
```

Bộ pytest dùng database tạm, dữ liệu tổng hợp và mock phản hồi Groq; không cần khóa API thực hoặc CSDL danh mục production. Coverage dùng line coverage, loại mã test, thư viện ngoài và parser dự phòng theo `.coveragerc`. Mở `htmlcov/index.html` để xem chi tiết. Giữ log/XML kết quả làm minh chứng, không commit file cache/venv hoặc dữ liệu phát sinh.

**Frontend:** chạy `npm run build`, mở web, thực hiện 15 ca tại [TEST_REPORT_FRONTEND.md](report/evidence/frontend/TEST_REPORT_FRONTEND.md). Đây là smoke test thủ công, chưa có suite frontend tự động. Bản sửa FE12 đã chuẩn bị; xem [hướng dẫn retest](report/evidence/frontend/FE12_Retest.md). Chưa xác nhận build/kiểm thử trình duyệt sau vá; kiểm tra lại FE12 trước phát hành.

**OCR:** dùng ảnh tổng hợp/đã ẩn danh trước khi upload; so sánh tên thuốc, hàm lượng và số dòng với nội dung gốc. Xem [OCR_Evaluation.md](report/evidence/ocr/OCR_Evaluation.md).

### 4.9. Hướng dẫn sử dụng nhanh

1. **Tra cứu thuốc:** nhập tên → nhận kết quả ngay dưới ô tìm kiếm → mở chi tiết; có thể xem thuốc cùng hoạt chất. Không tự thay thế thuốc chỉ vì trùng hoạt chất.
2. **Nhận diện ảnh bao bì:** chọn hoặc chụp ảnh → nhận diện → đối chiếu danh mục → xác nhận nếu có ứng viên. Không tự suy đoán tên thuốc chưa đọc rõ.
3. **Phân tích đơn thuốc:** tải ảnh tổng hợp → chờ kết quả → xem kết quả rà soát và danh sách thuốc; kiểm tra hoạt chất, tên/hàm lượng/cách dùng, chọn sản phẩm hoặc sửa/xóa thuốc → lưu và phân tích lại.
4. **Nhập thủ công:** thêm các dòng thuốc, nhập tên và chọn sản phẩm → kiểm tra nhanh hoặc lưu đơn và phân tích; kiểm tra kết quả phù hợp danh sách hiện tại (FE12 đang cần khắc phục).
5. **Lịch sử:** xem riêng lịch sử tra cứu, đơn thuốc và ảnh bao bì; mở hoặc xóa bản ghi. Dữ liệu thuộc phiên trình duyệt đang sử dụng.
6. **Hồ sơ / liên đơn:** tạo hồ sơ giả lập, gán đơn đã lưu, chọn nhiều đơn để rà soát tương tác chéo. Không đưa hồ sơ sức khỏe thật lên hệ thống.
7. **Cài đặt giao diện:** đổi sáng/tối; có thể bấm logo để về giao diện chính.

**Dữ liệu mẫu:** dùng ảnh tổng hợp với thông tin thử nghiệm hoặc nhập tên sản phẩm mẫu cho thao tác UI. Bộ kiểm thử backend sử dụng fixture hư cấu trong `tests/conftest.py`; các bản ghi tương tác giả lập chỉ dùng test phần mềm.

### 4.10. Cấu hình triển khai

| Thành phần | Cấu hình |
|---|---|
| Frontend | Vercel, root `frontend` trong repo triển khai riêng, build `npm run build`, output `dist` |
| Backend | Render, root `backend`, Python 3.12 |
| Build backend | `pip install -r requirements-deploy.txt` |
| Start backend | `python prepare_database.py && uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Health check | `/health` |
| Frontend API URL | `VITE_API_BASE_URL=https://thamthuoc-deploy.onrender.com` |
| Môi trường backend | `CLOUD_DEPLOY=1`, `LLM_EXPLAIN=0`, `OCR_INCLUDE_RAW_TEXT=0`, Groq key riêng và `CORS_ORIGINS` phù hợp origin Vercel |

Nếu triển khai ngay từ repo môn học, điều chỉnh root directory tới đúng `submissions/tra_cuu_thuoc_173820_n06/src/backend` hoặc `src/frontend` trong thư mục nhóm và cung cấp CSDL. Render Free có thể cold start; SQLite trên filesystem tạm không bảo đảm lưu lại hồ sơ/lịch sử qua restart hoặc redeploy.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái tính đến 22/12 |
|---|---|---|---|---|---|
| 11 | Chốt MVP và CI | Xác định yêu cầu, cấu trúc bài nộp, README, submission.json | Cả nhóm | Phạm vi và tài liệu cơ sở rõ ràng | ✅ Đã thực hiện |
| 12 | Tích hợp và kiểm thử | Kết nối UI/API/CSDL/Groq, triển khai demo, kiểm tra nghiệp vụ | TV02 backend, TV01 frontend; cả nhóm | Các luồng chính hoạt động trên demo | ✅ Đã thực hiện |
| 13 | Bảo mật, hiệu năng và AI | Rà OCR, dữ liệu, cảnh báo, kiểm thử, xác định hạn chế | TV02 backend/dữ liệu; cả nhóm kiểm thử | Có đánh giá OCR, coverage và giới hạn | ✅ Đã có kết quả; còn hạn chế |
| 14 | Review chéo và code freeze | Cập nhật giao diện, báo cáo 08–09/12, xử lý lỗi, góp ý, review chéo | Cả nhóm | Có bản review và phiên bản ổn định | ✅ Review chéo N28 đã hoàn thành (22/12); FE12 chưa xác nhận retest |
| 15 | Nghiệm thu và bảo vệ | Chạy test 16/12, khảo sát, RTM, AI_USAGE, OpenAPI, báo cáo, slide, video | TV01 frontend/slide, TV02 backend/dữ liệu, cả nhóm test/báo cáo | Bản nộp cuối có minh chứng, SHA thống nhất | ✅ Đã có tài liệu và minh chứng; chờ bảo vệ, còn hạn chế đã công bố |

**Timeline nộp bài và phản biện:**

- 15/11: lần pytest đầu gặp lỗi thu thập, chưa đạt.
- 08–09/12: cập nhật báo cáo, slide, trang tổng hợp sản phẩm; tiếp nhận góp ý.
- 16/12: chạy lại backend 99/99 lượt đạt sau sửa, frontend 14/15 ca, đánh giá OCR và tổng hợp 24 phản hồi; bổ sung tài liệu.
- 17–20/12: dự kiến khắc phục/retest FE12, hoàn thành review chéo, rà ảnh/video/demo, đồng bộ PR/Drive/PDF chấm.
- **20/12/2026, 23:59:** hạn nộp bản cuối theo thông báo của giảng viên.
- **22/12/2026:** bổ sung [review chéo N28](report/ReviewCheo_N28.md), [nhật ký kiểm tra mã nguồn](report/evidence/review_n28/SOURCE_REVIEW.md) và [trả lời 3 câu phản biện](PHAN_BIEN.md) trên PR #60. Review dựa trên demo và kiểm tra tĩnh, chưa chạy độc lập phần mềm N28.
- **25/12/2026, 23:59:** hạn cập nhật phản biện vào cùng PR theo yêu cầu của giảng viên.

## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n06`, case study CS-10, slug `tra_cuu_thuoc`.
- **TV01:** phụ trách frontend, giao diện, slide; **TV02:** phụ trách backend, dữ liệu, OCR/phân tích và một phần frontend. Cả hai cùng kiểm thử, làm báo cáo và tích hợp. [Bảng đóng góp](CONTRIBUTIONS.md).
- **Zero PII/PHI:** chỉ công khai tài liệu, mã nguồn và minh chứng đã ẩn danh hoặc dữ liệu tổng hợp; không đưa MSSV, email cá nhân, ảnh đơn có dữ liệu người bệnh, API key, token, mật khẩu hoặc `.env` vào repo công khai. Mã TV01/TV02 tương ứng thứ tự thành viên trong báo cáo riêng nộp giảng viên.
- **AI:** ChatGPT hỗ trợ yêu cầu, thiết kế, lập trình, gỡ lỗi, kiểm thử và tài liệu; Gemini Vision được thử nghiệm; Groq Vision phục vụ nhận diện ảnh, PaddleOCR/Ollama/Qwen là phương án local. Thông tin chi tiết và giới hạn tại [AI_USAGE.md](AI_USAGE.md).
- **Dữ liệu lớn (>10 MB):** [catalog.db.gz trên Google Drive](https://drive.google.com/file/d/1gCsG5EnoVkzjZTN2uChXIFo03jwb037i/view?usp=sharing), khoảng 25,4 MiB, để ngoài bài nộp; hướng dẫn lấy và khôi phục tại mục 4.5. Nguồn dự phòng: [thamthuoc-deploy](https://github.com/kanzz236/thamthuoc-deploy). Cần bảo đảm quyền truy cập cho giảng viên.
- **Giới hạn:** kết quả chỉ tham khảo; không có bản ghi tương tác không đồng nghĩa an toàn. Người dùng cần kiểm tra OCR, đọc nguồn và hỏi người có chuyên môn; không tự dùng, ngừng hay thay thuốc.
- **Phiên bản chấm:** ghi link PR và SHA commit thực tế vào đầu bài kiểm tra 3; bảo đảm bản Teams, GitHub và Drive cùng phiên bản. Không đặt commit hash giả.

## Cấu trúc thư mục bài nộp

```text
submissions/tra_cuu_thuoc_173820_n06/
├── submission.json
├── README.md
├── AI_USAGE.md
├── CONTRIBUTIONS.md
├── PHAN_BIEN.md
├── report/
│   ├── ThamThuoc_Bao_cao_Final_GitHub.docx
│   ├── Test_Report_Final.md
│   ├── RTM.md
│   ├── Survey_Report.md
│   ├── Security_AI_Evaluation.md
│   ├── Project_Charter_Backlog.md
│   ├── ReviewCheo_N28.md
│   ├── architecture/
│   │   ├── images/
│   │   ├── SRS v1.0.md
│   │   ├── BDD_Scenarios.md
│   │   ├── user_stories.md
│   │   ├── usecase_specifications.md
│   │   ├── architecture.md
│   │   ├── database.md
│   │   ├── Database_v1_1.md
│   │   ├── ADR.md
│   │   ├── class_diagram.md
│   │   ├── sequence_diagrams.md
│   │   ├── api_documentation.md
│   │   ├── openapi.json
│   │   └── OpenAPI_Guide.md
│   └── evidence/
│       ├── backend/                # CSV, logs, JUnit, coverage, bản vá
│       ├── frontend/               # test report và screenshots
│       ├── security/               # kiểm thử bổ sung, trước/sau bản vá
│       ├── ocr/                    # ảnh đã cắt định danh, CSV, kết quả
│       ├── survey/                 # biểu đồ, số liệu, góp ý ẩn danh
│       ├── database/               # script và query plan
│       └── review_n28/             # ảnh demo và nhật ký đối chiếu mã nguồn
├── slides/
└── src/
    ├── backend/
    └── frontend/
```

Cấu trúc trên là cấu trúc bản nộp cuối sau khi chép đủ các gói tài liệu/minh chứng. Nếu tên file báo cáo hoặc vị trí tài liệu trên PR khác, cập nhật các đường dẫn tương đối tương ứng.

### Danh mục tài liệu và minh chứng

| Tài liệu | Vị trí |
|---|---|
| Báo cáo Word bản công khai | [report/ThamThuoc_Bao_cao_Final_GitHub.docx](report/ThamThuoc_Bao_cao_Final_GitHub.docx) |
| SRS và BDD | [SRS](report/architecture/SRS%20v1.0.md), [BDD](report/architecture/BDD_Scenarios.md) |
| Kiến trúc, Use Case, Class, ERD, Sequence | [Architecture](report/architecture/), [ERD v1.1](report/architecture/Database_v1_1.md), [ADR](report/architecture/ADR.md) |
| Charter, Backlog, truy vấn CSDL | [Charter & Backlog](report/Project_Charter_Backlog.md), [Query plan](report/evidence/database/query_plan.txt) |
| Review chéo N28 | [ReviewCheo_N28.md](report/ReviewCheo_N28.md) · [Minh chứng mã nguồn](report/evidence/review_n28/SOURCE_REVIEW.md) · [Ảnh demo](report/evidence/review_n28/) |
| Phản biện cuối kỳ | [PHAN_BIEN.md](PHAN_BIEN.md) — trả lời 3 câu hỏi và minh chứng trong PR |
| OpenAPI / Swagger | [JSON](report/architecture/openapi.json), [Guide](report/architecture/OpenAPI_Guide.md) |
| Ma trận truy vết | [RTM](report/RTM.md) |
| Báo cáo kiểm thử | [Test Report Final](report/Test_Report_Final.md) |
| Bảo mật và đánh giá AI | [Security & AI Evaluation](report/Security_AI_Evaluation.md) |
| Báo cáo khảo sát | [Survey Report](report/Survey_Report.md) |
| Khai báo AI và đóng góp | [AI_USAGE](AI_USAGE.md), [CONTRIBUTIONS](CONTRIBUTIONS.md) |
| Slide và video | [slides/](slides/) và link tại mục 1 |

**Trước khi gửi PR cuối:** kiểm tra đủ file, đường dẫn minh chứng, quyền tải dữ liệu/video, ẩn danh toàn bộ tài liệu, chạy validator theo repo môn học và test lại trên đúng commit dùng để chấm.
