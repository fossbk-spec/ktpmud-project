# Phản biện cuối kỳ – MedEquip V12

**Nhóm 37 – Lớp 173820 – Đề tài CS-9**

Bản nộp chính thức của nhóm là [PR #102](https://github.com/fossbk-spec/ktpmud-project/pull/102). Các minh chứng dưới đây đối chiếu với [bản v1.0 tại commit 2c9069a](https://github.com/quangtfpearl/ktpmud-project/tree/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912/submissions/quan_ly_thiet_bi_y_te_173820_n37).

## Câu 1. Slide bảo vệ và cấu trúc trình bày dự kiến

Nhóm đã bổ sung [slide bảo vệ dạng PDF, 48 trang](slides/N37-MedEquip-Slide-bao-ve.pdf) vào PR #102 ngày 21/12/2026, sau hạn nộp 20/12. Ở [bản ngày 20/12](https://github.com/quangtfpearl/ktpmud-project/tree/4c780637ddf38fda59ccc0a32d5d13c1d7afa2a5/submissions/quan_ly_thiet_bi_y_te_173820_n37), thư mục nhóm chưa có slide. [Commit 2c9069a](https://github.com/quangtfpearl/ktpmud-project/commit/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912) thêm tệp PDF và cập nhật liên kết trong [README, mục 1](README.md) cùng [danh mục minh chứng](report/Minh-chung.md). Nhóm xin nhận thiếu sót về thời điểm bổ sung.

Nhóm dự kiến trình bày trong **14 phút**, chọn các trang chính để minh họa và dành 4 phút cho thao tác trực tiếp. Số trang dưới đây tính theo bản PDF trong PR.

| Phần | Thời lượng dự kiến | Nội dung trình bày | Trang đối chiếu |
|---|---:|---|---|
| 1. Bài toán và phạm vi | 2 phút | Bắt đầu từ ba câu hỏi của người sử dụng. Máy nào sẵn sàng? Ai đang xử lý phiếu sửa? Khi thu hồi một lô vật tư, khoa nào đã nhận hàng? | 4–10 |
| 2. Nghiệp vụ và phân quyền | 2 phút 30 giây | Giới thiệu năm vai trò và bảy phân hệ. Dùng luồng bàn giao để giải thích vì sao người lập hồ sơ không tự nghiệm thu và chỉ khoa được giao mới được nhận máy. | 12–18, 23, 26–28 |
| 3. Kiến trúc và dữ liệu | 3 phút | Trình bày đường đi của yêu cầu từ giao diện đến API và PostgreSQL. Giải thích cách lưu nhiều lần sửa trên một phiếu, giữ lịch sử khi xóa mềm và truy ngược từ lô đến khoa nhận. | 31–33, 36–39 |
| 4. Trình diễn trực tiếp | 4 phút | Xem tình trạng máy theo khoa, tiếp nhận máy mới, xử lý báo hỏng đến khi khoa nhận lại máy, rồi đối chiếu số lượng đã cấp từ từng lô. Nhóm dự kiến chuẩn bị sẵn hồ sơ và phiếu ở các bước cần minh họa. | 26–28, 32, 40–42, 45 và [kịch bản demo](README.md?plain=1#L92-L96) |
| 5. Kiểm thử, khảo sát và hướng phát triển | 2 phút 30 giây | Trình bày [78/78 lượt kiểm thử đạt](report/Test-Report-Final.md?plain=1#L9-L19), tách riêng [kiểm tra biên giờ sử dụng](report/evidence/Gio-su-dung.md). Từ [6 phiếu dùng thử](report/Khao-sat.md), nêu giới hạn của mẫu, ưu tiên cải thiện thông báo và [tùy biến quy trình theo từng bệnh viện](report/SDLC.md?plain=1#L25-L34). | 30, 43, 46–47 |

## Câu 2. Vì sao nhóm khóa dòng số dư khi cấp vật tư?

**Nhóm chọn khóa dòng số dư theo từng loại vật tư trước khi phân bổ lô.** Giả sử kho còn 10 đơn vị và hai người cùng yêu cầu cấp 7. Cả hai phiếu đều hợp lệ nếu chỉ xét số dư ban đầu, nhưng kho chỉ đủ đáp ứng một phiếu. Đây chính là tình huống nhóm kiểm tra trong [BE-40](src/backend/src/test/java/vn/edu/qltbyt/BackendIntegrationTest.java#L404-L416).

### Cách MedEquip xử lý

1. Trong một giao dịch, máy chủ kiểm tra quyền và khoa nhận, rồi dùng `SELECT … FOR UPDATE` để khóa dòng số dư của loại vật tư cần cấp. [Ràng buộc duy nhất theo loại vật tư](src/backend/src/main/resources/db/migration/V3__complete_domain_workflows.sql#L48-L61) giúp hai yêu cầu cho cùng một loại vật tư khóa đúng một dòng. [Mã xử lý trong StockService](src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java#L59-L69).
2. Yêu cầu lấy được khóa trước thực hiện cấp phát. Nếu cấp thành công 7 đơn vị, yêu cầu còn lại đọc số dư mới là 3 và bị từ chối. Với **một phiếu gửi lại**, máy chủ đối chiếu `requestKey`, người thực hiện và nội dung để trả giao dịch cũ, tránh trừ kho lần hai. [Kiểm tra khóa yêu cầu và số dư](src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java#L69-L86).
3. Với vật tư quản lý theo lô, tổng tồn chưa đủ để quyết định cấp. Hệ thống loại các lô quá hạn hoặc đã thu hồi, ưu tiên lô hợp lệ hết hạn trước. Nếu thiếu hàng đủ điều kiện, giao dịch được hoàn tác để phiếu cấp, sổ kho, số dư và chi tiết lô không lệch nhau. Xem [bước ghi phiếu và sổ kho](src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java#L94-L100), [thuật toán phân bổ lô](src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java#L150-L169) và [cách thao tác thu hồi khóa cùng dòng số dư](src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java#L102-L116).

### Phương án thay thế và lý do lựa chọn

Một phương án khả thi là **kiểm tra phiên bản khi cập nhật** như cách nhóm đã áp dụng cho [hồ sơ thiết bị](src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentService.java#L90-L95). Bảng số dư [đã có cột `version`](src/backend/src/main/resources/db/migration/V3__complete_domain_workflows.sql#L48-L50). Có thể đọc số dư cùng phiên bản, sau đó chỉ cập nhật nếu phiên bản chưa đổi và lượng tồn còn đủ. Khi cập nhật không thành công, hệ thống phải kiểm tra lại số dư và các lô hợp lệ trước khi thử lại hoặc từ chối phiếu.

Khi ít xung đột, kiểm tra phiên bản cho phép xử lý ban đầu mà chưa phải giữ khóa. Tuy nhiên, thu hồi một lô có thể làm giảm số lượng được phép cấp dù tổng tồn không đổi. Nếu chỉ kiểm tra phiên bản số dư, nhóm phải bảo đảm thao tác thu hồi cũng tăng phiên bản đó hoặc kiểm tra lại trạng thái từng lô trong giao dịch. Vì vậy, nhóm cho [cấp phát và thu hồi](src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java#L94-L116) cùng chờ trên một dòng số dư vì dễ kiểm soát thứ tự xử lý và đối chiếu sổ kho.

Đổi lại, nhiều yêu cầu cùng mã vật tư có thể phải chờ nhau. Nhóm [chưa đo độ trễ dưới tải](report/Test-Report-Final.md?plain=1#L33-L37), nên chưa kết luận cách này nhanh hơn. Nếu thời gian chờ khóa tăng, nhóm sẽ so sánh hai phương án trên cùng dữ liệu, ghi nhận độ trễ p95, số lần thử lại và độ khớp giữa sổ kho với số dư sau mỗi lượt chạy.

### Kết quả kiểm chứng

| Ca đã chạy | Dữ liệu và kết quả | Minh chứng |
|---|---|---|
| BE-40 – gửi lặp và cấp đồng thời | Gửi cùng phiếu nhập 10 đơn vị hai lần, tồn vẫn là 10. Hai yêu cầu cấp 7 dùng hai khóa khác nhau nhận một phản hồi 201 và một phản hồi 409. Số dư và tổng biến động trên sổ đều còn 3. | [Ca thử](src/backend/src/test/java/vn/edu/qltbyt/BackendIntegrationTest.java#L404-L416) và [kết quả đạt](report/evidence/backend.md?plain=1#L161-L163) |
| BE-04 – tổng tồn và tồn khả dụng | Ba lô, mỗi lô 3 đơn vị. Một lô quá hạn. Khi cấp 5, hệ thống lấy 3 từ lô đến hạn hôm nay và 2 từ lô còn 60 ngày. Tổng tồn còn 4 nhưng chỉ 1 đơn vị được phép cấp. Yêu cầu cấp thêm 2 bị từ chối với mã 409. | [Ca thử](src/backend/src/test/java/vn/edu/qltbyt/BackendIntegrationTest.java#L376-L403) và [kết quả đạt](report/evidence/backend.md?plain=1#L17-L19) |

## Câu 3. Bản nộp chính thức và quan hệ với PR #48

**Nhóm xác nhận [PR #102](https://github.com/fossbk-spec/ktpmud-project/pull/102) là bản nộp chính thức duy nhất của đồ án MedEquip, đề tài CS-9.** [Tệp submission.json](submission.json) ghi mã đề tài `CS-9` và mã nhóm `173820_n37`. Phiên bản cuối kỳ dùng để đối chiếu là [v1.0, commit 2c9069a](https://github.com/quangtfpearl/ktpmud-project/tree/2c9069a6ba9dc1520600be8c6d8f1aff2b9c8912/submissions/quan_ly_thiet_bi_y_te_173820_n37).

Nhóm đối chiếu theo số PR trong câu hỏi của thầy. Trên GitHub, [PR #48](https://github.com/fossbk-spec/ktpmud-project/pull/48) vẫn mở và được ghi là Track A. Đây là bài kiểm tra 2 về Dr May Day. [README của bài 2](https://github.com/nhom-37/ktpmud-project/blob/3b6da233b0d3934614d150d4bc0b9a931aaa3c88/submissions/may_day_sprint_n37/README.md) mô tả bộ phân loại dữ liệu giả lập theo quy tắc. [Tệp source-ref.json](https://github.com/nhom-37/ktpmud-project/blob/3b6da233b0d3934614d150d4bc0b9a931aaa3c88/submissions/may_day_sprint_n37/source-ref.json) dẫn tới kho mã nguồn riêng của bài tập này.

**Nhóm xác nhận không kế thừa mã nguồn, dữ liệu hoặc tài liệu từ PR #48.** Các tệp dưới đây cho phép đối chiếu phần nhóm đã xây dựng cho MedEquip.

| Nội dung | Minh chứng trong PR #102 |
|---|---|
| Mã nguồn | [Nhật ký phát triển](report/SDLC.md?plain=1#L7-L17) ghi nhận bản React và Spring Boot từ ngày 19/10. [Kiến trúc C4](report/C4-Model.md?plain=1#L17-L28) mô tả hệ thống quản lý thiết bị và vật tư với PostgreSQL. |
| Dữ liệu | [Mã khởi tạo](src/backend/src/main/java/vn/edu/qltbyt/config/DemoData.java#L43-L65) tạo khoa, loại máy và hồ sơ thiết bị giả lập. [Từ điển dữ liệu V12](report/CSDL.md) mô tả dữ liệu thiết bị, sửa chữa và vật tư của MedEquip. |
| Tài liệu và kiểm thử | [Đặc tả](report/SRS.md), [ma trận truy vết](report/RTM.md) và [báo cáo kiểm thử](report/Test-Report-Final.md) liên kết yêu cầu với các luồng bàn giao, sửa chữa và cấp phát của MedEquip. |
