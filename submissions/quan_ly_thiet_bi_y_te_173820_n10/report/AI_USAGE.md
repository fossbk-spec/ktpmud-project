# AI_USAGE.md — Tuyên bố sử dụng trí tuệ nhân tạo

> **Dự án:** Hệ thống quản lý thiết bị và vật tư y tế — Phòng khám Đa khoa Toàn Hùng (`toanhung_medical_local`, Case Study `CS-9`)  
> **Mã nhóm:** `173820_n10` (Nhóm 10)  
> **Loại tài liệu:** AI Usage Disclosure & Governance Record (Tuyên bố sử dụng và quản trị AI)  
> **Ngôn ngữ:** Tiếng Việt  
> **Phiên bản tài liệu:** 2.0  
> **Ngày biên soạn:** 20/12/2026 (cập nhật: 25/12/2026)  
> **Trạng thái:** Tài liệu công bố phục vụ đồ án và repository; đã đối chiếu repository/PR#105 
> **Đơn vị chịu trách nhiệm:** Nhóm phát triển `173820_n10` (`173820_n10_tv1`, `173820_n10_tv2`, `173820_n10_tv3`)

---

## 1. Mục đích và nguyên tắc công bố

Tài liệu này mô tả phạm vi sử dụng các công cụ trí tuệ nhân tạo (AI) tạo sinh trong quá trình **phân tích, thiết kế, phát triển, kiểm thử, xử lý số liệu khảo sát và lập tài liệu** cho hệ thống Quản lý thiết bị và vật tư y tế của Phòng khám Đa khoa Toàn Hùng.

Tài liệu nhằm:

1. **Minh bạch:** công bố đầy đủ các mô hình AI được sử dụng, công việc nào có AI hỗ trợ và giới hạn đóng góp của từng mô hình.
2. **Trách nhiệm:** xác định các thành viên nhóm phát triển chịu trách nhiệm cuối cùng đối với mã nguồn, dữ liệu, bảo mật và kết quả bàn giao.
3. **Truy vết:** tạo cơ chế liên hệ giữa đầu ra AI với yêu cầu, mã nguồn, thay đổi (commit/PR) và bằng chứng kiểm thử.
4. **An toàn:** giảm nguy cơ sai lệch nghiệp vụ, lộ dữ liệu cá nhân, lỗi phân quyền và sai lệch số liệu kho.
5. **Liêm chính học thuật:** phân biệt sản phẩm được AI gợi ý với nội dung do nhóm tự kiểm chứng; không trình bày kết quả giả lập như kiểm thử thực tế.

## 2. Tóm tắt hệ thống và ranh giới ứng dụng AI

Hệ thống hướng tới việc theo dõi **thiết bị y tế, phòng/ca làm, vật tư tiêu hao theo lô, cấp phát, sử dụng, báo hỏng, sửa chữa, bảo dưỡng, kiểm định, báo cáo và nhật ký** tại phòng khám.

Kiến trúc dự án được mô tả trong các tài liệu triển khai hiện có:

| Thành phần | Công nghệ / chức năng chính |
|---|---|
| Frontend | React + Vite; giao diện web responsive |
| Backend | Java 21 / Spring Boot 3.5.6; REST API và xác thực/phân quyền |
| Cơ sở dữ liệu | PostgreSQL; lưu dữ liệu nghiệp vụ và lịch sử |
| Quản lý schema | Flyway migrations |
| Triển khai thử nghiệm | Local (macOS) & Render Web Service |

Nhóm vai trò được tài liệu dự án đề cập gồm: **Giám đốc, Trưởng phòng VTTBYT, Nhân viên VTTBYT, Kế toán, Nhân viên phòng khám và Kỹ thuật viên**. Quyền thực thi cuối cùng căn cứ vào **backend của phiên bản được bàn giao**

**Phân định:** AI được sử dụng như **công cụ hỗ trợ quá trình xây dựng phần mềm**. Theo mô tả chức năng, hệ thống quản lý thiết bị/vật tư **không có chức năng AI tự động quyết định cấp phát, chẩn đoán hay điều trị bệnh nhân**. Nếu tích hợp AI vào hệ thống khi vận hành trong tương lai, nhóm sẽ cập nhật tài liệu này và thực hiện đánh giá rủi ro riêng trước khi triển khai.

