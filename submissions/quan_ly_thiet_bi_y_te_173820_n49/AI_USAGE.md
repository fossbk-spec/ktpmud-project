# Khai Báo Sử Dụng Công Cụ AI (`AI_USAGE.md`) — Nhóm `173820_n49`

- **Mã nhóm:** `173820_n49` (`173820_n49_tv1`, `173820_n49_tv2`, `173820_n49_tv3`)
- **Đề tài / Case study:** CS-9 — Hệ thống Quản lý Thiết bị Y tế (`quan_ly_thiet_bi_y_te` / MEMS)
- **Ngày cập nhật:** 2026-12-20
- **Nguyên tắc quyền riêng tư:** Bản khai này sử dụng mã thành viên ẩn danh (`173820_n49_tv1..3`) theo quy định repo công khai; không chứa họ tên thật, MSSV, email cá nhân, mật khẩu, khóa API hay dữ liệu bệnh nhân thật (**Zero PII/PHI**).

---

## 1. Danh sách công cụ AI đã sử dụng

| Mã | Tên công cụ | Nhà cung cấp | Mô hình / Phiên bản | Thành viên sử dụng | Thời điểm sử dụng |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **AI-01** | ChatGPT (Web) | OpenAI | GPT-4o / GPT-4 (bản web) | `173820_n49_tv1`, `173820_n49_tv2` | 09/2026 – 11/2026 *(Tuần 3 – Tuần 11)* |
| **AI-02** | Google Gemini (Web) | Google | Gemini (bản web) | `173820_n49_tv1`, `173820_n49_tv2` | 10/2026 – 12/2026 *(Tuần 6 – Tuần 13)* |
| **AI-03** | Google Antigravity (AI Coding Agent trong IDE) | Google | Mô hình dòng Gemini trong Antigravity | `173820_n49_tv1`, `173820_n49_tv3` | 12/2026 *(Tuần 13 – Tuần 14, đặc biệt ngày 20/12/2026)* |

---

## 2. Nhật ký chi tiết nhiệm vụ được AI hỗ trợ

### 2.1. Phân tích yêu cầu, thiết kế hệ thống & viết tài liệu SRS

- **Công cụ:** `AI-01` (ChatGPT), `AI-02` (Google Gemini)
- **Thành viên & thời điểm:** `173820_n49_tv1`, `173820_n49_tv2` (09/2026 – 11/2026)
- **Nhiệm vụ được hỗ trợ:** Phân tích nghiệp vụ, thiết kế cấu trúc tài liệu, viết tài liệu (`report/SRS_v1.0.md`, dàn ý `report/BaoCao_QuanLyThietBiYTe_N49.docx`, mô hình dữ liệu 3NF 6 bảng và sơ đồ C4).
- **Mô tả prompt quan trọng (đã loại bỏ dữ liệu nhạy cảm):**
  - *"Hãy đề xuất khung tài liệu SRS theo chuẩn IEEE 830 cho Hệ thống Quản lý Thiết bị Y tế bệnh viện (CS-9) với 3 vai trò Admin, Kỹ thuật viên, Cán bộ y tế; chỉ rõ yêu cầu chức năng (FR), phi chức năng (NFR) và máy trạng thái vòng đời thiết bị."*
  - *"Kiểm tra chuẩn hóa 3NF cho lược đồ 6 bảng (`users`, `departments`, `equipment_categories`, `equipments`, `maintenance_logs`, `documents`) và gợi ý ràng buộc khóa ngoại, chỉ mục để chống trùng Serial Number."*
- **Đầu ra sử dụng / sửa đổi / loại bỏ:**
  - **Đã sử dụng:** Khung đề mục SRS chuẩn IEEE 830, bảng tổng hợp FR/NFR, cấu trúc bảng ERD 3NF cơ bản.
  - **Đã sửa đổi:** Biên tập lại thuật ngữ tiếng Việt chuyên ngành bệnh viện (kiểm định, kiểm xạ, thanh lý, khấu hao), tinh chỉnh luồng báo sự cố tự động chuyển trạng thái thiết bị sang `BROKEN` và bổ sung ràng buộc chống chuyển ngược trạng thái sau khi thanh lý (`LIQUIDATED`).
  - **Đã loại bỏ:** Các đoạn AI sinh nhầm ngữ cảnh đặt lịch khám bệnh / hồ sơ bệnh án điện tử (EMR) không thuộc phạm vi CS-9 và các câu văn mang giọng hội thoại trợ lý.
