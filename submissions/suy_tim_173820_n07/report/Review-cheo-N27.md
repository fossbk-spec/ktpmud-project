*NHÓM 7 / GÓP Ý NHÓM 27*

# Góp ý cho HFCARE

**Hệ thống hỗ trợ quản lý và đánh giá suy tim ở người cao tuổi**

Chào nhóm 27, nhóm mình đã trải nghiệm hệ thống HFCARE qua ba vai trò: Nhân viên y tế (Tiếp đón), Bác sĩ lâm sàng và Quản trị viên, cùng giao diện trên điện thoại. Dưới đây là những điểm nhóm mình ấn tượng và vài chi tiết nhỏ gợi ý nhóm bạn rà lại.

## Trải nghiệm theo vai trò

| Vai trò | Những điểm nhóm mình thấy hữu ích |
|---|---|
| **Nhân viên y tế<br>(Tiếp đón)** | Tra cứu linh hoạt theo họ tên, mã bệnh nhân, số CCCD hoặc mã bệnh viện (HIS). Mỗi lượt khám mới dùng biểu mẫu trống để tránh lấy nhầm số liệu lần trước; form “02. Sinh hiệu” tự tính BMI (29,91 kg/m², kèm nhãn “BMI ≥ 25 (gợi ý béo phì)”) và mức giảm HA tâm thu tư thế (6 mmHg). Hỗ trợ lưu nháp, rút lại lượt đã gửi trước khi bác sĩ nhận và gửi yêu cầu khóa hồ sơ khi nghi trùng. |
| **Bác sĩ lâm sàng** | Hàng chờ xếp lượt cũ nhất lên đầu, hiển thị sẵn sinh hiệu tóm tắt và tự làm mới mỗi 15 giây. Biểu mẫu 8 nhóm có thẻ cam báo số trường còn thiếu và cuộn thẳng tới câu hỏi; màn hình rà soát tách bạch rõ “Đã nhập” (69), “Chưa điền” (11) và “Đã chọn ‘Chưa rõ’” (0). Mục “07. Lão khoa” có thang Clinical Frailty Scale (1–9) kèm lưu ý không tự suy ra từ tuổi. Bốn bước M1–M4 lưu lịch sử từng lần chạy, cho bác sĩ tự chỉnh sửa kèm lý do, khóa bản đã xác nhận sang chỉ đọc và cho mở “Bản sửa mới” khi có thêm kết quả xét nghiệm sau đó. |
| **Quản trị viên** | Giao diện phân quyền 2 bước rất trực quan: đặt song song hai cột “Quyền được cấp” và “Quyền không được cấp” trước khi lưu. Có xử lý yêu cầu cấp lại mật khẩu, lọc/khóa/lưu trữ hàng loạt hồ sơ và duyệt yêu cầu từ nhân viên y tế. Quản lý biểu mẫu khóa bản đang dùng (v2.0), tạo bản nháp (v2.1), cho xem trước góc nhìn bác sĩ và so sánh chi tiết từng thay đổi nhỏ (dấu “?”) trước khi phát hành. Nhật ký hệ thống tra cứu rõ ràng và không lưu nội dung bệnh án chi tiết hay mật khẩu. |
| **Minh bạch AI<br>& Di động** | Nhãn “DỮ LIỆU GIẢ LẬP” và “AI MÔ PHỎNG” hiện cố định ở góc trên phải xuyên suốt sản phẩm. Ở M2 ghi rõ “Không quyết định xét nghiệm xâm lấn chỉ dựa trên tuổi” và không tự tạo y lệnh; ở M3 dùng đơn mẫu (không tự ghi vào đơn bệnh viện); ở M4 nêu rõ giới hạn bộ quy tắc chưa bao phủ mọi tương tác thuốc. Bản web trên điện thoại xếp dọc gọn gàng, dễ tra cứu dòng thời gian và chỉ số. |

## Hai điểm chính nên kiểm tra trước buổi bảo vệ

### 01. Tài khoản “Dược sĩ” đã có trong hệ thống nhưng chưa hiện trong bảng phân quyền

Ở màn hình “Quản lý tài khoản & Phạm vi quyền”, dòng thứ 5 có tài khoản `pharmacist_demo` (Bảo Ngọc, vai trò Dược sĩ, trạng thái Đang hoạt động) và ở “Tra cứu nhật ký hệ thống” cũng xuất hiện dòng nhật ký của tài khoản này. Tuy nhiên, bảng “Phân quyền theo vai trò” hiện chỉ có 3 cột là Quản trị viên (1 tài khoản), Bác sĩ (3 tài khoản) và Nhân viên y tế (2 tài khoản), chưa thấy cột Dược sĩ.

> **Gợi ý:** Nếu vai trò Dược sĩ đã được sử dụng, nhóm bạn có thể bổ sung thêm cột Dược sĩ vào bảng phân quyền để người quản trị đối chiếu đầy đủ. Nếu đây mới là vai trò chuẩn bị cho giai đoạn sau, chỉ cần ghi chú nhỏ “Vai trò dự kiến” hoặc tạm ẩn tài khoản demo này khi trình bày.

### 02. Chỉ số eGFR ở thẻ tóm tắt chưa gắn nhãn cảnh báo và bộ dữ liệu mẫu chưa khớp sinh lý

Trên màn hình “Lịch sử của bác Bình” (phần xét nghiệm trọng yếu), NT-proBNP (2224 pg/mL), BNP (404 pg/mL) và EF (32%) đều có nhãn màu cảnh báo (↑ Cao / ↓ Thấp). Tuy nhiên, ô eGFR đang hiển thị 22 mL/min/1.73m² lại chưa thấy nhãn cảnh báo dù đây là mức rất thấp. Ngoài ra, với bệnh nhân nam 72 tuổi và Creatinin 78 µmol/L (0,882 mg/dL), tính theo công thức CKD-EPI 2021 thì eGFR vào khoảng 91,3 mL/min/1.73m², chênh khá xa so với số 22 trong bộ dữ liệu sinh ngẫu nhiên.

