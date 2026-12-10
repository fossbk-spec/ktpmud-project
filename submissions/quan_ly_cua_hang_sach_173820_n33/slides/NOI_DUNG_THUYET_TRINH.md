# Nội dung thuyết trình – PinkBook Manager

> Bản Markdown tách nội dung theo từng trang từ slide PDF đã hiệu đính. Dùng để lưu trữ, tìm kiếm và rà soát; PDF vẫn là bản trình chiếu có bố cục và sơ đồ.

## Slide 2 – Trang bìa
- Xây dựng hệ thống quản lý cửa hàng bán sách
- Giảng viên hướng dẫn: TS. Hoàng Quang Huy
- Mã lớp: 173820 – Kỹ thuật phần mềm ứng dụng
- Nhóm 33: Đào Thị Hải Linh (202414217), Nguyễn Ngọc Bích (202413991)

## Slide 3 – Giới thiệu đề tài
- Thành viên
- Timeline
- Đặt vấn đề
- Thị trường

## Slide 4 – Thành viên
| Thành viên | MSSV | Phân công |
|---|---|---|
| Đào Thị Hải Linh | 202414217 | Thiết kế sản phẩm, slide, báo cáo, BA, FE |
| Nguyễn Ngọc Bích | 202413991 | Kiểm thử sản phẩm, slide, báo cáo, BE |

## Slide 5 – Timeline: Tiến độ thực hiện
- Khảo sát nghiệp vụ: xác định nhu cầu quản lý sách, nhập hàng, bán hàng, khách hàng và nhân viên.
- Phân tích – thiết kế: xác định tác nhân, yêu cầu chức năng, quy tắc nghiệp vụ và sơ đồ DFD/Use Case.
- Phát triển: xây dựng giao diện React, API Node.js/Express và cơ sở dữ liệu PGlite/PostgreSQL.
- Hoàn thiện: tích hợp các phân hệ, kiểm thử nghiệp vụ, sửa lỗi và chuẩn bị bản demo.
- Bàn giao: hoàn thiện báo cáo, slide, mã nguồn và hướng dẫn sử dụng.

## Slide 6 – Timeline: Kết quả theo giai đoạn
- Sản phẩm: ứng dụng PinkBook Manager với quản lý sách, nhập hàng – tồn kho, bán hàng – hóa đơn, khách hàng, nhân viên và thống kê.
- Bàn giao: tài liệu phân tích – thiết kế, mã nguồn và demo trực tuyến.
- Các chỉ tiêu hiệu năng và khả năng mở rộng tiếp tục được đánh giá khi nghiệm thu.
- Phân tích: yêu cầu và quy trình nghiệp vụ.
- Thiết kế: Use Case, DFD, dữ liệu và giao diện.
- Phát triển: frontend, backend và cơ sở dữ liệu.

## Slide 7 – Đặt vấn đề: Thực trạng
- Cửa hàng phải quản lý nhiều thông tin: sách, thể loại, nhà xuất bản, khách hàng, đơn hàng.
- Quản lý thủ công bằng giấy tờ gây mất thời gian.
- Khó tra cứu và kiểm soát dữ liệu.

## Slide 8 – Đặt vấn đề: Giải pháp
- Tin học hóa quy trình quản lý sách nhập – bán.
- Quản lý tập trung thông tin sách, khách hàng, đơn hàng và hóa đơn.
- Hỗ trợ tra cứu, cập nhật và tìm kiếm nhanh chóng.

## Slide 9 – Thị trường: Đối tượng khách hàng
- Cửa hàng/nhà sách có nhu cầu số hóa nghiệp vụ.
- Thư viện có nhu cầu quản lý tập trung tài liệu và hoạt động liên quan.

## Slide 10 – Thị trường: Nhu cầu
- Quản lý số lượng sách nhanh chóng, chính xác.
- Quản lý nhập – xuất – tồn kho.
- Quản lý doanh thu và hóa đơn.
- Quản lý thông tin khách hàng.

## Slide 11 – Thị trường: Quy mô và tiềm năng
- Nhu cầu sử dụng phần mềm quản lý tại cửa hàng/nhà sách.
- Xu hướng chuyển từ quản lý thủ công sang quản lý bằng phần mềm.

## Slide 12 – Thị trường: Cạnh tranh
- Trực tiếp: phần mềm quản lý nhà sách; hệ thống bán hàng có quản lý kho/sản phẩm; nền tảng POS bán lẻ.
- Gián tiếp: Excel/Google Sheets; sổ sách thủ công; phần mềm bán hàng phổ thông không chuyên về sách.

## Slide 13 – Thị trường: Định hướng tạo ưu thế
- Tối ưu chi phí cho khách hàng.
- Liên tục cập nhật tiện ích.
- Định hướng kết nối nhiều cửa hàng, thư viện trong tương lai.

## Slide 14 – Phân tích và thiết kế
- Phân tích.
- Thiết kế.

