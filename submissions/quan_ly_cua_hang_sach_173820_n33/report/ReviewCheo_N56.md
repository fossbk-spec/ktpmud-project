# REVIEW CHÉO – NHÓM 33 ĐÁNH GIÁ NHÓM 56

**Sản phẩm:** Chợ BK – Nền tảng mua bán đồ dùng/sách cũ dành cho sinh viên  
**Nhóm được đánh giá:** Nhóm 56  
**Nhóm đánh giá:** Nhóm 33  
**Phạm vi đánh giá:** Rà soát mã nguồn, README, hồ sơ nộp bài và tài liệu trong Pull Request. Đây là đánh giá tĩnh; nhóm 33 chưa xác nhận toàn bộ chức năng bằng kiểm thử thủ công trên môi trường triển khai.

## 1. Điểm làm tốt

- **Ý tưởng phù hợp với đối tượng sử dụng:** Chợ BK giải quyết nhu cầu trao đổi, mua bán đồ dùng đã qua sử dụng trong cộng đồng sinh viên, có tính ứng dụng thực tế.
- **Phạm vi chức năng tương đối đầy đủ:** Hệ thống thể hiện các nghiệp vụ như đăng ký/đăng nhập, đăng và quản lý bài bán, tìm kiếm và lọc sản phẩm, đánh dấu đã bán, nhắn tin, gửi khiếu nại và chức năng quản trị.
- **Giao diện có định hướng nghiệp vụ:** Sản phẩm được phân loại, có thông tin người bán và trạng thái bài đăng, giúp người dùng theo dõi và tìm kiếm thuận tiện.
- **Có tài liệu đi kèm:** Repository có README, báo cáo và tài nguyên hình ảnh minh họa, hỗ trợ việc tìm hiểu sản phẩm và quá trình phát triển.

## 2. Các vấn đề cần cải thiện

### 2.1. Bảo mật mật khẩu

Trong mã nguồn phía trình duyệt, mật khẩu được xử lý bằng SHA-256 với tiền tố cố định. Cách này chưa đáp ứng tốt yêu cầu lưu trữ mật khẩu an toàn vì không có salt riêng cho từng tài khoản và SHA-256 không phải thuật toán chuyên dụng để băm mật khẩu.

**Đề xuất:** Chuyển xử lý xác thực về phía máy chủ và sử dụng thuật toán băm mật khẩu chuyên dụng như Argon2id hoặc bcrypt, với salt riêng cho từng người dùng.

### 2.2. Phân quyền quản trị

Một số chức năng quản trị được xác định dựa trên thông tin tài khoản ở phía client, ví dụ kiểm tra mã người dùng để xác định tài khoản quản trị. Việc ẩn/hiện nút trên giao diện không đủ để bảo vệ chức năng nếu quyền truy cập không được kiểm tra ở phía máy chủ hoặc cơ sở dữ liệu.

**Đề xuất:** Thực hiện kiểm tra quyền tại backend hoặc Firebase Security Rules cho từng thao tác đọc, ghi, sửa và xóa. Không chỉ dựa vào điều kiện hiển thị giao diện.

### 2.3. Kiểm soát truy cập Firebase

Mã nguồn có các hàm gọi Firebase REST API để đọc và cập nhật dữ liệu trực tiếp từ trình duyệt, trong đó có thao tác lấy dữ liệu ở phạm vi rộng. Cách triển khai này cần được kiểm soát chặt chẽ để tránh người dùng truy cập hoặc chỉnh sửa dữ liệu không thuộc quyền của mình.

**Đề xuất:** Rà soát và bổ sung Firebase Security Rules theo từng nhóm dữ liệu; giới hạn quyền đọc/ghi theo tài khoản và vai trò. Cần kiểm thử các trường hợp người dùng thường cố truy cập dữ liệu tài khoản khác, tin nhắn riêng tư hoặc dữ liệu quản trị. Nhóm 33 chưa xác minh độc lập cấu hình Security Rules nên chưa kết luận rằng cơ sở dữ liệu hiện đang bị công khai.

