# HƯỚNG DẪN NGHIỆP VỤ VẬT TƯ VÀ CHỨNG TỪ KẾ TOÁN

**Hệ thống Quản lý thiết bị – vật tư y tế, Phòng khám đa khoa Toàn Hùng**  
Phiên bản hướng dẫn: 24/11/2026. Phạm vi: quy trình triển khai trong bộ mã nguồn React + Spring Boot + PostgreSQL.

## 1. Ba khái niệm phải phân biệt

- **Mặt hàng** là danh mục chủng loại vật tư, ví dụ *Kim tiêm 5 ml*, có mã mặt hàng, tên và đơn vị (*cái*, *hộp*...). Tạo mặt hàng **chưa làm tăng tồn**.
- **Lô** là một nhóm hàng cùng mã lô của một mặt hàng, có ngày nhập lô và hạn dùng (nếu có). Ví dụ mặt hàng *Kim tiêm 5 ml* có hai lô `KT-A` và `KT-B`. Tạo lô **chưa làm tăng tồn**.
- **Tồn** là số lượng vật tư **của một lô tại một vị trí** (kho hoặc một phòng). Chỉ thao tác nhập/xuất/cấp/nhận/sử dụng được ghi nhận thành giao dịch mới thay đổi tồn.

Ví dụ: tạo mặt hàng `VT001 – Kim tiêm 5 ml`, sau đó tạo lô `KT-A` hạn 31/12/2027, **tồn của lô vẫn bằng 0** cho đến khi nhập 100 cái vào kho hoặc phòng.

## 2. Nguồn gốc số liệu, không tự phát sinh

Website không tự kết nối nhà cung cấp, không tự tạo phiếu mua hàng hoặc số liệu tồn giả. Số lượng/chứng từ phải lấy từ **tài liệu nghiệp vụ thực tế của phòng khám**: hóa đơn hoặc phiếu giao hàng của nhà cung cấp, biên bản tiếp nhận, bảng kiểm kê có xác nhận tại thời điểm bàn giao, và sổ/phiếu nhập kho. Mã chứng từ và thông tin được nhân sự có quyền **nhập thủ công vào hệ thống**. Hiện phần xác nhận chứng từ quản lý mã, nội dung, loại, số lượng và chi phí; **chưa có chức năng tải tệp chứng từ gốc vào riêng phiếu kế toán**. Nên lưu chứng từ gốc trong hệ thống hồ sơ được quản lý của phòng khám.

## 3. Thêm mặt hàng

1. Nhân viên VTTBYT hoặc Trưởng phòng VTTBYT đăng nhập → **Vật tư tiêu hao & tồn kho** → **Thêm mặt hàng**.
2. Điền mã mặt hàng duy nhất, tên mặt hàng và đơn vị tính; chọn **Lưu mặt hàng**.
3. Mặt hàng xuất hiện trong **Danh mục mặt hàng**. Nếu trùng mã, hệ thống từ chối.
4. Sau khi tạo mặt hàng, thực hiện thêm lô và nhập tồn. Tên mặt hàng **không phải** tên của từng lô.

## 4. Thêm lô

1. Chọn **Thêm lô** → mặt hàng tương ứng → mã lô → ngày nhập → hạn dùng nếu có.
2. Mã lô phải duy nhất **trong cùng một mặt hàng**; ngày hết hạn không được trước ngày nhập lô.
3. Chọn **Lưu lô mới**. Lô đã có nhưng chưa nhập hàng vẫn có tồn 0.
4. Khi đề xuất cấp phát, VTTBYT nên ưu tiên lô sắp hết hạn theo FEFO, không đề xuất lô đã hết hạn.

## 5. Chứng từ kế toán – đối chiếu trước khi nhập hàng mới

Đây là bước kiểm soát **số lượng được phép tiếp nhận theo một nguồn đã kiểm tra**, không phải là nhập kho tự động.

