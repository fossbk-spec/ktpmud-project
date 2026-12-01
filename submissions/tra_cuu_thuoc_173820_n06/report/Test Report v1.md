# BÁO CÁO KIỂM THỬ & TÍCH HỢP V1 (Test_Report_v1) — ThamThuoc v1.0

- **Case study:** `CS-10` (`tra_cuu_thuoc`): Xây dựng hệ thống hỗ trợ tra cứu thuốc và phân tích đơn thuốc.
- **Nhóm:** Nhóm 6 (202414334, 202414030).
- **Ngày lập báo cáo:** 01/12/2026.
- **Môi trường kiểm thử:** Windows, Python 3.12, Node.js, SQLite, Google Chrome.
- **Công nghệ:** FastAPI, React, TypeScript, Vite, Groq Vision API.
- **Môi trường triển khai:** Vercel (Frontend), Render (Backend).
- **Website:** https://thamthuoc.vercel.app/

---

## 1. Tổng hợp kết quả kiểm thử tự động

Backend sử dụng Pytest để hỗ trợ kiểm thử tự động. Frontend sử dụng TypeScript và Vite để kiểm tra mã nguồn và quá trình xây dựng ứng dụng.

### 1.1. Lệnh thực hiện kiểm thử

**Backend:**

```powershell
cd backend
python -m pytest -v
```

**Frontend:**

```powershell
cd frontend
npm run build
```

### 1.2. Tổng hợp kết quả

| Phân hệ | Phương thức kiểm tra | Kết quả | Trạng thái |
|---|---|---|---|
| Backend | Pytest | Lỗi thu thập test do thiếu bs4 trong lần chạy trước | Chưa hoàn tất |
| Backend | Khởi động Uvicorn | Khởi động thành công | Đạt |
| Backend | Kiểm tra cơ sở dữ liệu | Truy xuất dữ liệu thành công | Đạt |
| Backend | API /health | HTTP 200, ready=true | Đạt |
| Frontend | Kiểm tra cú pháp TSX | Không phát hiện lỗi trong lần kiểm tra bản sửa | Đạt |
| Frontend | npm run build | Build thành công 1.645 module | Đạt |
| Tích hợp | Frontend – Backend cục bộ | Các chức năng chính hoạt động | Đạt bước đầu |
| Triển khai | Render | Backend khởi động thành công | Đạt |
| Triển khai | Vercel | Frontend được triển khai trực tuyến | Đạt |

### 1.3. Phạm vi các nhóm ca kiểm thử

| Nhóm kiểm thử | Nội dung |
|---|---|
| Tra cứu thuốc | Tìm kiếm, gợi ý tên thuốc, xem chi tiết, thuốc cùng hoạt chất |
| Nhận diện bao bì | Tiếp nhận hình ảnh, nhận diện tên thuốc và đối chiếu CSDL |
| Nhận diện đơn thuốc | Trích xuất tên thuốc, hàm lượng, số lượng và cách dùng |
| Đối chiếu thuốc | Chuẩn hóa tên thuốc, tìm kiếm chính xác và gần đúng |
| Xác nhận thông tin | Chỉnh sửa tên thuốc, lựa chọn sản phẩm, xác nhận hoạt chất |
| Đơn thuốc thủ công | Nhập danh sách thuốc và thực hiện phân tích |
| Tương tác thuốc | Xác định hoạt chất và đối chiếu dữ liệu tương tác |
| Quản lý hồ sơ | Tạo, xem, đổi tên và xóa hồ sơ |
| Nhiều đơn thuốc | Lựa chọn và kiểm tra tương tác giữa các đơn thuốc |
| Lịch sử | Lưu, xem lại, cập nhật và xóa kết quả |
| Xử lý ngoại lệ | Ảnh không hợp lệ, thuốc không tồn tại, lỗi kết nối AI |
| Triển khai | Khởi động dịch vụ, khôi phục CSDL, kiểm tra API |

