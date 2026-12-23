# Quy trình SDLC thực tế của CRE-HINT (nhóm N12)

Tài liệu tái dựng các giai đoạn nhóm đã đi qua, dựa trên báo cáo (mục 2.5, 11), lịch sử commit/PR của repo [CRE-HINT](https://github.com/truonghoanglong364/CRE-HINT/commits/main) và các mốc nộp bài của lớp. Mốc tuần theo lịch học phần: Tuần 6 bắt đầu 14/10/2026, Tuần 11 bắt đầu 18/11/2026, Tuần 15 bắt đầu 16/12/2026.

Mã thành viên: TV1 = trưởng nhóm, BA, kiểm thử; TV2 = backend, thiết kế hệ thống; TV3 = frontend, UI/UX (xem [CONTRIBUTIONS.md](../CONTRIBUTIONS.md)).

## Timeline

```mermaid
gantt
  dateFormat YYYY-MM-DD
  axisFormat %d/%m
  section Xác định vấn đề
  Chọn đề tài, phân vai (T1-2)          :done, a1, 2026-09-09, 14d
  section Khảo sát & yêu cầu
  Khảo sát yêu cầu tổng quát (T3-4)     :done, a2, 2026-09-23, 14d
  FR/NFR, use case, CSDL sơ bộ (T5-6)   :done, a3, 2026-10-07, 14d
  section Thiết kế
  Sơ đồ, báo cáo giữa kỳ (T7)           :done, a4, 2026-10-21, 7d
  Kiến trúc C4, ADR, ERD (T8)           :done, a5, 2026-10-28, 7d
  section Lập trình
  Bản demo đầu tiên (commit cea862c)    :milestone, m1, 2026-10-21, 0d
  MVP: bác sĩ, Turso, deploy (T9-10)    :done, a6, 2026-11-04, 14d
  UI mới PR #1, sinh hiệu do NV nhập (T11):done, a7, 2026-11-18, 7d
  Đơn thuốc, tuân thủ, duyệt AI (T12)   :done, a8, 2026-11-25, 8d
  section Kiểm thử & triển khai
  Báo cáo v1 lên Drive                  :milestone, m2, 2026-12-05, 0d
  Kiểm thử 7 ca trên bản demo           :done, a9, 2026-12-19, 1d
  Sửa lỗi, test tự động, CI (PR #2)     :done, a10, 2026-12-19, 1d
  section Đánh giá
  Khảo sát người dùng (Google Form)     :active, a11, 2026-12-10, 10d
  Nộp cuối kỳ, bảo vệ, phản biện        :active, a12, 2026-12-20, 6d
```

## Giai đoạn, đầu vào, đầu ra, người chịu trách nhiệm

| # | Giai đoạn | Thời gian | Đầu vào | Đầu ra (artifact) | Phụ trách | Quyết định quan trọng |
|---|---|---|---|---|---|---|
| 1 | Xác định vấn đề | T1–2 | Ngân hàng case study CS-2 (suy tim), hướng dẫn đề tài của giảng viên | Phát biểu bài toán, stakeholder (báo cáo 2.1–2.2) | TV1 | Tập trung vào **vòng đời lượt khám ngoại trú** thay vì bệnh án nội trú; 3 vai trò bác sĩ, nhân viên tiếp nhận, bệnh nhân |
| 2 | Khảo sát | T3–4, bổ sung T14 | Phác đồ Bộ Y tế QĐ 4386/2019, quy trình bệnh viện, khuyến cáo VNHA | Quy trình nghiệp vụ (báo cáo Hình 2.1), bảng hỏi Google Form ([SURVEY.md](SURVEY.md)) | TV1 | Đối tượng khảo sát là bác sĩ, điều dưỡng, nhân viên tiếp nhận; form không hỏi họ tên, email |
| 3 | Yêu cầu | T5–6 | Kết quả bước 1–2 | 6 nhóm use case UC1–UC6, FR-1.1…FR-6.3 có MoSCoW, NFR-01…05, RTM ([SRS_RTM.md](SRS_RTM.md)) | TV1, TV2 | Privacy Gate (NFR-05) là yêu cầu bắt buộc; AI-CDSS chỉ **gợi ý**, bác sĩ quyết định |
| 4 | Thiết kế | T7–8 | SRS | C4 mức 1–2, DFD, activity, sequence (báo cáo mục 3.4, 4.1, 4.4), ERD + data dictionary ([ERD.md](ERD.md)), ADR ([adr/](adr/)) | TV2 | Modular monolith Express + SQLite/libSQL ([ADR-001](adr/ADR-001-modular-monolith.md), [ADR-002](adr/ADR-002-sqlite-libsql-turso.md)); JWT ([ADR-003](adr/ADR-003-jwt-rbac.md)); lưu phiên bản bệnh án ([ADR-004](adr/ADR-004-phien-ban-va-privacy-gate.md)) |
| 5 | Lập trình | T6–T12 | Thiết kế | Mã nguồn [CRE-HINT](https://github.com/truonghoanglong364/CRE-HINT): bản demo đầu [`cea862c`](https://github.com/truonghoanglong364/CRE-HINT/commit/cea862c) (21/10), Turso + deploy [`0c848fd`](https://github.com/truonghoanglong364/CRE-HINT/commit/0c848fd) (09/11), UI mới [PR #1](https://github.com/truonghoanglong364/CRE-HINT/pull/1) (18–20/11), sinh hiệu do nhân viên nhập [`c6c60ba`](https://github.com/truonghoanglong364/CRE-HINT/commit/c6c60ba) (25/11), duyệt từng khối AI [`5c1f6dd`](https://github.com/truonghoanglong364/CRE-HINT/commit/5c1f6dd), đơn thuốc + tuân thủ [`6cd3e4e`](https://github.com/truonghoanglong364/CRE-HINT/commit/6cd3e4e), [`5fb867e`](https://github.com/truonghoanglong364/CRE-HINT/commit/5fb867e) (02/12) | TV2 (backend), TV3 (frontend), TV1 (bản demo đầu) | Chuyển nhập sinh hiệu từ bệnh nhân sang nhân viên y tế ([ADR-005](adr/ADR-005-sinh-hieu-do-nhan-vien-nhap.md)); thêm đơn thuốc có cấu trúc ([ADR-006](adr/ADR-006-don-thuoc-co-cau-truc.md)) |
| 6 | Kiểm thử | T14–15 | SRS, RTM, bản triển khai | 7 ca kiểm thử thủ công có kết quả thực tế (báo cáo bảng 6.1), 4 lỗi BUG-01…04; 15 test tự động, coverage, benchmark ([TEST_REPORT.md](TEST_REPORT.md)) | TV1 (thủ công), TV2 (tự động) | Ưu tiên sửa 2 lỗi bảo mật/500 trước khi nộp; thêm CI chặn hồi quy |
| 7 | Triển khai | T9 → nay | Mã nguồn `main` | Render web service + Turso (`render.yaml`), https://cre-hint.onrender.com, CI GitHub Actions ([ci.yml](../src/.github/workflows/ci.yml)) | TV2 | Một dịch vụ phục vụ cả API và SPA; `JWT_SECRET` sinh tự động trên Render |
| 8 | Đánh giá | T14–15 | Bản demo, test, khảo sát | Bảng chỉ số ([EVALUATION.md](EVALUATION.md)), tổng hợp khảo sát ([SURVEY.md](SURVEY.md)), backlog sau đánh giá ([BACKLOG_ROADMAP.md](BACKLOG_ROADMAP.md)) | Cả nhóm | Công khai giới hạn: AI mô phỏng, chưa test tải trên bản triển khai, khảo sát mẫu nhỏ |

## Khoảng trống quy trình (tự nhận)

- Nhóm không dùng GitHub Issues/Milestones trong quá trình làm; công việc được phân trong nhóm chat và báo cáo tuần. Backlog sau đánh giá đã được đưa lên GitHub Issues của CRE-HINT để theo dõi từ nay (xem [BACKLOG_ROADMAP.md](BACKLOG_ROADMAP.md)).
- Chỉ có 2 pull request; phần lớn thay đổi đẩy thẳng lên `main` trước Tuần 15. Từ PR #2, mọi thay đổi đi qua PR có CI.
- Kiểm thử tự động đến muộn (Tuần 15) nên lỗi BUG-01 (`/api/me` trả 500) tồn tại từ khi viết đến khi kiểm thử thủ công phát hiện.
- Báo cáo từng ghi 9 bảng, 23 endpoint trong khi mã có 18 bảng, 55 endpoint; bản nộp cuối dùng số sinh tự động từ mã ([schema.sql](schema.sql), [openapi.yaml](openapi.yaml)).
