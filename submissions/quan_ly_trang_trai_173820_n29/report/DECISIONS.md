# ADR — quyết định kỹ thuật và trade-off
## ADR-01: Document JSON trên D1 (hiện trạng mã nguồn nền)
Toàn bộ nghiệp vụ một trại nằm trong farm_documents.payload; revision kiểm soát cập nhật lạc hậu, UPDATE có điều kiện revision. Lợi: đơn giản, thao tác đa đối tượng trong một document, tránh nửa giao dịch; phù hợp MVP và backup. Hại: đọc/ghi document lớn, truy vấn phân tích khó, SQL không áp khóa ngoại lên các mảng, xung đột khi nhiều người ghi; có giới hạn 1,8 MB do service. Giảm rủi ro bằng validate ở model, 409 và hướng dẫn refresh, audit. I03/I04/I05 đã test.
Phương án tương lai: tách flocks, barns, inventory_movements, logs, approvals, attendance thành bảng farm_id + index; migration có đối chiếu tổng tồn/thu chi, transaction và backup; chưa triển khai.
## ADR-02: RPC action
Một endpoint POST /api/action định tuyến theo action.type, revision, payload. Lợi: thống nhất audit/ràng buộc liên phân hệ; hại: contract khó khám phá và có thể phình switch. OpenAPI mô tả envelope, API.md mô tả nhóm action; hướng mở rộng chia service theo module, schema validation riêng.
## ADR-03: demo cách ly
Clone mẫu vào bộ nhớ trình duyệt, lưu thay đổi trong phiên; không dùng farmId sản xuất. Editor mẫu được tách và được cấu hình secret trong bản patch. Chưa kiểm chứng reset online. Không dùng preview UI-only cho dữ liệu thật.
