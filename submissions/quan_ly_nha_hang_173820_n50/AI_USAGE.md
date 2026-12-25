# Khai báo Sử dụng Trí tuệ Nhân tạo (`AI_USAGE.md`)

Tài liệu này khai báo minh bạch toàn bộ quá trình sử dụng công cụ AI trong đồ án **CS-25: Hệ thống Quản lý Chuỗi Nhà hàng Lamsu (`quan_ly_nha_hang_173820_n50`)** theo đủ 8 yêu cầu tại Mục VII của đề Đánh giá cuối kỳ.

---

## 1. Công cụ, nhà cung cấp và mô hình sử dụng

| Công cụ | Nhà cung cấp | Mô hình / Phiên bản | Phạm vi sử dụng chính |
|---|---|---|---|
| **Antigravity (AI Coding Assistant)** | Google DeepMind | Gemini (mô hình tích hợp trong IDE) | Hỗ trợ phân tích cấu trúc mã nguồn, soạn thảo/chuẩn hóa tài liệu kỹ thuật (SRS, RTM, README, báo cáo kiểm thử/bảo mật), viết bộ kiểm thử đơn vị `node:test`, vẽ sơ đồ C4/ERD và hướng dẫn thao tác Git/PR |
| **ChatGPT (tham khảo bổ trợ)** | OpenAI | GPT-4o / GPT-4o-mini | Tham khảo mẫu đặc tả ISO/IEC 25010, câu hỏi khảo sát trải nghiệm người dùng và kiểm tra diễn đạt tiếng Việt |

---

## 2. Thành viên sử dụng và thời điểm sử dụng

- **Thành viên sử dụng:** `173820_n50_tv1` (toàn bộ dữ liệu đối chiếu MSSV lưu trong PDF nộp riêng trên MS Teams, không công khai trên GitHub).
- **Thời điểm sử dụng:**
  - **Giai đoạn Tuần 4–6 (10/2026):** Rà soát chuẩn hóa đặc tả yêu cầu chức năng (24 FR), phi chức năng (10 NFR theo ISO/IEC 25010), Ma trận truy vết RTM và dự thảo SRS (IEEE 830).
  - **Giai đoạn Tuần 10–14 (11–12/2026):** Gỡ lỗi triển khai Backend lên Render và Flutter Web lên Vercel, xử lý timeout và lưu vai trò khi đăng ký Admin (`lamsu-server@be9baf6`, `lamsu-app@aed49ee`).
  - **Giai đoạn Tuần 15 & Phản biện (20/12/2026 – 25/12/2026):** Chuẩn hóa `README.md`, `submission.json`, viết bộ unit test không phụ thuộc mạng (`tests/business_logic.test.js`), sinh báo cáo `TEST_REPORT.md`, `SECURITY_REPORT.md`, `AI_USAGE.md`, cập nhật báo cáo/slide PDF bản cuối kỳ ẩn danh và soạn câu trả lời phản biện `PHAN_BIEN.md`.

---

## 3. Nhiệm vụ được AI hỗ trợ

- **Phân tích & thiết kế tài liệu:** Đối chiếu 24 FR/10 NFR với mã nguồn thực tế, dựng sơ đồ C4 mức C1–C2 và ERD 7 collection MongoDB từ mã nguồn Mongoose schema.
- **Hỗ trợ mã nguồn & triển khai:** Gỡ lỗi cấu hình triển khai cloud (`render.yaml`, `vercel.json`), sửa lỗi cấp token và lưu vai trò khi đăng ký tài khoản Admin.
- **Kiểm thử & bảo mật:** Viết bộ kiểm thử tự động 16 ca (`src/lamsu-server/tests/business_logic.test.js`) kiểm chứng `auth.middleware.js`, `table.service.js`, `order.service.js`; rà soát các điểm yếu theo danh mục OWASP API Top 10.
- **Biên tập tài liệu nộp bài:** Chuẩn hóa `README.md`, tổng hợp biểu đồ từ dữ liệu khảo sát người dùng thực tế (`n = 6`), chuẩn hóa cấu trúc PR và kiểm tra tuân thủ Zero PII.

---

## 4. Mô tả các Prompt quan trọng (đã loại bỏ dữ liệu nhạy cảm)

1. *Chuẩn hóa tài liệu đối chiếu mã nguồn:* "Đọc mã nguồn `lamsu-server` và `lamsu-app`, đối chiếu cấu trúc API, các collection MongoDB và màn hình Flutter thực tế để chuẩn hóa báo cáo, sơ đồ C4/ERD và README không sai lệch với sản phẩm thật."
2. *Khảo sát người dùng & rà soát tính năng thật:* "Tạo bộ câu hỏi khảo sát ngắn gọn cho Google Form phù hợp với các tính năng thực tế đang có trên ứng dụng web Lamsu (lưu ý ứng dụng hiện chưa có màn hình riêng cho bộ phận Bếp)."
3. *Viết bộ kiểm thử tự động tái lập được:* "Viết bộ kiểm thử dùng `node:test` kiểm tra xác thực JWT, cô lập chi nhánh, chống IDOR bàn/đơn hàng, tính giá phía server và thanh toán giải phóng bàn trực tiếp trên `auth.middleware.js`, `table.service.js` và `order.service.js`."
4. *Rà soát phản biện & bảo mật PR #111:* "Kiểm tra các mục còn thiếu theo 3 câu hỏi phản biện của giảng viên, bổ sung `TEST_REPORT.md`, `SECURITY_REPORT.md`, `AI_USAGE.md`, cập nhật báo cáo/slide bản cuối kỳ và kiểm tra tuyệt đối không lộ MSSV, email cá nhân hay secret trên repo công khai."