Các nhóm kiểm thử trên xác định phạm vi cần kiểm tra của hệ thống. Chưa có kết quả chạy tự động đầy đủ để xác định tổng số test Pass, Fail và Skipped.

---

## 2. Độ phủ mã nguồn (Code Coverage)

Mục tiêu kiểm thử là đạt độ phủ mã nguồn tối thiểu 60% đối với các module nghiệp vụ cốt lõi.

### 2.1. Backend

Các module được ưu tiên đo độ phủ:

| Module | Chức năng | Line Coverage | Branch Coverage |
|---|---|---|---|
| ocr_service.py | Điều phối nhận diện đơn thuốc | Chưa đo | Chưa đo |
| groq_vision_service.py | Kết nối Groq Vision API | Chưa đo | Chưa đo |
| prescription_parser.py | Phân tích đơn thuốc | Chưa đo | Chưa đo |
| table_parser.py | Phân tích đơn thuốc dạng bảng | Chưa đo | Chưa đo |
| line_parser.py | Phân tích đơn thuốc theo dòng | Chưa đo | Chưa đo |
| medicine_postprocess.py | Chuẩn hóa thông tin thuốc | Chưa đo | Chưa đo |
| medicine_matching_service.py | Đối chiếu thuốc với CSDL | Chưa đo | Chưa đo |
| ingredient_names.py | Chuẩn hóa tên hoạt chất | Chưa đo | Chưa đo |
| package_recognition.py | Nhận diện bao bì thuốc | Chưa đo | Chưa đo |
| suggest_service.py | Gợi ý tên thuốc | Chưa đo | Chưa đo |
| processing_mode.py | Quản lý chế độ xử lý | Chưa đo | Chưa đo |
| api/ | Các RESTful API | Chưa đo | Chưa đo |
| database/ | Truy xuất và quản lý dữ liệu | Chưa đo | Chưa đo |

Công cụ đề xuất sử dụng là pytest-cov.

Lệnh cài đặt:

```powershell
python -m pip install pytest pytest-cov
```

Lệnh đo độ phủ:

```powershell
python -m pytest --cov=services --cov=api --cov=database --cov-branch --cov-report=term-missing --cov-report=html
```

Báo cáo HTML được tạo tại `htmlcov/index.html` nếu quá trình đo hoàn thành.

### 2.2. Frontend

| Nhóm module | Nội dung kiểm thử | Coverage |
|---|---|---|
| API Client | Gửi yêu cầu và xử lý phản hồi | Chưa đo |
| Tra cứu thuốc | Tìm kiếm và hiển thị thông tin | Chưa đo |
| Nhận diện đơn thuốc | Tải ảnh và hiển thị kết quả | Chưa đo |
| Chỉnh sửa đơn thuốc | Cập nhật và xác nhận thông tin | Chưa đo |
| Tương tác thuốc | Hiển thị cảnh báo tương tác | Chưa đo |
| Hồ sơ | Quản lý hồ sơ và đơn thuốc | Chưa đo |
| Lịch sử | Hiển thị và cập nhật lịch sử | Chưa đo |

Frontend hiện chủ yếu được kiểm thử thông qua quá trình build và thao tác trực tiếp trên trình duyệt. Có thể bổ sung Vitest và React Testing Library để thực hiện kiểm thử đơn vị và đo độ phủ mã nguồn.

**Ghi chú:** Kết quả build thành công không đồng nghĩa với việc đạt mục tiêu Code Coverage. Tại thời điểm lập báo cáo v1, chưa có số liệu độ phủ chính thức.

---

## 3. Kiểm thử tích hợp End-to-End (E2E) và cài đặt theo README

### 3.1. Kiểm thử cài đặt và khởi chạy hệ thống

Nhóm đã chuẩn bị phiên bản triển khai sử dụng bộ thư viện Backend rút gọn, loại bỏ yêu cầu cài đặt PaddleOCR và Ollama trên máy chủ trực tuyến.

