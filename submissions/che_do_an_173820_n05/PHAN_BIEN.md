# PHAN_BIEN: Trả lời câu hỏi phản biện (nhóm 05, lớp 173820, PR #94)

- Bản nộp được phản biện: commit `1c6021832e23637b27a23071a473dd29cbddb674` (bản đã nộp Teams ngày 20/12).
- Lần cập nhật này chỉ **thêm** file trả lời và minh chứng, sửa phần hướng dẫn cài trong README; không sửa mã nguồn của sản phẩm.
- Đường dẫn trong bài là đường dẫn tương đối trong thư mục `submissions/che_do_an_173820_n05/`.

---

## Câu 1. PR có 501 file: đâu là mã nguồn chính, đâu là file sinh tự động hoặc thư viện kèm theo, vì sao đưa toàn bộ lên thay vì để `.gitignore` loại trừ?

Nhóm đã phân loại đủ 501 file của commit `1c60218`, từng file một, trong [`report/PhanLoai_File_PR.csv`](report/PhanLoai_File_PR.csv). Riêng phần frontend, nhóm build bằng Vite rồi lấy danh sách file thực sự được đóng gói để biết file nào dùng, file nào không.

| Nhóm | Số file | Gồm những gì |
|---|---:|---|
| Mã nguồn chính do nhóm viết | 82 | `src/api-gateway/src/` (11 nhóm route, `services/nutrition.js`, `db/`, `middleware/`, `utils/`), `src/api-gateway/tests/` (6 bộ test), `src/api/index.js`, `src/database/schema.sql`, `seed.sql`, các trang DietCare trong `src/frontend/src/pages/` và `src/frontend/src/services/` |
| Thư viện giao diện lấy từ mẫu TailAdmin (giấy phép MIT), có dùng khi build | 211 | 158 file biểu tượng trong `src/frontend/src/icons/`, thành phần dùng chung trong `src/frontend/src/components/`, `i18n/`, `contexts/`, `hooks/`; nhóm có sửa một số file |
| Mẫu TailAdmin **không dùng** khi build | 88 | 39 file demo trong `src/frontend/src/pages/main/forms/form-elements/*/`, 20 thành phần trong `components/ui/` (accordion, slider, video...), một số file chỉ chứa kiểu TypeScript |
| Cấu hình build, chạy | 23 | `package.json`, `vite.config.ts`, `tsconfig*.json`, cấu hình lint, `docker-compose.yml`, `vercel.json`, `.env.example`, `.github/workflows/ci.yml` |
| Tài nguyên tĩnh | 21 | ảnh, biểu tượng trong `src/frontend/public/`, font `DejaVuSans.ttf` để xuất PDF tiếng Việt |
| Sinh tự động | 40 | 3 file `package-lock.json`, kết quả chạy đánh giá OCR trong `report/ocr_eval/`, ảnh chụp màn hình, ảnh xuất từ sơ đồ, PDF hướng dẫn sử dụng xuất từ file Word |
| Hồ sơ nộp bài | 36 | README, báo cáo, đặc tả, khảo sát, slide, AI_USAGE, bảng phân công |
| **Tổng** | **501** | |

**Những gì `.gitignore` đã loại trừ.** Thư mục `node_modules/`, `dist/`, `coverage/`, file `.env` thật và PDF báo cáo sinh lúc chạy không có trong PR. Khi nhóm cài lại trên máy sạch ngày 22/12, các thư mục bị bỏ qua có tổng cộng 37.584 file, khoảng 580 MB (`src/api-gateway/node_modules` 6.613 file, `src/frontend/node_modules` 30.926 file, `src/frontend/dist` 45 file). Kết quả `git status --ignored` ở cuối [`report/kiem-chung/log_may_sach_20261222.txt`](report/kiem-chung/log_may_sach_20261222.txt).

**Vì sao không loại trừ phần còn lại:**
1. Đề Bài kiểm tra 3 yêu cầu PR chứa mã nguồn để người chấm chạy lại được mà không cần vào repo riêng của nhóm.
2. `package-lock.json` tuy do npm sinh ra nhưng **phải commit**: thiếu file này thì `npm ci` không chạy được và mỗi máy có thể cài ra phiên bản thư viện khác nhau. Trên máy sạch, `npm ci` dùng đúng lockfile và không làm đổi file nào.
3. TailAdmin không phải gói npm mà là bộ mã mẫu được chép thẳng vào dự án, nên nó là mã nguồn được biên dịch cùng giao diện. Nếu đưa vào `.gitignore` thì bản clone về sẽ build lỗi.
4. Kết quả đánh giá OCR, ảnh chụp và PDF là minh chứng cho báo cáo, nên giữ lại để thầy kiểm tra số liệu.

