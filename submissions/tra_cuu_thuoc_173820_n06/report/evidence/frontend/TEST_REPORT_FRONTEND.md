# Test Report — ThamThuoc (Frontend)

- Ngày thực hiện: 16/12/2026.
- Môi trường: Chrome trên trình duyệt cloud, màn hình desktop (ảnh chụp viewport khoảng 1348–1363 × 926–936 px).
- Đối tượng: https://thamthuoc.vercel.app/ — giao diện tự hiển thị Frontend 1.1; commit triển khai chưa được xác minh.
- Phương pháp: kiểm thử thủ công trực tiếp qua giao diện web, ghi nhận trạng thái hiển thị và chụp ảnh màn hình tại các bước quan trọng. Dữ liệu thử là từ khóa và hồ sơ giả lập, không dùng dữ liệu bệnh nhân.

## 1. Kết quả

| ID | Kịch bản / thao tác | Kết quả mong đợi | Kết quả quan sát thực tế | Trạng thái | Minh chứng |
|---|---|---|---|---|---|
| FE01 | Mở trang chủ, truy cập bằng nút Bắt đầu tra cứu, sau đó nhấn logo từ trang hồ sơ | Trang chủ tải được, điều hướng đúng | Truy cập /medicines thành công; logo đưa về / | PASS | Quan sát trực tiếp |
| FE02 | Để trống từ khóa; sau tìm kiếm nhấn nút xóa từ khóa | Không cho gửi yêu cầu trống; xóa từ khóa và kết quả | Ô trống; nút Tra cứu bị vô hiệu hóa; danh sách kết quả biến mất | PASS | Quan sát trực tiếp |
| FE03 | Tìm Paracetamol | Hiện trạng thái chờ, sau đó danh sách kết quả | Đang tra cứu, tiếp đó Tra cứu hoàn tất; 100 kết quả được hiển thị | PASS | [Ảnh](screenshots/ThamThuoc_FE_search.jpg) |
| FE04 | Chọn kết quả ABAB 500mg Imexpharm, đóng cửa sổ | Hiện thông tin chi tiết, có thể đóng | Modal hiển thị hoạt chất, hàm lượng, mục thông tin, cảnh báo; đóng được | PASS | [Ảnh](screenshots/ThamThuoc_FE_detail.jpg) |
| FE05 | Tìm zzqtestnomatch20261216 | Thông báo không có kết quả, không sập trang | 0 kết quả; Không tìm thấy thuốc phù hợp | PASS | [Ảnh](screenshots/ThamThuoc_FE_notfound.jpg) |
| FE06 | Nhấn Xem lịch sử sau hai truy vấn | Hiện các lượt vừa tra cứu | Hai từ khóa và số kết quả tương ứng 0/100 có trong lịch sử | PASS | [Ảnh](screenshots/ThamThuoc_FE_history.jpg) |
| FE07 | Chuyển giữa ba tab lịch sử, chưa chọn đơn nào | Tab được phân loại, hiển thị trạng thái rỗng, không cho rà soát khi chưa đủ 2 đơn | Tab đơn thuốc và nhận diện bao bì riêng, đều rỗng; nút kiểm tra 0 đơn bị khóa | PASS | Quan sát trực tiếp |
| FE08 | Không chọn ảnh tại hai trang tra cứu và phân tích | Không cho gửi yêu cầu nhận diện/quét ảnh trống | Nút Nhận diện thuốc từ ảnh và Quét và phân tích đơn đều disabled | PASS | Quan sát trực tiếp |
| FE09 | Nhập tên thuốc thứ nhất; thêm dòng thuốc thứ hai; nhập tên thuốc thứ hai | Thêm dòng được, chỉ bật kiểm tra nhanh khi có đủ hai tên | Thêm được dòng; nút kiểm tra nhanh khóa với 1 tên và bật khi cả 2 tên có dữ liệu | PASS | Quan sát trực tiếp |
| FE10 | Gõ Ibuprofen trong form thủ công | Hiện gợi ý danh mục | Hiện gợi ý hoạt chất và các sản phẩm phù hợp | PASS | Quan sát trực tiếp |
| FE11 | Nhập hai tên thuốc mẫu Paracetamol và Ibuprofen, nhấn Kiểm tra nhanh (không lưu) | Hiện thông báo hoàn tất và kết quả có cảnh báo giới hạn dữ liệu | Phân tích hoàn tất; 2/2 thuốc xác định hoạt chất, 1 cặp đã tra cứu, 0 mục cần lưu ý; có cảnh báo không xác nhận an toàn | PASS | [Ảnh](screenshots/ThamThuoc_FE_analysis.jpg) |
| FE12 | Sau FE11, xóa dòng Ibuprofen | Danh sách còn một dòng, kết quả cũ được xóa hoặc đánh dấu cần phân tích lại | Xóa thành công; nút kiểm tra nhanh bị khóa, nhưng vẫn hiển thị kết quả 2/2 và thông báo hoàn tất của lần trước | FAIL | [Ảnh](screenshots/ThamThuoc_FE_stale_result.jpg) |
| FE13 | Mở tạo hồ sơ; để trống tên rồi nhập QA TEST 20261216 và ghi chú giả lập, nhấn Lưu | Trống không cho lưu; có tên thì tạo hồ sơ thành công | Nút Lưu khóa khi trống, sau nhập thì tạo được một hồ sơ, 0 đơn thuốc | PASS | [Ảnh](screenshots/ThamThuoc_FE_profile.jpg) |
| FE14 | Nhấn Xem hồ sơ vừa tạo | Hồ sơ đúng tên, ghi chú và danh sách đơn trống | Nội dung đúng; hiển thị chưa có đơn và khóa kiểm tra liên đơn | PASS | Quan sát trực tiếp, [ảnh sau bật tối](screenshots/ThamThuoc_FE_dark.jpg) |
| FE15 | Bật chế độ tối trên trang chi tiết hồ sơ, sau đó tắt | Nền/giao diện chuyển đổi được; nội dung vẫn hiển thị | Chuyển tối và sáng thành công; quan sát được nội dung chính | PASS | [Ảnh](screenshots/ThamThuoc_FE_dark.jpg) |

