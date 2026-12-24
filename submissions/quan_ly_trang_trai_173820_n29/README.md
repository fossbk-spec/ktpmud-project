# HaHa Farm — quan_ly_trang_trai_173820_n29

## 1. Giới thiệu sản phẩm
**CS-24 · Nhóm 29 · Lớp 173820.** HaHa hỗ trợ chủ trại và nhân viên thay sổ ghi chép thủ công bằng dữ liệu tập trung: quản lý đàn, chuồng, nhật ký, kho, nhân công, phê duyệt và tài chính. Khảo sát ban đầu tập trung mô hình nuôi gà; sản phẩm triển khai đã mở rộng sang cá, dê, ong, vịt. [Demo trực tuyến](https://ha-ha-farm.hahafarm29.workers.dev/#flocks) — bấm **Dùng thử không cần đăng nhập**. [PR nộp bài](https://github.com/fossbk-spec/ktpmud-project/pull/59).

## 2. Phạm vi MVP
| Nội dung | Mã nguồn trong gói (nền 25/11) | Demo trực tuyến 18/12 |
|---|---|---|
| Đăng nhập, demo, đàn gà, chuồng, chăm sóc, kho, nhân viên, phê duyệt, tài chính | Có mã nguồn, kiểm thử lõi | Demo mở được, các mục có trên menu |
| Cá, dê, ong, vịt | Chưa có mã nguồn triển khai tương ứng | Quan sát trực tiếp các trang theo loài; thử ghi thu hoạch trứng và lọc tài chính thành công |
| Cảnh báo tồn, lịch, sức khỏe | Rule-based và ngưỡng nghiệp vụ | Có cảnh báo/gợi ý; chưa kiểm chứng chẩn đoán |
| Dự báo | Tính nhu cầu thức ăn theo giả định | Không xác nhận mô hình AI dự báo |
| IoT, app mobile riêng, chẩn đoán thú y, cảnh báo ngoài web | Ngoài phạm vi | Không tuyên bố đã triển khai |

**Giới hạn quan trọng:** gói này dùng mã nguồn cũ, đã sửa bảo mật mẫu và bổ sung test; không đồng nhất với backend hiện đang triển khai. Cần thay bằng mã nguồn sạch phiên bản triển khai cuối trước nghiệm thu nếu có thể. Nhóm chốt phạm vi nộp dựa trên mã nguồn này; tag v1.0 sẽ định danh bản nộp GitHub, không đồng nghĩa với phiên bản deploy.

## 3. Kiến trúc & công nghệ
```mermaid
flowchart LR
  Owner[Chủ trại] --> UI[React UI]
  Worker[Nhân viên] --> UI
  Demo[Khách dùng thử] --> UI
  UI --> API[API Cloudflare Workers]
  API --> DB[(D1 SQLite)]
  Demo --> Clone[Bản sao dữ liệu mẫu trong phiên]
```
Mã nguồn nền: Node >=22.13, React 19.2.6, Next 16.3.4, Vinext 1.0.0-beta.5, Vite 8.0.13, TypeScript 5.9.3, Drizzle ORM 0.45.2, Wrangler 4.92.0, pnpm 11.25.0. `src/app/api` routes; `src/farm` UI và nghiệp vụ; `src/server` xác thực; `src/db` schema; `src/scripts` chạy local. [C4 và ERD](report/ARCHITECTURE.md), [ADR](report/DECISIONS.md), [API](report/API.md), [OpenAPI](report/openapi.json).

## 4. Cài đặt & cách sử dụng
Trực tuyến: trình duyệt hiện đại, không cần tài khoản thật. Local: Node >=22.13, Internet tải dependency lần đầu, không cần tài khoản Cloudflare. Từ thư mục nhóm:
```bash
cd src
npx --yes pnpm@11.25.0 install --frozen-lockfile
node scripts/run-local.mjs
```
Mở http://127.0.0.1:8787; Windows có thể chạy `src/CHAY_HAHA_LOCAL.bat`. Dữ liệu local không commit. Lệnh test không cần dependency, từ gốc thư mục nhóm:
```bash
node --test --experimental-test-coverage src/farm/workflows.test.mjs report/integration-v1.test.mjs report/security-final.test.mjs
node report/benchmark.mjs
```
Bộ lõi đạt 29/29 ngày 18/12; full suite bị chặn vì thiếu TypeScript/dependencies; build/typecheck chưa xác minh. [Test report](report/TEST_REPORT_FINAL.md) và [log](report/evidence/final-core.txt).

Ba kịch bản (dữ liệu minh họa):
1. Vào demo, chọn đàn gà, mở chi tiết đàn/chuồng. [Ảnh nền đã che dữ liệu](docs/screenshot-02.png).
2. Tạo tài khoản thử nghiệm riêng, phân công nhân viên, ghi cho ăn, chủ trại duyệt; kỳ vọng trừ kho một lần. [Ảnh nền](docs/screenshot-03.png). Luồng phân quyền đã test ở nghiệp vụ, chưa E2E tài khoản trực tuyến.
3. Demo online → Tổng quan → Vịt → Thu hoạch và bán → ghi 5 quả, 1 hỏng → còn 4 quả; đã thử trực tiếp 18/12. Sau đó lọc Thu chi theo Vịt. [Ảnh nền tài chính](docs/screenshot-04.png).
Xem [hướng dẫn demo công khai](docs/HUONG_DAN_DEMO.md). [Video demo do nhóm cung cấp](https://drive.google.com/file/d/1u82GGiWgOjxQIlI70dnZCABt_6K-ngah/view?usp=sharing) · [thông tin video](docs/VIDEO_DEMO.md). Thời lượng và quyền xem cần được nhóm xác nhận.

## 5. Hướng phát triển Tuần 11–15
| Tuần | Mục tiêu/đầu việc | Phụ trách theo bản phân công (mã ẩn danh) | Tiêu chí và tình trạng |
|---|---|---|---|
| 11 | Chốt MVP, PR | A/B/C | PR #59, demo có; [CI đã Passed 18/12](https://github.com/fossbk-spec/ktpmud-project/actions/runs/50222219528) |
| 12 | Unit/integration, audit, README | A/B | Test v1 ngày 30/11 có log; E2E/build còn thiếu |
| 13 | Bảo mật, hiệu năng/AI | A/C | Báo cáo và đo lõi đã bổ sung 18/12, chậm so với mốc 7/12 |
| 14 | Review chéo, sửa góp ý, video | A/B/C | Đã nhận review nhóm 04; đã có link video; chưa lưu link review gửi nhóm khác |
| 15 | Bản cuối, tag v1.0, bảo vệ | A/B/C | Hồ sơ cập nhật 18/12, CI đã Passed; tag v1.0 dành cho commit cuối sau kiểm tra CI; mã nguồn deploy còn khác |

Chi tiết [timeline](report/TIMELINE_CONTRIBUTIONS.md), [review nhận được](report/PEER_REVIEW.md). Lộ trình là tổng hợp tài liệu và PR; không suy đoán thời điểm commit hay đóng góp định lượng.

## 6. Nhóm & tuân thủ
Mã nhóm 173820_n29, thành viên A (phân tích/backend/frontend/sơ đồ), B (backend/frontend/test/sơ đồ), C (phân tích/frontend/slide/báo cáo). Không công khai MSSV hoặc họ tên theo email giảng viên mới nhất; mã A/B/C dùng để đối chiếu nội bộ. Không đưa tệp khảo sát thô, thông tin tài khoản, số liệu vận hành thật, file .env hay secret vào GitHub. [Khảo sát ẩn danh](report/SURVEY_ANONYMOUS.md). [Bảo mật](report/SECURITY_PRIVACY.md), [AI_USAGE](AI_USAGE.md). ChatGPT/Gemini/Claude hỗ trợ phát triển và tài liệu, không xác nhận có AI chẩn đoán bệnh.
Báo cáo bản công khai: [tóm tắt kỹ thuật](report/BAO_CAO_CUOI_KY.md). Báo cáo/slide/hướng dẫn gốc có nhận dạng hoặc tài khoản, chỉ nộp riêng cho giảng viên qua kênh hạn chế quyền; không commit nguyên bản. Các ảnh cũ là minh họa đã che, không phải kết quả kiểm thử cuối.

[Slide trích lọc công khai](slides/SLIDE_TRICH_LOC_CONG_KHAI.pdf): trang kỹ thuật từ slide gốc (mục tiêu, yêu cầu, sơ đồ, kiến trúc); không phải slide bảo vệ đầy đủ. Kết quả khảo sát và kiểm thử mới nằm trong báo cáo cuối kỳ.
## Final documents

- [Báo cáo cuối kỳ (PDF)](report/BAO_CAO_CUOI_KY.pdf)
- [Slide cuối kỳ (PDF)](slides/SLIDE_CUOI_KY.pdf)
