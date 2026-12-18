# Bảo mật, quyền riêng tư và AI
| Kiểm soát | Minh chứng / trạng thái |
|---|---|
| Xác thực | PBKDF2-SHA256 100.000 vòng, salt ngẫu nhiên, token hash trong DB; I01/I02 |
| Đăng nhập | Giới hạn thử theo IP/định danh; code review; chưa test ngưỡng 429 qua HTTP |
| Phân quyền | Actor lấy từ session; I03/I06/S03 xác nhận cô lập trại và quyền nhân viên |
| Dữ liệu | Validate kiểu/biên, từ chối âm tồn; S04; kiểm soát revision 409 I04 |
| CSRF | Kiểm tra Origin, sec-fetch-site, content-type; cookies HttpOnly/SameSite Strict; code review |
| Audit | I05 xác nhận log hành động; chưa có log tập trung/giám sát dài hạn |
| Secret chỉnh mẫu | Phát hiện mã mặc định trong source cũ; đã bỏ fallback ở API/client, yêu cầu secret >=16 ký tự; S01/S02 đạt. Chưa triển khai bản vá online |
| Preview UI-only | Cơ chế auth localStorage cũ lưu password; chỉ dành cho preview dữ liệu giả lập, không dùng khi triển khai thật. Cần loại bỏ hoặc thiết kế lại |
| Phụ thuộc | Chưa cài được dependency để audit/build; không tuyên bố không còn lỗ hổng |
| Thu thập dữ liệu | Chỉ tổng hợp khảo sát; không đưa tài khoản, dữ liệu người dùng, họ tên, MSSV hoặc ảnh nhận dạng vào gói công khai |

Rủi ro cần xử lý: editor dùng token dẫn xuất từ secret, cần cơ chế session ngẫu nhiên/expiry server và rate-limit; xoay secret triển khai trước khi mở editor; các mã/tài khoản lộ ở tài liệu cũ cần đổi; không công khai bản gốc. Không xác nhận bản deploy đã vá. Cần kiểm tra quyền với tài khoản giả lập và backup/restore riêng.

AI: không có bằng chứng mô hình AI chẩn đoán bệnh hoặc dự báo đã được kiểm thử. Cảnh báo theo quy tắc/ngưỡng, lịch chăm sóc; không thay thế bác sĩ thú y. Kế hoạch tính nhu cầu thức ăn dựa trên giả định, sai số/validation chưa xác định. Xem AI_USAGE.md.