*(Cam kết: Không đưa chuỗi kết nối DB thật, API key, mật khẩu cá nhân hay danh sách MSSV thật vào các tài liệu khai báo công khai.)*

---

## 5. Đầu ra của AI đã được sử dụng, sửa đổi hoặc loại bỏ

- **Đã sử dụng (sau khi chạy thử & xác nhận):**
  - Bộ test `src/lamsu-server/tests/business_logic.test.js` (chạy thực tế đạt `16/16 PASS`, độ phủ `100%` trên `auth.middleware.js`, `k.js`, `error.response.js`, `success.response.js`).
  - Các sơ đồ kiến trúc C4 (C1, C2), ERD 7 collection và khung tài liệu `TEST_REPORT.md`, `SECURITY_REPORT.md`, `AI_USAGE.md`, `PHAN_BIEN.md`.
- **Đã sửa đổi bởi thành viên:**
  - Chỉnh sửa bảng tài khoản demo trong `README.md` khớp chính xác với tài khoản thực đang hoạt động trên `https://lamsu-app.vercel.app/` (`admin@gmail.com`, `manager1@gmail.com`, `table01`, mật khẩu `123456`).
  - Điều chỉnh nội dung bộ câu hỏi khảo sát và báo cáo để phản ánh trung thực phạm vi ứng dụng thực tế.
  - Sửa `TC-01` trong `business_logic.test.js` khi lần chạy đầu tiên thất bại do AI giả định nhầm lớp `CreatedResponse` và trường `metadata` thay vì `data` của `SuccessResponse`.
- **Đã loại bỏ:**
  - Loại bỏ các đề xuất mô tả "màn hình giao diện Bếp (KDS) hoạt động hoàn chỉnh trên Flutter App" vì kiểm tra mã nguồn cho thấy KDS mới có API ở Backend, chưa có màn hình UI riêng ở Frontend.
  - Loại bỏ đề xuất thay đổi lớn kiến trúc sang multi-tenant (`ownerId`) sát hạn nộp bài để tránh rủi ro phá vỡ bản demo đang chạy ổn định, đưa vào mục hạn chế & hướng phát triển.

---

## 6. Cách nhóm kiểm chứng đầu ra của AI

1. **Chạy thực thi trực tiếp:** Chạy `node --test --experimental-test-coverage tests/business_logic.test.js` (xác nhận `16/16 PASS` và đọc trực tiếp báo cáo độ phủ V8).
2. **Đối chiếu mã nguồn thực tế:** Đọc trực tiếp từng file `auth.middleware.js`, `table.service.js`, `order.service.js`, `auth.model.js` và các màn hình trong `lamsu-app/lib/feature/` để chắc chắn không có khẳng định nào vượt quá những gì đã cài đặt.
3. **Kiểm thử thủ công trên bản live:** Đăng nhập thực tế trên `https://lamsu-app.vercel.app/` với tài khoản `admin@gmail.com`, `manager1@gmail.com`, `table01` để xác minh dữ liệu mẫu, check-in, gọi món và mã VietQR.
4. **Kiểm tra tự động theo CI repo môn học:** Chạy `python scripts/validate_submission.py submissions/quan_ly_nha_hang_173820_n50` và quét chuỗi đảm bảo không có MSSV thật, khóa bí mật hay tệp `> 10 MB`.

---

## 7. Hạn chế hoặc lỗi của AI đã phát hiện trong quá trình làm việc

1. **Suy diễn tính năng không có trên giao diện (Hallucination):** Khi đọc Backend có API `GET /api/orders/kitchen`, AI ban đầu mô tả nhầm như thể ứng dụng Flutter đã có sẵn màn hình giao diện riêng cho Bếp (KDS). Thành viên `173820_n50_tv1` đã phát hiện kịp thời, yêu cầu sửa lại bảng câu hỏi khảo sát, README và báo cáo để ghi rõ: *Backend đã có KDS API, nhưng Frontend Flutter chưa có màn hình Bếp riêng*.
2. **Giả định sai chữ ký hàm nội bộ:** Khi sinh `TC-01` cho `success.response.js`, AI tự đoán tên trường `metadata` và class `CreatedResponse` khiến lần chạy test đầu tiên báo lỗi `FAIL (15/16)`. Nhóm đã đọc lại `src/core/success.response.js`, sửa lại test khớp mã nguồn thật và chạy lại đạt `16/16 PASS`.
3. **Bỏ sót PII trên trang bìa PDF xuất từ Word/PowerPoint:** Các bản PDF ban đầu được xuất từ bản báo cáo tuần 6 vẫn còn MSSV trên trang bìa; quá trình rà soát phản biện đã phát hiện và thay thế bằng bản cuối kỳ ẩn danh chỉ sử dụng mã thành viên `173820_n50_tv1` / `173820_n50_tv2`.

---

## 8. Người chịu trách nhiệm cuối cùng

- **Thành viên chịu trách nhiệm cuối cùng cho toàn bộ mã nguồn, tài liệu kỹ thuật, kết quả kiểm thử và nội dung phản biện:** `173820_n50_tv1`.
- Nhóm cam kết hiểu rõ, tự kiểm chứng và sẵn sàng giải trình trực tiếp mọi dòng mã nguồn cũng như tài liệu nộp trong PR #111 khi bảo vệ cuối kỳ.
