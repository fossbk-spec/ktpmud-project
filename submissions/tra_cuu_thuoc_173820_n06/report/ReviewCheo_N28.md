# Review chéo — Nhóm 06 đánh giá nhóm 28

**Sản phẩm:** Tuệ Tâm Pharmacy — phần mềm quản lý hiệu thuốc.  
**Nguồn review:** [Video demo của nhóm N28](https://drive.google.com/drive/folders/1qAURnztQ2D8s_WRqDNM11exBHIWJh6fI), tệp `video demo KTPMUD.mp4`, thời lượng khoảng 2 phút 52 giây.  
**Mã nguồn:** [Repository N28](https://github.com/tranvan130106-hub/ktpmud-project/tree/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28).  
**Cập nhật bổ sung:** 22/12/2026.

## 1. Nhận xét chung

Qua video demo, nhóm N06 nhận thấy Tuệ Tâm Pharmacy có phạm vi nghiệp vụ khá đầy đủ: quản lý thuốc, bán hàng, khách hàng, nhà cung cấp, nhập hàng, báo cáo thống kê và tài khoản. Các chức năng được tách thành mục trên thanh điều hướng, màu sắc nhất quán. Luồng bán hàng hỗ trợ tìm thuốc, chỉnh số lượng, tính tổng tiền, chọn hình thức thanh toán và lưu hóa đơn.

## 2. Minh chứng quan sát

| Thời điểm trong video | Nội dung quan sát | Minh chứng |
|---|---|---|
| 00:20 | Danh mục thuốc hiển thị mã, tên, số lượng tồn, đơn giá nhập/bán và hạn sử dụng; có thao tác thêm, cập nhật, xóa, tìm kiếm. | [Ảnh 1](evidence/review_n28/N28_00m20s_quan_ly_thuoc.jpg) |
| 00:41–01:02 | Tìm thuốc theo mã/tên; đưa thuốc vào bảng bán hàng, hiển thị số lượng bán, tồn kho, đơn giá và tổng tiền. | [Ảnh 2](evidence/review_n28/N28_01m02s_ban_hang.jpg) |
| 01:23–01:44 | Khi số lượng bán tăng từ 1 lên 5, tổng tiền thay đổi từ 1.500 lên 7.500; sau lập hóa đơn, ứng dụng hiển thị thông báo lưu thành công. | Video, các mốc 01:23 và 01:44 (không công khai ảnh chứa thông tin khách hàng). |
| 02:05 | Màn hình khách hàng hiển thị các trường thông tin, thao tác quản lý và tìm kiếm. | Video, mốc 02:05 (không công khai ảnh chứa thông tin khách hàng). |
| 02:25 | Màn hình nhập hàng có nhà cung cấp, mã thuốc, số lượng nhập, giá nhập, hạn dùng và thao tác lập phiếu. | [Ảnh 3](evidence/review_n28/N28_02m25s_nhap_hang.jpg) |

Các ảnh trên là khung hình trích từ video demo, không phải ảnh do N06 trực tiếp chạy ứng dụng. Chúng chỉ chứng minh nội dung đã quan sát. Chưa có log cài đặt/chạy thử độc lập để xác nhận toàn bộ chức năng hoặc các nhánh lỗi.

## 3. Đối chiếu mã nguồn và góp ý cải thiện

Nguồn: [repository N28](https://github.com/tranvan130106-hub/ktpmud-project/tree/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28), commit `ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0`. Chi tiết tại [nhật ký review mã nguồn](evidence/review_n28/SOURCE_REVIEW.md).

**Điểm mạnh đã đối chiếu:**

- [panelBanHang.java, dòng 47–99](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/ui/panelBanHang.java#L47-L99): giao diện kiểm tra số lượng bán, xử lý giá trị âm, bằng 0, không hợp lệ và vượt tồn kho. Sau khi lưu hóa đơn thành công, giỏ hàng được làm trống ([dòng 454–510](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/ui/panelBanHang.java#L454-L510)).
- [HoaDonDAO.java, dòng 17–72](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/dao/HoaDonDAO.java#L17-L72): sử dụng transaction, ghi hóa đơn và cập nhật tồn kho, commit/rollback. Đây là thiết kế tốt để bảo đảm tính nhất quán.
- [README](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/README.md) và [Test_Report_v1.md](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/report/Test_Report_v1.md) thể hiện các ca kiểm thử nghiệp vụ bán hàng, cảnh báo hạn sử dụng và tồn kho. N28 báo cáo kết quả thủ công 37/37 đạt sau retest.

**Góp ý ưu tiên cao nhất — kiểm tra tồn kho và hạn dùng ngay trong DAO:** Câu lệnh trừ kho trong [HoaDonDAO.java, dòng 42–63](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/dao/HoaDonDAO.java#L42-L63) hiện chỉ lọc theo mã thuốc; chưa có điều kiện đủ tồn kho/hạn sử dụng và bước kiểm tra số dòng cập nhật. Dữ liệu tồn kho trên giao diện có thể đã cũ khi hai giao dịch diễn ra đồng thời. Nhóm đề xuất tận dụng transaction hiện có, cập nhật kho có điều kiện và rollback nếu không cập nhật đúng một bản ghi. Điều này giúp tránh ghi nhận hóa đơn không phù hợp và nguy cơ tồn kho âm. Đây là rủi ro phát hiện khi đọc mã, chưa tái hiện độc lập.

Các góp ý khác:

- Bổ sung minh chứng retest TC27 (thuốc hết hạn): ảnh hoặc log có commit phiên bản chạy, kết quả lập hóa đơn và tồn kho trước/sau. N28 đã báo cáo ca này đạt; N06 không kết luận ca này thất bại chỉ từ đọc mã.
- Tăng kích thước chữ và trường nhập liệu; mở rộng cột số lượng để dễ đọc.
- Làm nổi bật thông báo thành công/lỗi, thuốc gần hết hàng và gần hết hạn.
- Tách thông tin kết nối CSDL khỏi mã nguồn; không lưu mật khẩu dạng văn bản rõ hoặc công khai thông tin khách hàng. README N28 cũng đã tự ghi nhận hạn chế bảo mật này.

## 4. Ca kiểm thử đề xuất

| ID | Thao tác với dữ liệu giả lập | Kết quả kỳ vọng |
|---|---|---|
| RV28-01 | Tồn kho 10, lập hóa đơn bán 3. | Hóa đơn được ghi đúng; tồn kho còn 7; tổng tiền đúng. |
| RV28-02 | Tồn kho 10, nhập bán 11 hoặc số lượng 0/âm. | Giao diện ngăn/sửa số lượng không hợp lệ; DAO từ chối dữ liệu không hợp lệ nếu đi qua bước lưu. |
| RV28-03 | Chọn thuốc đã hết hạn (TC27). | Không ghi hóa đơn hoặc trừ kho cho thuốc hết hạn; hiển thị lý do. |
| RV28-04 | Hai phiên bán hàng cùng đọc tồn kho 10, cùng thử bán 6. | Chỉ một giao dịch được ghi; tồn kho còn 4; phiên còn lại nhận thông báo không đủ tồn. |
| RV28-05 | Giả lập lỗi khi cập nhật một thuốc trong hóa đơn nhiều dòng. | Rollback toàn bộ giao dịch; không có hóa đơn dở dang, tồn kho không bị trừ một phần. |

Đây là các ca đề xuất kiểm tra hồi quy, chưa có kết quả chạy độc lập của N06; không khẳng định N28 đang gặp các lỗi tương ứng.

## 5. Đánh giá tổng thể

Sản phẩm có tính thực tiễn cao, luồng nhập hàng – quản lý thuốc – bán hàng phù hợp với nghiệp vụ hiệu thuốc. Nhóm 28 đã đầu tư tốt vào việc tổ chức chức năng và xử lý luồng bán hàng. Các đề xuất trên tập trung nâng cao tính đúng đắn dữ liệu, độ ổn định và trải nghiệm người dùng.

Chúc nhóm 28 bảo vệ đồ án thành công!
