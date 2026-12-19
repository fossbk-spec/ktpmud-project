# ADR-001: Modular monolith Express 5 phục vụ cả API và SPA

- **Trạng thái:** Chấp nhận · **Người quyết định:** nhóm (bảng 4.1 báo cáo), TV2 thực hiện · **Ngày:** Tuần 8

## Bối cảnh
Nhóm 3 người, một học kỳ, cần một bản chạy được trên Internet để giảng viên và người khảo sát dùng thử. Không có ngân sách hạ tầng.

## Quyết định
Một tiến trình Node.js/Express 5 (`backend/server.js`) chứa toàn bộ route, chia module theo tệp (`database.js`, `medications.js`). Bản build React được Express phục vụ tĩnh từ `frontend/dist` trên cùng cổng; route lạ rơi về `index.html` (SPA fallback).

## Phương án đã cân nhắc
| Phương án | Ưu | Nhược |
|---|---|---|
| **Monolith (chọn)** | Một lần deploy, không CORS ở production, test đầu cuối dễ | Khó tách quy mô từng phần; `server.js` dài 1.000+ dòng |
| Microservice (tiếp nhận / khám / AI) | Tách độc lập | Quá nặng cho 3 người; cần gateway, nhiều dịch vụ trả phí |
| Frontend và backend deploy riêng | Tách vai trò | Thêm CORS, hai dịch vụ Render miễn phí cùng ngủ |

## Hệ quả
- Triển khai bằng một `render.yaml`. Kiểm thử API khởi động đúng `app` thật trên cổng ngẫu nhiên ([test/api.test.js](../../src/backend/test/api.test.js)).
- Nợ kỹ thuật: `server.js` gom route và truy vấn SQL chung một tệp; nên tách router theo miền (lượt khám, AI, thuốc) khi tiếp tục phát triển.
