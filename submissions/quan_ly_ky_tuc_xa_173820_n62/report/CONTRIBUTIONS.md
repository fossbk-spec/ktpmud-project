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
| Kiểm thử tự động (Unit + E2E) & đánh giá bảo mật/AI | Phối hợp | ✅ (Chính) | `src/tests/{unit,e2e}.test.js`, `report/TEST_REPORT.md`, `report/AI_REPORT.md`, `report/AI_USAGE.md` |
| Khảo sát người dùng, báo cáo tổng hợp & slide bảo vệ | ✅ | ✅ | `report/report.docx` (Ch.4 khảo sát 19 người), `slides/Slide` |

## 2. Thống kê commit thực tế trên nhánh `submit/quan_ly_ky_tuc_xa-173820_n62`

Tính đến trước commit hoàn thiện cuối ngày `2026-12-20` (tổng **18 commits** trong thư mục `submissions/quan_ly_ky_tuc_xa_173820_n62/`):

| Thành viên (ẩn danh) | Tài khoản GitHub (commit) | Số commit | Các commit tiêu biểu |
|---|---|---:|---|
| `173820_tv1` | `huyvanle04112006` | 17 | `5e67395` (PR #1 README + submission.json), `99b1463` (mã nguồn), `0f7d2b3` (frontend), `897ca72` (báo cáo), `658dde5` (AI report), `ddf50d0` (cập nhật link slide), `b49443c` (index.html), `3d2c58a` (random password + seedData), `cc8f10a` (ẩn danh submission.json), `e39afdd` (server.js) |
| `173820_tv2` | `thaihop06` | 1 | `4541229` (cập nhật `submission.json`) |

> **Giải thích minh bạch về phân bổ commit:** `173820_tv1` làm đại diện tổng hợp và push phần lớn tệp tài liệu/mã nguồn lên fork chung; `173820_tv2` đồng phát triển logic backend, dữ liệu, kiểm thử, nội dung báo cáo và phản biện trực tiếp trong quá trình làm việc nhóm (ngoài GitHub). Hai thành viên đều có trách nhiệm giải trình phần việc của mình trong buổi bảo vệ & `PHAN_BIEN.md` (hạn 25/12/2026).
