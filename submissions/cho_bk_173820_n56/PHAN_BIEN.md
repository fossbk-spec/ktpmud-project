# GIẢI TRÌNH PHẢN BIỆN — NHÓM 56 (`173820_n56` / CS-13 - CHỢ BK)

- **Đề tài:** Xây dựng hệ thống mua bán đồ cũ cho sinh viên Đại học Bách khoa Hà Nội (Chợ BK)
- **Mã lớp / Nhóm:** `173820` — Nhóm `56` (`173820_n56_tv1`, `173820_n56_tv2`, `173820_n56_tv3`)
- **Pull Request:** `https://github.com/fossbk-spec/ktpmud-project/pull/68`
- **Bản demo trực tuyến:** `https://vocal-babka-db2d30.netlify.app/`

Tài liệu này giải trình chi tiết 3 câu hỏi phản biện của GVHD đối với Pull Request #68.

---

## Câu 1: Vì sao `src/` chỉ có 1 file `index.html` và giới hạn của kiến trúc này?

### 1.1. Bối cảnh và lý do lựa chọn kiến trúc
Ở giai đoạn khởi tạo, nhóm đã thử nghiệm bằng **Google Sheets + AppSheet** nhưng gặp 3 hạn chế lớn: giao diện cứng nhắc khó tùy biến cho sàn giao dịch sinh viên, tốc độ chậm khi lượng tin tăng và khó xử lý các luồng lọc đa tiêu chí / chat nội bộ (xem Mục 8.1a trong báo cáo).

Khi chuyển sang ứng dụng web, nhóm lựa chọn mô hình **Client-side Single-Page Application (SPA) không qua bước build (zero-build)** đóng gói trong một tệp duy nhất `src/index.html` gồm:
- **HTML5 + React 18 (UMD)** để xây dựng giao diện component động.
- **Tailwind CSS (CDN)** để tối ưu tốc độ thiết kế và khả năng hiển thị trên cả máy tính lẫn điện thoại.
- **Babel Standalone** để biên dịch trực tiếp JSX trên trình duyệt.
- **Firebase Realtime Database (REST API)** làm tầng lưu trữ dữ liệu JSON tree trực tuyến.

**Lý do chốt 1 file duy nhất:** Với phạm vi đồ án MVP và nhóm không chuyên sâu về cấu hình bundler, kiến trúc này giúp:
1. **Triển khai & chạy thử tức thì:** Giảng viên/người chấm chỉ cần chạy `python -m http.server 8000` trong thư mục `src/` (hoặc mở trực tiếp link Netlify) mà không phải cài `node_modules`, cấu hình `.env` hay chạy lệnh build phức tạp.
2. **Giảm lỗi tương thích môi trường:** Tránh hoàn toàn tình trạng lỗi phiên bản Node/npm khi chấm bài.
3. **Đủ đáp ứng luồng nghiệp vụ cốt lõi của MVP:** Xác thực email `@sis.hust.edu.vn`, đăng/sửa/xóa tin, đánh dấu *Đã bán*, tìm kiếm/lọc đa tiêu chí, chat trực tiếp, bookmark tin đã lưu, báo cáo khiếu nại và bảng quản trị Admin xuất CSV.

### 1.2. Vị trí tổ chức logic xử lý dữ liệu trong `src/index.html`
Toàn bộ mã nguồn được tổ chức bên trong khối `<script type="text/babel">` của `src/index.html` theo từng nhóm chức năng rõ ràng:
- **Cấu hình & kết nối dữ liệu:** Gọi **Firebase Realtime Database qua REST API** (`fetch`) thao tác với các node dữ liệu chính (`vai_tro`, `nguoi_dung`, `danh_muc`, `bai_dang`, `anh_bai_dang`, `hoi_thoai`, `tin_nhan`, `khieu_nai`, danh sách tin đã lưu).
- **Xác thực & phiên đăng nhập:** Kiểm tra định dạng email `@sis.hust.edu.vn`, băm mật khẩu bằng **`SHA-256`** (xác thực nội bộ mức MVP) và quản lý trạng thái phân quyền (Sinh viên / Quản trị viên).
- **Xử lý nghiệp vụ & giao diện:** Các component React tách biệt cho Bảng tin & Bộ lọc, Chi tiết sản phẩm, Đăng/Quản lý tin (ảnh lưu dạng `Base64/URL`), Khung chat theo từng bài đăng, Hồ sơ cá nhân, Gửi báo cáo khiếu nại và Trung tâm Quản trị (5 phân khu + xuất `.CSV`).

