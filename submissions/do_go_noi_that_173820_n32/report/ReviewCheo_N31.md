# Review chéo nhóm N31

- **Nhóm thực hiện:** N32 (`do_go_noi_that_173820_n32`).
- **Nhóm được review:** N31, Component Lab: website tra cứu, mua bán và quản lý linh kiện điện tử (CS-23 `linh_kien`).
- **Phân công:** N32 → N31, theo bảng phân công review chéo của giảng viên.
- **Bản được review:** PR #89 (https://github.com/fossbk-spec/ktpmud-project/pull/89), commit `f57fc90` ngày 20/12/2026,
  thư mục `submissions/linh_kien_173820_n31/`.
- **Phương pháp:** đọc mã nguồn (`src/server/`, `src/tests/`), schema SQL và tài liệu (`README.md`, `report/`). Nhóm
  không chạy lại bộ test hay bản triển khai trên Render. Đường dẫn và số dòng bên dưới tính trong thư mục bài nộp của N31.

## 1. Điểm mạnh

- **Bảo vệ phiên tốt.** Token phiên lưu dạng băm SHA-256 trong bảng `sessions`, nên lộ CSDL cũng không dùng lại được
  phiên. Cookie đặt `httpOnly` và `sameSite: strict` (`src/server/app.js:84-91`). Mật khẩu băm bằng scrypt kèm muối
  riêng và so sánh bằng `timingSafeEqual` (`src/server/security.js`).
- **Chống CSRF hai lớp.** Yêu cầu ghi phải mang header riêng và đến từ origin tin cậy (`src/server/app.js:28-44`); có
  test 26.
- **Toàn vẹn nghiệp vụ có chủ đích:**
  - chống đặt trùng bằng `UNIQUE(user_id, request_key)` kèm băm nội dung yêu cầu;
  - đơn chụp lại giá lúc đặt;
  - mỗi đơn chỉ có một phiếu xuất bán (unique index một phần `one_sale_per_order`);
  - tồn kho không âm (`CHECK (quantity >= 0)`).
- **Kiểm thử bám nghiệp vụ.** 31 test có tên mô tả đúng quy tắc: giữ hàng, hủy đơn, chuyển kho bảo toàn tổng, hoàn tác
  phiếu nhiều dòng, sao lưu rồi khôi phục vào CSDL sạch (test 28).
- **Hồ sơ đầy đủ và trung thực:**
  - có SRS, C4, ERD, OpenAPI, ma trận truy vết, video demo, `AI_USAGE.md`;
  - đã dùng mã thành viên ẩn danh;
  - README tự ghi rõ phần chưa làm (hiệu năng tải lớn, kiểm thử xâm nhập).

## 2. Vấn đề và đề xuất

