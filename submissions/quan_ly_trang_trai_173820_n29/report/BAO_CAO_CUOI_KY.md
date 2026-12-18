# Báo cáo kỹ thuật cuối kỳ (bản công khai)
**HaHa Farm — CS-24 — nhóm 29, lớp 173820. Ngày cập nhật 18/12/2026.**
## 1. Bài toán và khảo sát
Quản lý trại chăn nuôi thường phân tán giữa sổ ghi chép, gọi điện và bảng tính. HaHa tập trung hồ sơ đàn/chuồng, vật tư, nhật ký, nhân viên, công việc và thu chi; chủ trại kiểm soát dữ liệu, nhân viên ghi nhận theo phân công. Mẫu khảo sát thuận tiện 22 người gồm 5 người chăn nuôi/quản lý và 17 người trải nghiệm; không đại diện tổng thể.
## 2. Yêu cầu và thiết kế
Xem [SRS](SRS.md), [RTM](RTM.md), [C4/ERD](ARCHITECTURE.md) và [ADR](DECISIONS.md). Hệ thống nền React/Vinext, Worker API, D1 SQLite và document JSON có revision. Ưu điểm là đơn giản, nhưng hạn chế khi truy vấn và ghi đồng thời; cần tách bảng ở giai đoạn mở rộng.
## 3. Hiện trạng triển khai
Link demo: https://ha-ha-farm.hahafarm29.workers.dev/#flocks. Bản nền có nghiệp vụ gà; website 18/12 có giao diện cho cá, dê, ong, vịt. Source đính kèm chưa phản ánh đầy đủ bản đa loài; Tag v1.0 định danh bản nộp GitHub, không chứng minh phiên bản triển khai trùng khớp. [Hướng dẫn công khai](../docs/HUONG_DAN_DEMO.md), [API](API.md).
## 4. Kiểm thử, hiệu năng, bảo mật và AI
29/29 test lõi chạy thực tế trên source nền; full-suite thiếu dependencies nên chưa chạy toàn bộ. Demo trực tiếp ghi lô trứng 5 quả, 1 hỏng, tồn 4; kiểm tra lọc tài chính theo vịt. Benchmark lõi: P95 thao tác task 0,630 ms, tạo workbook 3,527 ms; chưa đo thời gian đầu cuối hoặc uptime. Bản vá bỏ mã chỉnh mẫu mặc định, yêu cầu secret cấu hình riêng; chưa deploy. Cảnh báo dựa quy tắc, không khẳng định mô hình AI chẩn đoán bệnh. Xem [test](TEST_REPORT_FINAL.md), [bảo mật](SECURITY_PRIVACY.md), [AI usage](../AI_USAGE.md).
## 5. Đánh giá khảo sát
5 người quản lý: 4/5 thành công các thao tác đăng nhập, tìm, xem, thêm/sửa; 3/5 thành công xem báo cáo. 17 người trải nghiệm: 14/17 hoàn thành thao tác dễ dàng, 16/17 đánh giá hài lòng mức 4–5. 12/16 người trả lời câu hỏi lỗi không gặp lỗi. Cần cải thiện báo cáo, kiểm tra hiển thị/lưu, hướng dẫn người mới. [Bảng ẩn danh](SURVEY_ANONYMOUS.md).
## 6. Tiến độ và đóng góp
PR #59, nhận góp ý nhóm 04, CS-24 được giảng viên duyệt, đã cập nhật manifest, đồng bộ main và CI Passed 18/12. [Timeline](TIMELINE_CONTRIBUTIONS.md), [review](PEER_REVIEW.md). [CI Passed](https://github.com/fossbk-spec/ktpmud-project/actions/runs/50222219528); [video demo do nhóm cung cấp](https://drive.google.com/file/d/1u82GGiWgOjxQIlI70dnZCABt_6K-ngah/view?usp=sharing). Chưa lưu bằng chứng review gửi nhóm khác; tag v1.0 dành cho commit cuối sau kiểm tra CI. Source deploy mới chưa đồng bộ đầy đủ.
## 7. Kết luận
MVP hỗ trợ số hóa nghiệp vụ quản lý trại; các loài mới thể hiện hướng mở rộng. Chưa đủ căn cứ kết luận toàn bộ sản phẩm đạt SLA, bảo mật toàn diện, hoặc AI dự báo/chẩn đoán. Báo cáo đầy đủ của nhóm và slide gốc có dữ liệu nhận dạng/tài khoản, cần dùng kênh riêng cho giảng viên; bản này chỉ là tóm tắt kỹ thuật công khai.
## Tài liệu tham khảo
- [Hướng dẫn môn học](https://fossbk-spec.github.io/ktpmud-book/nop_bai)
- [PR nhóm](https://github.com/fossbk-spec/ktpmud-project/pull/59)
- [PR công nhận slug](https://github.com/fossbk-spec/ktpmud-project/pull/106)
- Báo cáo, slide, hướng dẫn sử dụng nội bộ nhóm; khảo sát đã tổng hợp ẩn danh ngày 18/12.
