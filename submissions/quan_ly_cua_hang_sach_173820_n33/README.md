# PinkBook Manager — quan_ly_cua_hang_sach_173820_n33

**PinkBook Manager** là hệ thống quản lý cửa hàng sách, hỗ trợ chủ cửa hàng và nhân viên quản lý sách, nhập hàng, bán hàng, khách hàng, nhân sự, chấm công và theo dõi hoạt động kinh doanh trên một nền tảng tập trung.

## 1. Giới thiệu sản phẩm

- **Bài toán / người dùng đích:** Cửa hàng sách cần quản lý đồng thời danh mục sách, tồn kho, nhập hàng, hóa đơn bán, khách hàng và nhân viên. Khi sử dụng sổ sách hoặc các bảng tính rời rạc, dữ liệu dễ sai lệch, việc tra cứu và tổng hợp mất thời gian. PinkBook Manager hướng đến chủ cửa hàng, quản lý và nhân viên bán hàng, giúp tập trung hóa các nghiệp vụ này.

- **Tính năng chính của MVP:**
  1. **Quản lý sách và kho:** Quản lý danh mục, thể loại, thông tin và giá sách; tìm kiếm, lọc dữ liệu; theo dõi số lượng tồn và vị trí lưu trữ.
  2. **Nhập hàng và bán hàng:** Lập phiếu nhập, quản lý nhà cung cấp, lập hóa đơn bán hàng, xử lý thanh toán và cập nhật tồn kho theo giao dịch.
  3. **Quản lý khách hàng:** Tra cứu, thêm và cập nhật hồ sơ khách hàng; quản lý thành viên và điểm tích lũy.
  4. **Quản lý nhân viên:** Quản lý tài khoản nhân viên, duyệt đăng ký, phân quyền và theo dõi thông tin nhân sự.
  5. **Chấm công và ca làm:** Theo dõi lịch/ca làm, nhiệm vụ và thao tác chấm công của nhân viên.
  6. **Thống kê:** Theo dõi tình hình bán hàng, doanh thu, kho, khách hàng và nhân viên.
  7. **Tài khoản và bảo mật:** Đăng nhập/đăng xuất, phiên đăng nhập bằng cookie và giới hạn quyền theo vai trò.

- **Demo trực tuyến:** https://pinkbook-manager-y6s4.onrender.com/
- **Tài khoản demo trực tuyến (Nhóm 33):** Số điện thoại `0901234567` — Mật khẩu `0123456789` (dùng để giảng viên/nhóm khác truy cập kiểm tra sản phẩm).
- **Mã nguồn ứng dụng:** https://github.com/daohailinh10-code/tao-web-quan-li
- **Ảnh chụp màn hình:** Đặt ảnh chụp giao diện tại `docs/screenshot-01.png` khi bổ sung vào repository.

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Hoàn thiện các phân hệ quản lý sách/kho, nhập hàng, bán hàng, khách hàng/thành viên, nhân viên, chấm công và thống kê. |
| ✅ Đã làm | Hoàn thiện API, xử lý nghiệp vụ, lưu trữ dữ liệu, đăng nhập/đăng xuất, phân quyền và kiểm soát phiên làm việc. |
| ✅ Đã làm | Hoàn thiện hướng dẫn cài đặt, cấu trúc mã nguồn và kiểm thử runtime kết hợp build frontend. |
| ⬜ Chưa làm trong MVP | Các tính năng mở rộng như đồng bộ nhiều chi nhánh, tích hợp máy quét mã vạch chuyên dụng và thanh toán trực tuyến. |
| 🚫 Ngoài phạm vi | Xây dựng sàn thương mại điện tử, quản lý vận chuyển/giao hàng và hệ thống kế toán chuyên sâu. |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
    User[Chủ cửa hàng / Nhân viên] --> UI[React + Vite]
    UI -->|HTTP REST / JSON| API[Node.js + Express]
    API --> Auth[Đăng nhập / Phân quyền / Session]
    API --> DB[(PGlite)]
    DB -. tùy chọn .-> PG[(PostgreSQL qua DATABASE_URL)]
