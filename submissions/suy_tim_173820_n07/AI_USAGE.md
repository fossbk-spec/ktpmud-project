# KHAI BÁO SỬ DỤNG TRÍ TUỆ NHÂN TẠO (AI USAGE) — NHÓM N07 (CARDIOCARE)

- **Mã lớp:** `173820`
- **Mã nhóm:** `173820_n07` (Case Study `CS-2` — `suy_tim`)
- **Thành viên (mã ẩn danh):** `173820_N07_01`, `173820_N07_02`, `173820_N07_03`
- **Phiên bản hệ thống:** CardioCare v1.0
- **Tài liệu đánh giá chi tiết liên quan:** [`report/AI_EVALUATION_REPORT.md`](./report/AI_EVALUATION_REPORT.md)

---

## 1. Mục đích và nguyên tắc sử dụng AI

Trong quá trình thực hiện đồ án **CardioCare — Hệ thống quản lý bệnh nhân suy tim**, nhóm N07 sử dụng các công cụ trí tuệ nhân tạo (AI) với vai trò **trợ lý hỗ trợ kỹ thuật và biên tập tài liệu**, tuyệt đối không thay thế vai trò phân tích, thiết kế, lập trình, kiểm thử và chịu trách nhiệm của thành viên nhóm.

Mọi nội dung do AI đề xuất đều được thành viên nhóm trực tiếp đọc hiểu, đối chiếu với mã nguồn thực tế, chạy thử nghiệm và tự chịu trách nhiệm trước khi đưa vào sản phẩm hoặc báo cáo.

## 2. Danh sách công cụ AI đã sử dụng

| STT | Công cụ AI | Phiên bản / Nhóm | Phạm vi sử dụng chính |
| :---: | :--- | :--- | :--- |
| 1 | **Google Gemini (Gemini Pro)** | Mô hình ngôn ngữ lớn (LLM) | Gợi ý cấu trúc mã nguồn Frontend/Backend (React, TypeScript, FastAPI, SQLAlchemy), hỗ trợ phân tích lỗi (debug/fix bug), tham khảo thiết kế CSDL PostgreSQL và gợi ý kịch bản kiểm thử (`pytest`). |
| 2 | **ChatGPT** | Mô hình ngôn ngữ lớn (LLM) | Hỗ trợ tổ chức bố cục tài liệu kỹ thuật, rà soát văn phong/chính tả, giải thích thuật ngữ chuyên môn, định dạng bảng biểu và biên tập báo cáo LaTeX/Markdown. |

## 3. Bảng tổng hợp các hạng mục có sự hỗ trợ của AI

| STT | Hạng mục công việc | Công cụ AI | Mức độ hỗ trợ của AI | Cách thành viên kiểm chứng |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Lập trình & gỡ lỗi Frontend/Backend (`src/`) | Gemini Pro | Gợi ý đoạn mã React/Tailwind/FastAPI, giải thích thông báo lỗi, đề xuất hướng sửa lỗi | Chạy thực tế trên môi trường local & Vercel, kiểm tra hành vi từng màn hình và API |
| 2 | Tham khảo thiết kế cơ sở dữ liệu (PostgreSQL) | Gemini Pro | Đề xuất cấu trúc bảng, khóa ngoại và ràng buộc kiểm tra dữ liệu | Đối chiếu với SRS, ERD (`04_ERD.md`) và `models.py` thực tế |
| 3 | Kiểm thử chức năng & kiểm thử đơn vị | Gemini Pro | Gợi ý trường hợp kiểm thử (test case) và cú pháp kiểm thử `pytest` | Thành viên trực tiếp chạy 15 test case thủ công (`Test_report_v1.md`) và chạy `pytest`, chụp ảnh minh chứng thật |
| 4 | Rà soát bảo mật & tài liệu kỹ thuật | ChatGPT, Gemini Pro | Gợi ý danh mục rà soát bảo mật cơ bản (JWT, bcrypt, RBAC, LocalStorage) | Đối chiếu từng dòng mã trong `auth.py`, `main.py`, `cadiocareStorage.ts` (`SECURITY_REPORT.md`) |
| 5 | Định dạng báo cáo LaTeX, Slide, Poster & tài liệu Markdown | ChatGPT, Gemini Pro | Gợi ý bố cục trình bày, căn chỉnh bảng biểu, kiểm tra lỗi chính tả và tính nhất quán số liệu | Đối chiếu từng số liệu kiểm thử (15/15 Pass) và khảo sát ($N = 26$) với dữ liệu gốc của nhóm |
| 6 | Trả lời phản biện & rà soát hồ sơ PR #98 | ChatGPT, Gemini Pro | Hỗ trợ lập bảng đối chiếu mốc thời gian video demo với mục báo cáo và kiểm tra cấu trúc PR | Xem trực tiếp video demo (`04:24`), chạy `validate_submission.py` và rà soát thủ công từng file |

