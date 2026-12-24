# TEST REPORT — CampusShelf: Hệ thống trao đổi tài liệu học tập sinh viên

## 1. Thông tin chung

| **Thuộc tính** | **Nội dung** |
|---|---|
| Dự án | CampusShelf — Hệ thống trao đổi tài liệu học tập sinh viên |
| Nhóm / lớp | Nhóm N26 — Lớp 173820 |
| Phiên bản được kiểm thử | Mã nguồn tại `submissions/trao_doi_tai_lieu_hoc_tap_173820_n26/src` trên repository `ktpmud-project` |
| Ngày kiểm thử | 30/11/2026 |
| Hình thức kiểm thử | Kiểm thử tự động hộp đen các chức năng ở tầng API |
| Công cụ kiểm thử | Bộ chạy test có sẵn của Node.js (`node --test`) |
| Lệnh chạy | `npm test` |
| Tệp test | `src/test/api.test.js` — 35 test case |

## 2. Mục tiêu kiểm thử

- Kiểm tra các luồng API chính của CampusShelf: tài khoản, tài liệu, nhu cầu tìm tài liệu, trao đổi, hẹn gặp, chat, thông báo, đánh giá và quản trị.
- Kiểm tra cách hệ thống xử lý dữ liệu đầu vào không hợp lệ, yêu cầu trùng lặp và tài nguyên không tồn tại.
- Kiểm tra các trường hợp xác thực, phân quyền và sử dụng token sau khi đăng xuất hoặc tài khoản bị khóa.
- Ghi nhận kết quả thực tế của từng test case và xác định phạm vi chưa được kiểm thử trong phiên bản v1.

## 3. Phạm vi kiểm thử

### 3.1. Các nhóm chức năng được kiểm thử

1. Kiểm tra sức khỏe hệ thống, đăng ký, đăng nhập, đăng xuất và hồ sơ cá nhân.
2. Đăng, tìm kiếm, lọc, sắp xếp, sửa, ẩn/hiện và xóa tài liệu.
3. Đăng nhu cầu tìm tài liệu và gợi ý tài liệu theo đề cương.
4. Gửi, chấp nhận, từ chối, hủy và hoàn tất yêu cầu trao đổi; hẹn gặp.
5. Chat 1–1, tin nhắn chưa đọc, thông báo và kết nối SSE.
6. Đánh giá sau trao đổi.
7. Báo cáo vi phạm, gỡ/khôi phục tin và quản trị tài khoản.
8. Xử lý API không tồn tại và kiểm tra phản hồi của trang chủ.

### 3.2. Các nội dung ngoài phạm vi kiểm thử

- Giao diện `public/`: chưa có kiểm thử tự động hoặc kiểm thử thủ công theo kịch bản trong báo cáo này.
- Nhận diện ảnh bìa và trích từ khóa bằng AI thật: chỉ kiểm tra trường hợp chưa cấu hình khóa Gemini; chưa đánh giá chất lượng đầu ra AI.
- Kiểm thử hiệu năng, tải lớn và độ phủ mã.
- Kiểm thử bảo mật chuyên sâu; nội dung này thuộc báo cáo bảo mật riêng dự kiến nộp ngày 7/12.
- Gửi email xác thực thật: tính năng đang tắt theo cấu hình kiểm thử.
- Đánh giá độ bền dữ liệu trên môi trường Render miễn phí.

### 3.3. Môi trường và dữ liệu kiểm thử

