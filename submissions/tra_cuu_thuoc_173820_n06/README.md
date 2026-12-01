# ThamThuoc v1.0 — Hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc

> Nhóm N06, lớp 173820 — `tra_cuu_thuoc_173820_n06`. Hệ thống hỗ trợ tra cứu thông tin thuốc, nhận diện đơn thuốc và kiểm tra tương tác dựa trên cơ sở dữ liệu tham chiếu. Sản phẩm không thay thế tư vấn chuyên môn y tế.

## 1. Giới thiệu sản phẩm

- **Bài toán / người dùng đích:** Việc đọc đơn thuốc, tra cứu thông tin và kiểm tra tương tác giữa nhiều thuốc có thể khó khăn đối với người không có chuyên môn. ThamThuoc hướng đến người dân, bệnh nhân, người chăm sóc, sinh viên và nhân viên y tế có nhu cầu tham khảo thông tin thuốc.
- **Tính năng chính của MVP:**
  1. Tra cứu tên thuốc, gợi ý tìm kiếm, xem chi tiết và thuốc cùng hoạt chất.
  2. Nhận diện thuốc từ ảnh bao bì và đối chiếu danh mục thuốc.
  3. Nhận diện đơn thuốc bằng Groq Vision, nhập đơn thủ công, chỉnh sửa và xác nhận kết quả nhận diện.
  4. Kiểm tra tương tác thuốc dựa trên hoạt chất và dữ liệu tham chiếu.
  5. Quản lý hồ sơ, lịch sử và kiểm tra tương tác giữa các đơn thuốc được lựa chọn.
