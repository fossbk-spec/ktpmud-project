# Hệ thống đặt phòng trực tuyến — dat_phong_tt_n24

Hệ thống đặt phòng trực tuyến StayEasy hỗ trợ khách hàng tìm kiếm cơ sở lưu trú, kiểm tra tình trạng phòng trống và thực hiện đặt phòng. Đồng thời, hệ thống cung cấp các chức năng quản lý cơ sở lưu trú, đơn đặt phòng, thanh toán và quy trình nhận/trả phòng cho nhân viên.

## 1. Giới thiệu sản phẩm

### 1.1. Bài toán và người dùng mục tiêu

Việc tìm kiếm, đặt phòng và quản lý hoạt động tại các cơ sở lưu trú có thể mất nhiều thời gian nếu thực hiện thủ công. StayEasy được xây dựng nhằm số hóa quy trình này, hướng đến các nhóm người dùng:

- **Khách hàng:** Tìm kiếm cơ sở lưu trú, xem thông tin phòng, đặt phòng và tra cứu đơn đặt phòng.
- **Chủ cơ sở lưu trú:** Quản lý thông tin cơ sở, phòng và hoạt động kinh doanh.
- **Nhân viên:** Quản lý đơn đặt phòng, xác nhận thanh toán và thực hiện check-in/check-out.
- **Quản trị viên:** Quản lý và kiểm soát hoạt động của hệ thống.

### 1.2. Các tính năng chính

1. Hiển thị danh sách cơ sở lưu trú và thông tin chi tiết.
2. Tìm kiếm phòng trống theo ngày nhận phòng và trả phòng.
3. Tạo đơn đặt phòng và giữ phòng trong 15 phút để chờ thanh toán.
4. Tra cứu đơn đặt phòng bằng mã đặt phòng và số điện thoại.
5. Quản lý đơn đặt phòng, xác nhận thanh toán và thực hiện check-in/check-out.

### 1.3. Demo sản phẩm

- **Website:** https://dat-phongtt.onrender.com/
- **Video demo:** Sẽ bổ sung sau.
- **Ảnh giao diện:** [giao_dien.jpg](report/giao_dien.jpg)

## 2. Trạng thái thực hiện dự án

Bảng dưới đây tổng hợp tình trạng các chức năng và hạng mục chính của dự án tại thời điểm nộp bài.

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Đăng nhập và quản lý tài khoản | Done | Các chức năng tài khoản theo phân quyền |
| Quản lý cơ sở lưu trú | Done | Quản lý thông tin cơ sở |
| Quản lý loại phòng và phòng | Done | Quản lý thông tin phòng |
| Tìm kiếm phòng trống | Done | Tìm kiếm theo ngày nhận và trả phòng |
| Đặt phòng và giữ chỗ | Done | Giữ chỗ trong 15 phút |
| Tra cứu đơn đặt phòng | Done | Tra cứu bằng mã đặt phòng và số điện thoại |
| Xử lý thanh toán | Done | Hỗ trợ quy trình thanh toán và xác nhận thủ công |
| Check-in/check-out | Done | Hỗ trợ quy trình nhận và trả phòng |
| Hóa đơn PDF | Not done | Chưa hoàn thiện |
| Báo cáo và thống kê doanh thu | Not done | Chưa hoàn thiện đầy đủ |
| Gửi email thông báo tự động | Not done | Chưa hoàn thiện đầy đủ |
| Giá phòng theo mùa | Not done | Cần tiếp tục hoàn thiện và kiểm thử |
| Kiểm thử các tiêu chí phi chức năng | Not done | Một số tiêu chí chưa được kiểm thử đầy đủ |

**Lưu ý:** Trạng thái trên phản ánh phạm vi triển khai của phiên bản hiện tại. Kết quả kiểm thử chi tiết được trình bày trong Test Report và RTM.

## 3. Kiến trúc và công nghệ

### 3.1. Sơ đồ kiến trúc tổng quan

