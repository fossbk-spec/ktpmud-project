# ARCHITECTURE — Hệ thống quản lý ký túc xá B5 HUST

> Tài liệu kiến trúc tổng quan của đề tài Bài tập lớn — Nhóm 62, lớp 173820.  
> Phạm vi nội dung được tổng hợp từ báo cáo Word và slide PDF do nhóm cung cấp.

## 1. Tổng quan

**Tên hệ thống:** Hệ thống quản lý ký túc xá B5 HUST  
**Đơn vị sử dụng:** Ký túc xá B5 — Đại học Bách khoa Hà Nội  
**Nhóm thực hiện:** Nhóm 62  
**Giảng viên hướng dẫn:** ThS. Hoàng Quang Huy

Hệ thống được đề xuất nhằm số hóa việc quản lý sinh viên, phòng ở, cơ sở vật chất, yêu cầu sửa chữa, phản ánh, hóa đơn và thông báo. Hệ thống hướng tới hai nhóm người dùng chính: cán bộ quản lý tòa nhà và sinh viên nội trú.

### 1.1. Bài toán hiện tại

Theo khảo sát trong báo cáo, công tác quản lý KTX B5 đang sử dụng giấy tờ và Excel. Các sự cố về cơ sở vật chất thường được sinh viên báo qua Zalo, khiến thông tin có thể bị trôi và khó theo dõi tập trung theo từng phòng.

### 1.2. Mục tiêu kiến trúc

- Tập trung dữ liệu sinh viên, phòng và cơ sở vật chất.
- Phân tách chức năng theo vai trò cán bộ quản lý và sinh viên.
- Hỗ trợ sinh viên gửi yêu cầu sửa chữa kèm hình ảnh và gửi phản ánh.
- Hỗ trợ quản lý hóa đơn và tạo mã VietQR phục vụ thanh toán.
- Cung cấp Dashboard, bảng tin và khả năng tra cứu thông tin.
- Có khả năng mở rộng các nghiệp vụ nội trú trong các phiên bản sau.

## 2. Kiến trúc tổng thể

Triển khai hiện có gồm SPA HTML/JavaScript trên trình duyệt, HTTP server Node.js xử lý API và kho JSON trên máy chạy server. Phần dưới mô tả triển khai trong repository; các yêu cầu nghiệp vụ gốc được phân biệt với chức năng đã có.

```mermaid
flowchart TB
    Student["Sinh viên nội trú<br/>Trình duyệt / điện thoại"]
    Manager["Cán bộ quản lý KTX B5<br/>Trình duyệt máy tính"]

    subgraph System["Hệ thống quản lý KTX B5 HUST"]
        WebApp["Web App (SPA)<br/>HTML5, JavaScript"]
        API["HTTP Server + KTXStore<br/>Node.js >= 18<br/>API + RBAC + nghiệp vụ"]
        DB[("JSON files<br/>data/db.json<br/>data/audit.jsonl")]
        WebApp -->|"Same-origin HTTP / Bearer"| API
        API -->|"Đọc / ghi"| DB
    end

    VietQR["VietQR<br/>Sinh ảnh mã QR"]
    CDN["CDN thư viện<br/>Script, CSS, font"]
    Bank["Ngân hàng<br/>Nhận chuyển khoản"]

    Student -->|"Đăng nhập, tra cứu, gửi yêu cầu,<br/>xem hóa đơn và thông báo"| WebApp
    Manager -->|"Quản lý tài khoản, phòng, CSVC,<br/>yêu cầu, hóa đơn và bảng tin"| WebApp
    WebApp -->|"GET ảnh QR<br/>(số tiền, nội dung)"| VietQR
    WebApp -->|"Tải script, CSS, font"| CDN
    Student -->|"Chuyển khoản theo mã QR"| Bank
    Manager -.->|"Đối soát thủ công theo báo cáo"| Bank
```

**Giới hạn:** Dữ liệu hiện nằm trong file JSON, không phải RDBMS. Email khôi phục tự động chưa được cấu hình; màn hình hướng dẫn liên hệ Ban Quản lý. Mật khẩu đổi được sau khi người dùng xác thực mật khẩu hiện tại.

## 3. Các nhóm chức năng

Hệ thống được chia thành sáu nhóm chức năng chính:

| Nhóm | Chức năng chính |
|---|---|
| 1. Xác thực & Tài khoản | Đăng nhập, đăng xuất, đổi mật khẩu và hướng dẫn liên hệ khi quên mật khẩu |
| 2. Quản lý sinh viên & Chỗ ở | Quản lý hồ sơ, nhập danh sách sinh viên, bố trí và trả phòng |
| 3. Quản lý phòng & CSVC | Quản lý thông tin phòng, tình trạng phòng và thiết bị |
| 4. Sửa chữa & Phản ánh | Gửi báo hỏng kèm ảnh, tiếp nhận yêu cầu, cập nhật trạng thái và xử lý phản ánh |
| 5. Hóa đơn & Thu phí | Lập hóa đơn, tạo mã VietQR và ghi nhận/xác nhận trạng thái thu |
| 6. Báo cáo & Bảng tin | Dashboard, thống kê, xuất dữ liệu và đăng thông báo |

## 4. Vai trò và trách nhiệm

| Vai trò | Trách nhiệm |
|---|---|
| Sinh viên nội trú | Đăng nhập; xem thông tin phòng; cập nhật hồ sơ cá nhân; xem thông báo; gửi yêu cầu sửa chữa kèm ảnh; gửi phản ánh/khiếu nại; xem và thanh toán hóa đơn bằng QR; gửi yêu cầu trả phòng |
| Cán bộ quản lý | Quản lý tài khoản và dữ liệu sinh viên; quản lý phòng và CSVC; tiếp nhận và xử lý yêu cầu; quản lý hóa đơn; đối soát khoản thu; xem Dashboard; đăng thông báo |

### 4.1. Nguyên tắc phân quyền

- Cán bộ quản lý được truy cập các chức năng quản trị.
- Sinh viên chỉ truy cập các chức năng dành cho tài khoản sinh viên và thông tin cá nhân.
- Sinh viên không được truy cập Dashboard quản lý hoặc danh mục quản lý phòng/CSVC.
- Chức năng báo hỏng được cung cấp cho sinh viên gửi yêu cầu; cán bộ quản lý tiếp nhận và xử lý.

## 5. Thành phần và trách nhiệm