### 2.4. Xác minh email và OTP

Luồng đăng ký có nhánh cho phép tiếp tục tạo tài khoản khi EmailJS chưa được cấu hình, thay vì bắt buộc hoàn tất xác minh OTP. Việc kiểm tra địa chỉ email theo hậu tố tên miền cũng không chứng minh người đăng ký thực sự sở hữu hộp thư đó.

**Đề xuất:** Bắt buộc xác minh email ở phía máy chủ trước khi kích hoạt tài khoản; bổ sung giới hạn số lần gửi/nhập OTP, thời hạn OTP và cơ chế chống thử mã liên tục.

### 2.5. Kiểm thử chức năng

Tài liệu README cho biết phần kiểm thử tự động vẫn đang được hoàn thiện. Hồ sơ hiện chưa thể hiện đầy đủ bằng chứng chạy kiểm thử cho các luồng nghiệp vụ và các trường hợp phân quyền.

**Đề xuất:** Xây dựng bộ test cho đăng ký/đăng nhập, tạo và sửa bài đăng, tìm kiếm/lọc, đánh dấu đã bán, nhắn tin, khiếu nại và chức năng quản trị. Bổ sung Test Report ghi rõ môi trường, phiên bản, số lượng test đạt/không đạt và ảnh chụp hoặc log chạy test trên phiên bản nộp cuối cùng.

### 2.6. Cấu trúc mã nguồn và triển khai

Phần lớn giao diện và xử lý được đặt trong một tệp `src/index.html`; dự án sử dụng thư viện qua CDN và Babel Standalone để biên dịch JSX trên trình duyệt. Cách tổ chức này thuận tiện cho bản mẫu ban đầu nhưng gây khó khăn khi mở rộng, bảo trì và kiểm thử.

**Đề xuất:** Tách giao diện thành các component, nghiệp vụ thành module/service riêng; sử dụng quy trình build production ổn định (ví dụ React + Vite) và quản lý phiên bản thư viện qua package manager.

## 3. Hồ sơ nộp bài

- Cần kiểm tra lại `submission.json`: thông tin `case_study_id` trong nhánh được rà soát đang thể hiện `CS-10`, trong khi góp ý đối với hồ sơ Chợ BK yêu cầu đối chiếu mã case study tương ứng (được nêu là `CS-13`). Nhóm cần xác nhận theo danh sách case study chính thức trước khi chốt.
- README và `submission.json` cần tuân thủ yêu cầu không công khai MSSV thật; nên sử dụng mã định danh giả danh theo quy định và lưu bảng đối chiếu riêng trên kênh nộp được giảng viên chỉ định.
- Nên bổ sung đường dẫn video demo ngắn và bằng chứng kiểm thử thực tế để người chấm có thể đánh giá quy trình sử dụng cũng như trạng thái hoàn thiện của sản phẩm.
- Cần rà soát tính thống nhất giữa README, báo cáo, `submission.json` và sản phẩm được triển khai; những chức năng chưa hoàn thiện nên được ghi rõ thay vì mô tả như đã hoàn tất.

## 4. Kết luận

Chợ BK có ý tưởng phù hợp với nhu cầu sinh viên, phạm vi nghiệp vụ khá phong phú và đã có giao diện cùng tài liệu hỗ trợ. Tuy nhiên, các nội dung cần ưu tiên hoàn thiện là bảo mật mật khẩu, phân quyền phía máy chủ, quy tắc truy cập Firebase, xác minh email và bằng chứng kiểm thử. Nhóm cũng nên chuẩn hóa cấu trúc mã nguồn và rà soát hồ sơ nộp bài trước khi chốt phiên bản cuối.

Nhìn chung, sản phẩm có nền tảng tốt để phát triển thành một hệ thống hoàn chỉnh hơn; nhóm nên ưu tiên xử lý các rủi ro bảo mật và kiểm thử trước khi mở rộng thêm chức năng.