| Bước kiểm tra | Lệnh thực thi | Kết quả quan sát |
|---|---|---|
| Cài đặt thư viện Backend | pip install -r requirements-deploy.txt | Thành công |
| Khôi phục cơ sở dữ liệu | python prepare_database.py | Thành công |
| Khởi động Backend | python -m uvicorn main:app --port 8000 | Thành công |
| Kiểm tra trạng thái | GET /health | HTTP 200 |
| Cài đặt thư viện Frontend | npm ci | Chưa có log xác minh riêng |
| Khởi động Frontend | npm run dev | Thành công |
| Build Frontend | npm run build | Thành công |
| Triển khai Backend | Render Web Service | Thành công |
| Triển khai Frontend | Vercel | Thành công |

Quá trình cài đặt Backend đã được kiểm tra trong môi trường ảo riêng biệt. Tuy nhiên, chưa thực hiện lại toàn bộ hướng dẫn README từ một bản clone hoàn toàn sạch.

### 3.2. Kết quả kiểm tra tích hợp cơ sở dữ liệu

Thông qua quá trình kiểm tra cơ sở dữ liệu và API /health, hệ thống ghi nhận các thông tin sau:

| Nội dung kiểm tra | Kết quả |
|---|---:|
| Trạng thái sẵn sàng | ready=true |
| Số bản ghi thuốc | 19.890 |
| Số hoạt chất | 1.265 |
| Số thuốc có liên kết hoạt chất | 14.704 |
| Tổng số liên kết thuốc – hoạt chất | 28.628 |
| Liên kết đã xác minh | 27.295 |
| Liên kết chờ xác minh | 1.333 |
| Số bản ghi tương tác thuốc | 532 |
| Số ghi chú tương tác hoạt chất | 710 |

Kết quả cho thấy Backend có khả năng kết nối và truy xuất cơ sở dữ liệu phục vụ các chức năng tra cứu, đối chiếu và phân tích đơn thuốc.

### 3.3. Kiểm thử E2E trên trình duyệt

| Mã test | Kịch bản kiểm thử | Kết quả mong đợi | Trạng thái |
|---|---|---|---|
| E2E-01 | Truy cập trang chủ | Hiển thị giao diện hệ thống | Đạt |
| E2E-02 | Tra cứu tên thuốc | Hiển thị kết quả phù hợp | Đạt |
| E2E-03 | Gợi ý tên thuốc | Hiển thị danh sách gợi ý | Cần xác minh lại |
| E2E-04 | Xem chi tiết thuốc | Hiển thị thông tin thuốc | Cần xác minh lại |
| E2E-05 | Xem thuốc cùng hoạt chất | Hiển thị danh sách tương ứng | Cần xác minh lại |
| E2E-06 | Tải ảnh bao bì thuốc | Nhận diện và đối chiếu thuốc | Đạt |
| E2E-07 | Tải ảnh đơn thuốc | Hiển thị danh sách thuốc nhận diện | Đạt |
| E2E-08 | Nhận diện tên thuốc chưa chính xác | Hiển thị yêu cầu xác nhận | Cần xác minh lại |
| E2E-09 | Chỉnh sửa thông tin thuốc | Cập nhật thông tin đã sửa | Cần xác minh lại |
| E2E-10 | Nhập đơn thuốc thủ công | Tạo kết quả phân tích | Cần xác minh lại |
| E2E-11 | Kiểm tra cặp thuốc có tương tác | Hiển thị cảnh báo tương ứng | Cần xác minh lại |
| E2E-12 | Thuốc chưa xác định hoạt chất | Thông báo thiếu dữ liệu | Cần xác minh lại |
| E2E-13 | Phân tích lại đơn thuốc | Cập nhật kết quả tương tác | Cần xác minh lại |
| E2E-14 | Tạo hồ sơ | Lưu hồ sơ mới | Cần xác minh lại |
| E2E-15 | Đổi tên hồ sơ | Cập nhật tên hồ sơ | Cần xác minh lại |
| E2E-16 | Kiểm tra nhiều đơn thuốc | Hiển thị kết quả tương tác | Cần xác minh lại |
| E2E-17 | Xem lịch sử đơn thuốc | Hiển thị kết quả đã lưu | Cần xác minh lại |
| E2E-18 | Xóa lịch sử | Xóa bản ghi tương ứng | Cần xác minh lại |
| E2E-19 | Tải ảnh không hợp lệ | Hiển thị thông báo lỗi | Cần xác minh lại |
| E2E-20 | Kiểm tra Backend trực tuyến | API /health trả HTTP 200 | Đạt |

