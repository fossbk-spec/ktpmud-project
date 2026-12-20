# ĐÁNH GIÁ KẾT QUẢ & KHẢO SÁT NGƯỜI DÙNG (Câu 5, 6)

## 1. Mục tiêu – chỉ số – phương pháp – kết quả
| Nhóm | Mục tiêu | Phương pháp | Kết quả có căn cứ | Giới hạn |
|---|---|---|---|---|
| Chức năng | FR cốt lõi hoạt động | Test thủ công | 37/37 theo Test Report | Một số TC cần chạy lại sau đối chiếu mã |
| Nghiệp vụ | Tồn khớp sau bán/nhập | TC-21, 22, 29, 30 | Hồ sơ ghi tồn 50→47 và 50→60 | Cần log/ảnh bằng chứng |
| Dòng tiền | Báo cáo khớp chứng từ | TC-32, 33; tính tay | Hồ sơ ghi đạt trên dữ liệu thử | Chỉ dữ liệu mô phỏng |
| Người dùng | Hài lòng | Microsoft Forms, n=6 | Trung bình 4,33/5 | Mẫu nhỏ, không đại diện |
| Người dùng thực tế | Chấp nhận nghiệp vụ cơ bản | Phản hồi chủ tiệm Tuệ Tâm Pharmacy | Có 4 hạn chế được ghi nhận | Một người dùng |
| Kỹ thuật | Phản hồi ≤5 giây | Đo thao tác | Hồ sơ ghi đạt | Chưa có log đo độc lập |
| Bảo mật | An toàn dữ liệu | Rà soát báo cáo 3.3 và checklist | Còn mật khẩu plaintext, credential hard-code, thiếu audit log/lockout/backup tự động | Chưa đạt đầy đủ |

## 2. Khảo sát
- Công cụ: Microsoft Forms “Đánh giá trải nghiệm người dùng về Tuệ Tâm Pharmacy”.
- Số người trả lời: 6 (3 tự khai chủ cửa hàng, 3 nhân viên).
- Nhiệm vụ: thử các kịch bản bán hàng, nhập hàng, xem báo cáo rồi trả lời Forms.
- Biểu mẫu được mô tả là không thu thông tin định danh; dữ liệu tổng hợp ẩn danh nằm ở `report/KhaoSat_TongHop_AnDanh.csv`.

## 3. Kết quả
- Điểm tổng thể trung bình 4,33/5; không có người chọn mức 1–2.
- Tính năng được dùng nhiều: quản lý thuốc (5), bán hàng (5), khách hàng (4), nhập hàng (4), báo cáo (3), NCC (2), tài khoản (2).
- Phản hồi tích cực: giao diện thân thiện, tiện, theo dõi tồn, bán hàng nhanh, phân quyền và báo cáo.
- Hạn chế: người mới chưa quen; một số màn hình đơn giản; mong muốn thanh toán online.
- Chủ tiệm nêu: chưa có máy quét mã vạch/máy in nhiệt; chưa thanh toán QR tự động; dữ liệu cục bộ một máy; một số màn hình đơn giản.

## 4. Cải tiến ưu tiên
P1: băm mật khẩu, cấu hình DB ngoài, kiểm tra quyền tại DAO/service, backup/restore, audit log, giới hạn đăng nhập sai.
P2: kiểm thử tự động DAO/transaction; quản lý thuốc theo lô và hạn dùng.
P3: cải thiện UI; hỗ trợ mã vạch, máy in nhiệt, QR.
P4: cloud/đa chi nhánh khi có tầng dịch vụ.

## 5. Quyền riêng tư
Không commit tên, email, SĐT, địa chỉ hoặc ảnh nhận dạng người tham gia. Giữ dữ liệu khảo sát ở dạng tổng hợp ẩn danh.