**Điểm nhóm chưa làm tốt.** 88 file mẫu không dùng đáng ra phải xóa từ trước. Nhóm giữ nguyên trong lần nộp để thư mục `src/` trùng với mã nguồn đã chạy CI (run [50490360462](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/actions/runs/50490360462), commit `0705f63`). Sau phản biện, nhóm sẽ xóa các file này trong repo phát triển, chạy lại `npm run build` và bộ test, rồi mới đưa bản đã dọn lên. Ngoài ra, khi chạy thử nhóm thấy thư mục `coverage/` chưa được bỏ qua, nên đã bổ sung [`src/.gitignore`](src/.gitignore) (lấy từ repo phát triển).

---

## Câu 2. Người chấm chạy lại từ đầu theo README: bước nào dễ lỗi nhất, nhóm đã kiểm chứng trên máy sạch bằng cách nào?

**Bước dễ lỗi nhất là bước CSDL (bước 1 và 2 của README).** Người chạy phải tự đặt mật khẩu ở hai nơi, `src/.env` (`POSTGRES_PASSWORD`, cho Docker) và `src/api-gateway/.env` (`DB_PASSWORD`, cho API). Chỉ cần lệch nhau là `npm run db:setup` báo `password authentication failed for user "postgres"`; nhóm đã cố ý làm sai để xem đúng thông báo này (nhật ký máy sạch, dòng "thu loi"). Lỗi thứ hai hay gặp ở bước này là cổng 5432 bị PostgreSQL có sẵn trên máy chiếm, làm `docker compose up` không chạy được. Ngoài ra, `npm test` xóa dữ liệu người dùng, nên không nên chạy test trên CSDL đang dùng thử.

Khi kiểm chứng, nhóm còn phát hiện một lỗi **trong chính README**. Hướng dẫn cũ bảo clone repo lớp, nhưng PR #94 chưa được merge nên nhánh `main` của repo lớp không có thư mục của nhóm (kiểm tra thấy 0 thư mục). Nhóm đã sửa README thành clone theo nhánh nộp bài. Nhóm cũng đổi `npm install` thành `npm ci`, vì với npm 10, `npm install` làm `frontend/package-lock.json` đổi 39 dòng.

**Cách kiểm chứng trên máy sạch:**

