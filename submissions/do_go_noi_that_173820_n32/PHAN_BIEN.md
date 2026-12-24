# Trả lời phản biện — nhóm N32 (lớp 173820), Nội thất Khanh Vân

Trả lời 3 câu hỏi phản biện của giảng viên cho [PR #101](https://github.com/fossbk-spec/ktpmud-project/pull/101).

- **Sản phẩm nộp ở hạn 20/12** là tag `v1.0`, commit [`7e65f9d`](https://github.com/fossbk-spec/ktpmud-project/pull/101/commits/7e65f9d228d5b7b62dfb7f083789ff3bce532709) (20/12/2026 23:44).
- **Các commit trong giai đoạn phản biện** chỉ gỡ 2 file tạm, thêm `.gitignore`, thêm tệp này và bổ sung khai báo AI trong `AI_USAGE.md`. Không sửa mã nguồn hay báo cáo.
- **Đường dẫn** trong bài tính từ thư mục `submissions/do_go_noi_that_173820_n32/`. Thời gian ghi theo giờ Việt Nam (UTC+7).

Theo mục IX của đề, mỗi thành viên tự viết phần trả lời của mình:

| Câu | Người trả lời |
|---|---|
| Câu 1 | `<<tv_1>>` |
| Câu 2 | `<<tv_2>>` |
| Câu 3 | `<<tv_3>>` |

Phần AI hỗ trợ được khai trong [AI_USAGE.md](AI_USAGE.md).

## Câu 1. Gỡ file tạm và xác nhận bản báo cáo chính thức

1. **Đã gỡ file tạm:** File tạm `report/~$2_Bao_cao_Finnal.docx` (và `report/~WRL0003.tmp`) phát sinh tại commit `7e65f9d` khi nhóm sửa báo cáo để ẩn thông tin cá nhân chủ cửa hàng (mục 10.3) trước khi đóng Word. Nhóm đã gỡ hoàn toàn cả hai file tạm tại commit `34eddb575a7ec881997354f081e77fb598b6340e` trên nhánh `submit/do_go_noi_that_n32_173820` (PR #101).
2. **Bản báo cáo chính thức:** `submissions/do_go_noi_that_173820_n32/report/N32_Bao_cao_Finnal.docx` (đã ẩn thông tin cá nhân ở commit `8be879c`, `7e65f9d`; khớp khai báo tại `README.md`, mục 6, dòng 225). Các file `report/N32_Tuan12.docx` và `report/N32_Tuan13.docx` chỉ là báo cáo tiến độ tuần trước.



## Câu 2. Khẳng định kết quả mạnh nhất: minh chứng ở đâu, khi nào không còn đúng

### a) Khẳng định em chọn

Em chọn khẳng định **"không bán vượt tồn kho khi nhiều người cùng bán"**. Báo cáo cuối kỳ viết ý này ở ba chỗ:

- Mục 6.3, chức năng 2.2: "Khóa dòng theo thứ tự nên hai quầy không bán trùng chiếc cuối cùng".
- Mục 7.2, bảng các cơ chế cốt lõi: "Không bán vượt tồn khi hai quầy bán cùng lúc".
- Mục 10.1, phần tổng kết: các bảo đảm quan trọng nhất, trong đó có không bán vượt tồn, "được đặt ngay trong cơ sở dữ liệu và được chứng minh bằng 254 ca kiểm thử tự động".

Em coi đây là khẳng định mạnh nhất vì hai lý do:

- Nó khẳng định "không bao giờ", tức là phải đúng ở mọi lần bán.
- Nó gắn với cách cửa hàng Khanh Vân bán hàng. Chủ bán ở quầy, thợ có thể lập đơn ngay trên điện thoại, cả hai dùng chung một kho. Mỗi món nội thất có giá trị lớn, ví dụ giường hộp gỗ sồi 1m8 giá 8.500.000 đ (mục 8.4). Nếu hai người cùng bán chiếc cuối cùng, cửa hàng sẽ thu tiền của hai khách cho một chiếc giường.

### b) Minh chứng trong PR

**Cơ chế** nằm ở hàm `inventory.khoa_bien_the()` ([`inventory.py` L16–L19](src/backend/app/services/inventory.py#L16-L19)). Trước khi kiểm tra tồn, hàm này khóa các dòng mặt hàng của đơn bằng `SELECT … FOR UPDATE`, theo thứ tự id để không bị bế tắc. Hai bước gọi hàm này trước khi làm việc:

- giữ chỗ lúc lập đơn ([L63–L74](src/backend/app/services/inventory.py#L63-L74));
- xuất kho lúc chốt đơn ([L104](src/backend/app/services/inventory.py#L104)).

Khóa xong mới kiểm tồn. Nếu thiếu hàng, hệ thống trả lỗi 409 `KHONG_DU_TON`.

**Test.** Để thử khi có tranh chấp thật, em bổ sung 4 test trong [`test_dong_thoi.py`](src/backend/tests/test_dong_thoi.py), ở commit [`a489e0e`](https://github.com/fossbk-spec/ktpmud-project/pull/101/commits/a489e0e7f15307e7d8d54242e07fafb92e382134) (20/12 22:23, trước hạn nộp). Các test khác chạy trong một giao dịch rồi hoàn tác. Còn ở đây, mỗi người dùng một kết nối PostgreSQL riêng và tự commit.

- [L107](src/backend/tests/test_dong_thoi.py#L107): còn 1 cái. Thợ lập đơn nhưng chưa commit thì Chủ lập đơn cùng món. Chủ phải đứng chờ, rồi bị từ chối với lỗi 409. Tồn cuối cùng là (hiện có 1, đang giữ 1, khả dụng 0).
- [L138](src/backend/tests/test_dong_thoi.py#L138): còn 3 cái, 8 người cùng bấm lập đơn một lúc. Đúng 3 đơn thành công, 5 đơn bị từ chối.
- [L171](src/backend/tests/test_dong_thoi.py#L171): Thợ đang giữ món cuối thì Chủ ghi kiểm kê thiếu 1 cái. Chủ phải chờ đúng ở câu `FOR UPDATE` trên bảng `bien_the`, sau đó bị từ chối.
- [L201](src/backend/tests/test_dong_thoi.py#L201) là test đối chứng. Nó chạy lại kịch bản L171 nhưng thay `khoa_bien_the` bằng một hàm rỗng. Lúc này Chủ ghi được −1 và tồn thành (0, 1, −1): khách đã được giữ 1 món trong khi kho không còn món nào.

**Kết quả chạy** của bản nộp ở [`report/KetQua_KiemThu_v1.txt`](report/KetQua_KiemThu_v1.txt):

- dòng 137–140: cả 4 test trên đều PASSED;
- dòng 259: `242 passed`, không có test nào bị bỏ qua.

Mục 2 của [`report/BangChung_CSDL_v1.md`](report/BangChung_CSDL_v1.md) ghi cách chạy lại các test này và câu lệnh mà giao dịch thứ hai phải đứng chờ.

### c) Điều gì làm khẳng định không còn đúng

Đối chiếu lại với mã nguồn, em thấy khẳng định chỉ đúng trong một số điều kiện.

**1. Có chỗ ghi kho mà không gọi `khoa_bien_the()`.**

- Việc chống bán vượt nằm trong code của tầng dịch vụ, không phải một ràng buộc trong CSDL.
- Tồn kho không được lưu thành cột mà là view `v_ton_kho` cộng các dòng sổ cái. Vì vậy CSDL không có ràng buộc nào chặn tồn âm.
- Test đối chứng L201 cho thấy chỉ cần bỏ bước khóa là kho âm ngay.
- Hiện đã có một hàm ghi kho không khóa: `nhap_tra_hang` ([`inventory.py` L117–L123](src/backend/app/services/inventory.py#L117-L123)). Hàm này chưa gây lỗi vì chỉ cộng tồn khi khách trả hàng. Nhưng nó cho thấy chỉ cần một chức năng mới quên gọi khóa là khẳng định không còn đúng.

**2. Đơn lập ngoại tuyến, hoặc khách chuyển tiền sau khi hết 30 phút giữ chỗ.**

- Với hai loại đơn này, hệ thống cố ý không chặn khi thiếu hàng. Nó vẫn nhận đơn, nhận tiền và đánh dấu `XUNG_DOT_TON` để Chủ xử lý. Lúc chốt đơn, đơn xung đột không được xuất kho.
- Code tương ứng: [`orders.py` L158–L162](src/backend/app/services/orders.py#L158-L162), [L376–L380](src/backend/app/services/orders.py#L376-L380), [L228–L233](src/backend/app/services/orders.py#L228-L233).
- Sổ kho vẫn không âm, nhưng về mặt bán hàng thì cửa hàng đã thu tiền một món không còn hàng.
- Trường hợp ngoại tuyến có test: [`test_business_flows.py` L215](src/backend/tests/test_business_flows.py#L215), log dòng 63. Trường hợp chuyển tiền trễ mà đã hết hàng thì chưa có test.

**3. Bộ sản phẩm (chưa biết còn đúng hay không).** Một bộ được rã thành nhiều món và phải khóa nhiều dòng cùng lúc. Nhóm chưa có test đồng thời cho trường hợp này, nên chưa thể khẳng định.

### d) Những chỗ báo cáo viết mạnh hơn minh chứng

- **"Đặt ngay trong cơ sở dữ liệu"** sai với ý không bán vượt tồn. Câu này chỉ đúng với sổ cái không sửa được và chuỗi băm nhật ký, vì hai ý đó do trigger trong CSDL bảo đảm.
- **"254 ca"** không khớp với chính báo cáo và với log:
  - mục 8.2 ghi 223 pytest + 31 vitest;
  - log bản cuối là 242 pytest + 31 vitest.
- **Bằng chứng cho cảnh hai người cùng bán:**
  - Test L107 vẫn đạt kể cả khi tắt khóa (ghi trong docstring của test). Lý do là hai đơn đã phải xếp hàng ở bước sinh mã đơn trong ngày (bảng `bo_dem_ma`) trước khi tới bước khóa hàng. Test L138 cũng đi qua bộ đếm này.
  - Vì vậy test duy nhất tách được vai trò của khóa là L201, và đó là kịch bản kiểm kê, không phải hai người cùng bán.
  - Ngoài ra, mục 6.3 viết ngày 24/11 dẫn `test_business_flows` làm bằng chứng. Nhưng test chống bán vượt trong file đó ([L49](src/backend/tests/test_business_flows.py#L49)) chạy trên một kết nối, nên không tạo được tranh chấp. Test đồng thời thật chỉ có từ ngày 20/12.

### e) Nếu viết lại cho khớp với minh chứng

Em sẽ viết:

> "Với đơn lập khi có mạng, giữ chỗ và xuất kho đều khóa dòng mặt hàng trước khi kiểm tra tồn, nên khi nhiều người cùng thao tác, tồn khả dụng không bị âm (4 test đồng thời, có 1 test đối chứng). Đơn ngoại tuyến và đơn chuyển tiền sau khi hết giữ chỗ có thể thiếu hàng; hệ thống không chặn mà đánh dấu xung đột để Chủ xử lý."

Để khẳng định đúng như báo cáo đang viết, nhóm cần làm thêm hai việc:

- Thêm trigger trên `so_cai_ton`: khóa dòng mặt hàng rồi kiểm tra tồn khả dụng mỗi khi ghi `GIU_CHO` hoặc `XUAT`. Khi đó bảo đảm mới thật sự nằm trong CSDL.
- Thêm test đối chứng cho cảnh hai người cùng bán, và test đồng thời cho bộ sản phẩm.

## Câu 3. Giới hạn lớn nhất và kế hoạch khắc phục

### a) Giới hạn lớn nhất

Theo nhóm em, giới hạn lớn nhất là **sản phẩm chưa được dùng khi bán hàng thật ở cửa hàng**. Báo cáo đã tự ghi điều này ở mục 10.2, ý thứ ba.

Chủ cửa hàng là bố mẹ của một thành viên trong nhóm. Chủ cửa hàng đã dùng thử phần mềm khoảng 2 tuần, bắt đầu từ ngày 16/11/2026, rồi góp ý lại; nhóm tổng hợp các góp ý ở bảng mục 10.3. Tuy vậy, đó mới là trải nghiệm các chức năng, chưa phải dùng để bán hàng với đơn thật và tiền thật. Vì vậy nhóm chưa biết sản phẩm có thật sự giải quyết được bài toán ở mục 1.2 hay không. Cụ thể:

- **Chưa có số đo cho mục tiêu nghiệp vụ.** Bốn mục tiêu ở mục 1.4 chưa có số đo nào; lần dùng thử ở mục 10.3 chỉ cho ý kiến, chưa cho số liệu. Cột "Cách đo khi vận hành thật" ở bảng mục 10.1 mới chỉ là kế hoạch.
- **NFR-03 chưa đánh giá.** Yêu cầu sẵn sàng 99,5 % vẫn ghi "Chưa đánh giá" ([`report/TestReport_v1.md`](report/TestReport_v1.md) dòng 114).
- **Chưa chạy trên điện thoại thật.** Các ca MB-10 đến MB-15 vẫn "Chưa chạy" (Test Report dòng 93), trong khi thợ sẽ lập đơn trên điện thoại.
- **Hóa đơn điện tử mới chạy với nhà cung cấp mô phỏng** (Test Report dòng 106).

Các giới hạn còn lại ở mục 10.2, như chưa có màn hình sửa bộ sản phẩm hay chưa in phiếu nhập, chỉ là thiếu một chức năng, nên nhóm xếp sau.

### b) Kế hoạch khắc phục

Hết học phần, nhóm không còn nhiều thời gian. Vì vậy nếu tiếp tục, nhóm chỉ làm hai việc tối thiểu để biết sản phẩm dùng thật có được hay không, và không làm thêm chức năng mới. Nếu làm thêm chức năng khi chưa ai dùng thật, nhóm cũng không biết chức năng đó có cần thiết hay không.

Hai việc này lấy từ mục 10.5 của báo cáo: ý thứ hai, và phần chạy thử điện thoại của ý thứ ba.

| Việc | Thời gian | Làm gì | Tiêu chí đạt |
|---|---|---|---|
| 1. Chạy thử trên điện thoại thật | 1 buổi, tuần 1 | Dùng điện thoại của thành viên (1 máy Android, 1 iPhone) mở bản PWA và chạy MB-10 đến MB-13 theo [`src/HUONG_DAN_APP_DI_DONG.md`](src/HUONG_DAN_APP_DI_DONG.md): mất mạng khi lập đơn, cài PWA trên iPhone, thông báo khi app của Chủ đang tắt, chụp biên lai bằng camera | Cả 4 ca có kết quả ghi vào Test Report. Ca nào lỗi nặng (mất đơn, trùng đơn) thì sửa trước khi cho cửa hàng dùng thử |
| 2. Dùng khi bán hàng thật | 2 tuần, tuần 1–3 | Trước khi dùng, sửa hai góp ý nhỏ của chủ cửa hàng ở mục 10.3: thêm dấu chấm ngăn cách ở ô giá tiền, và đổi các chữ khó hiểu như "Khả dụng", "Giá vốn BQ". Nhập danh mục thật từ file KiotViet bằng công cụ có sẵn ([`src/backend/app/nhap_kiotviet.py`](src/backend/app/nhap_kiotviet.py)). Sau đó Chủ và thợ dùng khi bán hàng, song song với cách cửa hàng đang làm để không ảnh hưởng việc bán | Sau 2 tuần có số liệu cho 2 chỉ số ở mục 1.4 (xem bên dưới), kèm phản hồi của chủ cửa hàng (ẩn danh) |

Việc 2 làm được trong 2 tuần vì chủ cửa hàng là người nhà, nhóm có thể đến tận nơi hướng dẫn và hỗ trợ khi gặp lỗi. Để bớt thiên vị như đã nói ở trên, nhóm đo bằng số liệu lấy thẳng từ cơ sở dữ liệu, không chỉ hỏi ý kiến và cũng không cần bấm giờ bằng tay:

- **Tỷ lệ mặt hàng đang bán có giá tra được.** Mục tiêu ở mục 1.4 là gần 100 %.
- **Tỷ lệ đơn do thợ lập mà không phải gửi yêu cầu duyệt giá cho Chủ.** Tính từ bảng `don_hang` và `yeu_cau_duyet`.

**Những việc nhóm chưa đưa vào kế hoạch:**

- **Hóa đơn điện tử thật.** Việc này cần đăng ký tài khoản với nhà cung cấp. Trong lúc dùng thử, cửa hàng vẫn xuất hóa đơn theo cách đang làm.
- **MB-14, MB-15.** Hai ca này cần biên dịch APK. Cửa hàng dùng bản web/PWA nên chưa cần app gốc.
- **Các góp ý còn lại ở mục 10.3 và các chức năng còn thiếu ở mục 10.2**, ví dụ nối máy in hóa đơn nhỏ, ghi nợ xưởng theo từng lần nhập, báo cáo lãi theo nhóm hàng. Nhóm chỉ làm sau khi đã dùng thật, và chỉ làm nếu cửa hàng thấy cần.
