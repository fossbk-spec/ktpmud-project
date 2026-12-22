# Báo cáo bảo mật & đánh giá AI: che_do_an_173820_n05

| Mục | Nội dung |
|---|---|
| Phiên bản | v1 – Tuần 14 (hạn 07/12/2026) |
| Người lập | 173820_n05_tv1 (tổng hợp), 173820_n05_tv3 (bảo mật backend), 173820_n05_tv2 (OCR) |
| Phạm vi | API Gateway (`src/api-gateway`), CSDL PostgreSQL, tính năng OCR nhãn dinh dưỡng trên Web App |
| Dữ liệu | 100% synthetic; không có dữ liệu sức khỏe thật của người dùng |

## 1. Rà soát bảo mật theo OWASP Top 10 (2021)

| Hạng mục OWASP | Biện pháp hiện có | Bằng chứng | Đánh giá |
|---|---|---|:---:|
| A01 – Kiểm soát truy cập | Mọi API dữ liệu đều qua middleware JWT; truy vấn bữa ăn lọc theo `user_id` của token | TC-SEC-2, TC-SEC-3: người dùng B nhận 404 khi truy cập bữa ăn của A | ✅ |
| A02 – Lỗi mã hóa | Mật khẩu băm bằng bcrypt; JWT ký HS256, hết hạn sau 1 giờ | TC-01b-6: `password_hash` bắt đầu bằng `$2` | ✅ |
| A03 – Injection | Mọi truy vấn dùng tham số `$1, $2…` của thư viện `pg`, không nối chuỗi SQL | Rà soát mã `src/routes/*.js` | ✅ |
| A04 – Thiết kế không an toàn | Kiểm tra dữ liệu đầu vào (email, mật khẩu ≥ 8 ký tự, loại bữa, ngày, đơn vị) | TC-01-3, TC-01-4, TC-08-10, TC-08-11 | ✅ Đã giới hạn khối lượng ≤ 5000 g (sửa BUG-07, 06/12) |
| A05 – Cấu hình sai | `helmet` bật các header bảo mật; khóa JWT và mật khẩu CSDL đọc từ `.env` | `src/index.js`, `docker-compose.yml`, `.env.example` (07/12) | ✅ CORS chỉ cho phép địa chỉ Web App (`CORS_ORIGIN`); mật khẩu CSDL đọc từ `.env`, không còn trong repo |
| A06 – Thành phần có lỗ hổng | Kiểm tra bằng `npm audit` | Mục 2 | ✅ Thư viện chạy chính thức: 0 lỗ hổng |
| A07 – Lỗi xác thực | Thông báo lỗi đăng nhập chung "Email hoặc mật khẩu không chính xác", không tiết lộ email có tồn tại | TC-01b-5; `src/index.js` | ✅ Đã có giới hạn riêng 10 lần/15 phút cho đăng nhập |
| A08 – Toàn vẹn dữ liệu | Thêm/xóa món cập nhật lại tổng dinh dưỡng của bữa | TC-09-1, TC-09-2 | ✅ |
| A09 – Ghi log & giám sát | Ghi `audit_logs` khi đăng nhập, tạo bữa ăn, tạo báo cáo (`src/utils/audit.js`) | Rà soát mã (06/12) | ✅ |
| A10 – SSRF | Hệ thống không gọi URL do người dùng nhập; OCR chạy trong trình duyệt | – | ✅ Không áp dụng |

**Giới hạn số lần gọi (rate limit):** 10 lần/15 phút cho đăng nhập (chống dò mật khẩu) và 1000 request/15 phút cho các API khác trên mỗi IP (cập nhật 07/12).

**Cập nhật 07/12/2026:** chạy lại bộ test trên commit `1341aae`: 78 test, độ phủ câu lệnh 86%. Kết quả 78/78 PASS ở múi giờ UTC (CI); ở múi giờ Việt Nam còn 1 lỗi lệch ngày trong báo cáo (BUG-10, đã có cách sửa). Chi tiết ở `TestReport_v3.md`. `npm audit --omit=dev`: 0 lỗ hổng.

