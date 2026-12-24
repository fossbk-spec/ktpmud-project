# Khai báo sử dụng AI — do_go_noi_that_173820_n32

Sản phẩm (Nội thất Khanh Vân) **không có mô-đun AI** hay mô hình học máy. Tra giá tiếng Việt, định giá hàng đặt riêng
và đọc kích thước đều là luật tất định, có test thường (xem `report/SECURITY_REPORT.md` mục 6). AI chỉ được dùng trong
quá trình phát triển, như dưới đây.

## 1. Công cụ và phạm vi

| Công cụ | Dùng cho | Không dùng cho |
|---|---|---|
| Claude Code (Anthropic) | Hỗ trợ viết mã bản 2 (backend FastAPI, frontend Vue, app di động Capacitor), test tự động, CI; rà soát bảo mật, đo hiệu năng; script bằng chứng CSDL (`ke_hoach_truy_van.py`, `dien_tap_khoi_phuc.py`, `vi_du_api.py`) và test `test_dong_thoi.py`, `test_khoi_phuc.py`; sinh ERD mức logic từ CSDL; soạn README, Test Report, báo cáo bằng chứng; hỗ trợ đọc mã cho review chéo N31 | Quyết định phạm vi nghiệp vụ, giá bán, quy trình của cửa hàng: lấy từ phỏng vấn chủ cửa hàng |
| Antigravity (Google) | Dựng prototype bản 1 (HTML tĩnh + máy chủ SQLite). Prototype không nằm trong `src/` của bài nộp | |
| Google Gemini | Phân tích yêu cầu, chuẩn hóa đặc tả Use Case | |

## 2. Cách nhóm kiểm chứng đầu ra của AI

- **Mã nguồn:** mọi thay đổi phải qua bộ test tự động. Bản nộp cuối: 242 test pytest đạt, 0 bỏ qua
  (`report/KetQua_KiemThu_v1.txt`), cùng 31 test vitest (Test Report v1). Người phụ trách từng phần đọc lại mã trước khi đưa vào.
- **Số liệu trong báo cáo:** không chép số do AI tự nêu. Mọi số đo do script trong `src/backend/scripts/` sinh ra.
  Phụ lục `PhuLuc_KeHoachTruyVan_v1.md`, `PhuLuc_DienTapKhoiPhuc_v1.md`, `ViDu_API_v1.md` là output nguyên văn của
  script; `vi_du_api.py` chỉ ghi file khi mọi mã HTTP khớp mong đợi.
- **Lỗi AI mắc và nhóm phát hiện được:**
  - **Khẳng định quá mức, bị test bác bỏ.** Bản nháp báo cáo khẳng định "mọi hàm ghi kho đều khóa dòng". Kiểm tra mã
    thì `nhap_tra_hang` không khóa, nên câu này đã được sửa. Một nhận định khác về điểm chờ khóa khi hai người cùng
    bán cũng sai: test cho thấy giao dịch thứ hai chờ ở bộ đếm mã đơn, không phải ở khóa dòng.
  - **Số đo EXPLAIN đầu tiên sai.** Kết quả lần đầu (66,8 ms cho 41 mặt hàng) do thống kê bảng còn cũ. Nhóm đo lại sau
    `VACUUM ANALYZE` và ghi các bẫy đo vào `BangChung_CSDL_v1.md` mục 4.
  - **Mô tả ERD sai.** Bản nháp ghi "bảng `nhat_ky` không có khóa ngoại". ERD sinh từ CSDL cho thấy bảng có FK tới
    `tai_khoan` và `thiet_bi`; chỉ cặp `thuc_the` + `thuc_the_id` là không có FK. Đã sửa.
- **Thiết kế:** biểu đồ lớp và tuần tự được đối chiếu với mã nguồn; ERD sinh tự động từ CSDL thật (`docs/ERD_CSDL.md`).

## 3. Dữ liệu đưa cho AI

- Không đưa dữ liệu cá nhân, mật khẩu thật hay khóa API thật cho công cụ AI.
- Dữ liệu mẫu (khách hàng, xưởng, số điện thoại, mã số thuế) là giả lập.
- File danh mục KiotViet của cửa hàng chỉ có tên hàng, giá, tồn. File này không nằm trong bài nộp.

## 4. Trách nhiệm

Nhóm chịu trách nhiệm toàn bộ nội dung bài nộp, kể cả phần có AI hỗ trợ. Thành viên phụ trách từng phần ghi ở README
mục 5 và 6.
