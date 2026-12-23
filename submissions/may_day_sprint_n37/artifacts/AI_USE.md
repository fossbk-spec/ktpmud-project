# Nhật ký sử dụng AI · N37

Nhóm dùng OpenAI Codex để hỗ trợ phân tích bài toán và viết mã. **TV3 chịu trách nhiệm thiết kế.** Nhóm xác định cách tổ chức luồng xử lý và chính sách dữ liệu. Codex hỗ trợ diễn đạt quyết định trong ADR. Bảng V1 và [giải đáp #15](https://github.com/fossbk-spec/ktpmud-project/issues/15) là căn cứ đối chiếu. Phiên bản mô hình của các phiên trước chưa được ghi nhận.

| Công việc có AI hỗ trợ | Phạm vi | Cách kiểm chứng và giới hạn | Người phụ trách theo phân công |
|---|---|---|---|
| Phân tích yêu cầu, tổng hợp ca biên và diễn đạt tài liệu | REQUIREMENTS.md, TEST_PLAN.md, DECISIONS.md tại [7b647ce][cp] | Đối chiếu từng quy tắc với [bảng V1][v1], đặc biệt khi thiếu tuổi hoặc hai quy tắc cùng khớp | TV1 phân tích, TV3 đối chiếu thiết kế |
| Hỗ trợ viết mã Python và audit | rule_engine/classifier.py tại [7934bc1][impl] | Kiểm tra nhãn, mã quy tắc, lý do và cấu trúc audit bằng pytest. Chưa có kết quả test ẩn | TV3 |
| Viết test, hỗ trợ đo hiệu năng | tests/test_classifier.py, benchmark.py tại [7934bc1][impl] và [fc11102][tests] | [CI][run] chạy pytest. [Báo cáo](TEST_REPORT.md) nêu cấu hình, sai số và giới hạn phép đo | TV3 |
| Hỗ trợ soạn và cập nhật hồ sơ | progress/PROGRESS.md, TEST_REPORT.md, AI_USE.md, CONTRIBUTIONS.md và [PR #48][pr] | Đối chiếu lịch sử Git, phân công nhóm và các lần chạy Actions. Tách kết quả ngày 18/11 và phần bổ sung ngày 23/12 | TV2 phụ trách báo cáo, TV3 quản lý GitHub |

## Kiểm tra đầu ra trước khi duyệt

Bản đối chiếu là [3f7ddda](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tree/3f7ddda978577962a1140f54247ea277c12a322e). Codex hỗ trợ đồng bộ SHA, dẫn chứng CI và hướng dẫn chạy trên Windows trong hồ sơ #48. [CI trên PR](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109) kiểm tra mã và test. Các điểm cần thành viên đánh giá gồm

| Phạm vi | Nội dung cần đối chiếu | Bằng chứng để review |
|---|---|---|
| TV1 · Phân tích | Kết quả khi thiếu tuổi, thứ tự ưu tiên khi khớp R02 và R03, ngưỡng giảm đúng 30% | [Yêu cầu](REQUIREMENTS.md), [kế hoạch](TEST_PLAN.md), [bảng V1][v1] |
| TV2 · Báo cáo | Khớp SHA với CI, phân biệt lần đo cục bộ với lượt chạy trên GitHub, kiểm tra đơn vị ms | [Báo cáo](TEST_REPORT.md), [tham chiếu](../source-ref.json) |
| TV3 · Thiết kế và mã | Đối chiếu ADR với xử lý dữ liệu thiếu, bốn khóa audit và kiểm thử biên | [ADR](DECISIONS.md), [mã](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/rule_engine/classifier.py), [test](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/tests/test_classifier.py) |

## Tình trạng duyệt của nhóm

Ngày 23/12/2026, nhóm cho biết chưa review đầu ra Codex. Các thay đổi có trong nhánh để kiểm tra. Chưa có thành viên xác nhận chấp thuận, sửa hay loại từng đầu ra. Kết quả CI chỉ phản ánh các ca đã chạy. Khi review, người phụ trách cần ghi mã thành viên, quyết định, lý do và liên kết tới bản đã xem.

[cp]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7b647ce
[v1]: https://github.com/fossbk-spec/ktpmud-bkt-ruleengine-starter/blob/bkt-2026-v1/docs/decision-table.md
[impl]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7934bc1
[tests]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/fc11102
[run]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109
[pr]: https://github.com/fossbk-spec/ktpmud-project/pull/48
