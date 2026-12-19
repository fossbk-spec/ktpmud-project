# Kiểm thử HFCARE

Trang này tập hợp đường dẫn đến nội dung kiểm thử hiện có; không bổ sung kết quả thực thi mới.

## 1. Yêu cầu và tiêu chí kiểm tra

- [Tiêu chí nghiệm thu trong SRS](SRS.md#nghiem-thu)
- [Kịch bản BDD](user-stories.md#bdd)
- [Truy vết và trạng thái kiểm chứng trong RTM](RTM.md#kiem-chung)

## 2. Mã kiểm thử và cách chạy

- [Hướng dẫn cài đặt và chạy kiểm thử](../README.md#4-cài-đặt--cách-sử-dụng)
- [Kiểm thử API, OpenAPI và cú pháp SQL](../src/tests/test_gateway.py)
- [Kiểm thử trang đăng nhập](../src/tests/test_forms_login_pages.py)
- [Kiểm thử tích hợp trên PostgreSQL thử riêng](../src/tests/test_mvp_e2e.py)
- [Kiểm thử hồi quy nhập số trên giao diện](../src/tests/web_mvp_numeric_input_regression.cjs)

Kết quả kiểm thử và giới hạn được quản lý tại [RTM](RTM.md#kiem-chung).
