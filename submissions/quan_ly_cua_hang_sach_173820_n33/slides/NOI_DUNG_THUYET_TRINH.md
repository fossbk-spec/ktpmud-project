# NỘI DUNG THUYẾT TRÌNH – PINKBOOK MANAGER

**Đề tài:** Xây dựng hệ thống quản lý cửa hàng bán sách  
**Lớp:** 173820 · **Nhóm:** 33  
**GVHD:** TS. Hoàng Quang Huy

Tài liệu đồng bộ với [OUTLINE.md](OUTLINE.md) và báo cáo dự án. Số liệu khảo sát sử dụng thống nhất các biểu đồ thang 1–5 trong Phụ lục D.

## Slide 1 – Trang bìa
PinkBook Manager là hệ thống quản lý cửa hàng sách được nhóm xây dựng trong học phần Kỹ thuật phần mềm ứng dụng. Nhóm thực hiện gồm 173820_n33_tv1 và 173820_n33_tv2, lớp 173820, nhóm 33.

## Slide 2 – Bối cảnh và vấn đề
Cửa hàng sách cần quản lý đầu sách, thể loại, nhà cung cấp, khách hàng, đơn hàng, tồn kho và nhân viên. Khi thông tin được quản lý bằng sổ sách hoặc bảng tính rời rạc, việc tra cứu và tổng hợp mất thời gian, đồng thời có nguy cơ sai lệch dữ liệu. PinkBook Manager hướng tới tập trung các nghiệp vụ trên một hệ thống.

## Slide 3 – Mục tiêu và phạm vi MVP
Mục tiêu là xây dựng ứng dụng web hỗ trợ quản lý sách, nhập hàng, bán hàng, khách hàng/thành viên, nhân viên, ca làm, chấm công và thống kê. Đồng bộ nhiều chi nhánh, tích hợp máy quét mã vạch chuyên dụng và thanh toán trực tuyến là hướng phát triển, không trình bày như kết quả MVP đã nghiệm thu.

## Slide 4 – Khảo sát và yêu cầu hệ thống
Hai nhóm người dùng chính là chủ cửa hàng/quản lý và nhân viên. Yêu cầu được chia thành các nhóm quản lý sách, kho/nhập hàng, bán hàng/hóa đơn, khách hàng/thành viên, nhân viên/chấm công và thống kê. Yêu cầu phi chức năng tập trung vào bảo mật, toàn vẹn dữ liệu, khả năng sử dụng, hiệu năng và bảo trì.

## Slide 5 – Thiết kế và kiến trúc
Frontend sử dụng React và Vite. Backend sử dụng Node.js và Express để cung cấp REST API, xác thực, kiểm tra quyền và xử lý nghiệp vụ. Dữ liệu mặc định lưu bằng PGlite; hệ thống hỗ trợ cấu hình PostgreSQL qua DATABASE_URL. Luồng tổng quát: người dùng thao tác trên giao diện, frontend gửi yêu cầu đến API, backend xử lý rồi đọc/ghi cơ sở dữ liệu.

## Slide 6 – Cơ sở dữ liệu và API
Cơ sở dữ liệu chia thành các nhóm bảng tài khoản/phiên, sách/thể loại, kho/vị trí, đơn hàng, phiếu và biến động kho, ca làm và điểm khách hàng. API hỗ trợ đăng nhập, đăng xuất, lấy trạng thái ứng dụng, truy vấn ca làm và thực hiện các action như nhập kho, bán hàng, lưu khách hàng và chấm công.

## Slide 7 – Chức năng chính và giao diện
Các phân hệ chính gồm quản lý sách, nhập hàng/tồn kho, bán hàng/hóa đơn, khách hàng/thành viên, nhân viên, ca làm/chấm công và thống kê. Khi trình bày, nhóm sử dụng ảnh giao diện thực tế từ phiên bản demo và chỉ minh họa những chức năng đã kiểm tra.

