# KHAI BÁO SỬ DỤNG CÔNG CỤ AI / GENAI

**Đề tài:** Hệ thống trao đổi tài liệu học tập sinh viên (CampusShelf)  
**Nhóm thực hiện:** Nhóm 26  
**Thành viên:** 173820_n26_tv1, 173820_n26_tv2, 173820_n26_tv3.

## 1. Quy trình kiểm soát đầu ra AI của nhóm (Human-in-the-Loop)

Nhóm áp dụng quy trình 3 bước đối với mọi nội dung/mã nguồn có sự hỗ trợ của AI:
1. **Prompt Engineering:** Cung cấp rõ ràng bài toán nghiệp vụ trao đổi tài liệu bản cứng tại ĐHBK Hà Nội, ràng buộc công nghệ thực tế (`Node.js`, `Express`, `SQLite`, `Vanilla JS`) và cấu trúc đầu ra mong muốn.
2. **Review & Refactor:** Thành viên phụ trách từng phân hệ đọc hiểu toàn bộ, lược bỏ phần dư thừa, sửa lỗi logic và điều chỉnh thuật ngữ sao cho khớp với kiến trúc thực tế của dự án.
3. **Verification & Testing:** Chỉ chấp nhận đầu ra sau khi đối chiếu nghiệp vụ, kiểm thử giao diện đa thiết bị và chạy bộ kiểm thử API tự động (`npm test` – 35/35 test case đạt).

---

## 2. Khai báo chi tiết theo từng hạng mục (Đủ 8 mục bắt buộc)

### 2.1. Khảo sát, Phân tích yêu cầu, User Stories & Kịch bản BDD

* **Công cụ / Nhà cung cấp / Mô hình:** ChatGPT (OpenAI – GPT-4o), Google Gemini (Google), Claude (Anthropic).
* **Thành viên & Thời điểm sử dụng:** 173820_n26_tv1 – Tuần 1 đến Tuần 5 (khảo sát, phân tích yêu cầu, viết BDD) và Tuần 11 đến Tuần 15 (RTM, rà soát báo cáo).
* **Nhiệm vụ được AI hỗ trợ:** Phân tích yêu cầu, rà soát câu hỏi khảo sát, chuẩn hóa User Stories (INVEST), viết nháp kịch bản BDD (Gherkin), đối chiếu ma trận truy vết (RTM) và biên tập văn bản.
* **Mô tả prompt quan trọng:**
  * Yêu cầu rà soát bảng câu hỏi khảo sát Google Forms để tránh câu hỏi dẫn dắt, tập trung vào thói quen trao đổi giáo trình/tài liệu bản cứng của sinh viên.
  * Yêu cầu chuyển đổi 17 yêu cầu nghiệp vụ thành User Stories (`As a... I want... So that...`) và kịch bản BDD (`Given – When – Then`) gồm luồng chuẩn và ngoại lệ.
  * Yêu cầu đối chiếu tính nhất quán hai chiều giữa các mã yêu cầu (`FR`, `NFR`) và danh sách Test Case (`TC-01` đến `TC-35`).
* **Đầu ra đã sử dụng, sửa đổi hoặc loại bỏ:**
  * *Sử dụng:* Khung cấu trúc User Stories, định dạng bảng RTM, gợi ý câu hỏi khảo sát khách quan.
  * *Sửa đổi:* Điều chỉnh kịch bản phù hợp với quy trình trao đổi sách cũ thực tế và chuẩn hóa lại thuật ngữ báo cáo.
  * *Loại bỏ:* Lược bỏ toàn bộ các kịch bản thanh toán trực tuyến/giỏ hàng/vận chuyển liên tỉnh do nằm ngoài phạm vi MVP (`Out-of-Scope`).
* **Cách kiểm chứng:** Đối chiếu trực tiếp với kết quả khảo sát thực tế (18 phản hồi tháng 10/2026), rà soát theo tiêu chí INVEST và đọc duyệt chéo giữa 3 thành viên.
* **Hạn chế / Lỗi AI đã phát hiện:** AI thường mặc định sinh các luồng nghiệp vụ chung chung của sàn thương mại điện tử (giỏ hàng, cổng thanh toán thẻ) nếu không ràng buộc chặt phạm vi `Out-of-Scope`.
* **Người chịu trách nhiệm cuối cùng:** 173820_n26_tv1 (BA).

---

### 2.2. Thiết kế Cơ sở dữ liệu (ERD & Data Dictionary)

