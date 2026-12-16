# PROJECT CHARTER & BACKLOG — ThamThuoc v1.1

Nhóm 173820_n06, CS-10. Tổng hợp ngày 16/12/2026 từ README, SRS, RTM, kết quả kiểm thử và khảo sát. Đây là tài liệu hồi cứu và kế hoạch tiếp theo, không giả định có Issue hoặc biên bản phê duyệt ở thời điểm khởi động.

## 1. Project charter

- Bài toán: người dùng khó tra cứu thông tin thuốc, đọc đơn dài hoặc đối chiếu nhiều thuốc với nguồn dữ liệu tham chiếu.
- Mục tiêu MVP: web hỗ trợ tra cứu tên/ảnh bao bì, đọc ảnh đơn hoặc nhập tay, kiểm tra thông tin và rà soát tương tác; tổ chức lịch sử/hồ sơ, rà soát liên đơn.
- Người dùng hướng tới: người dân, người bệnh, người chăm sóc, sinh viên và người có nhu cầu tham khảo dữ liệu thuốc.
- Ngoài phạm vi: chẩn đoán, kê đơn, tự chọn thuốc thay thế, tra cứu theo triệu chứng và sử dụng như hồ sơ sức khỏe thực.
- Ràng buộc: cơ sở dữ liệu tham chiếu có giới hạn; AI chỉ hỗ trợ đọc và xử lý, không tự tạo tương tác; dữ liệu kiểm thử/khảo sát công khai phải ẩn danh.
- Thành viên: TV01 frontend/slide; TV02 backend, dữ liệu và một phần frontend; cả nhóm kiểm thử và báo cáo ([CONTRIBUTIONS.md](../CONTRIBUTIONS.md)).
- Bản demo: [Web](https://thamthuoc.vercel.app/); [PR #60](https://github.com/fossbk-spec/ktpmud-project/pull/60).
- Tiêu chí nghiệm thu: các luồng MVP có thể thao tác và có minh chứng; kiểm thử backend, UI và OCR; có cảnh báo dữ liệu thiếu; tài liệu giúp tái lập. SRS đặt mục tiêu coverage module cốt lõi ≥60%, chưa cam kết mục tiêu OCR/độ trễ/sự hài lòng định lượng trước khi đo.

## 2. Backlog chức năng (tóm tắt theo SRS/RTM)

| Hạng mục | User Story / FR | Acceptance criteria | Bằng chứng / trạng thái |
|---|---|---|---|
| Tra cứu, gợi ý, chi tiết | US01, US02, US04, US10; FR01–FR05 | Có danh sách theo tên; không tìm thấy trả rỗng; chi tiết và cùng hoạt chất; không suy ra khả năng thay thế | BE04–BE09, FE03–FE05, FE10; đã kiểm thử theo phạm vi RTM |
| Bao bì | US03, US12; FR06–FR09 | Ảnh đúng định dạng; tên/hàm lượng và ứng viên khi có; người dùng có thể lựa chọn; lỗi rõ ràng | BE32–BE34; đối chiếu UI ứng viên chưa đủ |
| Đọc đơn | US05, US07, US11; FR10–FR13 | Đọc ảnh, trình bày danh sách và trường chưa chắc chắn; người dùng kiểm tra lại với ảnh | BE30, RX01–RX04; recall 69,2%, còn thiếu/sai dòng |
| Nhập tay, xác nhận, chỉnh sửa | US06, US14, US15; FR14–FR17 | Nhập đúng, sửa/lưu/phân tích lại; kết quả phải tương ứng dữ liệu hiện tại | BE22–BE24; FE12 Fail, đã có bản sửa đề xuất |
| Tương tác và liên đơn | US07, US13, US16; FR18–FR22 | Chỉ dùng hoạt chất đã đối chiếu; trả bản ghi/nguồn/cảnh báo thiếu dữ liệu; liên đơn chỉ so sánh chéo | BE12–BE19, BE27–BE28, FE11; chưa thẩm định lâm sàng |
| Lịch sử và hồ sơ | US08, US09, US17–US19; FR23–FR32 | Lưu/xem/xóa, gán đơn đúng chủ phiên; tách ảnh bao bì và đơn | BE10, BE20–BE30, FE06/07/13/14; chưa đảm bảo lưu bền vững cloud |
| Xử lý lỗi, sức khỏe hệ thống | US20; FR33–FR35 | Chặn dữ liệu không hợp lệ, timeout có thông báo, health báo trạng thái | BE01, BE33–BE37; SEC02 có bản vá kiểm tra nội dung ảnh |

Tham chiếu: [User Stories](architecture/user_stories.md), [BDD](architecture/BDD_Scenarios.md), [SRS](architecture/SRS%20v1.0.md), [RTM](RTM.md).

## 3. Timeline và đầu ra

| Thời gian | Hoạt động | Trách nhiệm | Đầu ra |
|---|---|---|---|
| Giai đoạn đầu–Tuần 11 | Xác định vấn đề/phạm vi, yêu cầu, use case, kiến trúc, CSDL; tạo nhánh nộp và PR | Cả nhóm | Chương 1–4 báo cáo, SRS, sơ đồ, PR #60 |
| Tuần 11–12 | Tích hợp catalog, OCR/parser, tương tác; phát triển frontend, thử nghiệm dữ liệu và chức năng | TV02 backend/dữ liệu, TV01 frontend, phối hợp | src/backend, src/frontend |
| Tuần 13–14 | Thử các phương án OCR/AI, cải tiến v1.1, triển khai online, rà soát UI và báo cáo/slide | Cả nhóm | Mã, README, AI_USAGE, video, slide và PR |
| Tuần 15 (16/12) | Hồi quy 99 test, kiểm tra UI 15 ca, đánh giá OCR 4 ảnh, tổng hợp khảo sát 24 phản hồi, rà bảo mật, review chéo | Cả nhóm | Test_Report_Final, Survey_Report, RTM, Security_AI_Evaluation, REVIEW_N62 |
| 17–20/12 (dự kiến) | Tích hợp/retest bản vá, rà đường dẫn/dữ liệu, đồng bộ PR và PDF Teams | Cả nhóm | SHA cuối và CI; chưa xác nhận |

## 4. Backlog cải tiến sau đánh giá

| ID | Ưu tiên | Căn cứ | Đầu việc và tiêu chí chấp nhận đề xuất | Phụ trách dự kiến |
|---|---|---|---|---|
| IMP01 | P0 | FE12 Fail, kết quả cũ gây hiểu nhầm | Tích hợp sửa, xóa/sửa/thêm thuốc làm mất kết quả cũ; phản hồi trễ không hiển thị kết quả cũ; retest FE12 | TV01, TV02 |
| IMP02 | P0 | SEC02a/b Fail trước vá; bản sao đạt 103/103 | Tích hợp xác minh MIME và ảnh thực trước lưu/gọi OCR; chạy lại toàn bộ test, ảnh hợp lệ vẫn chạy | TV02 |
| IMP03 | P1 | OCR recall 69,2%, 4 ảnh; tốc độ 3,75/5 | Mở rộng tập ảnh tổng hợp, đo recall/precision tên, hàm lượng và số lượng; ghi p50/p95 theo giai đoạn OCR và cache; không đặt ngưỡng đạt hồi tố | TV02, cả nhóm |
| IMP04 | P1 | FB02, chữ khó đọc chế độ tối | Rà tương phản, kiểm tra 360/390/768/1366/1920 px, không có lỗi chữ chìm hoặc chồng lấp ở luồng chính | TV01 |
| IMP05 | P1 | FB05 và NFR24; thiếu dữ liệu tham chiếu | Hiển thị nguồn, phiên bản dữ liệu, phạm vi đã rà soát và trường chưa xác minh; đánh giá độc lập khi có chuyên gia | TV02, TV01 |
| IMP06 | P2 | Lưu cloud không bền vững, quyền truy cập theo token; chưa load test | Thiết kế lưu bền vững/backup restore, xác thực nếu mở rộng; rà retention, quota, concurrency và FK | TV02 |
| IMP07 | P2 | Khảo sát nhỏ và thiếu raw phiếu ẩn danh | Lập giao thức nhiệm vụ thử và tuyển mẫu, lưu đồng ý phù hợp và dữ liệu ẩn danh; báo cáo lại | Cả nhóm |

Các ưu tiên và tiêu chí tương lai được nhóm đề xuất sau khi xem kết quả, không phải chỉ tiêu lịch sử. Xem [Survey Report](Survey_Report.md), [Test Report](Test_Report_Final.md), [Security & AI](Security_AI_Evaluation.md).
