# Nhật ký sử dụng AI · N37 · Track A

Nhóm dùng OpenAI Codex để hỗ trợ phân tích bài toán, viết mã, tạo ca kiểm thử và biên tập tài liệu. Nhóm không lưu phiên bản mô hình của các phiên trước. **TV3 thiết kế giải pháp**, gồm cách tách bước kiểm tra đầu vào khỏi bước áp dụng bảng quyết định. Codex hỗ trợ diễn đạt [ADR-001](DECISIONS.md) và triển khai thiết kế đó.

## Phạm vi và bằng chứng kiểm chứng

Bản đối chiếu là [3f7ddda][source], tương ứng với [tag bkt-2026-N37-rc1][tag]. Các mã TV1–TV3 được giải thích trong [bảng đóng góp](CONTRIBUTIONS.md).

| Đầu ra có Codex hỗ trợ | Tệp và phiên bản | Căn cứ kiểm tra |
|---|---|---|
| Phân tích điều kiện và lập danh sách ca biên | [Yêu cầu](REQUIREMENTS.md), [kế hoạch kiểm thử](TEST_PLAN.md) tại [7b647ce][cp] | [Bảng V1][v1] và [giải đáp #15](https://github.com/fossbk-spec/ktpmud-project/issues/15). Ca B07 kiểm tra mức giảm đúng 30%, C01 kiểm tra khi R02 và R03 cùng khớp. |
| Viết mã phân loại và ghi audit | [classifier.py][classifier] tại [7934bc1][impl] | Đối chiếu với ADR-001. Test kiểm tra nhãn, mã quy tắc, lý do khi thiếu dữ liệu và bốn trường của bản ghi audit. |
| Bổ sung kiểm thử và đo hiệu năng | [test_classifier.py][tests], [benchmark.py][bench], [thay đổi fc11102][test] | [CI trên PR nội bộ][ci] chạy pytest. [Báo cáo](TEST_REPORT.md) tách phép đo cục bộ 3.000 lượt sau 100 lượt khởi động khỏi kết quả CI. |
| Soạn và cập nhật hồ sơ | [Tiến độ][log], [báo cáo](TEST_REPORT.md), [tham chiếu nguồn](../source-ref.json), README, AI_USE.md và CONTRIBUTIONS.md trong [PR #48][main] | [Bản cập nhật bc3c7f6][sync] đồng bộ SHA và CI. Tag và lượt chạy CI cùng trỏ tới 3f7ddda. |

## Quyết định của nhóm và tình trạng duyệt

Nhóm xác định TV3 phụ trách thiết kế. Nhóm dùng Codex để hỗ trợ phân tích và hiện thực giải pháp theo đặc tả đã khóa. Bản nộp đã ghi nhận các thay đổi sau.

| Phạm vi | Thay đổi đã có trong hồ sơ | Lý do và bằng chứng |
|---|---|---|
| Kiểm thử | Bổ sung ca cho giá trị sát ngưỡng, thiếu huyết áp nền và định dạng audit | [fc11102][test] kiểm tra các trường hợp trong kế hoạch mà bộ test ban đầu chưa bao phủ đầy đủ. |
| Báo cáo | Tách bằng chứng chạy khi push và khi có pull_request | A-09 yêu cầu chạy trên PR. [Lượt chạy trên PR #1][ci] xác định sự kiện và SHA cụ thể. |
| Hướng dẫn chạy | Bổ sung `-X utf8` vào lệnh demo trên Windows | Khi đầu ra dùng bảng mã cũ, Python gặp lỗi khi in “Thiếu tuổi”. Lệnh trong [README](../README.md) đã chạy lại thành công. |

**Review của thành viên.** Theo thông tin nhóm cung cấp ngày 23/12/2026, nhóm chưa hoàn tất review đầu ra AI. Chưa có xác nhận cá nhân về quyết định giữ, sửa hoặc loại từng đầu ra. Các thay đổi trên là lịch sử phiên bản. [Phân công](CONTRIBUTIONS.md) ghi rõ phạm vi trách nhiệm của từng thành viên.

[cp]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7b647ce4a8986d6e4f2f090a23f379cf4f517803
[impl]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/7934bc1c22a7882bdbe7257729a41433c3553e62
[test]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/fc1110273ab727c4dd7bc8fb6ef5609146a72b0f
[source]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tree/3f7ddda978577962a1140f54247ea277c12a322e
[ci]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109
[sync]: https://github.com/nhom-37/ktpmud-project/commit/bc3c7f64f6222c9d93386c1adeeb7aab6826dcc9
[tag]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/releases/tag/bkt-2026-N37-rc1
[v1]: https://github.com/fossbk-spec/ktpmud-bkt-ruleengine-starter/blob/1c0a5b11fe8ea2b8a3126665cfe13ff551ad3469/docs/decision-table.md
[log]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/progress/PROGRESS.md
[main]: https://github.com/fossbk-spec/ktpmud-project/pull/48
[classifier]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/rule_engine/classifier.py
[tests]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/tests/test_classifier.py
[bench]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/benchmark.py
