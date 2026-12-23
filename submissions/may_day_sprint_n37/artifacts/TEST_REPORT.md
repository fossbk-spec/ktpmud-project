# Báo cáo kiểm thử · N37 · Track A

## Bản tham chiếu trong hồ sơ

[3f7ddda](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/tree/3f7ddda978577962a1140f54247ea277c12a322e) giữ nguyên mã phân loại, benchmark và bộ test của fc11102. Các thay đổi sau fc11102 chỉ cập nhật tài liệu. [CI khi push](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239248904) và [CI trên PR nội bộ #1](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51239252109) đều thành công trên đúng SHA này.

Chạy lại ngày 23/12/2026 trên Windows 11, Python 3.12.14 và pytest 9.2.0 đạt 6 test và 26 subtest trong 0,02 giây. Lệnh demo dùng `python -X utf8` để in được lý do bằng tiếng Việt khi đầu ra Windows dùng bảng mã cũ.

## Kết quả ngày 23/12/2026

Phiên bản [fc11102][rev] bổ sung test, giữ nguyên classifier và benchmark của [PC-2][pc]. Trên Windows 11 build 26300, Intel64 Family 6 Model 151 Stepping 2, Python 3.12.14, pytest 9.2.0 trong venv riêng, `pytest -q` đạt **6 test và 26 subtest** trong 0,12 giây. [GitHub Actions][run] chạy thành công trên Ubuntu với Python 3.12 từ checkout mới khi push.

| Tiêu chí | Bằng chứng và phạm vi |
|---|---|
| A-01–A-03 | [classify()][code] nhận dữ liệu theo từ điển. Bộ test kiểm tra ba nhãn, R01–R03, R-SOC, trường hợp trùng quy tắc và huyết áp thấp khi không khớp kịch bản. Kiểm tra mã nguồn để đối chiếu A-02. |
| A-04–A-05 | [Test][tests] kiểm tra kiểu sai, số âm, NaN, trường lạ, khóa vắng mặt và null. Kiểm tra lý do khi thiếu tuổi, HATT, dữ liệu nền và mã quy tắc. |
| A-06 | Mỗi lần gọi tạo một dòng JSON với bốn khóa. Kiểm tra UUID v4 ổn định trong tiến trình, giờ UTC, hành động, trạng thái và giá trị đánh dấu ngoài từ điển. |
| A-07 | [Kế hoạch](TEST_PLAN.md) gồm N01–N08, B01–B07, V01–V04, C01–C06. Các hàm test nhóm nhiều ca, gồm hai phía ngưỡng và mức giảm đúng 30%. |
| A-08–A-09 | [Workflow][wf] cài phụ thuộc và chạy pytest trên push và pull_request. [Lượt chạy trước trên PR nội bộ #1, commit 3d4963e](https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51238327802) đạt 6 test và 26 subtest. |
| A-10 | Phương pháp và số đo bên dưới. |
| A-11 | [README][readme] ghi phạm vi dữ liệu giả lập và mục đích giáo dục. |

## Đo hiệu năng

Chạy `python benchmark.py`. [Mã đo][bench] luân phiên ba đầu vào đại diện ba kết quả, khởi động 100 lượt rồi đo từng lần gọi bằng perf_counter_ns trong 3.000 lượt. Trung vị là p50, p95 tính bằng phương pháp inclusive. Đo cả tạo audit và ghi vào thiết bị rỗng.

| Ngày | Môi trường | p50 (ms) | p95 (ms) |
|---|---|---:|---:|
| 18/11/2026 | Windows, Python 3.13.13, Intel Family 6 Model 151 | 0,0071 | 0,0109 |
| 23/12/2026 | Windows 11, Python 3.12.14, cấu hình nêu trên | 0,0167 | 0,0255 |
| 23/12/2026 · 3f7ddda | Windows 11, Python 3.12.14, cùng máy | 0,0061 | 0,0081 |

Cả ba lần đo có p95 dưới 100 ms. Mỗi dòng là một lần chạy cục bộ. Tải máy có thể làm thay đổi độ trễ. Phép đo chưa đánh giá ghi đĩa bền vững, nhiều tiến trình đồng thời hay dữ liệu ngoài ba ca giả lập.

## Mốc PC-2 và cách chạy lại

Ngày 18/11, `python -m unittest discover -s tests -v` đạt bốn nhóm test cục bộ. [CI của PC-2][old] đã chạy thành công bước pytest sau khi bật Actions. Không có kết quả test ẩn trong báo cáo.

Từ thư mục gốc fork code với Python 3.12 và môi trường ảo đã kích hoạt, chạy lần lượt

```sh
python -m pip install -r requirements.txt
pytest -q
python benchmark.py
```

[rev]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/fc1110273ab727c4dd7bc8fb6ef5609146a72b0f
[pc]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/commit/1d9f6ff
[run]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/51237193516
[old]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/actions/runs/44288161796
[prs]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/pulls
[tests]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/tests/test_classifier.py
[code]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/rule_engine/classifier.py
[bench]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/benchmark.py
[readme]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/README.md
[wf]: https://github.com/nhom-37/ktpmud-bkt-ruleengine-starter/blob/3f7ddda978577962a1140f54247ea277c12a322e/.github/workflows/test.yml
