# Badminton Connect — ghep_san_cau_long_173820_n18

> Nền tảng web kết nối và ghép nhóm người chơi cầu lông vãng lai theo khu vực, trình độ và khung giờ tại Hà Nội, tích hợp bản đồ trực quan và cơ chế chống đặt trùng chỗ (anti-overbooking).

## 1. Giới thiệu sản phẩm

- **Bài toán / người dùng đích:**
  Việc tìm kèo đánh cầu lông vãng lai tại Hà Nội hiện chủ yếu thực hiện thủ công trên các hội nhóm mạng xã hội, dễ trôi bài, thiếu bộ lọc theo khu vực/trình độ/khung giờ và thiếu cơ chế kiểm soát uy tín khi hủy kèo sát giờ. Hệ thống phục vụ 3 nhóm người dùng:
  - **Người chơi vãng lai (`Player`):** Tìm kèo phù hợp khu vực, thời gian, trình độ, chi phí minh bạch và đăng ký giữ chỗ nhanh.
  - **Chủ nhóm / Chủ sân (`Host`):** Đăng ca tuyển người, kiểm tra uy tín người xin ghép, duyệt/từ chối yêu cầu và quản lý chỗ trống.
  - **Quản trị viên (`Admin`):** Xác thực tài khoản chủ sân, xử lý báo cáo vi phạm, khóa/mở khóa tài khoản vi phạm và theo dõi thống kê hệ thống.
- **Tính năng chính của MVP:**
  1. **Tìm kiếm & lọc kèo đa tiêu chí:** Lọc theo quận/huyện Hà Nội, ngày chơi, khung giờ, dải trình độ (`Newbie` đến `Giỏi`), mức giá tối đa và tìm từ khóa không phân biệt dấu.
  2. **Bản đồ tương tác Hà Nội:** Hiển thị vị trí các cụm sân qua Leaflet + OpenStreetMap, hỗ trợ định vị người dùng và chọn ghim sân trực tiếp.
  3. **Ghép sân & chống đặt trùng chỗ (Anti-Overbooking):** Áp dụng câu lệnh `UPDATE ... WHERE slot_trong >= n` nguyên tử ở tầng CSDL kết hợp chỉ mục duy nhất `uq_booking_active` chống gửi trùng.
  4. **Đánh giá chéo & điểm uy tín:** Chỉ mở khóa sau khi trận kết thúc, tự động tính điểm trung bình và gắn nhãn `"Uy tín"` hoặc cảnh báo `"Tài khoản thường xuyên bùng kèo"`.
  5. **Bảo vệ riêng tư liên hệ & quản trị:** Ẩn email/số điện thoại công khai, chỉ hiển thị số điện thoại hai chiều khi yêu cầu ghép sân được duyệt; hỗ trợ báo cáo vi phạm và kiểm duyệt của Admin.
