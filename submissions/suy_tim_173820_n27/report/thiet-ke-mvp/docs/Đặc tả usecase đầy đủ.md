# Đặc tả Use Case — Hệ thống quản lý bệnh nhân suy tim

**Phiên bản:** 0.5 · **Ngày cập nhật:** 01/12/2026

## Mục lục

- [1. Phạm vi và căn cứ](#pham-vi)
- [2. Quy ước, vai trò và trạng thái](#quy-uoc)
- [3. Danh mục Use Case](#danh-muc)
- [4. Nhóm 1 — Quản lý hồ sơ bệnh án, lượt khám](#nhom-1)
- [5. Nhóm 2 — Tiếp nhận và tiền xử lý dữ liệu](#nhom-2)
- [6. Nhóm 3 — Hỗ trợ chuyên môn AI-CDSS](#nhom-3)
- [7. Nhóm 4 — Quản lý kết luận và kế hoạch điều trị](#nhom-4)
- [8. Nhóm 5 — Hỗ trợ bệnh nhân ngoại trú](#nhom-5)
- [9. Nhóm 6 — Quản trị hệ thống và dữ liệu dùng chung](#nhom-6)
- [10. Kiểm soát thay đổi và giới hạn](#thay-doi)

<a id="pham-vi"></a>

## 1. Phạm vi và căn cứ

Tài liệu có **62 Use Case** thuộc sáu nhóm: giữ 54 mã nghiệp vụ trước và bổ sung 8 ca cho luồng hiện tại. Số lượng này bao gồm cả phần mở rộng, không phải số chức năng đã triển khai hoặc đã kiểm thử đạt.

Luồng chính của bản hiện tại là **NVYT tiếp nhận → gửi hàng chờ → bác sĩ nhận khám → nhập tay và xem lại → xác nhận lượt**. Quản trị viên quản lý tài khoản, quyền, phiên bản biểu mẫu và nhật ký. Bốn module M1–M4 phục vụ kịch bản mô phỏng; nhóm AI phát triển/thẩm định tiếp trên nền dữ liệu và hợp đồng có phiên bản.

Nhập file không là bước bắt buộc hoặc chức năng được cam kết của bản demo hiện tại. Tệp nguồn dùng để đối chiếu trường; các Use Case nhập file vẫn được giữ với nhãn mở rộng. Bệnh nhân ngoại trú, lịch hẹn, công bố kết quả và nhắc thuốc cũng thuộc mở rộng.

Căn cứ đối chiếu mã nguồn: nhánh `submit/suy_tim-173820_n27`, commit `1ddde1f` ngày 01/12/2026; mã web tương ứng `demo/web@78fab9f`. Xem [SRS](SRS-v1.0.md), [User Story/INVEST/BDD](User-Stories.md), [RTM](RTM.md), [DDL](../../../src/database/init.sql) và [OpenAPI](../../../src/api/openapi.yaml). Đọc mã và hợp đồng không thay kiểm thử thực thi.

<a id="quy-uoc"></a>

## 2. Quy ước, vai trò và trạng thái

### 2.1 Vai trò

| Vai trò | Phạm vi chính |
| --- | --- |
| NVYT — nurse | Tạo/tra hồ sơ theo quyền; mở lượt; nhập phần tiếp nhận và sinh hiệu; gửi/rút lượt do mình tiếp nhận khi đúng trạng thái. Không xác nhận chuyên môn hoặc chạy workflow. |
| Bác sĩ — doctor | Nhận lượt, nhập chuyên môn, xem kết quả/đưa quyết định, xác nhận và điều chỉnh lượt được phép. Quyền trên lượt không tự suy từ người tạo bệnh nhân. |
| Quản trị viên — admin | Tài khoản, quyền, biểu mẫu, trạng thái hồ sơ theo quyền và nhật ký. Không mặc nhiên đọc/ghi toàn bộ dữ liệu lâm sàng. |
| Bệnh nhân; HIS/EMR | Tác nhân/nguồn trong phần mở rộng, chưa là tài khoản hay kết nối đang hoạt động của bản hiện tại. |


### 2.2 Trạng thái và ý nghĩa

| Đối tượng | Trạng thái/ý nghĩa |
| --- | --- |
| Lượt khám | intake → waiting → in_progress → confirmed; rút waiting → intake; bản sửa confirmed → in_progress có lịch sử/lý do. |
| Câu trả lời | Chưa điền; unknown/Chưa rõ; answered/đã trả lời, kể cả 0 hoặc false hợp lệ. |
| Biểu mẫu | Bản nháp, bản phát hành, bản lịch sử; published hoặc đã dùng không sửa trực tiếp. |
| Module | Chưa đủ điều kiện, có thể chạy, đang chạy, có kết quả, đã chấp nhận, lỗi hoặc cần xem lại; mã cụ thể theo API. |
| Workflow và lượt | Hoàn tất bốn module khác xác nhận lượt; không buộc chạy đủ bốn để xác nhận lượt nếu điều kiện riêng đã đủ. |
| Hồ sơ và yêu cầu | active/locked/archived khác pending/đã xử lý/hủy của yêu cầu; không dùng chung với trạng thái lượt. |

### 2.3 Quy tắc chung

**Quy tắc chung:** **BR01:** Mỗi bệnh nhân có mã BN ổn định; mỗi lượt có mã riêng. Không gộp hoặc cấp quyền chỉ vì trùng tên/CCCD.<br>**BR02:** Xem hồ sơ không tự mở lượt, nhận khám hay xác nhận dữ liệu.<br>**BR03:** Ba vai trò nurse/doctor/admin. NVYT nhập tiếp nhận theo quyền; bác sĩ quyết định chuyên môn trên lượt được phép; Admin không mặc nhiên sửa/xác nhận lâm sàng.<br>**BR04:** Chưa điền, Chưa rõ, 0, false và danh sách đã xác nhận rỗng mang ý nghĩa riêng. Không tự suy dữ liệu bình thường/an toàn.<br>**BR05:** Lượt giữ phiên bản biểu mẫu đã gắn. Phiên bản published/đã dùng không sửa trực tiếp; mẫu mới không chuyển ngầm lượt cũ.<br>**BR06:** Nhập file là mở rộng; nếu triển khai, chỉ áp dụng dữ liệu sau đối chiếu và xác nhận đúng đích.<br>**BR07:** Dữ liệu file mơ hồ, thiếu quy tắc hoặc giá trị 0 cần rà soát không được tự áp dụng như kết quả đã được bác sĩ xác nhận.<br>**BR08:** Chống lặp áp dụng theo cơ chế của từng endpoint; không mặc định mọi API đều hỗ trợ Idempotency-Key. Nhập file mới sau khi đích đổi phải đối chiếu lại.<br>**BR09:** Phát hiện xung đột phiên bản khi sửa/xác nhận theo hợp đồng; không ghi đè âm thầm.<br>**BR10:** Module sau dùng dữ liệu/quyết định hiện hành theo hợp đồng. Xác nhận lượt không bắt buộc hoàn tất cả bốn module; hoàn tất workflow bốn module có điều kiện riêng.<br>**BR11:** Thiếu điều kiện, lỗi hoặc kết quả lỗi thời phải hiển thị rõ; không coi là bình thường/an toàn.<br>**BR12:** Bản demo dùng quy tắc mô phỏng; kết quả không tự thành kết luận, y lệnh, đơn thuốc hoặc quyết định đổi/ngừng thuốc.<br>**BR13:** Rà soát thuốc gắn đúng dữ liệu/phương án hiện hành; xử lý xác nhận M4 cần thiết trước hành động bị ràng buộc.<br>**BR14:** Điều chỉnh kế hoạch đầy đủ giữ bản và xác nhận lại ở giai đoạn mở rộng. Bản sửa lượt hiện tại là UC1.16, không thay bằng UC4.07.<br>**BR15:** Lưu nháp, chấp nhận kết quả module, xác nhận lượt, hoàn tất workflow và công bố cho bệnh nhân là các thao tác riêng.<br>**BR16:** Tài khoản bệnh nhân và xem nội dung công bố thuộc mở rộng; chỉ cấp quyền sau xác minh và đúng phạm vi.<br>**BR17:** Lịch hẹn, sức chứa, nhắc khám/thuốc thuộc mở rộng; mốc tái khám chưa là lịch đã xác nhận, đã đọc chưa là đã uống thuốc.<br>**BR18:** Sao lưu/khôi phục là yêu cầu vận hành; không coi init.sql hoặc một bản sao là bằng chứng đã thử khôi phục.<br>**BR19:** Chỉ nhận lượt còn waiting; cập nhật nhận/rút phải xử lý tranh chấp, không gán hai bác sĩ cùng nhận thành công một lượt.<br>**BR20:** Lượt confirmed không ghi đè trực tiếp. Tạo snapshot/lý do, mở in_progress rồi kiểm tra và xác nhận lại.<br>**BR21:** Trạng thái hồ sơ, trạng thái yêu cầu, trạng thái lượt và trạng thái module là bốn miền riêng; đổi trạng thái hồ sơ không xóa lịch sử lâm sàng.<br>**BR22:** Đổi đầu vào làm kết quả/quyết định bị ảnh hưởng cần xem lại; giữ lịch sử và không tự chấp nhận lại.

**Quan hệ Use Case:** UC3.01–UC3.04 bao gồm kiểm tra UC3.05. UC2.01 bao gồm đối chiếu/kiểm tra/chuẩn hóa/kiểm soát bản sửa UC2.02–UC2.05 trong phần mở rộng. UC4.07 bao gồm xác nhận lại UC4.06 trong luồng thành công của kế hoạch đầy đủ. Chuỗi trạng thái, phụ thuộc đầu ra module và thứ tự thao tác không tự tạo quan hệ «include».

<a id="danh-muc"></a>

## 3. Danh mục Use Case

**Cách đọc phạm vi:** MVP hiện tại = thuộc luồng đang xây; mô phỏng = chỉ kịch bản hỗ trợ; hiện thực một phần = chỉ phần được nêu tại ranh giới; mở rộng = không đưa vào tỷ lệ hoàn thành MVP; vận hành = nghiệm thu bằng quy trình/công cụ riêng. Trạng thái kiểm thử được quản lý tại RTM, không suy từ nhãn phạm vi.

### Nhóm 1 — Quản lý hồ sơ bệnh án, lượt khám (16 ca)

| Mã | Tên Use Case | Phạm vi |
| --- | --- | --- |
| [UC1.01](#uc1-01) | Tra cứu hồ sơ bệnh án | MVP hiện tại |
| [UC1.02](#uc1-02) | Tạo hồ sơ bệnh án | MVP hiện tại |
| [UC1.03](#uc1-03) | Cập nhật thông tin hành chính | MVP hiện tại |
| [UC1.04](#uc1-04) | Liên kết tài khoản bệnh nhân với bệnh án | Giai đoạn mở rộng |
| [UC1.05](#uc1-05) | Quản lý khung giờ khám | Giai đoạn mở rộng |
| [UC1.06](#uc1-06) | Quản lý lịch hẹn tại quầy | Giai đoạn mở rộng |
| [UC1.07](#uc1-07) | Tiếp nhận và mở lượt khám | MVP hiện tại |
| [UC1.08](#uc1-08) | Cập nhật dữ liệu lâm sàng | MVP hiện tại |
| [UC1.09](#uc1-09) | Ghi nhận chỉ định cận lâm sàng | Giai đoạn mở rộng |
| [UC1.10](#uc1-10) | Ghi nhận kết quả cận lâm sàng | Hiện thực một phần |
| [UC1.11](#uc1-11) | Tra cứu lịch sử khám và điều trị | MVP hiện tại |
| [UC1.12](#uc1-12) | Hoàn tất lượt khám | MVP hiện tại |
| [UC1.13](#uc1-13) | Gửi lượt khám vào hàng chờ | MVP hiện tại |
| [UC1.14](#uc1-14) | Rút lượt khỏi hàng chờ | MVP hiện tại |
| [UC1.15](#uc1-15) | Bác sĩ nhận lượt khám | MVP hiện tại |
| [UC1.16](#uc1-16) | Điều chỉnh dữ liệu lượt đã xác nhận | MVP hiện tại |

### Nhóm 2 — Tiếp nhận và tiền xử lý dữ liệu (10 ca)

| Mã | Tên Use Case | Phạm vi |
| --- | --- | --- |
| [UC2.01](#uc2-01) | Tiếp nhận dữ liệu viện vào hồ sơ bệnh án | Giai đoạn mở rộng |
| [UC2.02](#uc2-02) | Đối chiếu hồ sơ và lượt khám | Giai đoạn mở rộng |
| [UC2.03](#uc2-03) | Kiểm tra dữ liệu hợp lệ và dữ liệu thiếu | Giai đoạn mở rộng |
| [UC2.04](#uc2-04) | Chuẩn hóa dữ liệu | Giai đoạn mở rộng |
| [UC2.05](#uc2-05) | Kiểm soát dữ liệu trùng và bản sửa | Giai đoạn mở rộng |
| [UC2.07](#uc2-07) | Tra cứu lịch sử nhận dữ liệu | Giai đoạn mở rộng |
| [UC2.09](#uc2-09) | Xử lý lại lần nhập dữ liệu bị lỗi | Giai đoạn mở rộng |
| [UC2.11](#uc2-11) | Quản lý cấu hình dữ liệu | Giai đoạn mở rộng |
| [UC2.12](#uc2-12) | Kiểm tra kết quả nhập dữ liệu | Giai đoạn mở rộng |
| [UC2.13](#uc2-13) | Kiểm tra và chuẩn bị dữ liệu nhập tay | MVP hiện tại |

### Nhóm 3 — Hỗ trợ chuyên môn AI-CDSS (8 ca)

| Mã | Tên Use Case | Phạm vi |
| --- | --- | --- |
| [UC3.01](#uc3-01) | Hỗ trợ chẩn đoán (Diagnosis) | Mô phỏng trong bản demo |
| [UC3.02](#uc3-02) | Gợi ý cận lâm sàng (Lab/Test) | Mô phỏng trong bản demo |
| [UC3.03](#uc3-03) | Đề xuất phương án điều trị (Treatment) | Mô phỏng trong bản demo |
| [UC3.04](#uc3-04) | Rà soát an toàn thuốc (MedSafety) | Mô phỏng trong bản demo |
| [UC3.05](#uc3-05) | Kiểm tra đầu vào và điều kiện áp dụng | Mô phỏng trong bản demo |
| [UC3.06](#uc3-06) | Xem kết quả, căn cứ và cảnh báo | Mô phỏng trong bản demo |
| [UC3.07](#uc3-07) | Xem lại các lần hỗ trợ, gợi ý | Mô phỏng trong bản demo |
| [UC3.08](#uc3-08) | Yêu cầu đánh giá lại | Mô phỏng trong bản demo |

### Nhóm 4 — Quản lý kết luận và kế hoạch điều trị (10 ca)

| Mã | Tên Use Case | Phạm vi |
| --- | --- | --- |
| [UC4.01](#uc4-01) | Ghi, xác nhận kết luận và hướng xử trí | Hiện thực một phần |
| [UC4.02](#uc4-02) | Xem xét và phản hồi gợi ý hỗ trợ | Mô phỏng trong bản demo |
| [UC4.03](#uc4-03) | Lập, sửa dự thảo kế hoạch điều trị | Hiện thực một phần |
| [UC4.04](#uc4-04) | Lập phương án thuốc và yêu cầu rà soát | Hiện thực một phần |
| [UC4.05](#uc4-05) | Lập kế hoạch theo dõi và tái khám | Hiện thực một phần |
| [UC4.06](#uc4-06) | Xác nhận kế hoạch điều trị | Hiện thực một phần |
| [UC4.07](#uc4-07) | Điều chỉnh kế hoạch đã xác nhận | Giai đoạn mở rộng |
| [UC4.08](#uc4-08) | Công bố kết quả và kế hoạch điều trị | Giai đoạn mở rộng |
| [UC4.09](#uc4-09) | Cập nhật hoặc thu hồi nội dung đã công bố | Giai đoạn mở rộng |
| [UC4.10](#uc4-10) | Hoàn tất quy trình bốn module mô phỏng | Mô phỏng trong bản demo |

### Nhóm 5 — Hỗ trợ bệnh nhân ngoại trú (6 ca)

| Mã | Tên Use Case | Phạm vi |
| --- | --- | --- |
| [UC5.01](#uc5-01) | Đặt lịch khám | Giai đoạn mở rộng |
| [UC5.02](#uc5-02) | Xem lịch khám và trạng thái | Giai đoạn mở rộng |
| [UC5.03](#uc5-03) | Xem kết quả và kế hoạch đã công bố | Giai đoạn mở rộng |
| [UC5.04](#uc5-04) | Nhận và xem thông báo | Giai đoạn mở rộng |
| [UC5.05](#uc5-05) | Nhận nhắc lịch khám | Giai đoạn mở rộng |
| [UC5.06](#uc5-06) | Nhận nhắc thuốc theo kế hoạch | Giai đoạn mở rộng |

### Nhóm 6 — Quản trị hệ thống và dữ liệu dùng chung (12 ca)

| Mã | Tên Use Case | Phạm vi |
| --- | --- | --- |
| [UC6.01](#uc6-01) | Đăng ký tài khoản bệnh nhân | Giai đoạn mở rộng |
| [UC6.02](#uc6-02) | Đăng nhập, đăng xuất | MVP hiện tại |
| [UC6.03](#uc6-03) | Cập nhật thông tin tài khoản | MVP hiện tại |
| [UC6.04](#uc6-04) | Khôi phục truy cập tài khoản | MVP hiện tại |
| [UC6.05](#uc6-05) | Quản lý tài khoản người dùng | MVP hiện tại |
| [UC6.06](#uc6-06) | Quản lý vai trò và quyền truy cập | MVP hiện tại |
| [UC6.07](#uc6-07) | Quản lý danh mục dùng chung | Hiện thực một phần |
| [UC6.08](#uc6-08) | Quản lý phiên bản biểu mẫu và trường dữ liệu | MVP hiện tại |
| [UC6.09](#uc6-09) | Tra cứu nhật ký hệ thống | MVP hiện tại |
| [UC6.12](#uc6-12) | Sao lưu và khôi phục dữ liệu | Vận hành; chưa nghiệm thu |
| [UC6.13](#uc6-13) | Yêu cầu đổi trạng thái hồ sơ bệnh nhân | MVP hiện tại |
| [UC6.14](#uc6-14) | Quản lý trạng thái hồ sơ và duyệt yêu cầu | MVP hiện tại |

<a id="nhom-1"></a>

## 4. Nhóm 1 — Quản lý hồ sơ bệnh án, lượt khám

<a id="uc1-01"></a>

### UC1.01 Tra cứu hồ sơ bệnh án

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.01 Tra cứu hồ sơ bệnh án |
| **Mục tiêu** | Tra cứu hồ sơ bệnh án đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ hoặc Nhân viên y tế được cấp quyền cho đúng thao tác và hồ sơ. |
| **Sự kiện bắt đầu** | Người dùng chọn tra cứu hồ sơ bệnh án. |
| **Tiền điều kiện** | Người dùng đã đăng nhập và có quyền tra cứu trong phạm vi được giao. |
| **Luồng chính** | **1.** Người dùng nhập mã hồ sơ, số định danh cá nhân khi có hoặc thông tin người bệnh.<br>**2.** Hệ thống tìm các hồ sơ phù hợp trong phạm vi được phép xem.<br>**3.** Người dùng đối chiếu thông tin và chọn hồ sơ.<br>**4.** Hệ thống hiển thị thông tin hành chính, tóm tắt theo lượt gần nhất và danh sách lượt khám theo quyền; dữ liệu có thời điểm/nguồn để đối chiếu. |
| **Luồng thay thế và ngoại lệ** | **2a.** Không có kết quả: thông báo không tìm thấy; người dùng sửa tiêu chí hoặc chuyển [UC1.02](#uc1-02) nếu có quyền.<br>**3a.** Có nhiều hồ sơ phù hợp: yêu cầu đối chiếu thêm thông tin, chưa tự chọn một hồ sơ. |
| **Hậu điều kiện** | Hiển thị đúng hồ sơ được phép xem; việc tra cứu không tự mở hoặc bắt đầu lượt khám. Nhân viên y tế chỉ thực hiện phần được cấp quyền; xác nhận kết luận và kế hoạch điều trị thuộc Bác sĩ. |
| **Truy vết** | [FR01](RTM.md#fr01); BDD liên quan: [BDD01](User-Stories.md#bdd01), [BDD40](User-Stories.md#bdd40) |

<a id="uc1-02"></a>

### UC1.02 Tạo hồ sơ bệnh án

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.02 Tạo hồ sơ bệnh án |
| **Mục tiêu** | Tạo hồ sơ bệnh án đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ hoặc Nhân viên y tế được cấp quyền cho đúng thao tác và hồ sơ. |
| **Sự kiện bắt đầu** | Người dùng chọn tạo hồ sơ bệnh án. |
| **Tiền điều kiện** | Người thao tác đã đăng nhập, có quyền tạo hồ sơ và đã tra cứu để hạn chế trùng. |
| **Luồng chính** | **1.** Người thao tác nhập thông tin hành chính tối thiểu theo mẫu, số định danh cá nhân và mã nguồn nếu có.<br>**2.** Hệ thống kiểm tra trường bắt buộc, kiểu dữ liệu và dấu hiệu trùng định danh.<br>**3.** Người thao tác đối chiếu các hồ sơ nghi trùng; nếu không phải cùng người, xác nhận tạo mới.<br>**4.** Hệ thống cấp mã BN-xxxxx duy nhất, ổn định, lưu người/thời điểm tạo và hiển thị hồ sơ. |
| **Luồng thay thế và ngoại lệ** | **2a.** Thông tin bắt buộc chưa hợp lệ: chỉ rõ trường cần bổ sung, chưa tạo hồ sơ.<br>**2b.** Có hồ sơ cùng định danh hoặc nghi trùng: yêu cầu đối chiếu, không gộp chỉ theo tên. Dùng hồ sơ có sẵn khi xác minh đúng người.<br>**1a.** Chưa có CCCD hoặc dữ liệu khám: để NULL theo quy định trường; không bắt có kết quả chuyên môn mới cho tạo hồ sơ. |
| **Hậu điều kiện** | Có hồ sơ bệnh nhân với mã BN riêng, dùng để liên kết nhiều lượt khám. Chưa tự mở lượt hoặc cấp quyền cho tài khoản bệnh nhân; dữ liệu chuyên môn và ICD được lưu theo lượt phù hợp. Nhân viên y tế chỉ thực hiện phần được cấp quyền; xác nhận kết luận và kế hoạch điều trị thuộc Bác sĩ. |
| **Truy vết** | [FR01](RTM.md#fr01); BDD liên quan: [BDD01](User-Stories.md#bdd01), [BDD40](User-Stories.md#bdd40) |

<a id="uc1-03"></a>

### UC1.03 Cập nhật thông tin hành chính

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.03 Cập nhật thông tin hành chính |
| **Mục tiêu** | Cập nhật thông tin hành chính đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ hoặc Nhân viên y tế được cấp quyền cho đúng thao tác và hồ sơ. |
| **Sự kiện bắt đầu** | Người dùng chọn cập nhật thông tin hành chính. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền cập nhật và đã chọn đúng hồ sơ. |
| **Luồng chính** | **1.** Người dùng mở thông tin hành chính của hồ sơ.<br>**2.** Người dùng bổ sung hoặc sửa thông tin cần thiết.<br>**3.** Hệ thống kiểm tra dữ liệu, dấu hiệu trùng và xung đột với liên kết định danh hiện có.<br>**4.** Người dùng lưu; hệ thống cập nhật, giữ mã hồ sơ và lịch sử thay đổi. |
| **Luồng thay thế và ngoại lệ** | **3a.** Thông tin không hợp lệ: chỉ rõ trường cần sửa, quay lại bước 2.<br>**3b.** Thay đổi định danh gây trùng hoặc mâu thuẫn liên kết: giữ dữ liệu hiện tại, yêu cầu xác minh theo quyền trước khi cập nhật. |
| **Hậu điều kiện** | Thông tin hành chính được cập nhật có dấu vết, giữ mã BN. Không sửa dữ liệu lâm sàng qua chức năng hành chính; thông tin tại lượt cũ không tự bị viết lại. |
| **Truy vết** | [FR01](RTM.md#fr01); BDD liên quan: [BDD01](User-Stories.md#bdd01), [BDD40](User-Stories.md#bdd40) |

<a id="uc1-04"></a>

### UC1.04 Liên kết tài khoản bệnh nhân với bệnh án

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.04 Liên kết tài khoản bệnh nhân với bệnh án |
| **Mục tiêu** | Liên kết tài khoản bệnh nhân với bệnh án đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ hoặc Nhân viên y tế được cấp quyền cho đúng thao tác và hồ sơ. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đăng nhập và có quyền liên kết; có tài khoản bệnh nhân và hồ sơ cần đối chiếu. |
| **Luồng chính** | **1.** Người dùng chọn tài khoản và hồ sơ bệnh nhân cần liên kết.<br>**2.** Hệ thống hiển thị thông tin đối chiếu và tình trạng liên kết hiện có.<br>**3.** Người dùng xác minh chủ tài khoản với hồ sơ theo cách đã thống nhất và xác nhận liên kết.<br>**4.** Hệ thống lưu liên kết, người/thời điểm thực hiện và cấp phạm vi xem tương ứng. |
| **Luồng thay thế và ngoại lệ** | **2a.** Có liên kết mâu thuẫn: dừng thay thế và yêu cầu người có quyền xử lý; CCCD nhập đơn lẻ không đủ để tự liên kết.<br>**3a.** Chưa đủ bằng chứng hoặc thông tin không khớp: giữ chờ xác minh, chưa cấp quyền xem. |
| **Hậu điều kiện** | Tài khoản đã xác minh được liên kết đúng hồ sơ và chỉ xem nội dung được công bố; không tạo một bệnh án chuyên môn thứ hai. Nhân viên y tế chỉ thực hiện phần được cấp quyền; xác nhận kết luận và kế hoạch điều trị thuộc Bác sĩ. |
| **Truy vết** | [FR02](RTM.md#fr02); BDD liên quan: [BDD20](User-Stories.md#bdd20), [BDD14](User-Stories.md#bdd14), [BDD46](User-Stories.md#bdd46), [BDD47](User-Stories.md#bdd47) |

<a id="uc1-05"></a>

### UC1.05 Quản lý khung giờ khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.05 Quản lý khung giờ khám |
| **Mục tiêu** | Quản lý khung giờ khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Nhân viên y tế (theo quyền) phụ trách khung giờ hoặc lịch hẹn. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đăng nhập và có quyền quản lý khung giờ của đơn vị khám. |
| **Luồng chính** | **1.** Người dùng chọn cơ sở/đơn vị khám và khoảng ngày cần quản lý.<br>**2.** Hệ thống hiển thị khung giờ, sức chứa và số lịch đã xác nhận.<br>**3.** Người dùng tạo hoặc cập nhật khung giờ và sức chứa.<br>**4.** Hệ thống kiểm tra, lưu thay đổi và cập nhật khả năng đặt lịch trên các kênh đặt lịch đã triển khai. |
| **Luồng thay thế và ngoại lệ** | **4a.** Khung giờ hoặc sức chứa không hợp lệ: báo lý do, quay lại bước 3.<br>**4b.** Thay đổi ảnh hưởng lịch đã xác nhận: chỉ rõ các lịch liên quan và yêu cầu xử lý theo quy tắc lịch; chưa tự hủy hoặc làm vượt sức chứa. |
| **Hậu điều kiện** | Khung giờ hợp lệ được dùng chung cho các kênh đặt lịch; lịch đã xác nhận được bảo toàn cho đến khi có xử lý phù hợp. |
| **Truy vết** | [FR03](RTM.md#fr03); BDD liên quan: [BDD39](User-Stories.md#bdd39), [BDD10](User-Stories.md#bdd10) |

<a id="uc1-06"></a>

### UC1.06 Quản lý lịch hẹn tại quầy

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.06 Quản lý lịch hẹn tại quầy |
| **Mục tiêu** | Quản lý lịch hẹn tại quầy đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Nhân viên y tế (theo quyền) phụ trách khung giờ hoặc lịch hẹn. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền quản lý lịch; có khung giờ của đơn vị khám. |
| **Luồng chính** | **1.** Người dùng tra cứu hoặc nhập thông tin người bệnh để tạo/cập nhật lịch hẹn.<br>**2.** Hệ thống hiển thị lịch liên quan và các khung giờ còn chỗ.<br>**3.** Người dùng chọn thời gian, kiểm tra thông tin và yêu cầu lưu thay đổi.<br>**4.** Hệ thống kiểm tra lại sức chứa, lưu mã/trạng thái lịch và phản ánh trên các kênh. |
| **Luồng thay thế và ngoại lệ** | **1a.** Cần đổi hoặc hủy lịch: cập nhật theo quyền và điều kiện lịch; điều chỉnh các nhắc tương lai liên quan theo [UC5.05](#uc5-05).<br>**4a.** Khung giờ đã hết chỗ: chưa xác nhận lịch, yêu cầu chọn lại tại bước 2. |
| **Hậu điều kiện** | Lịch hẹn được quản lý trên cùng dữ liệu với kênh bệnh nhân khi triển khai. Lịch hẹn và lượt khám có mã/trạng thái riêng; không tự tạo lượt chỉ từ việc đặt lịch. |
| **Truy vết** | [FR03](RTM.md#fr03); BDD liên quan: [BDD39](User-Stories.md#bdd39), [BDD10](User-Stories.md#bdd10) |

<a id="uc1-07"></a>

### UC1.07 Tiếp nhận và mở lượt khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.07 Tiếp nhận và mở lượt khám |
| **Mục tiêu** | Tiếp nhận và mở lượt khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Nhân viên y tế (nurse). |
| **Sự kiện bắt đầu** | NVYT chọn Mở lượt khám. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền mở lượt; hồ sơ bệnh nhân được phép tiếp nhận và có biểu mẫu phát hành hợp lệ. |
| **Luồng chính** | **1.** Tra cứu và xác nhận đúng bệnh nhân trước khi mở lượt.<br>**2.** Nhập thời điểm và thông tin tiếp nhận cần thiết theo biểu mẫu.<br>**3.** Hệ thống tạo mã lượt duy nhất, gắn patient_id và phiên bản biểu mẫu tại thời điểm tạo.<br>**4.** Hiển thị lượt ở intake; NVYT nhập phần hành chính, sinh hiệu được cấp quyền và lưu nháp. |
| **Luồng thay thế và ngoại lệ** | **E1.** Hồ sơ bị khóa/lưu trữ hoặc không đủ quyền: từ chối theo chính sách, chưa tạo lượt.<br>**E2.** Không có phiên bản hợp lệ hoặc dữ liệu tạo lượt sai: chỉ rõ lỗi; không mở lượt thành công giả.<br>**E3.** Không tự chuyển waiting, gán bác sĩ hay chạy module khi mới tạo lượt. |
| **Hậu điều kiện** | Lượt mới thuộc đúng bệnh nhân, có phiên bản mẫu cố định, người/thời điểm tạo và trạng thái intake. |
| **Truy vết** | [FR04](RTM.md#fr04); BDD liên quan: [BDD17](User-Stories.md#bdd17), [BDD61](User-Stories.md#bdd61) |

<a id="uc1-08"></a>

### UC1.08 Cập nhật dữ liệu lâm sàng

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.08 Cập nhật dữ liệu lâm sàng |
| **Mục tiêu** | Cập nhật dữ liệu lâm sàng đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | NVYT trên phần tiếp nhận; bác sĩ trên lượt đã nhận. |
| **Sự kiện bắt đầu** | Người có quyền chọn Lưu nháp. |
| **Tiền điều kiện** | Đã đăng nhập; NVYT có quyền trên lượt intake do mình tiếp nhận hoặc bác sĩ có quyền trên lượt được phân công và trạng thái cho phép. |
| **Luồng chính** | **1.** Mở đúng bệnh nhân, lượt khám và phiên bản biểu mẫu.<br>**2.** Nhập giá trị hoặc chọn Chưa rõ theo từng trường; bổ sung lý do khi quy tắc yêu cầu.<br>**3.** Bác sĩ ghi dữ liệu lặp về thuốc, dị ứng, kết quả xét nghiệm và thời điểm/đơn vị tương ứng.<br>**4.** Yêu cầu lưu nháp; hệ thống kiểm tra quyền, kiểu, giá trị, thành viên biểu mẫu và phiên bản dữ liệu.<br>**5.** Lưu trong giao dịch, trả phiên bản mới; nếu đầu vào hỗ trợ thay đổi, đánh dấu các kết quả/quyết định bị ảnh hưởng cần xem lại. |
| **Luồng thay thế và ngoại lệ** | **E1.** NVYT ghi trường chuyên môn, sửa khi waiting chưa rút hoặc gọi API xác nhận: từ chối.<br>**E2.** Lỗi theo trường hoặc lựa chọn không thuộc trường: báo rõ, không biến giá trị lỗi thành hợp lệ.<br>**E3.** Hai phiên cùng sửa: phát hiện phiên bản cũ; tải lại và đối chiếu trước khi lưu.<br>**E4.** Lượt đã confirmed: không ghi đè trực tiếp; chuyển UC1.16. |
| **Hậu điều kiện** | Lưu đúng dữ liệu theo lượt/mẫu; lưu nháp không tự xác nhận lượt hoặc chứng minh đủ đầu vào module. |
| **Truy vết** | [FR05](RTM.md#fr05); BDD liên quan: [BDD02](User-Stories.md#bdd02), [BDD09](User-Stories.md#bdd09), [BDD43](User-Stories.md#bdd43), [BDD62](User-Stories.md#bdd62), [BDD63](User-Stories.md#bdd63), [BDD65](User-Stories.md#bdd65) |

<a id="uc1-09"></a>

### UC1.09 Ghi nhận chỉ định cận lâm sàng

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.09 Ghi nhận chỉ định cận lâm sàng |
| **Mục tiêu** | Ghi nhận chỉ định cận lâm sàng đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Ranh giới hiện thực** | Chưa có quy trình y lệnh cận lâm sàng độc lập/test_order trong bản chạy. Gợi ý M2 và nhập kết quả UC1.10 không chứng minh đã hiện thực Use Case này. |
| **Tác nhân chính** | Bác sĩ được phân quyền; đây là người quyết định và ghi nhận chỉ định trong phạm vi hiện tại. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đăng nhập, chọn đúng lượt được phép cập nhật; có quyết định chỉ định của bác sĩ. |
| **Luồng chính** | **1.** Người dùng mở phần chỉ định của lượt khám.<br>**2.** Người dùng chọn xét nghiệm/thăm dò và nhập nội dung chỉ định theo quyết định bác sĩ.<br>**3.** Hệ thống kiểm tra thông tin và hiển thị để đối chiếu với chỉ định đã có.<br>**4.** Người dùng lưu; hệ thống ghi chỉ định do Bác sĩ quyết định vào đúng lượt, lưu người/thời điểm và phân biệt với gợi ý Lab/Test. |
| **Luồng thay thế và ngoại lệ** | **2a.** Mới có gợi ý Lab/Test: bác sĩ phải xem xét và quyết định trước khi ghi thành chỉ định.<br>**3a.** Thiếu thông tin bắt buộc hoặc không rõ quyết định bác sĩ: yêu cầu bổ sung, chưa lưu như chỉ định chính thức. |
| **Hậu điều kiện** | Chỉ định được ghi đúng lượt và thẩm quyền; chưa đồng nghĩa đã thực hiện xét nghiệm hoặc đã gửi lệnh sang LIS/RIS. |
| **Truy vết** | [FR06](RTM.md#fr06); BDD liên quan: [BDD18](User-Stories.md#bdd18), [BDD21](User-Stories.md#bdd21) |

<a id="uc1-10"></a>

### UC1.10 Ghi nhận kết quả cận lâm sàng

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.10 Ghi nhận kết quả cận lâm sàng |
| **Mục tiêu** | Ghi nhận kết quả cận lâm sàng đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt khám. |
| **Sự kiện bắt đầu** | Bác sĩ bổ sung kết quả thực tế. |
| **Tiền điều kiện** | Có kết quả cận lâm sàng thực tế và lượt ở trạng thái cho phép nhập. |
| **Luồng chính** | **1.** Mở mục kết quả xét nghiệm/thăm dò của đúng lượt.<br>**2.** Nhập mã chỉ số, giá trị, đơn vị, thời điểm và thông tin nguồn khi có.<br>**3.** Thêm nhiều kết quả theo thời điểm mà vẫn phân biệt từng bản ghi.<br>**4.** Kiểm tra và lưu dữ liệu; kết quả hỗ trợ bị ảnh hưởng được đánh dấu cần đánh giá lại. |
| **Luồng thay thế và ngoại lệ** | **E1.** Chỉ có gợi ý xét nghiệm: không điền thành kết quả thực đo.<br>**E2.** Không rõ đơn vị hoặc giá trị chưa có: giữ trạng thái thiếu/Chưa rõ phù hợp, không tự đổi đơn vị hoặc suy giá trị.<br>**E3.** Dữ liệu không hợp lệ hoặc lượt không được phép sửa: báo lỗi. |
| **Hậu điều kiện** | Kết quả gắn đúng lượt, chỉ số và thời điểm; chưa tự thành chỉ định điện tử hoặc đánh giá chuyên môn. |
| **Truy vết** | [FR06](RTM.md#fr06); BDD liên quan: [BDD18](User-Stories.md#bdd18), [BDD21](User-Stories.md#bdd21) |

<a id="uc1-11"></a>

### UC1.11 Tra cứu lịch sử khám và điều trị

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.11 Tra cứu lịch sử khám và điều trị |
| **Mục tiêu** | Tra cứu lịch sử khám và điều trị đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ hoặc Nhân viên y tế được cấp quyền cho đúng thao tác và hồ sơ. |
| **Sự kiện bắt đầu** | Người dùng chọn tra cứu lịch sử khám và điều trị. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền xem và đã chọn đúng hồ sơ. |
| **Luồng chính** | **1.** Người dùng mở lịch sử khám và điều trị.<br>**2.** Hệ thống hiển thị các lượt/đợt và thông tin theo thời gian.<br>**3.** Người dùng chọn lượt hoặc nội dung cần đối chiếu.<br>**4.** Hệ thống hiển thị dữ liệu, thuốc, kết luận và kế hoạch với thời điểm/phiên bản tương ứng. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa có lịch sử: thông báo chưa có dữ liệu, giữ nguyên hồ sơ.<br>**4a.** Dữ liệu nội trú chưa được cung cấp: chỉ hiển thị liên kết/tóm tắt hiện có, không suy ra diễn biến điều trị chi tiết. |
| **Hậu điều kiện** | Người dùng xem được lịch sử trong phạm vi quyền; dữ liệu cũ được phân biệt với nội dung hiện hành. Tra cứu không cấp thêm quyền sửa dữ liệu. Nhân viên y tế chỉ thực hiện phần được cấp quyền; xác nhận kết luận và kế hoạch điều trị thuộc Bác sĩ. |
| **Truy vết** | [FR07](RTM.md#fr07); BDD liên quan: [BDD18](User-Stories.md#bdd18) |

<a id="uc1-12"></a>

### UC1.12 Hoàn tất lượt khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.12 Hoàn tất lượt khám |
| **Mục tiêu** | Hoàn tất lượt khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Bác sĩ chọn Xác nhận lượt khám. |
| **Tiền điều kiện** | Đã nhận lượt; có quyền xác nhận và dữ liệu hiện hành ở trạng thái cho phép. |
| **Luồng chính** | **1.** Mở phần xem lại, kiểm tra đúng bệnh nhân, mã lượt và dữ liệu hiện hành.<br>**2.** Hệ thống kiểm tra các trường bắt buộc cho xác nhận, xung đột phiên bản và điều kiện an toàn.<br>**3.** Bác sĩ xử lý lỗi dữ liệu, kết quả hỗ trợ lỗi thời hoặc xác nhận an toàn còn thiếu nếu có.<br>**4.** Bác sĩ xác nhận; hệ thống kiểm tra lại trong giao dịch, chuyển confirmed và lưu người/thời điểm.<br>**5.** Khóa sửa trực tiếp, giữ dữ liệu và lịch sử để tra cứu. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu điều kiện hoặc phiên bản đã thay đổi: chưa xác nhận, nêu lỗi và yêu cầu tải lại.<br>**E2.** Không phải bác sĩ phụ trách: từ chối kể cả gọi API trực tiếp.<br>**E3.** Chưa chạy hoặc chưa chốt đủ bốn module không tự chặn xác nhận; các điều kiện dữ liệu/an toàn thực tế vẫn phải thỏa.<br>**E4.** Cần sửa sau confirmed: tạo bản điều chỉnh ở UC1.16; không ghi đè lịch sử. |
| **Hậu điều kiện** | Lượt confirmed; không mặc định workflow bốn module đã hoàn tất hoặc đã công bố cho bệnh nhân. |
| **Truy vết** | [FR04](RTM.md#fr04); BDD liên quan: [BDD17](User-Stories.md#bdd17), [BDD61](User-Stories.md#bdd61) |

<a id="uc1-13"></a>

### UC1.13 Gửi lượt khám vào hàng chờ

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.13 Gửi lượt khám vào hàng chờ |
| **Mục tiêu** | Gửi lượt khám vào hàng chờ đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | NVYT tiếp nhận lượt. |
| **Sự kiện bắt đầu** | NVYT chọn Gửi hàng chờ. |
| **Tiền điều kiện** | Lượt do mình tiếp nhận đang intake; có quyền gửi. |
| **Luồng chính** | **1.** Xem lại hành chính và sinh hiệu tiếp nhận.<br>**2.** Chọn Gửi hàng chờ; hệ thống kiểm tra chiều cao, cân nặng, huyết áp tâm thu/tâm trương và mạch theo quy tắc hiện hành.<br>**3.** Chấp nhận giá trị hợp lệ hoặc Chưa rõ có chủ ý cho các trường được phép; chưa điền không được xem là đã đánh giá.<br>**4.** Chuyển waiting, ghi người/thời điểm gửi và tăng phiên bản dữ liệu. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu hoặc sai sinh hiệu: trả lỗi theo trường, giữ intake.<br>**E2.** Trạng thái đã thay đổi hoặc mất quyền: từ chối; không báo đã gửi thành công.<br>**E3.** Ở waiting, muốn sửa tiếp nhận phải rút theo UC1.14 trước khi bác sĩ nhận. |
| **Hậu điều kiện** | Lượt xuất hiện ở hàng chờ theo quyền; chưa có bác sĩ nhận. |
| **Truy vết** | [FR47](RTM.md#fr47); BDD liên quan: [BDD51](User-Stories.md#bdd51), [BDD52](User-Stories.md#bdd52) |

<a id="uc1-14"></a>

### UC1.14 Rút lượt khỏi hàng chờ

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.14 Rút lượt khỏi hàng chờ |
| **Mục tiêu** | Rút lượt khỏi hàng chờ đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | NVYT đã tiếp nhận lượt. |
| **Sự kiện bắt đầu** | NVYT chọn Rút lượt. |
| **Tiền điều kiện** | Lượt còn waiting, do mình tạo và chưa được bác sĩ nhận. |
| **Luồng chính** | **1.** Chọn lượt đã gửi và yêu cầu rút.<br>**2.** Hệ thống kiểm tra lại quyền và trạng thái khi cập nhật.<br>**3.** Chuyển intake, xóa mốc gửi hiện hành theo quy tắc, ghi nhật ký và trả phiên bản mới. |
| **Luồng thay thế và ngoại lệ** | **E1.** Bác sĩ đã nhận trước hoặc trạng thái không còn waiting: báo xung đột, không rút.<br>**E2.** Người khác yêu cầu rút ngoài quyền: từ chối. |
| **Hậu điều kiện** | Lượt trở lại tiếp nhận để bổ sung; nếu bác sĩ đã nhận thì lượt giữ nguyên trách nhiệm. |
| **Truy vết** | [FR48](RTM.md#fr48); BDD liên quan: [BDD53](User-Stories.md#bdd53), [BDD54](User-Stories.md#bdd54) |

<a id="uc1-15"></a>

### UC1.15 Bác sĩ nhận lượt khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.15 Bác sĩ nhận lượt khám |
| **Mục tiêu** | Bác sĩ nhận lượt khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ. |
| **Sự kiện bắt đầu** | Bác sĩ chọn Nhận khám từ hàng chờ. |
| **Tiền điều kiện** | Đã đăng nhập; được quyền xem hàng chờ và nhận lượt. |
| **Luồng chính** | **1.** Mở danh sách chờ, đối chiếu bệnh nhân và thông tin tiếp nhận.<br>**2.** Chọn Nhận khám.<br>**3.** Hệ thống cập nhật có điều kiện chỉ khi lượt vẫn waiting.<br>**4.** Gán bác sĩ phụ trách, ghi thời điểm nhận, chuyển in_progress và hiển thị trong danh sách lượt của tôi. |
| **Luồng thay thế và ngoại lệ** | **E1.** Hai bác sĩ cùng nhận: chỉ một cập nhật thành công; yêu cầu còn lại nhận thông báo lượt không còn chờ.<br>**E2.** Rút lượt và nhận lượt đồng thời: chỉ thao tác thỏa trạng thái tại thời điểm cập nhật được thực hiện.<br>**E3.** Bác sĩ khác mở/sửa lượt đã nhận: kiểm tra quyền, không cấp quyền chỉ vì biết mã lượt. |
| **Hậu điều kiện** | Một bác sĩ phụ trách lượt; không sử dụng bảng phân công bệnh nhân cũ làm căn cứ thay thế. |
| **Truy vết** | [FR49](RTM.md#fr49); BDD liên quan: [BDD55](User-Stories.md#bdd55), [BDD56](User-Stories.md#bdd56) |

<a id="uc1-16"></a>

### UC1.16 Điều chỉnh dữ liệu lượt đã xác nhận

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC1.16 Điều chỉnh dữ liệu lượt đã xác nhận |
| **Mục tiêu** | Điều chỉnh dữ liệu lượt đã xác nhận đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Bác sĩ chọn Tạo bản điều chỉnh. |
| **Tiền điều kiện** | Lượt đang confirmed; đã xác định lý do cần sửa và có phiên bản hiện hành. |
| **Luồng chính** | **1.** Nhập lý do sửa đổi, tối thiểu theo kiểm tra của giao diện/hợp đồng.<br>**2.** Yêu cầu tạo bản sửa; hệ thống khóa và kiểm tra phiên bản.<br>**3.** Lưu snapshot trước sửa, số bản sửa, lý do và người/thời điểm.<br>**4.** Mở lại lượt ở in_progress để sửa dữ liệu theo quyền; đánh dấu hỗ trợ bị ảnh hưởng cần xem lại.<br>**5.** Sau chỉnh sửa, thực hiện UC1.12 để xác nhận lại khi đủ điều kiện. |
| **Luồng thay thế và ngoại lệ** | **E1.** Không có lý do hợp lệ, lượt chưa confirmed hoặc phiên bản cũ: từ chối tạo bản sửa.<br>**E2.** Lưu bản sửa thất bại: không báo đã mở lại thành công.<br>**E3.** Không đồng nhất bản sửa lượt khám với phiên bản kế hoạch điều trị đầy đủ ở UC4.07. |
| **Hậu điều kiện** | Giữ được dữ liệu trước sửa; lượt chưa được coi là xác nhận lại chỉ vì đã tạo snapshot. |
| **Truy vết** | [FR50](RTM.md#fr50); BDD liên quan: [BDD57](User-Stories.md#bdd57) |

<a id="nhom-2"></a>

## 5. Nhóm 2 — Tiếp nhận và tiền xử lý dữ liệu

<a id="uc2-01"></a>

### UC2.01 Tiếp nhận dữ liệu viện vào hồ sơ bệnh án

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.01 Tiếp nhận dữ liệu viện vào hồ sơ bệnh án |
| **Mục tiêu** | Tiếp nhận dữ liệu viện vào hồ sơ bệnh án đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ khởi tạo thao tác; HIS là nguồn file, không thao tác trực tiếp trên sản phẩm. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bác sĩ đã đăng nhập, có quyền nhập file; có tệp từ HIS và đặc tả/cấu hình đọc phù hợp. Không yêu cầu kết nối trực tiếp HIS. |
| **Luồng chính** | **1.** Bác sĩ chọn file do HIS/EMR cung cấp, nguồn và cấu hình dữ liệu phù hợp.<br>**2.** Hệ thống đọc file, cấp mã lần nhập và lưu thông tin nguồn, người/thời điểm cùng dữ liệu gốc hoặc tham chiếu.<br>**3.** Hệ thống thực hiện [UC2.02](#uc2-02)–[UC2.05](#uc2-05): đối chiếu hồ sơ/lượt, kiểm tra, chuẩn hóa và kiểm soát trùng/bản sửa.<br>**4.** Hệ thống hiển thị bản xem trước với đúng đích, giá trị cũ/mới, dữ liệu thiếu/lỗi và xung đột; Bác sĩ chọn phần đủ điều kiện để nhập.<br>**5.** Bác sĩ kiểm tra và xác nhận nhập; hệ thống kiểm tra lại quyền, phiên bản đích và cấu hình trước khi ghi đúng phần được xác nhận vào bệnh án sản phẩm.<br>**6.** Hệ thống lưu nguồn, người/thời điểm và kết quả từng phần; Bác sĩ kiểm tra qua [UC2.12](#uc2-12). |
| **Luồng thay thế và ngoại lệ** | **2a.** Không đọc được hoặc sai cấu trúc: báo lỗi, không ghi dữ liệu khám.<br>**3a.** Mơ hồ mã hồ sơ/lượt hoặc thiếu quy tắc: giữ chờ/báo lỗi, không gán theo tên hay lượt đang mở.<br>**4a.** Bác sĩ dừng trước xác nhận: giữ lần nhập để tra cứu, chưa ghi giá trị vào bệnh án. NULL từ file không tự xóa giá trị đang có.<br>**5a.** Dữ liệu đích/cấu hình thay đổi sau xem trước: đối chiếu và xác nhận lại. Lưu lỗi hoặc mất phản hồi phải kiểm tra trạng thái; thử lại không nhân bản dữ liệu. |
| **Hậu điều kiện** | Phần được Bác sĩ xác nhận được lưu đúng hồ sơ/lượt của sản phẩm, có kết quả đã ghi/chưa ghi và lịch sử. Chỉ tải file hoặc xem trước chưa làm thay đổi dữ liệu khám. HIS/EMR cung cấp dữ liệu qua file, không xác nhận thay Bác sĩ và không nhận ghi trả trong demo. |
| **Truy vết** | [FR08](RTM.md#fr08), [FR13](RTM.md#fr13); BDD liên quan: [BDD15](User-Stories.md#bdd15), [BDD03](User-Stories.md#bdd03), [BDD16](User-Stories.md#bdd16), [BDD04](User-Stories.md#bdd04), [BDD05](User-Stories.md#bdd05), [BDD06](User-Stories.md#bdd06), [BDD41](User-Stories.md#bdd41) |

<a id="uc2-02"></a>

### UC2.02 Đối chiếu hồ sơ và lượt khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.02 Đối chiếu hồ sơ và lượt khám |
| **Mục tiêu** | Đối chiếu hồ sơ và lượt khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Kế thừa Bác sĩ của [UC2.01](#uc2-01); hành vi được bao gồm, không khởi tạo độc lập. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đọc được file theo đặc tả; có mã hồ sơ/mã nguồn, mã lượt hoặc dữ liệu liên kết để đối chiếu. |
| **Luồng chính** | **1.** Hệ thống lấy mã người bệnh, mã lượt và nguồn ghi trong file theo ánh xạ.<br>**2.** Hệ thống tra liên kết mã nguồn đã xác minh với hồ sơ BN và lượt trong sản phẩm.<br>**3.** Hệ thống kiểm tra mã lượt thuộc đúng người bệnh, nguồn và phiên bản đích.<br>**4.** Hệ thống trả đích đối chiếu được hoặc danh sách phần chưa khớp cho [UC2.01](#uc2-01) hiển thị. |
| **Luồng thay thế và ngoại lệ** | **2a.** Không khớp hoặc có nhiều khả năng: giữ chờ xác minh, không tự chọn hồ sơ/lượt hay tạo trùng.<br>**3a.** Mã lượt thuộc người khác hoặc liên kết mâu thuẫn: chặn ghi; sửa liên kết qua thao tác có quyền và đối chiếu lại. |
| **Hậu điều kiện** | Xác định được đúng đích hoặc trạng thái chưa đối chiếu được. Kết quả đối chiếu không tự cấp quyền hoặc ghi dữ liệu lâm sàng. |
| **Truy vết** | [FR09](RTM.md#fr09); BDD liên quan: [BDD15](User-Stories.md#bdd15), [BDD03](User-Stories.md#bdd03), [BDD16](User-Stories.md#bdd16), [BDD36](User-Stories.md#bdd36) |

<a id="uc2-03"></a>

### UC2.03 Kiểm tra dữ liệu hợp lệ và dữ liệu thiếu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.03 Kiểm tra dữ liệu hợp lệ và dữ liệu thiếu |
| **Mục tiêu** | Kiểm tra dữ liệu hợp lệ và dữ liệu thiếu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Kế thừa Bác sĩ của [UC2.01](#uc2-01); hành vi được bao gồm, không khởi tạo độc lập. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đọc dữ liệu từ file và có đặc tả kiểm tra áp dụng cho loại dữ liệu đó. |
| **Luồng chính** | **1.** Hệ thống kiểm tra cấu trúc và khả năng đọc dữ liệu.<br>**2.** Hệ thống kiểm tra kiểu, trường bắt buộc, giá trị và đơn vị theo đặc tả.<br>**3.** Hệ thống phân biệt hợp lệ, không hợp lệ, chưa có và không áp dụng; báo theo dòng/trường để xử lý.<br>**4.** Hệ thống trả kết quả kiểm tra và danh sách lỗi/thiếu cho [UC2.01](#uc2-01). |
| **Luồng thay thế và ngoại lệ** | **1a.** Không đọc được cấu trúc: ghi lỗi và dừng xử lý phần dữ liệu đó.<br>**2a.** Sai hoặc thiếu dữ liệu: chỉ rõ trường và mức ảnh hưởng theo quy tắc; không thay NULL bằng 0, Không hoặc giá trị bình thường; không dùng dữ liệu lỗi như đã hợp lệ. |
| **Hậu điều kiện** | Phần đủ điều kiện được nhận diện; phần lỗi/thiếu được giữ đúng trạng thái để xử lý tiếp, chưa tự kết luận lâm sàng. |
| **Truy vết** | [FR10](RTM.md#fr10); BDD liên quan: [BDD15](User-Stories.md#bdd15), [BDD03](User-Stories.md#bdd03), [BDD16](User-Stories.md#bdd16) |

<a id="uc2-04"></a>

### UC2.04 Chuẩn hóa dữ liệu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.04 Chuẩn hóa dữ liệu |
| **Mục tiêu** | Chuẩn hóa dữ liệu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Kế thừa Bác sĩ của [UC2.01](#uc2-01); hành vi được bao gồm, không khởi tạo độc lập. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Có dữ liệu đủ điều kiện chuyển đổi và bộ ánh xạ/đơn vị/ngày giờ được phép áp dụng. |
| **Luồng chính** | **1.** Hệ thống xác định trường, mã, đơn vị và thời gian của dữ liệu nguồn.<br>**2.** Hệ thống chọn quy tắc chuẩn hóa tương ứng.<br>**3.** Hệ thống chuyển sang cách biểu diễn chung và giữ giá trị gốc, nguồn, phiên bản quy tắc.<br>**4.** Hệ thống kiểm tra dữ liệu sau chuyển đổi và trả kết quả cho [UC2.01](#uc2-01). |
| **Luồng thay thế và ngoại lệ** | **2a.** Không có hoặc có nhiều quy tắc mâu thuẫn: giữ chờ xử lý, không tự suy phép đổi.<br>**3a.** Dữ liệu đã đúng cách biểu diễn: kiểm tra rồi giữ nguyên; giá trị bất thường không được sửa thành bình thường. |
| **Hậu điều kiện** | Có dữ liệu chuẩn hóa truy được nguồn/quy tắc hoặc trạng thái chờ rõ ràng; chỉ phần đủ điều kiện được đưa vào xem trước và được ghi sau xác nhận [UC2.01](#uc2-01). |
| **Truy vết** | [FR11](RTM.md#fr11); BDD liên quan: [BDD15](User-Stories.md#bdd15), [BDD03](User-Stories.md#bdd03), [BDD16](User-Stories.md#bdd16) |

<a id="uc2-05"></a>

### UC2.05 Kiểm soát dữ liệu trùng và bản sửa

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.05 Kiểm soát dữ liệu trùng và bản sửa |
| **Mục tiêu** | Kiểm soát dữ liệu trùng và bản sửa đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Kế thừa Bác sĩ của [UC2.01](#uc2-01); hành vi được bao gồm, không khởi tạo độc lập. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Có dữ liệu file đã đọc/đối chiếu và lịch sử lần nhập, phiên bản dữ liệu đích để so sánh. |
| **Luồng chính** | **1.** Hệ thống xác định nguồn, nội dung, đối tượng và mã thao tác/lần nhập để đối chiếu với lịch sử.<br>**2.** Hệ thống phân biệt thử lại cùng thao tác với lần nhập mới, dữ liệu trùng, bản sửa hoặc xung đột.<br>**3.** Hệ thống so sánh giá trị nguồn và phiên bản bệnh án hiện hành; đánh dấu phần giữ nguyên, thay đổi hoặc cần xử lý.<br>**4.** Hệ thống trả kết quả cho xem trước; khi xác nhận nhập, kiểm tra lại để không nhân bản hoặc ghi đè bản mới âm thầm. |
| **Luồng thay thế và ngoại lệ** | **2a.** Cùng thao tác đã ghi nhưng mất phản hồi: trả trạng thái đã lưu, không ghi thêm lần nữa.<br>**2b.** Tạo lần nhập mới từ cùng file sau khi dữ liệu đích đổi: đối chiếu lại với đích mới; không tự coi là thao tác cũ đã xử lý.<br>**3a.** Bản sửa mâu thuẫn hoặc không rõ quan hệ: giữ chờ, không coi dữ liệu đến sau mặc nhiên đúng. |
| **Hậu điều kiện** | Có thông tin trùng/bản sửa/xung đột để Bác sĩ xem xét tại [UC2.01](#uc2-01); không tự sửa dữ liệu lâm sàng hoặc làm mất lịch sử. |
| **Truy vết** | [FR12](RTM.md#fr12); BDD liên quan: [BDD03](User-Stories.md#bdd03), [BDD04](User-Stories.md#bdd04), [BDD05](User-Stories.md#bdd05), [BDD06](User-Stories.md#bdd06), [BDD41](User-Stories.md#bdd41) |

<a id="uc2-07"></a>

### UC2.07 Tra cứu lịch sử nhận dữ liệu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.07 Tra cứu lịch sử nhận dữ liệu |
| **Mục tiêu** | Tra cứu lịch sử nhận dữ liệu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bác sĩ đã đăng nhập và có quyền tra cứu lịch sử nhận dữ liệu của hồ sơ/lượt được giao. |
| **Luồng chính** | **1.** Bác sĩ chọn tiêu chí mã lần nhập, nguồn, hồ sơ/lượt, thời gian hoặc trạng thái.<br>**2.** Hệ thống liệt kê các lần nhận dữ liệu và các lần xử lý lại liên quan.<br>**3.** Bác sĩ chọn một lần nhập.<br>**4.** Hệ thống hiển thị nguồn, cấu hình/phiên bản, người/thời điểm và trạng thái; Bác sĩ mở [UC2.12](#uc2-12) để kiểm tra chi tiết phần đã ghi/chưa ghi. |
| **Luồng thay thế và ngoại lệ** | **2a.** Không có kết quả: thông báo và cho sửa bộ lọc.<br>**4a.** Ngoài phạm vi hồ sơ: từ chối hiển thị; tra cứu không sửa dữ liệu đã lưu. |
| **Hậu điều kiện** | Tra được lịch sử và quan hệ giữa các lần nhận/xử lý lại. Chi tiết kết quả ghi được kiểm tra qua [UC2.12](#uc2-12). |
| **Truy vết** | [FR14](RTM.md#fr14); BDD liên quan: [BDD44](User-Stories.md#bdd44), [BDD05](User-Stories.md#bdd05) |

<a id="uc2-09"></a>

### UC2.09 Xử lý lại lần nhập dữ liệu bị lỗi

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.09 Xử lý lại lần nhập dữ liệu bị lỗi |
| **Mục tiêu** | Xử lý lại lần nhập dữ liệu bị lỗi đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bác sĩ có quyền; có lần nhập lỗi/chờ được xác định và nguyên nhân cần khắc phục. |
| **Luồng chính** | **1.** Bác sĩ mở lần nhập để xem phần chưa ghi và nguyên nhân qua [UC2.12](#uc2-12).<br>**2.** Bác sĩ sửa thông tin đích/nguồn được phép hoặc dùng file đã sửa; lỗi ánh xạ chung do Admin xử lý qua [UC2.11](#uc2-11).<br>**3.** Hệ thống kiểm tra trạng thái lần trước, dữ liệu nguồn và phiên bản đích; đọc, đối chiếu và hiển thị lại xem trước.<br>**4.** Bác sĩ kiểm tra phần đủ điều kiện và xác nhận trong [UC2.01](#uc2-01); hệ thống lưu kết quả lần xử lý mới gắn với lịch sử cũ. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa có dữ liệu hoặc cấu hình đủ điều kiện: giữ chờ, không tự điền bù dữ liệu chuyên môn.<br>**3a.** Lần trước đã ghi nhưng mất phản hồi: trả kết quả đã ghi; không thực hiện lại phần đó như thao tác mới.<br>**3b.** Đích đã đổi hoặc còn xung đột: yêu cầu đối chiếu lại, không dùng bản xem trước cũ để ghi đè. |
| **Hậu điều kiện** | Lần nhập được xử lý lại có lịch sử và kết quả rõ; không nhân bản dữ liệu hoặc bỏ qua xác nhận, kiểm tra quyền/phiên bản. |
| **Truy vết** | [FR15](RTM.md#fr15); BDD liên quan: [BDD05](User-Stories.md#bdd05), [BDD06](User-Stories.md#bdd06), [BDD41](User-Stories.md#bdd41) |

<a id="uc2-11"></a>

### UC2.11 Quản lý cấu hình dữ liệu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.11 Quản lý cấu hình dữ liệu |
| **Mục tiêu** | Quản lý cấu hình dữ liệu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Admin cấu hình trong sản phẩm; HIS/EMR là nguồn cung cấp cấu trúc và quy ước dữ liệu để đối chiếu. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Admin đã đăng nhập, có quyền quản lý cấu hình; có đặc tả file/nguồn và cấu trúc mẫu đích để đối chiếu. Thông tin cấu trúc nguồn được cung cấp qua file hoặc đặc tả, không đòi hỏi HIS/EMR đăng nhập hay API trực tiếp. |
| **Luồng chính** | **1.** Admin chọn hoặc tạo cấu hình nguồn/ánh xạ nhập file.<br>**2.** Admin thiết lập cột nguồn, mã trường đích, quy tắc kiểu/đơn vị/ngày giờ và cách nhận diện mã hồ sơ/lượt theo đặc tả.<br>**3.** Hệ thống kiểm tra cấu hình, cho xem trước kết quả trên tệp mẫu, chỉ rõ ánh xạ thiếu/trùng/mâu thuẫn.<br>**4.** Admin lưu bản hợp lệ và phạm vi áp dụng; hệ thống giữ phiên bản để các lần nhập truy được cấu hình đã dùng. |
| **Luồng thay thế và ngoại lệ** | **3a.** Không có trường đích, sai kiểu hoặc quy tắc chuyển đổi chưa rõ: báo lỗi/giữ chưa áp dụng, không tự suy ra ánh xạ.<br>**4a.** Cập nhật cấu hình: tạo phiên bản mới, không đổi dấu vết các lần nhập đã hoàn tất; lần nhập chờ chịu ảnh hưởng phải kiểm tra lại trước xác nhận. |
| **Hậu điều kiện** | Có cấu hình/ánh xạ dùng chung, quản lý theo nguồn và phiên bản. Admin chỉ sửa cấu hình, không xác nhận dữ liệu lâm sàng. HIS/EMR tham gia với vai trò cung cấp quy ước nguồn. Định nghĩa mẫu và trường đích thuộc [UC6.08](#uc6-08). |
| **Truy vết** | [FR09](RTM.md#fr09); BDD liên quan: [BDD15](User-Stories.md#bdd15), [BDD03](User-Stories.md#bdd03), [BDD16](User-Stories.md#bdd16), [BDD36](User-Stories.md#bdd36) |

<a id="uc2-12"></a>

### UC2.12 Kiểm tra kết quả nhập dữ liệu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.12 Kiểm tra kết quả nhập dữ liệu |
| **Mục tiêu** | Kiểm tra kết quả nhập dữ liệu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Có mã lần nhập được phép kiểm tra; lần nhập đã được tiếp nhận hoặc đang cần xác định kết quả. |
| **Luồng chính** | **1.** Bác sĩ mở một lần nhập cụ thể từ lịch sử hoặc thông báo kết quả.<br>**2.** Hệ thống lấy kết quả lưu theo mã lần nhập và phiên bản dữ liệu liên quan.<br>**3.** Hệ thống hiển thị đúng hồ sơ/lượt, phần đã ghi/chưa ghi, giá trị, nguồn, lỗi/xung đột và trạng thái xử lý.<br>**4.** Bác sĩ đối chiếu với bệnh án và chọn bổ sung tay hoặc xử lý lại qua [UC2.09](#uc2-09) khi cần. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa rõ đã ghi do gián đoạn: kiểm tra trạng thái thực tế, không báo thành công khi chưa có bằng chứng.<br>**3a.** Chỉ một phần được ghi: chỉ rõ từng phần; không hiển thị toàn bộ lần nhập là đã ghi đủ.<br>**4a.** Phần đã ghi thành công không được lặp lại khi xử lý phần lỗi. |
| **Hậu điều kiện** | Bác sĩ biết chính xác dữ liệu đã có trong bệnh án và phần cần xử lý. Thao tác kiểm tra không tự xác nhận nhập, không ghi trả HIS/EMR. |
| **Truy vết** | [FR14](RTM.md#fr14); BDD liên quan: [BDD44](User-Stories.md#bdd44), [BDD05](User-Stories.md#bdd05) |

<a id="uc2-13"></a>

### UC2.13 Kiểm tra và chuẩn bị dữ liệu nhập tay

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC2.13 Kiểm tra và chuẩn bị dữ liệu nhập tay |
| **Mục tiêu** | Kiểm tra và chuẩn bị dữ liệu nhập tay đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | NVYT hoặc bác sĩ theo quyền; việc chuẩn bị đầu vào module thuộc bác sĩ. |
| **Sự kiện bắt đầu** | Lưu, gửi, xem lại hoặc yêu cầu chuẩn bị đầu vào. |
| **Tiền điều kiện** | Đã chọn đúng lượt và biểu mẫu; xác định thao tác cần kiểm tra. |
| **Luồng chính** | **1.** Hệ thống lấy giá trị hiện hành từ biểu mẫu và các bản ghi lặp.<br>**2.** Kiểm tra kiểu, lựa chọn, đơn vị và quy tắc theo cấu hình; phân biệt chưa điền, Chưa rõ và đã trả lời.<br>**3.** Kiểm tra điều kiện riêng cho lưu nháp, gửi hàng chờ, xác nhận lượt hoặc module được chọn.<br>**4.** Trả phần hợp lệ, trường còn thiếu/lỗi và hợp đồng đầu vào có phiên bản khi yêu cầu xuất/chuẩn bị dữ liệu. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu trường của một module: chỉ báo phạm vi module đó; không tự điền dữ liệu hoặc ép đủ cả bốn để lưu nháp.<br>**E2.** Giá trị 0 do người nhập xác nhận được giữ nếu quy tắc trường cho phép; không tự coi 0 là thiếu.<br>**E3.** File nguồn dùng đối chiếu không phải dữ liệu đã được nhập vào lượt. Nếu triển khai nhập file sau này, áp dụng quy tắc rà soát số 0 của nguồn trước khi sử dụng. |
| **Hậu điều kiện** | Có đánh giá chất lượng dữ liệu theo mục đích; đầu vào sẵn sàng không đồng nghĩa AI đã chạy hoặc đã xác nhận lâm sàng. |
| **Truy vết** | [FR54](RTM.md#fr54); BDD liên quan: [BDD62](User-Stories.md#bdd62), [BDD63](User-Stories.md#bdd63) |

<a id="nhom-3"></a>

## 6. Nhóm 3 — Hỗ trợ chuyên môn AI-CDSS

<a id="uc3-01"></a>

### UC3.01 Hỗ trợ chẩn đoán (Diagnosis)

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.01 Hỗ trợ chẩn đoán (Diagnosis) |
| **Mục tiêu** | Hỗ trợ chẩn đoán (Diagnosis) đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn hỗ trợ chẩn đoán (diagnosis). |
| **Tiền điều kiện** | Được quyền thao tác trên lượt; đầu vào và quyết định module trước đáp ứng điều kiện của module đang chọn. |
| **Luồng chính** | **1.** Mở M1 Diagnosis, xem dữ liệu dùng cho lần chạy và phần còn thiếu.<br>**2.** Nhập/bổ sung dữ liệu theo quyền và thực hiện kiểm tra UC3.05.<br>**3.** Chọn chạy; hệ thống kiểm tra phiên bản và điều kiện phụ thuộc, lưu snapshot đầu vào, phiên bản quy tắc và lần chạy.<br>**4.** Nhận định chẩn đoán sơ bộ theo kịch bản; không khẳng định kiểu hình EF khi chưa có căn cứ cận lâm sàng. Hiển thị rõ kết quả mô phỏng và giới hạn.<br>**5.** Bác sĩ xem kết quả ở UC3.06; quyết định chấp nhận hoặc phản hồi thực hiện ở UC4.02. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu dữ liệu hoặc chưa chấp nhận đầu ra module trước theo hợp đồng: chưa chạy, chỉ rõ điều kiện.<br>**E2.** Đầu vào thay đổi trong lúc xử lý hoặc kết quả lỗi thời: không nhận như kết quả hiện hành.<br>**E3.** Lỗi xử lý/định dạng: giữ dữ liệu nhập, báo lỗi; không thay bằng kết luận bình thường hoặc an toàn.<br>**E4.** Chưa chạy đủ bốn module không tự cấm xác nhận lượt ở UC1.12. |
| **Hậu điều kiện** | Có lần chạy mô phỏng truy vết được; không tự xác nhận kết luận, kế hoạch hoặc thuốc. |
| **Truy vết** | [FR17](RTM.md#fr17), [FR24](RTM.md#fr24); BDD liên quan: [BDD12](User-Stories.md#bdd12), [BDD38](User-Stories.md#bdd38), [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="uc3-02"></a>

### UC3.02 Gợi ý cận lâm sàng (Lab/Test)

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.02 Gợi ý cận lâm sàng (Lab/Test) |
| **Mục tiêu** | Gợi ý cận lâm sàng (Lab/Test) đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn gợi ý cận lâm sàng (lab/test). |
| **Tiền điều kiện** | Được quyền thao tác trên lượt; đầu vào và quyết định module trước đáp ứng điều kiện của module đang chọn. |
| **Luồng chính** | **1.** Mở M2 Lab/Test, xem dữ liệu dùng cho lần chạy và phần còn thiếu.<br>**2.** Nhập/bổ sung dữ liệu theo quyền và thực hiện kiểm tra UC3.05.<br>**3.** Chọn chạy; hệ thống kiểm tra phiên bản và điều kiện phụ thuộc, lưu snapshot đầu vào, phiên bản quy tắc và lần chạy.<br>**4.** Gợi ý cận lâm sàng theo kịch bản và căn cứ hiện có; không biến gợi ý thành chỉ định hoặc kết quả thực đo. Hiển thị rõ kết quả mô phỏng và giới hạn.<br>**5.** Bác sĩ xem kết quả ở UC3.06; quyết định chấp nhận hoặc phản hồi thực hiện ở UC4.02. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu dữ liệu hoặc chưa chấp nhận đầu ra module trước theo hợp đồng: chưa chạy, chỉ rõ điều kiện.<br>**E2.** Đầu vào thay đổi trong lúc xử lý hoặc kết quả lỗi thời: không nhận như kết quả hiện hành.<br>**E3.** Lỗi xử lý/định dạng: giữ dữ liệu nhập, báo lỗi; không thay bằng kết luận bình thường hoặc an toàn.<br>**E4.** Chưa chạy đủ bốn module không tự cấm xác nhận lượt ở UC1.12. |
| **Hậu điều kiện** | Có lần chạy mô phỏng truy vết được; không tự xác nhận kết luận, kế hoạch hoặc thuốc. |
| **Truy vết** | [FR18](RTM.md#fr18), [FR24](RTM.md#fr24); BDD liên quan: [BDD21](User-Stories.md#bdd21), [BDD12](User-Stories.md#bdd12), [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="uc3-03"></a>

### UC3.03 Đề xuất phương án điều trị (Treatment)

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.03 Đề xuất phương án điều trị (Treatment) |
| **Mục tiêu** | Đề xuất phương án điều trị (Treatment) đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn đề xuất phương án điều trị (treatment). |
| **Tiền điều kiện** | Được quyền thao tác trên lượt; đầu vào và quyết định module trước đáp ứng điều kiện của module đang chọn. |
| **Luồng chính** | **1.** Mở M3 Treatment, xem dữ liệu dùng cho lần chạy và phần còn thiếu.<br>**2.** Nhập/bổ sung dữ liệu theo quyền và thực hiện kiểm tra UC3.05.<br>**3.** Chọn chạy; hệ thống kiểm tra phiên bản và điều kiện phụ thuộc, lưu snapshot đầu vào, phiên bản quy tắc và lần chạy.<br>**4.** Đề xuất phương án theo kịch bản và dữ liệu/đầu ra liên quan hiện hành; không tự thành đơn hoặc kế hoạch điều trị chính thức. Hiển thị rõ kết quả mô phỏng và giới hạn.<br>**5.** Bác sĩ xem kết quả ở UC3.06; quyết định chấp nhận hoặc phản hồi thực hiện ở UC4.02. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu dữ liệu hoặc chưa chấp nhận đầu ra module trước theo hợp đồng: chưa chạy, chỉ rõ điều kiện.<br>**E2.** Đầu vào thay đổi trong lúc xử lý hoặc kết quả lỗi thời: không nhận như kết quả hiện hành.<br>**E3.** Lỗi xử lý/định dạng: giữ dữ liệu nhập, báo lỗi; không thay bằng kết luận bình thường hoặc an toàn.<br>**E4.** Chưa chạy đủ bốn module không tự cấm xác nhận lượt ở UC1.12. |
| **Hậu điều kiện** | Có lần chạy mô phỏng truy vết được; không tự xác nhận kết luận, kế hoạch hoặc thuốc. |
| **Truy vết** | [FR20](RTM.md#fr20), [FR21](RTM.md#fr21), [FR24](RTM.md#fr24); BDD liên quan: [BDD22](User-Stories.md#bdd22), [BDD12](User-Stories.md#bdd12), [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="uc3-04"></a>

### UC3.04 Rà soát an toàn thuốc (MedSafety)

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.04 Rà soát an toàn thuốc (MedSafety) |
| **Mục tiêu** | Rà soát an toàn thuốc (MedSafety) đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn rà soát an toàn thuốc (medsafety). |
| **Tiền điều kiện** | Được quyền thao tác trên lượt; đầu vào và quyết định module trước đáp ứng điều kiện của module đang chọn. |
| **Luồng chính** | **1.** Mở M4 MedSafety, xem dữ liệu dùng cho lần chạy và phần còn thiếu.<br>**2.** Nhập/bổ sung dữ liệu theo quyền và thực hiện kiểm tra UC3.05.<br>**3.** Chọn chạy; hệ thống kiểm tra phiên bản và điều kiện phụ thuộc, lưu snapshot đầu vào, phiên bản quy tắc và lần chạy.<br>**4.** Rà soát phương án thuốc theo kịch bản, nêu cảnh báo và phần chưa đủ dữ liệu; không khẳng định toàn bộ đơn an toàn. Hiển thị rõ kết quả mô phỏng và giới hạn.<br>**5.** Bác sĩ xem kết quả ở UC3.06; quyết định chấp nhận hoặc phản hồi thực hiện ở UC4.02. |
| **Luồng thay thế và ngoại lệ** | **E1.** Thiếu dữ liệu hoặc chưa chấp nhận đầu ra module trước theo hợp đồng: chưa chạy, chỉ rõ điều kiện.<br>**E2.** Đầu vào thay đổi trong lúc xử lý hoặc kết quả lỗi thời: không nhận như kết quả hiện hành.<br>**E3.** Lỗi xử lý/định dạng: giữ dữ liệu nhập, báo lỗi; không thay bằng kết luận bình thường hoặc an toàn.<br>**E4.** Chưa chạy đủ bốn module không tự cấm xác nhận lượt ở UC1.12. |
| **Hậu điều kiện** | Có lần chạy mô phỏng truy vết được; không tự xác nhận kết luận, kế hoạch hoặc thuốc. |
| **Truy vết** | [FR22](RTM.md#fr22), [FR24](RTM.md#fr24), [FR30](RTM.md#fr30); BDD liên quan: [BDD23](User-Stories.md#bdd23), [BDD12](User-Stories.md#bdd12), [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65), [BDD26](User-Stories.md#bdd26) |

<a id="uc3-05"></a>

### UC3.05 Kiểm tra đầu vào và điều kiện áp dụng

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.05 Kiểm tra đầu vào và điều kiện áp dụng |
| **Mục tiêu** | Kiểm tra đầu vào và điều kiện áp dụng đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ; hệ thống thực hiện kiểm tra khi có yêu cầu. |
| **Sự kiện bắt đầu** | Người dùng chọn kiểm tra đầu vào và điều kiện áp dụng. |
| **Tiền điều kiện** | Đã xác định lượt, module và phiên bản đầu vào. |
| **Luồng chính** | **1.** Lấy dữ liệu hiện hành của lượt và các quyết định liên quan.<br>**2.** Kiểm tra cấu trúc, trường bắt buộc riêng cho module và điều kiện áp dụng.<br>**3.** Kiểm tra phiên bản/hash đầu vào cùng phụ thuộc giữa các module.<br>**4.** Trả kết quả đủ điều kiện hoặc danh sách thiếu/lỗi có vị trí rõ. |
| **Luồng thay thế và ngoại lệ** | **E1.** Chưa rõ/thiếu dữ liệu không được suy là không có bệnh hoặc không có nguy cơ.<br>**E2.** Không dùng kết quả hỗ trợ đã lỗi thời làm đầu vào hiện hành.<br>**E3.** Các ngưỡng trong bản demo chỉ phục vụ quy tắc mô phỏng; chưa thay điều kiện thẩm định lâm sàng. |
| **Hậu điều kiện** | Có đánh giá đầu vào cho module; chưa tạo quyết định thay bác sĩ. |
| **Truy vết** | [FR16](RTM.md#fr16), [FR24](RTM.md#fr24), [FR26](RTM.md#fr26); BDD liên quan: [BDD12](User-Stories.md#bdd12), [BDD38](User-Stories.md#bdd38), [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="uc3-06"></a>

### UC3.06 Xem kết quả, căn cứ và cảnh báo

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.06 Xem kết quả, căn cứ và cảnh báo |
| **Mục tiêu** | Xem kết quả, căn cứ và cảnh báo đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn xem kết quả, căn cứ và cảnh báo. |
| **Tiền điều kiện** | Đã đăng nhập, được quyền tra cứu/thao tác và có lượt/module tương ứng. |
| **Luồng chính** | **1.** Mở kết quả của đúng lượt/module/lần chạy.<br>**2.** Xem nội dung, căn cứ, cảnh báo, thời điểm, phiên bản và trạng thái hiện hành/lỗi thời.<br>**3.** Đối chiếu dữ liệu đầu vào và các điểm cần bổ sung trước khi ra quyết định. |
| **Luồng thay thế và ngoại lệ** | **E1.** Sai quyền hoặc mã lượt/lần chạy không tương ứng: từ chối.<br>**E2.** Chưa có kết quả: hiển thị trạng thái chưa chạy; không tạo kết quả giả. |
| **Hậu điều kiện** | Giữ rõ quan hệ lượt, đầu vào, lần chạy và quyết định; xem lịch sử không tự tạo đánh giá mới. |
| **Truy vết** | [FR23](RTM.md#fr23), [FR25](RTM.md#fr25), [FR26](RTM.md#fr26); BDD liên quan: [BDD23](User-Stories.md#bdd23), [BDD12](User-Stories.md#bdd12), [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="uc3-07"></a>

### UC3.07 Xem lại các lần hỗ trợ, gợi ý

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.07 Xem lại các lần hỗ trợ, gợi ý |
| **Mục tiêu** | Xem lại các lần hỗ trợ, gợi ý đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn xem lại các lần hỗ trợ, gợi ý. |
| **Tiền điều kiện** | Đã đăng nhập, được quyền tra cứu/thao tác và có lượt/module tương ứng. |
| **Luồng chính** | **1.** Chọn module và danh sách lần chạy của đúng lượt.<br>**2.** Xem từng snapshot đầu vào, kết quả và quyết định gắn với lần chạy.<br>**3.** Phân biệt lần cũ với bản hiện hành; không đưa bản cũ về hiệu lực chỉ bằng thao tác xem. |
| **Luồng thay thế và ngoại lệ** | **E1.** Sai quyền hoặc mã lượt/lần chạy không tương ứng: từ chối.<br>**E2.** Chưa có kết quả: hiển thị trạng thái chưa chạy; không tạo kết quả giả. |
| **Hậu điều kiện** | Giữ rõ quan hệ lượt, đầu vào, lần chạy và quyết định; xem lịch sử không tự tạo đánh giá mới. |
| **Truy vết** | [FR25](RTM.md#fr25); BDD liên quan: [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="uc3-08"></a>

### UC3.08 Yêu cầu đánh giá lại

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC3.08 Yêu cầu đánh giá lại |
| **Mục tiêu** | Yêu cầu đánh giá lại đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn yêu cầu đánh giá lại. |
| **Tiền điều kiện** | Đã đăng nhập, được quyền tra cứu/thao tác và có lượt/module tương ứng. |
| **Luồng chính** | **1.** Bổ sung hoặc sửa đầu vào có căn cứ.<br>**2.** Xem phần module/kết quả bị ảnh hưởng và yêu cầu chạy lại khi đủ điều kiện.<br>**3.** Hệ thống tạo lần chạy mới, giữ lịch sử cũ và yêu cầu xem xét/chấp nhận lại các quyết định phụ thuộc. |
| **Luồng thay thế và ngoại lệ** | **E1.** Sai quyền hoặc mã lượt/lần chạy không tương ứng: từ chối.<br>**E2.** Chưa có kết quả: hiển thị trạng thái chưa chạy; không tạo kết quả giả. |
| **Hậu điều kiện** | Giữ rõ quan hệ lượt, đầu vào, lần chạy và quyết định; xem lịch sử không tự tạo đánh giá mới. |
| **Truy vết** | [FR19](RTM.md#fr19); BDD liên quan: [BDD24](User-Stories.md#bdd24), [BDD45](User-Stories.md#bdd45), [BDD65](User-Stories.md#bdd65) |

<a id="nhom-4"></a>

## 7. Nhóm 4 — Quản lý kết luận và kế hoạch điều trị

<a id="uc4-01"></a>

### UC4.01 Ghi, xác nhận kết luận và hướng xử trí

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.01 Ghi, xác nhận kết luận và hướng xử trí |
| **Mục tiêu** | Ghi, xác nhận kết luận và hướng xử trí đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Ranh giới hiện thực** | Bản demo lưu dữ liệu/quyết định theo lượt và module. Luồng kế hoạch điều trị đầy đủ trong đặc tả này là mục tiêu mở rộng; không đồng nhất ai_module_decision với care_plan/care_plan_version chưa có trong schema. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn ghi, xác nhận kết luận và hướng xử trí. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền xác nhận chuyên môn và chọn đúng bệnh án/lượt đang xử lý. |
| **Luồng chính** | **1.** Bác sĩ xem dữ liệu khám, kết quả thực hiện và hỗ trợ liên quan.<br>**2.** Bác sĩ ghi kết luận hoặc tình trạng chưa đủ bằng chứng, cùng hướng xử trí phù hợp.<br>**3.** Hệ thống kiểm tra quyền, dữ liệu/phiên bản liên quan và nội dung cần bổ sung theo quy tắc.<br>**4.** Bác sĩ xác nhận; hệ thống lưu vào đúng bệnh án/lượt, ghi bác sĩ, thời điểm và lịch sử. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa đủ bằng chứng: ghi rõ tình trạng đó và hướng xử trí bác sĩ quyết định, không ép thành chẩn đoán xác định.<br>**3a.** Thiếu điều kiện hoặc dữ liệu đã đổi: chỉ rõ nguyên nhân, yêu cầu xem lại trước xác nhận. |
| **Hậu điều kiện** | Kết luận/hướng xử trí do bác sĩ xác nhận được lưu trong bệnh án; nhập viện/chuyển tuyến chỉ ghi hướng hoặc tóm tắt, không triển khai quy trình nội trú chi tiết. |
| **Truy vết** | [FR27](RTM.md#fr27); BDD liên quan: [BDD25](User-Stories.md#bdd25) |

<a id="uc4-02"></a>

### UC4.02 Xem xét và phản hồi gợi ý hỗ trợ

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.02 Xem xét và phản hồi gợi ý hỗ trợ |
| **Mục tiêu** | Xem xét và phản hồi gợi ý hỗ trợ đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn xem xét và phản hồi gợi ý hỗ trợ. |
| **Tiền điều kiện** | Có kết quả hiện hành của module, đáp ứng điều kiện phụ thuộc. |
| **Luồng chính** | **1.** Xem kết quả và dữ liệu làm căn cứ.<br>**2.** Chọn quyết định theo khả năng hợp đồng: chấp nhận đầu ra hoặc cung cấp đầu ra thủ công kèm lý do khi đủ điều kiện.<br>**3.** Hệ thống kiểm tra đúng lần chạy, phiên bản, cấu trúc đầu ra và các xác nhận M4 liên quan.<br>**4.** Lưu quyết định, nguồn quyết định, người/thời điểm; cập nhật module phụ thuộc. |
| **Luồng thay thế và ngoại lệ** | **E1.** Kết quả đã lỗi thời hoặc runId không khớp: chưa chấp nhận.<br>**E2.** Đầu ra thủ công chưa đủ điều kiện chạy lại/lý do/cấu trúc: từ chối và nêu lỗi.<br>**E3.** Đổi đầu vào làm quyết định liên quan cần xem lại; không tự huấn luyện lại từ phản hồi. |
| **Hậu điều kiện** | Có quyết định theo module; chưa tự xác nhận toàn lượt, toàn kế hoạch hoặc công bố cho bệnh nhân. |
| **Truy vết** | [FR28](RTM.md#fr28); BDD liên quan: [BDD25](User-Stories.md#bdd25) |

<a id="uc4-03"></a>

### UC4.03 Lập, sửa dự thảo kế hoạch điều trị

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.03 Lập, sửa dự thảo kế hoạch điều trị |
| **Mục tiêu** | Lập, sửa dự thảo kế hoạch điều trị đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Ranh giới hiện thực** | Bản demo lưu dữ liệu/quyết định theo lượt và module. Luồng kế hoạch điều trị đầy đủ trong đặc tả này là mục tiêu mở rộng; không đồng nhất ai_module_decision với care_plan/care_plan_version chưa có trong schema. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn lập, sửa dự thảo kế hoạch điều trị. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền lập/sửa dự thảo và chọn đúng bệnh án/lượt. |
| **Luồng chính** | **1.** Người dùng mở dự thảo hiện có hoặc bắt đầu dự thảo kế hoạch.<br>**2.** Hệ thống hiển thị dữ liệu bệnh án, quyết định và gợi ý Treatment liên quan.<br>**3.** Bác sĩ lập/sửa phương án, hướng dẫn, thuốc và nội dung theo dõi phù hợp; sử dụng [UC4.04](#uc4-04), [UC4.05](#uc4-05) khi cần.<br>**4.** Hệ thống kiểm tra và lưu phiên bản dự thảo, giữ người/thời điểm cùng phần hỗ trợ cần xem lại. |
| **Luồng thay thế và ngoại lệ** | **1a.** Kế hoạch đã xác nhận: chuyển [UC4.07](#uc4-07) nếu có quyền, không sửa trực tiếp bản chính thức.<br>**4a.** Dữ liệu sai hoặc có xung đột sửa đồng thời: chỉ rõ nguyên nhân, yêu cầu bổ sung/xem bản mới trước lưu. |
| **Hậu điều kiện** | Dự thảo được lưu trong bệnh án để bác sĩ xem và xác nhận qua [UC4.06](#uc4-06); gợi ý AI hoặc thao tác lưu chưa làm kế hoạch thành chính thức. |
| **Truy vết** | [FR29](RTM.md#fr29); BDD liên quan: [BDD42](User-Stories.md#bdd42), [BDD13](User-Stories.md#bdd13), [BDD41](User-Stories.md#bdd41), [BDD26](User-Stories.md#bdd26), [BDD23](User-Stories.md#bdd23) |

<a id="uc4-04"></a>

### UC4.04 Lập phương án thuốc và yêu cầu rà soát

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.04 Lập phương án thuốc và yêu cầu rà soát |
| **Mục tiêu** | Lập phương án thuốc và yêu cầu rà soát đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Ranh giới hiện thực** | Bản demo lưu dữ liệu/quyết định theo lượt và module. Luồng kế hoạch điều trị đầy đủ trong đặc tả này là mục tiêu mở rộng; không đồng nhất ai_module_decision với care_plan/care_plan_version chưa có trong schema. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn lập phương án thuốc và yêu cầu rà soát. |
| **Tiền điều kiện** | Bác sĩ có quyền cập nhật dự thảo kế hoạch của đúng hồ sơ/lượt. |
| **Luồng chính** | **1.** Bác sĩ mở phần thuốc trong dự thảo và nhập/sửa thuốc, liều, cách dùng, thời điểm dùng cùng thông tin liên quan theo phạm vi dữ liệu.<br>**2.** Hệ thống kiểm tra dữ liệu và chỉ rõ phần thiếu hoặc không hợp lệ.<br>**3.** Bác sĩ lưu phương án; hệ thống ghi phiên bản thuốc cùng người/thời điểm.<br>**4.** Hệ thống thể hiện trạng thái chưa rà soát/cần xem lại khi có thay đổi; Bác sĩ yêu cầu [UC3.04](#uc3-04) cho đúng phiên bản trước khi xác nhận kế hoạch. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa đủ thông tin bắt buộc cho thao tác: chỉ rõ phần cần bổ sung, không ghi như đơn chính thức.<br>**4a.** MedSafety chưa chạy, lỗi hoặc thiếu dữ liệu: giữ dự thảo, nêu chưa đánh giá được; không gắn nhãn an toàn.<br>**4b.** Thuốc, liều hoặc dữ liệu ảnh hưởng thay đổi: kết quả rà soát cũ cần xem lại, không áp dụng như đánh giá của bản mới. <br>**4c.** Chỉ lưu nháp trước khi yêu cầu rà soát: phương án chưa hoàn tất ca này; có thể tiếp tục từ dự thảo qua [UC4.03](#uc4-03). |
| **Hậu điều kiện** | Phương án thuốc dự thảo và yêu cầu rà soát được lưu đúng phiên bản; kết quả hoặc trạng thái chưa đánh giá được hiển thị rõ. Yêu cầu MedSafety không tự xác nhận đơn hoặc sửa/ngừng thuốc. |
| **Truy vết** | [FR30](RTM.md#fr30); BDD liên quan: [BDD26](User-Stories.md#bdd26), [BDD23](User-Stories.md#bdd23) |

<a id="uc4-05"></a>

### UC4.05 Lập kế hoạch theo dõi và tái khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.05 Lập kế hoạch theo dõi và tái khám |
| **Mục tiêu** | Lập kế hoạch theo dõi và tái khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Ranh giới hiện thực** | Bản demo lưu dữ liệu/quyết định theo lượt và module. Luồng kế hoạch điều trị đầy đủ trong đặc tả này là mục tiêu mở rộng; không đồng nhất ai_module_decision với care_plan/care_plan_version chưa có trong schema. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn lập kế hoạch theo dõi và tái khám. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền nhập kế hoạch và có dự thảo của đúng bệnh án/lượt. |
| **Luồng chính** | **1.** Người dùng mở phần theo dõi và tái khám trong kế hoạch điều trị.<br>**2.** Người dùng ghi nội dung theo dõi, hướng dẫn, mốc hoặc điều kiện tái khám theo quyết định bác sĩ.<br>**3.** Hệ thống kiểm tra cách biểu diễn, thời gian và phần thông tin cần bổ sung.<br>**4.** Người dùng lưu nội dung vào dự thảo để bác sĩ xem và xác nhận cùng kế hoạch. |
| **Luồng thay thế và ngoại lệ** | **1a.** Muốn sửa kế hoạch đã xác nhận: chuyển [UC4.07](#uc4-07) theo quyền.<br>**3a.** Chưa xác định ngày cụ thể: lưu mốc dự kiến/điều kiện theo quyết định, không tạo một lịch hẹn đã xác nhận. |
| **Hậu điều kiện** | Nội dung theo dõi/tái khám là một phần của kế hoạch điều trị; việc đặt khung giờ thực hiện qua [UC1.06](#uc1-06) hoặc [UC5.01](#uc5-01), không tự phát sinh từ gợi ý Treatment. |
| **Truy vết** | [FR31](RTM.md#fr31); BDD liên quan: [BDD26](User-Stories.md#bdd26), [BDD23](User-Stories.md#bdd23) |

<a id="uc4-06"></a>

### UC4.06 Xác nhận kế hoạch điều trị

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.06 Xác nhận kế hoạch điều trị |
| **Mục tiêu** | Xác nhận kế hoạch điều trị đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Ranh giới hiện thực** | Bản demo lưu dữ liệu/quyết định theo lượt và module. Luồng kế hoạch điều trị đầy đủ trong đặc tả này là mục tiêu mở rộng; không đồng nhất ai_module_decision với care_plan/care_plan_version chưa có trong schema. |
| **Tác nhân chính** | Bác sĩ có quyền trên lượt. |
| **Sự kiện bắt đầu** | Người dùng chọn xác nhận kế hoạch điều trị. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền xác nhận cho đúng bệnh án/lượt; có phiên bản dự thảo đã lưu để xem xét. |
| **Luồng chính** | **1.** Bác sĩ mở dự thảo; hệ thống hiển thị nội dung, dữ liệu liên quan, cảnh báo và phần chưa đánh giá.<br>**2.** Bác sĩ xem xét và yêu cầu xác nhận phiên bản đang xem.<br>**3.** Hệ thống kiểm tra quyền, phiên bản hiện hành và các điều kiện xác nhận đã quy định.<br>**4.** Hệ thống lưu bản được bác sĩ xác nhận, người/thời điểm và lịch sử; thông báo thành công. |
| **Luồng thay thế và ngoại lệ** | **2a.** Cần chỉnh sửa: quay về [UC4.03](#uc4-03) hoặc [UC4.04](#uc4-04), xem lại nội dung và rà soát phần bị ảnh hưởng trước xác nhận.<br>**3a.** Thiếu điều kiện hoặc phiên bản đã thay đổi: nêu nguyên nhân, giữ chưa xác nhận và yêu cầu xem lại.<br>**4a.** Lưu thất bại hoặc chưa rõ đã lưu: không báo thành công; kiểm tra trạng thái trước khi thử lại. |
| **Hậu điều kiện** | Bản kế hoạch cụ thể được xác nhận trong đúng bệnh án/lượt và có dấu vết; công bố cho bệnh nhân là thao tác riêng qua [UC4.08](#uc4-08). Không ghi trả hoặc chờ HIS tiếp nhận trong demo. |
| **Truy vết** | [FR29](RTM.md#fr29), [FR32](RTM.md#fr32); BDD liên quan: [BDD42](User-Stories.md#bdd42), [BDD13](User-Stories.md#bdd13), [BDD41](User-Stories.md#bdd41), [BDD26](User-Stories.md#bdd26), [BDD23](User-Stories.md#bdd23), [BDD27](User-Stories.md#bdd27) |

<a id="uc4-07"></a>

### UC4.07 Điều chỉnh kế hoạch đã xác nhận

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.07 Điều chỉnh kế hoạch đã xác nhận |
| **Mục tiêu** | Điều chỉnh kế hoạch đã xác nhận đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bác sĩ có quyền điều chỉnh, có kế hoạch đã xác nhận và đúng phiên bản cần xem xét. |
| **Luồng chính** | **1.** Bác sĩ mở kế hoạch đã xác nhận, chọn điều chỉnh và ghi lý do.<br>**2.** Hệ thống tạo phiên bản mới, giữ nguyên bản cũ và lịch sử hiệu lực.<br>**3.** Bác sĩ sửa nội dung, đối chiếu dữ liệu/cảnh báo và rà soát lại phần bị ảnh hưởng.<br>**4.** Bác sĩ thực hiện [UC4.06](#uc4-06) để xem xét và xác nhận đúng phiên bản điều chỉnh.<br>**5.** Sau xác nhận thành công, hệ thống lưu phiên bản, người/thời điểm và hiệu lực; cập nhật bản hiện hành theo hiệu lực đó. |
| **Luồng thay thế và ngoại lệ** | **3a.** Bác sĩ lưu nháp, hủy hoặc thiếu điều kiện: ca điều chỉnh chưa hoàn tất; bản chính thức và nhắc còn hiệu lực không bị thay bằng nháp.<br>**4a.** Xác nhận thất bại, dữ liệu đổi hoặc xung đột: áp dụng luồng thay thế của [UC4.06](#uc4-06), yêu cầu xem lại; không ghi đè bản đã xác nhận. |
| **Hậu điều kiện** | Khi ca hoàn tất thành công, có phiên bản điều chỉnh đã được Bác sĩ xác nhận, giữ bản cũ và lý do. Quan hệ include bắt buộc thực hiện [UC4.06](#uc4-06) trên luồng thành công; lưu nháp không được báo là điều chỉnh đã hoàn tất. |
| **Truy vết** | [FR32](RTM.md#fr32); BDD liên quan: [BDD27](User-Stories.md#bdd27), [BDD13](User-Stories.md#bdd13), [BDD42](User-Stories.md#bdd42) |

<a id="uc4-08"></a>

### UC4.08 Công bố kết quả và kế hoạch điều trị

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.08 Công bố kết quả và kế hoạch điều trị |
| **Mục tiêu** | Công bố kết quả và kế hoạch điều trị đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền công bố; có nội dung đã xác nhận và đủ điều kiện cung cấp cho bệnh nhân. |
| **Luồng chính** | **1.** Người dùng chọn bệnh án/lượt và phần kết quả, kế hoạch thuốc, hướng dẫn/theo dõi được phép công bố.<br>**2.** Hệ thống kiểm tra phiên bản đã xác nhận, đối tượng nhận và phạm vi nội dung.<br>**3.** Người dùng xem trước và xác nhận công bố.<br>**4.** Hệ thống lưu phạm vi/phiên bản công bố, người/thời điểm và cho tài khoản liên kết hợp lệ xem theo [UC5.03](#uc5-03). |
| **Luồng thay thế và ngoại lệ** | **2a.** Nội dung là dự thảo, vượt phạm vi hoặc chưa đủ điều kiện: từ chối công bố phần đó, nêu lý do.<br>**4a.** Chưa có tài khoản liên kết hợp lệ: lưu nội dung công bố theo hồ sơ, chưa cấp quyền đọc cho tài khoản; việc truy cập chờ [UC1.04](#uc1-04). |
| **Hậu điều kiện** | Nội dung đủ điều kiện có trạng thái công bố riêng; không lộ ghi chú nội bộ/dự thảo. Xác nhận chuyên môn và công bố là hai trạng thái riêng; chưa có ghi trả HIS trong phạm vi demo. |
| **Truy vết** | [FR33](RTM.md#fr33); BDD liên quan: [BDD28](User-Stories.md#bdd28), [BDD14](User-Stories.md#bdd14) |

<a id="uc4-09"></a>

### UC4.09 Cập nhật hoặc thu hồi nội dung đã công bố

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.09 Cập nhật hoặc thu hồi nội dung đã công bố |
| **Mục tiêu** | Cập nhật hoặc thu hồi nội dung đã công bố đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bác sĩ được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Đã đăng nhập, có quyền cập nhật/thu hồi và xác định được nội dung đã công bố. |
| **Luồng chính** | **1.** Người dùng chọn nội dung cần thay thế hoặc thu hồi và ghi lý do.<br>**2.** Hệ thống kiểm tra quyền, phiên bản và điều kiện của bản thay thế khi có.<br>**3.** Người dùng xem phạm vi ảnh hưởng và xác nhận thao tác.<br>**4.** Hệ thống cập nhật trạng thái công bố, giữ lịch sử và phản ánh phần được xem/nhắc tương lai theo phiên bản, hiệu lực được phép. |
| **Luồng thay thế và ngoại lệ** | **2a.** Bản thay thế chưa xác nhận hoặc chưa đủ điều kiện: chưa công bố bản thay thế; thu hồi chỉ thực hiện nếu người dùng yêu cầu và có quyền.<br>**4a.** Thao tác thất bại: giữ trạng thái đã lưu gần nhất và thông báo kết quả, không báo thu hồi thành công khi chưa thực hiện. |
| **Hậu điều kiện** | Bản bị thu hồi không còn được truy cập như nội dung công bố; lịch sử bệnh án vẫn giữ. Thu hồi hiển thị không tự là quyết định ngừng thuốc; nhắc xét kế hoạch hiện hành được phép. |
| **Truy vết** | [FR34](RTM.md#fr34); BDD liên quan: [BDD29](User-Stories.md#bdd29), [BDD14](User-Stories.md#bdd14) |

<a id="uc4-10"></a>

### UC4.10 Hoàn tất quy trình bốn module mô phỏng

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC4.10 Hoàn tất quy trình bốn module mô phỏng |
| **Mục tiêu** | Hoàn tất quy trình bốn module mô phỏng đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Mô phỏng trong bản demo; không phải AI lâm sàng đã thẩm định. |
| **Tác nhân chính** | Bác sĩ phụ trách lượt. |
| **Sự kiện bắt đầu** | Bác sĩ chọn Hoàn tất quy trình hỗ trợ. |
| **Tiền điều kiện** | Workflow có đủ bốn quyết định hiện hành đã được chấp nhận; các cảnh báo M4 cần xác nhận đã được xử lý. |
| **Luồng chính** | **1.** Xem lại trạng thái, quyết định và cảnh báo của M1–M4.<br>**2.** Chọn Hoàn tất quy trình hỗ trợ.<br>**3.** Hệ thống kiểm tra phiên bản, hiệu lực quyết định và xác nhận an toàn trong giao dịch.<br>**4.** Lưu completed_at và nhật ký; trả kết quả hoàn tất workflow. |
| **Luồng thay thế và ngoại lệ** | **E1.** Còn module chưa chấp nhận, dữ liệu/kết quả lỗi thời hoặc thiếu xác nhận M4: chưa hoàn tất.<br>**E2.** Gửi lại cùng thao tác theo cơ chế chống lặp: trả kết quả đã ghi khi phù hợp, không nhân đôi.<br>**E3.** Đây không thay cho UC1.12; xác nhận lượt có thể thực hiện khi chưa hoàn thành cả bốn module nếu đủ điều kiện riêng. |
| **Hậu điều kiện** | Workflow hoàn tất kịch bản mô phỏng; không là bằng chứng mô hình đã được kiểm định hoặc đơn thuốc hợp lệ thực tế. |
| **Truy vết** | [FR53](RTM.md#fr53); BDD liên quan: [BDD60](User-Stories.md#bdd60), [BDD61](User-Stories.md#bdd61) |

<a id="nhom-5"></a>

## 8. Nhóm 5 — Hỗ trợ bệnh nhân ngoại trú

<a id="uc5-01"></a>

### UC5.01 Đặt lịch khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC5.01 Đặt lịch khám |
| **Mục tiêu** | Đặt lịch khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bệnh nhân đăng nhập bằng tài khoản hợp lệ; có khung giờ khám được mở cho kênh app. |
| **Luồng chính** | **1.** Bệnh nhân nhập/kiểm tra thông tin cơ bản, chọn khám mới/tái khám và cơ sở/đơn vị phù hợp.<br>**2.** Hệ thống hiển thị ngày và khung giờ còn chỗ.<br>**3.** Bệnh nhân chọn khung giờ, kiểm tra thông tin và yêu cầu đặt lịch.<br>**4.** Hệ thống kiểm tra lại sức chứa, lưu lịch và hiển thị mã/trạng thái để bệnh nhân theo dõi. |
| **Luồng thay thế và ngoại lệ** | **1a.** Thiếu thông tin bắt buộc: yêu cầu bổ sung; chưa có dữ liệu chuyên môn không bị xem là đã có kết quả khám.<br>**4a.** Chỗ cuối đã được người khác đặt: chưa xác nhận vượt sức chứa, yêu cầu chọn khung giờ khác.<br>**4b.** Gửi yêu cầu lặp hoặc mất phản hồi: kiểm tra lịch đã tạo trước khi tạo thêm, hiển thị đúng kết quả được lưu. |
| **Hậu điều kiện** | Lịch hẹn dùng chung dữ liệu với [UC1.06](#uc1-06); chưa tự mở lượt hoặc cấp quyền xem bệnh án. Không mặc định có thanh toán hay chọn bác sĩ khi chưa chốt. |
| **Truy vết** | [FR35](RTM.md#fr35); BDD liên quan: [BDD10](User-Stories.md#bdd10), [BDD39](User-Stories.md#bdd39) |

<a id="uc5-02"></a>

### UC5.02 Xem lịch khám và trạng thái

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC5.02 Xem lịch khám và trạng thái |
| **Mục tiêu** | Xem lịch khám và trạng thái đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bệnh nhân đã đăng nhập; hệ thống xác định được các lịch thuộc tài khoản. |
| **Luồng chính** | **1.** Bệnh nhân mở danh sách lịch khám.<br>**2.** Hệ thống lấy các lịch của bệnh nhân và trạng thái hiện tại.<br>**3.** Bệnh nhân chọn lịch cần xem.<br>**4.** Hệ thống hiển thị thời gian, cơ sở/đơn vị, mã lịch và trạng thái/thay đổi liên quan. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa có lịch: thông báo và cho chuyển [UC5.01](#uc5-01).<br>**4a.** Lịch đã thay đổi hoặc hủy: hiển thị trạng thái hiện tại, không trình bày lịch cũ như còn hiệu lực. |
| **Hậu điều kiện** | Bệnh nhân xem đúng lịch của mình; thao tác xem chưa tự xác nhận đã đến khám hoặc mở lượt. |
| **Truy vết** | [FR35](RTM.md#fr35); BDD liên quan: [BDD10](User-Stories.md#bdd10), [BDD39](User-Stories.md#bdd39) |

<a id="uc5-03"></a>

### UC5.03 Xem kết quả và kế hoạch đã công bố

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC5.03 Xem kết quả và kế hoạch đã công bố |
| **Mục tiêu** | Xem kết quả và kế hoạch đã công bố đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Bệnh nhân đã đăng nhập và tài khoản đã được xác minh liên kết với hồ sơ theo [UC1.04](#uc1-04). |
| **Luồng chính** | **1.** Bệnh nhân mở lịch sử khám và chọn lượt/nội dung muốn xem.<br>**2.** Hệ thống kiểm tra liên kết, quyền hiện hành và phạm vi đã công bố theo [UC4.08](#uc4-08).<br>**3.** Hệ thống hiển thị kết quả, kế hoạch thuốc, hướng dẫn và theo dõi/tái khám được phép xem.<br>**4.** Bệnh nhân xem chi tiết với ngày khám, thời điểm áp dụng và dấu hiệu nhận biết kế hoạch hiện hành/bản cũ. |
| **Luồng thay thế và ngoại lệ** | **2a.** Chưa công bố hoặc liên kết/quyền không hợp lệ: không cung cấp nội dung, hướng dẫn xử lý phù hợp.<br>**3a.** Nội dung đã thu hồi/thay thế: áp dụng quyền và bản công bố hiện tại, không cho mở lại bản bị thu hồi qua liên kết cũ. |
| **Hậu điều kiện** | Bệnh nhân xem đúng phần được phép, phân biệt kế hoạch hiện hành; không được sửa dữ liệu lâm sàng hoặc xem dự thảo/ghi chú nội bộ. |
| **Truy vết** | [FR36](RTM.md#fr36); BDD liên quan: [BDD14](User-Stories.md#bdd14), [BDD20](User-Stories.md#bdd20) |

<a id="uc5-04"></a>

### UC5.04 Nhận và xem thông báo

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC5.04 Nhận và xem thông báo |
| **Mục tiêu** | Nhận và xem thông báo đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Có sự kiện thông báo được chọn và người nhận hợp lệ; bệnh nhân đăng nhập khi mở danh sách/nội dung. |
| **Luồng chính** | **1.** Hệ thống nhận sự kiện liên quan lịch khám, công bố kết quả hoặc thay đổi kế hoạch.<br>**2.** Hệ thống xác định người nhận, tạo thông báo theo kênh áp dụng và tránh lặp cùng sự kiện.<br>**3.** Bệnh nhân mở danh sách hoặc thông báo nhận được.<br>**4.** Hệ thống kiểm tra quyền hiện hành trước khi mở nội dung, hiển thị và cập nhật trạng thái đọc phù hợp. |
| **Luồng thay thế và ngoại lệ** | **2a.** Kênh gửi lỗi: ghi đúng trạng thái tạo/gửi, không báo thiết bị đã nhận khi chưa có bằng chứng.<br>**4a.** Nội dung liên quan đã thu hồi hoặc người dùng mất quyền: chỉ hiển thị thông tin được phép, không mở lại nội dung cũ. |
| **Hậu điều kiện** | Thông báo đúng người có trạng thái phù hợp; đã đọc không chứng minh đã thực hiện hướng dẫn hoặc đã uống thuốc. |
| **Truy vết** | [FR37](RTM.md#fr37); BDD liên quan: [BDD30](User-Stories.md#bdd30), [BDD31](User-Stories.md#bdd31), [BDD32](User-Stories.md#bdd32) |

<a id="uc5-05"></a>

### UC5.05 Nhận nhắc lịch khám

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC5.05 Nhận nhắc lịch khám |
| **Mục tiêu** | Nhận nhắc lịch khám đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Có lịch hẹn đã xác nhận, người nhận hợp lệ và thời điểm/kênh nhắc được thiết lập. |
| **Luồng chính** | **1.** Hệ thống tạo nhắc tương lai từ lịch hẹn đã xác nhận.<br>**2.** Đến thời điểm nhắc, hệ thống kiểm tra lại lịch hiện hành, người nhận và hiệu lực nhắc.<br>**3.** Hệ thống gửi/hiển thị nhắc lịch theo kênh áp dụng, ghi đúng trạng thái.<br>**4.** Bệnh nhân mở nhắc để xem lịch hiện tại qua [UC5.02](#uc5-02). |
| **Luồng thay thế và ngoại lệ** | **2a.** Lịch đã đổi hoặc hủy: cập nhật/hủy nhắc tương lai tương ứng, không nhắc theo lịch cũ.<br>**3a.** Gửi thất bại hoặc chưa rõ kết quả: ghi đúng tình trạng và xử lý theo chính sách kênh, tránh tạo nhắc trùng. |
| **Hậu điều kiện** | Nhắc gắn đúng lịch hiện hành và trạng thái kênh kiểm thử; nhận nhắc không đồng nghĩa đã đến khám. |
| **Truy vết** | [FR38](RTM.md#fr38); BDD liên quan: [BDD30](User-Stories.md#bdd30), [BDD31](User-Stories.md#bdd31), [BDD32](User-Stories.md#bdd32) |

<a id="uc5-06"></a>

### UC5.06 Nhận nhắc thuốc theo kế hoạch

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC5.06 Nhận nhắc thuốc theo kế hoạch |
| **Mục tiêu** | Nhận nhắc thuốc theo kế hoạch đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Có kế hoạch thuốc hiện hành đã xác nhận, được phép cung cấp, người nhận hợp lệ và đủ thông tin thời điểm dùng. |
| **Luồng chính** | **1.** Hệ thống lấy thuốc/lịch dùng từ phiên bản kế hoạch đủ điều kiện và tạo các nhắc tương lai.<br>**2.** Đến thời điểm nhắc, hệ thống kiểm tra lại phiên bản/hiệu lực kế hoạch, người nhận và điều kiện cung cấp.<br>**3.** Hệ thống gửi/hiển thị nhắc theo kênh áp dụng, ghi trạng thái thực hiện.<br>**4.** Bệnh nhân mở nhắc và xem kế hoạch thuốc đang được phép cung cấp. |
| **Luồng thay thế và ngoại lệ** | **1a.** Thiếu lịch dùng đủ rõ: báo cần bổ sung, chưa tạo nhắc cho phần đó và không tự suy giờ uống.<br>**2a.** Kế hoạch đổi/ngừng hoặc không còn đủ điều kiện cung cấp: cập nhật/hủy nhắc tương lai phù hợp, không nhắc theo bản cũ.<br>**3a.** Kênh gửi lỗi: ghi đúng tình trạng, không báo đã nhận hoặc đã uống thuốc. |
| **Hậu điều kiện** | Nhắc dựa trên kế hoạch/hiệu lực hiện hành được phép; không tự thay thuốc, xác nhận tuân thủ hoặc tạo nhật ký uống thuốc. |
| **Truy vết** | [FR39](RTM.md#fr39); BDD liên quan: [BDD30](User-Stories.md#bdd30), [BDD31](User-Stories.md#bdd31), [BDD32](User-Stories.md#bdd32) |

<a id="nhom-6"></a>

## 9. Nhóm 6 — Quản trị hệ thống và dữ liệu dùng chung

<a id="uc6-01"></a>

### UC6.01 Đăng ký tài khoản bệnh nhân

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.01 Đăng ký tài khoản bệnh nhân |
| **Mục tiêu** | Đăng ký tài khoản bệnh nhân đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Giai đoạn mở rộng; các bước dưới là đặc tả mục tiêu, chưa phải hành vi đã có trong bản chạy. |
| **Tác nhân chính** | Bệnh nhân. |
| **Sự kiện bắt đầu** | Người dùng chọn chức năng sau khi giai đoạn tương ứng được triển khai. |
| **Tiền điều kiện** | Chức năng bệnh nhân đã được triển khai theo giai đoạn; người đăng ký có thông tin để thực hiện cách xác minh được hỗ trợ. |
| **Luồng chính** | **1.** Bệnh nhân chọn đăng ký và nhập thông tin tài khoản theo biểu mẫu.<br>**2.** Hệ thống kiểm tra dữ liệu và khả năng tài khoản đã tồn tại.<br>**3.** Bệnh nhân thực hiện bước xác minh theo phương thức được áp dụng.<br>**4.** Hệ thống tạo/kích hoạt tài khoản bệnh nhân khi đủ điều kiện và thông báo kết quả. |
| **Luồng thay thế và ngoại lệ** | **2a.** Thông tin sai hoặc tài khoản đã tồn tại: nêu hướng xử lý, cho đăng nhập/khôi phục thay vì tạo trùng.<br>**3a.** Chưa xác minh được: chưa kích hoạt quyền cần xác minh, hướng dẫn thực hiện lại theo phương thức áp dụng. |
| **Hậu điều kiện** | Có tài khoản bệnh nhân đúng trạng thái; chưa có quyền xem bệnh án cho đến khi liên kết được xác minh qua [UC1.04](#uc1-04), không tự cấp vai trò nhân viên/bác sĩ. |
| **Truy vết** | [FR02](RTM.md#fr02); BDD liên quan: [BDD20](User-Stories.md#bdd20), [BDD14](User-Stories.md#bdd14), [BDD46](User-Stories.md#bdd46), [BDD47](User-Stories.md#bdd47) |

<a id="uc6-02"></a>

### UC6.02 Đăng nhập, đăng xuất

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.02 Đăng nhập, đăng xuất |
| **Mục tiêu** | Đăng nhập, đăng xuất đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | NVYT, bác sĩ hoặc Admin. |
| **Sự kiện bắt đầu** | Người dùng chọn đăng nhập, đăng xuất. |
| **Tiền điều kiện** | Có tài khoản hoạt động; mở trang đăng nhập chung. |
| **Luồng chính** | **1.** Nhập tên đăng nhập và mật khẩu.<br>**2.** Hệ thống kiểm tra thông tin, trạng thái tài khoản và giới hạn đăng nhập.<br>**3.** Tạo phiên, trả thông tin vai trò/quyền, đưa đến chức năng phù hợp.<br>**4.** Nếu phải đổi mật khẩu tạm, hoàn tất bước đổi theo quy định trước khi dùng đầy đủ.<br>**5.** Khi đăng xuất, thu hồi phiên theo hợp đồng. |
| **Luồng thay thế và ngoại lệ** | **E1.** Sai mật khẩu, tài khoản khóa hoặc phiên hết hiệu lực: không cho truy cập chức năng bảo vệ.<br>**E2.** Biết địa chỉ trang hoặc gọi API trực tiếp không bỏ qua kiểm tra quyền.<br>**E3.** Làm mới phiên phải tuân thủ vòng đời token, không tự đổi vai trò. |
| **Hậu điều kiện** | Đăng nhập/đăng xuất đúng tài khoản và quyền; không có cổng đăng nhập riêng cho mỗi vai trò. |
| **Truy vết** | [FR40](RTM.md#fr40); BDD liên quan: [BDD50](User-Stories.md#bdd50), [BDD19](User-Stories.md#bdd19), [BDD48](User-Stories.md#bdd48), [BDD49](User-Stories.md#bdd49), [BDD37](User-Stories.md#bdd37), [BDD08](User-Stories.md#bdd08) |

<a id="uc6-03"></a>

### UC6.03 Cập nhật thông tin tài khoản

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.03 Cập nhật thông tin tài khoản |
| **Mục tiêu** | Cập nhật thông tin tài khoản đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Bác sĩ, nhân viên y tế có tài khoản, Admin hoặc Bệnh nhân theo quyền; Bệnh nhân thuộc giai đoạn sau. |
| **Sự kiện bắt đầu** | Người dùng chọn cập nhật thông tin tài khoản. |
| **Tiền điều kiện** | Đã đăng nhập và được phép cập nhật các trường cá nhân của tài khoản mình. |
| **Luồng chính** | **1.** Người dùng mở thông tin tài khoản.<br>**2.** Người dùng sửa các trường được phép.<br>**3.** Hệ thống kiểm tra dữ liệu và yêu cầu xác minh lại khi thay đổi thuộc trường cần xác minh.<br>**4.** Hệ thống lưu phần đủ điều kiện và ghi lịch sử thay đổi. |
| **Luồng thay thế và ngoại lệ** | **2a.** Yêu cầu đổi vai trò, quyền hoặc liên kết bệnh án ngoài phạm vi tự sửa: chuyển quy trình có thẩm quyền, chưa áp dụng thay đổi.<br>**3a.** Dữ liệu không hợp lệ hoặc chưa xác minh được: chỉ rõ phần chưa được cập nhật. |
| **Hậu điều kiện** | Thông tin tài khoản được cập nhật đúng quyền; không tự ghi đè thông tin bệnh án hoặc thay đổi liên kết/chức danh lâm sàng. |
| **Truy vết** | [FR40](RTM.md#fr40); BDD liên quan: [BDD50](User-Stories.md#bdd50), [BDD19](User-Stories.md#bdd19), [BDD48](User-Stories.md#bdd48), [BDD49](User-Stories.md#bdd49), [BDD37](User-Stories.md#bdd37), [BDD08](User-Stories.md#bdd08) |

<a id="uc6-04"></a>

### UC6.04 Khôi phục truy cập tài khoản

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.04 Khôi phục truy cập tài khoản |
| **Mục tiêu** | Khôi phục truy cập tài khoản đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Người dùng nội bộ; Admin có quyền xử lý. |
| **Sự kiện bắt đầu** | Người dùng chọn khôi phục truy cập tài khoản. |
| **Tiền điều kiện** | Người dùng cần khôi phục truy cập; Admin xử lý qua kênh xác minh phù hợp. |
| **Luồng chính** | **1.** Người dùng gửi yêu cầu khôi phục theo thông tin tài khoản.<br>**2.** Hệ thống ghi yêu cầu, trả thông báo phù hợp, không làm lộ bí mật.<br>**3.** Admin kiểm tra và chấp nhận hoặc từ chối yêu cầu.<br>**4.** Khi chấp nhận, cấp lại thông tin tạm theo cơ chế bảo vệ; người dùng đổi mật khẩu theo quy định. |
| **Luồng thay thế và ngoại lệ** | **E1.** Yêu cầu chưa được xác minh hoặc đã xử lý: không tự cấp quyền.<br>**E2.** Xem mật khẩu tạm phải có quyền, thời hạn, dấu vết và không trả trong nhật ký thường.<br>**E3.** Khôi phục mật khẩu không tự thay phạm vi bệnh nhân/lượt hoặc nâng vai trò. |
| **Hậu điều kiện** | Yêu cầu có trạng thái và lịch sử; không mặc định có luồng email/OTP tự động. |
| **Truy vết** | [FR46](RTM.md#fr46); BDD liên quan: [BDD33](User-Stories.md#bdd33) |

<a id="uc6-05"></a>

### UC6.05 Quản lý tài khoản người dùng

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.05 Quản lý tài khoản người dùng |
| **Mục tiêu** | Quản lý tài khoản người dùng đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Admin được quyền quản lý tài khoản. |
| **Sự kiện bắt đầu** | Người dùng chọn quản lý tài khoản người dùng. |
| **Tiền điều kiện** | Đã đăng nhập; có quyền trên thao tác quản trị tương ứng. |
| **Luồng chính** | **1.** Tra cứu danh sách hoặc mở tạo tài khoản nội bộ.<br>**2.** Nhập thông tin, chọn vai trò nurse/doctor/admin theo chính sách và xem trước quyền.<br>**3.** Lưu tạo/sửa tài khoản hoặc khóa/mở khóa; hệ thống kiểm tra dữ liệu và quyền.<br>**4.** Bàn giao thông tin tạm bằng cơ chế được bảo vệ khi cấp mới/đặt lại; lưu nhật ký. |
| **Luồng thay thế và ngoại lệ** | **E1.** Tên đăng nhập trùng, dữ liệu sai hoặc thay đổi vượt quyền: từ chối.<br>**E2.** Không xem mật khẩu gốc của người dùng.<br>**E3.** Tạo Admin không đồng thời cấp quyền ghi/xác nhận dữ liệu khám. |
| **Hậu điều kiện** | Tài khoản/trạng thái được cập nhật có truy vết; quyền chi tiết theo UC6.06. |
| **Truy vết** | [FR40](RTM.md#fr40); BDD liên quan: [BDD50](User-Stories.md#bdd50), [BDD19](User-Stories.md#bdd19), [BDD48](User-Stories.md#bdd48), [BDD49](User-Stories.md#bdd49), [BDD37](User-Stories.md#bdd37), [BDD08](User-Stories.md#bdd08) |

<a id="uc6-06"></a>

### UC6.06 Quản lý vai trò và quyền truy cập

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.06 Quản lý vai trò và quyền truy cập |
| **Mục tiêu** | Quản lý vai trò và quyền truy cập đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Ranh giới hiện thực** | Có ma trận quyền và kiểm tra backend; phải xác minh riêng khả năng truy cập màn hình phân quyền, không suy UI đã đủ từ endpoint. |
| **Tác nhân chính** | Admin được quyền phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn quản lý vai trò và quyền truy cập. |
| **Tiền điều kiện** | Có danh mục quyền hỗ trợ và ma trận hiện hành. |
| **Luồng chính** | **1.** Đọc ma trận vai trò/quyền và phạm vi từng quyền.<br>**2.** Chọn thay đổi thuộc vai trò được hỗ trợ.<br>**3.** Hệ thống kiểm tra quyền quản trị được bảo vệ và phát hiện thay đổi đồng thời.<br>**4.** Lưu thay đổi, ghi nhật ký và áp dụng kiểm tra tại API. |
| **Luồng thay thế và ngoại lệ** | **E1.** Quyền không áp dụng cho vai trò hoặc thuộc nhóm được bảo vệ: từ chối.<br>**E2.** Ma trận đã thay đổi: yêu cầu tải lại, không ghi đè.<br>**E3.** Có API không chứng minh màn hình phân quyền đã hiển thị đầy đủ; trạng thái UI kiểm tra riêng. |
| **Hậu điều kiện** | Quyền được cập nhật trong giới hạn hỗ trợ; không triển khai cơ chế sở hữu bệnh nhân chỉ theo người tạo. |
| **Truy vết** | [FR42](RTM.md#fr42); BDD liên quan: [BDD49](User-Stories.md#bdd49), [BDD37](User-Stories.md#bdd37), [BDD08](User-Stories.md#bdd08) |

<a id="uc6-07"></a>

### UC6.07 Quản lý danh mục dùng chung

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.07 Quản lý danh mục dùng chung |
| **Mục tiêu** | Quản lý danh mục dùng chung đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Hiện thực một phần |
| **Ranh giới hiện thực** | Hiện có danh mục định nghĩa trường/lựa chọn cho biểu mẫu; chưa chứng minh CRUD danh mục y tế tổng quát. Đặc tả nghiệp vụ đầy đủ bên dưới thuộc phần còn mở rộng. |
| **Tác nhân chính** | Admin được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn quản lý danh mục dùng chung. |
| **Tiền điều kiện** | Đã đăng nhập và có quyền quản lý danh mục; nội dung chuyên môn có nguồn và cách rà soát phù hợp. |
| **Luồng chính** | **1.** Người quản trị chọn danh mục thuốc, xét nghiệm, đơn vị đo, cơ sở/khoa hoặc mã ánh xạ.<br>**2.** Hệ thống hiển thị các mục, trạng thái và phiên bản khi có.<br>**3.** Người quản trị thêm/sửa hoặc ngừng sử dụng mục theo thẩm quyền, kèm nguồn chuyên môn khi cần.<br>**4.** Hệ thống kiểm tra và lưu nội dung đủ điều kiện áp dụng, giữ lịch sử tham chiếu. |
| **Luồng thay thế và ngoại lệ** | **3a.** Ngừng mã đã được dùng: không cho chọn mới sau khi ngừng, vẫn đọc được dữ liệu lịch sử.<br>**4a.** Mã trùng, ánh xạ mâu thuẫn hoặc nội dung chuyên môn chưa được rà soát: chưa cho áp dụng, nêu lý do. |
| **Hậu điều kiện** | Danh mục đủ điều kiện được dùng thống nhất; sửa danh mục không tự viết lại dữ liệu lịch sử hoặc phê duyệt quy tắc lâm sàng mới. |
| **Truy vết** | [FR41](RTM.md#fr41); BDD liên quan: [BDD07](User-Stories.md#bdd07), [BDD35](User-Stories.md#bdd35), [BDD08](User-Stories.md#bdd08), [BDD64](User-Stories.md#bdd64) |

<a id="uc6-08"></a>

### UC6.08 Quản lý phiên bản biểu mẫu và trường dữ liệu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.08 Quản lý phiên bản biểu mẫu và trường dữ liệu |
| **Mục tiêu** | Quản lý phiên bản biểu mẫu và trường dữ liệu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Ranh giới hiện thực** | Có bản nháp/xem trước/phát hành từ cấu trúc hỗ trợ; chưa chứng minh thêm/sửa mọi loại định nghĩa trường hoặc CRUD danh mục tổng quát. |
| **Tác nhân chính** | Admin được quyền quản lý biểu mẫu. |
| **Sự kiện bắt đầu** | Người dùng chọn quản lý phiên bản biểu mẫu và trường dữ liệu. |
| **Tiền điều kiện** | Có mẫu/phiên bản nguồn và danh mục định nghĩa trường tương thích. |
| **Luồng chính** | **1.** Xem danh sách biểu mẫu, phiên bản và cấu trúc đang có.<br>**2.** Tạo bản nháp từ phiên bản nguồn; chọn thông tin phiên bản theo hợp đồng.<br>**3.** Sửa các thuộc tính/nhóm/trường được API hỗ trợ; xem trước và so sánh thay đổi.<br>**4.** Kiểm tra cấu trúc, mã, kiểu, lựa chọn, điều kiện bắt buộc và khả năng tương thích hợp đồng dữ liệu.<br>**5.** Phát hành bản nháp hợp lệ; lượt mới dùng bản được chọn, lượt cũ giữ form_version_id đã gắn. |
| **Luồng thay thế và ngoại lệ** | **E1.** Phiên bản đã phát hành/đã sử dụng: không sửa trực tiếp hoặc xóa để thay ý nghĩa lịch sử.<br>**E2.** Phiên bản trùng, cấu trúc rỗng/sai hoặc xung đột dữ liệu: chưa phát hành.<br>**E3.** Không mặc định đã có CRUD mọi loại trường hoặc chuyển mẫu hàng loạt cho lượt cũ; những khả năng này cần thiết kế/kiểm thử riêng. |
| **Hậu điều kiện** | Có bản nháp/phát hành với lịch sử; lưu nháp hoặc xem trước chưa làm thay biểu mẫu của lượt cũ. |
| **Truy vết** | [FR41](RTM.md#fr41), [FR43](RTM.md#fr43); BDD liên quan: [BDD07](User-Stories.md#bdd07), [BDD35](User-Stories.md#bdd35), [BDD08](User-Stories.md#bdd08), [BDD64](User-Stories.md#bdd64) |

<a id="uc6-09"></a>

### UC6.09 Tra cứu nhật ký hệ thống

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.09 Tra cứu nhật ký hệ thống |
| **Mục tiêu** | Tra cứu nhật ký hệ thống đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Admin được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn tra cứu nhật ký hệ thống. |
| **Tiền điều kiện** | Đã đăng nhập và có quyền tra nhật ký trong phạm vi được giao; có sự kiện được hệ thống ghi nhận. |
| **Luồng chính** | **1.** Người quản trị chọn tiêu chí theo người, thời gian, thao tác hoặc đối tượng.<br>**2.** Hệ thống tìm các sự kiện được phép xem.<br>**3.** Người quản trị chọn sự kiện cần kiểm tra.<br>**4.** Hệ thống hiển thị thao tác, kết quả, thay đổi trước/sau và mã lần nhập, hồ sơ/lượt và phiên bản liên quan khi có, che phần không được phép. |
| **Luồng thay thế và ngoại lệ** | **2a.** Không có kết quả: thông báo và cho sửa điều kiện tra cứu.<br>**4a.** Chi tiết có dữ liệu nhạy cảm vượt quyền: giới hạn hiển thị; không lộ mật khẩu, mã xác thực hoặc bệnh án ngoài phạm vi. |
| **Hậu điều kiện** | Tra được sự kiện phù hợp quyền mà không sửa/xóa nhật ký; các thao tác, thay đổi và lỗi quyền được ghi theo danh mục sự kiện đã chọn. |
| **Truy vết** | [FR45](RTM.md#fr45); BDD liên quan: [BDD34](User-Stories.md#bdd34) |

<a id="uc6-12"></a>

### UC6.12 Sao lưu và khôi phục dữ liệu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.12 Sao lưu và khôi phục dữ liệu |
| **Mục tiêu** | Sao lưu và khôi phục dữ liệu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | Vận hành; chưa nghiệm thu; chưa có UI/API sao lưu được xác nhận và chưa chạy khôi phục trong lần cập nhật này. |
| **Tác nhân chính** | Admin được phân quyền. |
| **Sự kiện bắt đầu** | Người dùng chọn sao lưu và khôi phục dữ liệu. |
| **Tiền điều kiện** | Admin có quyền kỹ thuật cho hành động sao lưu hoặc khôi phục; xác định phạm vi, nơi lưu và môi trường đích. Khôi phục thử dùng môi trường riêng. |
| **Luồng chính** | **1.** Admin chọn sao lưu và xác định phạm vi dữ liệu/tệp cần bảo vệ.<br>**2.** Hệ thống kiểm tra quyền, thu thập dữ liệu nhất quán gồm hồ sơ/lượt, mẫu/phiên bản, quyền, nguồn/lần nhập, nhật ký và tệp cần thiết.<br>**3.** Hệ thống tạo bản sao, lưu thời điểm, phiên bản ứng dụng/cấu trúc và kiểm tra khả năng đọc/tính đầy đủ.<br>**4.** Hệ thống báo kết quả sao lưu và ghi nhật ký; Admin tra cứu hoặc chọn nhánh khôi phục khi cần. |
| **Luồng thay thế và ngoại lệ** | **1a. Khôi phục:** Admin chọn bản sao và đích; hệ thống kiểm tra quyền, tính đầy đủ, tương thích và hiển thị phạm vi tác động. Sau xác nhận kỹ thuật, hệ thống khôi phục, đối chiếu hồ sơ/lượt/mẫu, tài khoản/quyền và tệp, rồi báo kết quả/nhật ký.<br>**2a.** Không đủ quyền, nơi lưu/đích không phù hợp hoặc không bảo đảm nhất quán: dừng và báo lỗi.<br>**3a.** Bản sao thiếu, hỏng hoặc không tương thích: chưa khôi phục, không báo hợp lệ.<br>**1b.** Hủy khôi phục: không ghi đích. Khôi phục gián đoạn phải báo đúng trạng thái, kiểm tra dữ liệu trước xử lý tiếp. |
| **Hậu điều kiện** | Có kết quả sao lưu hoặc khôi phục với phạm vi, kiểm tra và nhật ký rõ. Tạo bản sao chưa chứng minh khôi phục đạt; quyền kỹ thuật không cấp quyền sửa hay xác nhận lâm sàng hằng ngày. |
| **Truy vết** | [FR44](RTM.md#fr44); BDD liên quan: [BDD11](User-Stories.md#bdd11) |

<a id="uc6-13"></a>

### UC6.13 Yêu cầu đổi trạng thái hồ sơ bệnh nhân

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.13 Yêu cầu đổi trạng thái hồ sơ bệnh nhân |
| **Mục tiêu** | Yêu cầu đổi trạng thái hồ sơ bệnh nhân đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | NVYT hoặc bác sĩ có quyền trên hồ sơ. |
| **Sự kiện bắt đầu** | Người dùng chọn Yêu cầu đổi trạng thái hồ sơ. |
| **Tiền điều kiện** | Hồ sơ tồn tại trong phạm vi được phép; người dùng có quyền yêu cầu. |
| **Luồng chính** | **1.** Chọn hồ sơ và loại yêu cầu thay đổi trạng thái được phép.<br>**2.** Nhập lý do, đối chiếu và gửi yêu cầu.<br>**3.** Hệ thống kiểm tra trạng thái hiện hành và yêu cầu đang chờ, lưu người/thời điểm.<br>**4.** Người gửi theo dõi kết quả hoặc hủy yêu cầu còn pending. |
| **Luồng thay thế và ngoại lệ** | **E1.** Trùng yêu cầu, sai quyền, trạng thái không phù hợp hoặc thiếu lý do: từ chối theo quy tắc.<br>**E2.** Yêu cầu đã xử lý: không hủy như yêu cầu còn chờ. |
| **Hậu điều kiện** | Lưu yêu cầu/trạng thái xử lý; chưa tự đổi dữ liệu khám hoặc trạng thái lượt. |
| **Truy vết** | [FR51](RTM.md#fr51); BDD liên quan: [BDD58](User-Stories.md#bdd58) |

<a id="uc6-14"></a>

### UC6.14 Quản lý trạng thái hồ sơ và duyệt yêu cầu

| Thành phần | Nội dung |
| --- | --- |
| **Tên Use Case** | UC6.14 Quản lý trạng thái hồ sơ và duyệt yêu cầu |
| **Mục tiêu** | Quản lý trạng thái hồ sơ và duyệt yêu cầu đúng quyền, đối tượng và trạng thái. |
| **Phạm vi** | MVP hiện tại |
| **Tác nhân chính** | Admin được quyền; thao tác hàng loạt của bác sĩ chỉ trong phạm vi quyền riêng. |
| **Sự kiện bắt đầu** | Admin chọn Duyệt/Từ chối hoặc thay đổi trạng thái hồ sơ. |
| **Tiền điều kiện** | Đã đăng nhập; có quyền quản lý trạng thái và dữ liệu hiện hành. |
| **Luồng chính** | **1.** Admin lọc danh sách hồ sơ/yêu cầu theo phạm vi hành chính được phép.<br>**2.** Mở yêu cầu, đối chiếu lý do; duyệt hoặc từ chối và ghi nhận kết quả.<br>**3.** Khi đổi trực tiếp hoặc hàng loạt, kiểm tra từng hồ sơ, quyền, trạng thái và điều kiện ràng buộc.<br>**4.** Lưu trạng thái/lý do/người/thời điểm và nhật ký; báo rõ kết quả từng hồ sơ. |
| **Luồng thay thế và ngoại lệ** | **E1.** Yêu cầu không còn pending hoặc hồ sơ đã thay đổi: báo xung đột, không âm thầm duyệt bản cũ.<br>**E2.** Thao tác hàng loạt có hồ sơ không đủ điều kiện: hiển thị kết quả từng phần đúng hợp đồng.<br>**E3.** Không cho Admin sửa/xác nhận lâm sàng; trạng thái hồ sơ khác trạng thái lượt khám. |
| **Hậu điều kiện** | Trạng thái hành chính và yêu cầu được cập nhật có truy vết; dữ liệu khám lịch sử được giữ. |
| **Truy vết** | [FR52](RTM.md#fr52); BDD liên quan: [BDD59](User-Stories.md#bdd59) |

<a id="thay-doi"></a>

## 10. Kiểm soát thay đổi và giới hạn

- Giữ mã UC cũ khi mục tiêu nghiệp vụ còn giữ nguyên; bổ sung UC1.13–UC1.16, UC2.13, UC4.10, UC6.13–UC6.14. Không đổi UC nhập file thành UC nhập tay rồi giữ nguyên ý nghĩa truy vết.
- Các mô tả kế hoạch đầy đủ, danh mục tổng quát và vận hành sao lưu vẫn là yêu cầu mục tiêu khi hiện thực chưa đầy đủ. Dữ liệu/quyết định module không thay toàn bộ nghiệp vụ đó.
- Bảo vệ phiên bản, phân quyền, xung đột và tính nguyên tử phải được kiểm thử trên API/CSDL; văn bản này không tuyên bố toàn bộ được DDL bảo đảm.
- Mỗi thay đổi tiếp theo cập nhật đồng thời SRS, US/BDD, RTM và sơ đồ liên quan. Sơ đồ thiết kế trước không được dùng như bằng chứng trạng thái hiện thực.

**Lịch sử:** v0.4 — 31/10/2026: bộ 54 ca theo thiết kế trước. v0.5 — 01/12/2026: bổ sung luồng tiếp nhận/hàng chờ, ba vai trò, điều chỉnh lượt và quản lý trạng thái; phân biệt mô phỏng, phần hiện có và mở rộng.