| **Thành phần** | **Giá trị** |
|---|---|
| Hệ điều hành | Windows, máy thành viên nhóm |
| Node.js | v24.22.1; dự án yêu cầu tối thiểu Node.js 20 |
| Framework / thư viện | Express ^4.21.2, better-sqlite3 ^12.10.0, multer ^1.4.5-lts.1, dotenv ^18.0.10 theo `package.json` |
| Công cụ chạy test | `node --test`, tích hợp sẵn trong Node.js |
| Máy chủ kiểm thử | Mỗi lần chạy tự khởi động máy chủ thật trên cổng ngẫu nhiên, gọi API bằng `fetch`, sau đó tắt máy chủ |
| Dữ liệu | Tài khoản `*.test@example.com`, tài liệu và tin nhắn tổng hợp do bộ test tạo |
| CSDL và ảnh tải lên | Thư mục tạm thông qua `DB_PATH` và `UPLOAD_DIR`; không ghi đè dữ liệu thật |
| Cấu hình riêng cho test | `EMAIL_VERIFICATION=off`, `GEMINI_API_KEY` để trống, `DEMO_MODE=true`, `ALLOWED_EMAIL_DOMAINS=*`; `REG_LIMIT` tăng lên 1000 chỉ trong lúc test |

Toàn bộ dữ liệu được bộ test tạo trong CSDL tạm; báo cáo nguồn ghi nhận không sử dụng thông tin người thật.

## 4. Các trường hợp kiểm thử chức năng

**Quy ước trạng thái:**

- `Pass`: kết quả thực tế khớp kết quả mong đợi.
- `Fail`: kết quả thực tế không khớp kết quả mong đợi.
- `Chưa chạy`: test case chưa được thực thi.

Kiểm thử hộp đen tự động sử dụng phân vùng tương đương, phân tích giá trị biên, đoán lỗi và kiểm tra phân quyền. Các trường hợp được thử gồm dữ liệu hợp lệ/không hợp lệ, giá trị biên, yêu cầu trùng, tài nguyên không tồn tại, truy cập trái quyền và token đã đăng xuất hoặc tài khoản bị khóa.

Bằng chứng kết quả chạy `npm test` dự kiến được lưu tại `report/evidence/`; cần xác nhận thư mục này có đủ ảnh thực tế trước khi nộp.

### 4.1 Hệ thống, đăng ký, đăng nhập và hồ sơ

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-01 | Kiểm tra tình trạng hệ thống qua `/api/health` | Hệ thống hoạt động và trường `ok` có giá trị true | Đúng như kết quả mong đợi | Pass |
| TC-02 | Đăng ký với tên 1 ký tự; email sai định dạng; mật khẩu 3 ký tự;| Cả 3 trường hợp đều bị từ chối | Đúng như kết quả mong đợi | Pass |
| TC-03 | Đăng ký, rồi đăng nhập đúng; đăng nhập sai mật khẩu; đăng ký lại cùng email | Đăng nhập đúng trả về token; mật khẩu sai bị từ chối; email đã đăng ký không được tạo lại | Đúng như kết quả mong đợi | Pass |
| TC-04 | Đăng nhập sai mật khẩu liên tiếp (tối đa 15 lần) với cùng một email | Sau một số lần đăng nhập sai, hệ thống chặn các lần thử tiếp theo | Đúng như kết quả mong đợi | Pass |
| TC-05 | Đăng xuất bằng token hợp lệ, rồi dùng lại token đó | Đăng xuất thành công; token cũ không còn sử dụng được khi gọi `/api/me` | Đúng như kết quả mong đợi | Pass |
| TC-06 | Gọi `GET /api/me` không kèm token(kiểm tra xem người chưa đăng nhập có xem được hồ sơ cá nhân hay không) | Yêu cầu bị từ chối do chưa đăng nhập | Đúng như kết quả mong đợi | Pass |
| TC-07 | Cập nhật hồ sơ (tên, khoa, SĐT, ẩn SĐT); thử SĐT sai, tên 1 ký tự, mã sinh viên sai | Dữ liệu hợp lệ được lưu; dữ liệu sai bị từ chối và hồ sơ không bị hỏng | Đúng như kết quả mong đợi | Pass |
| TC-08 | Đổi mật khẩu: sai mật khẩu cũ; mật khẩu mới ngắn; đổi đúng; rồi đăng nhập bằng mật khẩu cũ và mới | Hai trường hợp sai bị từ chối; đổi mật khẩu đúng thành công và phiên hiện tại được giữ; mật khẩu cũ không đăng nhập được, mật khẩu mới đăng nhập được | Đúng như kết quả mong đợi | Pass |