## 3. Công cụ AI và phạm vi đã sử dụng

### 3.1. Các mô hình/công cụ AI được ghi nhận

Nhóm sử dụng **4 công cụ AI tạo sinh** (phiên bản Q4/2026) tương ứng với thế mạnh của từng mô hình trong từng giai đoạn đồ án:

| Công cụ / Mô hình | Nhà cung cấp | Mục đích & công việc cụ thể được ghi nhận | Cách kiểm chứng |
|---|---|---|---|
| **GPT-6.2 Astra** | OpenAI | Hỗ trợ **phân tích yêu cầu nghiệp vụ & kiến trúc tổng thể** (C4/UML/ERD, bảng phân quyền 6 vai trò); đề xuất logic REST API backend Spring Boot, transaction xuất–nhập–tồn theo lô, khóa ca làm việc; hỗ trợ soạn kịch bản kiểm thử (test case, ma trận truy vết), tài liệu hướng dẫn cài đặt/triển khai Render & macOS, và tạo dữ liệu demo giả lập | Đối chiếu lịch sử trao đổi, tài liệu thiết kế, mã nguồn backend/migration và commit Git liên quan |
| **Gemini 4 Carbon / Neon** | Google | Hỗ trợ **tổng hợp & rà soát tài liệu báo cáo đồ án** (kiểm tra tính nhất quán, phát hiện mâu thuẫn nội dung, chuẩn hóa văn phong); **xử lý & phân tích dữ liệu khảo sát** (chuẩn hoá và rà soát trùng lặp dữ liệu, đề xuất biểu đồ Likert 100% stacked bar / donut chart, mã hóa định tính câu mở Q16–Q17, xuất báo cáo Excel động `Bao_cao_Khao_sat_He_thong_Quan_ly_TBYT_N10.xlsx`); soạn thảo phương án phản hồi khảo sát và chuẩn hóa tài liệu | Đối chiếu file Excel báo cáo khảo sát, hình ảnh biểu đồ, tài liệu báo cáo PDF/Markdown và log rà soát của nhóm |
| **Claude Fable 5.2** | Anthropic | Hỗ trợ **thiết kế, rà soát và tinh chỉnh giao diện Frontend (React/Vite)** (bố cục responsive, bảng danh sách, bộ lọc, lịch phân ca, phản hồi trạng thái nút, accessibility); **review mã nguồn chuyên sâu & refactor** nhằm phát hiện lỗi logic biên, lỗi phân quyền tiềm ẩn (RBAC/IDOR) và đề xuất cải thiện trải nghiệm người dùng (UX/UI) | Đối chiếu diff mã nguồn JSX/CSS, kết quả chạy thử giao diện trên nhiều kích thước màn hình và commit Git của `173820_n10_tv3` |
| **DeepSeek-V4.1-Flash-1017** | DeepSeek | Hỗ trợ **tra cứu nhanh, gỡ lỗi (debugging) và sinh mã phụ trợ** tốc độ cao trong quá trình lập trình hàng ngày: giải thích stack trace lỗi Java/Spring Boot/PostgreSQL, gợi ý câu lệnh SQL kiểm tra dữ liệu, tối ưu các hàm tiện ích nhỏ, viết unit test cơ bản và kiểm tra nhanh cú pháp script | Kiểm tra lại bằng biên dịch thực tế, log chạy ứng dụng trên local/Render và bộ unit test chạy độc lập |

### 3.2. Các hạng mục AI đã hỗ trợ trong quá trình thực hiện

