# Review chéo Tuần 14 — N27 → N07

**Sản phẩm:** CardioCare · CS-2 · lớp 173820  
**Hồ sơ:** [PR #98 của N07](https://github.com/fossbk-spec/ktpmud-project/pull/98)  
**Minh chứng:** [Nhận xét gốc của N27 ngày 16/12](https://github.com/fossbk-spec/ktpmud-project/pull/98#pullrequestreview-6370763299); tài liệu rà lại ngày 20/12 tại [`c86b66eba74e892988b8d75dfc32b20aeba7bcea`](https://github.com/fossbk-spec/ktpmud-project/commit/c86b66eba74e892988b8d75dfc32b20aeba7bcea).

## 1. Phạm vi và phương pháp

- **Thao tác trực tiếp:** Thành viên N27 thử bản demo N07 với ba vai Quản trị viên, Bác sĩ và Bệnh nhân. Các quan sát nằm ở mục 3. SHA và môi trường của lượt thao tác chưa được ghi lại.
- **Rà mã và tài liệu:** Đối chiếu hồ sơ tại SHA nêu trên. Không chạy lại bộ kiểm thử tự động; số liệu kiểm thử trích trong file do N07 báo cáo.

## 2. Điểm tốt về kỹ thuật

| Điểm ghi nhận | Minh chứng và giá trị |
|---|---|
| KT+1. **Hướng dẫn dựng môi trường có trình tự.** | [README, mục cài đặt](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/README.md#L51-L75) tách phần backend và frontend, nêu yêu cầu môi trường và lệnh khởi chạy từng phần. Thành viên mới có thể biết phần nào cần chạy trước và tìm đúng vị trí khi gặp vấn đề. Đây là nhận xét về hướng dẫn, không phải xác nhận bản cài đã chạy. |
| KT+2. **Có kiểm thử hành vi biên, không chỉ luồng thuận.** | [Test Report, nhóm ca đăng nhập và sinh hiệu](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Test_report_v1.md#L56-L93) ghi rõ đầu ra mong đợi và kết quả quan sát, ví dụ từ chối mật khẩu sai và đọc lại sinh hiệu đã lưu. [Bộ test KPI](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/src/cadiocare-backend/test_kpis.py#L7-L20) ghi rõ dùng ứng dụng mô phỏng. Tách mô phỏng như vậy giúp kiểm tra quy tắc độc lập mà không nhầm với test tích hợp. |
| KT+3. **Nhận diện đúng giới hạn của phân quyền giao diện.** | [Báo cáo bảo mật](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/SECURITY_REPORT.md#L110-L116) phân biệt việc hiện/ẩn màn hình theo vai với việc kiểm tra quyền ở máy chủ. Đây là cách đánh giá thận trọng: có phân vai trên giao diện không đồng nghĩa dữ liệu đã được bảo vệ ở mọi API. |

## 3. Điểm tốt về nội dung và minh chứng

| Điểm ghi nhận | Minh chứng và giá trị |
|---|---|
| ND+1. **Mô tả bài toán theo công việc của người dùng.** | [SRS](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Technical_document/02_SRS_RTM.md#L43-L69) tách nhiệm vụ của bệnh nhân, bác sĩ và quản trị viên. Điểm đáng học là mô tả được mạch nghiệp vụ: bệnh nhân nhập thông tin sức khỏe, bác sĩ theo dõi và xử lý dữ liệu, quản trị viên quản lý tài khoản. Nhờ đó người đọc hiểu ai dùng chức năng nào và để làm gì. |
| ND+2. **Có đường đối chiếu từ yêu cầu đến kiểm thử.** | [Ma trận RTM](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Technical_document/02_SRS_RTM.md#L129-L162) nối yêu cầu với chức năng và cách kiểm tra; [Test Report](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Test_report_v1.md#L144-L161) tách tổng số ca và kết quả (N07 báo cáo 15/15 ca đạt). Hai tài liệu giúp người chấm biết nhóm kiểm gì, thay vì chỉ đọc kết luận chung rằng hệ thống hoạt động. |
| ND+3. **Trình bày trung thực phần chưa có bằng chứng.** | [README](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/README.md#L15-L24) phân biệt phần đã mô tả với phần cần kiểm thử/tích hợp và loại trừ dữ liệu bệnh nhân thật khỏi môi trường demo. [Báo cáo đánh giá sản phẩm](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Technical_document/07_Bao-cao-danh-gia.md#L29-L58) nói rõ chưa có khảo sát thực tế từ người dùng đích. [Báo cáo AI](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/AI_EVALUATION_REPORT.md#L119-L145) cũng nêu AI hỗ trợ nhóm làm đồ án, còn thành viên chịu trách nhiệm kiểm chứng. Cách trình bày này giúp người đọc phân biệt minh chứng kỹ thuật, phản hồi người dùng và vai trò của AI. |

### Quan sát trực tiếp trên bản demo

- **Bản demo bám mục tiêu và sơ đồ nghiệp vụ.** Qua lượt thao tác của thành viên N27, cách chia chức năng trên giao diện nhất quán với ba vai trò mô tả trong tài liệu. Người xem có thể thấy mỗi vai dùng phần nào và dùng để làm gì.
- **Ba vai trò đều thao tác được trong phạm vi đã thử.** Quản trị viên, Bác sĩ và Bệnh nhân có khu vực riêng, chức năng rõ và dễ phân biệt. Đây là quan sát trên giao diện, không phải kết luận đã kiểm hết quyền phía máy chủ.
- **Lịch hẹn là một điểm tốt.** Thành viên N27 thấy phần lịch hẹn trình bày rõ và thao tác ổn trong lượt dùng thử. Đây là ví dụ cụ thể về một chức năng hỗ trợ theo dõi lịch khám trong bản demo.

## 4. Kỹ thuật: điểm cần cải thiện

| Mã | Ưu tiên | Quan sát và minh chứng | Đề xuất và tiêu chí kiểm chứng |
|---|---|---|---|
| KT−1 | Cao | README hướng dẫn [chạy backend tại máy](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/README.md#L60-L75), nhưng [`Login.tsx`](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/src/cadiocare-frontend/src/Login.tsx#L18) đặt sẵn API Render và [dùng địa chỉ đó khi đăng nhập](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/src/cadiocare-frontend/src/Login.tsx#L309-L321). Vì vậy làm đúng hướng dẫn local vẫn có thể kiểm nhầm backend. Đây là lệch cấu hình quan sát được, không phải kết luận Render đang lỗi. | Dùng một cấu hình API riêng cho local và môi trường triển khai; tài liệu nêu rõ giá trị cần đặt. Chạy thử đăng nhập hợp lệ và không hợp lệ, xem request ở môi trường local đi đúng backend local. |
| KT−2 | Cao | [`test_kpis.py`](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/src/cadiocare-backend/test_kpis.py#L7-L20) tạo ứng dụng mô phỏng cho KPI; endpoint đăng nhập trong file test trả kết quả mô phỏng. Các ca đó kiểm tra hành vi của mô hình thử, không tự chứng minh API thật hoặc database thật có cùng hành vi. | Gắn nhãn “kiểm thử mô phỏng” trong báo cáo. Bổ sung ít nhất một ca chạy qua ứng dụng thật trên database QA với dữ liệu giả lập. Ghi SHA, lệnh chạy và kết quả riêng của ca tích hợp. |
| KT−3 | Trung bình | [`App.test.tsx`](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/src/cadiocare-frontend/src/App.test.tsx#L1-L8) vẫn tìm chữ “learn react” của mẫu ban đầu, chưa kiểm hành vi CardioCare. Chưa chạy nên không kết luận test đang pass hay fail. | Thay bằng một ca kiểm màn đăng nhập và trạng thái báo lỗi khi API từ chối. Tiêu chí đạt: đúng trường nhập và thông báo lỗi, không phụ thuộc vào chữ mẫu hay URL triển khai. |

## 5. Nội dung: điểm cần cải thiện

- **ND−1 · Thống nhất phạm vi:** Nêu rõ điều dưỡng có phải vai riêng trong demo không và phần tích hợp nào chỉ mô phỏng. [README](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/README.md#L5-L24)
- **ND−2 · Gắn minh chứng:** Thêm mã ca và link kết quả vào RTM. Ghi 15/15 là kết quả của các ca được báo cáo, không phải độ bao phủ toàn bộ MVP. [Test Report](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Test_report_v1.md#L144-L161)
- **ND−3 · Viết rõ giới hạn:** Tách chức năng đã demo, kết quả đã kiểm thử và phần chưa có phản hồi người dùng. [Báo cáo đánh giá](https://github.com/fossbk-spec/ktpmud-project/blob/c86b66eba74e892988b8d75dfc32b20aeba7bcea/submissions/suy_tim_173820_n07/report/Technical_document/07_Bao-cao-danh-gia.md#L29-L58)

## 6. Điều N27 học được

N27 có thể áp dụng hai cách làm từ N07: **trình bày luồng theo từng vai trò** để người đọc hiểu công việc thực tế, và **nối mỗi kết luận với mã ca hoặc tài liệu minh chứng**. Đặc biệt, nên ghi rõ kết quả nào đến từ mô phỏng, kết quả nào do nhóm chạy, và phần nào còn chưa được xác nhận.