### 4.2 Tài liệu: đăng, tìm kiếm, sửa, ẩn, xóa

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-09 | Đăng tài liệu hợp lệ rồi tìm theo tên; đăng tài liệu thiếu tên | Tài liệu được đăng và tìm thấy; trường hợp thiếu tên bị từ chối | Đúng như kết quả mong đợi | Pass |
| TC-10 | Đăng tài liệu với loại, tình trạng, hình thức không hợp lệ; giá âm; giá vượt mức; không có token | Dữ liệu không hợp lệ bị từ chối; yêu cầu không đăng nhập bị từ chối | Đúng như kết quả mong đợi | Pass |
| TC-11 | Tạo 3 tài liệu cùng môn (2 "Bán", 1 "Tặng" nhập giá 999) rồi lọc theo hình thức, giá tối đa, loại, tình trạng, điểm hẹn, sắp xếp giá tăng dần | Mỗi bộ lọc ra đúng tài liệu; tài liệu "Tặng" có giá 0; thứ tự giá không giảm | Đúng như kết quả mong đợi | Pass |
| TC-12 | Sắp xếp theo khoảng cách (`sort=near`) với tọa độ gần điểm hẹn "Cổng Parabol" | Mỗi kết quả có `distance`; khoảng cách tăng dần, tài liệu gần nhất đứng đầu | Đúng như kết quả mong đợi | Pass |
| TC-13 | Chủ bài ẩn tài liệu; người lạ, người chưa đăng nhập, chủ bài xem chi tiết; `mine=1` có và không có token; id không tồn tại; hiện lại | Người lạ không xem được tài liệu đã ẩn; chủ bài xem được; `mine=1` yêu cầu đăng nhập; ID không tồn tại không được tìm thấy; hiện lại thì xem được | Đúng như kết quả mong đợi | Pass |
| TC-14 | Người khác sửa và xóa bài của chủ; chủ sửa, ẩn, xóa; sửa sau khi xóa | Người khác không được sửa/xóa; chủ bài sửa được; bài ẩn không hiện công khai; xóa thành công; không thể sửa sau khi đã xóa | Đúng như kết quả mong đợi | Pass |

### 4.3 Nhu cầu tìm tài liệu và gợi ý theo đề cương

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-15 | Đăng nhu cầu (tiêu đề trống, rồi hợp lệ); liệt kê; người khác đóng hộ; trạng thái sai; id không tồn tại; người khác đăng đúng tài liệu đang tìm; chủ nhu cầu đóng | Tiêu đề trống bị từ chối; người khác không được đóng nhu cầu; trạng thái sai bị từ chối; ID không tồn tại không được tìm thấy; chủ nhu cầu nhận thông báo; đóng xong nhu cầu biến khỏi danh sách | Đúng như kết quả mong đợi | Pass |
| TC-16 | Gợi ý theo đề cương khi không có khóa AI (văn bản 2 ký tự, rồi văn bản khớp một tài liệu); gọi nhận diện ảnh bìa có và không có token | Văn bản quá ngắn bị từ chối; văn bản hợp lệ trả `ai` là false và có tài liệu khớp; nhận diện ảnh bìa không khả dụng khi chưa cấu hình khóa; yêu cầu không đăng nhập bị từ chối | Đúng như kết quả mong đợi | Pass |

