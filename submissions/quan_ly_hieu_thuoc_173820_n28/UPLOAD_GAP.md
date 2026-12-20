# DANH SÁCH FILE CÒN THIẾU KHI ĐẨY HỒ SƠ N28

Nhánh: `feat/submit-quan-ly-hieu-thuoc-n28`  
Thư mục: `submissions/quan_ly_hieu_thuoc_173820_n28/`

## Đã có trên nhánh
- README.md, submission.json, AI_USAGE.md, pom.xml.
- Mã nguồn Java trong `src/main/java` và hai script SQL (đã xác nhận thư mục mã nguồn tồn tại; cần kiểm tra build/CI).
- `docs/01` đến `docs/08`, `docs/DECISIONS.md`, `docs/ERD.md`, `docs/ERD_v1.1.dot`.
- `report/Test_Report_v1.md`, `report/09_SECURITY_REVIEW.md`, `report/ReviewCheo_N10.md`, `report/KhaoSat_TongHop_AnDanh.csv`.

## Còn thiếu
- `report/BaoCao_DoAn_N28.docx` — báo cáo đồ án Word.
- `docs/ERD_v1.1.png` — ảnh ERD; hiện có nguồn Graphviz `.dot`, chưa có ảnh PNG.
- Slide bảo vệ: `slides/` hiện chỉ có `.gitkeep`, chưa có file trình chiếu.
- Các ảnh minh họa/screenshot được README nhắc đến cần đối chiếu; không kết luận đã có nếu chưa thấy trong nhánh.

## Ghi chú
Không tạo file giả hoặc file rỗng thay cho DOCX, PNG hay slide. Hai file DOCX/PNG phải được tải lên từ tệp gốc bằng GitHub web/Git client; slide cần nhóm cung cấp. Mã nguồn đã có thư mục trên nhánh nhưng vẫn cần chạy CI/build để xác nhận khả năng biên dịch.