```mermaid
flowchart TD
    A[Khách hàng] --> B[Trình duyệt web]
    C[Nhân viên] --> B
    D[Quản trị viên] --> B
    B --> E[Django Application]
    E --> F[Accounts]
    E --> G[Hotels]
    E --> H[Bookings]
    E --> I[Payments]
    E --> J[(PostgreSQL - Neon)]
    E --> K[Static files - WhiteNoise]
```

### 3.2. Công nghệ sử dụng

- **Ngôn ngữ:** Python 3.13+
- **Backend:** Django 6.1.3
- **Frontend:** HTML, CSS, Bootstrap 5.3.3
- **Cơ sở dữ liệu:** SQLite trong môi trường phát triển; PostgreSQL trên môi trường triển khai thông qua Neon.
- **Triển khai:** Render, Gunicorn, WhiteNoise.

### 3.3. Cấu trúc thư mục

- `src/config/`: Cấu hình dự án, settings, URL và WSGI.
- `src/accounts/`: Quản lý tài khoản và xác thực người dùng.
- `src/hotels/`: Quản lý cơ sở lưu trú, loại phòng và phòng.
- `src/bookings/`: Quản lý đơn đặt phòng, tìm kiếm phòng trống và giữ chỗ.
- `src/payments/`: Xử lý thông tin và xác nhận thanh toán.
- `src/templates/`: Các giao diện HTML.
- `src/static/`: CSS và tài nguyên giao diện.
- `src/manage.py`: Công cụ quản lý dự án Django.
- `src/requirements.txt`: Danh sách thư viện cần cài đặt.

## 4. Cài đặt và khởi chạy

### 4.1. Yêu cầu môi trường

- Windows, Linux hoặc macOS.
- Python 3.13 trở lên.
- pip và Git.
- Các thư viện được khai báo trong `src/requirements.txt`.

### 4.2. Tải mã nguồn

```bash
git clone [LINK REPOSITORY]
cd dat_phongtt/src
```

### 4.3. Tạo môi trường và cài đặt thư viện

Trên Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 4.4. Khởi tạo cơ sở dữ liệu

```powershell
python manage.py migrate
```

Tạo dữ liệu mẫu phục vụ kiểm thử nếu cần:

```powershell
python manage.py seed_demo
```

### 4.5. Chạy kiểm thử

```powershell
python manage.py test
```

### 4.6. Khởi chạy website

```powershell
python manage.py runserver
```

Truy cập website tại:

`http://127.0.0.1:8000`

**Lưu ý:** Các lệnh trên được thực hiện tại thư mục `src/`, nơi chứa `manage.py` và `requirements.txt`. Cấu hình môi trường và thông tin kết nối cơ sở dữ liệu phải được thiết lập riêng. Không đưa thông tin bí mật vào repository.

## 5. Hướng dẫn sử dụng và kịch bản demo

### 5.1. Khách hàng tìm kiếm phòng

1. Truy cập trang chủ.
2. Chọn cơ sở lưu trú.
3. Nhập ngày nhận phòng và ngày trả phòng.
4. Xem danh sách phòng phù hợp.
5. Chọn phòng muốn đặt.

**Kết quả mong đợi:** Hệ thống hiển thị các phòng đáp ứng điều kiện tìm kiếm.

### 5.2. Khách hàng đặt phòng và tra cứu đơn

1. Chọn phòng cần đặt.
2. Nhập thông tin khách hàng.
3. Thực hiện tạo đơn đặt phòng.
4. Nhận mã đặt phòng và thông tin thanh toán.
5. Sử dụng mã đặt phòng và số điện thoại để tra cứu đơn.

**Kết quả mong đợi:** Hệ thống tạo đơn đặt phòng và cho phép khách hàng tra cứu thông tin đơn.

### 5.3. Nhân viên xử lý đơn đặt phòng

1. Đăng nhập bằng tài khoản nhân viên.
2. Truy cập danh sách đơn đặt phòng.
3. Kiểm tra thông tin đơn và thanh toán.
4. Xác nhận thanh toán khi đáp ứng điều kiện.
5. Thực hiện check-in/check-out cho khách.