- **Cách nhóm kiểm chứng:** Đối chiếu trực tiếp với đề bài CS-9, góp ý của giảng viên (`feedback/quan_ly_thiet_bi_y_te_nhom49.md`), ma trận truy vết yêu cầu (RTM) và rà soát phản biện chéo giữa `173820_n49_tv1` và `173820_n49_tv2`.
- **Người chịu trách nhiệm cuối cùng:** `173820_n49_tv1` (SRS & nghiệp vụ), `173820_n49_tv2` (CSDL & kiến trúc).

---

### 2.2. Thiết kế kịch bản kiểm thử, ma trận RTM & đánh giá bảo mật

- **Công cụ:** `AI-01` (ChatGPT), `AI-02` (Google Gemini), `AI-03` (Google Antigravity)
- **Thành viên & thời điểm:** `173820_n49_tv2`, `173820_n49_tv3` (11/2026 – 12/2026)
- **Nhiệm vụ được hỗ trợ:** Kiểm thử & viết tài liệu (`report/TEST_REPORT.md`, `report/SECURITY_AND_AI_EVALUATION.md`), gợi ý kịch bản BDD Gherkin, khung Unit Test (JUnit 5 + Mockito), E2E (Cypress) và đối chiếu checklist OWASP Top 10.
- **Mô tả prompt quan trọng:**
  - *"Từ danh sách FR/NFR trong `SRS_v1.0.md`, hãy lập Ma trận truy vết yêu cầu (RTM) và đề xuất bộ test case bao gồm cả luồng chính và các trường hợp biên (trùng Serial Number, phân quyền 403, upload file sai định dạng/quá 10MB, cập nhật đồng thời)."*
  - *"Đối chiếu kiến trúc hệ thống quản lý thiết bị y tế với OWASP Top 10 và quy tắc Zero PII/PHI cho repo công khai."*
- **Đầu ra sử dụng / sửa đổi / loại bỏ:**
  - **Đã sử dụng:** Cấu trúc bảng test case, ma trận RTM, danh mục đối chiếu OWASP Top 10 (`A01`, `A02`, `A03`, `A04`, `A05`, `A09`).
  - **Đã sửa đổi:** Bổ sung mã định danh test case khớp 1-1 với từng yêu cầu (`TC-EQ-*`, `TC-SEC-*`), điều chỉnh ngưỡng kích thước tệp đính kèm (≤ 10MB) và cơ chế Optimistic Locking (`@Version`).
  - **Đã loại bỏ:** Một số test case giả định tích hợp thiết bị phần cứng IoT thật hoặc thanh toán viện phí ngoài phạm vi MVP.
- **Cách nhóm kiểm chứng:** Đối chiếu chéo từng dòng RTM với `SRS_v1.0.md`, phản biện nội bộ nhóm về các ca lỗi bảo mật/đồng thời và kiểm tra độ phủ yêu cầu 100%.
- **Người chịu trách nhiệm cuối cùng:** `173820_n49_tv2` (Test Report & RTM), `173820_n49_tv3` (Bảo mật & QA).

---

### 2.3. Sinh mã & hoàn thiện ứng dụng web prototype MEMS + tài liệu hướng dẫn sử dụng

- **Công cụ:** `AI-03` (Google Antigravity)
- **Thành viên & thời điểm:** `173820_n49_tv1`, `173820_n49_tv3` (12/2026, cập nhật ngày 20/12/2026)
- **Nhiệm vụ được hỗ trợ:** Sinh mã, thiết kế giao diện web prototype (`MEMS-Healthcare-Management`: Node.js + Express + MySQL + giao diện HTML/Tailwind/Chart.js), tối ưu luồng nghiệp vụ phân quyền 4 vai trò (Giám đốc, Nhân viên Quản lý, Kỹ sư Y sinh, Bác sĩ), đồng bộ thời gian thực qua SSE và biên soạn tài liệu hướng dẫn sử dụng web cho người dùng cuối.
- **Mô tả prompt quan trọng:**
  - *"Xây dựng giao diện và API backend cho hệ thống quản lý thiết bị y tế MEMS với phân quyền 4 vai trò (ẩn chi phí với các vai trò ngoài Giám đốc), quản lý vòng đời thiết bị (điều chuyển, mượn/trả, thanh lý), bảng bảo trì Kanban, bảo dưỡng định kỳ 01A/01B/02, kiểm định/giấy phép, kho vật tư, kiểm kê định kỳ, nhập CSV có Dry-Run và giám sát kho lạnh chuẩn GSP."*
  - *"Soạn bản hướng dẫn sử dụng web MEMS chi tiết từng bước dành cho người dùng cuối tại bệnh viện (không chứa nội dung lập trình/cài đặt kỹ thuật)."*