```

- **Ngôn ngữ và framework:**
  - JavaScript (ES Modules).
  - Node.js `>=22.12.0`.
  - React `19.3.1`, Vite `8.3.5`.
  - Express `5.3.0`.
  - PGlite `0.5.12` làm cơ sở dữ liệu nhúng mặc định; có thể cấu hình kết nối PostgreSQL qua `DATABASE_URL`.
  - Node.js Test Runner dùng cho kiểm thử tự động.
- **Cấu trúc thư mục** (tính từ thư mục dự án):
  - `frontend/`: giao diện React, các màn hình quản lý và cấu hình Vite.
  - `server/`: REST API, xử lý nghiệp vụ, xác thực, schema và truy cập cơ sở dữ liệu.
  - `scripts/`: script chạy/dừng, sao lưu, khôi phục và di chuyển dữ liệu.
  - `tests/`: kiểm thử runtime.
  - `data/`: dữ liệu PGlite và thông tin khởi tạo cục bộ (được loại khỏi Git).
  - `package.json`, `package-lock.json`: khai báo và khóa phiên bản thư viện.

## 4. Cài đặt & cách sử dụng

**Yêu cầu:**
- Node.js phiên bản `22.12.0` trở lên.
- npm và Git.
- Không cần cài PostgreSQL khi sử dụng PGlite mặc định.

**Cài đặt trên máy local:**

```bash
git clone https://github.com/daohailinh10-code/ktpmud-project.git
cd ktpmud-project/submissions/quan_ly_cua_hang_sach_173820_n33/src
npm ci
```

Có thể tạo file cấu hình môi trường từ mẫu (không bắt buộc với cấu hình local mặc định):

```bash
cp .env.example .env
```

Trên Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

**Chạy ứng dụng ở chế độ phát triển:**

```bash
npm run dev
```

Lệnh trên khởi động cả backend và frontend:
- Frontend Vite: http://127.0.0.1:5173
- Backend API: http://127.0.0.1:3001

**Build và chạy chế độ production local:**

```bash
npm run build
npm start
``

Sau khi build, ứng dụng được phục vụ tại http://127.0.0.1:3001.

**Chạy kiểm thử:**

