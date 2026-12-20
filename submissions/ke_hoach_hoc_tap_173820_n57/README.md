# [CS-8] Nhóm 57 – Sử Quán

Lớp 173820, nhóm N57, học kỳ 2026.1. Nhóm cập nhật đề tài cuối kỳ từ Góc Học Tập sang Sử Quán (khám phá lịch sử Việt Nam). Mã case CS-8 và slug giữ theo PR #103 trước đó.

- Website đọc công khai: https://su-quan.ndmuoi06.workers.dev/
- Quản trị: https://su-quan.ndmuoi06.workers.dev/admin/ (yêu cầu tài khoản riêng).
- Video demo: https://youtu.be/bSF1dqLusP0
- [Báo cáo cuối kỳ Word](report/BaoCaoCuoiKy_N57.docx), [slide bảo vệ](slides/SlideBaoVe_N57.pdf), [báo cáo sử dụng AI](AI_USAGE.md), [review chéo N26](report/ReviewCheo_N26.md), [kiểm thử thủ công](report/Test_Report.md), [khảo sát](report/User_Survey.md), [bảo mật](report/Security_Report.md), [hồ sơ kỹ thuật](report/HoSo_KyThuat.md), [ảnh minh chứng](docs/minh-chung-cuoi-ky/README.md).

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
| Khảo sát 7 người, video demo, 24 bước test (21 Pass, 1 Fail, 2 N/A) | Kiểm thử lại bước lỗi, khảo sát mở rộng và đo phục hồi |

Bài kiểm tra 3 được nộp riêng trên Teams. Nguồn sản phẩm: https://github.com/ndm2006/su-quan (commit 6c7a056).