### 4.4 Yêu cầu trao đổi và hẹn gặp

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-17 | Luồng chính: chủ tự gửi yêu cầu cho bài của mình; người nhận gửi; gửi trùng; người nhận tự chấp nhận; chủ chấp nhận rồi hoàn tất | Không thể tự gửi yêu cầu cho tài liệu của mình; yêu cầu đầu tiên được tạo; yêu cầu trùng bị từ chối; người nhận không thể tự chấp nhận; chấp nhận và hoàn tất thành công | Đúng như kết quả mong đợi | Pass |
| TC-18 | Gửi yêu cầu cho tài liệu không tồn tại và tài liệu đã ẩn; trạng thái sai; người ngoài xử lý; hoàn tất khi chưa chấp nhận; xem danh sách yêu cầu | Tài liệu không tồn tại không được tìm thấy; tài liệu đã ẩn không nhận yêu cầu; trạng thái sai bị từ chối; người ngoài không xử lý được; chưa thể hoàn tất khi chưa chấp nhận; danh sách có yêu cầu ở trạng thái "Chờ phản hồi" | Đúng như kết quả mong đợi | Pass |
| TC-19 | Chủ từ chối yêu cầu rồi cố chấp nhận lại; chủ hủy hộ; người gửi hủy khi còn chờ | Từ chối thành công, không thể xử lý lại; chủ không được hủy thay người gửi; người gửi hủy yêu cầu thành công | Đúng như kết quả mong đợi | Pass |
| TC-20 | Hai người cùng xin một tài liệu; chủ chấp nhận và hoàn tất yêu cầu của người thứ nhất; người thứ ba xin thêm | Tài liệu chuyển thành "Đã trao đổi"; yêu cầu của người thứ hai tự chuyển "Đã từ chối"; yêu cầu mới bị từ chối | Đúng như kết quả mong đợi | Pass |
| TC-21 | Người nhận đặt SĐT và bỏ ẩn; chủ xem danh sách trước và sau khi chấp nhận; sau đó người nhận bật ẩn lại | SĐT chỉ hiện cho đối phương sau khi chấp nhận và khi không ẩn; bật ẩn thì mất | Đúng như kết quả mong đợi | Pass |
| TC-22 | Hẹn gặp: đề xuất khi chưa chấp nhận; sau chấp nhận thử thời gian sai, quá khứ, địa điểm 1 ký tự, người ngoài; đề xuất hợp lệ; người đề xuất tự xác nhận; bên kia xác nhận, xác nhận lại, hủy | Chưa thể hẹn gặp trước khi chấp nhận; dữ liệu sai bị từ chối; người ngoài không thao tác được; người đề xuất không thể tự xác nhận; bên còn lại xác nhận thành công; không thể xác nhận lại; hủy lịch đã xác nhận thành công nhưng không thể hủy lần hai | Đúng như kết quả mong đợi | Pass |

### 4.5 Chat và thông báo

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-23 | Mở hội thoại từ yêu cầu; gửi tin nhắn; gửi tin trống; bên kia đọc; người ngoài đọc | Tin nhắn được gửi; tin trống bị từ chối; bên kia đọc được nội dung; người ngoài không truy cập được hội thoại | Đúng như kết quả mong đợi | Pass |
| TC-24 | Mở hội thoại từ tài liệu của chính mình và tài liệu không tồn tại; gửi 2 tin; xem số tin chưa đọc; mở hội thoại | Không thể tự nhắn cho chính mình; tài liệu không tồn tại không mở được hội thoại; số tin chưa đọc bằng 2 và có tin cuối; sau khi mở hội thoại số tin chưa đọc còn 0 | Đúng như kết quả mong đợi | Pass |
| TC-25 | Gửi yêu cầu trao đổi rồi xem thông báo của chủ; bấm "đọc tất cả"; gọi thông báo không token | Chủ có thông báo chưa đọc; sau thao tác "đọc tất cả" số thông báo chưa đọc còn 0; yêu cầu chưa đăng nhập bị từ chối | Đúng như kết quả mong đợi | Pass |
| TC-26 | Mở kênh SSE `/api/stream` với token sai và token đúng | Token sai bị từ chối; token đúng mở được kết nối sự kiện với kiểu nội dung `text/event-stream` | Đúng như kết quả mong đợi | Pass |