| ID | Hạng mục | Mô hình AI hỗ trợ chính | Dạng hỗ trợ | Trách nhiệm kiểm chứng của con người |
|---|---|---|---|---|
| AI-01 | Phân tích nghiệp vụ và vai trò | GPT-6.2 Astra, Gemini 4 Carbon/Neon | Diễn giải yêu cầu, đề xuất luồng xử lý 6 vai trò, bảng phân quyền, phát hiện mâu thuẫn tài liệu | Xác nhận cùng yêu cầu gốc, kiểm tra backend thực tế (`tv1`) |
| AI-02 | Thiết kế phần mềm | GPT-6.2 Astra, Claude Fable 5.2 | Gợi ý mô hình React–Spring Boot–PostgreSQL, sơ đồ C4/UML/ERD | Đối chiếu controller, entity, migration, môi trường chạy (`tv1`, `tv2`) |
| AI-03 | Frontend | Claude Fable 5.2, GPT-6.2 Astra | Đề xuất/thay đổi JSX, CSS, giao diện responsive, bộ lọc, lịch và phản hồi nút | Kiểm tra trải nghiệm, accessibility, thao tác thực tế (`tv3`) |
| AI-04 | Backend và dữ liệu | GPT-6.2 Astra, DeepSeek-V4.1-Flash-1017 + 1214 | Gợi ý API, validation, transaction, phân quyền, migration SQL, gỡ lỗi nhanh | Code review, security review, kiểm thử tích hợp và hồi quy (`tv2`, `tv1`) |
| AI-05 | Cài đặt và vận hành | GPT-6.2 Astra, DeepSeek-V4.1-Flash-1017 | Soạn script chạy macOS, cấu hình Render Web Service, lệnh sao lưu/khôi phục | Chạy thử trên máy thật & Render, xác nhận backup/restore (`tv1`, `tv2`) |
| AI-06 | Kiểm thử | GPT-6.2 Astra, DeepSeek-V4.1-Flash-1017 | Đề xuất test case, unit test cơ bản, kiểm thử cạnh biên, ma trận truy vết | Chạy test độc lập, lưu log và phân loại Pass/Fail/Not run (`tv1`, `tv2`, `tv3`) |
| AI-07 | Tài liệu, báo cáo & khảo sát | Gemini 4 Carbon/Neon, GPT-6.2 Astra | Hỗ trợ hướng dẫn 6 vai trò, báo cáo đồ án, làm sạch & trực quan hóa khảo sát Excel/PNG, cập nhật `AI_USAGE.md` | Duyệt nội dung, ẩn danh thông tin, xác nhận số liệu gốc (`tv1`, `tv2`, `tv3`) |
| AI-08 | Dữ liệu demo | GPT-6.2 Astra | Tạo dữ liệu nhân sự, phòng, thiết bị, vật tư, chứng từ **giả lập** | Kiểm tra tính nhất quán, không dùng thay dữ liệu thực (`tv2`) |

## 4. Hoạt động được phép, cần phê duyệt và bị cấm

### 4.1. Được phép khi có người rà soát

- Diễn giải và chuẩn hóa mô tả yêu cầu đã được cung cấp.
- Đề xuất kiến trúc, sơ đồ, tài liệu thiết kế, code scaffold, giao diện.
- Gợi ý refactor, unit test, test case và dữ liệu **giả lập**.
- Gợi ý cách giải thích lỗi, nhưng phải kiểm tra bằng log và mã nguồn thực.
- Hỗ trợ soạn tài liệu hướng dẫn, báo cáo kỹ thuật, phân tích khảo sát và checklist.

### 4.2. Phải có phê duyệt trước khi tích hợp

- Thay đổi **xác thực, phân quyền và thông tin nhân sự/CCCD**.
- Thay đổi **công thức tồn kho, giao dịch theo lô, xử lý chênh lệch, khóa ca**.
- Migration thay đổi schema, dữ liệu hoặc ràng buộc PostgreSQL.
- Script thao tác database, khôi phục/sao lưu, quản lý khóa hoặc file cấu hình.
- Thao tác ảnh hưởng đến thiết bị đang được sử dụng, bảo dưỡng, kiểm định, sửa chữa.
- Nâng cấp thư viện hoặc thay đổi cấu hình phát hành.

### 4.3. Không được phép

- Đưa **mật khẩu thật, token, khóa mã hóa, CCCD đầy đủ, dữ liệu bệnh nhân hoặc dữ liệu nhân viên nhạy cảm** vào lời nhắc AI công cộng.
- Sao chép mã/đồ họa có bản quyền từ nguồn không được phép rồi công bố là tác phẩm tự tạo.
- Để AI tự phê duyệt cấp phát vật tư, thay đổi tồn, sửa quyền hoặc cập nhật dữ liệu vận hành mà không có cơ chế con người và kiểm soát truy cập.
- Tự điền kết quả kiểm thử “Đạt”, tốc độ phản hồi, độ phủ test, chứng nhận bảo mật hoặc minh chứng khảo sát khi chưa thực hiện.
- Đưa dữ liệu demo vào database sản xuất mà không có phê duyệt và kiểm soát an toàn.

