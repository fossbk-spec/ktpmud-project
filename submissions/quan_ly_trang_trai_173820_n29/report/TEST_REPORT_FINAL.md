# Kiểm thử cuối kỳ — 18/12/2026
## Phạm vi và môi trường
Mã nguồn nền tuần 12, test tích hợp tuần 13, bổ sung security test và patch chỉnh sửa mẫu. Node v24.24.0 Linux x64, SQLite in-memory; không dùng dữ liệu trại thật. Demo online kiểm tra riêng bằng Chrome, ngày 18/12, khách dùng thử.

| Test | Kỳ vọng | Thực tế / bằng chứng |
|---|---|---|
| I01–I02 | Đăng ký trại trống, hash password; sai mật khẩu bị từ chối, logout vô hiệu phiên | PASS (integration) |
| I03/I06/S03 | Cách ly 2 trại, nhân viên chỉ đàn được giao và không được duyệt/sửa chuồng | PASS |
| I04–I05 | Revision cũ bị 409; audit ghi hành động, người thực hiện, thời gian | PASS |
| W05/W06 (tên trong log) | Duyệt nhật ký trừ kho đúng một lần, lưu giá lịch sử | PASS |
| S04 | Ghi trực tiếp hoặc duyệt lượng cám vượt tồn phải thất bại, dữ liệu không đổi | PASS |
| Workflow attendance | Chấm công nhân theo đơn giá đã lưu, phân bổ đúng đàn, tránh ghi trùng | PASS |
| Workflow báo cáo | Tổng thu chi, lương, nhiều tháng và workbook | PASS |
| S01–S02 | Không cho sửa mẫu thiếu secret; phiên đúng secret mới được chấp nhận | PASS |
| Render/React | Chạy views.test.mjs | BLOCKED: ERR_MODULE_NOT_FOUND typescript; 19 test nghiệp vụ vẫn đạt |
| Build/typecheck, full E2E với tài khoản | Chạy sạch, đúng phân quyền qua HTTP | Chưa kiểm tra |

29/29 test lõi gồm 19 workflow, 6 tích hợp, 4 security. Coverage thực thi trong Node trên các module được nạp: line 92,97%, branch 74,02%, function 79,93%; không phải coverage toàn ứng dụng. [Log](evidence/final-core.txt), [coverage](evidence/final-coverage.txt), [full suite](evidence/final-full.txt). [Báo cáo v1](Test_Report_v1.md) lưu số liệu lịch sử.

## Demo trực tuyến — kiểm thử thực tế
| ID | Thao tác | Kết quả quan sát |
|---|---|---|
| D01 | Mở link #flocks, bấm Dùng thử không cần đăng nhập | PASS: vào dashboard Chủ trang trại, nhãn DEMO; 5 loài hiển thị |
| D02 | Chọn Cá, vào Quản lý ao, Nhật ký chăm sóc, mở Ghi nhận | PASS giao diện: ao/lứa, tùy chọn cho ăn/kiểm tra nước/thay nước/sục khí/vệ sinh/xử lý môi trường/cân mẫu. Đóng form, không lưu |
| D03 | Chọn Dê, vào quản lý đàn và nhật ký chăn thả | PASS giao diện: chuồng dê, đàn, nhật ký có kiểm đếm |
| D04 | Chọn Ong | PASS giao diện: điểm đặt ong, số cầu, chăm sóc, thu hoạch/bán |
| D05 | Chọn Vịt, Thu hoạch và bán, tạo lô QA-DEMO-1812 với 5 quả, 1 hỏng | PASS: thông báo Đã lưu nghiệp vụ; lô còn 4 quả và nhật ký Đã ghi nhận, khách dùng thử |
| D06 | Thu chi & báo cáo, đổi loại vật nuôi sang Vịt | PASS: chọn được đàn VIT-01; thu 210.000, chi 1.040.000, chênh lệch -830.000 (chỉ là số liệu demo) |
| D07 | Phê duyệt qua tài khoản nhân viên thật, reset demo, tải Excel online, quản lý bán cá/dê/ong | NOT RUN — không có xác nhận trong lần này |

Không tác động tài khoản thật. D02–D04 chỉ xác nhận giao diện, không xác nhận toàn bộ nghiệp vụ backend. D05–D06 là quan sát bản online, không dùng làm test cho mã nguồn cũ.

## Hiệu năng
100 lần đo sau 10 lần làm nóng, fixture cũ 5 đàn và 11 vật tư, đo trong tiến trình Node bằng performance.now. Không gồm mạng, render, D1, tải file hay đồng thời.
| Tác vụ | Median | P95 | Max | Mục tiêu trong báo cáo |
|---|---:|---:|---:|---|
| mutate task.save | 0,256 ms | 0,630 ms | 1,426 ms | 1 giây thao tác thông thường |
| Tạo workbook | 1,478 ms | 3,527 ms | 9,108 ms | 3 giây xuất Excel |
Các số đo lõi thấp hơn ngưỡng nhưng **chưa chứng minh đạt SLA đầu cuối**. Mục tiêu uptime 99,5% chưa đo. [Script](benchmark.mjs) và [log](evidence/benchmark.txt).

## Rủi ro mở
Cần mã nguồn đúng bản đa loài, chạy build/test đầy đủ, đo tải thực tế; không ghi PASS khi chưa chạy. CI kiểm tra hồ sơ đã Passed ngày 18/12, không thay thế test/build ứng dụng.

[Minh chứng CI kiểm tra hồ sơ](https://github.com/fossbk-spec/ktpmud-project/actions/runs/50222219528).
