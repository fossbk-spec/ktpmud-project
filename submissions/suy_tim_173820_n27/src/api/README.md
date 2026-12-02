# API HFCARE

[OpenAPI](openapi.yaml) mô tả API của bản nộp. Máy chủ dùng tiền tố `/api/v1`. Các nhóm endpoint gồm đăng nhập, hồ sơ, lượt khám, biểu mẫu, quyền, nhật ký và bốn module hỗ trợ.

- API xác thực bằng Bearer token. Những thao tác cập nhật có kiểm soát đồng thời dùng `If-Match` và `rowVersion`.
- Khi tạo bản nháp, có thể gửi `versionLabel` theo dạng `vM.x`. Nếu bỏ trống, API chọn số phụ tiếp theo còn trống cùng số chính. Nhãn biểu mẫu tách khỏi cấu trúc dữ liệu của bản gốc.
- Bản cài mới dùng biểu mẫu `v2.1`. Đầu ra AI của biểu mẫu thuộc họ v2 dùng [hợp đồng 2.0](schemas/hf-ai-input-2.0.schema.json) và [bảng ánh xạ 2.0](hf-map-2.0.json). Các schema 1.0 và 1.1 phục vụ các đường dẫn tương thích còn có trong OpenAPI. Schema workflow được backend dùng để kiểm tra cấu trúc đầu vào, kết quả và quyết định.
- Để bật trang tài liệu trên máy cục bộ, đặt `MVP_ENABLE_API_DOCS=1` trước khi chạy `scripts/run_mvp.py`, rồi mở `http://127.0.0.1:8000/docs`.
