# Đóng góp của nhóm N37 · Track A

TV1, TV2 và TV3 theo thứ tự trong [danh sách thành viên](../submission.json). TV1 và TV2 thực hiện phần phân tích ngoài GitHub. Các liên kết ở hai dòng đầu dẫn đến tài liệu chung để đối chiếu nội dung mà từng người phụ trách.

| Thành viên | Công việc thực hiện | Tài liệu, commit và bằng chứng liên quan |
|---|---|---|
| TV1 · Phân tích bài toán | Phân tích bài toán phân loại ca giả lập. | Phần mục tiêu, phạm vi và hợp đồng của hàm phân loại trong [REQUIREMENTS.md](REQUIREMENTS.md), [Checkpoint 1 · 7b647ce][cp]. |
| TV2 · Phân tích yêu cầu và báo cáo | Đọc đề của giảng viên, phân tích các yêu cầu nhóm cần thực hiện và phụ trách báo cáo. | Bảng A-01–A-11 trong [REQUIREMENTS.md](REQUIREMENTS.md), [kế hoạch kiểm thử](TEST_PLAN.md) tại [7b647ce][cp] và [báo cáo kiểm thử](TEST_REPORT.md) cập nhật tại [bc3c7f6][sync]. |
| TV3 · Thiết kế, lập trình và GitHub | Thiết kế luồng xử lý, thực hiện phần lớn mã nguồn, quản lý hai fork và rà soát đầu ra của Codex. | [ADR-001](DECISIONS.md), [triển khai 7934bc1][impl], [bổ sung test fc11102][test], [PR kiểm thử #1][pr] và [PR nộp bài #48][main]. |

## Rà soát trước khi nộp

TV3 đã đối chiếu mã nguồn, bộ kiểm thử và tài liệu với đề của giảng viên và [kết quả CI][ci]. TV3 quyết định giữ các phần đã rà soát vì đáp ứng yêu cầu và các test đều đạt. [Nhật ký sử dụng AI](AI_USE.md) ghi phạm vi hỗ trợ và căn cứ cho quyết định này.

[Tham chiếu mã nguồn](../source-ref.json) trong hồ sơ nộp trỏ tới [3f7ddda][source]. Đây cũng là commit của [tag bkt-2026-N37-rc1][tag] và lượt chạy CI trên PR nội bộ.

[cp]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7b647ce4a8986d6e4f2f090a23f379cf4f517803
[impl]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7934bc1c22a7882bdbe7257729a41433c3553e62
[test]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/fc1110273ab727c4dd7bc8fb6ef5609146a72b0f
[source]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tree/3f7ddda978577962a1140f54247ea277c12a322e
[ci]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109
[pr]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/pull/1
[sync]: https://github.com/nhom-37/ktpmud-project/commit/bc3c7f64f6222c9d93386c1adeeb7aab6826dcc9
[tag]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/releases/tag/bkt-2026-N37-rc1
[main]: https://github.com/fossbk-spec/ktpmud-project/pull/48
