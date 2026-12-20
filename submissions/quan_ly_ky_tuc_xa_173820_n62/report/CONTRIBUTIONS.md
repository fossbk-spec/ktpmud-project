# Bảng Phân công & Bằng chứng Đóng góp (Nhóm `173820_n62`)

- **Case study:** `CS-12` — Hệ thống Quản lý Ký túc xá B5 HUST (`quan_ly_ky_tuc_xa`)
- **Lớp:** `173820` · **Ngày cập nhật:** `2026-12-20`
- **Lưu ý quyền riêng tư:** Sử dụng mã thành viên ẩn danh khớp `submission.json` (`173820_tv1`, `173820_tv2`).

## 1. Bảng phân công nhiệm vụ (khớp `report/report.docx` Bảng 1.1 & `README.md`)

| Hạng mục / Vai trò | `173820_tv1` | `173820_tv2` | Artifact / bằng chứng chính |
|---|:---:|:---:|---|
| Quản lý dự án (PM), điều phối tiến độ & nộp PR | ✅ (Chính) | Hỗ trợ | `README.md`, `submission.json`, nhánh `submit/quan_ly_ky_tuc_xa-173820_n62` |
| Phân tích nghiệp vụ (BA), khảo sát KTX B5, SRS & Use Case | ✅ | ✅ | `report/SRS.md`, `report/TRACEABILITY.md`, `report/report.docx` (Ch.2–3) |
| Thiết kế UI/UX, Mockup & Frontend SPA | ✅ (Chính) | Phối hợp | `src/frontend/index.html`, demo Vercel |
| Thiết kế ERD, Backend API, Audit Trail & dữ liệu synthetic | Phối hợp | ✅ (Chính) | `src/backend/{server,store,seedData,audit}.js`, `report/ERD_AND_DATA_DICTIONARY.md`, `report/openapi.yaml` |
| Kiểm thử tự động (Unit + E2E) & đánh giá bảo mật/AI | ✅ | ✅ | `src/tests/{unit,e2e}.test.js`, `report/TEST_REPORT.md`, `report/AI_REPORT.md`, `report/AI_USAGE.md` |
| Khảo sát người dùng, báo cáo tổng hợp & slide bảo vệ | ✅ | ✅ | `report/report.docx` (Ch.4 khảo sát 19 người), `slides/Slide` |

## 2. Thống kê commit thực tế trên nhánh `submit/quan_ly_ky_tuc_xa-173820_n62`

Tính theo lịch sử Git tại HEAD `96c61938af18778a83d4d5bbf1281e02d9e426e9` ngày `2026-12-20`, có **72 commits** chạm vào thư mục bài nộp:

| Thành viên (ẩn danh) | Tài khoản GitHub (commit) | Số commit | Commit tiêu biểu (mã rút gọn, bấm để mở hash đầy đủ) |
|---|---|---:|---|
| `173820_tv1` | `huyvanle04112006` | **51** | [5e67395](https://github.com/thaihop06/ktpmud-project/commit/5e67395f6b16541c1c2a65b482ac17228fff220f) (README/PR #1), [99b1463](https://github.com/thaihop06/ktpmud-project/commit/99b1463ccbe70bff806bbe87a3ea12b7ab22ebc2) (mã nguồn), [0f7d2b3](https://github.com/thaihop06/ktpmud-project/commit/0f7d2b3aac5dfc5ce7828b8439cf3b7875612892) (frontend), [897ca72](https://github.com/thaihop06/ktpmud-project/commit/897ca729b346ca041e38f2fff01dcc033b1448a3) (báo cáo), [658dde5](https://github.com/thaihop06/ktpmud-project/commit/658dde5c9cda38e62044c489273a981b2694e48d) (AI report), [467b3f0](https://github.com/thaihop06/ktpmud-project/commit/467b3f028f6ed0620011c0f71bdaead58e3e5565) (tài liệu và code), [82728c7](https://github.com/thaihop06/ktpmud-project/commit/82728c76f146351e8f6dc689a60664282bcdfcaf) (cập nhật hồ sơ), [6467f4f](https://github.com/thaihop06/ktpmud-project/commit/6467f4fa2d1b2f4c9e8953a8e19125b333d56634) (đánh giá cuối kỳ/khảo sát), [96c6193](https://github.com/thaihop06/ktpmud-project/commit/96c61938af18778a83d4d5bbf1281e02d9e426e9) (bảng phân công) |
| `173820_tv2` | `thaihop06` | **21** | [843ce9f](https://github.com/thaihop06/ktpmud-project/commit/843ce9f6fdc8e143cb91f02f469ddbd7d3dea261) (server), [0d2aec7](https://github.com/thaihop06/ktpmud-project/commit/0d2aec7cf574893462b986c11b660513a7d7d5e2) (store), [ccf5d2f](https://github.com/thaihop06/ktpmud-project/commit/ccf5d2f1d86f4fbe60615b2f658aa5ccdac2f3c8) (seed data), [a46c279](https://github.com/thaihop06/ktpmud-project/commit/a46c279dac493a84b91ab579a9af23219919e709) (audit), [958947e](https://github.com/thaihop06/ktpmud-project/commit/958947e5695eabe51a331c296b70d99eb254c8c7) (E2E tests), [9e3f23e](https://github.com/thaihop06/ktpmud-project/commit/9e3f23e051e9329e87992ea05b1c6ee9e44f9756) (unit tests), [4510ff5](https://github.com/thaihop06/ktpmud-project/commit/4510ff515b278379d3d6bb8634bef7e6a4737c8b) (TEST_REPORT), [a4c29dd](https://github.com/thaihop06/ktpmud-project/commit/a4c29dd71a4b6193e83b5f52d1574f24c9b34446) (OpenAPI), [b2057ac](https://github.com/thaihop06/ktpmud-project/commit/b2057ac4f8eba3b5d73ddc16f8c009bc0441b03f) (ERD), [76df881](https://github.com/thaihop06/ktpmud-project/commit/76df8816a9e97a4b82472dde7d990a7a5e34566a) (SRS), [a62ec8d](https://github.com/thaihop06/ktpmud-project/commit/a62ec8db6385b73024943a882444870a9d773700) (traceability), [fecd44b](https://github.com/thaihop06/ktpmud-project/commit/fecd44b0bf7e2587d00a4a09a313de1f45120bdc) (review chéo), [339cf59](https://github.com/thaihop06/ktpmud-project/commit/339cf59cc313f5985eee787c089ebd4a07bdbba7) (slide), [4541229](https://github.com/thaihop06/ktpmud-project/commit/454122941906e17efdbbf1a520cfe764406fc734) (submission.json) |

> **Cách tính:** Đếm mỗi commit một lần theo tác giả Git, trong đó commit phải thay đổi ít nhất một tệp thuộc thư mục bài nộp. Danh sách trên là các commit tiêu biểu, không phải toàn bộ 72 mã commit; số commit không tự nó đo đầy đủ khối lượng công việc.


