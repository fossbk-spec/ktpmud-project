# Hệ thống Quản lý Ký túc xá B5 HUST — `quan_ly_ky_tuc_xa_173820_n62`

> Ứng dụng web số hóa quy trình quản lý phòng ở, sinh viên nội trú, báo hỏng cơ sở vật chất kèm ảnh, thanh toán VietQR và bảng tin cho Cán bộ Quản lý và Sinh viên nội trú tòa nhà KTX B5 HUST (dữ liệu 100% synthetic — Zero PII/PHI).

## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Công tác quản lý ký túc xá tòa B5 HUST hiện còn phụ thuộc vào sổ sách, tệp Excel rời rạc và tiếp nhận báo hỏng thiết bị qua tin nhắn Zalo nên dễ trôi thông tin, khó theo dõi tiến độ sửa chữa và tốn thời gian đối soát công nợ. Hệ thống phục vụ hai nhóm người dùng với phân quyền tách biệt: Cán bộ Quản lý tòa nhà B5 (`manager` / `MANAGER`) và Sinh viên nội trú tòa nhà B5 (`student` / `STUDENT`).
- **Tính năng chính của MVP:**
  1. **Xác thực & phân quyền RBAC:** Đăng nhập tách vai trò Quản lý và Sinh viên bằng Bearer session token, mật khẩu được lưu bằng scrypt với salt riêng, hỗ trợ đổi mật khẩu; khôi phục email tự động chưa cấu hình và hướng dẫn người dùng liên hệ Ban Quản lý.
  2. **Quản lý phòng, CSVC & nhập danh sách sinh viên hàng loạt:** Theo dõi trạng thái 18 phòng (`B5-101` đến `B5-306`), nạp danh sách sinh viên từ tệp `.xlsx`/`.xls`/`.csv` (hoặc qua REST API `/api/v1/students/import`), kiểm tra ràng buộc và rollback nếu có dòng lỗi.
  3. **Báo hỏng CSVC kèm ảnh & theo dõi tiến độ:** Sinh viên gửi phiếu báo hỏng kèm ảnh (`jpg`/`png`/`webp`); Cán bộ Quản lý tiếp nhận và cập nhật trạng thái xử lý (`Đang chờ` → `Đang xử lý` → `Đã hoàn thành`).
  4. **Thanh toán VietQR, phản ánh, bảng tin & Audit Trail:** Tự động sinh mã VietQR động đúng số tiền và nội dung phòng (tài khoản demo giả lập, đối soát thủ công), quản lý phản ánh/bảng tin, sao lưu/khôi phục JSON, xuất báo cáo `.xlsx`/`.csv` và ghi nhật ký truy vết Audit Trail (`JSONL` + xuất `CSV`).
