# 06. KIỂM THỬ, TEST COVERAGE VÀ HƯỚNG DẪN CHẠY HỆ THỐNG

## 6.1. Tổng quan

Tài liệu này trình bày kết quả kiểm thử, thông tin về độ bao phủ kiểm thử (Test Coverage) và hướng dẫn cài đặt, vận hành hệ thống CardioCare.

Trong quá trình phát triển, nhóm tập trung xây dựng và kiểm tra các chức năng chính của hệ thống trên một thiết bị phát triển. Các nội dung về kiểm thử được ghi nhận thông qua Test Report và quá trình kiểm tra trực tiếp ứng dụng.

## 6.2. Quản lý phiên bản và tích hợp liên tục

### 6.2.1. Lịch sử Commit và Pull Request

Trong quá trình phát triển CardioCare, nhóm sử dụng một thiết bị chính để xây dựng và hoàn thiện hệ thống. Các thành viên phối hợp thực hiện công việc trên cùng môi trường phát triển, không sử dụng Git như một công cụ cộng tác chung để từng thành viên commit mã nguồn trong suốt quá trình triển khai.

Do đó, nhóm không xây dựng lịch sử commit và Pull Request tương ứng với quá trình phát triển phần mềm giữa các thành viên. GitHub chủ yếu được sử dụng để lưu trữ và nộp sản phẩm cuối cùng theo yêu cầu của học phần.

### 6.2.2. Continuous Integration (CI)

Nhóm chưa thiết lập quy trình Continuous Integration (CI) tự động trong quá trình phát triển CardioCare.

Nguyên nhân là do nhóm triển khai hệ thống chủ yếu trên một thiết bị, không tổ chức quy trình tích hợp mã nguồn thường xuyên giữa nhiều nhánh phát triển. Việc kiểm tra ứng dụng được thực hiện trực tiếp trong môi trường phát triển thay vì thông qua một pipeline CI tự động.

Vì vậy, dự án không có báo cáo thực thi CI hoặc kết quả workflow tự động để cung cấp làm minh chứng.

## 6.3. Báo cáo kiểm thử (Test Report)

Nhóm thực hiện kiểm thử các chức năng chính của CardioCare nhằm đánh giá khả năng hoạt động và mức độ đáp ứng yêu cầu của hệ thống.

Các nội dung kiểm thử bao gồm:

- Kiểm tra chức năng đăng nhập và xác thực tài khoản.
- Kiểm tra các chức năng tương ứng với vai trò quản trị viên.
- Kiểm tra các chức năng dành cho bác sĩ.
- Kiểm tra các chức năng dành cho bệnh nhân.
- Kiểm tra khả năng nhập, hiển thị và xử lý thông tin theo các chức năng đã triển khai.

Kết quả kiểm thử chi tiết được trình bày trong tài liệu **Test Report v1**, bao gồm danh sách trường hợp kiểm thử, kết quả thực hiện và hình ảnh minh chứng.

**Tài liệu tham chiếu:** `report/Test_report_v1.md`

## 6.4. Độ bao phủ kiểm thử (Test Coverage)

### 6.4.1. Giới thiệu

Test Coverage là chỉ số thể hiện mức độ mã nguồn được thực thi trong quá trình chạy kiểm thử. Chỉ số này giúp đánh giá phạm vi mà các bài kiểm thử đã bao phủ, từ đó xác định những phần mã nguồn cần được kiểm tra bổ sung.

Các loại độ bao phủ có thể được sử dụng trong dự án bao gồm:

- **Line Coverage:** Tỷ lệ dòng mã được thực thi trong quá trình kiểm thử.
- **Statement Coverage:** Tỷ lệ câu lệnh được thực thi.
- **Branch Coverage:** Tỷ lệ nhánh điều kiện được kiểm tra.
- **Function Coverage:** Tỷ lệ hàm được gọi trong quá trình kiểm thử.

### 6.4.2. Môi trường và công cụ đo lường