> **Gợi ý:** Gắn thêm ngưỡng cảnh báo màu cho eGFR (và K⁺/Na⁺ nếu vượt ngưỡng) ở màn hình tóm tắt lịch sử bệnh nhân. Với nút sinh dữ liệu demo phục vụ buổi bảo vệ, có thể cố định sẵn vài kịch bản khớp sinh lý (ví dụ suy thận thật hoặc chức năng thận bình thường) để phần demo M3/M4 thuyết phục hơn.

---

*HFCARE / GÓP Ý BỔ SUNG*

## Dữ liệu minh họa, trải nghiệm chuyển trang và hiển thị tóm tắt

### 03. Tên bệnh nhân mẫu trên slide mở đầu và kết thúc chưa khớp với video

Trên slide giới thiệu (00:00) và slide kết thúc (04:33), ảnh minh họa giao diện máy tính lẫn điện thoại đều ghi “BN-00004 - Lê Văn Sinh”, trong khi xuyên suốt phần quay thực tế hệ thống (và ảnh màn hình điện thoại ở 03:16) hồ sơ bác Bình đều là “BN-00004 - Lê Văn Bình”.

> **Gợi ý:** Đây chỉ là chi tiết nhỏ khi làm slide minh họa, nhóm bạn cập nhật lại ảnh chụp trên slide mở đầu/kết thúc về đúng tên “Lê Văn Bình” cho đồng nhất với câu chuyện “Theo chân bác Bình”.

### 04. Khoảng trắng chờ tải dữ liệu và thứ tự các trường xem trước sau khi chốt

Ngay sau khi bác sĩ bấm “Nhận” một lượt khám mới hoặc mở hồ sơ bệnh nhân từ danh sách “Bệnh nhân của tôi”, giao diện thoáng hiện một vùng trắng lớn kèm dòng chữ nhỏ “Đang tải lượt khám...” / “Đang tải...” trước khi nạp xong dữ liệu. Khi xem “Kết quả lượt khám” đã khóa, mục “Tóm tắt các giá trị đã ghi nhận (46)” mới hiện 8 ô đầu (bắt đầu từ HA tâm thu đứng) và ẩn 38 ô còn lại sau nút “Xem thêm (38)”.

> **Gợi ý:** Thêm khung chờ (skeleton loader) hoặc vòng xoay nhỏ ở giữa màn hình để cảm giác chuyển trang mượt hơn. Ở 8 ô xem nhanh của phần tóm tắt sau khi chốt, có thể ưu tiên đưa các thông tin quan trọng như ICD chính, ICD phụ, phân loại suy tim, phòng khám và sinh hiệu chính lên trên cùng để bác sĩ quét nhanh.

### 05. Nhắc lại giới hạn mô phỏng ở thẻ M4 tóm tắt và làm rõ phạm vi người dùng nội bộ

Ở màn hình chạy M4, hệ thống cảnh báo rất rõ rằng bộ quy tắc chưa bao phủ mọi tương tác thuốc. Tuy nhiên, khi đưa sang thẻ “Lịch sử của bác Bình” (phần “Cảnh báo an toàn thuốc M4 còn hiệu lực”), hệ thống hiện gọn dòng “Không có cảnh báo an toàn thuốc nào còn hiệu lực” mà không nhắc kèm tính chất mô phỏng. Đồng thời, màn hình đăng nhập ghi rõ dành cho Bác sĩ, Nhân viên y tế và Quản trị viên — hiện chưa có cổng riêng cho bệnh nhân.

> **Gợi ý:** Có thể gắn nhãn nhỏ “Mô phỏng · tham khảo” ngay cạnh dòng kết luận M4 ở trang tóm tắt để bác sĩ không chủ quan khi đọc lướt. Về việc chưa có cổng bệnh nhân, nhóm bạn chỉ cần nêu rõ trong slide bảo vệ đây là phạm vi thiết kế ưu tiên cho quy trình nội bộ bệnh viện (tiếp đón → khám → quản trị) để hội đồng đánh giá đúng mục tiêu đề tài.

## Bốn tình huống nhóm bạn có thể thử lại

| Tình huống | Kết quả mong đợi |
|---|---|
| **Phân quyền cho Dược sĩ** | Mở bảng “Phân quyền theo vai trò” và đối chiếu với danh sách tài khoản: vai trò Dược sĩ (`pharmacist_demo`) được hiển thị rõ ràng hoặc gắn nhãn vai trò dự kiến nhất quán. |
| **Ngưỡng cảnh báo xét nghiệm** | Nhập thử eGFR thấp (ví dụ 22 mL/min/1.73m²) hoặc K⁺ vượt ngưỡng; thẻ tóm tắt trên trang “Lịch sử bệnh nhân” hiển thị nhãn màu cảnh báo tương ứng như EF, BNP và NT-proBNP. |
| **Dữ liệu demo khớp sinh lý** | Bấm “Sinh dữ liệu demo” ở bước M2/M3 rồi kiểm tra Creatinin và eGFR có tương quan hợp lý theo tuổi/giới của bệnh nhân mẫu; kiểm tra thông báo M4 có kèm nhắc “mô phỏng · tham khảo”. |
| **Bản sửa sau khi chốt** | Mở một lượt đã xác nhận (“Bản sửa #1”), tạo “Bản sửa mới” bổ sung kết quả xét nghiệm muộn và kiểm tra cả dòng thời gian, tóm tắt mới nhất lẫn nhật ký hệ thống đều lưu đầy đủ hai phiên bản. |