### 4.6 Đánh giá

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-27 | Đánh giá khi chưa hoàn tất; sau hoàn tất đánh giá 6 sao, 4 sao, rồi 5 sao lần hai | Chưa thể đánh giá khi trao đổi chưa hoàn tất; mức 6 sao bị từ chối; đánh giá 4 sao được ghi nhận, điểm uy tín là 4 với 1 lượt; không thể đánh giá lần hai | Đúng như kết quả mong đợi | Pass |
| TC-28 | Xem trang đánh giá công khai của người dùng tồn tại và không tồn tại | Trang người dùng tồn tại hiển thị danh sách đánh giá; ID không tồn tại không tìm thấy | Đúng như kết quả mong đợi | Pass |

### 4.7 Báo cáo vi phạm và quản trị

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-29 | Sinh viên thường và quản trị viên gọi `GET /api/admin/users` | Sinh viên không có quyền xem danh sách quản trị; quản trị viên xem được danh sách | Đúng như kết quả mong đợi | Pass |
| TC-30 | Báo cáo bài vi phạm (lý do trống, rồi hợp lệ, rồi báo trùng); sinh viên xử lý; admin gỡ bài; admin xử lý lại | Lý do trống bị từ chối; báo cáo trùng bị từ chối; sinh viên không được xử lý báo cáo; quản trị viên gỡ bài thành công và bài biến khỏi danh sách; không thể xử lý lần hai | Đúng như kết quả mong đợi | Pass |
| TC-31 | Báo cáo bài không tồn tại; báo cáo chung không gắn bài; admin dùng thao tác "gỡ bài" cho báo cáo không gắn bài, thao tác không hợp lệ, id không tồn tại, "đã xử lý" hai lần | Bài không tồn tại không tìm thấy; báo cáo chung không gắn bài được tạo; không thể gỡ bài khi báo cáo không gắn bài; thao tác sai bị từ chối; ID không tồn tại không tìm thấy; xử lý lần đầu thành công, lần hai bị từ chối | Đúng như kết quả mong đợi | Pass |
| TC-32 | Admin gỡ tài liệu, chủ bài thử sửa, rồi khôi phục; người không phải admin và trạng thái sai | Người không phải quản trị viên không được thao tác; trạng thái sai bị từ chối; quản trị viên gỡ thành công và bài biến mất; chủ không sửa được bài đã bị gỡ; khôi phục thì bài hiện lại | Đúng như kết quả mong đợi | Pass |
| TC-33 | Admin khóa tài khoản; dùng token cũ; đăng nhập; mở khóa; đăng nhập lại | Khóa tài khoản thành công; token cũ không còn sử dụng được; tài khoản đang khóa không đăng nhập được; mở khóa thành công và đăng nhập lại được | Đúng như kết quả mong đợi | Pass |
| TC-34 | Xem tổng quan quản trị (không token, sinh viên, admin); khóa chính mình, admin khác, người không tồn tại; trạng thái khóa sai | Yêu cầu chưa đăng nhập bị từ chối; sinh viên không có quyền xem; quản trị viên xem được số liệu và danh sách báo cáo; không thể tự khóa tài khoản; không được khóa quản trị viên khác; ID không tồn tại không tìm thấy; trạng thái sai bị từ chối | Đúng như kết quả mong đợi | Pass |

### 4.8 Tiện ích

| ID | Kịch bản và dữ liệu | Kết quả mong đợi | Thực tế | Trạng thái |
|---|---|---|---|---|
| TC-35 | Gọi API không tồn tại; mở trang chủ `/` | Đường dẫn chức năng không tồn tại trả thông báo lỗi dạng JSON; trang chủ hiển thị HTML và có thiết lập `X-Content-Type-Options: nosniff` | Đúng như kết quả mong đợi | Pass |

## 5. Kiểm thử các yêu cầu phi chức năng

Báo cáo v1 chủ yếu kiểm thử hành vi của các chức năng ở tầng API. Các kết quả dưới đây chỉ phản ánh những tiêu chí đã được kiểm tra trong 35 test case; không thay thế cho kiểm thử hiệu năng hoặc kiểm thử bảo mật chuyên sâu.