```bash
npm test
``

Lệnh `npm test` chạy `node --test tests/runtime.test.js` và tiếp tục build frontend nếu kiểm thử runtime thành công.

**Tài khoản và dữ liệu mẫu (synthetic):**

Khi khởi tạo cơ sở dữ liệu local mới bằng cấu hình mặc định, hệ thống tạo tài khoản chủ cửa hàng và dữ liệu sách mẫu:

| Thành phần | Giá trị mẫu |
|---|---|
| Vai trò | Chủ cửa hàng |
| Số điện thoại đăng nhập | `0901234567` |
| Mật khẩu mặc định local | `123456` |
| Sách mẫu | 4 đầu sách minh họa |
| Vị trí kho mẫu | 3 vị trí |
| Tồn kho ban đầu | 50 cuốn cho mỗi đầu sách mẫu |

Thông tin đăng nhập lần đầu cũng được ghi vào `data/first-login.txt` trên máy local. **Chỉ dùng tài khoản/mật khẩu mặc định cho môi trường demo local; hãy đổi mật khẩu ngay sau khi đăng nhập và không sử dụng mật khẩu này trên môi trường công khai.** Không commit file `.env`, `data/`, mật khẩu, token hoặc dữ liệu khách hàng thật lên Git.

**Kịch bản sử dụng:**

1. **Quản lý sách và vị trí kho:** Chủ cửa hàng đăng nhập → mở Quản lý sách → tìm kiếm/lọc hoặc thêm/cập nhật sách → kiểm tra số lượng và vị trí lưu trữ.
2. **Nhập hàng:** Mở Bán hàng/nhập hàng → nhập thông tin nhà cung cấp → chọn sách, số lượng, giá nhập và vị trí nhận → xác nhận phiếu → kiểm tra tồn kho và lịch sử phiếu nhập.
3. **Bán hàng và khách hàng thành viên:** Mở Bán hàng → chọn sách và số lượng → chọn hoặc tạo khách hàng → hoàn tất hóa đơn → kiểm tra hóa đơn, tồn kho và điểm tích lũy.
4. **Quản lý nhân viên và chấm công:** Chủ cửa hàng duyệt tài khoản nhân viên → quản lý ca làm → nhân viên đăng nhập → xem lịch/nhiệm vụ và thực hiện chấm công.
5. **Theo dõi hoạt động:** Mở Thống kê → xem các chỉ số bán hàng, doanh thu, tồn kho, khách hàng và nhân viên.

## 5. Kết quả thực hiện Tuần 11–15

Nhóm đã hoàn thành các hạng mục trong kế hoạch phát triển và hoàn thiện sản phẩm của giai đoạn Tuần 11–15.

| Tuần | Mục tiêu | Đầu việc đã thực hiện | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Hoàn thiện nghiệp vụ quản lý cốt lõi | Hoàn thiện quản lý sách, thể loại, giá bán, khách hàng, nhân viên và tài khoản | 202414217, 202413991 | Các phân hệ quản lý cốt lõi được tích hợp trong ứng dụng | ✅ |
| 12 | Hoàn thiện nhập hàng, bán hàng và kho | Hoàn thiện luồng nhập hàng, phiếu nhập, hóa đơn bán và cập nhật tồn kho | 202414217, 202413991 | Các thao tác nhập/bán được ghi nhận và phản ánh vào dữ liệu kho | ✅ |
| 13 | Hoàn thiện xác thực và kiểm thử | Hoàn thiện đăng nhập, đăng xuất, phân quyền; xây dựng kiểm thử runtime và kiểm tra build | 202414217, 202413991 | Có kiểm thử tự động và lệnh build frontend | ✅ |
| 14 | Hoàn thiện giao diện và tài liệu | Rà soát giao diện các phân hệ; hoàn thiện cấu trúc dự án, README, hướng dẫn cài đặt và tài liệu kỹ thuật | 202414217, 202413991 | Có hướng dẫn cài đặt, chạy, kiểm thử và mô tả kiến trúc | ✅ |
| 15 | Tổng hợp và bàn giao sản phẩm | Tích hợp các chức năng, rà soát hệ thống, chuẩn bị demo và hoàn thiện hồ sơ nộp bài | 202414217, 202413991 | Hoàn thiện sản phẩm MVP và hồ sơ nhóm theo yêu cầu | ✅ |

## 6. Nhóm & tuân thủ

- **Mã đề tài:** `CS-11` — `quan_ly_cua_hang_sach`.
- **Mã nhóm:** `173820_n33`.
- **Thành viên:**
  - `202414217` – Đào Thị Hải Linh.
  - `202413991` – Nguyễn Ngọc Bích.
- **Kịch bản:** `khong_ap_dung`.
- **Ngày nộp hồ sơ:** `2026-11-30`.
- **Zero PII/PHI:** Dữ liệu khởi tạo dùng để minh họa và kiểm thử là dữ liệu mẫu. Khi trình diễn, không sử dụng hoặc công khai thông tin cá nhân thật; không đưa dữ liệu nhạy cảm vào repository.
- **Công cụ AI đã sử dụng:** ChatGPT được dùng để hỗ trợ giải thích kỹ thuật, gợi ý và rà soát nội dung tài liệu, hỗ trợ phân tích lỗi và đề xuất cách cải thiện mã nguồn. Nhóm trực tiếp kiểm tra, chỉnh sửa và chịu trách nhiệm với mã nguồn cũng như sản phẩm bàn giao.
- **Dữ liệu lớn (>10MB):** Không sử dụng bộ dữ liệu lớn bên ngoài; dữ liệu minh họa được khởi tạo trực tiếp từ ứng dụng.


## 7. Tài liệu báo cáo và thuyết trình

Nội dung báo cáo và slide đã được đưa vào trực tiếp thư mục nộp bài để tiện xem, tìm kiếm và theo dõi phiên bản:

- **Báo cáo:** [report/BAO_CAO_NOI_DUNG.md](report/BAO_CAO_NOI_DUNG.md)
- **Nội dung thuyết trình:** [slides/NOI_DUNG_THUYET_TRINH.md](slides/NOI_DUNG_THUYET_TRINH.md)
- **Tài liệu phân tích và thiết kế:** xem các tệp trong thư mục [report/](report/)
- **Dàn ý slide:** [slides/OUTLINE.md](slides/OUTLINE.md)
- **Kết quả kiểm thử:** [report/TEST_RESULTS.md](report/TEST_RESULTS.md)
- **Đánh giá chéo Nhóm 26:** [CROSS_REVIEW.md](CROSS_REVIEW.md)

Hai tệp Markdown là bản nội dung để tra cứu trong GitHub; các hình ảnh, sơ đồ và bố cục trình chiếu vẫn nằm trong bản PDF/DOCX gốc đã hiệu đính.
