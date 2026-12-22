# Test Report v1 — ThamThuoc

> ThamThuoc v1.0 — Nhóm 173820_n06. Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

> Báo cáo kiểm thử lịch sử v1.0. Kết quả cập nhật xem [Test_Report_Final.md](../Test_Report_Final.md).

## 1. Kiểm thử tự động
Pytest lần chạy trước gặp lỗi collection thiếu bs4; chưa có tổng số pass/fail. Frontend build thành công 1.645 module (JS 305,99 KB; gzip 95,88 KB). Build không phải unit test.

## 2. Coverage
Chưa đo. Mục tiêu đề xuất ≥60% module cốt lõi. Chạy tại backend:
```powershell
python -m pip install pytest pytest-cov
python -m pytest --cov=services --cov=api --cov=database --cov-branch --cov-report=term-missing --cov-report=html
```
## 3. Tích hợp E2E
Tra cứu, nhận diện bao bì và đơn thuốc đã được kiểm tra bước đầu cục bộ. Render log ghi nhận khôi phục danh mục và GET /health HTTP 200. Vercel đã triển khai. Chưa kiểm thử toàn bộ E2E cloud hoặc cài đặt từ clone sạch.

| ID | Kịch bản | Trạng thái |
| --- | --- | --- |
| E2E-01 | Tra cứu hợp lệ | Đã kiểm tra bước đầu cục bộ |
| E2E-02 | Không tìm thấy | Cần xác minh |
| E2E-03 | Gợi ý | Cần xác minh |
| E2E-04 | Chi tiết | Cần xác minh |
| E2E-05 | Cùng hoạt chất | Cần xác minh |
| E2E-06 | Bao bì rõ | Đã kiểm tra bước đầu cục bộ |
| E2E-07 | Bao bì mờ | Cần xác minh |
| E2E-08 | Đơn rõ | Đã kiểm tra bước đầu cục bộ |
| E2E-09 | Đơn mờ | Cần xác minh |
| E2E-10 | Sai định dạng | Cần xác minh |
| E2E-11 | Nhập tay | Cần xác minh |
| E2E-12 | Đơn rỗng | Cần xác minh |
| E2E-13 | Khớp chính xác | Cần xác minh |
| E2E-14 | Khớp gần | Cần xác minh |
| E2E-15 | Không có thuốc | Cần xác minh |
| E2E-16 | Chọn sản phẩm | Cần xác minh |
| E2E-17 | Thiếu hoạt chất | Cần xác minh |
| E2E-18 | Xác nhận hoạt chất | Cần xác minh |
| E2E-19 | Có tương tác | Cần xác minh |
| E2E-20 | Không có bản ghi | Cần xác minh |
| E2E-21 | Sửa thuốc | Cần xác minh |
| E2E-22 | Phân tích lại | Cần xác minh |
| E2E-23 | Tạo hồ sơ | Cần xác minh |
| E2E-24 | Đổi tên hồ sơ | Cần xác minh |
| E2E-25 | Gán đơn | Cần xác minh |
| E2E-26 | Nhiều đơn | Cần xác minh |
| E2E-27 | Xem lịch sử | Cần xác minh |
| E2E-28 | Xóa lịch sử | Cần xác minh |
| E2E-29 | Xóa hồ sơ | Cần xác minh |
| E2E-30 | AI lỗi | Cần xác minh |
| E2E-31 | Health | Cần xác minh |

![Build](./images/test_build.png)
![Health](./images/test_health.png)

## 4. Logging
Uvicorn access logs, Render Logs, lịch sử nghiệp vụ. Không có audit trail bất biến. Không lưu khóa API vào Git; dữ liệu demo phải giả lập.

## 5. Hạn chế và kế hoạch
Hoàn thiện pytest, coverage, kiểm thử hồi quy và E2E; đo hiệu năng; rà soát bảo mật; hoàn thiện README và video demo. Không công bố tỷ lệ pass/coverage khi chưa đo.