### 1.3. Ba giới hạn kỹ thuật chính và hướng khắc phục
1. **Hiệu năng tải ban đầu & dung lượng dữ liệu:** Biên dịch JSX trực tiếp trên trình duyệt (Babel Standalone) cộng với ảnh lưu dưới dạng `Base64/URL` làm tăng kích thước tải ban đầu và bộ nhớ khi số lượng bài đăng lớn.
   - *Hướng khắc phục:* Tách sang Vite/React build tĩnh và chuyển lưu trữ ảnh sang Firebase Storage / Cloud Object Storage.
2. **Khả năng bảo trì & kiểm thử tự động (CI/CD):** Toàn bộ component và logic nằm chung một tệp khiến việc chia module, làm việc nhóm song song trên Git và viết unit/integration/E2E test tự động gặp khó khăn.
   - *Hướng khắc phục:* Tách thư mục theo mô hình chuẩn (`components/`, `services/`, `utils/`), bổ sung bộ kiểm thử tự động (Vitest/Playwright) tích hợp vào GitHub Actions.
3. **Bảo mật & phân quyền phía client:** Kiểm tra quyền Admin, mã hóa và gọi REST API hiện thực hiện từ trình duyệt (chưa có server/BFF trung gian và chưa qua Firebase Auth).
   - *Hướng khắc phục:* Chuyển logic xác thực/phân quyền sang server hoặc Firebase Authentication, bật xác thực OTP tự động qua email `@sis.hust.edu.vn` và siết chặt Realtime Database Security Rules.

---

## Câu 2: Vì sao PR chưa có test report và báo cáo bảo mật/AI riêng?

Nhóm **không bỏ qua** các nội dung này mà đã gộp và trình bày đầy đủ trong **Báo cáo cuối kỳ (`report/`, Mục IX)** và tệp **`AI_USAGE.md`** trên PR #68. Dưới đây là tóm tắt trực tiếp kèm số liệu thật:

### 2.1. Tổng hợp kết quả kiểm thử thực tế (Báo cáo Mục 9.2 – 9.4)
- **Kiểm thử chức năng (hộp đen, bám sát User Stories & BDD tại Mục 6.3):**
  - Tổng số test case: **15 TC** (`TC01` → `TC15`).
  - Số test case Đạt: **14/15 (93,3%)** — bao gồm đăng nhập email `@sis.hust.edu.vn`, chặn email ngoài trường, báo lỗi sai mật khẩu, đăng tin hợp lệ/thiếu giá, đánh dấu *Đã bán*, xóa bài, tìm kiếm/lọc & không có kết quả, mở/lưu lịch sử chat, duyệt/gỡ bài và xử lý khiếu nại phía Admin.
  - Số test case Không đạt: **1/15 (`TC04` – Xác thực OTP tự động)** — hiện MVP chưa tích hợp dịch vụ gửi mã OTP tự động về email `@sis.hust.edu.vn` (đã ghi nhận trung thực trong Mục 9.2, 9.3 và 10.2).
- **Đánh giá chỉ số phi chức năng (NFR – Mục 9.4):**
  - **Đạt:** `NFR-01` thời gian phản hồi (`< 3s` so với mục tiêu `<= 5s`), `NFR-04` phân quyền hiển thị Admin, `NFR-05` thời gian đăng tin (`< 1 phút` so với mục tiêu `<= 3 phút`), `NFR-06` độ ổn định demo Netlify (`>= 90%`), `NFR-07` sao lưu dữ liệu hằng ngày.
  - **Chưa đạt mục tiêu đầy đủ:** `NFR-02` tải đồng thời (mới thực nghiệm `> 30` người dùng so với mục tiêu `100`), `NFR-03` bảo mật mật khẩu & OTP (đã băm `SHA-256`, chưa có OTP hết hạn sau 5 phút).