## 5. Quy trình Human-in-the-Loop (con người kiểm soát kết quả)

Mọi đầu ra AI có ảnh hưởng đến hệ thống phải đi qua chu trình:

```text
Yêu cầu đã xác nhận
    ↓
Đề xuất từ AI / tài liệu tham khảo
    ↓
Người phát triển đọc và kiểm tra phạm vi thay đổi
    ↓
Code review + kiểm tra bảo mật/phân quyền
    ↓
Chạy unit test, integration test, kiểm thử nghiệp vụ
    ↓
Kiểm thử trên môi trường riêng (không dùng dữ liệu thật)
    ↓
Phê duyệt bởi người chịu trách nhiệm
    ↓
Merge / phát hành / cập nhật tài liệu và nhật ký
```

**Nguyên tắc chấp nhận:** Một câu trả lời có vẻ hợp lý hoặc một mô phỏng thành công **không đủ** để kết luận phần mềm vận hành chính xác. Việc chấp nhận thay đổi dựa trên bằng chứng thực nghiệm và review của con người.

### 5.1. Checklist rà soát đầu ra AI

- [ ] Đúng yêu cầu gốc và không mở rộng phạm vi ngoài nhiệm vụ.
- [ ] Không đổi quyền của 6 vai trò ngoài yêu cầu được phê duyệt.
- [ ] Mọi API nhạy cảm kiểm tra quyền ở backend.
- [ ] Không làm lộ CCCD đầy đủ, mật khẩu, token hoặc khóa trong log/API/export.
- [ ] Thay đổi tồn kho có transaction và xử lý trường hợp thất bại/đồng thời.
- [ ] Không gây mất dữ liệu hoặc làm hỏng migration/khả năng khôi phục.
- [ ] Test được chạy thực sự; bằng chứng và người kiểm thử được ghi lại.
- [ ] Giao diện hoạt động trên các kích thước màn hình cần hỗ trợ.
- [ ] Có rà soát phụ thuộc, giấy phép, lỗ hổng bảo mật và nguồn tham khảo.
- [ ] Tài liệu/chức năng thống nhất với phiên bản được phát hành.

## 6. Chất lượng, xác thực và bằng chứng kiểm thử

### 6.1. Phân biệt bốn loại bằng chứng

| Mức | Loại bằng chứng | Kết luận có thể ghi |
|---|---|---|
| E0 | Chỉ có lời mô tả hoặc mã AI đề xuất | **Chưa kiểm chứng** |
| E1 | Parse/lint/unit test cục bộ hoặc mô phỏng script | **Đã kiểm tra giới hạn cụ thể**; không đồng nghĩa tích hợp thành công |
| E2 | Build và integration test với Spring Boot/PostgreSQL thật | **Đã kiểm thử tích hợp** trong môi trường được nêu |
| E3 | UAT/kiểm thử nghiệm thu, bằng chứng do người phụ trách xác nhận | **Đã nghiệm thu** trong phạm vi được phê duyệt |

### 6.2. Nhóm kiểm thử

- **Authentication/RBAC:** đăng nhập, đổi mật khẩu, khóa tài khoản, IDOR, truy cập ngoài vai trò.
- **Thiết bị:** tạo/sửa hồ sơ, điều chuyển trùng vị trí, lịch sử, sửa chữa và xác nhận hoàn tất.
- **Vật tư:** mặt hàng–lô–hạn dùng, tồn không âm, xuất vượt số duyệt, nhận thiếu, giao dịch đồng thời.
- **Ca làm:** phân công không chồng giờ, ghi theo ca, khóa ca, yêu cầu sửa và phê duyệt.
- **Chứng từ và báo cáo:** kiểm tra nguồn đối chiếu, giới hạn số lượng, xuất Excel theo quyền.
- **An toàn thông tin:** mã hóa/thể hiện CCCD, lọc dữ liệu nhạy cảm khỏi log, backup/restore.
- **Giao diện:** responsive, trạng thái loading/success/error, bàn phím, giảm chuyển động.