## 2. Quét thư viện (`npm audit`, ngày 04/12/2026)

| Phạm vi | Kết quả |
|---|---|
| Thư viện chạy chính thức (`npm audit --omit=dev`) | **0 lỗ hổng** |
| Thư viện phát triển (jest, nodemon) | 2 lỗ hổng mức trung bình trong `minimatch` (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4) – chỉ dùng lúc phát triển, không chạy trên môi trường thật; xử lý bằng `npm audit fix` |

## 3. Hiệu năng (mục tiêu NFR: phản hồi ≤ 200 ms)

Đo bằng `autocannon -c 20 -d 10` (20 kết nối đồng thời, 10 giây) trên máy phát triển, CSDL 150 món:

| API | Request/giây | Trung bình | p50 | p97.5 | p99 | Lỗi |
|---|---:|---:|---:|---:|---:|---:|
| `GET /api/foods/search?q=phở` | ~2.480 | 7,6 ms | 7 ms | 19 ms | 23 ms | 0 |

Kết luận: đạt mục tiêu ≤ 200 ms với dư địa lớn. Đo lại trên máy demo trước buổi báo cáo.

## 4. Đánh giá AI – OCR nhãn dinh dưỡng

**Thành phần được đánh giá:** Tesseract.js 7 (mô hình LSTM, ngôn ngữ `vie+eng`) – đúng thư viện dùng trên Web App – kết hợp bộ đọc số liệu `frontend/src/lib/ocrParser.ts` (20 unit test, đạt 20/20).

**Bộ dữ liệu (synthetic):** 20 ảnh nhãn dinh dưỡng tổng hợp do nhóm tạo bằng chương trình (`ocr_eval/make_labels.py`), có đáp án chính xác cho 6 trường (calo, đạm, béo, carbohydrate, đường, natri). Ảnh mô phỏng các kiểu nhãn hay gặp: dạng danh sách, dạng bảng, có cột % tham chiếu, ghi cả kJ và kcal, chỉ ghi kJ, natri ghi bằng gam, chỉ ghi muối, nhãn tiếng Anh, có dòng "chất béo bão hòa". Gồm **14 ảnh rõ** và **6 ảnh xấu**: mờ, nghiêng 6°, tối/tương phản thấp, nhiễu hạt, độ phân giải thấp, chói sáng.

**Cách đo:** một trường tính **đúng** khi sai lệch ≤ 5% hoặc ≤ 1 đơn vị so với đáp án. Chi tiết từng ảnh trong `DanhGia_OCR.xlsx`; chạy lại bằng `npx tsx eval.mts truth.json labels results.json`.

### 4.1. Kết quả

| Chỉ số | Bản đầu (v1) | Sau khi thêm kiểm tra chéo (v2) |
|---|---:|---:|
| Tỉ lệ trường đọc đúng (120 trường) | 91,7% | **95,8%** |
| Số ảnh đúng đủ 6 trường | 16/20 | **18/20** |
| 14 ảnh rõ | 100% | 100% |
| 6 ảnh xấu | 72,2% | **86,1%** |
| Thời gian xử lý trung bình | 0,31 s/ảnh | 0,33 s/ảnh |

| Điều kiện ảnh | v1 (trường đúng/6) | v2 (trường đúng/6) |
|---|:---:|:---:|
| Mờ | 4 | 6 |
| Nghiêng 6° | 5 | 6 |
| Tối, tương phản thấp | 6 | 6 |
| Độ phân giải thấp | 6 | 6 |
| Nhiễu hạt | 3 | 4 |
| Chói sáng | 2 | 3 |

### 4.2. Phân tích lỗi và cải tiến

- **Ảnh mờ làm mất dấu phẩy thập phân:** "4,6 g" bị đọc thành "46g", "32,1 g" thành "321g".
- **Chữ "g" bị đọc thành số 9:** "37,9 g" thành "3799", "6,9 g" thành "6,99".
- **Ảnh chói/nhiễu làm mất hẳn con số:** OCR chỉ đọc được tên trường (ví dụ "Năng lượng" mà không có số), hoặc đọc sai chữ ("Ehelgv 142 keal").