1. **CI của GitHub Actions.** Mỗi lần merge, CI chạy trên một máy ảo Ubuntu mới: dựng PostgreSQL 16, `npm ci`, tạo bảng và dữ liệu mẫu, chạy 96 test, rồi build frontend (`src/.github/workflows/ci.yml`). Thư mục `src/` trong PR là bản chụp của commit `0705f63`, và CI của commit này đạt: run [50490360462](https://github.com/Zeref52/diet-control-system-KTPMUD-173820/actions/runs/50490360462).
2. **Làm lại đúng các bước README trên một container mới** (22/12/2026, Ubuntu 24.04, Node 22.23.5, npm 10.9.9, cache npm rỗng, PostgreSQL 16 khởi tạo mới), lấy mã nguồn bằng `git clone` commit `1c60218`. Nhật ký đầy đủ: [`report/kiem-chung/log_may_sach_20261222.txt`](report/kiem-chung/log_may_sach_20261222.txt).

| Bước README | Kết quả trên máy sạch |
|---|---|
| Lấy mã nguồn | `HEAD 1c6021832e23...` |
| `npm install` backend | exit 0, 336 gói |
| `npm run db:setup` | 15 bảng nghiệp vụ (cộng 1 bảng `app_meta` ghi phiên bản schema), 176 thực phẩm, 497 khẩu phần, 36 dòng thành phần |
| `npm start`, `/health` | `{"status":"ok"}`; tìm "pho bo" ra "Phở bò" |
| Frontend `npm install`, `npm run build`, `npm run dev` | build xong trong 4,76 giây; trang chủ và `/api` qua proxy của Vite đều trả 200 |
| Đăng ký, đăng nhập qua giao diện | vào được trang thiết lập kế hoạch `/start` |
| `npm test` | 6/6 bộ test, 96/96 test đạt; độ phủ 80,96% câu lệnh, 81,64% dòng |

**Giới hạn của lần kiểm chứng.** Máy kiểm chứng không tải được image `postgres:16` từ Docker Hub, nên nhóm thay `docker compose` bằng một cụm PostgreSQL 16 mới với cùng mật khẩu như file mẫu. Nhóm chưa thử trên Windows hoặc macOS có Docker Desktop. CI dùng Node 20 cho backend và Node 22 cho frontend, còn README ghi Node 22; cả hai phiên bản đều chạy được.

---

## Câu 3. Truy vết một khẳng định kết quả trong báo cáo tới minh chứng; nếu số liệu từ khảo sát, nêu cỡ mẫu N và cách thu thập

**Khẳng định được chọn:** "65,6% (21/32) người trả lời chỉ sẵn sàng dành tối đa 3 phút mỗi ngày để ghi bữa ăn", nên nhóm làm khẩu phần quen thuộc, món gần đây và chép bữa hôm qua để ghi bữa nhanh.

Khẳng định này xuất hiện ở báo cáo cuối kỳ (`report/BaoCao_CuoiKy_N05.docx`, mục 1.5 và bảng ở mục 10.2), ở [`report/khao-sat/BaoCao_KhaoSat.md`](report/khao-sat/BaoCao_KhaoSat.md) (mục 2.3 dòng C16 và mục 3) và ở bài làm Câu 6.

**Cỡ mẫu và cách thu thập:**
- **N = 32** phản hồi hợp lệ, thu bằng Google Forms 22 câu từ 02/10 đến 19/10/2026.
- Chọn mẫu thuận tiện: gửi link vào nhóm chat lớp học, người trả lời tự nguyện, không có phần thưởng, không thu email hay họ tên. Mẫu gồm 30 sinh viên (27 sinh viên năm 3), 1 người đi làm, 1 học sinh.
- Câu hỏi gốc là câu 16: "Bạn sẵn sàng dành tối đa bao nhiêu thời gian mỗi ngày để ghi nhận bữa ăn?".

**Chuỗi truy vết:**

| Bước | Minh chứng trong PR |
|---|---|
| Dữ liệu gốc đã ẩn danh | [`report/khao-sat/KhaoSat_AnDanh.csv`](report/khao-sat/KhaoSat_AnDanh.csv), cột "Câu 16", mã R01 đến R32 |
| Cách tính, chạy lại được | [`report/khao-sat/tinh_ty_le.py`](report/khao-sat/tinh_ty_le.py); kết quả chạy ở dưới |
| Bảng tổng hợp | `report/khao-sat/BaoCao_KhaoSat.md`, mục 2.3 |
| Quyết định thiết kế | [`docs/ADR.md`](docs/ADR.md), ADR-03 (khẩu phần, thành phần món lưu thành bảng riêng) |
| Mã nguồn | bảng `food_portions` trong `src/database/schema.sql`; `GET /api/diary/recent` (món gần đây) và `POST /api/diary/copy` (chép bữa) trong `src/api-gateway/src/routes/diary.js` |
| Test | TC-D-3 "thêm 1 bát phở bằng 1 lần gọi", TC-D-4 "1,5 x ½ bát" trong `src/api-gateway/tests/personal-plan.test.js`; đạt trong lần chạy máy sạch (96/96) |
| Sản phẩm | Hướng dẫn sử dụng mục 6.1 và 6.3 (`report/HuongDanSuDung_DietCare.pdf`) |

**Kết quả chạy `python3 tinh_ty_le.py`** (trong `report/khao-sat/`):

```
N = 32 phản hồi, thu từ 2026-10-02 đến 2026-10-19

Câu 16. Bạn sẵn sàng dành tối đa bao nhiêu thời gian mỗi ngày để ghi nhận bữa ăn?
  12/32 =  37.5%  1–3 phút
   9/32 =  28.1%  Dưới 1 phút
   7/32 =  21.9%  3–5 phút
   2/32 =   6.2%  Tôi không muốn ghi chép hằng ngày
   1/32 =   3.1%  Trên 5 phút
   1/32 =   3.1%  
  => Tối đa 3 phút: 21/32 = 65.6%
```

**Lưu ý về cách hiểu con số:**
- Có 1 người bỏ trống câu 16. Nhóm vẫn tính trên N = 32, nên 65,6% là con số thận trọng; nếu bỏ người này ra thì tỉ lệ là 21/31 = 67,7%.
- Mẫu là mẫu thuận tiện, gần như toàn sinh viên năm 3, nên con số chỉ dùng để định hướng thiết kế, không đại diện cho người cao tuổi hay người có bệnh nền.
- Khẳng định này nói về **nhu cầu** của người trả lời. Nó không chứng minh sản phẩm đã giúp ghi một bữa dưới 3 phút: thời gian ghi bữa với người dùng thật nhóm **chưa đo** (NFR-12, [`report/DanhGia_KetQua.md`](report/DanhGia_KetQua.md) mục 1.3). Đây là việc ưu tiên 1 trong backlog sau đánh giá.