## Slide 15 – Phân tích: DFD mức ngữ cảnh
- Sơ đồ luồng dữ liệu mức ngữ cảnh của hệ thống.

## Slide 16 – Phân tích: Sơ đồ chức năng
- Sơ đồ phân rã các chức năng chính của PinkBook Manager.

## Slide 17 – Yêu cầu phi chức năng
- Bảo mật: xác thực người dùng, băm mật khẩu, kiểm tra quyền ở backend và bảo vệ yêu cầu ghi dữ liệu.
- Toàn vẹn dữ liệu: nghiệp vụ nhập/bán cập nhật tồn kho nhất quán; tránh ghi nhận dữ liệu dở dang khi có lỗi.
- Khả năng sử dụng: giao diện rõ ràng, thao tác theo phân hệ, hỗ trợ tra cứu và lọc.
- Hiệu năng: cần đo trên môi trường và dữ liệu kiểm thử xác định; không tự khẳng định ngưỡng chưa được benchmark.

## Slide 18 – Use Case tổng quát
- Các phân hệ: quản lý nhập hàng, sách, khách hàng, bán hàng, nhân viên và thống kê.
- Tác nhân: quản lý và nhân viên.

## Slide 19 – Use Case quản lý sách
- Sơ đồ Use Case quản lý sách.

## Slide 20 – Use Case quản lý khách hàng
- Sơ đồ Use Case quản lý khách hàng.

## Slide 21 – Use Case quản lý nhập hàng
- Sơ đồ Use Case quản lý nhập hàng.

## Slide 22 – Use Case quản lý bán hàng
- Sơ đồ Use Case quản lý bán hàng.

## Slide 23 – Use Case quản lý nhân viên
- Sơ đồ Use Case quản lý nhân viên.

## Slide 24 – Use Case thống kê
- Sơ đồ Use Case thống kê.

## Slide 25 – Thiết kế DFD mức 0
- Sơ đồ luồng dữ liệu mức 0 của hệ thống.

## Slide 26 – DFD mức 1: Quản lý sách
- Quy trình tiếp nhận, thêm mới, cập nhật, tra cứu và lưu trữ thông tin sách.

## Slide 27 – DFD mức 1: Quản lý bán hàng
- Quy trình tiếp nhận yêu cầu, chọn sách, tạo đơn, tính tiền, thanh toán và lưu hóa đơn.

## Slide 28 – DFD mức 1: Quản lý khách hàng
- Quy trình tiếp nhận, thêm/cập nhật, tra cứu khách hàng và quản lý thành viên/điểm.

## Slide 29 – DFD mức 1: Quản lý nhân viên
- Quy trình quản lý hồ sơ, tài khoản, phân quyền, lịch làm và chấm công.

## Slide 30 – DFD mức 1: Thống kê
- Quy trình tổng hợp dữ liệu bán hàng, doanh thu, kho, khách hàng và nhân viên.

## Slide 31 – Giao diện đăng nhập
- Hình ảnh giao diện đăng nhập hệ thống.

## Slide 32 – Giao diện trang chủ
- Hình ảnh trang chủ và khu vực điều hướng các phân hệ.

## Slide 33 – Giao diện quản lý sách
- Hình ảnh giao diện quản lý danh mục sách.

## Slide 34 – Giao diện nhập hàng và tồn kho
- Lập phiếu nhập hàng.
- Xem thông tin phiếu nhập hàng.

## Slide 35 – Giao diện bán hàng và hóa đơn
- Bán hàng cho khách lẻ.
- Bán hàng cho khách thành viên.

## Slide 36 – Giao diện khách hàng và thành viên
- Quản lý hồ sơ khách hàng và thông tin thành viên.

## Slide 37 – Giao diện quản lý nhân viên
- Quản lý thông tin và các chức năng nhân sự.

## Slide 38 – Công nghệ và phạm vi triển khai
- Phân hệ: quản lý sách/danh mục; nhập hàng, tồn kho, vị trí kệ; bán hàng, hóa đơn; khách hàng/thành viên; nhân viên, lịch làm – chấm công; thống kê.
- Phân quyền theo vai trò chủ cửa hàng và nhân viên; dữ liệu xử lý qua backend API.
- Công nghệ: React 19, Vite 8; Node.js, Express 5; PGlite/PostgreSQL.
- Định hướng chưa nghiệm thu: đa chi nhánh, thiết bị ngoại vi và benchmark tải lớn.

## Slide 39 – Tài liệu tham khảo
- Slide, bài giảng và tài liệu của TS. Hoàng Quang Huy.
- Tài liệu project tham khảo.
- KiotViet: https://www.kiotviet.vn/
- Công cụ AI hỗ trợ: ChatGPT, Gemini.
- Sản phẩm: https://pinkbook-manager-y6s4.onrender.com/
- Mã nguồn: https://github.com/daohailinh10-code/tao-web-quan-li

## Slide 40 – Kết thúc
- Thank you!