Cải tiến ở v2: bộ đọc **kiểm tra chéo** số liệu và chỉ sửa khi số liệu vô lý:
1. Calo phải xấp xỉ 4×đạm + 4×carbohydrate + 9×béo (sai lệch ≤ 15%). Nếu lệch, thử các cách đọc lại (chia 10, chia 100, bỏ chữ "g" bị đọc thành 9) và chọn bộ số khớp nhất.
2. Không chất nào nặng hơn khẩu phần (hoặc 100 g).
3. Lượng đường không thể lớn hơn carbohydrate.

Mỗi lần tự sửa đều hiện cảnh báo "vui lòng kiểm tra lại" cho người dùng. Hai ảnh vẫn chưa đọc đủ (nhiễu hạt, chói sáng) là do OCR không đọc ra con số; trường hợp này không đoán, ô để trống cho người dùng tự nhập.

### 4.3. Ảnh sản phẩm thật

Đối chiếu trên 5 sản phẩm bán ở Việt Nam: sữa tươi TH true MILK, mì Hảo Hảo, bánh quy Cosy, trà C2, Nescafé Café Việt. Ảnh là **ảnh sản phẩm bán lẻ trên mạng**, nhóm không tự chụp. Giá trị đúng lấy từ nhãn đọc bằng mắt, và chỉ chấm những trường nhãn có ghi và đọc được (tổng 20 trường). Chi tiết ở sheet `Anh_san_pham_that` trong `DanhGia_OCR.xlsx`. Ảnh gốc không đưa lên repo vì là ảnh có bản quyền.

| Sản phẩm | Kiểu nhãn | Ảnh nguyên bản | Cắt sát bảng |
|---|---|:---:|:---:|
| TH true MILK | Bảng nhỏ, ảnh độ phân giải thấp | 0/4 | 0/4 |
| Mì Hảo Hảo | Bảng trên nền hồng có hoa văn | 0/4 | 0/4 |
| Bánh quy Cosy | Bảng nhỏ trên nền đỏ, bị khuất | 0/2 | 0/2 |
| Trà C2 | Bảng trên nền vàng | 0/5 | 0/5 |
| Nescafé Café Việt | Đoạn văn chữ đen nền trắng | 4/5 | 4/5 |
| **Tổng** | | **4/20 (20%)** | **4/20 (20%)** |

So với ảnh tổng hợp (95,8%), độ chính xác trên ảnh thật **thấp hơn nhiều**. Nhóm đã thử thêm ba cách:

- **Cắt sát bảng và phóng to:** không tăng tổng điểm. Trên nhãn TH, OCR đọc ra số nhưng mất dấu phẩy ("2,9" thành 29,4; "3,2" thành 32). Không có calo nên phép kiểm tra chéo không sửa được.
- **Chuyển xám, tăng tương phản, nhị phân Otsu:** kết quả kém hơn (Nescafé còn 1/5), nên không dùng.
- **Sửa bộ đọc (v3):** thêm từ khóa "Cacbohydrat" (cách viết trên nhãn C2). Thêm cách đọc nhãn dạng đoạn văn ngăn bằng dấu ";", khi số nằm ở dòng sau từ khóa. Nhờ vậy Nescafé tăng từ 3/5 lên 4/5. Bộ đọc v3 vẫn qua 22/22 unit test và giữ 95,8% trên ảnh tổng hợp.

Nguyên nhân chính là chất lượng ảnh đầu vào, không phải bộ đọc. Ảnh web có độ phân giải thấp, bảng dinh dưỡng chỉ chiếm phần nhỏ của ảnh, còn chữ in trên nền màu hoặc nền hoa văn. Tesseract chỉ đọc tốt chữ đen trên nền sáng, như nhãn Nescafé.

