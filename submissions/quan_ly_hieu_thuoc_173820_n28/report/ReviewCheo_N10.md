# REVIEW CHÉO — Nhóm N28 đánh giá Nhóm N10

**Đối tượng:** PR #105 — Submit CS-9: `quan_ly_thiet_bi_y_te` (173820_n10).  
**Phạm vi:** rà soát tĩnh dựa trên nội dung PR, README và mã nguồn công khai; Nhóm N28 không chạy ứng dụng hoặc thực thi toàn bộ bộ kiểm thử trên môi trường độc lập.

## 1. Điểm làm tốt

- **Phạm vi nghiệp vụ rõ:** README phân biệt chức năng đã làm, đang làm, chưa làm và ngoài phạm vi; mô tả vòng đời thiết bị, vật tư theo lô, sửa chữa/bảo dưỡng/kiểm định và báo cáo.
- **Tổ chức mã nguồn tương đối đầy đủ:** PR có frontend React, backend Spring Boot, migration CSDL, script cài đặt/chạy, tài liệu và kiểm thử; kiến trúc React → REST API → PostgreSQL được mô tả.
- **Xác thực và phân quyền backend:** `Security.java` sử dụng BCrypt cost 12, JWT có thời hạn, kiểm tra trạng thái tài khoản và phiên bản token; `Current` cung cấp kiểm tra vai trò/phạm vi.
- **Bảo vệ dữ liệu định danh:** `IdentityCrypto` dùng AES-GCM với nonce ngẫu nhiên và khóa lấy từ cấu hình môi trường; các secret không ghi trực tiếp trong `application.yml`.
- **Giới hạn đăng nhập sai:** `LoginThrottle` giới hạn sau 5 lần thất bại trong 15 phút; có test cho tình huống bị chặn và đăng nhập thành công.
- **Kiểm tra quyền và dữ liệu thiết bị:** `DevicesController` kiểm tra vai trò, phòng/thiết bị đích và ghi sự kiện audit cho thao tác quan trọng.
- **Kiểm soát tệp đính kèm:** giới hạn dung lượng, nhóm định dạng, tên lưu UUID và chuẩn hóa đường dẫn khi tải tệp.

## 2. Góp ý cần khắc phục

### 2.1. Làm bền vững cơ chế giới hạn đăng nhập
Bộ đếm `LoginThrottle` lưu trong `ConcurrentHashMap` của tiến trình và khóa theo mã nhân viên. Trạng thái có thể mất khi khởi động lại; nhiều instance có bộ đếm riêng. Nên cân nhắc lưu trạng thái trong CSDL/kho dùng chung, giới hạn kết hợp theo tài khoản và IP, đồng thời tránh khóa tài khoản gây từ chối dịch vụ. Bổ sung test hết thời gian khóa, nhiều tài khoản và khởi động lại.

### 2.2. Kiểm tra nội dung tệp tải lên
Kiểm tra `Content-Type` chưa chứng minh nội dung thật của tệp vì header do phía gửi cung cấp. Nên kiểm tra magic bytes/chữ ký tệp, từ chối tệp không khớp MIME, cân nhắc quét mã độc và lưu ngoài web root; bổ sung test giả đuôi, giả MIME và vượt dung lượng.

### 2.3. Làm rõ CORS, CSRF và cách lưu JWT
Cần mô tả rõ frontend lưu và gửi token như thế nào. Nếu dùng Bearer token trong header, đánh giá rủi ro XSS và nơi lưu token; nếu frontend/backend khác origin, cấu hình CORS theo allowlist. Nếu dùng cookie, đánh giá lại CSRF và thuộc tính cookie.

### 2.4. Bổ sung kiểm thử tích hợp phân quyền
Các test hiện có là nền tảng tốt nhưng chưa đủ căn cứ kết luận mọi endpoint và ma trận quyền của sáu vai trò đều được kiểm thử tích hợp. Nên bổ sung test API 401/403, truy cập thiết bị/phòng ngoài phạm vi, điều chuyển trùng vị trí, thao tác ca đã khóa, tải tệp và audit; lập bảng vai trò × endpoint × kết quả mong đợi.

### 2.5. Làm rõ bằng chứng kiểm thử và khả năng tái lập
Báo cáo test nên nêu phiên bản môi trường, lệnh đã chạy, số test pass/fail/skip và giới hạn kiểm thử; tách test đơn vị, tích hợp và thủ công. Không ghi đạt cho bước chưa chạy trên môi trường tái lập. Nên có CI chạy backend/frontend từ clean checkout.

### 2.6. Đồng bộ trạng thái tài liệu
Duy trì nhất quán trạng thái tính năng giữa README, báo cáo, slide và tài liệu cập nhật; không mô tả 2FA, khấu hao tự động, email hoặc sao lưu từ xa là đã triển khai nếu README ghi chưa làm. Ghi rõ nền tảng thực tế đã kiểm thử.

## 3. Kết luận

Nhóm 10 có phạm vi nghiệp vụ phong phú, phân quyền backend, bảo vệ mật khẩu và dữ liệu định danh, lịch sử thao tác và cấu trúc mã nguồn/test tương đối đầy đủ. Các ưu tiên cải thiện là: (1) rate-limit bền vững hơn nếu chạy nhiều instance; (2) xác minh nội dung thực của tệp tải lên; (3) mô tả rõ JWT/CORS/CSRF; (4) bổ sung bằng chứng kiểm thử tích hợp cho ma trận quyền và các luồng nghiệp vụ quan trọng.

Đây là góp ý cải thiện dựa trên PR công khai, không phải kết luận hệ thống đã bị khai thác hoặc có sự cố bảo mật thực tế.

## 4. Tài liệu tham khảo

- [Pull Request #105 — Nhóm N10](https://github.com/fossbk-spec/ktpmud-project/pull/105)
- [README trong PR #105](https://github.com/fossbk-spec/ktpmud-project/blob/submit/quan_ly_thiet_bi_y_te-173820_n10/submissions/quan_ly_thiet_bi_y_te_173820_n10/README.md)
- [Security.java](https://github.com/fossbk-spec/ktpmud-project/blob/submit/quan_ly_thiet_bi_y_te-173820_n10/submissions/quan_ly_thiet_bi_y_te_173820_n10/src/backend/src/main/java/vn/toanhung/medical/Security.java)
- [DevicesController.java](https://github.com/fossbk-spec/ktpmud-project/blob/submit/quan_ly_thiet_bi_y_te-173820_n10/submissions/quan_ly_thiet_bi_y_te_173820_n10/src/backend/src/main/java/vn/toanhung/medical/DevicesController.java)
- [application.yml](https://github.com/fossbk-spec/ktpmud-project/blob/submit/quan_ly_thiet_bi_y_te-173820_n10/submissions/quan_ly_thiet_bi_y_te_173820_n10/src/backend/src/main/resources/application.yml)
- [LoginThrottleTest.java](https://github.com/fossbk-spec/ktpmud-project/blob/submit/quan_ly_thiet_bi_y_te-173820_n10/submissions/quan_ly_thiet_bi_y_te_173820_n10/src/backend/src/test/java/vn/toanhung/medical/LoginThrottleTest.java)