* **Công cụ / Nhà cung cấp / Mô hình:** Google Gemini (Google), Claude (Anthropic).
* **Thành viên & Thời điểm sử dụng:** 173820_n26_tv2 – Tuần 4 đến Tuần 6 (và rà soát đồng bộ tài liệu vào Tuần 14–15).
* **Nhiệm vụ được AI hỗ trợ:** Thiết kế và rà soát lược đồ CSDL, chuẩn hóa bảng biểu, chuyển đổi sang tài liệu Markdown (`Mermaid` ERD & Data Dictionary).
* **Mô tả prompt quan trọng:**
  * Yêu cầu kiểm tra các mối quan hệ khóa chính/khóa ngoại (PK/FK) và ràng buộc giữa 8 thực thể (`USER`, `BOOKS`, `BOOK_POSTS`, `EXCHANGE_REQUESTS`, `TRANSACTIONS`, `MESSAGES`, `MEETINGS`, `REVIEWS`) để đạt chuẩn 3NF.
  * Yêu cầu xuất sơ đồ ERD và từ điển dữ liệu sang định dạng Markdown chuẩn để commit lên GitHub.
* **Đầu ra đã sử dụng, sửa đổi hoặc loại bỏ:**
  * *Sử dụng:* Tách riêng 2 bảng `BOOKS` và `BOOK_POSTS` để tránh lặp dữ liệu đầu sách; định dạng bảng Data Dictionary và mã Mermaid ERD.
  * *Sửa đổi:* Rà soát và xóa dòng thuộc tính `status` bị lặp trong bảng `TRANSACTIONS`.
* **Cách kiểm chứng:** Đối chiếu trực tiếp với schema SQLite thực tế đang chạy trong `src/server.js` và chạy thử các truy vấn CRUD.
* **Hạn chế / Lỗi AI đã phát hiện:** Đôi khi AI sinh thêm các bảng/trường thuộc kiến trúc mục tiêu (PostgreSQL) chưa có trong schema SQLite MVP, cần lọc lại cho khớp mã nguồn.
* **Người chịu trách nhiệm cuối cùng:** 173820_n26_tv2 (BE/AI/Deploy).

---

### 2.3. Lập trình Backend, Tích hợp AI & Triển khai (Deployment)

* **Công cụ / Nhà cung cấp / Mô hình:** GitHub Copilot (GitHub/OpenAI), Google Gemini (Google), ChatGPT (OpenAI), Claude (Anthropic).
* **Thành viên & Thời điểm sử dụng:** 173820_n26_tv2 – Tuần 7 đến Tuần 15.
* **Nhiệm vụ được AI hỗ trợ:** Sinh mã khung REST API (`src/server.js`), xử lý xác thực/phân quyền (`RBAC`), tối ưu prompt cho Gemini API (OCR ảnh bìa & gợi ý đề cương) và hỗ trợ gỡ lỗi triển khai trên Render.
* **Mô tả prompt quan trọng:**
  * Gợi ý cấu trúc route Express, kiểm soát `Rate Limiting`, xác thực `Bearer Token` và xử lý giao dịch (`transaction`) trong `better-sqlite3`.
  * Tối ưu hóa prompt gửi tới mô hình thị giác/ngôn ngữ (Gemini) để ép kiểu kết quả JSON gồm: tên tài liệu, tác giả, môn học, loại tài liệu, tình trạng.
  * Hỗ trợ viết tài liệu kiến trúc C4 (C1, C2) khớp với mã nguồn đang chạy trên Render.
* **Đầu ra đã sử dụng, sửa đổi hoặc loại bỏ:**
  * *Sử dụng:* Cấu trúc hàm bất đồng bộ (`async/await`), khung xử lý lỗi HTTP chuẩn (`400/401/403/404/409/429/502/503`) và cấu trúc JSON đầu ra cho AI OCR.
  * *Sửa đổi:* Tinh chỉnh ngưỡng lọc kết quả gợi ý sách, thêm cơ chế fallback nhập tay khi thiếu `GEMINI_API_KEY` và đảm bảo không gửi mật khẩu/token tới dịch vụ AI bên ngoài.
  * *Loại bỏ:* Không áp dụng kiến trúc Microservices/Redis/RabbitMQ trong bản MVP để đảm bảo khả thi trong 15 tuần trên gói miễn phí Render.
