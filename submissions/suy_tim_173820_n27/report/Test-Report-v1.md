# Test Report v1 — HFCARE

**Nhóm:** 173820_n27 — HFCARE, CS-2.  
**Phiên bản tài liệu:** 1.0.  
**Ngày kiểm tra:** 08/12/2026.  
**Nhánh:** `submit/suy_tim-173820_n27`.  
**Mã nguồn được kiểm tra:** [`7581fef`](https://github.com/tnhh175/ktpmud-project/commit/7581fef7bcf12ac61a3b373d87554657558a15fa).  
**Bằng chứng dùng chung:** [kết quả kiểm thử và quét](evidence/ket-qua-kiem-thu-2026-12-08.json).  
**Tài liệu liên quan:** [Test Report](Test-Report-v1.md), [bảo mật](Bao-cao-bao-mat.md), [đánh giá AI](Danh-gia-AI.md).

## Mục lục

1. [Phạm vi và môi trường](#1-phạm-vi-và-môi-trường)
2. [Phương pháp và dữ liệu](#2-phương-pháp-và-dữ-liệu)
3. [Kết quả thực thi](#3-kết-quả-thực-thi)
4. [Độ bao phủ](#4-độ-bao-phủ)
5. [Lỗi và giới hạn](#5-lỗi-và-giới-hạn)
6. [Cách chạy lại](#6-cách-chạy-lại)
7. [Kết luận](#7-kết-luận)

## 1. Phạm vi và môi trường

Báo cáo ghi kết quả thực thi của đúng mã nguồn tại commit đã nêu. Lần bổ sung này chỉ tạo báo cáo và bằng chứng; không sửa ứng dụng, DDL, API, README, CI hoặc tài liệu thiết kế.

- Windows, Python 3.12.16, FastAPI 0.141.1, Starlette 1.9.0, psycopg 3.3.6, pytest 9.1.1.
- PostgreSQL 16.15 trên loopback, cổng QA 55491, tách khỏi CSDL/web demo. `init.sql` chạy với `ON_ERROR_STOP=1` trên CSDL mới, tạo **31 bảng public**.
- Mỗi ca E2E dùng bản sao CSDL QA riêng; fixture dọn bản sao khi kết thúc. Sau bộ thử, không còn CSDL mang tiền tố E2E và PostgreSQL QA đã dừng.
- coverage.py 7.18.0; phạm vi đo `src.mvp` bằng coverage dòng và nhánh.

## 2. Phương pháp và dữ liệu

Chạy bộ pytest hiện có qua FastAPI TestClient và PostgreSQL thật cho các ca cần lưu trữ. Các ca bổ sung ở [verify_reports.py](evidence/verify_reports.py) kiểm tra xác thực, CORS và quy ước bốn module mock bằng dữ liệu synthetic. Những ca gọi trực tiếp hàm rule không thay thế E2E HTTP hoặc thao tác trình duyệt.

Các bản ghi thử có nhãn synthetic, ID/mật khẩu thử được tạo riêng hoặc lấy từ fixture cục bộ, không dùng bệnh án bệnh viện. Không gửi hồ sơ/tài khoản thử lên Railway. Giá trị 0/false, Chưa rõ và chưa điền được thử riêng; không tự điền dữ liệu lâm sàng còn thiếu.

## 3. Kết quả thực thi

| Bộ kiểm tra | Số ca | Đạt | Lỗi | Ghi chú |
| --- | ---: | ---: | ---: | --- |
| Pytest hiện có | 20 | 20 | 0 | 8 ca web/hợp đồng và 12 ca tích hợp; 103,76 giây khi bật coverage. |
| Bảo mật tập trung | 12 | 12 | 0 | Băm mật khẩu, token, API thiếu token, validation và CORS origin. |
| Quy ước AI mô phỏng | 34 | 34 | 0 | Có ca chuẩn kỹ thuật, thiếu dữ liệu, biên EF/K, gợi ý và cảnh báo. |
| Hồi quy tích hợp CORS | 1 | 0 | 1 | `INT01`: header Idempotency-Key bị từ chối ở origin dev hợp lệ. |
| **Tổng các ca có assertion** | **67** | **66** | **1** | Không cộng 120 lần đo thời gian module thành ca kiểm thử mới. |

Các phép thử có phạm vi giao nhau; không suy tỷ lệ 66/67 thành độ hoàn thiện hoặc độ chính xác của sản phẩm. DDL, quét bảo mật và phép đo hiệu năng được báo cáo riêng, không cộng vào mẫu số này.

### 3.1 Danh sách pytest đã chạy

| Mã báo cáo | Hàm/biến thể | Nội dung được kiểm tra | Kết quả |
| --- | --- | --- | --- |
| PY01 | `test_shared_web_entry_point` | Trang vào chung trả HTML và tham chiếu asset đúng. | Đạt |
| PY02 | `test_web_entry_point_loads_the_shipped_assets[case-2]` | Các asset config, client API, giao diện và CSS trả được. | Đạt |
| PY03 | `test_web_entry_point_loads_the_shipped_assets[case-3]` | Các asset config, client API, giao diện và CSS trả được. | Đạt |
| PY04 | `test_web_entry_point_loads_the_shipped_assets[case-4]` | Các asset config, client API, giao diện và CSS trả được. | Đạt |
| PY05 | `test_web_entry_point_loads_the_shipped_assets[case-5]` | Các asset config, client API, giao diện và CSS trả được. | Đạt |
| PY06 | `test_health_reports_database_unavailable` | Health trả lỗi rõ khi CSDL chưa sẵn sàng. | Đạt |
| PY07 | `test_documented_origin_and_explicit_dev_server_cors_preflight` | Origin hợp lệ và không hợp lệ được xử lý theo cấu hình. | Đạt |
| PY08 | `test_contract_and_sql` | Hợp đồng OpenAPI khớp route, hợp lệ; SQL qua parser. | Đạt |
| PY09 | `test_d1_auth_lifecycle_problem_details_and_web_mount` | Sai mật khẩu, phiên/token, refresh rotation, logout và mount web. | Đạt |
| PY10 | `test_change_own_password_keeps_current_session[case-10]` | Đổi mật khẩu với Admin/bác sĩ; giữ phiên hiện hành và thu hồi phiên khác. | Đạt |
| PY11 | `test_change_own_password_keeps_current_session[case-11]` | Đổi mật khẩu với Admin/bác sĩ; giữ phiên hiện hành và thu hồi phiên khác. | Đạt |
| PY12 | `test_doctor_can_open_only_their_new_patient_before_intake` | Hai bác sĩ: hồ sơ mới đúng người tạo và giới hạn sau tiếp nhận. | Đạt |
| PY13 | `test_tc01_patients_and_two_isolated_visits` | Mã bệnh nhân, sửa thông tin, xung đột phiên bản và hai lượt tách biệt. | Đạt |
| PY14 | `test_tc02_three_state_draft_validation_and_concurrency` | Chưa điền/Chưa rõ/0; validation và phiên bản dữ liệu cũ. | Đạt |
| PY15 | `test_tc03_repeating_records_units_and_role_separation` | Bản ghi lặp, đơn vị và giới hạn vai trò. | Đạt |
| PY16 | `test_tc04_review_confirm_lock_revision_and_v2_export` | Xem lại, xác nhận, khóa, mở bản sửa và xuất v2. | Đạt |
| PY17 | `test_tc05_role_boundaries_temporary_password_and_audit` | Biên quyền, mật khẩu tạm và sự kiện audit được thử. | Đạt |
| PY18 | `test_tc06_form_publish_keeps_existing_visit_bound` | Phát hành mẫu mới không chuyển ngầm lượt cũ. | Đạt |
| PY19 | `test_custom_form_label_keeps_v2_data_contract` | Đổi nhãn mẫu không làm sai hợp đồng v2. | Đạt |
| PY20 | `test_tc07_refresh_and_visit_persist_across_app_restart` | Refresh và dữ liệu lượt vẫn dùng được sau khởi động lại app. | Đạt |

Tên tham số nhạy cảm trong ID test đã được thay bằng số thứ tự biến thể trong báo cáo/bằng chứng công khai. Không phát hành mật khẩu fixture qua bảng kết quả.

### 3.2 Các ca bổ sung

SEC01–SEC12 và AI01–AI34 được mô tả đầy đủ trong hai báo cáo liên quan; JSON dùng chung lưu expected/actual và input synthetic cho các ca AI mở rộng. Script trả **exit code 1** khi INT01 còn lỗi; đây là kết quả thất bại được giữ nguyên, không bị đổi thành PASS để có báo cáo xanh.

Một cảnh báo deprecation Starlette/httpx xuất hiện khi chạy TestClient; không làm thất bại các assertion. Chưa thay dependency hoặc mã kiểm thử để xử lý cảnh báo trong đợt này.

## 4. Độ bao phủ

| Phạm vi đo | Dòng/lệnh đã chạy | Dòng/lệnh thực thi | Bao phủ dòng | Bao phủ nhánh | Điểm gộp dòng và nhánh |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chỉ 20 ca pytest | 3667 | 6154 | 59.59% | 36.47% | 53.23% |
| Pytest và bộ kiểm tra tập trung | 3914 | 6154 | 63.60% | 42.72% | 57.86% |

Đo trên toàn gói Python `src.mvp`, bao gồm lớp DTO/model. Không bao gồm JavaScript hoặc chứng minh đã thử mọi tuyến nghiệp vụ. Các phép đo không làm tròn 59,59% thành “đạt 60%”.

| Module | Bao phủ dòng | Bao phủ nhánh |
| --- | ---: | ---: |
| `auth.py` | 76.62% | 55.95% |
| `permissions.py` | 62.16% | 25.00% |
| `care.py` | 64.00% | 34.21% |
| `patients.py` | 69.31% | 46.27% |
| `visits.py` | 63.07% | 51.69% |
| `admin.py` | 44.46% | 32.58% |
| `workflow.py` | 39.54% | 25.88% |
| `workflow_mock.py` | 76.22% | 70.75% |
| `his_v2/rules.py` | 87.29% | 75.58% |
| `models.py` | 98.94% | 83.33% |

Mức bao phủ dòng toàn gói sau bổ sung vượt 60%, nhưng **không phải mọi module lõi đều vượt 60%**; đặc biệt `workflow.py` và `admin.py` còn khoảng trống. Không dùng số liệu tổng, vốn bao gồm khai báo model, để kết luận đã thỏa mọi cách đánh giá mức bao phủ module cốt lõi của giảng viên.

## 5. Lỗi và giới hạn

| Mã | Kết quả và ảnh hưởng | Trạng thái |
| --- | --- | --- |
| BUG-01 | OPTIONS từ `http://127.0.0.1:5173`, POST workflow, yêu cầu `authorization,content-type,if-match,idempotency-key` trả 400 `Disallowed CORS headers`; kỳ vọng 200. Ảnh hưởng frontend/backend khác cổng. | Mở; chưa sửa code theo phạm vi đợt này. |
| DOC-01 | README/Compose thiếu cấu hình `HF_AI_HMAC_SECRET` và `HF_AI_KEY_VERSION` mà nhánh xuất dữ liệu yêu cầu. Bộ E2E đã cấp khóa riêng nên ca xuất thành công không chứng minh lệnh cài mặc định đủ cấu hình. | Mở; nhận định từ rà mã/cấu hình. |
| COV-01 | Một số nhánh workflow/quản trị, cạnh tranh hàng chờ và quyền thay đổi chưa được kiểm đủ. | Cần thêm ca có ý nghĩa trước nghiệm thu. |

Chưa kiểm thử toàn bộ UI, mọi trang/mọi kích thước, Railway, hai yêu cầu claim thực sự đồng thời, backup/restore, tải HTTP hoặc quy trình chạy/chốt đủ M1–M4 qua HTTP. Kiểm tra rowVersion với bản cũ không thay kiểm tra tranh chấp nhiều kết nối. Bản E2E giữ dữ liệu qua khởi động lại **ứng dụng**, không chứng minh phục hồi sau sự cố máy chủ/CSDL.

## 6. Cách chạy lại

Từ `submissions/suy_tim_173820_n27/src`, tạo môi trường ảo và cài `requirements-dev.txt`. Nếu đo coverage, cài thêm coverage.py 7.18.0 vào môi trường thử riêng. Chuẩn bị PostgreSQL QA và tài khoản có quyền tạo bản sao CSDL; không dùng CSDL demo.

```powershell
# Ví dụ: PostgreSQL QA đã sẵn sàng ở 127.0.0.1:55491.
createdb -h 127.0.0.1 -p 55491 -U postgres hfcare_qa_template
psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55491 -U postgres -d hfcare_qa_template -f database/init.sql
if ($LASTEXITCODE -ne 0) { throw 'Nạp DDL QA không thành công' }

$env:PYTHONUTF8 = '1'
$env:PYTHONPATH = (Get-Location).Path
$env:MVP_TEST_PG_HOST = '127.0.0.1'
$env:MVP_TEST_PG_PORT = '55491'
$env:MVP_TEST_PG_USER = 'postgres'
$env:MVP_TEST_PG_TEMPLATE = 'hfcare_qa_template'
python -m coverage run --branch --source=src.mvp -m pytest -q -p no:cacheprovider tests --junitxml=../report/evidence/retest-pytest.xml
python -m coverage run --append --branch --source=src.mvp ../report/evidence/verify_reports.py --app-root . --output ../report/evidence/retest-focused.json --source-commit 7581fef7bcf12ac61a3b373d87554657558a15fa
python -m coverage json -o ../report/evidence/retest-coverage.json
```

Nếu CSDL template đã có, kiểm tra và dùng một CSDL QA mới thay vì nạp lặp `init.sql`. Script là khởi tạo mới, không phải migration. Khi kiểm tra phiên bản mã khác, thay `--source-commit` bằng commit thực tế và lưu kết quả mới; không gán số liệu báo cáo này cho bản đó. Các file `retest-*` là đầu ra của lần chạy lại, chưa có trong bài nộp ban đầu.

## 7. Kết luận

Bộ thử xác nhận các hành vi được liệt kê trên đúng phiên bản và CSDL QA đã chọn: **66 ca đạt, một ca CORS lỗi**; DDL tạo mới thành công. Kết quả hỗ trợ đánh giá bản MVP, chưa là nghiệm thu toàn bộ chức năng, bảo mật hay độ đúng lâm sàng. Mã nguồn và lỗi hiện có được giữ nguyên; các ca chưa chạy và khoảng trống coverage được nêu rõ để tiếp tục xử lý.
