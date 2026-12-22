# Kiến trúc hệ thống

> ThamThuoc v1.0 — Nhóm 173820_n06. Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

## 1. C4 Context
![C4 Context](./images/c4_context.png)
Người dùng truy cập ThamThuoc qua trình duyệt; Groq Vision là dịch vụ ngoài nhận ảnh để nhận diện. Danh mục tương tác được chuẩn bị trước, không phải API Bộ Y tế thời gian thực.

## 2. C4 Container
![C4 Container](./images/c4_container.png)
```mermaid
flowchart TD
 U[Người dùng] --> B[Trình duyệt React]
 V[Vercel static hosting] --> B
 B -->|HTTPS REST| A[FastAPI trên Render]
 A --> S[Service nghiệp vụ]
 S --> D[(SQLite)]
 S --> G[Groq Vision API]
```
## 3. Phân lớp Backend
API → service → SQLAlchemy → SQLite. OCR service điều phối Groq, parser và matching; interaction service đối chiếu hoạt chất; profile service quản lý hồ sơ. PaddleOCR/Ollama là phương thức cục bộ, không bắt buộc trên cloud.

## 4. DFD
![DFD mức 0](./images/dfd_level0.png)
![DFD mức 1](./images/dfd_level1.png)
Năm tiến trình: tra cứu; nhận diện bao bì; phân tích đơn ảnh/thủ công; kiểm tra tương tác; hồ sơ/lịch sử. Kho dữ liệu: danh mục, tương tác, lịch sử tìm kiếm, lịch sử ảnh, hồ sơ.

## 5. Triển khai
![Deployment](./images/deployment.png)
- Frontend: https://thamthuoc.vercel.app/
- Backend: https://thamthuoc-deploy.onrender.com
- Build: `pip install -r requirements-deploy.txt` (hoặc requirements.txt rút gọn nếu đã đồng bộ).
- Start: `python prepare_database.py && uvicorn main:app --host 0.0.0.0 --port $PORT`.
- Vercel: `npm ci`, `npm run build`, output `dist`, `VITE_API_BASE_URL` trỏ backend.
- Biến môi trường backend: `CLOUD_DEPLOY=1`, `LLM_MODE=groq`, `LLM_EXPLAIN=0`, `GROQ_API_KEY` (bí mật), `GROQ_VISION_MODEL`, `CORS_ORIGINS`, `OCR_INCLUDE_RAW_TEXT=0`.

## 6. Ràng buộc
Render Free có cold start và filesystem không bền vững. CORS không phải xác thực. Ảnh gửi tới Groq; không dùng dữ liệu bệnh nhân thật trên demo.


## Bổ sung kiến trúc v1.1

- Frontend lưu token phiên ngẫu nhiên; gửi `X-Client-Token` khi gọi API nghiệp vụ. Backend băm token thành khóa chủ sở hữu để cách ly lịch sử và hồ sơ.
- Groq Vision được dùng ở chế độ cloud; OCR local là phương án thay thế. Gợi ý bệnh lý liên quan là luồng tùy chọn dựa trên chỉ định thuốc đã đối chiếu, không tham gia quyết định tương tác.
- Các sơ đồ v1.0 phía trên mô tả kiến trúc tại thời điểm lập tài liệu; xem [README hiện tại](../../README.md) và [OpenAPI](openapi.json) khi đối chiếu bản cuối.
