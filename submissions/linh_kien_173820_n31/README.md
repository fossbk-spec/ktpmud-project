# Component Lab — Website tra cứu, mua bán và quản lý linh kiện điện tử

**Nhóm:** 173820_n31  
**Case Study:** CS-23 (linh_kien)

## 1. Giới thiệu sản phẩm

Component Lab là website hỗ trợ sinh viên, người học điện tử tra cứu, so sánh, mua linh kiện và hỗ trợ cửa hàng quản lý hoạt động kinh doanh.

### Tính năng chính

- Tìm kiếm, lọc, xem thông số và so sánh linh kiện.
- Quản lý danh sách vật tư (BOM) và giỏ hàng.
- Đặt hàng COD, theo dõi và quản lý đơn hàng.
- Quản lý sản phẩm, nhập kho, xuất kho và tồn kho.
- Phân quyền người dùng, thống kê doanh thu và nhật ký hoạt động.

**Website:** https://website-linh-kien.onrender.com/

**Mã nguồn gốc:** https://github.com/tranlam592006-beep/website-linh-kien

**Video demo:** [Xem video demo Component Lab](https://drive.google.com/file/d/1qCLejCHRH8SXb1FIQz-aCuHNHDX4FXG0/view)

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Tra cứu, tìm kiếm, lọc và so sánh linh kiện |
| ✅ Đã làm | Quản lý BOM, giỏ hàng và đặt hàng COD |
| ✅ Đã làm | Quản lý đơn hàng, sản phẩm và tồn kho |
| ✅ Đã làm | Quản lý phiếu nhập, xuất và chuyển kho |
| ✅ Đã làm | Xác thực, phân quyền và nhật ký hoạt động |
| ✅ Đã làm | Thống kê doanh thu và kiểm thử tự động |
| ⬜ Chưa làm | Đánh giá hiệu năng với dữ liệu quy mô lớn |
| ⬜ Chưa làm | Kiểm thử đầy đủ trên nhiều trình duyệt và thiết bị |
| ⬜ Chưa làm | Sao lưu tự động trên môi trường triển khai |
| 🚫 Ngoài phạm vi | Thanh toán trực tuyến, tích hợp đơn vị vận chuyển, hóa đơn điện tử và chatbot AI |

## 3. Kiến trúc & công nghệ

Hệ thống phân chia thành giao diện người dùng, API, tầng xử lý nghiệp vụ và cơ sở dữ liệu.

```mermaid
flowchart LR
    A[Khách hàng / Nhân viên / Chủ cửa hàng]
    A --> B[React Frontend]
    B --> C[Express REST API]
    C --> D[Tầng nghiệp vụ]
    D --> E[(PGlite / PostgreSQL)]
```

### Công nghệ sử dụng

- Frontend: React 19.3.1, Vite 8.3.5.
- Backend: Node.js 24+, Express 5.3.0.
- Cơ sở dữ liệu: PGlite 0.5.12, hỗ trợ PostgreSQL.
- Kiểm thử: Node.js Test Runner.
- Triển khai: Render.
- Quản lý mã nguồn: Git và GitHub.

### Cấu trúc thư mục

- `src/frontend/`: Giao diện người dùng.
- `src/server/`: API và xử lý nghiệp vụ.
- `src/server/schema.sql`: Cấu trúc cơ sở dữ liệu.
- `src/tests/`: Kiểm thử tự động.
- `src/scripts/`: Các tiện ích hỗ trợ.
- `report/`: Báo cáo và tài liệu kỹ thuật.
- `slides/`: Slide thuyết trình.

## 4. Cài đặt & cách sử dụng

### Yêu cầu môi trường

Node.js phiên bản 24 trở lên, npm và trình duyệt web.

### Cài đặt và chạy

```bash
git clone https://github.com/tranlam592006-beep/ktpmud-project.git
cd ktpmud-project
git checkout submit/linh_kien-173820_n31
cd submissions/linh_kien_173820_n31/src
npm ci
npm run dev
```

Truy cập: http://localhost:5173/

### Kiểm thử

```bash
npm test
```

Kết quả kiểm thử bổ sung:

- Tổng số ca kiểm thử: 31.
- Thành công: 31.
- Thất bại: 0.
- Tỷ lệ thành công: 100%.

Kết quả trên không đồng nghĩa với độ bao phủ mã nguồn 100%.

Chi tiết: [Test Report](report/TEST_REPORT.md).

### Chạy bản production

```bash
npm run build
npm start
```

Truy cập: http://localhost:3001/

### Tài khoản và dữ liệu mẫu

Hệ thống sử dụng dữ liệu minh họa. Tài khoản chủ cửa hàng được khởi tạo với email `owner@nhom31.local`. Mật khẩu khởi tạo được lưu cục bộ tại `data/first-login.txt`.

Không đưa mật khẩu và dữ liệu cá nhân lên GitHub.

### Kịch bản sử dụng

1. Khách hàng tìm kiếm, so sánh linh kiện và tạo BOM.
2. Khách hàng thêm sản phẩm vào giỏ, đặt hàng COD và theo dõi đơn.
3. Chủ cửa hàng xác nhận đơn, lập phiếu xuất và cập nhật trạng thái đơn.
4. Nhân viên có quyền lập phiếu nhập kho và kiểm tra biến động tồn kho.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Công việc | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|---|---|---|---|---|---|
| 11 | Hoàn thiện MVP | Chuẩn hóa chức năng và README | Nhóm 31 | MVP hoạt động | Đã làm |
| 12 | Kiểm thử | Kiểm thử các nghiệp vụ chính | Nhóm 31 | Có kết quả kiểm thử | Đã làm |
| 13 | Bảo mật | Kiểm tra phân quyền, dữ liệu đầu vào và bảo mật API | Nhóm 31 | Có báo cáo bảo mật | Đang hoàn thiện |
| 14 | Review chéo | Review mã nguồn nhóm N33 và hoàn thiện demo | Nhóm 31 | Có tài liệu review và video | Đang hoàn thiện |
| 15 | Nghiệm thu | Cập nhật mã nguồn, báo cáo, slide và tài liệu | Nhóm 31 | Hoàn thiện bản nộp cuối | Đang hoàn thiện |

## 6. Nhóm & tuân thủ

- Mã nhóm: 173820_n31.
- Mã thành viên:
  - 173820_n31_tv1
  - 173820_n31_tv2
  - 173820_n31_tv3
- Sử dụng dữ liệu synthetic, tuân thủ nguyên tắc Zero PII/PHI.
- Không công khai MSSV, họ tên đầy đủ, email cá nhân, mật khẩu, API key hoặc file `.env`.
- Nhóm sử dụng ChatGPT để hỗ trợ phân tích yêu cầu, viết và sửa mã nguồn, xây dựng tài liệu, báo cáo và slide.
- Nhóm chịu trách nhiệm kiểm tra, chỉnh sửa và xác minh các nội dung được AI hỗ trợ.
- Không sử dụng bộ dữ liệu lớn bên ngoài cho bản demo hiện tại.