* **Cách kiểm chứng:** Chạy bộ 35 kiểm thử API tự động (`npm test` → `35/35 Pass`), đo hiệu năng P95 trên 5 endpoint và kiểm tra bảo mật cơ bản (`T01`–`T06`).
* **Hạn chế / Lỗi AI đã phát hiện:** Một số gợi ý code ban đầu chưa xử lý trường hợp ổ đĩa tạm (ephemeral disk) và trạng thái ngủ đông (spin-down) của Render Free, cần thành viên tự phân tích và ghi nhận rõ vào hạn chế hệ thống.
* **Người chịu trách nhiệm cuối cùng:** 173820_n26_tv2 (BE/AI/Deploy).

---

### 2.4. Thiết kế Giao diện Frontend, CSS & Dữ liệu kiểm thử mẫu

* **Công cụ / Nhà cung cấp / Mô hình:** ChatGPT (OpenAI), GitHub Copilot (GitHub/OpenAI), Google Gemini (Google).
* **Thành viên & Thời điểm sử dụng:** 173820_n26_tv3 – Tuần 4 đến Tuần 14.
* **Nhiệm vụ được AI hỗ trợ:** Thiết kế bảng màu UI/UX, sinh mã giao diện HTML/CSS (Light/Dark mode, Responsive), viết hàm gọi `fetch()` phía client và sinh dữ liệu mẫu (synthetic data) phục vụ kiểm thử.
* **Mô tả prompt quan trọng:**
  * Đề xuất bảng màu và bố cục CSS hiện đại cho nền tảng web sinh viên (`public/index.html`, `public/styles.css`, `public/theme.css`).
  * Hỗ trợ viết logic xử lý sự kiện DOM và trạng thái tải (`loading state`) khi gọi API AI OCR/gợi ý trong `public/app.js`.
  * Sinh danh sách dữ liệu giáo trình mẫu (Giải tích 3, Lý thuyết mạch, Tin học đại cương...) để kiểm thử tìm kiếm và lọc.
* **Đầu ra đã sử dụng, sửa đổi hoặc loại bỏ:**
  * *Sử dụng:* Bảng màu nền tảng, khung layout CSS Grid/Flexbox, bộ dữ liệu giáo trình mẫu.
  * *Sửa đổi:* Sửa lỗi tràn khung giao diện trên màn hình điện thoại nhỏ, bổ sung ràng buộc kiểm tra dữ liệu rỗng phía client trước khi gửi request.
* **Cách kiểm chứng:** Kiểm thử thủ công trên trình duyệt Desktop/Mobile và phối hợp chạy kiểm thử chéo các kịch bản người dùng.
* **Hạn chế / Lỗi AI đã phát hiện:** Code CSS do AI sinh ban đầu bị vỡ/tràn khung trên màn hình nhỏ và thiếu validation dữ liệu rỗng ở phía client.
* **Người chịu trách nhiệm cuối cùng:** 173820_n26_tv3 (FE/Tester).

---

## 3. Bảng tổng hợp mức độ hỗ trợ và kiểm soát chất lượng AI

| Hạng mục công việc | Công cụ AI hỗ trợ | Mức độ hỗ trợ ước tính | Hình thức kiểm chứng | Người chịu trách nhiệm |
| :--- | :--- | :---: | :--- | :--- |
| Khảo sát, User Stories & BDD | Gemini, ChatGPT, Claude | ~30% | Đối chiếu khảo sát thực tế & tiêu chí INVEST | 173820_n26_tv1 |
| Thiết kế CSDL (ERD, Data Dictionary) | Gemini, Claude | ~25% | Đối chiếu schema thực tế & chạy truy vấn SQL | 173820_n26_tv2 |
| Lập trình Backend & Tích hợp AI | GitHub Copilot, Gemini, Claude | ~35% | `npm test` (35/35 Pass), đo P95 & rà bảo mật | 173820_n26_tv2 |
| Lập trình Giao diện Frontend & CSS | ChatGPT, GitHub Copilot | ~35% | Kiểm thử thủ công trên Desktop/Mobile | 173820_n26_tv3 |
| Sinh dữ liệu mẫu & Kịch bản kiểm thử | ChatGPT, Gemini | ~40% | Thực thi kiểm thử chéo các Test Case | 173820_n26_tv3 |
| Biên tập Báo cáo, Slide & `HUONG_DAN_SU_DUNG` | Gemini, ChatGPT | ~20% | Đọc duyệt chéo 3 thành viên, khớp mã nguồn | Cả nhóm |