- **Demo trực tuyến:** [ThamThuoc](https://thamthuoc.vercel.app/).
- **Backend:** https://thamthuoc-deploy.onrender.com
- **Swagger UI:** https://thamthuoc-deploy.onrender.com/docs
- **Mã nguồn triển khai:** https://github.com/kanzz236/thamthuoc-deploy (có thể yêu cầu quyền truy cập).
- **Tài liệu thiết kế:** [Architecture](report/architecture/README.md).

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Tra cứu thuốc, gợi ý, chi tiết và thuốc cùng hoạt chất; nhận diện bao bì và đơn thuốc; nhập thủ công; chỉnh sửa và phân tích lại; kiểm tra tương tác; quản lý hồ sơ và lịch sử; kiểm tra nhiều đơn thuốc; tích hợp Frontend–Backend; triển khai Vercel và Render. |
| 🚧 Đang làm | Kiểm thử hồi quy, kiểm thử tự động, đo độ phủ mã nguồn, hoàn thiện tài liệu và đánh giá độ chính xác nhận diện. |
| ⬜ Chưa làm | Xác thực và phân quyền người dùng, cô lập dữ liệu theo tài khoản, lưu trữ bền vững trên cloud, kiểm thử tải và đánh giá bảo mật chuyên sâu. |
| 🚫 Ngoài phạm vi | Chẩn đoán bệnh, kê đơn tự động, quyết định phác đồ điều trị, tự động thay thế thuốc hoặc thay thế tư vấn của bác sĩ và dược sĩ. |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart TD
    U[Người dùng] --> FE[React / TypeScript - Vercel]
    FE <-->|HTTPS REST API| BE[FastAPI - Render]
    BE <--> DB[(SQLite)]
    BE <-->|HTTPS API| AI[Groq Vision API]
    BE --> P[Phân tích và chuẩn hóa đơn thuốc]
    P --> M[Đối chiếu thuốc và hoạt chất]
    M --> I[Kiểm tra tương tác]
    I --> DB
```

Trình duyệt tải ứng dụng từ Vercel và gửi yêu cầu trực tiếp đến Backend trên Render. Backend điều phối nhận diện hình ảnh, chuẩn hóa thông tin, đối chiếu cơ sở dữ liệu và phân tích tương tác. AI hỗ trợ nhận diện, không phải nguồn tự quyết định tương tác thuốc.

| Thành phần | Công nghệ |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Axios |
| Backend | Python 3.12 (cloud: 3.12.10), FastAPI, Uvicorn, Pydantic |
| Cơ sở dữ liệu | SQLite, SQLAlchemy |
| Nhận diện hình ảnh | Groq Vision API, model cấu hình `qwen/qwen3.8-27b` |
| Xử lý cục bộ (tùy chọn) | PaddleOCR, Ollama, Qwen2.5:3b |
| Xử lý dữ liệu | RapidFuzz, Pillow, Requests |
| Kiểm thử | Pytest, kiểm tra build TypeScript/Vite, kiểm thử thủ công |
| Triển khai | Vercel, Render, Git, GitHub |

### Cấu trúc mã nguồn chính

```text
src/
├── backend/
│   ├── api/
│   ├── database/
│   ├── schemas/
│   ├── services/
│   ├── utils/
│   ├── main.py
│   ├── prepare_database.py
│   └── requirements-deploy.txt
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── data/
│   │   └── types/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   └── vercel.json
├── .gitignore
└── render.yaml
```

### Dữ liệu tham chiếu

| Nội dung | Số bản ghi |
|---|---:|
| Thuốc | 19.890 |
| Hoạt chất | 1.265 |
| Thuốc có liên kết hoạt chất | 14.704 |
| Liên kết thuốc – hoạt chất | 28.628 |
| Liên kết có trạng thái đã xác minh trong CSDL | 27.295 |
| Liên kết chờ xác minh | 1.333 |
| Tương tác thuốc | 532 |
| Ghi chú tương tác hoạt chất | 710 |

Dữ liệu tương tác tham chiếu Quyết định 5948/QĐ-BYT ngày 30/12/2021 và dữ liệu danh mục được tổng hợp trong quá trình phát triển. Trạng thái xác minh trong CSDL không đồng nghĩa với thẩm định lâm sàng độc lập. Không tìm thấy tương tác không có nghĩa là phối hợp thuốc an toàn.

## 4. Cài đặt & cách sử dụng

### 4.1. Yêu cầu môi trường

- Windows 10/11 hoặc môi trường tương thích; Python 3.12, pip, Git.
- Node.js 22 LTS (khuyến nghị), npm.
- Khóa Groq API hợp lệ nếu sử dụng nhận diện hình ảnh.
- Kết nối Internet để tải thư viện và gọi Groq API.

Hướng dẫn dưới đây sử dụng chế độ Groq tương ứng với bản triển khai, không yêu cầu cài PaddleOCR hoặc Ollama.

### 4.2. Tải mã nguồn

```powershell
git clone -b submit/tra_cuu_thuoc-173820_n06 --single-branch https://github.com/kanzz236/ktpmud-project.git
cd ktpmud-project/submissions/tra_cuu_thuoc_173820_n06
```

Nếu đã có mã nguồn, mở terminal tại thư mục nhóm.

### 4.3. Cài đặt Backend

```powershell
cd src/backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-deploy.txt
```

### 4.4. Cấu hình môi trường

Tạo file `.env` tại `src/backend/` với nội dung sau:

```dotenv
CLOUD_DEPLOY=0
LLM_MODE=groq
LLM_EXPLAIN=0
GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_VISION_MODEL=qwen/qwen3.8-27b
GROQ_TIMEOUT=90
GROQ_MAX_COMPLETION_TOKENS=4096
REQUIRE_EXISTING_DB=1
OCR_INCLUDE_RAW_TEXT=0
CORS_ORIGINS=http://localhost:5173,http://localhost:5174
```

Thay `YOUR_GROQ_API_KEY` bằng khóa của bạn lấy từ https://console.groq.com/keys. Model cần còn được hỗ trợ trên tài khoản Groq. Không commit `.env` hoặc đưa khóa API vào Frontend.

### 4.5. Chuẩn bị cơ sở dữ liệu

Do giới hạn dung lượng 10 MB của repository môn học, cơ sở dữ liệu được lưu bên ngoài bài nộp.

- Tên file: `catalog.db.gz`.
- Dung lượng: khoảng 25,4 MiB (26,6 MB).
- Link tải: [Tải cơ sở dữ liệu](https://drive.google.com/file/d/1gCsG5EnoVkzjZTN2uChXIFo03jwb037i/view?usp=sharing).

Tải file và đặt vào `src/backend/catalog.db.gz`. Tại thư mục Backend, chạy:

```powershell
python prepare_database.py
```

Script khôi phục `sql_app.db` từ file nén nếu database chưa tồn tại. Không ghi đè database đang có. Cần hoàn thành bước tải file trước khi khởi chạy Backend.

### 4.6. Khởi chạy Backend

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

- API: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

Kiểm tra `/health` trả HTTP 200, trạng thái `ready=true` và cấu hình Groq phù hợp.

### 4.7. Cài đặt và khởi chạy Frontend

Mở terminal PowerShell thứ hai tại thư mục nhóm:

```powershell
cd src/frontend
npm ci
```

Tạo file `.env.local` tại `src/frontend/`:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Khởi chạy:

```powershell
npm run dev
```

Truy cập http://localhost:5173 hoặc địa chỉ Vite hiển thị trong terminal.

Kiểm tra build production:

```powershell
npm run build
```

### 4.8. Kiểm thử

Tại `src/backend/`, trong môi trường ảo đã kích hoạt:

```powershell
python -m pip install pytest pytest-cov
python -m pytest -v
```

Đo độ phủ (khi bộ test và các phụ thuộc kiểm thử đã sẵn sàng):

```powershell
python -m pytest --cov=services --cov=api --cov=database --cov-branch --cov-report=term-missing --cov-report=html
```

Frontend: chạy `npm run build` tại `src/frontend/` và kiểm tra các luồng sử dụng trên trình duyệt.

**Kết quả hiện có:** Frontend đã build thành công; Backend khởi động và truy xuất CSDL thành công; các chức năng tra cứu, nhận diện bao bì và đơn thuốc đã được kiểm tra bước đầu tại môi trường cục bộ; Render ghi nhận `/health` trả HTTP 200. Lần chạy Pytest trước gặp lỗi thu thập test do thiếu `bs4`. Chưa có kết quả kiểm thử tự động đầy đủ hoặc số liệu Coverage chính thức.

Chi tiết: [Test Report v1](report/architecture/Test_Report_v1.md).

### 4.9. Kịch bản sử dụng

1. **Tra cứu thuốc:** Nhập tên thuốc → chọn kết quả → xem thông tin chi tiết và thuốc cùng hoạt chất để tham khảo.
2. **Nhận diện bao bì:** Tải ảnh bao bì → nhận diện tên thuốc → đối chiếu danh mục → xác nhận sản phẩm phù hợp.
3. **Phân tích đơn thuốc:** Tải ảnh đơn thuốc → kiểm tra tên thuốc, hàm lượng và cách dùng → chỉnh sửa hoặc xác nhận thông tin → xem kết quả phân tích tương tác.
4. **Nhập đơn thủ công:** Nhập danh sách thuốc → chọn sản phẩm → thực hiện phân tích.
5. **Kiểm tra nhiều đơn thuốc:** Tạo hồ sơ mẫu → lưu các đơn thuốc → chọn các đơn cần kiểm tra → xem cảnh báo tương tác.
6. **Lịch sử:** Xem lại kết quả, chỉnh sửa, phân tích lại hoặc xóa bản ghi.

**Dữ liệu/tài khoản mẫu (synthetic):** Sử dụng đơn thuốc giả lập và hồ sơ mẫu không chứa thông tin định danh thật. Phiên bản demo chưa có xác thực tài khoản và không được sử dụng để lưu hồ sơ sức khỏe thật.

### 4.10. Triển khai trực tuyến

| Thành phần | Cấu hình |
|---|---|
| Frontend | Vercel, root `frontend`, build `npm run build`, output `dist` |
| Backend | Render, root `backend`, Python 3.12.10 |
| Build Backend | `pip install -r requirements-deploy.txt` |
| Start Backend | `python prepare_database.py && uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Health check | `/health` |
| Frontend API URL | `VITE_API_BASE_URL=https://thamthuoc-deploy.onrender.com` |

Cấu hình cloud sử dụng `CLOUD_DEPLOY=1`, `LLM_MODE=groq`, `LLM_EXPLAIN=0`, `OCR_INCLUDE_RAW_TEXT=0`, khóa Groq lưu trong biến môi trường Backend và CORS giới hạn origin phù hợp. Repository triển khai riêng có file database nén; nếu triển khai từ repository nộp bài, cần cung cấp file database trước khi khởi động.

Render Free có thể cần thời gian khởi động sau khi không hoạt động. SQLite trên filesystem tạm của Render không bảo đảm lưu dữ liệu phát sinh qua các lần khởi động lại hoặc redeploy. CORS không thay thế xác thực hay phân quyền.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|---|
| 11 (từ 18/11) | Chốt MVP & CI | Chốt phạm vi, cấu trúc mã nguồn, README và submission.json; rà soát CI. | 202414030, 202414334 | MVP xác định rõ, bài nộp vượt qua kiểm tra cấu trúc. | 🚧 |
| 12 | Kiểm thử & tích hợp | Tích hợp Frontend, Backend, Groq, CSDL; triển khai demo; lập Test Report v1. | 202414030, 202414334 | Các luồng chính hoạt động; có báo cáo kiểm thử và ghi nhận lỗi. | 🚧 |
| 13 | Bảo mật, hiệu năng & AI | Kiểm thử hồi quy, đo Coverage, đánh giá OCR, thời gian phản hồi và bảo mật. | 202414030, 202414334 | Có kết quả đo thực tế và báo cáo bảo mật, hiệu năng. | ⬜ |
| 14 | Review chéo & code freeze | Rà soát mã nguồn, xử lý lỗi, cập nhật tài liệu và ảnh minh chứng. | 202414030, 202414334 | Mã nguồn và tài liệu thống nhất; xử lý lỗi quan trọng. | ⬜ |
| 15 | Nghiệm thu & bảo vệ | Hoàn thiện báo cáo, slide, video demo và sản phẩm. | 202414030, 202414334 | Đầy đủ tài liệu và sản phẩm trình diễn. | ⬜ |

Trạng thái được cập nhật theo tiến độ ghi nhận đến ngày 01/12/2026. Tuần 11 và 12 chưa đánh dấu hoàn tất vì kiểm tra bài nộp và kiểm thử tự động còn tồn tại vấn đề.

## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n06`.
- **Thành viên:** `202414030` – Phát triển sản phẩm; `202414334` – Phát triển sản phẩm.
- **Zero PII/PHI:** Cam kết sử dụng dữ liệu tổng hợp cho kiểm thử và trình diễn. Không tải đơn thuốc thật, thông tin định danh hoặc hồ sơ sức khỏe thật lên bản demo. Ảnh gửi để nhận diện được chuyển đến dịch vụ Groq bên ngoài.
- **Công cụ AI đã dùng & phạm vi:** ChatGPT và Gemini hỗ trợ phân tích, thiết kế, phát triển và thử nghiệm; PaddleOCR và Qwen2.5:3b được sử dụng/thử nghiệm trong quá trình phát triển cục bộ; Groq Vision phục vụ nhận diện ảnh trong phiên bản triển khai. Kết quả AI cần được đối chiếu, không dùng AI làm nguồn tự quyết định tương tác thuốc.
- **Bảo mật:** Khóa API được quản lý bằng biến môi trường; không commit khóa API, `.env`, database người dùng hoặc ảnh đơn thuốc thật. Bản demo chưa có xác thực và cô lập dữ liệu theo tài khoản.
- **Dữ liệu lớn (>10MB):** [catalog.db.gz](THAY_LINK_GOOGLE_DRIVE) — khoảng 25,4 MiB. Bản sao danh mục đã loại bỏ các bản ghi hồ sơ và lịch sử người dùng trước khi đóng gói.
- **Giới hạn sử dụng:** Sản phẩm phục vụ học tập và tham khảo. Không tự ý dùng, ngừng hoặc thay thế thuốc dựa trên kết quả của hệ thống.

## Cấu trúc thư mục bài nộp

```text
submissions/tra_cuu_thuoc_173820_n06/
├── submission.json
├── README.md
├── report/
│   └── architecture/
│       ├── images/
│       ├── BDD_Scenarios.md
│       ├── SRS v1.0.md
│       ├── api_documentation.md
│       ├── architecture.md
│       ├── class_diagram.md
│       ├── database.md
│       ├── sequence_diagrams.md
│       ├── usecase_specifications.md
│       ├── user_stories.md
│       └── Test_Report_v1.md
├── slides/
└── src/
    ├── backend/
    └── frontend/
```

Tài liệu báo cáo, sơ đồ, mã nguồn và slide được quản lý trong thư mục nộp bài của nhóm. Các hình ảnh minh chứng được bổ sung theo tiến độ hoàn thiện tài liệu.
