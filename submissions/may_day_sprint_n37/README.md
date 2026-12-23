# N37 · Track A · Dr May Day

**educational/synthetic — not for clinical use**

`classify()` nhận dữ liệu giả lập theo bảng V1, trả mức phân loại, mã quy tắc và lý do. Audit ghi bốn trường ra stderr. TV3 phụ trách thiết kế. [Nhật ký AI](artifacts/AI_USE.md) mô tả phạm vi hỗ trợ của Codex và tình trạng review.

## Bản bổ sung ngày 23/12/2026

[Commit 3f7ddda](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tree/3f7ddda978577962a1140f54247ea277c12a322e) có [CI pytest thành công](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109) trên [PR nội bộ #1](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/pull/1). Chạy lại trên Windows đạt 6 test và 26 ca con. [Tiến độ](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/progress/PROGRESS.md) ghi riêng các mốc PC-1, PC-2 và phần bổ sung sau hạn.

[Tham chiếu mã nguồn](source-ref.json) dùng SHA của bản bổ sung. Tên tag theo đề là [`bkt-2026-N37-rc1`](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tags). Khi đối chiếu, kiểm tra tag trỏ tới đúng SHA trong `source-ref.json`. Ngày 23/12, tag đã được phát hành dưới dạng pre-release, trỏ tới SHA bổ sung sau hạn. TV3 đã rà soát và chấp thuận các phần có AI hỗ trợ theo [nhật ký của nhóm](artifacts/AI_USE.md). [Bản PC-2](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tree/1d9f6ff2d801467c2a3696466ac83e46e55db9bd) vẫn được giữ để đối chiếu.

## Chạy lại từ mã nguồn

Dùng Python 3.12 trong môi trường ảo đã kích hoạt.

```sh
git clone --branch n37-review https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter.git
cd ktpmud-bkt-ruleengine-starter
git checkout 3f7ddda978577962a1140f54247ea277c12a322e
python -m pip install -r requirements.txt
pytest -q
python benchmark.py
python -X utf8 -c "from rule_engine.classifier import classify; print(classify({}))"
```

Ví dụ cuối trả `THEO_DOI`, mã quy tắc rỗng và lý do thiếu tuổi.

## Tài liệu

- [Yêu cầu](artifacts/REQUIREMENTS.md) và [quyết định thiết kế](artifacts/DECISIONS.md)
- [Kế hoạch test](artifacts/TEST_PLAN.md), [kết quả và benchmark](artifacts/TEST_REPORT.md)
- [Bảo mật](artifacts/SECURITY_PRIVACY_CHECKLIST.md) và [đóng góp](artifacts/CONTRIBUTIONS.md)
- [Kịch bản demo 6 phút](slides/DEMO_SCRIPT.md)