**Kết quả mong đợi:** Nhân viên có thể quản lý và cập nhật trạng thái đơn đặt phòng theo quy trình.

## 6. Tài liệu và minh chứng dự án

Các tài liệu và minh chứng phục vụ đánh giá dự án được lưu trữ trong thư mục `report/` và các thư mục liên quan của repository.

| STT | Tài liệu | Đường dẫn |
|:---:|---|---|
| 1 | Báo cáo đồ án | [Báo cáo final_v1.docx](report/Báo%20c%C3%A1o%20final_v1.docx) |
| 2 | Sơ đồ C4 – Mục 1 | [C4_muc1.jpg](report/C4_muc1.jpg) |
| 3 | Sơ đồ C4 – Mục 2 | [C4_muc2.jpg](report/C4_muc2.jpg) |
| 4 | Sơ đồ ERD | [ERD.png](report/EDR.png) |
| 5 | Sơ đồ UML | [UML.png](report/UML.png) |
| 6 | Sơ đồ Use Case FR/NFR | [Use_case_FR_NFR.pdf](report/Use_case_FR_NFR.pdf) |
| 7 | Ma trận truy vết yêu cầu RTM | [Ma_tran_truy_vet_RTM.pdf](report/Ma_tran_truy_vet_RTM.pdf) |
| 8 | Test Report | [Test_report_v1.docx](report/Test_report_v1.docx) |
| 9 | Minh chứng kiểm thử | [minh_chung_testreport/](report/minh_chung_testreport/) |
| 10 | Ảnh giao diện hệ thống | [giao_dien.jpg](report/giao_dien.jpg) |
| 11 | Báo cáo sử dụng công cụ AI | [AI_USAGE.md](AI_USAGE.md) |
| 12 | Slide thuyết trình | [slides/](slides/) |
| 13 | Video demo | Sẽ bổ sung sau |
| 14 | Website demo | https://dat-phongtt.onrender.com/ |

## 7. Nhóm phát triển và tuân thủ

- **Mã nhóm:** n24
- **Mã lớp:** 173820
- **Case study slug:** `dat_phong_tt`

### 7.1. Thành viên và phân công

| STT | Mã sinh viên | Vai trò |
|:---:|---|---|
| 1 | 202414457 | Backend Developer |
| 2 | 202414353 | [CẦN BỔ SUNG VAI TRÒ] |
| 3 | 202414397 | [CẦN BỔ SUNG VAI TRÒ] |

### 7.2. Tuân thủ và sử dụng công cụ

- **Dữ liệu:** Sử dụng dữ liệu minh họa và dữ liệu kiểm thử; không đưa thông tin cá nhân hoặc dữ liệu nhạy cảm thật vào repository.
- **Công cụ AI:** Nhóm sử dụng ChatGPT để hỗ trợ giải thích lỗi, tham khảo giải pháp kỹ thuật, rà soát mã nguồn và hoàn thiện tài liệu. Nhóm chịu trách nhiệm kiểm tra, chỉnh sửa và xác nhận kết quả cuối cùng. Chi tiết được trình bày trong `AI_USAGE.md`.
- **Dữ liệu lớn:** Không sử dụng bộ dữ liệu lớn bên ngoài trong phiên bản hiện tại.

## 8. Cấu trúc thư mục bài nộp

```text
dat_phongtt/
├── report/
│   ├── minh_chung_testreport/
│   ├── Báo cáo final_v1.docx
│   ├── C4_muc1.jpg
│   ├── C4_muc2.jpg
│   ├── EDR.png
│   ├── giao_dien.jpg
│   ├── Ma_tran_truy_vet_RTM.pdf
│   ├── Test_report_v1.docx
│   ├── UML.png
│   └── Use_case_FR_NFR.pdf
├── slides/
├── src/
│   ├── accounts/
│   ├── bookings/
│   ├── config/
│   ├── hotels/
│   ├── payments/
│   ├── static/
│   ├── templates/
│   ├── manage.py
│   └── requirements.txt
├── AI_USAGE.md
├── README.md
└── submission.json
```