- **Khảo sát trải nghiệm người dùng MVP (`n = 21`, ẩn danh – Mục 10.3):**
  - Giao diện dễ dùng: **`4,57/5`** (cao nhất); Nhắn tin trực tiếp: **`4,29/5`**; Hài lòng chung: **`4,24/5`**; Đăng bán & quản lý tin: **`4,38/5`**; Tìm kiếm & lọc: **`4,14/5`**; Báo cáo/khiếu nại: **`4,14/5`** (thấp nhất nhóm chức năng, cần làm nút nổi bật hơn).
  - Tính năng người dùng ưu tiên tiếp theo: Đánh giá uy tín người bán (**`81%`**), Xác thực OTP email (**`66,7%`**), Thông báo realtime (**`57,1%`**).

### 2.2. Hai rủi ro lớn nhất (Bảo mật & AI) và biện pháp kiểm soát (Mục 3.4 & 9.5)
1. **Rủi ro bảo mật — Chưa có OTP tự động & phân quyền/gọi DB trực tiếp từ frontend:**
   - *Rủi ro:* Do gọi trực tiếp Firebase Realtime Database (REST API) từ trình duyệt và chưa xác thực OTP thật, người dùng ngoài có thể nhập email `@sis.hust.edu.vn` chưa sở hữu thật hoặc dò cấu trúc dữ liệu nếu Security Rules lỏng. Tài khoản demo (`123456`, `Admin@123`) đang công khai để phục vụ chấm bài.
   - *Biện pháp đã áp dụng:* Chỉ sử dụng **dữ liệu giả lập** trên bản demo Netlify; mã hóa mật khẩu bằng `SHA-256`; kiểm tra định dạng đầu vào và phân quyền hiển thị theo vai trò trên giao diện; ghi nhận rõ đây là giới hạn MVP (bắt buộc đổi mật khẩu, bật Firebase Auth/OTP và siết Security Rules trước khi vận hành thực tế).
2. **Rủi ro AI — Sinh mã/tài liệu sai lệch & rò rỉ thông tin cá nhân (Zero PII):**
   - *Rủi ro:* Công cụ AI dễ sinh mô tả sai so với sản phẩm thực tế (ví dụ nhầm sang Firestore, nhắc tới tính năng giỏ hàng không tồn tại) hoặc để sót thông tin cá nhân trên repo công khai.
   - *Biện pháp đã áp dụng:* Khai báo minh bạch **3 công cụ AI** đã dùng (**ChatGPT, Gemini, Claude (Anthropic)**) trong `AI_USAGE.md` và Mục 9.5b. Mọi đầu ra của AI đều được các thành viên (`173820_n56_tv1`, `173820_n56_tv2`, `173820_n56_tv3`) đọc duyệt chéo, đối chiếu trực tiếp với sản phẩm demo thật để loại bỏ chi tiết sai lệch; đồng thời rà soát **Zero PII** trên toàn bộ tệp đẩy lên GitHub.

---

## Câu 3: Xác nhận bản slide trong `report/` và cấu trúc trình bày

### 3.1. Xác nhận bản slide chính thức
- Tệp **`report/173820_N56_slideg.pdf`** là **bản slide trình bày chính thức** của Nhóm 56.
- Nhóm xuất từ Canva sang định dạng PDF trên GitHub để đảm bảo bố cục, hình ảnh chụp màn hình thật và font chữ hiển thị đồng nhất trên mọi thiết bị khi chấm (bản báo cáo/slide đầy đủ thông tin hành chính phục vụ lưu trữ học phần đã được nộp trên MS Teams / Google Drive theo đúng quy định lớp).