| **NFR ID** | **Tiêu chí** | **Cách kiểm chứng** | **Bằng chứng / kết quả hiện có** |
|---|---|---|---|
| NFR-01 | Xác thực API | Gọi API yêu cầu đăng nhập khi không có token hoặc dùng token sai | TC-05, TC-06 và các test liên quan xác nhận phản hồi theo mong đợi |
| NFR-02 | Phân quyền tài nguyên | Thử để người khác sửa/xóa tài liệu hoặc xử lý yêu cầu không thuộc quyền | TC-13, TC-14, TC-18, TC-29 đến TC-34 có kết quả Pass theo báo cáo |
| NFR-03 | Kiểm tra dữ liệu đầu vào | Gửi dữ liệu sai định dạng, thiếu trường, giá trị ngoài phạm vi hoặc trạng thái không hợp lệ | Được kiểm tra trong TC-02, TC-07, TC-10, TC-15, TC-16, TC-22, TC-27 và các test liên quan |
| NFR-04 | Giới hạn đăng nhập sai | Thử đăng nhập sai nhiều lần với cùng email | TC-04 ghi nhận hệ thống chặn các lần đăng nhập sai liên tiếp theo mong đợi |
| NFR-05 | Xử lý token sau đăng xuất / khóa tài khoản | Dùng lại token sau khi đăng xuất hoặc sau khi tài khoản bị khóa | TC-05 và TC-33 Pass theo báo cáo |
| NFR-06 | Bảo vệ thông tin SĐT | Kiểm tra trạng thái ẩn SĐT và thời điểm đối phương được xem | TC-21 Pass theo báo cáo; chưa thay thế cho đánh giá bảo mật chuyên sâu |
| NFR-07 | Header phản hồi cơ bản | Gọi trang chủ và kiểm tra header `X-Content-Type-Options` | TC-35 ghi nhận header `nosniff` theo mong đợi |
| NFR-08 | Hiệu năng và tải lớn | Đo thời gian phản hồi, thử dữ liệu lớn hoặc nhiều người dùng đồng thời | Chưa kiểm thử trong v1; chưa có số liệu đo |
| NFR-09 | Bảo mật chuyên sâu | Rà soát các rủi ro về token, lưu trữ phía trình duyệt và cách truyền token qua SSE | Chưa hoàn thành trong Test Report v1; dự kiến đánh giá ở báo cáo bảo mật riêng |
| NFR-10 | Độ tin cậy dữ liệu trên Render | Kiểm tra việc lưu giữ CSDL và ảnh sau khi dịch vụ khởi động lại | Chưa kiểm thử; báo cáo ghi nhận có rủi ro mất dữ liệu trên gói Render miễn phí |

## 6. Kết quả khảo sát người dùng bản demo

Báo cáo nguồn không cung cấp dữ liệu khảo sát người dùng bản demo, số lượng người tham gia hoặc kết quả tổng hợp phản hồi. Vì vậy, mục này **chưa có dữ liệu để báo cáo** và không đưa ra tỷ lệ hoặc kết luận khảo sát.

Việc kiểm thử API tự động trong mục 4 không được xem là khảo sát trải nghiệm người dùng.

## 7. Minh chứng demo được trình bày

Các minh chứng được ghi nhận trong báo cáo gồm:

- Bộ test API tại `src/test/api.test.js`.
- Lệnh chạy kiểm thử: `npm test`.
- Kết quả tổng hợp 35 test case ở mục 4 và mục 5 của báo cáo này.
- Thư mục dự kiến lưu ảnh kết quả chạy test: `report/evidence/`.

Báo cáo v1 kiểm tra API, không chứng minh rằng giao diện đã được kiểm thử thủ công hoặc kiểm thử tự động. Trước khi nộp, nhóm cần xác nhận ảnh bằng chứng thực sự có trong `report/evidence/` và khớp với lần chạy được báo cáo.

## 8. Vấn đề cần khắc phục và kiểm thử lại

### 8.1. Lỗi được ghi nhận trong lần chạy v1

