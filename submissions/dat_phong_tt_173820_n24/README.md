# StayEasy — dat_phong_tt_n24

Hệ thống StayEasy hỗ trợ khách hàng tìm kiếm cơ sở lưu trú, kiểm tra phòng trống và đặt phòng trực tuyến, đồng thời hỗ trợ chủ cơ sở và nhân viên quản lý phòng, đơn đặt phòng và thanh toán.

## 1. Giới thiệu sản phẩm

- **Bài toán / người dùng đích:** Việc tìm kiếm, đặt phòng và quản lý hoạt động tại các cơ sở lưu trú có thể mất nhiều thời gian nếu thực hiện thủ công. StayEasy hướng đến khách hàng có nhu cầu đặt phòng trực tuyến, chủ cơ sở lưu trú, nhân viên và quản trị viên hệ thống.
- **Tính năng chính của MVP (3–5):**
  1. Hiển thị danh sách cơ sở lưu trú và thông tin chi tiết.
  2. Tìm kiếm phòng trống theo ngày nhận phòng và trả phòng.
  3. Tạo đơn đặt phòng và giữ phòng trong 15 phút để chờ thanh toán.
  4. Tra cứu đơn đặt phòng bằng mã đặt phòng và số điện thoại.
  5. Quản lý đơn đặt phòng, xác nhận thanh toán và thực hiện check-in/check-out.
- **Demo:** Website: https://dat-phongtt.onrender.com/ · Video demo: https://drive.google.com/file/d/1xIbCwaBITXDOSVekU9HUubgj4wJxQ7Ep/view?fbclid=IwY2xjawWUzzhleHRuA2FlbQIxMABwZG9mAWJyaWQRMWJlRHlKZlpzc0FRalNLeFVzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEf6hn977quZ3iyx6qvAvYEWDLOEtR_GzGkPUzwGxXp_HxOFUkKw7rV4HxZguI_aem_-mTTnHFfTVINu8vpGR-5rQ · **Ảnh chụp:** `report/giao_dien.jpg`

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Đăng nhập và quản lý tài khoản; quản lý cơ sở lưu trú, loại phòng và phòng; tìm kiếm phòng trống; đặt phòng và giữ chỗ 15 phút; tra cứu đơn đặt phòng; xử lý thanh toán và xác nhận thanh toán; check-in/check-out. |
| 🚧 Đang làm | Hoàn thiện kiểm thử tổng thể, rà soát tài liệu, chuẩn bị demo và nghiệm thu dự án. |
| ⬜ Chưa làm | Hoàn thiện hóa đơn PDF, báo cáo và thống kê doanh thu, gửi email thông báo tự động; hoàn thiện chức năng giá phòng theo mùa và kiểm thử bổ sung các tiêu chí phi chức năng. |
| 🚫 Ngoài phạm vi | Tích hợp cổng thanh toán trực tuyến tự động của ngân hàng hoặc bên thứ ba trong phiên bản MVP hiện tại. |

## 3. Kiến trúc & công nghệ

**Sơ đồ kiến trúc tổng quan (Container):**

```mermaid
flowchart TD
    A[Khách hàng] --> B[Trình duyệt web]
    C[Chủ cơ sở lưu trú] --> B
    D[Nhân viên] --> B
    E[Quản trị viên] --> B
    B --> F[Django Application]
    F --> G[Accounts]
    F --> H[Hotels]
    F --> I[Bookings]
    F --> J[Payments]
    F --> K[(PostgreSQL - Neon)]
    F --> L[Static files - WhiteNoise]
```

**Sơ đồ kiến trúc và thiết kế chi tiết:**
- C4 Model: `report/C4_muc1.jpg`, `report/C4_muc2.jpg`
- ERD: `report/ERD.png`
- UML: `report/UML.png`
- Use Case FR/NFR: `report/Use_case FR NFR.pdf`

**Công nghệ sử dụng:**
- Ngôn ngữ: Python 3.13+
- Backend: Django 6.1.3
- Frontend: HTML, CSS, Bootstrap 5.3.3
- Cơ sở dữ liệu: SQLite trong môi trường phát triển; PostgreSQL trên môi trường triển khai thông qua Neon.
- Triển khai: Render, Gunicorn, WhiteNoise.

**Cấu trúc thư mục `src/`:**
- `src/accounts/`: Quản lý tài khoản và xác thực người dùng.
- `src/bookings/`: Quản lý đơn đặt phòng, tìm kiếm phòng trống và giữ chỗ.
- `src/config/`: Cấu hình dự án, settings, URL và WSGI.
- `src/hotels/`: Quản lý cơ sở lưu trú, loại phòng và phòng.
- `src/payments/`: Xử lý thông tin và xác nhận thanh toán.
- `src/static/`: CSS và tài nguyên giao diện.
- `src/templates/`: Các giao diện HTML.
- `src/manage.py`: Công cụ quản lý dự án Django.
- `src/requirements.txt`: Danh sách thư viện cần cài đặt.

## 4. Cài đặt & cách sử dụng

**Yêu cầu môi trường:**
- Windows, Linux hoặc macOS.
- Python 3.13 trở lên.
- pip và Git.
- Các thư viện được khai báo trong `src/requirements.txt`.

**Cài đặt và chạy trên Windows PowerShell:**

Mở Terminal tại thư mục chứa dự án, sau đó thực hiện:

```powershell
# Di chuyển vào thư mục mã nguồn
cd submissions/dat_phong_tt_173820_n24/src

# Tạo môi trường ảo
python -m venv venv

# Kích hoạt môi trường ảo
.\venv\Scripts\Activate.ps1

# Cài đặt thư viện
pip install -r requirements.txt

# Khởi tạo cơ sở dữ liệu
python manage.py migrate

# Tạo dữ liệu mẫu nếu cần
python manage.py seed_demo

# Chạy kiểm thử
python manage.py test

# Khởi chạy website
python manage.py runserver
```

Truy cập website tại: `http://127.0.0.1:8000`

**Dữ liệu/tài khoản mẫu (synthetic):**

- Sử dụng lệnh `python manage.py seed_demo` để tạo dữ liệu mẫu phục vụ thử nghiệm.
- Dữ liệu mẫu chỉ phục vụ phát triển và kiểm thử, không đại diện cho khách hàng hoặc cơ sở lưu trú thật.
- Tài khoản thử nghiệm được sử dụng trong môi trường demo; thông tin đăng nhập không được lưu trực tiếp trong repository công khai.
- Cấu hình cơ sở dữ liệu và các biến môi trường cần được thiết lập phù hợp với môi trường chạy.

**Kịch bản sử dụng (≥ 3):**

1. **Khách hàng tìm kiếm phòng:** Truy cập trang chủ → chọn cơ sở lưu trú → nhập ngày nhận phòng và trả phòng → xem danh sách phòng trống → chọn phòng phù hợp.
2. **Khách hàng đặt phòng và tra cứu đơn:** Chọn phòng → nhập thông tin khách hàng → tạo đơn đặt phòng → nhận mã đặt phòng và thông tin thanh toán → tra cứu đơn bằng mã đặt phòng và số điện thoại.
3. **Nhân viên xử lý đơn:** Đăng nhập tài khoản nhân viên → xem danh sách đơn đặt phòng → kiểm tra thông tin thanh toán → xác nhận thanh toán → thực hiện check-in/check-out.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 (từ 18/11) | Chốt MVP & CI | Hoàn thiện chức năng cốt lõi, cấu hình PostgreSQL và triển khai website lên Render. | Nhóm n24 | Website truy cập được, các chức năng chính hoạt động. | ✅ |
| 12 | Kiểm thử & tích hợp | Kiểm thử quy trình đặt phòng, thanh toán, tra cứu; hoàn thiện Test Report và tài liệu dự án. | Nhóm n24 | Có Test Report, minh chứng kiểm thử và tài liệu dự án. | ✅ |
| 13 | Bảo mật, hiệu năng & AI | Rà soát phân quyền, kiểm tra dữ liệu đầu vào, đánh giá khả năng ứng dụng AI và ghi nhận việc sử dụng AI. | Nhóm n24 | Hoàn thành rà soát và tài liệu khai báo sử dụng AI. | 🚧 |
| 14 | Review chéo & code freeze | Kiểm tra mã nguồn, sửa lỗi, hoàn thiện báo cáo, README và slide. | Nhóm n24 | Mã nguồn và tài liệu phục vụ nghiệm thu được rà soát. | 🚧 |
| 15 | Nghiệm thu & bảo vệ | Tổng kiểm thử, hoàn thiện sản phẩm, chuẩn bị demo và thuyết trình. | Nhóm n24 | Sản phẩm có thể demo, tài liệu nộp bài và nội dung bảo vệ được chuẩn bị. | 🚧 |

Cập nhật cột *Trạng thái* (⬜ chưa / 🚧 đang / ✅ xong) vào cuối mỗi tuần.

## 6. Nhóm & tuân thủ

- **Mã nhóm:** n24 · **Mã lớp:** 173820 · **Case study slug:** `dat_phong_tt`.
- **Thành viên:**
  - `202414457` – Backend Developer.
  - `202414353` – Tester/QA.
  - `202414397` – Frontend Developer.
Chi tiết vai trò, nhiệm vụ và tỷ lệ đóng góp của từng thành viên được trình bày tại:
- [Bảng phân công công việc và tỷ lệ đóng góp](./report/PHAN_CONG_CONG_VIEC.md)
- **Zero PII/PHI:** Nhóm sử dụng dữ liệu minh họa và dữ liệu kiểm thử (synthetic), không đưa thông tin cá nhân hoặc dữ liệu nhạy cảm thật vào repository.
- **Công cụ AI đã dùng & phạm vi:** Nhóm sử dụng ChatGPT để hỗ trợ giải thích lỗi, tham khảo giải pháp kỹ thuật, phân tích vấn đề, rà soát mã nguồn và hoàn thiện tài liệu. Các kết quả do AI đề xuất được thành viên kiểm tra, điều chỉnh và xác nhận trước khi áp dụng. Chi tiết được trình bày trong `AI_USAGE.md`.
- **Dữ liệu lớn (>10MB):** Không sử dụng bộ dữ liệu lớn bên ngoài trong phiên bản hiện tại.

## Cấu trúc thư mục bài nộp

- `report/` — Báo cáo đồ án, C4 Model, ERD, UML, Use Case, RTM, Test Report và minh chứng kiểm thử.
- `src/` — Mã nguồn dự án Django.
- `slides/` — Slide thuyết trình của nhóm.
- `AI_USAGE.md` — Báo cáo sử dụng công cụ AI.
- `README.md` — Giới thiệu dự án và hướng dẫn cài đặt, sử dụng.