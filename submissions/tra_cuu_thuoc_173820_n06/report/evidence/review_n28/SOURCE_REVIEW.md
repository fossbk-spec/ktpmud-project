# Nhật ký đối chiếu mã nguồn N28

- Ngày đối chiếu: 22/12/2026.
- Sản phẩm: Tuệ Tâm Pharmacy — nhóm N28.
- Phiên bản quan sát: [commit ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0](https://github.com/tranvan130106-hub/ktpmud-project/commit/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0).
- [Thư mục bài nộp N28](https://github.com/tranvan130106-hub/ktpmud-project/tree/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28).
- Phương pháp: xem video demo, mở các tệp mã nguồn/tài liệu trên GitHub, kiểm tra logic và đối chiếu ca kiểm thử; chưa cài đặt hoặc chạy độc lập.

## 1. Đường dẫn và nhận xét cụ thể

| Mã | Tệp và vị trí | Quan sát / kết luận |
|---|---|---|
| SR01 | [panelBanHang.java, dòng 47–99](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/ui/panelBanHang.java#L47-L99) | Listener của bảng giỏ hàng xử lý số lượng bằng 0, âm, lớn hơn tồn kho và giá trị không phải số nguyên. Đây là kiểm tra tốt trên giao diện. |
| SR02 | [panelBanHang.java, dòng 454–510](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/ui/panelBanHang.java#L454-L510) | Kiểm tra giỏ hàng, phương thức thanh toán, gọi hàm lưu hóa đơn; khi lưu thành công, ứng dụng xóa giỏ hàng. |
| SR03 | [HoaDonDAO.java, dòng 17–72](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/dao/HoaDonDAO.java#L17-L72) | Hàm `luuHoaDonTransaction` dùng `setAutoCommit(false)`, `commit()` và `rollback()` để lưu hóa đơn và cập nhật tồn kho trong transaction. |
| SR04 | [HoaDonDAO.java, dòng 42–63](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/src/main/java/com/pharmarcy/dao/HoaDonDAO.java#L42-L63) | Câu lệnh giảm tồn kho lọc bằng mã thuốc, không kèm điều kiện đủ tồn kho/hạn dùng; đoạn thực thi không kiểm tra số bản ghi cập nhật. Rủi ro khi dữ liệu trên giao diện đã cũ hoặc có hai phiên bán đồng thời. |
| SR05 | [database_pharmarcy.sql, dòng 206–220](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/database_pharmarcy.sql#L206-L220) | Bảng Thuoc khai báo trường số lượng tồn (cho phép NULL), hạn sử dụng và mã thuốc. Không thấy ràng buộc CHECK tồn kho không âm khi đọc script. Có thể thêm ràng buộc sau khi xử lý dữ liệu NULL/âm hiện có. |
| SR06 | [Test_Report_v1.md](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/report/Test_Report_v1.md) và [README.md](https://github.com/tranvan130106-hub/ktpmud-project/blob/ddd5c3512ebedf86fc64ff5cac9b6ce9ee62eab0/submissions/quan_ly_hieu_thuoc_173820_n28/README.md) | TC15/16 liên quan cảnh báo hạn sử dụng; TC23 liên quan giới hạn số lượng; TC27 liên quan thuốc hết hạn. Tài liệu kết luận 37/37 ca thủ công đạt sau retest TC08, TC09, TC18, TC27. Chưa thấy ảnh/log bổ sung cho bốn ca retest trong báo cáo đã đọc. Kết quả này do N28 công bố, không phải kết quả N06 chạy độc lập. |

## 2. Gợi ý triển khai tại DAO (chưa áp dụng)

Giữ transaction hiện có. Từ chối số lượng bán không phải số nguyên dương trước khi ghi. Thay cập nhật kho bằng câu lệnh có điều kiện, ví dụ SQL Server (giả định thuốc còn hiệu lực đến hết ngày ghi trên nhãn):

```sql
UPDATE Thuoc
SET soLuongTon = soLuongTon - ?
WHERE maThuoc = ?
  AND soLuongTon >= ?
  AND hanSD >= CAST(GETDATE() AS date);
```

Truyền lần lượt số lượng bán, mã thuốc và số lượng bán. Kiểm tra kết quả `executeUpdate()` đúng bằng 1 cho từng dòng thuốc; nếu khác 1 thì rollback toàn bộ hóa đơn và báo lỗi đủ rõ để người bán xử lý. N28 cần thống nhất quy tắc tại ngày hết hạn trước khi áp dụng điều kiện ngày. Có thể bổ sung `NOT NULL` / `CHECK (soLuongTon >= 0)` sau khi rà soát và làm sạch dữ liệu. Giải pháp này là đề xuất, chưa phải bản vá được kiểm thử.

## 3. Kịch bản cần xác nhận

- Hai phiên đồng thời bán 6 từ cùng tồn kho ban đầu 10: một thành công, một bị từ chối, tồn kho còn 4.
- Bán thuốc hết hạn: không ghi hóa đơn/trừ kho.
- Hóa đơn có nhiều thuốc, một dòng không đủ tồn: rollback các dòng trước.
- Lưu ảnh/log có mã phiên bản, dữ liệu giả lập, tồn kho trước/sau, số hóa đơn được ghi. Đối chiếu lại với các ca trong báo cáo N28.

Những kịch bản trên là mục tiêu kiểm thử; không có kết quả thực thi độc lập của N06. Không sao chép thông tin khách hàng, thông tin đăng nhập hoặc cấu hình bí mật từ mã nguồn.
