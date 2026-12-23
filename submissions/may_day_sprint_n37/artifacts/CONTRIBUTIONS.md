# Đóng góp của nhóm N37 · Track A

TV1, TV2 và TV3 tương ứng với vị trí thứ nhất, thứ hai và thứ ba trong [danh sách thành viên](../submission.json). Bảng dưới ghi phần việc theo xác nhận của nhóm. Các liên kết commit cho biết phiên bản chứa sản phẩm chung, kể cả khi một thành viên khác đưa tệp lên GitHub.

| Thành viên | Phần việc | Sản phẩm và mốc kiểm chứng |
|---|---|---|
| TV1 · BA | Phân tích bài toán và yêu cầu | [Phạm vi và tiêu chí A-01–A-11](REQUIREMENTS.md), [kế hoạch kiểm thử](TEST_PLAN.md) trong [hồ sơ Checkpoint 1, 7b647ce][cp] |
| TV2 · Báo cáo | Phụ trách báo cáo của nhóm | [Báo cáo kiểm thử](TEST_REPORT.md) trong [hồ sơ ban đầu 95a76f3][sub]. [6db520d][proof] bổ sung bằng chứng A-09 và [bc3c7f6][sync] cập nhật kết quả đo cùng SHA. |
| TV3 · Thiết kế, lập trình và GitHub | Thiết kế luồng xử lý, thực hiện phần lớn mã nguồn và quản lý hai fork | [ADR-001](DECISIONS.md), [triển khai 7934bc1][impl], [bộ test fc11102][test], [PR nội bộ #1][pr] và [PR nộp bài #48][main] |

## Đối chiếu giữa hai fork

- **Fork mã nguồn.** [3f7ddda][report] bổ sung kết quả CI vào báo cáo. [Tag bkt-2026-N37-rc1][tag] và [lần chạy pytest trên PR][ci] cùng tham chiếu phiên bản này.
- **Fork nộp bài.** [source-ref.json](../source-ref.json) nối hồ sơ trong PR #48 với bản mã được kiểm thử. [Nhật ký AI](AI_USE.md) ghi phạm vi Codex hỗ trợ soạn hồ sơ, viết mã và bổ sung test.

## Bằng chứng cá nhân

Phân công TV1 và TV2 dựa trên thông tin nhóm cung cấp. Trong lịch sử hai fork đã kiểm tra, chưa xác định được commit hoặc nhận xét review riêng của hai thành viên này. [Tiến độ](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/progress/PROGRESS.md) ghi các mốc làm việc chung của nhóm.

[cp]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7b647ce4a8986d6e4f2f090a23f379cf4f517803
[impl]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7934bc1c22a7882bdbe7257729a41433c3553e62
[test]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/fc1110273ab727c4dd7bc8fb6ef5609146a72b0f
[ci]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109
[pr]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/pull/1
[sub]: https://github.com/nhom-37/ktpmud-project/commit/95a76f300721340d1bfcc9f7afaa9b9636fded8e
[proof]: https://github.com/nhom-37/ktpmud-project/commit/6db520d5f559e527f9acbdbf86ed657425d5ff5b
[sync]: https://github.com/nhom-37/ktpmud-project/commit/bc3c7f64f6222c9d93386c1adeeb7aab6826dcc9
[tag]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/releases/tag/bkt-2026-N37-rc1
[main]: https://github.com/fossbk-spec/ktpmud-project/pull/48
[report]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/3f7ddda978577962a1140f54247ea277c12a322e