### 4.4. Giới hạn và khuyến nghị

- Ảnh thử là ảnh bán lẻ trên mạng, độ phân giải thấp hơn ảnh chụp bằng điện thoại. Ảnh tự chụp sát nhãn, đủ sáng có thể cho kết quả tốt hơn, nhưng nhóm chưa đo.
- Thời gian đo trên máy chủ (Node.js). Trong trình duyệt điện thoại, Tesseract.js chạy bằng WebAssembly nên chậm hơn, và lần đầu phải tải dữ liệu ngôn ngữ.
- Bộ dữ liệu nhỏ (20 + 5 ảnh), đủ để so sánh xu hướng, chưa đủ để kết luận thống kê.
- **Khuyến nghị cho ứng dụng:**
  - OCR chỉ là chức năng **hỗ trợ nhập liệu**, không phải nguồn số liệu chính. Kết quả luôn điền vào form để người dùng sửa và xác nhận.
  - Giao diện hướng dẫn chụp: đưa riêng bảng dinh dưỡng vào khung, đủ sáng, không chói.
  - Khi đọc được dưới 3 trường, báo "Không đọc rõ nhãn, vui lòng nhập tay hoặc chọn món có sẵn" thay vì điền số sai.
  - Ưu tiên tìm món trong cơ sở dữ liệu 150 món có sẵn.

## 5. Rủi ro & biện pháp giảm thiểu cho phần AI

- **OCR đọc sai số liệu** → bắt buộc người dùng xem và xác nhận trước khi lưu; hiện cảnh báo khi đọc được dưới 3/6 trường hoặc khi bộ đọc đã tự sửa số liệu; không đoán khi OCR không đọc ra con số.
- **Dữ liệu dinh dưỡng chỉ mang tính tham khảo** → ghi rõ trên giao diện, không thay thế tư vấn của bác sĩ/chuyên gia dinh dưỡng.
- **Quyền riêng tư ảnh** → OCR chạy ngay trong trình duyệt, ảnh không gửi lên server và không lưu lại.

## 6. Công cụ AI hỗ trợ phát triển

Claude (Anthropic) hỗ trợ soạn và rà soát tài liệu, viết bộ test tích hợp và cấu hình CI, viết bộ đọc số liệu OCR và chương trình tạo ảnh/đánh giá OCR, thu thập số liệu bảo mật/hiệu năng ở báo cáo này. Nhóm đã chạy lại toàn bộ lệnh kiểm thử và đo đạc, kiểm tra và chỉnh sửa nội dung.

## 7. Việc cần làm sau báo cáo

| Việc | Phụ trách | Trạng thái |
|---|---|:---:|
| Sinh cảnh báo vượt ngưỡng (BUG-03), xuất PDF (BUG-04) | 173820_n05_tv3 | ✅ |
| Ghi `audit_logs` khi đăng nhập, tạo bữa ăn | 173820_n05_tv3 | ✅ |
| Tách rate limit đăng nhập | 173820_n05_tv3 | ✅ |
| Giới hạn CORS theo địa chỉ Web App | 173820_n05_tv3 | ✅ |
| Thêm extension `unaccent` vào `schema.sql` (BUG-09) | 173820_n05_tv3 | ✅ |
| Sửa lệch ngày báo cáo ở múi giờ UTC+7 (BUG-10); chạy CI với `TZ=Asia/Ho_Chi_Minh` | 173820_n05_tv3 | ⬜ |
| Đưa mật khẩu `docker-compose.yml` sang `.env` | 173820_n05_tv3 | ✅ |
| Đánh giá OCR trên 20 ảnh tổng hợp (mục 4.1–4.2) | 173820_n05_tv1 | ✅ |
| Đánh giá OCR trên 5 ảnh sản phẩm thật (mục 4.3) | 173820_n05_tv1 | ✅ |
| Ghép OCR (bộ đọc v3) vào Web App, thêm hướng dẫn chụp và cảnh báo khi đọc dưới 3 trường | 173820_n05_tv2 | ⬜ |