**Tổng: 15 test case, 14 Pass, 1 Fail (93,3% đạt).**

## 2. Lỗi ghi nhận

**FE-BUG-01 — Kết quả kiểm tra nhanh không được làm mới khi xóa thuốc khỏi form**

- Bước tái hiện: vào Phân tích đơn thuốc → nhập hai tên thuốc → Kiểm tra nhanh → chờ hoàn tất → xóa thuốc thứ hai.
- Mong đợi: kết quả không còn phù hợp với đầu vào được xóa hoặc đánh dấu là kết quả cũ/cần phân tích lại.
- Thực tế: danh sách còn một thuốc nhưng kết quả cũ vẫn hiển thị 2/2 và trạng thái Phân tích hoàn tất.
- Tác động: người dùng có thể nhầm kết quả cũ là của danh sách hiện tại; cần ưu tiên xử lý vì ứng dụng liên quan đến thông tin thuốc.
- Đề xuất: reset kết quả và trạng thái phân tích khi dữ liệu danh sách thủ công thay đổi, hoặc hiển thị rõ trạng thái kết quả đã lỗi thời.
- Trạng thái: OPEN (chưa sửa, chưa retest).

![Minh chứng FE-BUG-01](screenshots/ThamThuoc_FE_stale_result.jpg)

**Nhận xét UX bổ sung:** Khi thực hiện Kiểm tra nhanh (không lưu), nút Lưu đơn và phân tích đồng thời đổi nhãn thành Đang lưu... trong quá trình chờ. Nên dùng trạng thái tải riêng cho từng thao tác để tránh hiểu nhầm. Đây là nhận xét phụ, không tính thêm test fail.

## 3. Giới hạn

- Đây là smoke test/kiểm thử chức năng UI cơ bản, không phải bộ kiểm thử frontend tự động.
- Chưa kiểm thử đầy đủ tải ảnh trên phiên này, luồng lưu/sửa đơn, xóa hồ sơ, đổi tên hồ sơ, kiểm tra tương tác nhiều đơn với dữ liệu hợp lệ, camera, responsive nhiều kích thước, và độ tương phản định lượng. Đánh giá OCR được thực hiện riêng trong báo cáo OCR.
- Khi kiểm tra nhanh, kết quả hiển thị từ dữ liệu hệ thống được ghi lại nhằm đánh giá giao diện; không xác nhận tương tác hay tính an toàn y khoa.
- Một hồ sơ giả lập QA TEST 20261216 và hai truy vấn được lưu trong phiên kiểm thử; không tạo dữ liệu bệnh nhân. Không xóa dữ liệu đã lưu.
- Ảnh minh chứng là ảnh chụp từ phiên kiểm thử thực tế, không phải ảnh dựng. Không khẳng định phiên bản đang triển khai trùng với commit cuối của bài nộp; nên ghi liên kết commit sau khi xác minh.