## Slide 8 – Demo luồng nghiệp vụ
Nhóm trình diễn đăng nhập theo vai trò, tìm kiếm/chọn sách và thực hiện giao dịch. Sau giao dịch, kiểm tra hóa đơn, số lượng tồn kho và thông tin khách hàng/điểm tích lũy. Nếu demo nhập hàng, lập phiếu nhập và kiểm tra tồn kho sau khi xác nhận.

## Slide 9 – Kiểm thử và trạng thái chất lượng
Nhóm sử dụng Node.js Test Runner cho kiểm thử runtime và Vite để build frontend. Kịch bản tích hợp hiện có bao gồm đăng nhập, đăng ký/duyệt nhân viên, phân quyền, khách hàng, sách, nhập kho, bán hàng, ca làm và điểm tích lũy. Tài liệu kiểm thử phân biệt CI lịch sử với kết quả trên commit nộp cuối; lần kiểm thử gần nhất được báo cáo còn lỗi đối chiếu điểm tích lũy, vì vậy chỉ công bố PASS khi đã chạy lại và lưu log.

## Slide 10 – Kết quả khảo sát người dùng

Nhóm thu thập 13 phản hồi. Các biểu đồ trong báo cáo sử dụng thang điểm 1–5.

| Tiêu chí | Phân bố phản hồi theo mức 1→5 | Trung bình |
|---|---|---:|
| Dễ sử dụng và thao tác chức năng | 0, 0, 1, 8, 4 | 4,23/5 |
| Tốc độ tải trang và xử lý thao tác | 1, 1, 3, 5, 3 | 3,62/5 |
| Đánh giá tổng quát sản phẩm | 0, 1, 0, 6, 6 | 4,31/5 |
| Giao diện dễ nhìn, bố cục hợp lý | 0, 0, 0, 9, 4 | 4,31/5 |

Giao diện có 9/13 phản hồi ở mức 4 và 4/13 ở mức 5. Đánh giá tổng quát có 1/13 ở mức 2, 6/13 ở mức 4 và 6/13 ở mức 5. Tốc độ có điểm trung bình thấp nhất, đạt 3,62/5, do đó cần tiếp tục theo dõi và tối ưu. Mẫu khảo sát nhỏ nên chỉ mang tính tham khảo.

## Slide 11 – Phản hồi, hạn chế và hướng cải tiến
Phản hồi trực tiếp ghi nhận hệ thống hỗ trợ quản lý sách, nhập hàng, bán hàng, khách hàng thành viên, tích điểm, thống kê, chấm công và quản lý kệ sách. Các đề xuất gồm giảm thao tác nhập liệu thủ công, nghiên cứu tích hợp máy quét mã vạch/máy in hóa đơn và hoàn thiện tìm kiếm vị trí sách theo mã kệ, khu vực, thể loại. Nhóm cần tiếp tục mở rộng kiểm thử và hoàn thiện quy trình sao lưu/khôi phục.

## Slide 12 – Kết luận và tài liệu tham khảo
PinkBook Manager đã xây dựng MVP tập trung các nghiệp vụ cơ bản của cửa hàng sách và có tài liệu phân tích, thiết kế, mã nguồn, hướng dẫn sử dụng và kiểm thử. Nhóm tiếp tục hoàn thiện độ ổn định, kiểm thử và khả năng vận hành trước khi mở rộng.

- Website: https://pinkbook-manager-y6s4.onrender.com/
- Mã nguồn/hồ sơ: https://github.com/daohailinh10-code/ktpmud-project/tree/submit/quan_ly_cua_hang_sach_173820_n33/submissions/quan_ly_cua_hang_sach_173820_n33
- Video demo: https://drive.google.com/file/d/1UVahj_k3X556_hbujgJtjcTJxQke5k4p/view?usp=sharing
- Hướng dẫn sử dụng: https://docs.google.com/document/d/1VR33jNvNNc6B-4dYQPXoVerrHPAuqvfX/edit?usp=sharing
- Khảo sát: https://forms.gle/KiB4yzAJjXHqcG2j8