1. Kế toán đối chiếu hàng/chứng từ **ngoài đời thực**: mã, tên/nội dung, số lượng thực tế, giá trị nếu có; so với hóa đơn/phiếu giao/biên bản.
2. Trên web chọn **Đối chiếu chứng từ** → **Xác nhận chứng từ mới** → điền: mã chứng từ duy nhất; nội dung; loại `Thiết bị` hoặc `Vật tư`; tổng số lượng đã đối chiếu; tổng chi phí nếu có → **Ghi nhận**.
3. Hệ thống lưu **người Kế toán**, **thời gian**, **mã**, **số lượng được xác nhận**, **đã tiếp nhận** và **chi phí theo quyền**.
4. Nhân viên VTTBYT mở **Nhập tồn / tiếp nhận theo chứng từ**, chọn lô, vị trí, số lượng và mã chứng từ đã được xác nhận. Hệ thống từ chối nếu tổng tiếp nhận vượt số lượng của chứng từ hoặc loại chứng từ không khớp.
5. Ví dụ chứng từ `PN-2026-011` cho 100 kim tiêm; VTTBYT nhập 60 cái từ lô `KT-A` và 40 cái từ lô `KT-B`. `Đã tiếp nhận` đạt 100; nhập thêm 1 cái với chứng từ này sẽ bị chặn.

**Phân quyền:** Kế toán tạo phiếu đối chiếu và xem chi phí theo quyền. Trưởng phòng/Nhân viên VTTBYT xem phiếu và ghi tiếp nhận nhưng không được xem chi phí. Giám đốc xem chi phí và dữ liệu theo quyền. CCCD của nhân viên không xuất hiện ở phiếu đối chiếu.

## 6. Tồn đầu khi bàn giao: là gì, lấy từ đâu?

**Tồn đầu** là số lượng **đang thực sự có** tại kho/phòng ở thời điểm phòng khám bắt đầu dùng phần mềm; không phải số lượng nhập mới từ nhà cung cấp.

Trước khi đưa vào vận hành, người phụ trách **kiểm kê thực tế theo từng mặt hàng – lô – vị trí**, lập bảng kiểm kê bàn giao và xác nhận. VTTBYT tạo mặt hàng/lô, sau đó tại form **Nhập tồn / tiếp nhận theo chứng từ** nhập đúng số đếm và bật **Nhập tồn ban đầu khi bàn giao** (để trống mã chứng từ). Không được đồng thời đánh dấu tồn đầu và chọn chứng từ. Hệ thống lưu giao dịch `OPENING`, người thực hiện, thời điểm và số lượng. **Không tự tạo dữ liệu mẫu**.

Ví dụ: kho có 120 kim lô `KT-A`; Phòng 101 có 20 kim cùng lô. Nhập 120 vào *Kho* và 20 vào *Phòng 101* bằng **hai giao dịch tồn đầu khác nhau**. Không nhập tổng 140 vào kho rồi lại nhập 20 vào phòng vì sẽ đếm trùng.

**Lưu ý vận hành:** phiên bản này lưu dấu vết giao dịch, nhưng chưa buộc đính kèm biên bản kiểm kê ban đầu vào giao dịch `OPENING`; vì vậy cần lưu biên bản ký xác nhận riêng để đối chiếu.

## 7. Cấp vật tư từ kho xuống phòng

1. **Nhân viên phòng khám** chọn **Yêu cầu cấp vật tư**, khai phòng, mặt hàng và số lượng cần.
2. **VTTBYT** kiểm tra số tồn kho **theo lô**, chọn lô có thể cấp, gửi đề xuất (ưu tiên lô gần hạn).
3. **Trưởng phòng VTTBYT** duyệt số lượng, không vượt đề xuất.
4. **VTTBYT** ghi thực xuất theo từng lô; lúc này hàng được trừ tại **kho** và ghi là **đang vận chuyển**, chưa cộng vào tồn phòng.
5. **Nhân viên phòng** xác nhận **thực nhận** theo từng lô. Hệ thống mới cộng số đã nhận vào tồn phòng tương ứng.
6. Hệ thống lưu riêng số lượng **yêu cầu – đề xuất – duyệt – thực xuất – thực nhận**. Chênh lệch chưa xác nhận không tự cộng tồn phòng.