- **Bản demo trên Vercel:** https://quanlyktxb5hust-6fb3.vercel.app/
- **Slide thuyết trình (>10 MB):** [Mở bộ slide trên Google Drive](https://drive.google.com/file/d/1Ba9VrfCxR7EIVULwRImIyXP1kgw_dtSX/view?usp=sharing) (theo Mục 3, quy tắc bắt buộc số 4 của hướng dẫn nộp bài); liên kết cũng có trong [slides/Slide](slides/Slide).
- **Link video demo:** https://drive.google.com/file/d/1wq1493xqtghUf0s9X1OSWTcQ2H7XgMq4/view?usp=sharing
- **Form khảo sát người dùng:** https://docs.google.com/forms/d/e/1FAIpQLSd9jPEZs5dIdeEsZ8IcgbMmdxeUHGLkfn-0NeppT3URvw6KVQ/viewform

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Hoàn thiện đặc tả `SRS.md`, `C4_MODEL.md`, `ARCHITECTURE.md`, `TRACEABILITY.md`, báo cáo Word (`report/report.docx`), mã nguồn Node.js không phụ thuộc thư viện ngoài (`src/backend/` + `src/frontend/`), Audit Trail JSONL/CSV, REST API `/api/v1/*` và API đồng bộ `/api/*`. |
| ✅ Đã làm | Rà soát lần cuối để nộp Pull Request trước hạn 23:59 ngày 20/12/2026 và chuẩn bị phản biện/bảo vệ. |
| 🚫 Ngoài phạm vi | Kết nối API đối soát tự động với ngân hàng thật; mở rộng quản lý sang các tòa nhà KTX khác ngoài tòa B5; sử dụng dữ liệu sinh viên hoặc giao dịch thật. |

## 3. Kiến trúc & công nghệ
```mermaid
flowchart LR
  User["Sinh vien va Can bo Quan ly B5"] --> UI["Web App SPA (src/frontend/index.html)"]
  UI -->|"/api/* (sync, auth, reset, audit)"| Server["Node.js HTTP Server (src/backend/server.js)"]
  Client["REST API Client"] -->|"/api/v1/*"| Server
  Server --> Store["KTXStore (src/backend/store.js)"]
  Store --> DB[("JSON Store (data/db.json)")]
  Store --> Audit[("AuditLogger (data/audit.jsonl)")]
```

- **Công nghệ:** Node.js `>= 18.0.0` (**zero external dependencies** — chỉ dùng module chuẩn `node:http`, `node:fs`, `node:path`, `node:crypto`, `node:test`), HTML5 / CSS3 / Vanilla JavaScript ES6+ (màu đỏ nhận diện HUST `#B71C1C`), SheetJS (trình duyệt) cho nhập/xuất Excel, VietQR (sinh mã động).
- **Cấu trúc thư mục:**
  - `submission.json`: Khai báo thông tin bài nộp (`CS-12`, `173820_n62`, mã thành viên ẩn danh).
  - `README.md`: Tài liệu tổng quan và hướng dẫn chạy cục bộ.
  - `report/`: `SRS.md`, `ARCHITECTURE.md`, `C4_MODEL.md`, `TRACEABILITY.md`, `TEST_REPORT.md`, `AI_REPORT.md`, `AI_USAGE.md`, `ERD_AND_DATA_DICTIONARY.md`, `openapi.yaml`, `ADR.md`, `CONTRIBUTIONS.md`, `report.docx`.
  - `slides/`: `Slide` (liên kết Google Drive tới bộ slide thuyết trình).
  - `src/`:
    - `package.json`, `.env.example`, `.gitignore`
    - `backend/`: `server.js` (HTTP server + static frontend + `/api/*` + `/api/v1/*`), `store.js` (`KTXStore`), `seedData.js` (dữ liệu mẫu synthetic), `audit.js` (`AuditLogger`).
    - `frontend/`: `index.html` (giao diện SPA).
    - `tests/`: `unit.test.js`, `e2e.test.js` (tự khởi tạo server tạm, không cần mở terminal thứ hai).

## 4. Cài đặt & cách sử dụng
**Yêu cầu:** Node.js 18+ (không cần `npm install` thêm thư viện ngoài).

**Tình trạng kiểm thử:** Báo cáo lưu lần chạy 14/14 trước các chỉnh sửa bảo mật gần nhất. Sau khi sửa hashing, đổi/reset mật khẩu và escaping UI, test chưa được chạy lại; xem [TEST_REPORT.md](report/TEST_REPORT.md).

```bash
git clone https://github.com/fossbk-spec/ktpmud-project.git
cd ktpmud-project/submissions/quan_ly_ky_tuc_xa_173820_n62/src
cp .env.example .env      # Tùy chọn: đặt MANAGER_PASSWORD / DEMO_STUDENT_PASSWORD (KHÔNG commit .env)
npm start                 # Ứng dụng chạy tại http://127.0.0.1:5000 (REST API: /api/v1)
npm test                  # Chạy toàn bộ 14 unit + E2E tests (tự dọn dẹp dữ liệu tạm)
npm run test:coverage     # Chạy kiểm thử kèm báo cáo độ phủ mã nguồn
```

**Dữ liệu & tài khoản mẫu (synthetic):**
- Khi khởi chạy lần đầu, `seedData.js` tự động sinh 18 phòng (`B5-101`–`B5-306`), 100 sinh viên giả lập (`SV_DEMO_001`–`SV_DEMO_100`), 2 phiếu sửa chữa, 1 phản ánh, 3 hóa đơn và 1 thông báo vào `data/db.json` (đã chặn trong `.gitignore`).
- Mật khẩu runtime được lưu bằng `scrypt` với salt riêng. API dữ liệu thông thường và file danh sách sinh viên không trả mật khẩu/hash; endpoint backup dành riêng cho quản lý xuất toàn bộ dữ liệu, gồm hash/salt để có thể khôi phục, nên phải bảo vệ file backup như thông tin nhạy cảm. Mật khẩu không được ghi cứng trong mã nguồn công khai: cấu hình cục bộ qua `MANAGER_USERNAME`, `MANAGER_PASSWORD`, `DEMO_STUDENT_PASSWORD` trong tệp `.env` cục bộ (nếu bỏ trống, hệ thống tự sinh mật khẩu ngẫu nhiên khi seed).

**Kịch bản sử dụng chính:**
1. *Nhập danh sách sinh viên hàng loạt:* Đăng nhập vai trò Quản lý → mục *Quản lý Tài khoản & SV* → tải tệp mẫu hoặc nạp tệp `.xlsx`/`.xls`/`.csv` (hoặc gọi `POST /api/v1/students/import`). Dòng lỗi định dạng/trùng MSSV/phòng đầy sẽ rollback toàn bộ batch.
2. *Báo hỏng thiết bị CSVC kèm ảnh:* Đăng nhập vai trò Sinh viên (`SV_DEMO_001`) → gửi phiếu báo hỏng kèm ảnh (`jpg`/`png`/`webp`) → Quản lý tiếp nhận và cập nhật sang `Đã hoàn thành` (`DONE`) kèm phản hồi.
3. *Thanh toán hóa đơn qua VietQR:* Sinh viên mở hóa đơn phòng `B5-101` → quét mã VietQR động đúng số tiền và nội dung → Quản lý đối soát thủ công và duyệt trạng thái `Đã thanh toán` (`PAID`).
4. *Sao lưu, khôi phục & Audit Trail:* Quản lý xem/xuất nhật ký `GET /api/audit-logs/export` (CSV UTF-8 BOM), sao lưu `GET /api/v1/system/backup` và khôi phục `POST /api/v1/system/restore`.

## 5. Tiến độ thực hiện (Tuần 11–15)
| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP và nền tảng chất lượng | Hoàn thiện `README.md`, `submission.json`, chốt phạm vi MVP | `173820_tv1`, `173820_tv2` | Đủ cấu trúc thư mục và hồ sơ nộp | ✅ |
| 12 | Kiến trúc, mã nguồn & kiểm thử | Hoàn thiện `src/backend/`, `src/frontend/`, `unit.test.js`, `e2e.test.js`, Audit Trail | `173820_tv2`, `173820_tv1` | Lần chạy được ghi nhận: 14/14, line coverage 72.71% (trước chỉnh sửa bảo mật gần nhất) | ✅ |
| 13 | Bảo mật, hiệu năng & đánh giá AI | Hoàn thiện `TEST_REPORT.md`, `AI_REPORT.md`, rà soát RBAC & Zero PII | `173820_tv2`, `173820_tv1` | Không lộ secret/`.env`, chặn truy cập `/backend/*` | ✅ |
| 14 | Hoàn thiện báo cáo & slide | Khảo sát 19 người dùng, hoàn thiện `report.docx` và slide Google Drive | `173820_tv1`, `173820_tv2` | Đủ báo cáo, khảo sát, link demo & slide | ✅ |
| 15 | Nghiệm thu và nộp bài (Hạn 20/12) | Đồng bộ tài liệu–mã nguồn, rà soát và mở PR nộp bài | `173820_tv1`, `173820_tv2` | Đã đồng bộ tài liệu; test runtime sau chỉnh sửa bảo mật vẫn cần chạy | ✅ |

## 6. Nhóm & tuân thủ
- **Mã nhóm:** `173820_n62` · **Thành viên (ẩn danh):** `173820_tv1` (PM, BA, Frontend, Báo cáo/Slide), `173820_tv2` (BA, Backend, Kiểm thử tự động, Báo cáo/Slide).
- ✅ **Zero PII/PHI:** Toàn bộ dữ liệu 18 phòng, 100 sinh viên (`SV_DEMO_001`–`SV_DEMO_100`), email (`@example.com` / `@example.test`) và số điện thoại/tài khoản ngân hàng demo trong mã nguồn đều là synthetic. Phần văn bản và ảnh trong `report/report.docx` đã được rà soát, dùng nhãn thành viên ẩn danh và không còn thông tin cá nhân.
- **Công cụ AI đã dùng & phạm vi:** Xem chi tiết tại [report/AI_USAGE.md](report/AI_USAGE.md) và [report/AI_REPORT.md](report/AI_REPORT.md). Kết quả test ghi trong hồ sơ là kết quả cũ; các chỉnh sửa bảo mật gần nhất chưa được chạy test lại.
- **Tệp lớn (>10 MB):** Bộ slide vượt ngưỡng được lưu trên Google Drive theo hướng dẫn nộp bài; link trực tiếp ở mục 1 và trong [slides/Slide](slides/Slide).