## 4. Phần do thành viên nhóm tự thực hiện và quyết định hoàn toàn

- Xác định bài toán, khảo sát quy trình khám chữa bệnh suy tim theo hướng dẫn Bộ Y tế (`1875/QĐ-BYT`) và chốt phạm vi MVP.
- Thiết kế các sơ đồ nghiệp vụ và kiến trúc (BPC, Use Case, C4, UML, ERD) phù hợp với phạm vi đồ án.
- Tích hợp, triển khai thực tế ứng dụng lên Vercel, quay video demo đầu–cuối (`04:24`) xuyên suốt 3 vai trò Admin → Bệnh nhân → Bác sĩ.
- Thu thập và tổng hợp khảo sát người dùng thực tế ($N = 26$: $15$ bệnh nhân, $11$ bác sĩ), thực hiện kiểm thử chức năng (15/15 Pass) và review chéo với các nhóm N12, N27.
- Quyết định cuối cùng về toàn bộ mã nguồn, nội dung báo cáo và chịu trách nhiệm trước hội đồng bảo vệ.

## 5. Quy trình kiểm chứng đầu ra của AI (6 bước)

1. Xác định rõ vấn đề kỹ thuật hoặc yêu cầu biên tập cần hỗ trợ.
2. Cung cấp ngữ cảnh phù hợp (đã loại bỏ thông tin nhạy cảm) cho công cụ AI tương ứng.
3. Đọc kỹ giải thích, mã nguồn hoặc đoạn văn bản do AI đề xuất.
4. Đối chiếu chặt chẽ với yêu cầu đề tài, kiến trúc hiện tại của CardioCare và mã nguồn trên PR #98.
5. Chạy thử nghiệm thực tế (build, chạy web/API, chạy test, kiểm tra hiển thị PDF/slide).
6. Chỉ chấp nhận sau khi đã xác minh chính xác; tự chỉnh sửa hoặc loại bỏ nếu không khớp thực tế hệ thống.

## 6. Dữ liệu đã đưa vào AI và cam kết bảo mật (Zero PII/PHI)

- **Dữ liệu đã sử dụng khi hỏi AI:** Chỉ sử dụng mô tả nghiệp vụ chung, đoạn mã kỹ thuật, thông báo lỗi, cấu trúc bảng và dữ liệu tổng hợp giả lập (*Synthetic Data*).
- **Tuyệt đối KHÔNG đưa vào AI:**
  - Không đưa hồ sơ bệnh án thật hoặc thông tin định danh cá nhân của bệnh nhân (tuân thủ tuyệt đối nguyên tắc **Zero PII/PHI**).
  - Không đưa mật khẩu thật, khóa bí mật (API key, JWT secret, chuỗi kết nối DB thực tế) hoặc tệp `.env`.
  - Không đưa MSSV hay email cá nhân của thành viên lên kho lưu trữ công khai.

## 7. Hạn chế, rủi ro ghi nhận và biện pháp kiểm soát

| Rủi ro khi dùng AI | Biện pháp kiểm soát của nhóm |
| :--- | :--- |
| AI sinh mã chưa tương thích phiên bản thư viện hoặc cấu trúc dự án | Luôn kiểm tra dependency, chạy thử cục bộ và sửa trực tiếp trên mã nguồn |
| AI có thể suy diễn chức năng chưa triển khai (ví dụ AI-CDSS 4 mô hình) | Tách bạch rõ ràng **Kiến trúc đã triển khai v1.0** và **Kiến trúc mục tiêu** trong báo cáo & `README.md` |
| Văn phong hoặc số liệu báo cáo bị sai lệch so với bằng chứng thực tế | Đối chiếu bắt buộc từng con số với `Test_report_v1.md`, bảng khảo sát ($N = 26$) và video demo |
| Nguy cơ lộ thông tin cấu hình hoặc dữ liệu nhạy cảm | Kiểm tra thủ công trước khi gửi prompt và chạy `scripts/validate_submission.py` trước khi commit |

## 8. Phân công rà soát và cam kết liêm chính học thuật

- `173820_N07_01`: Rà soát mã nguồn Frontend/Backend, triển khai demo và kiểm chứng các đoạn mã có tham khảo AI.
- `173820_N07_02`: Rà soát tài liệu SRS, C4, UML, ERD, nội dung khảo sát người dùng và tính nhất quán báo cáo.
- `173820_N07_03`: Rà soát báo cáo kiểm thử (`Test_report_v1.md`), `SECURITY_REPORT.md`, `AI_EVALUATION_REPORT.md`, `AI_USAGE.md` và đóng gói PR #98.

**Cam kết:** Nhóm 07 cam đoan việc khai báo sử dụng AI trên đây là đầy đủ, trung thực và phản ánh đúng quá trình thực hiện đồ án; từng thành viên đều hiểu rõ và có khả năng giải trình phần công việc của mình.