| Thành phần | Trách nhiệm | Thông tin được tài liệu xác nhận |
|---|---|---|
| Web App (SPA) | Giao diện và gọi API cùng origin | HTML, JavaScript; dùng Tailwind, Chart.js, SheetJS và Font Awesome từ CDN |
| HTTP Server + KTXStore | Xác thực, RBAC, nghiệp vụ, lưu dữ liệu | Node.js >= 18, module chuẩn; /api/* và /api/v1/* |
| JSON files | Lưu sinh viên, phòng, sửa chữa, hóa đơn, phản ánh, thông báo và audit | data/db.json, data/audit.jsonl; ghi DB qua file tạm rồi rename |
| VietQR | Cung cấp ảnh mã QR theo số tiền và nội dung thanh toán | Trình duyệt tạo URL ảnh; không tự đối soát giao dịch |
| CDN thư viện | Cung cấp script, CSS và font | Tài nguyên giao diện ngoài |
| Ngân hàng | Tiếp nhận khoản chuyển tiền của sinh viên | Báo cáo nêu ban quản lý đối soát thủ công, chưa kết nối API ngân hàng |

## 6. Luồng nghiệp vụ chính

### 6.1. Sinh viên gửi yêu cầu sửa chữa

1. Sinh viên đăng nhập hệ thống.
2. Chọn chức năng gửi yêu cầu sửa chữa.
3. Chọn phòng, mô tả sự cố và đính kèm ảnh nếu có.
4. Gửi yêu cầu lên hệ thống.
5. Cán bộ quản lý xem nội dung và ảnh, tiếp nhận yêu cầu.
6. Cán bộ quản lý cập nhật trạng thái xử lý.
7. Hệ thống thể hiện trạng thái để sinh viên theo dõi.

### 6.2. Quản lý hóa đơn và thanh toán

1. Cán bộ quản lý lập hóa đơn cho sinh viên.
2. Hệ thống cung cấp mã VietQR chứa số tiền và nội dung chuyển khoản.
3. Sinh viên quét mã bằng ứng dụng ngân hàng và thực hiện chuyển khoản.
4. Cán bộ quản lý kiểm tra giao dịch và cập nhật trạng thái hóa đơn.

**Giới hạn hiện tại:** Báo cáo xác định việc đối soát tiền chuyển khoản vẫn do ban quản lý thực hiện thủ công; hệ thống chưa kết nối API ngân hàng để tự động xác nhận giao dịch.

### 6.3. Quản lý phòng và sinh viên

1. Cán bộ quản lý xem danh sách phòng và sinh viên.
2. Thêm, sửa hoặc cập nhật thông tin theo quyền được cấp.
3. Cập nhật tình trạng phòng và thông tin cơ sở vật chất.
4. Sinh viên tra cứu thông tin phòng và cập nhật hồ sơ cá nhân theo quyền.

## 7. Mô hình dữ liệu ở mức khái niệm

Ma trận RTM trong báo cáo đề cập các nhóm dữ liệu sau:

| Tên bảng / thực thể | Vai trò |
|---|---|
| `students` | Thông tin sinh viên |
| `managerAccount` | Tài khoản cán bộ quản lý |
| `rooms` | Thông tin phòng và chỗ ở |
| `repairs` | Yêu cầu sửa chữa |
| `bills` | Hóa đơn và thông tin thu phí |
| `feedbacks` | Phản ánh/khiếu nại |
| `notices` | Thông báo KTX |

Báo cáo không cung cấp đầy đủ cấu trúc cột, kiểu dữ liệu, khóa chính, khóa ngoại hoặc sơ đồ ERD chi tiết. Vì vậy, bảng trên chỉ mô tả các thực thể được nêu trong RTM, không phải thiết kế CSDL vật lý hoàn chỉnh.

## 8. Yêu cầu chất lượng và bảo mật

Các yêu cầu phi chức năng được đề xuất trong báo cáo gồm:

- **Hiệu năng:** thời gian chuyển trang không quá 100 ms; nhập 100 sinh viên từ Excel trong không quá 3 giây.
- **Tương thích:** hỗ trợ `.xlsx`, `.xls`, `.csv`; mã QR theo chuẩn Napas 247.
- **Khả năng sử dụng:** giao diện responsive và nhận diện màu đỏ theo HUST.
- **Độ tin cậy:** sao lưu dữ liệu hằng ngày; có thể khôi phục; dùng transaction cho thao tác quan trọng; xác nhận trước khi xóa.
- **Bảo mật:** phân quyền RBAC; không trả mật khẩu/hash/salt về client; mật khẩu lưu bằng scrypt và salt riêng; đổi mật khẩu yêu cầu mật khẩu hiện tại. Email reset tự động chưa được cấu hình.

Đây là các tiêu chí yêu cầu/kiểm chứng được nêu trong tài liệu; không mặc định rằng tất cả đã được đo kiểm và đạt.

## 9. Hạn chế và hướng phát triển

Theo phần tổng kết của báo cáo:

1. Tự động xác nhận giao dịch bằng cách nghiên cứu tích hợp API ngân hàng.
2. Bổ sung thông báo thời gian thực khi yêu cầu sửa chữa hoặc hóa đơn thay đổi trạng thái.
3. Mở rộng nghiệp vụ nội trú như xử lý vi phạm và tính điện/nước chi tiết.
4. Xem xét mở rộng hệ thống cho nhiều tòa nhà.
5. Tiếp tục thu thập phản hồi từ cán bộ quản lý và sinh viên để hoàn thiện giao diện, quy trình.

## 10. Link demo & Triển khai cục bộ

- **Bản demo web tĩnh (Vercel, theo báo cáo `report.docx`):** https://quanlyktxb5hust-6fb3.vercel.app/
- **Link demo cũ ghi trong slide trước đó:** https://huyvanle04112006.github.io/demo_quanlyktxb5hust/
- **Triển khai cục bộ trong repo này (`src/`):** Node.js >= 18 không dùng thư viện ngoài (`src/backend/server.js`, `store.js`, `seedData.js`, `audit.js`) phục vụ đồng thời giao diện SPA (`src/frontend/index.html`), API đồng bộ (`/api/*`) và REST API (`/api/v1/*`) trên cùng kho dữ liệu JSON (`data/db.json`) kèm Audit Trail (`data/audit.jsonl`). Xem hướng dẫn chạy tại [`../README.md`](../README.md).

## 11. Tài liệu liên quan

- [`C4_MODEL.md`](./C4_MODEL.md): sơ đồ C4 và luồng tương tác.
- [`SRS.md`](./SRS.md): đặc tả yêu cầu phần mềm.
- [`TEST_REPORT.md`](./TEST_REPORT.md): kế hoạch kiểm thử và bằng chứng khảo sát.
- [`TRACEABILITY.md`](./TRACEABILITY.md): ma trận truy vết yêu cầu.
