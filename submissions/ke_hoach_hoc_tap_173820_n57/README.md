# [CS-8] Nhóm 57 – Sử Quán

Lớp 173820, nhóm N57, học kỳ 2026.1. Nhóm phát triển sản phẩm cuối kỳ Sử Quán (khám phá lịch sử Việt Nam). Giữ mã case CS-8 và slug ke_hoach_hoc_tap theo đăng ký đã được giảng viên duyệt.

- Website đọc công khai: https://su-quan.ndmuoi06.workers.dev/
- Quản trị: https://su-quan.ndmuoi06.workers.dev/admin/ (yêu cầu tài khoản riêng).
- Video demo: https://youtu.be/bSF1dqLusP0
- [Biểu mẫu khảo sát Google Forms](https://docs.google.com/forms/d/e/1FAIpQLSeFyP2d41o4008sqjKQjYWe2ja8LZUp8TNXS-0wiea3uPciHQ/viewform?usp=header).
- [Checklist hồ sơ hoàn thiện](report/Submission_Checklist.md).
- **Báo cáo cuối kỳ:** [Word](report/173820_N57_baocaock.docx) · [PDF](report/173820_N57_baocaock.pdf).
- **Slide bảo vệ:** [PowerPoint](slides/173820_N57_slide.pptx) · [PDF](slides/173820_N57_slide.pdf).
- [Hướng dẫn sử dụng trên máy tính](report/173820_N57_HDSD.pdf).
- **Báo cáo đánh giá cuối kỳ (tổng hợp 3 bài kiểm tra):** [Word](report/173820_N57_BAO_CAO_DANH_GIA_CUOI_KY.docx) · [PDF](report/173820_N57_BAO_CAO_DANH_GIA_CUOI_KY.pdf).
- [Bài kiểm tra 3 (bản công khai dùng mã thành viên)](report/173820_N57_BaiKiemTra3.pdf) · [Trả lời phản biện](PHAN_BIEN.md).
- [báo cáo sử dụng AI](AI_USAGE.md), [review chéo N26](report/ReviewCheo_N26.md), [kiểm thử thủ công](report/Test_Report.md), [khảo sát](report/User_Survey.md), [bảo mật](report/Security_Report.md), [hồ sơ kỹ thuật](report/HoSo_KyThuat.md), [ảnh minh chứng](docs/minh-chung-cuoi-ky/README.md).

## Giới thiệu sản phẩm

Sử Quán là nền tảng khám phá lịch sử Việt Nam qua bản đồ tương tác, hồ sơ nhân vật, sự kiện, địa danh và tư liệu ảnh. Người đọc có thể tra cứu thông tin, khám phá địa điểm gần điểm chọn và theo dõi các mối liên hệ lịch sử. Nhóm ưu tiên trải nghiệm trực quan và khả năng kiểm chứng nguồn tư liệu.

## Phạm vi MVP

- Trang chủ, tìm kiếm tiếng Việt, danh mục và 134 hồ sơ lịch sử đã xuất bản.
- Bản đồ vector với lớp sự kiện, địa danh, tên đường; lọc địa phương và bán kính.
- Dòng thời gian trong hồ sơ, bộ sưu tập Xưa và Nay, liên kết nội dung và nguồn tham khảo.
- CMS quản trị hồ sơ, ảnh, lưu nháp, xem trước và xuất bản.

## Kiến trúc & công nghệ

Frontend JavaScript ES modules, HTML/CSS và Vite; bản đồ MapLibre GL JS, OpenFreeMap và GeoJSON. API nội dung/CMS dùng Node.js với SQLite ở local, Cloudflare Workers và D1 trên môi trường công khai. Dữ liệu và nguồn tư liệu được tổ chức theo hồ sơ, liên kết và lịch sử chỉnh sửa. Chi tiết xem [hồ sơ kỹ thuật](report/HoSo_KyThuat.md).

## Cài đặt, chạy và kiểm thử

Yêu cầu Node.js 24, npm, trình duyệt WebGL và mạng cho lớp nền. Từ thư mục bài nộp:

```bash
cd src
npm ci
npm run dev
```

Mở http://127.0.0.1:4173/. Quản trị tại /admin/ dùng tài khoản admin, mật khẩu tự tạo trong .data/admin-password.txt. Cấu hình và kiểm thử chi tiết xem [README mã nguồn](src/README.md).

```bash
npm test
npm run build
npm run preview
```

## Ba kịch bản chính

1. Tìm Trần Hưng Đạo có dấu/không dấu, mở hồ sơ và sự kiện liên quan, kiểm tra nguồn.
2. Mở bản đồ, tìm Điện Biên Phủ, mở địa danh và sự kiện; dòng thời gian nằm trong hồ sơ.
3. Từ chối vị trí, chọn Hà Nội, mở địa danh Văn Miếu rồi đổi địa phương.

| Đã làm | Chưa làm / còn hạn chế |
|---|---|
| Website, bản đồ, tìm kiếm, CMS, 134 hồ sơ, ảnh Xưa và Nay | Bộ lọc thời gian toàn bản đồ, đồ thị lịch sử |
| Khảo sát 7 người, video demo, 24 bước test (21 Pass, 1 Fail, 2 N/A) | Kiểm thử lại bước lỗi, khảo sát mở rộng, diễn tập phục hồi D1 và đo RPO/RTO |

Kiểm thử bảo mật bổ sung ngày 21/12 gồm 19 hạng mục (17 đạt, 2 cần hoàn thiện); phục hồi SQLite local đã đạt. Bài kiểm tra 3 được nộp riêng trên Teams; bản kèm trong hồ sơ GitHub chỉ phục vụ đối chiếu tài liệu và sử dụng mã thành viên. Các bản Word, PDF và PowerPoint công khai trong PR dùng mã thành viên; bản gốc của nhóm được giữ riêng. Nguồn sản phẩm: [mốc hoàn thiện nội dung 1589f0d](https://github.com/ndm2006/su-quan/commit/1589f0d1edce7f4d922d394d737f93a372e78fb9). [Các commit của PR #103](https://github.com/fossbk-spec/ktpmud-project/pull/103/commits).

## Hướng phát triển Tuần 11–15

Tuần 11–13: xác định lại phạm vi, thiết kế kiến trúc và phát hành MVP Sử Quán. Tuần 14–15: mở rộng 134 hồ sơ, đồng bộ CMS, triển khai, khảo sát 7 người, kiểm thử thủ công 24 bước và chuẩn bị hồ sơ nghiệm thu. Hướng tiếp theo: khắc phục bước kiểm thử Fail, kiểm tra tải bản đồ, chuẩn hóa ảnh và nguồn, nghiên cứu lọc thời gian và đồ thị liên kết.

## Nhóm & tuân thủ

- 173820_n57_tv1: định hướng sản phẩm, backend, dữ liệu và kiến trúc.
- 173820_n57_tv2: frontend, bản đồ và QA theo phân công của nhóm.
- Mã case CS-8, thư mục nhóm và mã thành viên theo `submission.json`. Mã số sinh viên và thông tin xác thực được loại khỏi hồ sơ công khai.
- AI được khai báo trong [AI_USAGE.md](AI_USAGE.md); nguồn sử liệu, giấy phép ảnh và kết quả kiểm thử được ghi trong tài liệu dự án. Hai thành viên chịu trách nhiệm kiểm chứng đầu ra và bàn giao sản phẩm.