- **Đầu ra sử dụng / sửa đổi / loại bỏ:**
  - **Đã sử dụng:** Cấu trúc REST API (`server.js`, `routes_extended.js`), lược đồ MySQL khởi tạo tự động (`database.sql`), giao diện SPA (`public/index.html`, `public/extended.js`), và bản hướng dẫn sử dụng web cho 4 vai trò.
  - **Đã sửa đổi:** Tinh chỉnh lại bản hướng dẫn sử dụng sau khi phản hồi bỏ toàn bộ phần hướng dẫn cài đặt server/CSDL để tập trung 100% vào thao tác của người dùng cuối; kiểm tra lại quyền ẩn giá tiền và các nút thao tác theo từng vai trò.
  - **Đã loại bỏ:** Bản hướng dẫn pha trộn nội dung lập trình/triển khai kỹ thuật ở lần sinh đầu tiên; bỏ dữ liệu mô phỏng phần cứng cảm biến không phù hợp để chuyển sang quản lý kho lạnh GSP thực tế theo ca trực.
- **Cách nhóm kiểm chứng:** Chạy thử trực tiếp ứng dụng web trên trình duyệt với từng tài khoản vai trò khác nhau (`DIRECTOR`, `MANAGER`, `ENGINEER`, `DOCTOR`), kiểm tra luồng báo hỏng → Kanban → nghiệm thu, kiểm tra ẩn chi phí ở cả giao diện lẫn phản hồi API, rà soát code thủ công trước khi dùng demo.
- **Người chịu trách nhiệm cuối cùng:** `173820_n49_tv1` (nghiệp vụ & demo sản phẩm), `173820_n49_tv3` (giao diện, hướng dẫn sử dụng & kiểm thử luồng).

---

### 2.4. Chuẩn hóa thư mục nộp bài, ẩn danh PII/PHI & kiểm tra CI

- **Công cụ:** `AI-03` (Google Antigravity)
- **Thành viên & thời điểm:** `173820_n49_tv3` (12/2026, cập nhật ngày 20/12/2026)
- **Nhiệm vụ được hỗ trợ:** Chuẩn hóa cấu trúc thư mục nộp bài theo `CONTRIBUTING.md`, rà soát ẩn danh thông tin cá nhân trong tài liệu `.md`/`.docx`/`.pptx` (kể cả metadata XML), tối ưu dung lượng slide < 10MB, và chạy kiểm tra tự động bằng `scripts/validate_submission.py`.
- **Mô tả prompt quan trọng:**
  - *"Kiểm tra toàn bộ thư mục `submissions/quan_ly_thiet_bi_y_te_173820_n49` theo `CONTRIBUTING.md` và `scripts/validate_submission.py`, đảm bảo không còn thông tin cá nhân (họ tên, MSSV, email, link OneDrive cá nhân) và dung lượng file dưới 10MB."*
  - *"Cập nhật `AI_USAGE.md` đầy đủ 8 hạng mục khai báo bắt buộc theo Mục VII."*
- **Đầu ra sử dụng / sửa đổi / loại bỏ:**
  - **Đã sử dụng:** Cấu trúc `submission.json`, `README.md` đủ 6 mục bắt buộc, `DEMO_VIDEO.md`, và bản `AI_USAGE.md` chuẩn hóa theo 8 yêu cầu.
  - **Đã sửa đổi:** Đối chiếu lại từng mục trong `AI_USAGE.md` với tiến độ và sản phẩm thực tế của nhóm, đảm bảo tách riêng bảng đối chiếu họ tên/MSSV để nộp trên MS Teams Assignment thay vì đưa lên GitHub.
  - **Đã loại bỏ:** Mọi đường dẫn OneDrive cá nhân chứa email/MSSV và metadata tác giả trong tệp Office.
