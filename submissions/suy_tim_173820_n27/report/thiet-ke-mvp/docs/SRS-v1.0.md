# Đặc tả yêu cầu phần mềm SRS

**HFCARE — Hệ thống quản lý bệnh nhân suy tim**

Nhóm 173820_n27 · **Phiên bản nội dung 1.1 · Cập nhật 01/12/2026**

Tên tệp SRS-v1.0.md được giữ để không làm đứt liên kết. Phiên bản nội dung mới thay cho các mô tả phạm vi cũ mâu thuẫn trong tệp này. Đây là yêu cầu và căn cứ đối chiếu, chưa phải biên bản nghiệm thu hoặc phê duyệt sử dụng lâm sàng.

## Mục lục

- [1. Giới thiệu](#gioi-thieu)
- [2. Mô tả tổng quan](#tong-quan)
- [3. Yêu cầu giao diện](#giao-dien)
- [4. Yêu cầu chức năng](#chuc-nang)
- [5. Yêu cầu dữ liệu](#du-lieu)
- [6. Quy tắc và trạng thái](#quy-tac)
- [7. Yêu cầu phi chức năng](#phi-chuc-nang)
- [8. Use Case và User Story](#use-case-story)
- [9. Tiêu chí nghiệm thu](#nghiem-thu)
- [10. RTM](#truy-vet)
- [11. Giới hạn và kiểm soát thay đổi](#van-de-mo)
- [12. Tài liệu tham chiếu](#tham-chieu)

<a id="gioi-thieu"></a>

## 1. Giới thiệu

### 1.1 Mục đích

SRS thống nhất yêu cầu giữa nhóm phát triển, trưởng nhóm, giảng viên và bên chuyên môn. Mã FR/UC/US/BDD là căn cứ thiết kế dữ liệu, API, giao diện và kiểm thử. Các tài liệu chuyên môn cung cấp nền nghiệp vụ; điều kiện/thuật toán y khoa cần xác nhận riêng trước khi dùng thực tế.

### 1.2 Phạm vi bản hiện tại

HFCARE là web chuyên suy tim, lấy hồ sơ bệnh nhân và lượt khám làm trung tâm. Nhóm chức năng 1, 2, 6 tạo nền thu thập, kiểm tra và quản trị dữ liệu. Hiện có luồng NVYT tiếp nhận, hàng chờ, bác sĩ nhận và xử lý lượt, xác nhận dữ liệu, quản trị tài khoản/biểu mẫu/nhật ký. M1–M4 được dùng để demo quy trình hỗ trợ bằng quy tắc mô phỏng, không phải bốn AI lâm sàng đã kiểm định.

**Nhập tay là luồng chính.** Tệp dữ liệu bệnh viện dùng đối chiếu trường; nhập file không là điều kiện để bắt đầu khám hoặc chức năng đã cam kết trong bản hiện tại. Các mã yêu cầu nhập file vẫn được giữ ở phần mở rộng để truy vết thiết kế trước.

Không mở rộng thành HIS/EMR toàn viện. Kết nối HIS/LIS/PACS trực tiếp, y lệnh cận lâm sàng độc lập, kế hoạch điều trị đầy đủ, ứng dụng bệnh nhân, lịch hẹn, công bố và nhắc thuốc chưa được coi là hoàn thiện trong bản này. Sao lưu/khôi phục là yêu cầu vận hành, chưa là tính năng web có UI/API được xác nhận.

### 1.3 Thuật ngữ

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| Hồ sơ bệnh nhân | Định danh/hành chính của một người, mã BN ổn định, liên kết nhiều lượt. |
| Lượt khám | Lần tiếp nhận/khám với mã, thời điểm, trạng thái và phiên bản biểu mẫu riêng. |
| NVYT / nurse | Vai trò đăng nhập riêng cho tiếp nhận, không mặc nhiên là bác sĩ. |
| doctor / admin | Bác sĩ quyết định chuyên môn trên lượt được phép / người quản trị theo quyền. |
| M1–M4 | Diagnosis, Lab/Test, Treatment, MedSafety; hiện là mô phỏng. |
| Xác nhận lượt | Chốt dữ liệu của lượt sau kiểm tra quyền, dữ liệu và an toàn. |
| Hoàn tất workflow | Chốt cả bốn module theo điều kiện riêng; khác xác nhận lượt. |
| Sẵn sàng đầu vào | Đạt yêu cầu của thao tác/module/hợp đồng cụ thể; khác đã lưu nháp hoặc đã được AI đánh giá. |

### 1.4 Phiên bản và căn cứ

Đối chiếu bài nộp `submit/suy_tim-173820_n27@1ddde1f`, mã web tương ứng `demo/web@78fab9f`. DDL và OpenAPI được đọc trực tiếp; kết quả kiểm thử thực thi chưa được xác nhận lại trong lần sửa tài liệu này. Tình trạng một môi trường deploy không được suy chỉ từ nhánh nguồn.

<a id="tong-quan"></a>

## 2. Mô tả tổng quan

### 2.1 Bối cảnh và quy trình

NVYT tạo/tra hồ sơ, mở lượt bằng biểu mẫu phát hành, ghi phần tiếp nhận và sinh hiệu rồi gửi hàng chờ. Bác sĩ nhận lượt, bổ sung dữ liệu khám, thuốc/dị ứng/xét nghiệm, dùng các module mô phỏng khi phù hợp, xem lại và xác nhận. Admin quản lý tài khoản, quyền, phiên bản biểu mẫu, nhật ký và trạng thái hồ sơ theo quyền.

### 2.2 Sáu nhóm chức năng

| Nhóm | Nội dung hiện tại / mở rộng |
| --- | --- |
| 1. Hồ sơ và lượt khám | Hồ sơ, tiếp nhận, hàng chờ, nhận khám, nhập dữ liệu, lịch sử, xác nhận/bản sửa; lịch hẹn và tài khoản bệnh nhân là mở rộng. |
| 2. Tiếp nhận và tiền xử lý | Kiểm tra dữ liệu nhập tay, trạng thái thiếu và chuẩn bị đầu vào; nhập file/ánh xạ/lần nhập là mở rộng. |
| 3. AI-CDSS | Kịch bản M1–M4 mô phỏng, lần chạy, kết quả, quyết định và dữ liệu lỗi thời; tích hợp AI thực tế/thẩm định sau. |
| 4. Kết luận và kế hoạch | Dữ liệu/ghi chú/quyết định theo lượt và module; kế hoạch đầy đủ và công bố chỉ có phạm vi một phần hoặc mở rộng. |
| 5. Hỗ trợ ngoại trú | Tài khoản bệnh nhân, lịch hẹn, kết quả công bố và nhắc thuộc mở rộng. |
| 6. Quản trị | Tài khoản, quyền, phiên bản biểu mẫu, trạng thái hồ sơ/yêu cầu và nhật ký; sao lưu cần nghiệm thu bằng quy trình vận hành riêng. |

### 2.3 Vai trò và phạm vi quyền

| Vai trò | Hành động chính | Giới hạn |
| --- | --- | --- |
| NVYT | Hồ sơ theo quyền, mở lượt, nhập tiếp nhận/sinh hiệu, gửi/rút lượt trước khi được nhận | Không xác nhận chuyên môn, không chạy/chấp nhận workflow; không sửa ngoài phần được cấp. |
| Bác sĩ | Hàng chờ, nhận lượt, dữ liệu khám, xem lại, xác nhận, bản sửa và quyết định module | Không mặc nhiên truy cập mọi lượt; kiểm tra bác sĩ phụ trách và quyền API. |
| Admin | Tài khoản, ma trận quyền, biểu mẫu, nhật ký, trạng thái hồ sơ hành chính | Không mặc nhiên nhập/xác nhận hoặc đọc toàn bộ nội dung lâm sàng. |

Cùng một trang đăng nhập xác định vai trò từ tài khoản. Không xây lại cổng lựa chọn vai trò. Người tạo bệnh nhân khác bác sĩ nhận lượt; không dùng created_by hoặc bảng phân công bệnh nhân cũ để suy quyền chuyên môn hiện hành.

### 2.4 Môi trường

Frontend HTML/CSS/JavaScript, backend Python/FastAPI và PostgreSQL. Web gọi API qua HTTP/JSON ở môi trường cục bộ, HTTPS ở triển khai phù hợp. Phiên bản phụ thuộc và cách khởi động theo README của bài nộp. Cài mới dùng init.sql có biểu mẫu v2.1; nâng cấp CSDL cũ cần migration riêng.

<a id="giao-dien"></a>

## 3. Yêu cầu giao diện

### 3.1 Giao diện người dùng

- Đăng nhập chung, thông tin ứng dụng rõ và thông báo lỗi không làm lộ bí mật.
- Trang NVYT: hồ sơ bệnh nhân, lượt tiếp nhận, hành chính/sinh hiệu và gửi/rút hàng chờ.
- Trang bác sĩ: hàng chờ, lượt của tôi, dữ liệu khám có nhóm rõ, nhiều bản ghi thuốc/xét nghiệm, module mô phỏng, xem lại và xác nhận.
- Trang Admin: tài khoản/quyền, biểu mẫu/phiên bản, nhật ký, yêu cầu và trạng thái hồ sơ theo quyền.
- Mọi trang lâm sàng nhận diện rõ bệnh nhân, mã lượt, thời điểm, trạng thái và phiên bản dữ liệu; lỗi chỉ rõ mục/trường, thao tác lỗi không báo thành công.
- Cuộn tới mọi điều khiển, không chỉ báo lỗi bằng màu, kiểm tra phóng to 200% và bàn phím. Yêu cầu này cần kiểm thử riêng, chưa được coi đạt từ mã backend.

### 3.2 Giao diện dữ liệu và nhập file

Biểu mẫu hiện tại nhập tay. Tệp nguồn hỗ trợ rà danh sách trường/kiểu/đơn vị; không tạo màn hình hoặc yêu cầu upload trước khi nhập tay trong kịch bản chính. Khi triển khai nhập file, các yêu cầu FR08–FR15 và Use Case nhóm 2 tương ứng trở thành phạm vi nghiệm thu riêng.

### 3.3 Giao diện module và API

Module dùng dữ liệu và quyết định có phiên bản; snapshot đầu vào, mã lần chạy, hash/phiên bản quy tắc phục vụ truy vết. [OpenAPI](../../../src/api/openapi.yaml) hiện khai báo chuẩn 3.1.0, định nghĩa request/response và lỗi. Đường dẫn path dùng tiền tố /api/v1 trong bản web; không dùng các URL /encounters hoặc /admin/audit-events của thiết kế dự kiến cũ.

### 3.4 Lưu trữ và vận hành

[init.sql](../../../src/database/init.sql) tạo CSDL mới; tên bảng thực tế gồm patient, visit, visit_value và các bảng lặp, biểu mẫu, tài khoản, workflow mô phỏng, nhật ký. DDL không tự thay mọi kiểm tra quyền, phiên bản hoặc giao dịch trong ứng dụng. Không gọi script khởi tạo là migration.

<a id="chuc-nang"></a>

## 4. Yêu cầu chức năng

Có **54 mã FR**: giữ FR01–FR46, bổ sung FR47–FR54 cho luồng hiện tại. Cột phạm vi là bắt buộc khi chọn phần nghiệm thu; P1/P2/P3 không chứng minh đã được làm hoặc phải có trong bản MVP. Tiêu chí đầy đủ, ranh giới hiện thực và liên kết Schema/API xem [RTM](RTM.md).

### 4.1 Quản lý hồ sơ bệnh án, lượt khám

| Mã | Yêu cầu | Tiêu chí nghiệm thu | Ưu tiên | Phạm vi |
| --- | --- | --- | --- | --- |
| <a id="fr01"></a>[FR01](RTM.md#fr01) | Tra cứu/tạo hồ sơ bệnh án theo người bệnh, cấp mã BN-xxxxx; lưu hành chính, mã nguồn khi có và thời điểm tạo. | Mã duy nhất, ổn định; không buộc có CCCD hoặc dữ liệu khám mới tạo được; cảnh báo trùng định danh. | P1 | MVP hiện tại |
| <a id="fr02"></a>[FR02](RTM.md#fr02) | Liên kết tài khoản bệnh nhân với hồ sơ sau xác minh để xem phần đã công bố. | Không khớp/chưa xác minh chưa cấp quyền; CCCD đơn lẻ không đủ quyền xem. | P3 | Giai đoạn mở rộng |
| <a id="fr03"></a>[FR03](RTM.md#fr03) | Quản lý khung giờ, sức chứa và lịch hẹn; tra cứu, cập nhật theo quyền. | Không vượt sức chứa; lịch hẹn chưa tự tạo lượt khám; quản lý nhân viên và kênh bệnh nhân dùng chung dữ liệu. | P1 | Giai đoạn mở rộng |
| <a id="fr04"></a>[FR04](RTM.md#fr04) | NVYT mở lượt khám đúng bệnh nhân, gắn phiên bản biểu mẫu và quản lý trạng thái đến khi bác sĩ xác nhận. | Lượt mới ở intake; xác nhận chuyển sang confirmed theo điều kiện dữ liệu, quyền và an toàn. Gửi, rút và nhận lượt được đặc tả riêng ở FR47–FR49. | P1 | MVP hiện tại |
| <a id="fr05"></a>[FR05](RTM.md#fr05) | NVYT nhập phần tiếp nhận được phép; bác sĩ được phân công nhập và lưu nháp dữ liệu chuyên môn, tiền sử, dị ứng, thuốc và xét nghiệm theo lượt. | Lưu đúng phiên bản biểu mẫu; chưa điền khác Chưa rõ, 0, false và danh sách đã xác nhận rỗng; chặn sửa vượt quyền và xung đột phiên bản. | P1 | MVP hiện tại |
| <a id="fr06"></a>[FR06](RTM.md#fr06) | Ghi chỉ định bác sĩ; nhập/cập nhật kết quả cận lâm sàng vào đúng lượt. | Phân biệt gợi ý, chỉ định và kết quả thực đo; giữ đơn vị, thời điểm, nguồn; không tự tạo kết quả đo. | P1 | Hiện thực một phần — Hiện có nhập kết quả tại visit_lab_result và gợi ý M2; chưa có y lệnh test_order độc lập. |
| <a id="fr07"></a>[FR07](RTM.md#fr07) | Tra cứu bệnh án, thuốc và lịch sử khám/điều trị theo lượt, nguồn và phiên bản. | Dữ liệu cũ không hiện như mới; nhận diện rõ bệnh nhân/lượt; nội trú ở mức tóm tắt được cung cấp. | P1 | MVP hiện tại |
| <a id="fr47"></a>[FR47](RTM.md#fr47) | NVYT gửi lượt tiếp nhận vào hàng chờ. | Chỉ người có quyền trên lượt intake được gửi; sinh hiệu tiếp nhận phải có giá trị hợp lệ hoặc Chưa rõ; chuyển waiting và ghi người/thời điểm. | P1 | MVP hiện tại |
| <a id="fr48"></a>[FR48](RTM.md#fr48) | NVYT rút lượt đang chờ để bổ sung tiếp nhận. | Chỉ lượt do mình tiếp nhận còn waiting được rút về intake; không rút lượt đã có bác sĩ nhận. | P1 | MVP hiện tại |
| <a id="fr49"></a>[FR49](RTM.md#fr49) | Bác sĩ xem hàng chờ và nhận lượt khám. | Chỉ một bác sĩ nhận thành công; chuyển in_progress, lưu bác sĩ và thời điểm; bác sĩ khác không được sửa lượt đã nhận. | P1 | MVP hiện tại |
| <a id="fr50"></a>[FR50](RTM.md#fr50) | Bác sĩ tạo bản điều chỉnh dữ liệu sau xác nhận lượt. | Có lý do, kiểm tra phiên bản; giữ snapshot trước sửa, mở lại in_progress và xác nhận lại sau khi xử lý điều kiện an toàn. | P1 | MVP hiện tại |

### 4.2 Tiếp nhận và tiền xử lý dữ liệu

| Mã | Yêu cầu | Tiêu chí nghiệm thu | Ưu tiên | Phạm vi |
| --- | --- | --- | --- | --- |
| <a id="fr08"></a>[FR08](RTM.md#fr08) | Nhận file từ HIS qua người có quyền; lưu nguồn, thời điểm và mã lần nhập, báo lỗi đọc. | Đọc tệp đúng mẫu; lỗi chỉ rõ; không tự yêu cầu kết nối hoặc mô phỏng HIS/LIS/PACS. | P1 | Giai đoạn mở rộng |
| <a id="fr09"></a>[FR09](RTM.md#fr09) | Cấu hình/áp dụng ánh xạ cột và đối chiếu mã người bệnh, lượt với liên kết đã xác minh. | Mơ hồ/sai mã chưa ghi; không đoán theo tên hay lượt đang mở; cấu hình có phạm vi và phiên bản. | P1 | Giai đoạn mở rộng |
| <a id="fr10"></a>[FR10](RTM.md#fr10) | Kiểm tra cấu trúc, kiểu, giá trị, đơn vị và thông tin định danh cần cho lần nhập. | Chỉ rõ dòng/trường lỗi hoặc thiếu; dữ liệu lỗi không được ghi như hợp lệ. | P1 | Giai đoạn mở rộng |
| <a id="fr11"></a>[FR11](RTM.md#fr11) | Chuẩn hóa tên/mã/đơn vị/ngày giờ theo quy tắc đã xác định, giữ giá trị gốc và dấu vết. | Truy được quy tắc; phép đổi chưa rõ giữ chờ; NULL không tự thay thành giá trị bình thường. | P1 | Giai đoạn mở rộng |
| <a id="fr12"></a>[FR12](RTM.md#fr12) | Kiểm soát dữ liệu trùng, bản sửa và xung đột với dữ liệu hiện có. | Thử lại cùng thao tác không nhân bản; thay đổi mới được đối chiếu, không bỏ qua chỉ vì từng nhập cùng tệp. | P1 | Giai đoạn mở rộng |
| <a id="fr13"></a>[FR13](RTM.md#fr13) | Hiển thị xem trước; bác sĩ chọn phần đủ điều kiện và xác nhận ghi vào bệnh án sản phẩm. | Thấy đúng hồ sơ/lượt, giá trị mới/cũ và xung đột; không ghi trước xác nhận; thông báo đúng phần đã lưu. | P1 | Giai đoạn mở rộng |
| <a id="fr14"></a>[FR14](RTM.md#fr14) | Tra cứu lần nhập theo mã, nguồn, hồ sơ/lượt, thời gian, trạng thái và lỗi. | Truy được phần đã ghi/chưa ghi; chưa rõ kết quả không báo thành công; giới hạn dữ liệu theo quyền. | P1 | Giai đoạn mở rộng |
| <a id="fr15"></a>[FR15](RTM.md#fr15) | Khắc phục và xử lý lại lần nhập lỗi/chờ; kiểm tra trạng thái trước thử lại. | Không ghi trùng hoặc ghi đè dữ liệu đã sửa mà không đối chiếu; giữ lịch sử từng lần xử lý. | P1 | Giai đoạn mở rộng |
| <a id="fr54"></a>[FR54](RTM.md#fr54) | Kiểm tra và chuẩn bị dữ liệu nhập tay cho từng thao tác và hợp đồng đầu vào module. | Trả lỗi theo trường, trạng thái đủ/chưa đủ theo đúng mục đích; không bịa giá trị thiếu, không ép đủ cả bốn module để lưu nháp hoặc xác nhận lượt. | P1 | MVP hiện tại — Chuẩn bị/xuất đầu vào phụ thuộc phiên bản hợp đồng; API xuất có điều kiện riêng, không đồng nhất với quyền chạy workflow. |

### 4.3 Hỗ trợ chuyên môn AI-CDSS

| Mã | Yêu cầu | Tiêu chí nghiệm thu | Ưu tiên | Phạm vi |
| --- | --- | --- | --- | --- |
| <a id="fr16"></a>[FR16](RTM.md#fr16) | Lấy dữ liệu bệnh án, kiểm tra đối tượng và điều kiện đầu vào Diagnosis. | Nêu phần thiếu/ngoài phạm vi; chỉ tạo kết quả được phép theo điều kiện. | P2 | Mô phỏng trong bản demo |
| <a id="fr17"></a>[FR17](RTM.md#fr17) | Diagnosis cung cấp nhận định/phân loại và các đầu ra đã đặc tả, kèm căn cứ hoặc giới hạn. | Đối chiếu ca kỳ vọng được rà soát; dự báo chỉ bật khi có phương pháp và kiểm định phù hợp. | P2 | Mô phỏng trong bản demo |
| <a id="fr18"></a>[FR18](RTM.md#fr18) | Lab/Test gợi ý xét nghiệm/thăm dò, lý do và ưu tiên theo dữ liệu, kết quả Diagnosis liên quan. | Gợi ý chưa là chỉ định hoặc kết quả thực đo; có căn cứ và điều kiện áp dụng. | P2 | Mô phỏng trong bản demo |
| <a id="fr19"></a>[FR19](RTM.md#fr19) | Đánh giá lại hỗ trợ khi có kết quả mới hoặc dữ liệu liên quan thay đổi. | Tạo lần đánh giá mới, giữ bản cũ; xét thời điểm kết quả theo quy tắc đã xác định. | P2 | Mô phỏng trong bản demo |
| <a id="fr20"></a>[FR20](RTM.md#fr20) | Treatment gợi ý phương án theo bệnh cảnh, dữ liệu thực đo, bệnh đồng mắc và thuốc. | Gợi ý không tự thành kế hoạch/đơn chính thức; không dùng xét nghiệm được đề xuất như kết quả đo. | P2 | Mô phỏng trong bản demo |
| <a id="fr21"></a>[FR21](RTM.md#fr21) | Nêu điều kiện cá thể hóa, giới hạn và yêu cầu theo dõi đi cùng phương án Treatment. | Gắn đúng phương án; chưa có quyết định bác sĩ không tự tạo lịch hoặc nhắc thuốc chính thức. | P2 | Mô phỏng trong bản demo |
| <a id="fr22"></a>[FR22](RTM.md#fr22) | MedSafety rà soát tương tác, chống chỉ định, trùng, liều/nguy cơ theo quy tắc và dữ liệu liên quan. | Nêu phần thiếu/chưa kiểm tra được; không kết luận toàn bộ phương án an toàn khi căn cứ chưa đủ. | P2 | Mô phỏng trong bản demo |
| <a id="fr23"></a>[FR23](RTM.md#fr23) | Hiển thị thuốc/yếu tố liên quan, mức cảnh báo, lý do, căn cứ và gợi ý xử lý khi nguồn có. | Truy được căn cứ; không tự đổi/ngừng thuốc hoặc thay liều. | P2 | Mô phỏng trong bản demo |
| <a id="fr24"></a>[FR24](RTM.md#fr24) | Liên kết dữ liệu và đầu ra liên quan theo Diagnosis → Lab/Test → Treatment → MedSafety. | Truy được phiên bản đầu vào; không buộc mọi ca chạy đủ bốn module. | P2 | Mô phỏng trong bản demo |
| <a id="fr25"></a>[FR25](RTM.md#fr25) | Lưu và cho Bác sĩ/nhân viên y tế có quyền xem các lần hỗ trợ, đầu vào/phiên bản, kết quả, căn cứ/cảnh báo và trạng thái cần xem lại. | Đổi dữ liệu không xóa kết quả cũ; nhận biết kết quả còn phù hợp với dữ liệu hiện hành. | P2 | Mô phỏng trong bản demo |
| <a id="fr26"></a>[FR26](RTM.md#fr26) | Báo lỗi, quá thời gian hoặc chưa hỗ trợ khi không đánh giá được; giữ dữ liệu đã nhập. | Không hiện lỗi như bình thường/an toàn; không mất dữ liệu hoặc dự thảo. | P2 | Mô phỏng trong bản demo |

### 4.4 Quản lý kết luận và kế hoạch điều trị

| Mã | Yêu cầu | Tiêu chí nghiệm thu | Ưu tiên | Phạm vi |
| --- | --- | --- | --- | --- |
| <a id="fr27"></a>[FR27](RTM.md#fr27) | Bác sĩ ghi/xác nhận kết luận hoặc chưa đủ bằng chứng và hướng xử trí trong bệnh án. | Đúng lượt, người và thời điểm; gợi ý không tự thành kết luận chính thức. | P1 | Hiện thực một phần — Hiện có dữ liệu chẩn đoán/ghi chú và quyết định module; chưa coi đó là đủ quy trình kết luận lâm sàng đã được bệnh viện nghiệm thu. |
| <a id="fr28"></a>[FR28](RTM.md#fr28) | Ghi phản hồi chấp nhận, điều chỉnh hoặc từ chối gợi ý liên quan. | Gắn đúng gợi ý/phiên bản; phản hồi chưa tự xác nhận toàn bộ kế hoạch hoặc huấn luyện lại. | P1 | Mô phỏng trong bản demo |
| <a id="fr29"></a>[FR29](RTM.md#fr29) | Lập/sửa dự thảo; bác sĩ xem xét và xác nhận phiên bản kế hoạch cụ thể. | Kiểm tra quyền và bản hiện hành; phân biệt dự thảo/đã xác nhận; lưu trong bệnh án sản phẩm. | P1 | Hiện thực một phần — Hiện có quyết định M3 và dữ liệu lượt; chưa có care_plan_version độc lập hoặc quy trình ký kế hoạch đầy đủ. |
| <a id="fr30"></a>[FR30](RTM.md#fr30) | Nhập/sửa phương án thuốc, yêu cầu MedSafety và xem lại khi dữ liệu ảnh hưởng đổi. | Rà soát gắn đúng phương án; không tự sửa thuốc hoặc xác nhận đơn. | P1 | Hiện thực một phần — Hiện có dữ liệu nhiều thuốc, phương án mô phỏng M3 và rà soát M4; không phải phần mềm kê đơn đã kiểm định. |
| <a id="fr31"></a>[FR31](RTM.md#fr31) | Ghi hướng dẫn, nội dung theo dõi và mốc/điều kiện tái khám trong kế hoạch. | Xem lại được; mốc tái khám dự kiến khác lịch hẹn đã xác nhận. | P1 | Hiện thực một phần — Có thể ghi nội dung theo dõi trong dữ liệu/đầu ra; chưa có lịch hẹn hoặc nhắc thuốc hoạt động. |
| <a id="fr32"></a>[FR32](RTM.md#fr32) | Điều chỉnh kế hoạch đã xác nhận bằng phiên bản mới, có lý do và xác nhận lại. | Giữ bản cũ và lý do; ca điều chỉnh chỉ hoàn tất sau xác nhận lại, bản nháp chưa thay hiệu lực; công bố/nhắc dùng đúng bản hiện hành. | P1 | Giai đoạn mở rộng |
| <a id="fr33"></a>[FR33](RTM.md#fr33) | Chọn và công bố phần kết quả, kế hoạch đã xác nhận được phép cho bệnh nhân. | Đúng người/phạm vi; không lộ dự thảo; trạng thái công bố khác xác nhận bác sĩ. | P1 | Giai đoạn mở rộng |
| <a id="fr34"></a>[FR34](RTM.md#fr34) | Thay thế hoặc thu hồi nội dung đã công bố, giữ lý do và lịch sử. | Ngừng truy cập bản bị thu hồi; không tự ngừng thuốc do thu hồi hiển thị. | P1 | Giai đoạn mở rộng |
| <a id="fr53"></a>[FR53](RTM.md#fr53) | Bác sĩ hoàn tất quy trình bốn module mô phỏng. | Chỉ hoàn tất workflow khi cả bốn quyết định hiện hành đã được chấp nhận và các xác nhận M4 cần thiết đã đủ; không thay thao tác xác nhận lượt khám. | P1 | Mô phỏng trong bản demo |

### 4.5 Hỗ trợ bệnh nhân ngoại trú

| Mã | Yêu cầu | Tiêu chí nghiệm thu | Ưu tiên | Phạm vi |
| --- | --- | --- | --- | --- |
| <a id="fr35"></a>[FR35](RTM.md#fr35) | Bệnh nhân chọn khám mới/tái khám, thông tin cơ bản và khung giờ còn chỗ; đặt/xem lịch. | Chỉ xem lịch mình; kiểm tra sức chứa khi xác nhận; dùng chung lịch quản lý ở FR03. | P3 | Giai đoạn mở rộng |
| <a id="fr36"></a>[FR36](RTM.md#fr36) | Xem kết quả, thuốc, hướng dẫn và kế hoạch theo dõi đã công bố, có thời điểm áp dụng. | Đúng bệnh nhân; không lộ dự thảo hoặc cho sửa lâm sàng; phân biệt bản cũ/hiện hành. | P3 | Giai đoạn mở rộng |
| <a id="fr37"></a>[FR37](RTM.md#fr37) | Tạo/hiển thị thông báo theo sự kiện được chọn, quản lý chưa đọc/đã đọc. | Đúng người, tránh trùng; mở nội dung kiểm tra quyền hiện hành; đã đọc không chứng minh đã thực hiện. | P3 | Giai đoạn mở rộng |
| <a id="fr38"></a>[FR38](RTM.md#fr38) | Nhắc lịch hẹn đã xác nhận; cập nhật/hủy nhắc tương lai khi lịch đổi. | Nhắc đúng lịch, không dùng lịch đã hủy/đổi; trạng thái gửi phản ánh đúng kênh. | P3 | Giai đoạn mở rộng |
| <a id="fr39"></a>[FR39](RTM.md#fr39) | Nhắc thuốc theo kế hoạch hiện hành đã xác nhận, được công bố và đủ thời điểm dùng. | Không suy giờ khi thiếu; đổi/ngừng kế hoạch cập nhật nhắc tương lai; không tự đánh dấu đã uống. | P3 | Giai đoạn mở rộng |

### 4.6 Quản trị hệ thống và dữ liệu dùng chung

| Mã | Yêu cầu | Tiêu chí nghiệm thu | Ưu tiên | Phạm vi |
| --- | --- | --- | --- | --- |
| <a id="fr40"></a>[FR40](RTM.md#fr40) | Quản lý tài khoản, đăng nhập/đăng xuất và khóa/mở khóa; một trang đăng nhập cho NVYT, bác sĩ và Admin. | Nhận đúng vai trò nurse/doctor/admin; tài khoản khóa và phiên không hợp lệ bị chặn. Tài khoản bệnh nhân thuộc FR02 và giai đoạn mở rộng. | P1 | MVP hiện tại |
| <a id="fr41"></a>[FR41](RTM.md#fr41) | Admin quản lý mẫu, trường dữ liệu và danh mục dùng chung: mã, nhãn, kiểu, đơn vị, lựa chọn, trạng thái; có nguồn chuyên môn khi cần. | Bác sĩ không sửa định nghĩa; xem trước/kiểm tra mã và kiểu; danh mục ngừng dùng vẫn đọc được lịch sử; không xóa dữ liệu cũ hoặc tự phê duyệt quy tắc lâm sàng. | P1 | Hiện thực một phần — Có bản nháp/xem trước/phát hành từ cấu trúc hỗ trợ; chưa chứng minh thêm/sửa mọi loại định nghĩa trường hoặc CRUD danh mục tổng quát. |
| <a id="fr42"></a>[FR42](RTM.md#fr42) | Cấp, thay đổi, thu hồi quyền theo vai trò và phạm vi thao tác; bác sĩ có quyền chuyên môn trên lượt đã nhận. | Kiểm tra tại API, không chỉ ẩn nút; Admin không mặc nhiên nhập hoặc xác nhận lâm sàng. Không suy quyền từ người tạo bệnh nhân hoặc bảng phân công cũ. | P1 | MVP hiện tại — Có ma trận quyền và kiểm tra backend; phải xác minh riêng khả năng truy cập màn hình phân quyền, không suy UI đã đủ từ endpoint. |
| <a id="fr43"></a>[FR43](RTM.md#fr43) | Lưu phiên bản mẫu và gắn mỗi lượt với cấu trúc đã dùng; áp dụng mẫu mới cho lượt mới. | Lượt cũ đọc/nhập đúng mẫu; sửa toàn cục không đổi ngầm cấu trúc lịch sử; chuyển mẫu có kiểm soát nếu triển khai. | P1 | MVP hiện tại |
| <a id="fr44"></a>[FR44](RTM.md#fr44) | Sao lưu và khôi phục dữ liệu ứng dụng cùng mẫu/phiên bản và tham chiếu tệp cần thiết. | Khôi phục thử vào môi trường riêng, đối chiếu hồ sơ/lượt/mẫu; có quyền, nhật ký và kết quả rõ. | P1 | Vận hành; chưa nghiệm thu — Yêu cầu vận hành; chưa có API/UI sao lưu và chưa chạy thử khôi phục trong lần cập nhật này. |
| <a id="fr45"></a>[FR45](RTM.md#fr45) | Ghi/tra cứu nhật ký theo người, thời gian, thao tác, đối tượng và lần nhập liên quan. | Truy được thay đổi cần kiểm toán; không lộ bí mật hoặc dữ liệu ngoài quyền; bảo vệ lịch sử. | P1 | MVP hiện tại |
| <a id="fr46"></a>[FR46](RTM.md#fr46) | Khôi phục truy cập qua phương thức xác minh hoặc người hỗ trợ có quyền. | Chưa đủ bằng chứng không đổi quyền/liên kết; thao tác hỗ trợ có dấu vết. | P1 | MVP hiện tại |
| <a id="fr51"></a>[FR51](RTM.md#fr51) | Người dùng y tế có quyền tạo, tra và hủy yêu cầu đổi trạng thái hồ sơ. | Đúng bệnh nhân và quyền; có lý do; chỉ hủy yêu cầu đang chờ; không đổi trạng thái chuyên môn của lượt khám. | P1 | MVP hiện tại |
| <a id="fr52"></a>[FR52](RTM.md#fr52) | Admin duyệt/từ chối yêu cầu và quản lý trạng thái hồ sơ, kể cả hàng loạt. | Kiểm tra trạng thái hiện hành, lý do và quyền; trả kết quả rõ từng hồ sơ; không cấp quyền sửa lâm sàng cho Admin. | P1 | MVP hiện tại |

<a id="du-lieu"></a>

## 5. Yêu cầu dữ liệu

### 5.1 Nhóm dữ liệu

| Cấp dữ liệu | Nội dung và nơi lưu trọng tâm |
| --- | --- |
| Bệnh nhân | Định danh/hành chính trong patient; mã BN, ngày sinh, giới tính và thông tin được phép; không tự mở rộng nội trú. |
| Lượt khám | visit: thời điểm, kiểu lượt, ghi chú, trạng thái, bác sĩ nhận, phiên bản mẫu và row_version. |
| Giá trị biểu mẫu | visit_value, visit_value_option; trường có mã ổn định/kiểu/đơn vị/lựa chọn và có trong phiên bản lượt dùng. |
| Dữ liệu lặp | visit_medication, visit_allergy, visit_lab_result, visit_diagnosis, visit_orthostatic_bp; nhiều bản ghi và thời điểm phù hợp. |
| Phiên bản mẫu | form_template, form_version, form_section, form_field và field_definition/field_option. |
| Module mô phỏng | ai_workflow, ai_module_run, ai_module_decision, ai_module_confirmation, ai_workflow_request. |
| Quản trị | app_user, user_session, role_permission, temporary_credential, password_reset_request, patient_record_request và audit_log. |

### 5.2 Trạng thái thiếu và tính bắt buộc

- Chưa điền có thể chưa có bản ghi câu trả lời; Chưa rõ là trạng thái người nhập chọn; đã trả lời có thể chứa 0/false hợp lệ. Không suy một trạng thái từ trạng thái khác.
- Bắt buộc phụ thuộc thao tác: tạo hồ sơ, lưu nháp, gửi hàng chờ, xác nhận lượt và chạy/xuất đầu vào module có điều kiện riêng.
- Bản gửi hàng chờ kiểm tra sinh hiệu theo hợp đồng; Chưa rõ được phép ở những trường quy tắc hiện hành chấp nhận, không thay bằng số 0.
- Số 0 từ tệp nguồn dùng đối chiếu phải được rà soát trước khi sử dụng như dữ liệu đã xác nhận; số 0 người dùng xác nhận có thể hợp lệ theo trường. Bản hiện tại không tự áp dụng hàng loạt dữ liệu từ file.
- Không tự đưa kết quả xét nghiệm, đơn vị đổi hoặc giá trị suy luận vào mục thực đo. Giá trị tính toán phải phân biệt với dữ liệu nhập và có cách truy vết căn cứ.

### 5.3 Vòng đời và nguồn

Lưu đúng bệnh nhân/lượt, phiên bản mẫu, người/thời điểm và nguồn phù hợp. Kết quả theo thời điểm không bị ghi thành kết quả mới chỉ vì mở lại lượt. Bản đã xác nhận giữ snapshot; chỉnh sửa qua luồng có lý do. Kết quả module gắn input_hash, snapshot, rules_version và contract_version theo schema; đổi đầu vào phải rà hiệu lực của kết quả và quyết định liên quan.

<a id="quy-tac"></a>

## 6. Quy tắc nghiệp vụ và trạng thái

| Mã | Quy tắc | FR liên quan |
| --- | --- | --- |
| <a id="br01"></a>BR01 | Mỗi bệnh nhân có mã BN ổn định; mỗi lượt có mã riêng. Không gộp hoặc cấp quyền chỉ vì trùng tên/CCCD. | [FR01](RTM.md#fr01), [FR02](RTM.md#fr02), [FR04](RTM.md#fr04) |
| <a id="br02"></a>BR02 | Xem hồ sơ không tự mở lượt, nhận khám hay xác nhận dữ liệu. | [FR04](RTM.md#fr04), [FR07](RTM.md#fr07) |
| <a id="br03"></a>BR03 | Ba vai trò nurse/doctor/admin. NVYT nhập tiếp nhận theo quyền; bác sĩ quyết định chuyên môn trên lượt được phép; Admin không mặc nhiên sửa/xác nhận lâm sàng. | [FR05](RTM.md#fr05), [FR40](RTM.md#fr40), [FR42](RTM.md#fr42), [FR49](RTM.md#fr49) |
| <a id="br04"></a>BR04 | Chưa điền, Chưa rõ, 0, false và danh sách đã xác nhận rỗng mang ý nghĩa riêng. Không tự suy dữ liệu bình thường/an toàn. | [FR05](RTM.md#fr05), [FR54](RTM.md#fr54) |
| <a id="br05"></a>BR05 | Lượt giữ phiên bản biểu mẫu đã gắn. Phiên bản published/đã dùng không sửa trực tiếp; mẫu mới không chuyển ngầm lượt cũ. | [FR41](RTM.md#fr41), [FR43](RTM.md#fr43) |
| <a id="br06"></a>BR06 | Nhập file là mở rộng; nếu triển khai, chỉ áp dụng dữ liệu sau đối chiếu và xác nhận đúng đích. | [FR08](RTM.md#fr08), [FR09](RTM.md#fr09), [FR13](RTM.md#fr13) |
| <a id="br07"></a>BR07 | Dữ liệu file mơ hồ, thiếu quy tắc hoặc giá trị 0 cần rà soát không được tự áp dụng như kết quả đã được bác sĩ xác nhận. | [FR10](RTM.md#fr10), [FR11](RTM.md#fr11), [FR13](RTM.md#fr13) |
| <a id="br08"></a>BR08 | Chống lặp áp dụng theo cơ chế của từng endpoint; không mặc định mọi API đều hỗ trợ Idempotency-Key. Nhập file mới sau khi đích đổi phải đối chiếu lại. | [FR12](RTM.md#fr12), [FR15](RTM.md#fr15), [FR53](RTM.md#fr53) |
| <a id="br09"></a>BR09 | Phát hiện xung đột phiên bản khi sửa/xác nhận theo hợp đồng; không ghi đè âm thầm. | [FR05](RTM.md#fr05), [FR43](RTM.md#fr43), [FR50](RTM.md#fr50) |
| <a id="br10"></a>BR10 | Module sau dùng dữ liệu/quyết định hiện hành theo hợp đồng. Xác nhận lượt không bắt buộc hoàn tất cả bốn module; hoàn tất workflow bốn module có điều kiện riêng. | [FR24](RTM.md#fr24), [FR53](RTM.md#fr53), [FR04](RTM.md#fr04) |
| <a id="br11"></a>BR11 | Thiếu điều kiện, lỗi hoặc kết quả lỗi thời phải hiển thị rõ; không coi là bình thường/an toàn. | [FR16](RTM.md#fr16), [FR19](RTM.md#fr19), [FR22](RTM.md#fr22), [FR26](RTM.md#fr26) |
| <a id="br12"></a>BR12 | Bản demo dùng quy tắc mô phỏng; kết quả không tự thành kết luận, y lệnh, đơn thuốc hoặc quyết định đổi/ngừng thuốc. | [FR17](RTM.md#fr17), [FR18](RTM.md#fr18), [FR20](RTM.md#fr20), [FR22](RTM.md#fr22), [FR27](RTM.md#fr27), [FR28](RTM.md#fr28) |
| <a id="br13"></a>BR13 | Rà soát thuốc gắn đúng dữ liệu/phương án hiện hành; xử lý xác nhận M4 cần thiết trước hành động bị ràng buộc. | [FR22](RTM.md#fr22), [FR23](RTM.md#fr23), [FR30](RTM.md#fr30), [FR53](RTM.md#fr53) |
| <a id="br14"></a>BR14 | Điều chỉnh kế hoạch đầy đủ giữ bản và xác nhận lại ở giai đoạn mở rộng. Bản sửa lượt hiện tại là UC1.16, không thay bằng UC4.07. | [FR32](RTM.md#fr32), [FR50](RTM.md#fr50) |
| <a id="br15"></a>BR15 | Lưu nháp, chấp nhận kết quả module, xác nhận lượt, hoàn tất workflow và công bố cho bệnh nhân là các thao tác riêng. | [FR04](RTM.md#fr04), [FR28](RTM.md#fr28), [FR33](RTM.md#fr33), [FR53](RTM.md#fr53) |
| <a id="br16"></a>BR16 | Tài khoản bệnh nhân và xem nội dung công bố thuộc mở rộng; chỉ cấp quyền sau xác minh và đúng phạm vi. | [FR02](RTM.md#fr02), [FR33](RTM.md#fr33), [FR36](RTM.md#fr36) |
| <a id="br17"></a>BR17 | Lịch hẹn, sức chứa, nhắc khám/thuốc thuộc mở rộng; mốc tái khám chưa là lịch đã xác nhận, đã đọc chưa là đã uống thuốc. | [FR03](RTM.md#fr03), [FR31](RTM.md#fr31), [FR35](RTM.md#fr35), [FR38](RTM.md#fr38), [FR39](RTM.md#fr39) |
| <a id="br18"></a>BR18 | Sao lưu/khôi phục là yêu cầu vận hành; không coi init.sql hoặc một bản sao là bằng chứng đã thử khôi phục. | [FR44](RTM.md#fr44) |
| <a id="br19"></a>BR19 | Chỉ nhận lượt còn waiting; cập nhật nhận/rút phải xử lý tranh chấp, không gán hai bác sĩ cùng nhận thành công một lượt. | [FR47](RTM.md#fr47), [FR48](RTM.md#fr48), [FR49](RTM.md#fr49) |
| <a id="br20"></a>BR20 | Lượt confirmed không ghi đè trực tiếp. Tạo snapshot/lý do, mở in_progress rồi kiểm tra và xác nhận lại. | [FR50](RTM.md#fr50) |
| <a id="br21"></a>BR21 | Trạng thái hồ sơ, trạng thái yêu cầu, trạng thái lượt và trạng thái module là bốn miền riêng; đổi trạng thái hồ sơ không xóa lịch sử lâm sàng. | [FR51](RTM.md#fr51), [FR52](RTM.md#fr52) |
| <a id="br22"></a>BR22 | Đổi đầu vào làm kết quả/quyết định bị ảnh hưởng cần xem lại; giữ lịch sử và không tự chấp nhận lại. | [FR19](RTM.md#fr19), [FR25](RTM.md#fr25), [FR54](RTM.md#fr54) |

### 6.1 Trạng thái lượt

```mermaid
stateDiagram-v2
    [*] --> intake: NVYT mở lượt
    intake --> waiting: Gửi đủ điều kiện
    waiting --> intake: NVYT rút trước khi bác sĩ nhận
    waiting --> in_progress: Bác sĩ nhận lượt
    in_progress --> confirmed: Xem lại và xác nhận
    confirmed --> in_progress: Tạo bản sửa có lý do và snapshot
```

Trạng thái legacy draft còn trong một số hợp đồng để tương thích dữ liệu cũ; không là điểm bắt đầu của luồng tiếp nhận mới. Hành vi trên CSDL cũ phải được kiểm tra khi có migration.

### 6.2 Các trạng thái phải phân biệt

| Đối tượng | Nguyên tắc |
| --- | --- |
| Hồ sơ | active/locked/archived theo quy trình hành chính và quyền. |
| Yêu cầu đổi trạng thái | pending và kết quả xử lý/hủy; không là trạng thái khám. |
| Lượt | intake/waiting/in_progress/confirmed; khóa và mở lại theo quy tắc. |
| Câu trả lời | Chưa điền/unknown/answered; 0 và false hợp lệ không là thiếu. |
| Module | Lần chạy/kết quả/quyết định hiện hành hoặc cần xem lại; không xóa lịch sử để che stale. |
| Workflow | Hoàn tất khi bốn quyết định hiện hành đáp ứng điều kiện và M4 đủ xác nhận. |
| Kế hoạch/công bố/nhắc | Trạng thái nghiệp vụ mở rộng; không suy từ confirmed hoặc workflow completed. |

<a id="phi-chuc-nang"></a>

## 7. Yêu cầu phi chức năng

| Mã | Yêu cầu | Ưu tiên / phạm vi |
| --- | --- | --- |
| <a id="nfr01"></a>[NFR01](RTM.md#nfr01) | Kiểm soát tài khoản, phiên và quyền; từ chối truy cập ngoài vai trò/phạm vi, kể cả gọi API trực tiếp. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr02"></a>[NFR02](RTM.md#nfr02) | Bảo vệ dữ liệu và bí mật khi truyền/lưu/ghi log; không lộ mật khẩu, khóa hoặc bệnh án ngoài quyền; dữ liệu thử tách biệt. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr03"></a>[NFR03](RTM.md#nfr03) | Lưu đúng bệnh nhân/lượt, nhất quán và kiểm soát sửa đồng thời; lỗi lưu không để trạng thái dở dang hoặc ghi đè âm thầm. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr04"></a>[NFR04](RTM.md#nfr04) | Chống lặp theo hợp đồng của từng thao tác; không tạo hai kết quả thành công mâu thuẫn khi nhận/rút lượt. Nhập file và nhắc chống trùng được nghiệm thu khi mở rộng. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr05"></a>[NFR05](RTM.md#nfr05) | Truy được nguồn, người, thời điểm và phiên bản; bảo vệ nhật ký và cấu trúc mẫu lịch sử khỏi thay đổi ngầm. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr06"></a>[NFR06](RTM.md#nfr06) | AI tuân thủ điều kiện áp dụng, bác sĩ quyết định cuối; thiếu dữ liệu/lỗi không được hiển thị như bình thường hoặc an toàn. | P2; áp dụng phần chức năng được chọn |
| <a id="nfr07"></a>[NFR07](RTM.md#nfr07) | Quy tắc/mô hình có nguồn, phiên bản và bộ ca rà soát; chỉ dùng bản được phép, không tự học lại từ phản hồi. | P2; áp dụng phần chức năng được chọn |
| <a id="nfr08"></a>[NFR08](RTM.md#nfr08) | Đo phản hồi và tỷ lệ lỗi cho tra cứu, lưu, gửi/nhận lượt theo dữ liệu/tải và cấu hình xác định; chốt ngưỡng trước nghiệm thu. Nhập file đo ở giai đoạn mở rộng. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr09"></a>[NFR09](RTM.md#nfr09) | Sao lưu có thể khôi phục; thử trên môi trường riêng và đối chiếu dữ liệu, mẫu/phiên bản, quyền và tệp cần thiết. | P1; vận hành cần kiểm chứng |
| <a id="nfr10"></a>[NFR10](RTM.md#nfr10) | Giao diện tiếng Việt rõ, nhận diện đúng người/lượt; cuộn được đến mọi điều khiển, dùng được khi phóng to 200%, cảnh báo không chỉ bằng màu. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr11"></a>[NFR11](RTM.md#nfr11) | Kiểm tra luồng nền tảng trên Chrome/Edge ở phiên bản ghi trong bộ thử; kiểm tra nền tảng app khi triển khai nhánh 5. | P1; áp dụng phần chức năng được chọn |
| <a id="nfr12"></a>[NFR12](RTM.md#nfr12) | Nhập file theo đặc tả có phiên bản; quy tắc cột/mã/đơn vị truy vết được, tách khỏi nghiệp vụ để thay mẫu nguồn có kiểm soát. | P1; mở rộng nhập file |
| <a id="nfr13"></a>[NFR13](RTM.md#nfr13) | Cài đặt lại được từ hướng dẫn và môi trường phụ thuộc xác định; FR/NFR được liên kết với ca thử và bằng chứng đúng phiên bản. | P1; áp dụng phần chức năng được chọn |

### 7.1 Điều kiện đo và bằng chứng

Hiệu năng cần ghi cấu hình, dữ liệu, tải, phiên bản và ngưỡng chấp nhận được thống nhất trước khi đo. UI cần kiểm tra trình duyệt/viewport, cuộn, phóng to và thao tác. Sao lưu phải thử phục hồi vào môi trường riêng. Sự tồn tại của mã hoặc một ca test không chứng minh các NFR đã đạt.

<a id="use-case-story"></a>

## 8. Use Case và User Story

<a id="uc-tong-quan"></a>

### 8.1 Tổng quan

[Đặc tả Use Case v0.5](<Đặc tả usecase đầy đủ.md>) gồm **62 ca**; [User Story v1.1](User-Stories.md) gồm **41 Story và 65 BDD**. AI là thành phần nội bộ trong bản mô phỏng; không là người xác nhận chuyên môn. HIS là nguồn tham khảo/tích hợp mở rộng, không là kết nối API trực tiếp đang hoạt động.

<a id="uc-chi-tiet"></a>

### 8.2 Sáu nhóm và phạm vi

| Nhóm | Số ca | Đặc tả |
| --- | --- | --- |
| 1. Quản lý hồ sơ bệnh án, lượt khám | 16 | [Nhóm 1](<Đặc tả usecase đầy đủ.md#nhom-1>) |
| 2. Tiếp nhận và tiền xử lý dữ liệu | 10 | [Nhóm 2](<Đặc tả usecase đầy đủ.md#nhom-2>) |
| 3. Hỗ trợ chuyên môn AI-CDSS | 8 | [Nhóm 3](<Đặc tả usecase đầy đủ.md#nhom-3>) |
| 4. Quản lý kết luận và kế hoạch điều trị | 10 | [Nhóm 4](<Đặc tả usecase đầy đủ.md#nhom-4>) |
| 5. Hỗ trợ bệnh nhân ngoại trú | 6 | [Nhóm 5](<Đặc tả usecase đầy đủ.md#nhom-5>) |
| 6. Quản trị hệ thống và dữ liệu dùng chung | 12 | [Nhóm 6](<Đặc tả usecase đầy đủ.md#nhom-6>) |

### 8.3 Danh mục liên kết đặc tả

| Mã | Use Case | Phạm vi |
| --- | --- | --- |
| <a id="uc1-01"></a>[UC1.01](<Đặc tả usecase đầy đủ.md#uc1-01>) | Tra cứu hồ sơ bệnh án | MVP hiện tại |
| <a id="uc1-02"></a>[UC1.02](<Đặc tả usecase đầy đủ.md#uc1-02>) | Tạo hồ sơ bệnh án | MVP hiện tại |
| <a id="uc1-03"></a>[UC1.03](<Đặc tả usecase đầy đủ.md#uc1-03>) | Cập nhật thông tin hành chính | MVP hiện tại |
| <a id="uc1-04"></a>[UC1.04](<Đặc tả usecase đầy đủ.md#uc1-04>) | Liên kết tài khoản bệnh nhân với bệnh án | Giai đoạn mở rộng |
| <a id="uc1-05"></a>[UC1.05](<Đặc tả usecase đầy đủ.md#uc1-05>) | Quản lý khung giờ khám | Giai đoạn mở rộng |
| <a id="uc1-06"></a>[UC1.06](<Đặc tả usecase đầy đủ.md#uc1-06>) | Quản lý lịch hẹn tại quầy | Giai đoạn mở rộng |
| <a id="uc1-07"></a>[UC1.07](<Đặc tả usecase đầy đủ.md#uc1-07>) | Tiếp nhận và mở lượt khám | MVP hiện tại |
| <a id="uc1-08"></a>[UC1.08](<Đặc tả usecase đầy đủ.md#uc1-08>) | Cập nhật dữ liệu lâm sàng | MVP hiện tại |
| <a id="uc1-09"></a>[UC1.09](<Đặc tả usecase đầy đủ.md#uc1-09>) | Ghi nhận chỉ định cận lâm sàng | Giai đoạn mở rộng |
| <a id="uc1-10"></a>[UC1.10](<Đặc tả usecase đầy đủ.md#uc1-10>) | Ghi nhận kết quả cận lâm sàng | Hiện thực một phần |
| <a id="uc1-11"></a>[UC1.11](<Đặc tả usecase đầy đủ.md#uc1-11>) | Tra cứu lịch sử khám và điều trị | MVP hiện tại |
| <a id="uc1-12"></a>[UC1.12](<Đặc tả usecase đầy đủ.md#uc1-12>) | Hoàn tất lượt khám | MVP hiện tại |
| <a id="uc1-13"></a>[UC1.13](<Đặc tả usecase đầy đủ.md#uc1-13>) | Gửi lượt khám vào hàng chờ | MVP hiện tại |
| <a id="uc1-14"></a>[UC1.14](<Đặc tả usecase đầy đủ.md#uc1-14>) | Rút lượt khỏi hàng chờ | MVP hiện tại |
| <a id="uc1-15"></a>[UC1.15](<Đặc tả usecase đầy đủ.md#uc1-15>) | Bác sĩ nhận lượt khám | MVP hiện tại |
| <a id="uc1-16"></a>[UC1.16](<Đặc tả usecase đầy đủ.md#uc1-16>) | Điều chỉnh dữ liệu lượt đã xác nhận | MVP hiện tại |
| <a id="uc2-01"></a>[UC2.01](<Đặc tả usecase đầy đủ.md#uc2-01>) | Tiếp nhận dữ liệu viện vào hồ sơ bệnh án | Giai đoạn mở rộng |
| <a id="uc2-02"></a>[UC2.02](<Đặc tả usecase đầy đủ.md#uc2-02>) | Đối chiếu hồ sơ và lượt khám | Giai đoạn mở rộng |
| <a id="uc2-03"></a>[UC2.03](<Đặc tả usecase đầy đủ.md#uc2-03>) | Kiểm tra dữ liệu hợp lệ và dữ liệu thiếu | Giai đoạn mở rộng |
| <a id="uc2-04"></a>[UC2.04](<Đặc tả usecase đầy đủ.md#uc2-04>) | Chuẩn hóa dữ liệu | Giai đoạn mở rộng |
| <a id="uc2-05"></a>[UC2.05](<Đặc tả usecase đầy đủ.md#uc2-05>) | Kiểm soát dữ liệu trùng và bản sửa | Giai đoạn mở rộng |
| <a id="uc2-07"></a>[UC2.07](<Đặc tả usecase đầy đủ.md#uc2-07>) | Tra cứu lịch sử nhận dữ liệu | Giai đoạn mở rộng |
| <a id="uc2-09"></a>[UC2.09](<Đặc tả usecase đầy đủ.md#uc2-09>) | Xử lý lại lần nhập dữ liệu bị lỗi | Giai đoạn mở rộng |
| <a id="uc2-11"></a>[UC2.11](<Đặc tả usecase đầy đủ.md#uc2-11>) | Quản lý cấu hình dữ liệu | Giai đoạn mở rộng |
| <a id="uc2-12"></a>[UC2.12](<Đặc tả usecase đầy đủ.md#uc2-12>) | Kiểm tra kết quả nhập dữ liệu | Giai đoạn mở rộng |
| <a id="uc2-13"></a>[UC2.13](<Đặc tả usecase đầy đủ.md#uc2-13>) | Kiểm tra và chuẩn bị dữ liệu nhập tay | MVP hiện tại |
| <a id="uc3-01"></a>[UC3.01](<Đặc tả usecase đầy đủ.md#uc3-01>) | Hỗ trợ chẩn đoán (Diagnosis) | Mô phỏng trong bản demo |
| <a id="uc3-02"></a>[UC3.02](<Đặc tả usecase đầy đủ.md#uc3-02>) | Gợi ý cận lâm sàng (Lab/Test) | Mô phỏng trong bản demo |
| <a id="uc3-03"></a>[UC3.03](<Đặc tả usecase đầy đủ.md#uc3-03>) | Đề xuất phương án điều trị (Treatment) | Mô phỏng trong bản demo |
| <a id="uc3-04"></a>[UC3.04](<Đặc tả usecase đầy đủ.md#uc3-04>) | Rà soát an toàn thuốc (MedSafety) | Mô phỏng trong bản demo |
| <a id="uc3-05"></a>[UC3.05](<Đặc tả usecase đầy đủ.md#uc3-05>) | Kiểm tra đầu vào và điều kiện áp dụng | Mô phỏng trong bản demo |
| <a id="uc3-06"></a>[UC3.06](<Đặc tả usecase đầy đủ.md#uc3-06>) | Xem kết quả, căn cứ và cảnh báo | Mô phỏng trong bản demo |
| <a id="uc3-07"></a>[UC3.07](<Đặc tả usecase đầy đủ.md#uc3-07>) | Xem lại các lần hỗ trợ, gợi ý | Mô phỏng trong bản demo |
| <a id="uc3-08"></a>[UC3.08](<Đặc tả usecase đầy đủ.md#uc3-08>) | Yêu cầu đánh giá lại | Mô phỏng trong bản demo |
| <a id="uc4-01"></a>[UC4.01](<Đặc tả usecase đầy đủ.md#uc4-01>) | Ghi, xác nhận kết luận và hướng xử trí | Hiện thực một phần |
| <a id="uc4-02"></a>[UC4.02](<Đặc tả usecase đầy đủ.md#uc4-02>) | Xem xét và phản hồi gợi ý hỗ trợ | Mô phỏng trong bản demo |
| <a id="uc4-03"></a>[UC4.03](<Đặc tả usecase đầy đủ.md#uc4-03>) | Lập, sửa dự thảo kế hoạch điều trị | Hiện thực một phần |
| <a id="uc4-04"></a>[UC4.04](<Đặc tả usecase đầy đủ.md#uc4-04>) | Lập phương án thuốc và yêu cầu rà soát | Hiện thực một phần |
| <a id="uc4-05"></a>[UC4.05](<Đặc tả usecase đầy đủ.md#uc4-05>) | Lập kế hoạch theo dõi và tái khám | Hiện thực một phần |
| <a id="uc4-06"></a>[UC4.06](<Đặc tả usecase đầy đủ.md#uc4-06>) | Xác nhận kế hoạch điều trị | Hiện thực một phần |
| <a id="uc4-07"></a>[UC4.07](<Đặc tả usecase đầy đủ.md#uc4-07>) | Điều chỉnh kế hoạch đã xác nhận | Giai đoạn mở rộng |
| <a id="uc4-08"></a>[UC4.08](<Đặc tả usecase đầy đủ.md#uc4-08>) | Công bố kết quả và kế hoạch điều trị | Giai đoạn mở rộng |
| <a id="uc4-09"></a>[UC4.09](<Đặc tả usecase đầy đủ.md#uc4-09>) | Cập nhật hoặc thu hồi nội dung đã công bố | Giai đoạn mở rộng |
| <a id="uc4-10"></a>[UC4.10](<Đặc tả usecase đầy đủ.md#uc4-10>) | Hoàn tất quy trình bốn module mô phỏng | Mô phỏng trong bản demo |
| <a id="uc5-01"></a>[UC5.01](<Đặc tả usecase đầy đủ.md#uc5-01>) | Đặt lịch khám | Giai đoạn mở rộng |
| <a id="uc5-02"></a>[UC5.02](<Đặc tả usecase đầy đủ.md#uc5-02>) | Xem lịch khám và trạng thái | Giai đoạn mở rộng |
| <a id="uc5-03"></a>[UC5.03](<Đặc tả usecase đầy đủ.md#uc5-03>) | Xem kết quả và kế hoạch đã công bố | Giai đoạn mở rộng |
| <a id="uc5-04"></a>[UC5.04](<Đặc tả usecase đầy đủ.md#uc5-04>) | Nhận và xem thông báo | Giai đoạn mở rộng |
| <a id="uc5-05"></a>[UC5.05](<Đặc tả usecase đầy đủ.md#uc5-05>) | Nhận nhắc lịch khám | Giai đoạn mở rộng |
| <a id="uc5-06"></a>[UC5.06](<Đặc tả usecase đầy đủ.md#uc5-06>) | Nhận nhắc thuốc theo kế hoạch | Giai đoạn mở rộng |
| <a id="uc6-01"></a>[UC6.01](<Đặc tả usecase đầy đủ.md#uc6-01>) | Đăng ký tài khoản bệnh nhân | Giai đoạn mở rộng |
| <a id="uc6-02"></a>[UC6.02](<Đặc tả usecase đầy đủ.md#uc6-02>) | Đăng nhập, đăng xuất | MVP hiện tại |
| <a id="uc6-03"></a>[UC6.03](<Đặc tả usecase đầy đủ.md#uc6-03>) | Cập nhật thông tin tài khoản | MVP hiện tại |
| <a id="uc6-04"></a>[UC6.04](<Đặc tả usecase đầy đủ.md#uc6-04>) | Khôi phục truy cập tài khoản | MVP hiện tại |
| <a id="uc6-05"></a>[UC6.05](<Đặc tả usecase đầy đủ.md#uc6-05>) | Quản lý tài khoản người dùng | MVP hiện tại |
| <a id="uc6-06"></a>[UC6.06](<Đặc tả usecase đầy đủ.md#uc6-06>) | Quản lý vai trò và quyền truy cập | MVP hiện tại |
| <a id="uc6-07"></a>[UC6.07](<Đặc tả usecase đầy đủ.md#uc6-07>) | Quản lý danh mục dùng chung | Hiện thực một phần |
| <a id="uc6-08"></a>[UC6.08](<Đặc tả usecase đầy đủ.md#uc6-08>) | Quản lý phiên bản biểu mẫu và trường dữ liệu | MVP hiện tại |
| <a id="uc6-09"></a>[UC6.09](<Đặc tả usecase đầy đủ.md#uc6-09>) | Tra cứu nhật ký hệ thống | MVP hiện tại |
| <a id="uc6-12"></a>[UC6.12](<Đặc tả usecase đầy đủ.md#uc6-12>) | Sao lưu và khôi phục dữ liệu | Vận hành; chưa nghiệm thu |
| <a id="uc6-13"></a>[UC6.13](<Đặc tả usecase đầy đủ.md#uc6-13>) | Yêu cầu đổi trạng thái hồ sơ bệnh nhân | MVP hiện tại |
| <a id="uc6-14"></a>[UC6.14](<Đặc tả usecase đầy đủ.md#uc6-14>) | Quản lý trạng thái hồ sơ và duyệt yêu cầu | MVP hiện tại |

### 8.4 Quan hệ và User Story

Giữ include kiểm tra đầu vào của các module; các quan hệ nhập file/điều chỉnh kế hoạch đầy đủ thuộc phạm vi tương ứng. Không dùng include để biểu diễn mọi mũi tên trạng thái hoặc phụ thuộc dữ liệu. Story và bảng kiểm INVEST được quản lý tại [User-Stories.md](User-Stories.md#invest); dấu kiểm là đánh giá cách viết, không là kết quả triển khai.

<a id="nghiem-thu"></a>

## 9. Tiêu chí nghiệm thu

### 9.1 Phạm vi cần chạy

1. Ba tài khoản đăng nhập đúng quyền; tài khoản khóa/phiên không hợp lệ bị chặn cả khi gọi API trực tiếp.
2. NVYT tạo hồ sơ, mở lượt, lưu tiếp nhận, gửi hàng chờ và rút khi chưa được nhận; trường thiếu/lỗi được chỉ rõ.
3. Bác sĩ nhận lượt, nhiều bác sĩ nhận đồng thời chỉ một người thành công; bác sĩ khác không sửa ngoài quyền.
4. Nhập tay theo nhóm, giữ giá trị thiếu/Chưa rõ/0/false, nhiều thuốc/dị ứng/xét nghiệm, đúng đơn vị và thời điểm.
5. Xem lại/xác nhận đúng điều kiện; dữ liệu confirmed không sửa trực tiếp; bản điều chỉnh có lý do và giữ lịch sử.
6. Phát hành mẫu mới không đổi lượt cũ; bản published/đã dùng không sửa trực tiếp.
7. M1–M4 chạy kịch bản mô phỏng, giữ lịch sử và xử lý stale; quyết định/phản hồi và xác nhận M4 được kiểm soát.
8. Xác nhận lượt không bị đồng nhất với hoàn tất bốn module; finish workflow có điều kiện riêng.
9. Quản trị tài khoản, trạng thái hồ sơ/yêu cầu, quyền và nhật ký đúng phạm vi; khả năng màn hình cần kiểm tra riêng.
10. Cài mới/khôi phục thử và NFR được nghiệm thu bằng bằng chứng trên môi trường riêng.

### 9.2 BDD và kết quả

Xem toàn bộ [65 BDD](User-Stories.md#bdd). Các ca trọng tâm: [BDD51](User-Stories.md#bdd51) gửi chờ, [BDD55](User-Stories.md#bdd55) nhận đồng thời, [BDD57](User-Stories.md#bdd57) bản sửa, [BDD61](User-Stories.md#bdd61) xác nhận không cần đủ bốn module, [BDD64](User-Stories.md#bdd64) mẫu bất biến và [BDD65](User-Stories.md#bdd65) kết quả lỗi thời. Chưa có kết quả chạy lại các ca này trong lần sửa tài liệu.

<a id="truy-vet"></a>

## 10. Ma trận truy vết yêu cầu

Bản đầy đủ tại [RTM.md](RTM.md) liên kết 54 FR và 13 NFR tới Story, Use Case, bảng/cột, API, BDD và mã test liên quan. Dòng mở rộng ghi chưa có schema/API được chọn; không bịa endpoint hoặc coi thiết kế dự kiến là đã chạy.

Ví dụ: FR04 → US-004 → UC1.07/UC1.12 → patient/visit/form_version/visit_revision → API mở/xác nhận lượt; FR49 → US-039 → UC1.15 → visit.assigned_doctor_id/status → POST /visits/{visitId}/claim; FR43 → US-030 → UC6.08 → form_version/form_field/visit.form_version_id → phát hành biểu mẫu.

Độ phủ truy vết, mức triển khai và tỷ lệ kiểm thử đạt được báo riêng. Có liên kết đầy đủ không chứng minh 100% chức năng đã hoàn thiện.

<a id="van-de-mo"></a>

## 11. Giới hạn và kiểm soát thay đổi

### 11.1 Việc chưa được kết luận

- Chưa chạy lại PostgreSQL/web/E2E/UI/đồng thời trong lần cập nhật tài liệu; trạng thái thực thi xem RTM.
- Quy tắc mock và giao diện demo không chứng minh độ chính xác, an toàn hoặc hiệu quả AI lâm sàng. Nhóm chuyên môn/AI xác nhận nguồn, dữ liệu bắt buộc, cách biểu diễn và điều kiện module trước tích hợp thực tế.
- CRUD mọi loại trường/danh mục, y lệnh độc lập, kế hoạch đầy đủ, nhập file, bệnh nhân/lịch hẹn/nhắc và API sao lưu chưa được coi hoàn thiện.
- API phân quyền có trong hợp đồng; không suy màn hình phân quyền đã sẵn sàng nếu chưa thử.
- Migration từ demo/CSDL cũ, số liệu hiệu năng và thử khôi phục cần công việc/bằng chứng riêng.
- Sơ đồ/report Word và tài liệu thiết kế ngoài bộ được cập nhật phải được đối chiếu sau; không dùng bản thiết kế trước như bằng chứng hiện thực.

### 11.2 Quy tắc cập nhật

Giữ mã FR/UC/US/BDD khi mục tiêu còn giữ; cấp mã mới cho luồng mới. Mỗi thay đổi phạm vi phải đồng bộ SRS, Use Case, Story/BDD, RTM và thiết kế/kiểm thử liên quan. Yêu cầu còn thiếu trong code phải ghi là khoảng trống, không sửa thành điều đã có chỉ để đạt tỷ lệ.

<a id="tham-chieu"></a>

## 12. Tài liệu tham chiếu và phụ lục

### 12.1 Nguồn đầu vào chuyên môn

| Mã | Tài liệu do nhóm cung cấp | Vai trò |
| --- | --- | --- |
| TL01 | 01.Suy tim — Hướng dẫn chẩn đoán và điều trị | Nền chuyên môn suy tim; quy tắc triển khai cần rà phiên bản và xác nhận phù hợp. |
| TL02 | Quy trình chẩn đoán và điều trị suy tim ở người cao tuổi — Bệnh viện Hữu Nghị | Luồng chuyên môn và đánh giá lão khoa; không tự thêm thang chưa được nhóm chốt. |
| TL03 | SUY TIM | Mô tả đầu vào/đầu ra bốn module; không chứng minh mô hình đã được kiểm định. |
| TL04 | Schema tối thiểu AI-CDSS 5 mặt bệnh | Tham khảo cấu trúc, chỉ chọn phần suy tim cho sản phẩm. |
| TL05 | Bảng biến bác sĩ AI-CDSS 5 mặt bệnh | Tham khảo biến/hiển thị; không tự lấy mọi đầu ra AI làm trường bắt buộc nhập. |
| TL06 | DATA_DICTIONARY_SUY_TIM_AI_CDSS — bản sửa do nhóm cung cấp | Từ điển dữ liệu, kiểu/đơn vị/lựa chọn và nguồn; phiên bản biểu mẫu triển khai phải truy vết riêng. |

Tệp dữ liệu lượt khám mẫu và hai quy trình nhóm đã cung cấp là tài liệu đối chiếu bổ sung. Lần sửa này tập trung đồng bộ nghiệp vụ và truy vết với mã nguồn; chưa tuyên bố đã mở lại/kiểm tra từng dòng của tất cả nguồn lâm sàng hoặc xác nhận lại toàn bộ trường.

### 12.2 Phương pháp và nguồn kỹ thuật

[Bài giảng môn học — yêu cầu và thiết kế C4](https://fossbk-spec.github.io/ktpmud-book/ch02_yeu_cau_thiet_ke_c4) là nguồn phương pháp. Yêu cầu của đề tài khác trong ví dụ không tự là yêu cầu HFCARE.

[README cài đặt](../../../README.md) · [DDL](../../../src/database/init.sql) · [OpenAPI](../../../src/api/openapi.yaml) · [Mã backend](../../../src/src/mvp/) · [Kiểm thử E2E](../../../src/tests/test_mvp_e2e.py)

### 12.3 Tài liệu đi kèm

[Đặc tả Use Case](<Đặc tả usecase đầy đủ.md>) · [User Story, INVEST và BDD](User-Stories.md) · [RTM](RTM.md) · [Kiến trúc hiện tại](architecture/architecture.md)

<a id="kien-truc-c1"></a>

### 12.4 C1 — Ngữ cảnh

Ba người dùng nội bộ là NVYT, bác sĩ và Admin tương tác với HFCARE theo quyền. Tác nhân/nguồn ngoài chỉ thuộc tích hợp mở rộng. [C1 hiện tại](architecture/architecture.md#c1-ngữ-cảnh-hệ-thống).

<a id="kien-truc-c2"></a>

### 12.5 C2 — Container

Web SPA gọi API FastAPI; API kiểm tra quyền và nghiệp vụ, dùng PostgreSQL, chạy quy tắc mô phỏng trong backend. Chưa mặc định có app bệnh nhân hoặc worker nhắc. [C2 hiện tại](architecture/architecture.md#c2-container).

**Lịch sử:** Nội dung 1.0 — thiết kế trước. Nội dung 1.1 — 01/12/2026: đồng bộ 54 FR, 62 UC, 41 Story và 65 BDD với ba vai trò, hàng chờ, mô phỏng và phạm vi mở rộng.