Các kết quả đạt đối với chức năng tra cứu và nhận diện hình ảnh được ghi nhận trong môi trường cục bộ. Chưa xác nhận toàn bộ các kịch bản trên phiên bản trực tuyến.

### 3.4. Kiểm thử trên môi trường triển khai thực tế

- **Frontend:** https://thamthuoc.vercel.app/
- **Backend:** https://thamthuoc-deploy.onrender.com
- **Swagger UI:** https://thamthuoc-deploy.onrender.com/docs
- **Health Check:** https://thamthuoc-deploy.onrender.com/health

Kết quả ghi nhận từ nhật ký triển khai Backend:

```text
Catalog database restored.
Your service is live.
GET /health HTTP/1.1 200 OK
GET / HTTP/1.1 200 OK
```

Frontend được build thành công với kết quả:

| Nội dung | Kết quả |
|---|---:|
| Số module được xử lý | 1.645 |
| Kích thước tệp JavaScript | 305,99 KB |
| Kích thước sau nén gzip | 95,88 KB |
| Trạng thái build | Thành công |

### 3.5. Lỗi tích hợp thực tế đã phát hiện và khắc phục

| Mã lỗi | Nội dung lỗi | Phương án khắc phục |
|---|---|---|
| BUG-01 | Xung đột phiên bản Vite và plugin React | Điều chỉnh phiên bản thư viện tương thích |
| BUG-02 | PaddleOCR nhận diện sai hoặc thiếu thông tin thuốc | Chuyển sang Groq Vision API làm phương thức nhận diện chính trên cloud |
| BUG-03 | Số thứ tự bị nhận diện thành một phần tên thuốc | Bổ sung bước hậu xử lý tên thuốc |
| BUG-04 | Hàm lượng thuốc bị tách thành nhiều dòng | Cải thiện quy trình phân tích và ghép thông tin |
| BUG-05 | Kết quả đối chiếu ưu tiên sai sản phẩm | Ưu tiên tên thuốc và hàm lượng khớp chính xác |
| BUG-06 | Lỗi biến và kiểu dữ liệu trong Frontend | Sửa khai báo biến và bổ sung kiểm tra dữ liệu |
| BUG-07 | Bộ thư viện OCR cục bộ không phù hợp tài nguyên cloud | Xây dựng requirements-deploy.txt |
| BUG-08 | Cần khởi tạo CSDL khi triển khai máy chủ mới | Bổ sung prepare_database.py và catalog.db.gz |

Các lỗi trên được xử lý trong quá trình phát triển và tích hợp hệ thống. Cần thực hiện kiểm thử hồi quy để đánh giá đầy đủ hiệu quả của các bản sửa.

---

## 4. Kiểm chứng Logging và khả năng truy vết

### 4.1. Nhật ký hoạt động Backend

Backend sử dụng nhật ký của FastAPI và Uvicorn để theo dõi các yêu cầu HTTP, trạng thái phản hồi và lỗi phát sinh trong quá trình xử lý.

Thông tin ghi nhận bao gồm phương thức HTTP, endpoint được truy cập, mã trạng thái phản hồi và các lỗi thực thi chương trình.