- **Link triển khai trực tuyến & tài khoản demo (Synthetic):**
  - **Frontend Web (Netlify):** [https://eclectic-eclair-a19237.netlify.app/](https://eclectic-eclair-a19237.netlify.app/)
  - **Backend API (Render):** [https://badminton-backend-xlwc.onrender.com](https://badminton-backend-xlwc.onrender.com) (Swagger UI tại `/docs`, kiểm tra trạng thái tại `/api/health`)
  - **Tài khoản demo (dữ liệu mô phỏng trong `src/seed.py`):**
    - **Người chơi (`Player`):** tên đăng nhập `thao` · mật khẩu `123456` (các tài khoản khác: `nam`, `minh`, `linh`, `quang` / `123456`)
    - **Chủ sân / Chủ nhóm (`Host` đã xác thực):** tên đăng nhập `host_hung` · mật khẩu `123456` (ngoài ra có `host_lan` / `123456`)
    - **Quản trị viên (`Admin` — chỉ dùng kiểm thử nội bộ):** tên đăng nhập `admin` · mật khẩu `admin123` (có thể đổi qua biến môi trường `ADMIN_PASSWORD`)
- **Video demo, khảo sát & review chéo:**
  - **Video demo:** https://drive.google.com/file/d/1J8UrcekKstFIWGVTMO7pyw9YkWajr-IR/view?usp=sharing
  - **Khảo sát người dùng:** Form điền khảo sát nhu cầu ([Google Form](https://docs.google.com/forms/d/1eJXDNfF8YoB7Qq-RRGCxwijYEdgu2YAbLdOJmZ13IWQ/viewform)) · Báo cáo tổng hợp & dữ liệu ẩn danh (Khảo sát nhu cầu `n = 15` & Khảo sát trải nghiệm `n = 18`): [`report/SURVEY_REPORT.md`](report/SURVEY_REPORT.md), [`report/survey_nhu_cau_anonymized.csv`](report/survey_nhu_cau_anonymized.csv), [`report/survey_trai_nghiem_anonymized.csv`](report/survey_trai_nghiem_anonymized.csv).
  - **Review chéo theo phân công (Nhóm 11 — `dat_lich_nha_khoa_173820_n11`):** [`report/ReviewCheo_N11.md`](report/ReviewCheo_N11.md) *(ngoài ra có bản tham khảo đã review trước đó cho Nhóm 24 tại [`report/PEER_REVIEW_N24.md`](report/PEER_REVIEW_N24.md))*.

## 2. Phạm vi MVP (Bảng Đã làm / Chưa làm)

### Tổng quan phạm vi

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Đăng ký/đăng nhập JWT + bcrypt + giới hạn đăng nhập sai (`ratelimit.py`); quên/đổi mật khẩu; tìm kiếm & lọc kèo nâng cao; bản đồ tương tác Leaflet/OpenStreetMap; tạo/sửa/đóng/mở lại/hủy kèo cho Host đã xác thực; đăng ký ghép sân & trừ/hoàn slot nguyên tử chống Overbooking; ẩn/lộ SĐT hai chiều theo trạng thái duyệt (NFR-04); đánh giá chéo & tính điểm uy tín (FR-10, FR-11); trang Quản trị viên & xử lý báo cáo vi phạm; thông báo thời gian thực WebSocket `/ws`, nhắc lịch trong ứng dụng & xuất lịch `.ics`; bộ kiểm thử tự động (`unittest` + `pytest` đa luồng & phân quyền); triển khai Netlify & Render. |
| 🟡 Giả lập | Gửi mã OTP qua SMS/Email (`OTP_DEV_MODE=1` trả `otp_demo` và ghi log console để demo); thanh toán cọc nội bộ (`payments` với trạng thái `paid`/`refunded`/`forfeited` và luật hoàn/mất cọc trước 2 giờ, chưa gọi webhook cổng thật); nhắc lịch ngoại tuyến chưa gửi SMS/Email/Push. |
| ⬜ Chưa làm | Tích hợp cổng thanh toán MoMo/VNPay sandbox/production qua Webhook; tích hợp nhà cung cấp SMS/Email OTP thật; thông báo đẩy ngoại tuyến (FCM/APNs); thu hồi JWT khi đổi mật khẩu (token blacklist); xác thực OTP lại khi thay đổi SĐT/email trong hồ sơ; Redis pub/sub khi mở rộng nhiều worker. |
| 🚫 Ngoài phạm vi | Quản lý bán hàng căn-tin tại sân; đặt lịch thuê sân cố định theo quý/năm cho doanh nghiệp. |

### Đối chiếu chi tiết 5 nhóm chức năng trọng tâm

| Nhóm chức năng | Phần đã cài đặt trong mã nguồn (`src/`) | Phần đang giả lập / chưa cài đặt |
|---|---|---|
| **1. Xác thực OTP (`FR-01`)** | Sinh mã OTP 6 số, lưu bản băm HMAC-SHA256 (`otp_codes`), hết hạn sau 5 phút, giới hạn gửi lại 30 giây, khóa mã sau 5 lần nhập sai; luồng kích hoạt tài khoản và quên mật khẩu. | Chưa kết nối nhà cung cấp SMS/Email thật; mặc định `OTP_DEV_MODE=1` in mã ra console và trả `otp_demo` trong phản hồi API. |
| **2. Thanh toán cọc (`UC-01`)** | Bảng `payments` (`momo`/`vnpay`/`bank`), mã giao dịch duy nhất, hoàn cọc khi Host từ chối/hủy kèo hoặc Player hủy trước ≥ 2 giờ, giữ cọc khi hủy sát giờ. | Chưa kết nối API/Webhook cổng thanh toán MoMo/VNPay thật; giao dịch được xác nhận nội bộ trong `services.create_booking`. |
| **3. Đánh giá & điểm uy tín (`FR-10`, `FR-11`)** | Chỉ mở khóa sau khi trận kết thúc, mỗi lượt chỉ đánh giá 1 lần (`uq_review_once`), đánh giá chéo Host↔Player, tự tính điểm trung bình và gắn nhãn `"Uy tín"` / cảnh báo `"Tài khoản thường xuyên bùng kèo"`. | Chưa có cơ chế khiếu nại tự động hoặc trọng số suy giảm theo thời gian của đánh giá cũ. |
| **4. Quản trị (`Admin`)** | Xác thực/thu hồi quyền chủ sân, khóa/mở khóa tài khoản vi phạm (chặn cả JWT cũ), tiếp nhận & xử lý báo cáo vi phạm (`reports`), hủy kèo vi phạm, xem thống kê hệ thống (`/api/admin/stats`). | Chưa có nhật ký kiểm toán thao tác quản trị (audit log) dạng bảng riêng hoặc phân cấp nhiều quyền admin. |
| **5. Nhắc lịch (`FR-09`)** | Tác vụ nền `scheduler_loop` (mỗi 60 giây) tạo thông báo nhắc trước 120 phút cho Player & Host, đẩy tức thời qua WebSocket `/ws`, hỗ trợ xuất tệp `.ics` vào Google Calendar / Lịch. | Chưa gửi nhắc lịch qua SMS, Email hoặc Mobile/Web Push khi người dùng đóng hoàn toàn trình duyệt. |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
    User([Player / Host / Admin]) -->|HTTPS + WSS| UI[Frontend Web: HTML5, CSS3, Vanilla JS, Leaflet - Netlify / Static]
    UI -->|REST API JSON + JWT / WebSocket /ws| API[Backend API: Python, FastAPI, Uvicorn - Render]
    API -->|SQLAlchemy ORM| DB[(Database: SQLite WAL / PostgreSQL)]
    UI -->|Tile Layer & Geocoding| Map([OpenStreetMap / Nominatim])
```

- **Ngôn ngữ & Framework:** Python 3.11+ (hỗ trợ Python 3.10+), FastAPI, Uvicorn, SQLAlchemy ORM, Pydantic, `bcrypt`, `PyJWT`; Frontend dùng HTML5, CSS3, Vanilla JavaScript, Leaflet.js (OpenStreetMap).
- **Cơ sở dữ liệu (8 bảng trong `src/models.py`):** `users`, `courts`, `bookings`, `payments`, `reviews`, `notifications`, `reports`, `otp_codes` (có cơ chế tự sao lưu và chuyển đổi từ CSDL cũ 3 bảng tại `src/legacy_migration.py`).
- **Cấu trúc thư mục mã nguồn (`src/`):**
  - `main.py`: Khởi tạo ứng dụng FastAPI, CORS, WebSocket `/ws`, tác vụ định kỳ `scheduler_loop` và phục vụ `frontend/` tại `/`.
  - `database.py`, `models.py`, `schemas.py`: Kết nối SQLite (bật `PRAGMA foreign_keys=ON` và `WAL`), định nghĩa 8 bảng và lược đồ Pydantic.
  - `rules.py`, `services.py`, `security.py`, `ratelimit.py`, `realtime.py`: Luật nghiệp vụ thuần Python, khóa luồng chống overbooking, JWT/bcrypt/phân quyền, chống dò mật khẩu và hub WebSocket.
  - `routers/`: `auth.py`, `users.py`, `courts.py`, `bookings.py`, `reviews.py`, `notifications.py`, `reports.py`, `admin.py`.
  - `seed.py`, `legacy_migration.py`: Nạp dữ liệu demo synthetic và chuyển đổi dữ liệu cũ.
  - `frontend/`: `index.html`, `login.html`, `style.css`, `common.js`, `main.js`, `host.js`, `extras.js`, `login.js`, `favicon.svg`, `manifest.json`.
  - `tests/`: `conftest.py`, `test_rules.py`, `test_ratelimit.py`, `test_legacy_migration.py`, `test_api.py`.

## 4. Cài đặt & cách sử dụng

**Yêu cầu môi trường:** Python 3.10+ (khuyến nghị Python 3.11) và trình duyệt web hiện đại.

### Cài đặt & chạy cục bộ

```bash
# 1. Di chuyển vào thư mục mã nguồn của nhóm
cd submissions/ghep_san_cau_long_173820_n18/src

# 2. Tạo môi trường ảo và cài đặt thư viện
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate

pip install -r requirements.txt

# 3. Khởi chạy máy chủ Backend (tự động nạp dữ liệu mẫu synthetic)
uvicorn main:app --reload
# Backend chạy tại: http://127.0.0.1:8000 (Tài liệu API: http://127.0.0.1:8000/docs)
```

*Để chạy Frontend cục bộ:* Mở trực tiếp file `src/frontend/index.html` bằng tiện ích Live Server trên VS Code (hoặc truy cập trực tiếp đường link Web đã deploy trên Netlify: [https://eclectic-eclair-a19237.netlify.app/](https://eclectic-eclair-a19237.netlify.app/)).

**Dữ liệu & tài khoản mẫu (Synthetic):**
Hệ thống tự động sinh sẵn các ca đánh cầu lông mô phỏng tại các quận ở Hà Nội (Bách Khoa, Cầu Giấy, Thanh Xuân, Hà Đông) thông qua `seed.py`. Người kiểm thử có thể tạo nhanh tài khoản mới ở màn hình Đăng nhập với vai trò `Player` hoặc `Host`.

**Kịch bản sử dụng:**
1. *Kịch bản 1 — Tìm kiếm và lọc sân theo khu vực/giờ:* Người chơi mở trang chủ → Chọn bộ lọc Quận (ví dụ: Hai Bà Trưng) và ngày chơi → Hệ thống trả về danh sách các ca đánh phù hợp dưới 0.5 giây kèm vị trí ghim trên bản đồ.
2. *Kịch bản 2 — Đăng ký ghép sân & trừ slot tự động:* Người chơi đăng nhập → Chọn ca đánh còn chỗ trống (ví dụ: `4/6 chỗ trống`) → Bấm **"Xin ghép sân"** → Hệ thống xác nhận đặt chỗ và cập nhật số chỗ trống giảm xuống còn `3/6`.
3. *Kịch bản 3 — Chủ sân tạo ca vãng lai mới:* Người dùng đăng nhập với vai trò Host → Mở mục tạo ca vãng lai → Nhập thông tin sân, tọa độ, thời gian, số slot và chi phí → Bấm lưu → Ca đánh mới xuất hiện ngay trên danh sách tìm kiếm và bản đồ.

| Biến môi trường | Mặc định | Ý nghĩa |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./badminton.db` | Chuỗi kết nối CSDL (SQLite hoặc PostgreSQL) |
| `SECRET_KEY` | `khoa_bi_mat_cua_do_an` | Khóa ký JWT & HMAC OTP (bắt buộc thay đổi khi triển khai thật) |
| `ADMIN_PASSWORD` | `admin123` | Mật khẩu khởi tạo tài khoản `admin` |
| `SEED_DEMO` | `1` | `1` để tự nạp dữ liệu demo khi DB trống; `0` để tắt |
| `OTP_DEV_MODE` | `1` | `1` trả `otp_demo` trong API để thử nghiệm không cần SMS/Email |
| `DISABLE_SCHEDULER` | `0` | `1` để tắt vòng lặp nhắc lịch tự động (dùng khi test) |

### Chạy kiểm thử

```bash
# Tại thư mục submissions/ghep_san_cau_long_173820_n18/src

# 1. Chạy toàn bộ bộ kiểm thử (unit + integration API, gồm test tranh chỗ cuối & phân quyền)
pytest -q

# 2. Chạy riêng unit test thuần Python (không cần cài thêm thư viện ngoài)
python -m unittest tests.test_rules tests.test_legacy_migration tests.test_ratelimit -v
```

Để kiểm tra cấu trúc thư mục nộp bài trước khi push PR (tại thư mục gốc repo):

```bash
python scripts/validate_submission.py submissions/ghep_san_cau_long_173820_n18
```

### Dữ liệu & tài khoản mẫu (Synthetic)

Khi khởi chạy lần đầu, `seed.py` tự tạo các ca đánh mẫu tại Hà Nội (Hai Bà Trưng, Thanh Xuân, Cầu Giấy, Nam Từ Liêm, Long Biên, Hà Đông) và các tài khoản thử nghiệm:
- **Người chơi (`Player`):** `thao` / `123456` (hoặc `nam`, `minh`, `linh`, `quang` / `123456`)
- **Chủ sân (`Host` đã xác thực):** `host_hung` / `123456` (hoặc `host_lan` / `123456`)
- **Quản trị viên (`Admin`):** `admin` / `admin123`

### Kịch bản sử dụng & kiểm chứng chính

1. **Kịch bản 1 — Tìm kiếm, lọc kèo & xem bản đồ (Player):** Mở trang chủ → chọn bộ lọc Quận (ví dụ `Hai Bà Trưng`), ngày chơi và trình độ → danh sách kèo và ghim tọa độ trên bản đồ cập nhật khớp bộ lọc, không lộ SĐT chủ sân khi chưa được duyệt.
2. **Kịch bản 2 — Xin ghép sân, chống Overbooking & bảo vệ SĐT (Player & Host):** Đăng nhập bằng `thao` / `123456` → chọn kèo còn chỗ trống → bấm **"Xin ghép sân"** (và chọn phương thức cọc giả lập nếu kèo có cọc) → số chỗ trống giảm nguyên tử; nếu nhiều người cùng bấm vào slot cuối, chỉ 1 người giữ được chỗ và các yêu cầu sau nhận HTTP `409` (*"Đã kín chỗ!"*). Sau đó đăng nhập `host_hung` / `123456` để duyệt yêu cầu, lúc này SĐT hai bên mới được hiển thị.
3. **Kịch bản 3 — Tạo kèo mới, đánh giá sau trận & quản trị (Host & Admin):** Chủ sân `host_hung` tạo ca vãng lai mới (hệ thống chặn ngày giờ trong quá khứ); sau khi trận kết thúc, hai bên đánh giá chéo để cập nhật điểm uy tín; hoặc đăng nhập `admin` / `admin123` để xác thực chủ sân mới và xử lý báo cáo vi phạm.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP & triển khai Cloud | Đóng băng phạm vi MVP; deploy Frontend lên Netlify và Backend FastAPI lên Render; hoàn thiện README 6 mục | Thành viên 1, Thành viên 2 | Web chạy ổn định trực tuyến; README đầy đủ 6 mục | ✅ |
| 12 | Kiểm thử & tích hợp | Viết unit test (`test_rules`, `test_ratelimit`, `test_legacy_migration`) và integration test (`test_api.py` có test tranh slot cuối & phân quyền) | Thành viên 2 | Bộ test tự động hoàn chỉnh và tái lập được | ✅ |
| 13 | Bảo mật & tối ưu hiệu năng | Rà soát phân quyền JWT, ẩn SĐT theo trạng thái duyệt, chống dò mật khẩu, cập nhật slot realtime qua WebSocket | Thành viên 2, Thành viên 1 | Phân quyền chặt chẽ; không lộ dữ liệu nhạy cảm | ✅ |
| 14 | Khảo sát, review chéo & video demo | Tổng hợp khảo sát người dùng ẩn danh; thực hiện review chéo theo phân công; quay video demo | Thành viên 1, Thành viên 2 | Có báo cáo khảo sát, bài review chéo và video demo | 🚧 |
| 15 | Nghiệm thu & hoàn thiện hồ sơ cuối kỳ | Đồng bộ báo cáo, slide, tài liệu SDLC (SRS/RTM/C4/ERD/OpenAPI/Test/AI_USAGE) và phiếu trả lời BKT-3 | Thành viên 1, Thành viên 2 | Đầy đủ artifact trên PR và PDF khớp commit hash trên Teams | 🚧 |

## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n18` (Chi tiết phân công & đóng góp xem trong [`CONTRIBUTIONS.md`](CONTRIBUTIONS.md); không ghi MSSV thật, họ tên đầy đủ hay email cá nhân trên repo công khai).
- **Thành viên:**
  - **`173820_n18_tv1` (BA / Frontend):** Phân tích nghiệp vụ, giao diện HTML/CSS/JS + bản đồ Leaflet, khảo sát người dùng, báo cáo & slide.
  - **`173820_n18_tv2` (BA / Backend / QA):** Phân tích nghiệp vụ, kiến trúc FastAPI/SQLAlchemy, xử lý đồng thời, bảo mật, triển khai Render & kiểm thử.
- **Xác nhận Zero PII/PHI & bảo mật repo công khai:** Toàn bộ dữ liệu người dùng, lịch sử đặt sân, đánh giá trong `seed.py` và dữ liệu khảo sát đính kèm đều là dữ liệu mô phỏng hoặc đã ẩn danh; không commit `.env`, mật khẩu thật, API key, email cá nhân hay mã truy cập chỉnh sửa Drive/Form.
- **Công cụ AI đã sử dụng & phạm vi:** Sử dụng trợ lý AI hỗ trợ rà soát cấu trúc RESTful API, giao diện Responsive, kịch bản kiểm thử đồng thời và chuẩn hóa tài liệu kỹ thuật; mọi mã nguồn, sơ đồ và tài liệu đều được thành viên kiểm thử, đối chiếu và chịu trách nhiệm (chi tiết xem `AI_USAGE.md`).
- **Dữ liệu / Tệp lớn (>10MB):** Không lưu tệp >10MB trực tiếp trong Git; các tệp dung lượng lớn (nếu có, như video demo bản gốc) được lưu trên nền tảng ngoài và dẫn liên kết tại đây.

## Cấu trúc thư mục bài nộp

- `README.md` — Tài liệu tổng quan, hướng dẫn cài đặt/cấu hình/chạy/kiểm thử/demo và bảng Đã làm/Chưa làm
- `submission.json` — Metadata nhóm và mã case study (`CS-16`, `ghep_san_cau_long`)
- `report/` — Báo cáo cuối kỳ, báo cáo khảo sát đã ẩn danh, tài liệu đặc tả/kiến trúc/kiểm thử/review chéo
- `slides/` — Slide bảo vệ đồ án
- `src/` — Mã nguồn Backend (FastAPI), Frontend (HTML/CSS/JS/Leaflet) và bộ kiểm thử `tests/`