## 7. Bảo vệ dữ liệu, quyền riêng tư và an ninh

### 7.1. Phân loại dữ liệu

| Cấp | Ví dụ | Quy tắc với AI |
|---|---|---|
| Công khai | Mô tả công nghệ, biểu mẫu trống, quy trình đã được phê duyệt công bố | Có thể dùng theo chính sách dự án |
| Nội bộ | Tài liệu nghiệp vụ, sơ đồ hệ thống, mẫu API không chứa bí mật | Chỉ dùng ở công cụ/môi trường được cho phép |
| Nhạy cảm | Tên và liên hệ nhân viên thật, CCCD, dữ liệu chứng từ thật, thông tin định danh sinh viên | Hạn chế tối đa; ẩn danh (`173820_n10_tv1/tv2/tv3`) hoặc dùng dữ liệu giả lập |
| Bí mật | Mật khẩu, private key, JWT secret, khóa mã hóa, token truy cập | **Không nhập vào AI hoặc commit lên Git** |

Website quản lý tài sản/vật tư **không nhằm lưu hồ sơ điều trị bệnh nhân**. Tuy nhiên, các biểu mẫu có thể chứa dữ liệu nhân sự và tài sản nhạy cảm; phải áp dụng nguyên tắc **tối thiểu hóa dữ liệu, giới hạn mục đích và giới hạn quyền truy cập**.

### 7.2. Biện pháp bảo vệ
1. Kiểm tra đầu ra AI để tránh hard-coded credential, SQL injection, XSS, path traversal hoặc bypass quyền.
2. Chỉ dùng cơ chế lưu trữ/tra cứu CCCD được phê duyệt bởi backend; không bỏ qua mã hóa hiện có.
3. Kiểm soát phân quyền theo **người dùng, vai trò và phạm vi phòng/ca**, cả khi giao diện đã ẩn chức năng.
3. Khi phát hiện nghi ngờ rò rỉ: dừng chia sẻ, báo người quản lý, thu hồi token/đổi khóa liên quan và xử lý theo quy trình ứng phó sự cố của đơn vị.

## 8. Quản lý rủi ro AI

Cách tiếp cận dưới đây tham chiếu các hoạt động **GOVERN–MAP–MEASURE–MANAGE** của NIST AI RMF 1.0, áp dụng ở dự án.

| Rủi ro | Hậu quả có thể có | Kiểm soát đề xuất | Mức ưu tiên |
|---|---|---|---|
| AI hiểu sai phân quyền | Lộ dữ liệu / leo thang đặc quyền | Backend authorization test, review độc lập | Cao |
| AI tạo sai công thức tồn kho | Sai số tồn, cấp phát nhầm | Test theo lô, transaction, đối chiếu chứng từ | Cao |
| AI tự tạo kết quả kiểm thử | Báo cáo sai sự thật | Phân loại E0–E3, lưu log và người xác nhận | Cao |
| AI gợi ý sửa migration sai | Mất hoặc hỏng dữ liệu | Backup đã kiểm tra restore, staging database | Cao |
| Dữ liệu nhạy cảm trong prompt | Rò rỉ thông tin | Dữ liệu giả, ẩn danh, rà soát prompt và tệp đính kèm | Cao |
| Mã sinh ra có lỗ hổng/giấy phép không phù hợp | Lỗi bảo mật, vi phạm giấy phép | SAST/SCA, dependency/license review | Cao |
| Tài liệu và mã nguồn không đồng bộ | Người dùng thao tác sai | Review tài liệu trong cùng PR tính năng | Trung bình |
| UI sinh hiệu ứng gây khó dùng | Giảm khả năng tiếp cận | Kiểm thử responsive, keyboard, reduced motion | Trung bình |

**Đánh giá còn lại (residual risk)** phải được cập nhật sau kiểm thử thật. Bảng trên là **đánh giá định tính phục vụ quản trị**, không phải kết quả đánh giá bảo mật độc lập.

