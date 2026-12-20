# Báo cáo kiểm thử MedEquip V12

## 1. Phạm vi

Mã ứng dụng `23b5c66` được kiểm tra trên Windows x64 trong đêm 19–20/12/2026 theo giờ Việt Nam. Java 21.0.12.1, Spring Boot 3.5.16, PostgreSQL 14.22, Spring Cloud 2025.0.3 và Playwright 1.64.1 với Microsoft Edge. Dữ liệu được tạo trong các cơ sở dữ liệu thử nghiệm riêng. Không ghi lên Neon hoặc dữ liệu trình diễn đang dùng.

[Bản v1](Test-Report-v1.md) ghi lại mốc kiểm tra trước đây. Kết quả dưới đây được thu lại sau khi điều chỉnh vai trò, quy trình giao nhận, kho và danh mục máy.

## 2. Kết quả thực thi

| Bộ thử | Đạt | Lỗi | Bỏ qua | Bằng chứng |
|---|---:|---:|---:|---|
| Spring Boot với PostgreSQL tạm | 50 | 0 | 0 | [Surefire backend](evidence/backend.md) |
| Gateway, gồm 7 ca định tuyến và 1 ca mô phỏng | 8 | 0 | 0 | [Surefire Gateway](evidence/gateway.md) |
| Node.js, phiên đăng nhập phía máy khách | 5 | 0 | 0 | [Node test](evidence/client.md) |
| Playwright, Edge, một worker | 15 | 0 | 0 | [Kết quả qua Gateway](evidence/edge.md) |
| Tổng | **78** | **0** | **0** | Bốn bộ thực thi |

Các số trên đếm lượt kiểm thử tự động. Một nghiệp vụ có thể được kiểm tra ở nhiều lớp. Không dùng tổng này để tính tỷ lệ bao phủ mã hoặc quy đổi thành số ca TC trong ma trận.

## 3. Đối chiếu kết quả quan trọng

| Tình huống | Kỳ vọng | Kết quả ghi nhận |
|---|---|---|
| So sánh khoa và quyền truy cập | Nhân viên chỉ đọc phạm vi được giao. Ban giám đốc không ghi giao dịch. | Đạt, BE-07, BE-21, BE-49 và năm giao diện theo vai trò. |
| Bàn giao máy mới | Người lập không tự nghiệm thu, khoa được giao mới có thể nhận máy. | Đạt, BE-41. |
| Sửa chữa | Khi nghiệm thu không đạt, giữ bằng chứng và đưa phiếu về hàng chờ xử lý. Máy chỉ hoạt động lại khi đủ điều kiện. | Đạt, BE-01, BE-15, BE-31. |
| Kiểm định | Máy không đạt phải chờ kết quả mới hợp lệ trước khi hoàn tất khắc phục. | Đạt, BE-06, BE-47. |
| Kho theo lô | Ưu tiên lô hợp lệ có hạn gần, giữ lịch sử khoa nhận, khóa lô thu hồi và tránh trừ lặp. | Đạt, BE-04, BE-29, BE-40, BE-42. |
| Excel và xóa mềm | Từ chối lô sai, tệp xuất giữ số 0 đầu. Chặn xóa khi đang sửa. Sau khôi phục còn lịch sử. | Đạt, BE-05, BE-10, BE-16 và Edge 15. |
| Quy trình cũ | Các API và quyền nghiệp vụ tài sản đã gỡ không còn được cung cấp. | Đạt, BE-30. |

## 4. Cách tái lập và giới hạn

Từ [hướng dẫn chạy](../README.md), chuẩn bị công cụ, chạy test-frontend.ps1 và build-deployment.ps1. Lượt thử này đóng gói thành công hai JAR. Sau đó khởi tạo PostgreSQL tạm với xác thực riêng, chạy backend và Gateway trên các cổng loopback trống, đặt E2E_BASE_URL trỏ về Gateway rồi chạy hai tệp spec bằng một worker. Dùng các giá trị cấu hình riêng cho đợt thử và dừng dịch vụ sau khi kết thúc. Mốc thu được 15 bài thử giao diện trong 49,3 giây chỉ phản ánh thời gian của bộ thử.

Bộ kiểm thử không thay thế đánh giá tại bệnh viện. Xem [độ phủ theo mô-đun](Coverage.md). Chưa đo p95 dưới tải hoặc thời gian cài mới trên máy chưa có công cụ. Không chạy lại môi trường cloud, Docker hay bộ kiểm thử trên dữ liệu thật.
