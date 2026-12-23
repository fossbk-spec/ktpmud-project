# Nguồn kết quả

[verify.yml](verify.yml) là bản sao cấu hình CI của kho phát triển. Tệp nằm trong thư mục minh chứng, không tạo quy trình tự chạy trong kho lớp. Kết quả tại đây thu trực tiếp từ máy kiểm thử Windows. CI của kho lớp kiểm tra cấu trúc hồ sơ riêng.

- [Backend](backend.md) và [Gateway](gateway.md) được trích từ kết quả Maven Surefire sau khi dựng ứng dụng.
- [Máy khách](client.md) và [Edge](edge.md) giữ các tên ca và kết quả thực thi, bỏ đường dẫn cục bộ và cấu hình môi trường.
- [Độ phủ](../Coverage.md) được đo riêng, không cộng thêm lượt chạy vào tổng 78 ca.
- Tệp khóa pnpm trong gói chỉ lược địa chỉ liên hệ nằm trong thông báo ngừng hỗ trợ của thư viện. Phiên bản, nguồn phân giải và mã toàn vẹn của các gói được giữ nguyên.