## 8. Xem vật tư tại phòng và tính tồn theo ngày

Nhân viên phòng khám vào **Vật tư y tế**. Hệ thống chỉ trả về số liệu **phòng hiện được phân công hoặc được cấp quyền hỗ trợ**, không hiển thị kho tổng hay phòng khác.

- **Ngày hiện tại:** hiển thị phòng, mã/tên vật tư, mã lô, ngày nhập lô, **ngày nhận vào phòng gần nhất**, và số **Hiện có** tại phòng. *Ngày nhận gần nhất* là ngày giao dịch nhận gần nhất của lô vào phòng, không nhất thiết là ngày nhập hàng gốc hay ngày nhận của tất cả đơn vị đang có.
- **Ngày trong quá khứ:** chọn ngày ở ô lọc; hiển thị **Đầu ngày**, **Cấp thêm**, **Đã dùng**, **Điều chuyển ra** và **Tồn cuối** theo từng phòng/lô. Số liệu trước đây là **chỉ xem**, không sửa trực tiếp trên bảng.
- **Nguyên tắc:** `Tồn cuối = Đầu ngày + Nhận trong ngày − Dùng trong ngày − Điều chuyển ra` (cho từng lô tại một phòng). Nếu không có phát sinh ngoài khác, tồn cuối ngày hôm trước bằng đầu ngày hôm sau. Số dùng được ghi qua **Vật tư tiêu hao** theo ca; khi ca đóng phải gửi đề nghị sửa và chờ duyệt.

**Ví dụ 1:** đầu ngày 23/11 có 80 cái, **không nhận thêm**, dùng 40 → tồn cuối **40 cái**, là đầu ngày 24/11 nếu không có giao dịch khác.

**Ví dụ 2:** đầu ngày 23/11 có 80 cái, nhận thêm 50, dùng 40 → tồn cuối **90 cái**, là đầu ngày 24/11. *Tài liệu yêu cầu có một đoạn viết “80 + 50 − 40 = 90” nhưng sau đó ghi “40 cái” chuyển sang ngày sau. Đây là điểm không khớp số học; hệ thống áp dụng số đúng là 90.*

**Hiệu chỉnh sau khi khóa ca:** khi Trưởng phòng duyệt thay đổi một ca lịch sử, số lượng sử dụng ngày cũ và các tồn đầu/cuối về sau có thể được tính lại trên cơ sở toàn bộ giao dịch. Việc điều chỉnh cần giữ lịch sử kiểm toán.

## 9. Sử dụng theo ca và đề nghị sửa

Nhân viên phòng khám vào **Vật tư tiêu hao** → chọn phòng/ca thực tế, ngày làm việc, lô, tổng đã dùng trong ca và số thực kiểm nếu có. Chỉ được ghi khi **ca đang mở** và nhân viên được phân công đúng phòng/ca. Nếu bản ghi ca đã khóa, dùng **Xin sửa số liệu ca đã khóa**, chọn bản ghi cũ, nhập lượng đề nghị và lý do; Trưởng phòng phê duyệt hoặc từ chối. Không chỉnh trực tiếp ngày quá khứ trong bảng **Vật tư y tế**.

## 10. Tra soát và sao lưu

- Người quản lý xem **Danh mục mặt hàng**, **Danh mục lô**, **Tồn theo lô và vị trí**, **Yêu cầu cấp vật tư**, **Đối chiếu chứng từ** và **Báo cáo Excel & nhật ký** để truy nguyên phát sinh.
- Trước khi cập nhật hệ thống, thoát ứng dụng và chạy script sao lưu PostgreSQL hiện có. Bản sao lưu có dữ liệu nhạy cảm, phải cất giữ an toàn.
- Không dùng nút **Nhập tồn ban đầu** để bù sai lệch phát sinh sau vận hành; cần có quy trình kiểm kê/điều chỉnh có phê duyệt phù hợp. Hệ thống hiện chưa có nghiệp vụ chỉnh chênh lệch tồn chuyên biệt.
