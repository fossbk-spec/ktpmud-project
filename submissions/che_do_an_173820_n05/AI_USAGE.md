# AI_USAGE: Khai báo sử dụng AI (nhóm 05, lớp 173820, DietCare)

Mã thành viên dùng trong bài nộp: `173820_n05_tv1` (BA/Tester), `173820_n05_tv2` (Frontend), `173820_n05_tv3` (Backend). Bảng đối chiếu với họ tên, MSSV chỉ ghi trong bài làm PDF nộp trên Teams.

## 1. AI trong sản phẩm

Bản cuối của DietCare **không gọi dịch vụ AI nào**. Mọi số liệu (BMI, BMR, TDEE, calo mục tiêu, gợi ý món) được tính bằng công thức và luật cố định trong `src/api-gateway/src/services/nutrition.js` và `src/api-gateway/src/routes/recommendations.js`, kiểm thử trong `src/api-gateway/tests/nutrition.unit.test.js`.

Tính năng AI duy nhất nhóm thử nghiệm là đọc ảnh nhãn dinh dưỡng bằng OCR (Tesseract.js, chạy trên trình duyệt). Kết quả: 95,8% trên 20 ảnh tổng hợp nhưng chỉ 20% trên 5 ảnh sản phẩm thật, nên nhóm **không đưa vào bản cuối** vì số liệu dinh dưỡng sai có thể ảnh hưởng sức khỏe người dùng. Minh chứng: `report/BaoCao_BaoMat_DanhGiaAI.md` (mục 4), `report/ocr_eval/`, `report/DanhGia_OCR.xlsx`.

## 2. Công cụ AI hỗ trợ phát triển

| Công cụ | Nhà cung cấp, phiên bản | Thành viên dùng | Thời gian |
|---|---|---|---|
| Claude | Anthropic, dùng qua claude.ai (dòng Claude Opus) | tv1; tv1 chạy giúp cả nhóm khi tổng hợp tài liệu | 11/2026 đến 20/12/2026 |
| ChatGPT | OpenAI, dùng qua chatgpt.com (không ghi lại phiên bản) | tv3 | 11/2026 đến 18/12/2026 |

## 3. Nhật ký theo công đoạn

| Công đoạn | Mô tả prompt chính (không chứa dữ liệu nhạy cảm) | Đầu ra AI | Đã dùng / sửa / loại bỏ | Cách kiểm chứng | Người chịu trách nhiệm |
|---|---|---|---|---|---|
| Yêu cầu, tài liệu | "Rà soát SRS, RTM theo góp ý của giảng viên", "viết lại mục ... cho ngắn gọn" | Bản sửa câu chữ, gợi ý bổ sung yêu cầu | Dùng sau khi sửa; bỏ các yêu cầu vượt phạm vi | Đối chiếu với đề bài và góp ý buổi 09/12 | tv1 |
| Kiểm thử, CI | "Viết test tích hợp Jest + Supertest cho API đăng nhập, ghi bữa ăn với PostgreSQL thật", "cấu hình GitHub Actions dựng PostgreSQL 16" | Bộ test ban đầu, file `ci.yml` | Dùng, sửa dữ liệu test và điều kiện kiểm tra; thêm ca biên | Chạy `npm test` trên máy và CI; 96/96 đạt, độ phủ 81,0% câu lệnh | tv1 |
| Backend | "Kiểm tra lỗi CORS sau khi ghép frontend", "tổng hợp trạng thái các chức năng bảo mật sau 09/12" | Gợi ý cấu hình CORS, bảng trạng thái | Dùng sau khi đối chiếu với code | Chạy lại test bảo mật, thử đăng nhập sai 10 lần trên bản online | tv3 |
| Chức năng Tuần 15 | "Gợi ý cách lưu khẩu phần món ăn", "tách món thành thành phần, cho người dùng tự thêm món" | Gợi ý thiết kế bảng `food_portions`, `food_components`, mã route và giao diện | Dùng một phần, sửa theo cấu trúc dự án; số liệu dinh dưỡng do nhóm tự đối chiếu bảng của Bộ Y tế | Code review trong Pull Request #13 đến #21, CI xanh, kiểm thử chéo 46 ca trên bản online | tv1 (tích hợp), tv3 (backend), tv2 (giao diện) |
| OCR thử nghiệm | "Viết bộ đọc số liệu từ văn bản OCR", "tạo ảnh nhãn tổng hợp để đánh giá" | Bộ đọc số liệu, script đánh giá | Dùng cho thử nghiệm; **loại khỏi bản cuối** | So kết quả với nhãn đúng trên 20 ảnh tổng hợp và 5 ảnh thật | tv1 |
| Đặc tả API | "Bổ sung đủ các endpoint vào openapi.yaml theo route hiện có" | Bản `openapi.yaml` 39 API | Dùng sau khi đối chiếu từng route | Kiểm tra bằng openapi-spec-validator; so với `src/api-gateway/src/routes/` | tv1, tv3 |
| Báo cáo, slide, khảo sát | "Tổng hợp kết quả khảo sát từ file xuất Google Forms", "định dạng báo cáo Word" | Bảng thống kê, bản nháp đoạn văn | Dùng sau khi sửa; số liệu tính lại bằng script | Đối chiếu tỉ lệ với file khảo sát gốc (N = 32) | tv1 |

## 4. Hạn chế, lỗi của AI đã phát hiện

- Gợi ý số liệu dinh dưỡng của món ăn không đáng tin; nhóm không dùng số do AI đưa ra mà lấy theo Bảng thành phần dinh dưỡng thực phẩm Việt Nam (Bộ Y tế, 2017).
- Code chạy đúng trên máy chưa chắc chạy đúng trên Vercel (ví dụ lỗi 500 khi xuất PDF với pdfkit bản mới, sửa ở PR #14), nên mọi thay đổi đều được kiểm thử lại trên bản online.
- Đặc tả API cũ do AI tạo ở đầu kỳ có địa chỉ máy chủ và endpoint không khớp code; nhóm viết lại theo route thật ngày 18/12.
- Bảng trạng thái bảo mật AI tổng hợp cần đối chiếu lại với file thật trước khi đưa vào báo cáo.

## 5. Nguyên tắc nhóm áp dụng

- Không đưa mật khẩu, khóa API, file `.env`, dữ liệu khảo sát chưa ẩn danh hay thông tin cá nhân vào prompt.
- Mọi code do AI gợi ý phải qua Pull Request, vượt CI và được thành viên phụ trách phần đó đọc lại.
- Thành viên nào nộp phần nào thì chịu trách nhiệm giải thích phần đó khi bảo vệ.
