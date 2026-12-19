# Báo cáo review chéo: Nhóm 07 (`173820_n07`, CS-2 Suy tim, CardioCare)

- **Nhóm thực hiện review:** Nhóm 12 (`173820_n12`, CS-2 Suy tim, CRE-HINT)
- **Nhóm được review:** Nhóm 07 (`173820_n07`), sản phẩm CardioCare
- **Đối tượng kiểm tra:** [PR #98](https://github.com/fossbk-spec/ktpmud-project/pull/98), thư mục `submissions/suy_tim_173820_n07/`, commit `370bd65` (19/12/2026)
- **Ngày review:** 19/12/2026
- **Phương pháp:** đọc tài liệu trong `report/`, đọc mã nguồn trong `src/`, đối chiếu tài liệu với mã nguồn theo 10 câu và mục hồ sơ của đề *Đánh giá cuối kỳ đồ án v2.0.0*. Nhóm 12 chưa chạy thử bản deploy và chưa chạy lại test, nên các nhận xét dưới đây dựa trên nội dung tĩnh của PR. Mọi đường dẫn tính từ `submissions/suy_tim_173820_n07/`.

---

## 1. Điểm mạnh ghi nhận

1. **Bộ tài liệu SDLC có đủ khung.** `report/Technical_document/` có 8 tài liệu đánh số theo đúng trình tự đề yêu cầu: charter, backlog và acceptance criteria (`01_...`), SRS và RTM (`02_...`), C4 và UML (`03_...`), ERD và data dictionary (`04_...`), API (`05_...`), test và coverage (`06_...`), đánh giá kết quả (`07_...`), README, demo, phân công, AI (`08_...`). Người chấm dễ tìm.
2. **Tự đánh giá trung thực.** Đây là điểm nhóm 12 đánh giá cao nhất. Nhóm 07 tự nêu rõ: chưa có CI và lịch sử commit cộng tác (`06_Test-report_.md` mục 6.2), chưa có khảo sát người dùng và không dùng dữ liệu giả định thay thế (`07_Bao-cao-danh-gia.md` mục 7.2.1), API sinh hiệu và cảnh báo đang dùng bộ nhớ giả lập chứ chưa ghi PostgreSQL (`05_API.md` mục 5.3), backend chưa xác minh token đồng nhất (`report/SECURITY_REPORT.md` mục 4.1, 4.2), chưa có Alembic (`04_ERD.md` mục 4.3), không có khóa ngoại (`04_ERD.md` mục 1.1). Cách viết này đúng tinh thần "không che giấu nợ kỹ thuật" của câu 3 và câu 10.
3. **ERD và data dictionary khớp với model.** Bốn bảng và kiểu dữ liệu trong `04_ERD.md` mục 2 khớp từng cột với `src/cadiocare-backend/models.py`. Nhóm còn vẽ riêng sơ đồ "liên kết nghiệp vụ" bằng nét đứt để phân biệt với khóa ngoại vật lý, rất rõ ràng.
4. **Validation đầu vào sinh hiệu cụ thể.** `VitalSignCreate` trong `src/cadiocare-backend/main.py` (khoảng dòng 824–831) ràng buộc cân nặng, huyết áp, nhịp tim, mức phù bằng `Field(gt/ge/lt/le)`; `05_API.md` mục 5.3 mô tả đúng các ngưỡng này.
5. **Sơ đồ tuần tự gắn với mã thật.** `03_C4_UML.md` mục 3.1 và 3.2 nêu đúng tên hàm `pushVitalAndAlertToStorage()`, `acknowledgeAlertInStorage()` và khóa `cadiocare_5_1_vitals` có trong `src/cadiocare-frontend/src/utils/cadiocareStorage.ts`, không mô tả chung chung.
6. **Khai báo AI có phân công cụ theo nhiệm vụ** (Gemini cho mã nguồn, ChatGPT cho tài liệu) trong `report/AI_EVALUATION_REPORT.md` mục 2.1 và có mục hạn chế, rủi ro (mục 6).

---

## 2. Góp ý ưu tiên trước hạn nộp 23:59 20/12

### 2.1. Rà soát thông tin bí mật và cá nhân trong repo công khai

Đây là góp ý nhóm 12 mong nhóm 07 ưu tiên nhất, vì đề mục VIII.1 yêu cầu không commit credential, MSSV, họ tên lên repo công khai, và mục "Hồ sơ" có 3 điểm cho tiêu chí này. Các chỉnh sửa đều nhanh.

| Vị trí | Hiện trạng | Đề xuất |
|---|---|---|
| `src/cadiocare-backend/database.py` dòng 16 | Chuỗi kết nối PostgreSQL mặc định có mật khẩu thật, và mật khẩu này trùng với mật khẩu ba tài khoản demo trong `README.md` dòng 83, 89, 95 | Đọc `DATABASE_URL` từ biến môi trường, thêm `.env.example` không chứa giá trị thật; nên đổi mật khẩu DB và các tài khoản dùng chung mật khẩu này, vì lịch sử Git vẫn giữ bản cũ |
| `src/cadiocare-backend/auth.py` dòng 9 | `SECRET_KEY` của JWT viết cứng trong mã | Đọc từ biến môi trường để khóa ký token không nằm trong mã nguồn |
| `submission.json`, `08_README_Demo_AI-Usage.md` mục 8.3 | Có MSSV và họ tên thành viên; hai dòng đang trùng một MSSV (có lẽ do gõ nhầm) | Thay bằng mã ẩn danh (ví dụ `N07-TV1..3`), chuyển họ tên và MSSV sang bản PDF nộp Teams |
| Tên file trong `report/report/` và `slides/` | Tên file chứa họ tên có dấu và khoảng trắng | Đổi thành tên không dấu, không họ tên, ví dụ `report/bao_cao_cuoi_ky_n07.pdf`, `slides/slide_bao_ve_n07.pptx` |
| `README.md` mục 4 | Tên đăng nhập tài khoản demo trông giống họ tên thật của một thành viên | Dùng tên tài khoản trung tính như `demo_patient`, `demo_doctor`, `demo_admin` |

### 2.2. Bổ sung kiểm tra quyền ở backend

Nhóm đã tự nhận diện đúng điểm này trong `SECURITY_REPORT.md` mục 4.1, 4.2. Nhóm 12 xin bổ sung vài vị trí cụ thể để nhóm dễ sửa: hiện trong `src/cadiocare-backend/main.py` các endpoint chưa dùng dependency xác minh JWT (chưa có `get_current_user` hay `jwt.decode`), nên:

- `GET /api/admin/users` (dòng 269–271): có thể gọi được khi chưa đăng nhập.
- `POST /api/admin/users/reset-password` và `/api/admin/users/{user_id}/reset-password` (dòng 412–432): chưa yêu cầu quyền admin trước khi đặt lại mật khẩu.
- `PATCH /api/admin/users/{username}/status` (dòng 440–448): tương tự, chưa kiểm tra vai trò.
- `CORSMiddleware` cho phép `allow_origins=["*"]` (dòng 65).
- `auth.py` dòng 34–35 có nhánh dự phòng so sánh mật khẩu dạng chuỗi thường khi `bcrypt.checkpw` lỗi; nên bỏ nhánh này sau khi dữ liệu đã băm hết.

**Gợi ý:** viết một dependency `get_current_user` giải mã JWT và một `require_role("ADMIN")`, gắn vào các route `/api/admin/*`, `/api/patients`, `/api/medical-templates`; bỏ nhánh so sánh plaintext; giới hạn CORS về domain frontend. Thêm 2 test API: gọi không token phải trả 401, gọi bằng token PATIENT vào route admin phải trả 403. Hai test này cũng là minh chứng tốt cho câu 8 và câu 9.

### 2.3. Cho test chạy trên mã nguồn thật

- `src/cadiocare-backend/test_kpis.py` tự tạo một `FastAPI()` giả lập ngay trong file test (dòng 7 trở đi) và không import `main.py`. Ý tưởng test KPI (dòng 89, 115, 129) rất hay, nhưng vì chạy trên app giả lập nên chưa thể hiện được hành vi của CardioCare.
- `06_Test-report_.md` mục 6.4.3 ghi Statement Coverage 85% (349/411) nhưng không đính kèm output `coverage report` hay `htmlcov`, và không nói 411 câu lệnh là của file nào. Thêm output này sẽ giúp người chấm tái lập được con số.
- `report/Test_report_v1.md` có 15/15 test case Pass; nếu bổ sung dữ liệu đầu vào và mô tả kết quả quan sát thực tế (hiện đang trùng câu với cột kết quả mong đợi) thì sẽ thuyết phục hơn.

**Đề xuất:** viết test dùng `TestClient(main.app)` với SQLite tạm hoặc DB test cho `/api/auth/login`, `/api/auth/register`, `/vitals`, `/alerts/{id}/acknowledge`; chạy `pytest --cov=. --cov-report=term` và dán output vào test report; ghi dữ liệu đầu vào và kết quả quan sát được cho từng test case thủ công, kèm ảnh trong `report/screenshots/`.

---

## 3. Nhận xét theo 10 câu của đề

| Câu | Nhận xét | Đề xuất bổ sung |
|---|---|---|
| **1. SDLC** | Có đủ tài liệu cho từng giai đoạn, nhưng chưa có timeline hay sơ đồ SDLC với mốc thời gian, người phụ trách, Issue/Milestone/PR. Bảng tuần 11–15 trong `README.md` mục 5 vẫn để 🚧/⬜ và cột phụ trách ghi chung "MSSV phụ trách tài liệu". | Thêm bảng timeline thực tế (tuần, đầu vào, đầu ra, người phụ trách, link artifact), cập nhật trạng thái tuần 11–15. |
| **2. Truy vết** | `02_SRS_RTM.md` có RTM cho FR-01..11 và NFR-01..10, nhưng các cột chỉ ghi tên chung ("Kiểm thử đăng nhập"), chưa có link đến file mã, endpoint, bảng dữ liệu, mã test case. Phần SRS có vẻ bị mất đoạn sau FR-08 (dòng 124–126): FR-09..FR-11 và toàn bộ NFR có trong RTM nhưng không có đặc tả trong SRS. | Hoàn thiện SRS; chọn 2 yêu cầu (ví dụ FR-01 đăng nhập, FR-07 nhập sinh hiệu) và viết chuỗi đầy đủ: vấn đề → user story → AC-xx → sơ đồ → `main.py` dòng/endpoint → bảng → `TC_LOGIN_01`/`TC_VITAL_01` → ảnh demo. |
| **3. Thay đổi** | Chưa thấy ADR. Nhóm có sẵn hai thay đổi đáng kể để trình bày: (a) dữ liệu sinh hiệu/cảnh báo chuyển sang localStorage và bộ nhớ giả lập thay vì PostgreSQL; (b) RabbitMQ/Redis chỉ còn hàm mock (`publish_to_rabbitmq`, `redis_cache_mock`). | Viết 2 ADR ngắn cho hai thay đổi này: lý do, tác động phạm vi và chất lượng, cách nhóm quyết định. |
| **4. Tái lập** | Đã có hướng dẫn chạy; một vài chỗ cần thống nhất: `README.md` dùng `npm start`, `06_Test-report_.md` dòng 125 dùng `npm run dev` (trong `package.json` không có script `dev`); tài liệu gọi thư mục `cardiocare-backend` trong khi thư mục thật là `cadiocare-backend`; lệnh `pip install` trong README khác danh sách trong `requirements.txt`. `requirements.txt` đang mã hóa UTF‑16 nên `pip install -r` có thể lỗi trên Linux/CI. Chưa có CI, chưa có seed data. | Lưu `requirements.txt` dạng UTF‑8 và dùng `pip install -r requirements.txt`; thống nhất tên thư mục và lệnh; thêm `.env.example`, script seed tài khoản demo; thêm workflow CI chạy pytest. |
| **5. Đánh giá kết quả** | `07_Bao-cao-danh-gia.md` liệt kê kết quả và hạn chế bằng mô tả định tính. Chưa có bảng mục tiêu, chỉ số, phương pháp đo, kết quả, kết luận. `test_kpis.py` có ý tưởng KPI thời gian phản hồi nhưng đo trên app giả lập. | Lập bảng KPI với 4–6 chỉ số đo được (tỷ lệ test pass, coverage thật, thời gian phản hồi API thật, số FR hoàn thành/tổng) và kèm log. |
| **6. Khảo sát** | Nhóm đã nói rõ là chưa có điều kiện khảo sát (mục 7.2.1) và không dùng dữ liệu giả định, rất trung thực. Câu này chiếm 10 điểm nên đáng bổ sung nếu kịp. | Nếu kịp, khảo sát nhanh 5–10 người dùng thử (bạn cùng lớp đóng vai bác sĩ/bệnh nhân là chấp nhận được nếu ghi rõ), công bố phiếu, dữ liệu đã ẩn danh, bảng tổng hợp và 3 cải tiến ưu tiên. |
| **7. ERD** | ERD khớp model (điểm mạnh). Hạn chế: không có khóa ngoại, liên kết bằng chuỗi `patient_code`/`doctor_username`; `appointments.patient_name` lặp dữ liệu từ `patients`; `patients.updated_at` và `appointments.appointment_date` dùng `String` thay vì kiểu ngày giờ; chưa có bảng cho sinh hiệu, cảnh báo, audit log dù đây là nghiệp vụ chính; ERD chưa có số phiên bản; bảng `patients` có cột `cccd` (dữ liệu định danh nhạy cảm). | Giải thích trade-off của việc không dùng FK, hoặc bổ sung FK `appointments.patient_code → patients.patient_code`; đề xuất bảng `vital_signs`, `alerts` cho phiên bản sau; nói rõ cột `cccd` chỉ chứa dữ liệu giả. |
| **8. Toàn vẹn, bảo mật** | Xem mục 2.2. Có thể bổ sung thêm: transaction rõ ràng cho luồng ghi nhiều bảng, chưa có phương án backup/restore và ID cảnh báo sinh theo giờ-phút-giây (`ALT-%H%M%S`) nên đổi sang UUID để tránh trùng. | Phân tích một luồng ghi (ví dụ duyệt tài khoản, `main.py` dòng 292–352) với transaction, unique constraint, xử lý lỗi; thêm mục backup (`pg_dump`) và test toàn vẹn. |
| **9. API** | `05_API.md` mô tả 5 endpoint có ví dụ request/response, nhưng `main.py` có 21 route; tài liệu ghi JWT hết hạn sau 30 phút trong khi `auth.py` dòng 11 đặt 480 phút. Chưa có file OpenAPI xuất ra. Một số URI chưa nhất quán: `/vitals`, `/alerts` không có tiền tố `/api`, trong khi các route khác có; `/api/admin/users` và `/api/users` trùng chức năng; cùng một hàm gắn cả `PATCH` và `PUT` (dòng 690–698). | Xuất `openapi.json` từ FastAPI (`/openapi.json`) vào `report/`; đồng bộ thời hạn token; thống nhất tiền tố `/api/v1`; thêm mã lỗi 401/403/422 vào tài liệu. |
| **10. Phản biện, kế hoạch** | Có danh sách cải tiến có ưu tiên (`07_...` mục 7.3) và bảng phân công (`08_...` mục 8.3). Chưa có bài học cá nhân của từng thành viên, chưa có link commit/PR của từng người; mục 6.2 cho biết cả nhóm làm trên một máy nên lịch sử Git không phản ánh đóng góp. | Thêm `CONTRIBUTIONS.md` mô tả cụ thể phần mỗi người làm (file, chức năng), kèm bằng chứng thay thế (ảnh biên bản, lịch họp, bản nháp tài liệu); mỗi thành viên viết 1 bài học cá nhân. |

### Mục hồ sơ (15 điểm)

- **README cuối kỳ:** `README.md` có vẻ vẫn là bản tuần đầu (mục 2 ghi "tổng hợp từ mô tả hiện có", mục "Cấu trúc thư mục" ghi `report/`, `src/`, `slides/` "sẽ bổ sung"), còn sót vài ký hiệu `[cite: 1]`, `[cite: 1, 4]` do công cụ AI sinh ra (dòng 90, 93, 96). Chưa có bảng "Đã làm / Chưa làm" theo đúng yêu cầu VIII.1.
- **AI_USAGE.md:** đề yêu cầu tệp `AI_USAGE.md`; hiện nội dung nằm trong `report/AI_EVALUATION_REPORT.md` và chưa có các trường bắt buộc của mục VII: thành viên nào dùng, thời điểm, prompt chính, đầu ra nào được giữ hoặc bỏ, người chịu trách nhiệm từng phần.
- **Video demo:** link Drive có trong `08_...` mục 8.2 nhưng chưa đưa ra `README.md`; nên kiểm tra quyền xem công khai.
- **Slide:** file `.pptx` khoảng 10 MB nằm sát giới hạn 10 MB của đề; nên chuyển lên Drive và để link nếu có cập nhật.
- **Module AI chưa tích hợp:** `src/cadiocare-backend/ai_cdss.py` (259 dòng) không được `main.py` import. Nếu đây là phần AI-CDSS mà README nhắc tới thì cần nối vào API hoặc ghi rõ là bản nháp chưa tích hợp.
- `test_kpis.py` dùng tên đăng nhập giả trùng tên thật của một người (dòng 12); nên đổi thành tên trung tính.

---

## 4. Thứ tự ưu tiên gợi ý

1. Gỡ mật khẩu DB, `SECRET_KEY`, MSSV, họ tên khỏi repo; đổi tên file; đổi mật khẩu đã lộ (mục 2.1).
2. Gắn xác thực JWT và kiểm tra vai trò cho các route `/api/admin/*`, kèm 2 test 401/403 (mục 2.2).
3. Viết test gọi `main.app` thật và chạy coverage có output đính kèm (mục 2.3).
4. Cập nhật README cuối kỳ (bảng Đã làm/Chưa làm, link video, lệnh chạy thống nhất), tách `AI_USAGE.md` đúng mẫu mục VII, thêm `CONTRIBUTIONS.md`.
5. Bổ sung bảng KPI (câu 5), 2 ADR (câu 3), xuất `openapi.json` (câu 9), và khảo sát nhanh nếu còn thời gian (câu 6).

## 5. Kết luận

CardioCare có bộ tài liệu đủ khung theo đề, ERD khớp mã nguồn và đặc biệt là tự đánh giá rất thẳng thắn về các giới hạn. Các góp ý chính đều sửa được nhanh: gỡ thông tin bí mật và cá nhân khỏi repo, gắn kiểm tra quyền cho API quản trị, và cho test chạy trên mã thật. Làm xong ba việc ở mục 2, nhóm 07 sẽ có thêm minh chứng tốt cho các câu 4, 8, 9 và mục hồ sơ. Chúc nhóm 07 bảo vệ thành công!

Phạm vi review giới hạn ở nội dung tĩnh của PR #98 tại commit `370bd65`; nhóm 12 không khẳng định toàn bộ hệ thống đã được kiểm thử. Báo cáo này không chứa MSSV, họ tên, mật khẩu hay dữ liệu cá nhân của nhóm 07.

*Nhóm 12 có dùng công cụ AI (Claude) để hỗ trợ đọc mã nguồn và soạn bản nháp; các nhận xét đã được đối chiếu với file và dòng mã cụ thể trong PR.*