Trên môi trường trực tuyến, nhật ký được theo dõi thông qua Render Logs.

### 4.2. Lịch sử nghiệp vụ

| Thành phần | Nội dung lưu trữ hoặc cung cấp |
|---|---|
| search_histories | Lịch sử tra cứu thuốc |
| image_processing_histories | Kết quả nhận diện và phân tích đơn thuốc |
| profiles | Thông tin hồ sơ |
| /health | Trạng thái hệ thống và cơ sở dữ liệu |

Người dùng có thể xem lại các kết quả đã lưu, chỉnh sửa thông tin thuốc và thực hiện phân tích lại đơn thuốc.

### 4.3. Bảo vệ thông tin trong quá trình triển khai

Hệ thống sử dụng biến môi trường để quản lý khóa API. Cơ sở dữ liệu triển khai được tạo từ bản sao danh mục thuốc và loại bỏ các bản ghi hồ sơ, lịch sử sử dụng trước khi đóng gói.

Biến môi trường OCR_INCLUDE_RAW_TEXT=0 được sử dụng để hạn chế trả về văn bản nhận diện thô và thông tin gỡ lỗi không cần thiết.

### 4.4. Hạn chế của cơ chế Logging

Hệ thống chưa xây dựng cơ chế Audit Trail bất biến, chưa có bảng nhật ký kiểm toán chuyên biệt và chưa hỗ trợ truy vết đầy đủ theo từng tài khoản người dùng.

Lịch sử nghiệp vụ có thể được cập nhật hoặc xóa nên không thể xem là nhật ký kiểm toán bất biến.

---

## 5. Hạn chế đã biết và kế hoạch Tuần 13–14

### 5.1. Hạn chế đã biết

- Chưa hoàn thành toàn bộ bộ kiểm thử tự động và đo Code Coverage.
- Kết quả nhận diện phụ thuộc vào chất lượng hình ảnh và khả năng xử lý của Groq Vision API.
- Cơ sở dữ liệu thuốc và tương tác thuốc chưa bao phủ đầy đủ.
- Backend Render Free có thể phản hồi chậm khi khởi động lại.
- Dữ liệu SQLite phát sinh trên máy chủ chưa được bảo đảm lưu trữ lâu dài.
- Chưa hoàn thiện xác thực, phân quyền và cô lập dữ liệu người dùng.
- Chưa thực hiện kiểm thử tải và đánh giá bảo mật chuyên sâu.

### 5.2. Kế hoạch Tuần 13–14

| Thời gian | Công việc dự kiến |
|---|---|
| Tuần 13 | Hoàn thiện kiểm thử tự động Backend |
| Tuần 13 | Đo Code Coverage các module cốt lõi |
| Tuần 13 | Kiểm thử hồi quy chức năng nhận diện và đối chiếu thuốc |
| Tuần 13 | Đánh giá hiệu năng tra cứu, nhận diện và kiểm tra tương tác |
| Tuần 13 | Rà soát bảo mật, khóa API và dữ liệu cá nhân |
| Tuần 14 | Kiểm thử E2E toàn bộ chức năng trên website |
| Tuần 14 | Hoàn thiện README và kiểm thử cài đặt sạch |
| Tuần 14 | Bổ sung ảnh minh chứng kiểm thử |
| Tuần 14 | Hoàn thiện báo cáo và video demo 3–5 phút |

## Kết luận

Phiên bản ThamThuoc v1 đã hoàn thành việc tích hợp Frontend, Backend, cơ sở dữ liệu và dịch vụ nhận diện hình ảnh Groq Vision API. Các chức năng chính đã được kiểm tra bước đầu và hệ thống đã được triển khai trực tuyến trên Vercel và Render.

Trong các giai đoạn tiếp theo, nhóm tập trung hoàn thiện kiểm thử tự động, đo độ phủ mã nguồn, đánh giá hiệu năng và bảo mật nhằm nâng cao chất lượng và độ tin cậy của hệ thống.
