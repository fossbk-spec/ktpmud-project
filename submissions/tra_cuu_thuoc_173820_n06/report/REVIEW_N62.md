# BÁO CÁO REVIEW CHÉO — NHÓM 62

## 1. Thông tin chung

- Lớp: 173820.
- Nhóm thực hiện review: N06 (ThamThuoc).
- Nhóm được review: N62.
- Đề tài: **Xây dựng hệ thống quản lý ký túc xá B5 HUST**.
- Ngày tổng hợp: 16/12/2026.
- Tài liệu của nhóm: [Google Drive — N62](https://drive.google.com/drive/folders/1Tw_uUevJAkAqQdHSm62K92q7ZPXl5Cdz).
- Phương pháp: trải nghiệm và kiểm thử thủ công từ góc nhìn sinh viên và cán bộ quản lý ký túc xá. Kết quả dưới đây dựa trên lần trải nghiệm trước đó của thành viên nhóm N06 và tình trạng sửa lỗi được ghi nhận sau lần góp ý. Không có log, ảnh chụp từng lỗi hoặc commit xác nhận bản sửa kèm theo.

## 2. Nhận xét chung

Sản phẩm giải quyết bài toán quản lý ký túc xá có tính thực tế, giúp sinh viên gửi yêu cầu, thực hiện thanh toán bằng mã QR và giúp cán bộ quản lý xử lý các yêu cầu. Việc phân biệt vai trò sinh viên và quản lý phù hợp với nghiệp vụ. Nhóm đã tiếp thu phản hồi và khắc phục hai vấn đề liên quan đến thu hồi yêu cầu trả phòng và thông báo giữa hai vai trò.

## 3. Kết quả kiểm thử và góp ý

| Mã | Chức năng | Hiện tượng ở lần kiểm thử trước | Kết quả mong đợi / đề xuất | Mức ưu tiên đề xuất | Trạng thái |
|---|---|---|---|---|---|
| RV62-01 | Yêu cầu trả phòng | Sinh viên bấm nhầm gửi yêu cầu trả phòng nhưng không có cách thu hồi yêu cầu. | Cho phép sinh viên thu hồi yêu cầu của chính mình khi còn chờ xử lý; hiển thị trạng thái đã thu hồi để quản lý không tiếp tục xử lý nhầm. | Cao | Đã sửa theo ghi nhận sau góp ý. |
| RV62-02 | Thông báo giữa sinh viên và quản lý | Khi sinh viên gửi yêu cầu, tài khoản quản lý chưa có thông báo nổi bật; sinh viên cũng khó biết yêu cầu đã được xử lý hay chưa. | Hiển thị thông báo dễ nhận biết hoặc số lượng chưa đọc cho quản lý khi có yêu cầu mới; cập nhật trạng thái và thông báo kết quả cho sinh viên khi quản lý xử lý. | Cao | Đã sửa theo ghi nhận sau góp ý. |
| RV62-03 | Thanh toán bằng QR | Sau khi chuyển khoản qua QR, sinh viên vẫn phải đợi cán bộ quản lý xác nhận; chưa có liên kết đối soát tự động với ngân hàng. | Tiếp tục hỗ trợ xác nhận thủ công trong MVP. Làm rõ trạng thái chờ xác nhận, đã xác nhận và chưa đối soát được; về sau có thể tích hợp cổng thanh toán hoặc API đối soát giao dịch phù hợp. | Trung bình | Chưa cải thiện theo ghi nhận hiện tại; hạn chế tính năng, không phải bằng chứng lỗi chuyển tiền. |
| RV62-04 | Giao diện | Một số chữ có kích thước nhỏ, gây khó khăn khi đọc thông tin hoặc thao tác. | Tăng kích thước chữ ở nội dung chính, nhãn nút và thông báo; cải thiện phân cấp thị giác, độ tương phản và kiểm tra trên điện thoại/màn hình nhỏ. | Trung bình | Chưa sửa theo ghi nhận hiện tại. |

## 4. Đề xuất kiểm thử hồi quy

| Mã liên quan | Kịch bản kiểm thử | Kỳ vọng |
|---|---|---|
| RV62-01 | Gửi yêu cầu trả phòng mẫu, sau đó thu hồi khi đang chờ xử lý. | Trạng thái được cập nhật nhất quán ở cả hai vai trò; yêu cầu đã thu hồi không được duyệt nhầm. |
| RV62-02 | Sinh viên gửi yêu cầu mẫu; quản lý tiếp nhận và xử lý; sinh viên mở lại trang. | Cả hai vai trò nhận được thông báo phù hợp, trạng thái xử lý hiển thị rõ ràng. |
| RV62-03 | Kiểm tra quy trình xác nhận thanh toán bằng dữ liệu giao dịch giả lập, không chuyển tiền thật. | Trạng thái chờ và được xác nhận phân biệt rõ; không coi việc hiển thị QR hay khai báo chuyển khoản là bằng chứng đã thanh toán. |
| RV62-04 | Mở các màn hình chính ở chế độ desktop và điện thoại. | Nội dung, nút thao tác, trạng thái và thông báo có thể đọc rõ, không bị chồng lấp. |

Các kịch bản mục 4 là đề xuất để nhóm N62 kiểm tra lại, không phải kết quả đã thực thi trong lần tổng hợp này.

## 5. Kết luận

Qua trải nghiệm, nhóm N06 ghi nhận 4 vấn đề: 2 vấn đề đã được khắc phục theo thông tin ghi nhận sau góp ý, 2 điểm còn cần cải thiện về thanh toán và giao diện. Nhìn chung, sản phẩm có hướng phát triển phù hợp với nghiệp vụ quản lý ký túc xá. Đề xuất ưu tiên kiểm thử lại hai lỗi đã sửa và cải thiện khả năng đọc giao diện; tích hợp đối soát thanh toán tự động là hướng phát triển bổ sung tùy phạm vi MVP và điều kiện kết nối ngân hàng.

Phạm vi review giới hạn ở các luồng đã trải nghiệm; không khẳng định toàn bộ hệ thống đã được kiểm thử hoặc đáp ứng mọi yêu cầu. Báo cáo không chứa MSSV, dữ liệu sinh viên, thông tin tài khoản hoặc giao dịch cá nhân.