- **Cách nhóm kiểm chứng:** Chạy lệnh `python scripts/validate_submission.py submissions/quan_ly_thiet_bi_y_te_173820_n49` (kết quả `[PASSED]`), kiểm tra `git diff` và rà soát toàn bộ tệp trước khi mở Pull Request.
- **Người chịu trách nhiệm cuối cùng:** `173820_n49_tv3`.

---

## 3. Hạn chế và lỗi của AI đã phát hiện trong quá trình làm việc

1. **Lệch miền nghiệp vụ (Context / Domain Drift):** Ở một số câu trả lời ban đầu, AI trộn lẫn nghiệp vụ của hệ thống đặt lịch khám bệnh hoặc hồ sơ bệnh án điện tử (EMR) vào đề tài quản lý thiết bị y tế (CS-9). Nhóm đã phát hiện và loại bỏ toàn bộ nội dung ngoài phạm vi.
2. **Giọng văn hội thoại lẫn vào tài liệu kỹ thuật:** Một số đoạn mô tả CSDL 3NF và SRS ban đầu vẫn còn lời dẫn trò chuyện ("Mô hình mình thiết kế cho bạn..."). Nhóm đã biên tập lại theo chuẩn văn phong báo cáo kỹ thuật.
3. **Thiếu trường hợp biên (Edge Cases) trong kiểm thử:** AI thường sinh chủ yếu kịch bản luồng thành công (*happy path*). Nhóm phải chủ động bổ sung các kịch bản phủ định và trường hợp biên: trùng Serial Number, truy cập trái phép HTTP 403, tải tệp `.exe` / vượt 10MB, và tranh chấp cập nhật trạng thái đồng thời.
4. **Nhầm đối tượng người đọc khi viết tài liệu:** Khi được yêu cầu viết hướng dẫn cho ứng dụng web, bản đầu tiên do AI sinh bị nặng về hướng dẫn cài đặt lập trình (`npm`, `.env`, API, bảng MySQL) thay vì hướng dẫn thao tác cho người dùng bệnh viện. Nhóm đã yêu cầu viết lại hoàn toàn theo góc nhìn người dùng cuối.
5. **Không tự nhận biết ngữ cảnh riêng tư của tệp nhị phân:** AI không tự động loại bỏ thông tin tác giả ẩn trong metadata XML của `.docx`/`.pptx` hoặc link chia sẻ cá nhân nếu không được nhắc kiểm tra rõ ràng; nhóm phải trực tiếp yêu cầu quét và tự kiểm chứng lại.

---

## 4. Tổng hợp phân công chịu trách nhiệm cuối cùng

| Hạng mục / Sản phẩm | Thành viên chịu trách nhiệm cuối cùng |
| :--- | :---: |
| Đặc tả yêu cầu (`report/SRS_v1.0.md`), báo cáo tổng hợp (`report/BaoCao_QuanLyThietBiYTe_N49.docx`), nghiệp vụ & demo sản phẩm | `173820_n49_tv1` |
| Thiết kế kiến trúc, CSDL 3NF, kế hoạch/báo cáo kiểm thử & Ma trận RTM (`report/TEST_REPORT.md`) | `173820_n49_tv2` |
| Giao diện & hướng dẫn sử dụng web, đánh giá bảo mật (`report/SECURITY_AND_AI_EVALUATION.md`), ẩn danh PII, slide (`slides/Slide_QuanLyThietBiYTe_N49.pptx`), kiểm tra CI & nộp PR (`AI_USAGE.md`, `README.md`, `submission.json`) | `173820_n49_tv3` |

---

## 5. Cam kết liêm chính học thuật

Tất cả thành viên nhóm `173820_n49` xác nhận đã khai báo trung thực phạm vi sử dụng AI, tự kiểm chứng toàn bộ tài liệu, mã nguồn và kịch bản kiểm thử trong bài nộp, hiểu rõ mọi quyết định thiết kế và sẵn sàng giải trình trực tiếp trước giảng viên khi bảo vệ đồ án.