## 9. Bản quyền, trích dẫn và liêm chính học thuật

- AI là **công cụ hỗ trợ**; nhóm phát triển xin chịu trách nhiệm với tính chính xác của tài liệu.
- Không dùng AI làm nguồn bằng chứng cho các dữ kiện khảo sát, thông số kỹ thuật hoặc tiêu chuẩn.
- Không sao chép mã nguồn, hình, tài liệu bên thứ ba nếu chưa kiểm tra quyền sử dụng và yêu cầu ghi nguồn.
- Mọi ảnh chụp hệ thống, kết quả test, số liệu vận hành có căn cứ thực; ảnh minh họa/dữ liệu giả được ghi chi tiết trong report.

## 10. Phạm vi không sử dụng AI và các giới hạn đã biết

- AI tạo sinh chỉ đóng vai trò công cụ hỗ trợ trong quá trình phát triển phần mềm và lập tài liệu; hệ thống không tích hợp AI vào luồng vận hành để xử lý quyết định y khoa, chẩn đoán, điều trị hay tự động cấp phát vật tư. 
- Mọi thao tác nghiệp vụ cốt lõi đều chạy theo logic xác định và cơ chế phân quyền thực thi tại backend. 
- Các đề xuất từ AI không thay thế quyền phê duyệt, đánh giá và trách nhiệm của con người thuộc sáu vai trò trong hệ thống (Giám đốc, Trưởng phòng VTTBYT, Nhân viên VTTBYT, Kế toán, Nhân viên phòng khám và Kỹ thuật viên), đồng thời toàn bộ dữ liệu demo giả lập không được dùng để khẳng định số liệu hoạt động thực tế tại Phòng khám Đa khoa Toàn Hùng. 
- Về các giới hạn đã biết, tài liệu này không phải chứng nhận tuân thủ ISO/IEC 42001:2023 hay ISO/IEC 23894:2023, và hiện chưa có bằng chứng về kiểm thử xâm nhập (pentest) độc lập, kiểm thử tải đạt SLA hay nghiệm thu chính thức trên môi trường phòng khám thật. Ở phạm vi triển khai đồ án hiện tại trên Render, các kịch bản rủi ro cao (như giao dịch đồng thời, idempotency, timeout sau commit, phân quyền cấp đối tượng và khôi phục toàn phần dữ liệu) chỉ được xác nhận đã hoàn tất khi có log kiểm thử thực nghiệm tương ứng mức E2–E3.

## 11. Tài liệu tham chiếu

1. **ISO/IEC 42001:2023** — *Information technology — Artificial intelligence — Management system*. https://www.iso.org/standard/42001
2. **ISO/IEC 23894:2023** — *Information technology — Artificial intelligence — Guidance on risk management*. https://www.iso.org/standard/77304.html
3. **NIST AI RMF 1.0 (NIST AI 100-1, 2023)** — *Artificial Intelligence Risk Management Framework*. https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf
4. **NIST AI RMF Playbook / AI Resource Center** — https://airc.nist.gov/airmf-resources/airmf/
5. **Tài liệu dự án Toàn Hùng (`toanhung_medical_local`, `CS-9`)** — mô tả yêu cầu nghiệp vụ, sơ đồ thiết kế, báo cáo khảo sát, báo cáo kiểm thử và mã nguồn/migration ở phiên bản bàn giao (nội bộ).

## 12. Thông tin phê duyệt

| Vai trò | Mã thành viên | Ngày |
|---|---|---|
| Người soạn / đại diện nhóm phát triển (BA/Tester/Dev/Deployment) | `173820_n10_tv1` | 25/12/2026 |
| Người review kỹ thuật (Backend/DB/Deployment/Tester) | `173820_n10_tv2` | 25/12/2026 |
| Người review giao diện & UX (Frontend/UI/Tester) | `173820_n10_tv3` | 25/12/2026 |

**Tuyên bố cuối:** Dự án có sử dụng AI tạo sinh với vai trò công cụ hỗ trợ. **Con người là chủ thể quyết định, chịu trách nhiệm, phê duyệt và kiểm chứng** mọi nội dung được tích hợp và công bố trong các tài liệu của nhóm.