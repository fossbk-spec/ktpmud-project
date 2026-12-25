# BÁO CÁO ĐÁNH GIÁ BẢO MẬT VÀ SỬ DỤNG AI

**Dự án:** StayEasy – Website đặt phòng trực tuyến  
**Nhóm:** N24  
**Pull Request:** [PR #73](https://github.com/fossbk-spec/ktpmud-project/pull/73)

# PHẦN I. ĐÁNH GIÁ BẢO MẬT HỆ THỐNG

## 1. Mục tiêu và phạm vi đánh giá

Nhóm thực hiện rà soát các rủi ro bảo mật đáng chú ý của StayEasy, tập trung vào:

- Bảo vệ thông tin đặt phòng của khách hàng.
- Kiểm soát quyền truy cập của khách hàng và nhân viên.
- Bảo đảm tính toàn vẹn dữ liệu khi đặt phòng.
- Kiểm soát các thao tác liên quan đến thanh toán.
- Hạn chế nguy cơ lộ thông tin bí mật khi công khai mã nguồn.

Phạm vi đánh giá dựa trên mã nguồn và các trường hợp kiểm thử hiện có. Đây chưa phải là một cuộc kiểm thử xâm nhập hoặc kiểm toán bảo mật độc lập.

## 2. Đánh giá các rủi ro bảo mật

| STT | Rủi ro | Mức độ quan tâm | Biện pháp kiểm soát |
|---:|---|---|---|
| 1 | Truy cập trái phép thông tin đặt phòng của khách hàng khác. | Cao | Kiểm tra quyền truy cập phiên đặt phòng và đối chiếu thông tin khi tra cứu. |
| 2 | Nhân viên không đủ thẩm quyền xác nhận thanh toán. | Cao | Yêu cầu đăng nhập và kiểm tra quyền truy cập khách sạn, vai trò người dùng. |
| 3 | Hai khách hàng cùng đặt một phòng trong cùng khoảng thời gian. | Cao | Sử dụng transaction và `select_for_update()` trong nghiệp vụ đặt phòng. |
| 4 | Thanh toán hoặc đặt phòng bị cập nhật sai trạng thái. | Cao | Kiểm tra trạng thái booking, payment và thời hạn giữ phòng trước khi xác nhận. |
| 5 | Lộ thông tin bí mật khi công khai mã nguồn. | Cao | Không đưa `.env`, mật khẩu, API key và thông tin cá nhân lên repository công khai. |

## 3. Các biện pháp bảo mật đã triển khai

### 3.1. Kiểm soát truy cập đặt phòng

Hệ thống sử dụng quyền truy cập theo phiên đối với mã đặt phòng. Khách hàng cần có quyền truy cập tương ứng mới có thể xem chi tiết đặt phòng. Chức năng tra cứu sử dụng thông tin đối chiếu.

**Minh chứng:** `src/bookings/views.py`.

### 3.2. Kiểm soát quyền nhân viên

Các chức năng quản lý và xác nhận thanh toán yêu cầu người dùng đăng nhập, đồng thời kiểm tra quyền truy cập khách sạn và vai trò phù hợp.

**Minh chứng:** `src/payments/views.py`.

### 3.3. Kiểm soát tính toàn vẹn dữ liệu

Trong nghiệp vụ đặt phòng, hệ thống sử dụng transaction và khóa bản ghi để hạn chế tình trạng đặt trùng phòng khi có nhiều yêu cầu đồng thời.

**Minh chứng:** `src/bookings/services.py`.

### 3.4. Kiểm soát thao tác thanh toán

Các thao tác báo đã thanh toán và xác nhận thanh toán được giới hạn bằng phương thức POST. Hệ thống kiểm tra trạng thái thanh toán, trạng thái đặt phòng và thời hạn giữ phòng trước khi xử lý.

**Minh chứng:** `src/payments/views.py`.

## 4. Kiểm thử và giới hạn đánh giá

Nhóm đã có các kiểm thử liên quan đến nghiệp vụ đặt phòng:

- Kiểm tra tổng tiền đặt phòng.
- Kiểm tra phòng bị giữ và phòng còn trống.
- Kiểm tra tình trạng đặt trùng phòng.
- Kiểm tra phòng bảo trì không được cung cấp.
- Kiểm tra thời hạn giữ phòng hết hiệu lực.
- Kiểm tra tra cứu đặt phòng.
- Kiểm tra luồng đặt phòng, thanh toán và xác nhận.

**Minh chứng:** `src/bookings/tests.py`.

Tuy nhiên, nhóm chưa có bộ kiểm thử bảo mật chuyên biệt và chưa thực hiện kiểm thử xâm nhập độc lập. Tệp `src/payments/tests.py` hiện chưa có bộ kiểm thử thanh toán riêng.

## 5. Hướng cải thiện bảo mật

Nhóm đề xuất:

1. Bổ sung kiểm thử phân quyền cho từng vai trò người dùng.
2. Kiểm thử các trường hợp truy cập trái phép thông tin đặt phòng.
3. Bổ sung kiểm thử chuyên biệt cho các chức năng thanh toán.
4. Rà soát cấu hình bảo mật khi triển khai trên môi trường thực tế.
5. Kiểm tra việc quản lý thông tin bí mật và dữ liệu cá nhân.
6. Thực hiện kiểm thử bảo mật chuyên sâu trước khi đưa hệ thống vào sử dụng thực tế.

---

# PHẦN II. ĐÁNH GIÁ VIỆC SỬ DỤNG AI

## 6. Mục tiêu đánh giá

Nhóm đánh giá việc sử dụng AI nhằm xác định mức độ hỗ trợ trong quá trình phát triển StayEasy, những hạn chế có thể phát sinh và trách nhiệm của thành viên trong việc kiểm chứng kết quả.

AI được xem là công cụ hỗ trợ, không thay thế trách nhiệm phân tích, thiết kế, lập trình, kiểm thử và đánh giá sản phẩm của các thành viên.

## 7. Các nhiệm vụ có sử dụng AI hỗ trợ

Các nhiệm vụ có thể được phân loại theo những nhóm sau. Nội dung cụ thể về công cụ, mô hình, thành viên, thời điểm và prompt được khai báo trong `AI_USAGE.md`.

| STT | Nhóm nhiệm vụ | Nội dung cần đánh giá |
|---:|---|---|
| 1 | Phân tích yêu cầu | AI hỗ trợ hệ thống hóa yêu cầu, User Stories và tiêu chí nghiệm thu đến mức nào. |
| 2 | Thiết kế hệ thống | Đánh giá các đề xuất về kiến trúc, mô hình dữ liệu và tổ chức chức năng. |
| 3 | Phát triển Django | Đánh giá nội dung AI hỗ trợ giải thích mã nguồn, nghiệp vụ và xử lý lỗi. |
| 4 | Kiểm thử | Đánh giá các đề xuất về test case, tình huống biên và phát hiện lỗi. |
| 5 | Tài liệu và báo cáo | Đánh giá khả năng hỗ trợ cấu trúc, diễn đạt và rà soát tài liệu. |

## 8. Đánh giá chất lượng và hạn chế của AI

### 8.1. Lợi ích

- Hỗ trợ giải thích kiến thức và kỹ thuật liên quan đến Django.
- Gợi ý các tình huống kiểm thử cần xem xét.
- Hỗ trợ hệ thống hóa tài liệu và cải thiện cách trình bày.
- Giúp thành viên có thêm phương án tham khảo khi xử lý vấn đề kỹ thuật.

### 8.2. Hạn chế

- AI có thể đưa ra phương án không phù hợp với cấu trúc thực tế của dự án.
- AI có thể hiểu sai yêu cầu nghiệp vụ hoặc giả định những chức năng chưa được triển khai.
- Mã nguồn do AI đề xuất có thể chứa lỗi hoặc chưa đáp ứng yêu cầu.
- Nội dung tài liệu do AI hỗ trợ có thể không khớp hoàn toàn với kết quả thực tế.

Nhóm không mặc định mọi kết quả do AI cung cấp đều chính xác.

## 9. Cách nhóm kiểm chứng kết quả AI

Nhóm sử dụng các nguyên tắc sau:

1. Đối chiếu kết quả AI với yêu cầu của đề bài và tài liệu dự án.
2. Kiểm tra mã nguồn thực tế trước khi sử dụng hoặc chỉnh sửa.
3. Đối chiếu nội dung nghiệp vụ với chức năng đã triển khai.
4. Sử dụng kiểm thử hiện có để kiểm tra hành vi của hệ thống.
5. Rà soát và chỉnh sửa nội dung trước khi đưa vào sản phẩm cuối cùng.

## 10. Rủi ro khi sử dụng AI

| Rủi ro | Biện pháp hạn chế |
|---|---|
| AI đưa ra thông tin sai hoặc không phù hợp. | Đối chiếu với mã nguồn, đề bài và kết quả thực tế. |
| AI sinh mã có lỗi. | Kiểm tra, chỉnh sửa và kiểm thử trước khi tích hợp. |
| Phụ thuộc quá nhiều vào AI. | Thành viên phải hiểu và giải thích được phần việc mình phụ trách. |
| Lộ dữ liệu cá nhân hoặc thông tin bí mật. | Không đưa mật khẩu, API key, thông tin đăng nhập hoặc dữ liệu cá nhân vào prompt. |

## 11. Trách nhiệm và minh bạch sử dụng AI

Nhóm thống nhất rằng AI chỉ là công cụ hỗ trợ. Các thành viên chịu trách nhiệm đối với mã nguồn, tài liệu, kết quả kiểm thử và nội dung cuối cùng được nộp.

Các thông tin chi tiết về:

- Tên công cụ, nhà cung cấp và mô hình/phiên bản.
- Thành viên sử dụng và thời điểm sử dụng.
- Nhiệm vụ được AI hỗ trợ.
- Prompt hoặc mô tả prompt quan trọng.
- Đầu ra được sử dụng, chỉnh sửa hoặc loại bỏ.
- Cách kiểm chứng kết quả.
- Hạn chế hoặc lỗi AI đã phát hiện.
- Người chịu trách nhiệm cuối cùng.

Được khai báo riêng trong file `AI_USAGE.md`.

Báo cáo này không thay thế nhật ký khai báo sử dụng AI.

## 12. Kết luận

Qua quá trình rà soát, nhóm nhận thấy StayEasy đã triển khai một số cơ chế kiểm soát truy cập, kiểm tra quyền người dùng và bảo vệ tính toàn vẹn dữ liệu trong các nghiệp vụ chính.

Tuy nhiên, hệ thống vẫn còn những giới hạn về kiểm thử bảo mật chuyên biệt và kiểm thử thanh toán. Nhóm đã xác định các hướng cải thiện nhằm nâng cao độ an toàn và độ tin cậy của hệ thống.

Đối với việc sử dụng AI, nhóm nhận thức rằng kết quả do AI cung cấp cần được kiểm tra, đối chiếu và đánh giá trước khi áp dụng. Các thành viên chịu trách nhiệm cuối cùng đối với phần việc của mình và công khai quá trình sử dụng AI trong `AI_USAGE.md`.