| Nội dung | Thông tin |
|---|---|
| Thành phần được đo | Backend |
| Công cụ đo Coverage | coverage.py v7.18.0 |
| Framework kiểm thử | pytest |
| Môi trường thực hiện | Window 11 |
| Ngày thực hiện | 15 / tháng 12 / năm 2026 |

### 6.4.3. Kết quả đo lường

**Bảng 6.1. Kết quả Test Coverage**

| Chỉ số | Tổng số | Được bao phủ | Tỷ lệ |
|---|---:|---:|---:|
| Line Coverage | N/A | N/A | N/A |
| Statement Coverage | 411 | 349 | 85% |
| Branch Coverage | N/A | N/A | N/A |
| Function Coverage | N/A | N/A | N/A |

**Nhận xét kết quả:**

Sau khi thực hiện kiểm thử, hệ thống đạt tỷ lệ Statement Coverage là 85%

Những phần mã nguồn chưa được bao phủ có thể được xem xét để bổ sung các trường hợp kiểm thử trong những lần phát triển tiếp theo.

### 6.4.4. Đánh giá

Kết quả Coverage cung cấp thông tin tham khảo về phạm vi thực thi mã nguồn trong quá trình kiểm thử. Tuy nhiên, tỷ lệ Coverage cao không đồng nghĩa với việc toàn bộ chức năng đã hoạt động chính xác.

Do đó, nhóm vẫn kết hợp kết quả Coverage với Test Report và quá trình kiểm tra thực tế để đánh giá chất lượng hệ thống.

## 6.5. Hướng dẫn cài đặt và chạy hệ thống

### 6.5.1. Yêu cầu môi trường

| Thành phần | Công nghệ |
|---|---|
| Hệ điều hành | Windows 11 |
| Backend | Python, FastAPI |
| Frontend | React |
| Cơ sở dữ liệu | PostgreSQL 17 |
| Công cụ quản lý cơ sở dữ liệu | pgAdmin 4 |
| Trình duyệt | Microsoft Edge |

### 6.5.2. Cài đặt và khởi chạy Backend

1. Mở thư mục `cardiocare-backend`.
2. Cài đặt các thư viện cần thiết theo danh sách dependencies của dự án.
3. Cấu hình thông tin kết nối PostgreSQL phù hợp với môi trường chạy.
4. Khởi động Backend bằng lệnh:

```bash
uvicorn main:app --reload
```

5. Kiểm tra trạng thái hoạt động của Backend thông qua địa chỉ:

```text
http://127.0.0.1:8000
```

### 6.5.3. Cài đặt và khởi chạy Frontend

1. Mở thư mục `cardiocare-frontend`.
2. Cài đặt các dependencies theo file cấu hình của dự án.
3. Khởi động ứng dụng bằng lệnh phù hợp với cấu hình package.json:

```bash
npm install
npm run dev
```

4. Truy cập địa chỉ được hiển thị trong Terminal sau khi Frontend khởi động thành công.

### 6.5.4. Kiểm tra hệ thống

Sau khi Backend và Frontend được khởi chạy, thực hiện các bước:

- Truy cập giao diện CardioCare bằng trình duyệt.
- Đăng nhập bằng tài khoản kiểm thử tương ứng với từng vai trò.
- Kiểm tra các chức năng theo quyền truy cập của Admin, Doctor và Patient.
- Đối chiếu kết quả hiển thị với dữ liệu và chức năng đã triển khai.

## 6.6. Kết luận

Thông qua quá trình kiểm thử, nhóm đánh giá khả năng hoạt động của các chức năng chính trong hệ thống CardioCare. Test Report cung cấp minh chứng cho các trường hợp kiểm thử đã thực hiện, trong khi Test Coverage hỗ trợ đánh giá mức độ bao phủ mã nguồn.

Mặc dù nhóm chưa triển khai quy trình CI tự động và quản lý commit chung trong quá trình phát triển, hệ thống vẫn được kiểm tra trực tiếp trong môi trường phát triển trước khi hoàn thiện sản phẩm và nộp bài.