Không có lỗi sản phẩm nào được ghi nhận trong lần chạy v1: 35 test case đều cho kết quả đúng như mong đợi. Trong quá trình xây dựng bộ test, nhóm ghi nhận hai lỗi thuộc script kiểm thử và đã sửa:

| **Mã** | **Mô tả** | **Nguyên nhân** | **Mức** | **Trạng thái** |
|---|---|---|---|---|
| S-01 | `npm test` báo `Cannot find module '...\\test'` trên Node 24 | Script ban đầu trỏ vào thư mục `test/`, Node 24 hiểu là một module | Thấp | Đã sửa: script trỏ thẳng `node --test test/api.test.js` |
| S-02 | Bước dọn dẹp báo `EPERM` trên Windows sau khi test kết thúc | Máy chủ chưa tắt hẳn nên còn giữ file CSDL tạm | Thấp | Đã sửa: chờ máy chủ thoát rồi mới xóa thư mục tạm |

### 8.2. Hạng mục cần kiểm thử bổ sung

| **Mức ưu tiên** | **Vấn đề / giới hạn** | **Hành động đề xuất** |
|---|---|---|
| Cao | Chưa có kiểm thử giao diện | Kiểm thử thủ công các luồng chính trên `public/` và ghi kết quả vào báo cáo v2 |
| Cao | Chưa kiểm thử AI thật | Cấu hình khóa Gemini trong môi trường kiểm thử, đánh giá kết quả nhận diện ảnh bìa và trích từ khóa |
| Cao | Chưa kiểm thử bảo mật chuyên sâu | Rà soát xác thực, phân quyền, token và cách truyền token qua SSE; ghi nhận phát hiện trong báo cáo bảo mật |
| Trung bình | Chưa kiểm tra sự kiện SSE được đẩy tức thời tới trình duyệt | Bổ sung test kiểm tra sự kiện thực tế, không chỉ kiểm tra mở kết nối |
| Trung bình | Chưa có số liệu hiệu năng, tải lớn và độ phủ mã | Thiết kế phép đo, ghi rõ môi trường, dữ liệu và kết quả |
| Trung bình | Có nguy cơ mất CSDL và ảnh trên Render miễn phí khi dịch vụ khởi động lại | Ghi rõ giới hạn triển khai; đánh giá phương án lưu trữ bền vững nếu tiếp tục phát triển |

## 9. Kết luận

Trong lần kiểm thử v1 ngày 30/11/2026, nhóm báo cáo đã chạy 35 test case tự động ở tầng API: 35 Pass, 0 Fail và 0 Chưa chạy, tương ứng tỷ lệ Pass 100% trong phạm vi các test case đã xây dựng. Các nhóm chức năng được kiểm tra gồm tài khoản, tài liệu, nhu cầu tìm tài liệu, yêu cầu trao đổi, hẹn gặp, chat, thông báo, đánh giá, báo cáo vi phạm và quản trị.

Kết quả này chỉ kết luận cho phạm vi kiểm thử API của v1. Báo cáo chưa chứng minh giao diện đã được kiểm thử, AI thật hoạt động chính xác, hiệu năng đáp ứng tải lớn hoặc hệ thống đã qua kiểm thử bảo mật chuyên sâu. Các hạng mục đó cần được thực hiện và ghi nhận bằng bằng chứng riêng.

## 10. Tài liệu liên quan

- `src/test/api.test.js` — bộ test API gồm 35 test case.
- `package.json` — cấu hình lệnh `npm test` và các phụ thuộc dự án.
- `README.md` — hướng dẫn cài đặt, sử dụng và các giới hạn triển khai.
- `report/evidence/` — thư mục dự kiến lưu ảnh bằng chứng kết quả kiểm thử; cần xác nhận nội dung thực tế trước khi nộp.
- Báo cáo bảo mật dự kiến nộp ngày 7/12 — phạm vi kiểm tra bảo mật chuyên sâu được tách khỏi Test Report v1.