### 3.2. Cấu trúc trình bày bảo vệ dự kiến (7–10 phút)
1. **Bài toán thực tế & Khảo sát nhu cầu ban đầu (~1 phút):** Dẫn số liệu khảo sát `n = 34` (88,2% lo ngại lừa đảo/mất cọc, 55,9% sản phẩm không đúng mô tả) và lý do chọn xây dựng kênh nội bộ Chợ BK.
2. **Kiến trúc giải pháp & Chuyển đổi công nghệ (~1,5 phút):** Quá trình chuyển từ AppSheet sang SPA (`src/index.html`: React 18 UMD + Tailwind CSS + Babel Standalone) kết nối Firebase Realtime Database (REST API) và triển khai Netlify; nêu ngắn gọn giới hạn của mô hình 1 file.
3. **Demo trực tiếp sản phẩm trên Netlify (~3 phút):** Truy cập `https://vocal-babka-db2d30.netlify.app/`, thao tác trực tiếp theo 3 vai trò/luồng chính:
   - Đăng nhập bằng `@sis.hust.edu.vn` & chặn email ngoài trường.
   - Đăng tin mới, tìm kiếm/lọc đa tiêu chí, lưu tin yêu thích, chat trực tiếp & đánh dấu *Đã bán*.
   - Gửi báo cáo khiếu nại & xử lý trên Trung tâm Quản trị Admin (kèm xuất CSV).
4. **Kiểm thử, Bảo mật/AI & Khảo sát trải nghiệm MVP (~1,5 phút):** Công bố trung thực **14/15 TC (93,3%)** (`TC04` OTP chưa đạt), rủi ro bảo mật/AI và kết quả khảo sát `n = 21` (`4,24/5` hài lòng chung).
5. **Hạn chế, Hướng phát triển & Q&A (~1–2 phút):** Tự động hóa OTP email, bổ sung đánh giá uy tín người bán sau giao dịch, siết Security Rules và trả lời câu hỏi của hội đồng.
---

## Cập nhật bổ sung trước khi bảo vệ (PR #68)

Nhằm đảm bảo sự đồng bộ giữa mã nguồn thực tế, báo cáo và tài liệu thuyết trình, nhóm đã chủ động cập nhật đồng thời cả **Báo cáo cuối kỳ** và **Slide bảo vệ** trong `report/`:

1. **Báo cáo cuối kỳ (`report/` — bản ẩn danh Zero PII):**
   - Đồng bộ toàn bộ công nghệ sang **Firebase Realtime Database (REST API)**, `Xác thực nội bộ qua email @sis.hust.edu.vn + SHA-256 (MVP)` và lưu ảnh `Base64 / URL` trực tiếp trong `src/index.html`.
   - Cập nhật Mục 8.1b (React 18 UMD, Tailwind CSS CDN, Babel Standalone), Mục 8.4 (hướng dẫn chạy cục bộ bằng `python -m http.server 8000` trong `src/`), bổ sung **Claude (Anthropic)** tại Mục 9.5b.
   - Gắn minh chứng cụ thể (link Netlify, `src/index.html`, PR #68, video demo, khảo sát `n=21`) vào bảng chỉ số kỹ thuật NFR (Mục 9.4) và thêm **Mục 10.5** (Tóm tắt thông tin nộp bài & cập nhật cuối kỳ) ngay trước `XI. TÀI LIỆU THAM KHẢO`.
   - Đã làm mới Mục lục tự động và rà soát ẩn danh hoàn toàn (không chứa tên thật, MSSV, email cá nhân).

2. **Slide bảo vệ (`report/173820_N56_slideg.pdf`):**
   - Cập nhật đồng bộ số liệu, kiến trúc công nghệ (`Firebase Realtime Database (REST API)` + `src/index.html`) và kết quả kiểm thử (`14/15 TC`, ghi nhận rõ `TC04` chưa đạt) cho khớp hoàn toàn với báo cáo mới nhất.
   - Xuất bản PDF chính thức từ Canva để đảm bảo không vỡ font khi chấm và trình chiếu.