| Mã | Vấn đề | Minh chứng | Mức | Đề xuất |
|---|---|---|---|---|
| R-01 | **Test tranh chấp không kiểm chứng được cơ chế khóa của bản chạy thật.** Test 20 (20 người tranh món cuối) chạy trên PGlite trong bộ nhớ, một kết nối trong một tiến trình, nên các giao dịch vốn đã chạy lần lượt. Test sẽ vẫn đạt nếu bỏ khóa. Đường PostgreSQL thật (pool nhiều kết nối, khóa advisory) không có test nào chạy qua. README cũng tự ghi điều này | `src/tests/business.test.js:40`, `:345-376`; `src/server/db.js:16-29`; `src/README.md:98` | Cao | Chạy bộ test với `DATABASE_URL` trỏ tới PostgreSQL thật. Thêm một test đối chứng: tắt khóa thì phải xảy ra bán vượt tồn. Có đối chứng mới chứng minh kết quả đúng là nhờ khóa |
| R-02 | **Mọi giao dịch, kể cả đọc, đi qua một khóa toàn cục.** Ở chế độ PostgreSQL, mỗi giao dịch đều lấy `pg_advisory_xact_lock(310031)`, kể cả `GET /api/state`. Hệ thống chỉ xử lý được một yêu cầu tại một thời điểm, và người xem danh mục phải chờ người đang chốt phiếu kho | `src/server/db.js:20`; `src/server/app.js:136-140` | Trung bình | Khóa theo dòng (`SELECT … FOR UPDATE` trên các sản phẩm liên quan, theo thứ tự id để tránh deadlock). Đọc không cần khóa |
| R-03 | **Dòng đơn, phiếu kho, giỏ, BOM lưu trong một cột JSONB.** `orders.lines`, `vouchers.lines`, `carts.lines`, `boms.lines` không đạt 1NF. `product_id` trong JSON không có khóa ngoại, nên CSDL không chặn được dòng đơn trỏ tới sản phẩm không tồn tại. Báo cáo doanh thu theo sản phẩm phải bung JSON | `src/server/schema.sql:8-11` | Trung bình | Tách bảng `order_lines`, `voucher_lines` có FK tới `products` và CHECK `quantity > 0`. Giữ JSONB cho phần thật sự linh hoạt (thông số kỹ thuật) |
| R-04 | **Lượng hàng đang giữ được tính bằng cách quét JSON của mọi đơn đang mở, cho từng sản phẩm.** Truy vấn danh mục chạy một subquery tương quan với `jsonb_array_elements` trên toàn bộ đơn `pending` và `confirmed`, cho mỗi sản phẩm, và không index nào dùng được. Thời gian tăng theo (số sản phẩm × số dòng đơn mở) | `src/server/service.js:45`, `:62` | Trung bình | Sau R-03, tính bằng `SUM` trên `order_lines` có index `(product_id)` theo trạng thái đơn, hoặc ghi lượng giữ vào sổ biến động. Đo bằng `EXPLAIN ANALYZE` với vài nghìn đơn để có số liệu cho mục "hiệu năng tải lớn" đang để trống |
| R-05 | **Giới hạn đăng nhập theo `req.ip` khi chạy sau proxy.** Ứng dụng không đặt `app.set("trust proxy", …)`. Khi chạy trên Render (sau proxy), `req.ip` là địa chỉ của proxy, nên mọi người dùng chung một bộ đếm 50 lần/15 phút: một người dò mật khẩu làm cả hệ thống bị chặn đăng ký và đăng nhập. Bộ đếm còn nằm trong bộ nhớ, khởi động lại là mất | `src/server/app.js:45-58`; README mục 1 (bản Render) | Trung bình | Đặt `trust proxy` đúng số tầng proxy của Render. Đếm theo cặp (email, IP) thay vì chỉ IP |
| R-06 | **Sổ biến động kho và nhật ký kiểm toán sửa xóa được.** Không có trigger hay quyền CSDL nào chặn `UPDATE`/`DELETE` trên `movements` và `audit`, nên lịch sử chỉ an toàn khi mã ứng dụng không có lỗi | `src/server/schema.sql:13-14` (không có trigger nào trong schema) | Thấp | Thêm trigger `BEFORE UPDATE OR DELETE` báo lỗi, hoặc thu hồi quyền `UPDATE`/`DELETE` của role ứng dụng trên hai bảng này |
| R-07 | **API dạng RPC, OpenAPI chưa phản ánh đúng.** Toàn bộ nghiệp vụ đi qua `POST /api/action/:action` (22 hành động) và `GET /api/state` (trả toàn bộ dữ liệu theo vai trò). Client không cache được theo tài nguyên, và `state` tải dư dữ liệu khi danh mục lớn. OpenAPI tách thành 27 URL nhưng máy chủ chỉ có 2 route nghiệp vụ, nên đặc tả và code có thể lệch nhau mà không test nào phát hiện | `src/server/app.js:136-147`; `report/OPENAPI.yaml` | Thấp | Ghi rõ lựa chọn RPC trong tài liệu. Nếu giữ RPC, thêm test so danh sách hành động trong `service.js` với OpenAPI. Tách `state` thành vài endpoint GET theo tài nguyên |
| R-08 | **Cấu hình triển khai chưa ghi rõ.** README không nói bản Render dùng PGlite hay PostgreSQL. Nếu dùng PGlite trên đĩa tạm của Render, dữ liệu mất mỗi lần deploy lại, và cơ chế sao lưu/khôi phục (test 28) không áp dụng cho bản công khai | `README.md` mục 1, 3; `src/README.md:90-98` | Thấp | Ghi rõ biến môi trường của bản Render: `DATABASE_URL`, `COOKIE_SECURE=1`, `APP_ORIGIN`, `HOST`. Nêu nơi lưu bản sao lưu |

## 3. Kết luận

Component Lab có nghiệp vụ kho và đơn hàng chặt chẽ. Phần bảo vệ phiên và chống CSRF được làm cẩn thận hơn mức thường
gặp ở đồ án. Bộ test mô tả đúng quy tắc nghiệp vụ.

Rủi ro lớn nhất là bằng chứng về truy cập đồng thời (R-01): test hiện tại chạy trên một kết nối duy nhất, nên chưa chứng
minh được hệ thống chống bán vượt tồn khi nhiều người dùng thật cùng truy cập. Ba việc nên làm trước:

1. Chạy lại bộ test trên PostgreSQL thật, kèm một test đối chứng (R-01).
2. Thay khóa toàn cục bằng khóa theo dòng (R-02).
3. Tách các cột `lines` thành bảng dòng có khóa ngoại (R-03); việc này đồng thời giải quyết R-04.

Các nhận xét dựa trên đọc mã và tài liệu ở commit nêu trên, chưa kiểm thử độc lập trên bản triển khai.

**Công cụ AI:** Claude Code (Anthropic) hỗ trợ đọc mã, tìm vị trí dòng làm minh chứng và soạn thảo. Nhóm N32 đã đối chiếu
từng nhận xét với mã nguồn trong PR #89 trước khi nộp.
