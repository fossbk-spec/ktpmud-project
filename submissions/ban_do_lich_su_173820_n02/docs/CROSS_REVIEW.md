# Biên bản Review chéo & Đối chiếu Slide Tuần 6 (`CROSS_REVIEW.md`)

**Nhóm thực hiện:** Nhóm 02 — Học phần `ET3260` (Lớp `173820`)  
**GVHD:** T.S Hoàng Quang Huy  
**Pull Request:** https://github.com/fossbk-spec/ktpmud-project/pull/96 (`submit/ban_do_lich_su_173820_n02` -> `main`)

---

## 1. Đối chiếu Slide Tuần 6 (28 slide) với Sản phẩm thực tế

| Hạng mục trên Slide Tuần 6 | Trạng thái thực tế (Code / Live) | Nhận xét & Hành động khắc phục |
| --- | --- | --- |
| **Slide 5: Thành viên nhóm (3 người)** — Nguyễn Đức Mạnh, Trần Đình Việt Dũng, Trịnh Anh Tuấn | Bản nộp cuối trên Drive ghi 2 thành viên: Nguyễn Đức Mạnh (`202414237`) và Trần Đình Việt Dũng (`202414071`). | Cần đồng bộ thông tin thành viên và ghi rõ lý do biến động nhân sự giữa Tuần 6 và cuối kỳ. |
| **Slide 13: 35 FR** (`20 Must` / `10 Should` / `5 Could`) | Đã hoàn thiện luồng chính: Bản đồ + Timeline, Sự kiện, Nhân vật, Tìm kiếm gợi ý, Cuộn thư cổ, Quiz tổng hợp & theo sự kiện, Góp ý, Đăng ký/Đăng nhập, Admin CRUD. | Báo cáo Word (Mục 2.2) đánh mã `FR-01 → FR-13`, trong khi Slide 13 & RTM (Slide 25) đánh mã `FR-01 → FR-35` — cần thống nhất hệ thống đánh số FR. |
| **Slide 14: 4 khối chức năng** (Auth, Dữ liệu LS, Góp ý, Quiz) | Backend có đủ 9 nhóm routes; `/admin` có 3 tab (`Sự kiện`, `Góp ý`, `Quiz`). | CRUD Nhân vật, Địa danh, Loại sự kiện đã có API nhưng chưa có tab giao diện riêng ở `/admin` (backlog P2). |
| **Slide 21–22: DFD Mức 0 & 1 có Email/SMTP** | Hệ thống chưa tích hợp gửi email thông báo/xác thực SMTP thật (tài khoản đăng ký `active` ngay). | Ghi rõ Email/SMTP là hạng mục định hướng mở rộng, chưa thuộc phạm vi phiên bản hiện tại. |
| **Slide 24: Chỉ số NFR** (`100 CCU`, tải `≤ 3s`, OWASP, WCAG) | Deploy Render Live `23.8s`, băm `bcryptjs`, prepared statement, `requireAdmin` trên 8/8 routes quản trị. | Chưa đo load test `100 CCU` & Lighthouse LCP; gói Render Free spin-down `30–50s`; cần vá XSS (`escapeHtml`). |
| **Slide 27–28: Minh chứng & Tài liệu** | Đã có URL Live Render, PR #96, khảo sát thật `N = 11`, HDSD `.docx`, Báo cáo 10 câu `.docx`. | Bổ sung 4 file tài liệu (`AI_USAGE.md`, `docs/TEST_REPORT.md`, `docs/SECURITY_AI_REPORT.md`, `docs/CROSS_REVIEW.md`) trong lần cập nhật PR kế tiếp. |

---

## 2. Xác nhận Review chéo với nhóm được phân công

| Mục | Nội dung |
| --- | --- |
| **Nhóm được phân công review chéo** | `[Điền tên nhóm & thành viên review chéo theo phân công lớp 173820]` |
| **Link comment / biên bản review chéo** | `[Điền link comment trên PR #96 hoặc biên bản nhóm]` |
| **Nhận xét chính từ nhóm review chéo** | `[Điền 2–3 gạch đầu dòng nhận xét thực tế]` |
| **Phản hồi & Cam kết của Nhóm 02** | Đã tiếp thu đầy đủ, giải trình minh bạch lý do thiếu file ở bản PR đầu, bổ sung Test Report, báo cáo Bảo mật/Đánh giá AI, `AI_USAGE.md` và đối chiếu chi tiết Slide Tuần 6. |

---

## 3. Danh mục cải tiến ưu tiên sau review

1. **P0:** Bổ sung `escapeHtml()` chống XSS ở `public/index.html` và `public/admin.html`; thêm index `idx_quiz_sk_id(sk_id, trang_thai)` và xóa index trùng `idx_nam`.
2. **P1:** Triển khai GitHub Actions CI chạy kiểm tra cú pháp & API test tự động; cân nhắc chuyển DB bền vững (Turso/PostgreSQL hoặc Persistent Disk).
3. **P1:** Hiển thị icon cạnh tên loại sự kiện trong danh sách và bổ sung ảnh minh họa lịch sử (theo góp ý khảo sát `P03`, `P11`).
4. **P2:** Mở rộng Quiz cho 10 sự kiện còn lại, thử nghiệm Quiz nhân vật (`P01`), nạp `dien_bien_su_kien` và đồng bộ mã `FR` giữa Slide & Word.
