# Ma trận truy vết V12

Mã US và TC theo [phụ lục A](Bao-cao-cuoi-ky.pdf#page=36) và [đặc tả](SRS.md). Các mã BE liên kết tới phương thức chạy trong lần kiểm thử này. Một bài thử có thể kiểm tra nhiều quy tắc. Ca liên quan không chứng minh mọi nhánh của từng TC đã được chạy. Các số trang trỏ đến [hướng dẫn sử dụng](Huong-dan-su-dung.pdf).

| Yêu cầu | Nhu cầu | TC thiết kế | Xử lý | Bảng chính | Bằng chứng liên quan | Trang |
|---|---|---|---|---|---|---|
| FR-01 | US-01 | 01–02 | [AuthService.java](../src/backend/src/main/java/vn/edu/qltbyt/identity/AuthService.java) | [users](CSDL.md#users) | [BE-13](evidence/backend.md#be-13) | 2 |
| FR-01 | US-02 | 03–04 | [AuthService.java](../src/backend/src/main/java/vn/edu/qltbyt/identity/AuthService.java) | [user_devices](CSDL.md#user_devices) | [BE-34](evidence/backend.md#be-34) | 2 |
| FR-02 | US-03 | 05–06 | [UserService.java](../src/backend/src/main/java/vn/edu/qltbyt/identity/UserService.java) | [users](CSDL.md#users) | [BE-24](evidence/backend.md#be-24), [BE-21](evidence/backend.md#be-21) | 20 |
| FR-03 | US-04 | 07–08 | [OrganizationService.java](../src/backend/src/main/java/vn/edu/qltbyt/organization/OrganizationService.java) | [department_users](CSDL.md#department_users) | [BE-35](evidence/backend.md#be-35), [BE-36](evidence/backend.md#be-36) | 6 |
| FR-04 | US-05 | 09–10 | [CatalogService.java](../src/backend/src/main/java/vn/edu/qltbyt/catalog/CatalogService.java) | [devices](CSDL.md#devices) | [BE-02](evidence/backend.md#be-02), [BE-03](evidence/backend.md#be-03) | 6 |
| FR-05 | US-06 | 11–12 | [EquipmentLifecycle.java](../src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentLifecycle.java) | [equipment_commissioning](CSDL.md#equipment_commissioning) | [BE-03](evidence/backend.md#be-03), [BE-41](evidence/backend.md#be-41) | 7–8 |
| FR-06 | US-07 | 13–14 | [EquipmentService.java](../src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentService.java) | [equipments](CSDL.md#equipments) | [BE-07](evidence/backend.md#be-07), [BE-49](evidence/backend.md#be-49) · [Edge](evidence/edge.md) | 4–5 |
| FR-07 | US-08 | 15–16 | [EquipmentService.java](../src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentService.java) | [equipment_users](CSDL.md#equipment_users) | [BE-35](evidence/backend.md#be-35) | 8 |
| FR-08 | US-09 | 17–18 | [RepairService.java](../src/backend/src/main/java/vn/edu/qltbyt/repair/RepairService.java) | [repair_requests](CSDL.md#repair_requests) | [BE-31](evidence/backend.md#be-31), [BE-49](evidence/backend.md#be-49) · [Edge](evidence/edge.md) | 9 |
| FR-09 | US-10 | 19–20 | [RepairService.java](../src/backend/src/main/java/vn/edu/qltbyt/repair/RepairService.java) | [repair_requests](CSDL.md#repair_requests) | [BE-23](evidence/backend.md#be-23) | 10 |
| FR-10 | US-11 | 21–22 | [RepairService.java](../src/backend/src/main/java/vn/edu/qltbyt/repair/RepairService.java) | [repairs](CSDL.md#repairs) | [BE-31](evidence/backend.md#be-31), [BE-01](evidence/backend.md#be-01), [BE-20](evidence/backend.md#be-20) · [Edge](evidence/edge.md) | 10 |
| FR-11 | US-12 | 23–24 | [RepairService.java](../src/backend/src/main/java/vn/edu/qltbyt/repair/RepairService.java) | [repairs](CSDL.md#repairs) | [BE-27](evidence/backend.md#be-27), [BE-49](evidence/backend.md#be-49) | 9–10 |
| FR-12 | US-13 | 25–26 | [CareService.java](../src/backend/src/main/java/vn/edu/qltbyt/care/CareService.java) | [warranties](CSDL.md#warranties) | [BE-25](evidence/backend.md#be-25) | 11 |
| FR-13 | US-14 | 27–28 | [CareService.java](../src/backend/src/main/java/vn/edu/qltbyt/care/CareService.java) | [maintenances](CSDL.md#maintenances) | [BE-25](evidence/backend.md#be-25) | 11 |
| FR-14 | US-15 | 29–30 | [CareService.java](../src/backend/src/main/java/vn/edu/qltbyt/care/CareService.java) | [maintenance_logs](CSDL.md#maintenance_logs) | [BE-06](evidence/backend.md#be-06) · [Edge](evidence/edge.md) | 11–12 |
| FR-15 | US-16 | 31–32 | [CareService.java](../src/backend/src/main/java/vn/edu/qltbyt/care/CareService.java) | [corrective_actions](CSDL.md#corrective_actions) | [BE-15](evidence/backend.md#be-15), [BE-47](evidence/backend.md#be-47) · [Edge](evidence/edge.md) | 12 |
| FR-17 | US-18 | 35–36 | [CatalogService.java](../src/backend/src/main/java/vn/edu/qltbyt/catalog/CatalogService.java) | [projects](CSDL.md#projects) | [BE-02](evidence/backend.md#be-02) | 6 |
| FR-21 | US-22 | 43–44 | [CatalogService.java](../src/backend/src/main/java/vn/edu/qltbyt/catalog/CatalogService.java) | [supply_categories](CSDL.md#supply_categories) | [BE-04](evidence/backend.md#be-04) · [Edge](evidence/edge.md) | 6 |
| FR-22 | US-23 | 45–46 | [StockService.java](../src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java) | [stock_lots](CSDL.md#stock_lots) | [BE-29](evidence/backend.md#be-29), [BE-40](evidence/backend.md#be-40) · [Edge](evidence/edge.md) | 17 |
| FR-23 | US-24 | 47–48 | [StockService.java](../src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java) | [stock_movements](CSDL.md#stock_movements) | [BE-04](evidence/backend.md#be-04), [BE-40](evidence/backend.md#be-40), [BE-42](evidence/backend.md#be-42) · [Edge](evidence/edge.md) | 18–19 |
| FR-24 | US-25 | 49–50 | [CatalogService.java](../src/backend/src/main/java/vn/edu/qltbyt/catalog/CatalogService.java) | [providers](CSDL.md#providers) | [BE-02](evidence/backend.md#be-02) | 6 |
| FR-25 | US-26 | 51–52 | [CatalogService.java](../src/backend/src/main/java/vn/edu/qltbyt/catalog/CatalogService.java) | [equipment_categories](CSDL.md#equipment_categories) | [BE-11](evidence/backend.md#be-11) | 6 |
| FR-26 | US-27 | 53–54 | [AdministrationService.java](../src/backend/src/main/java/vn/edu/qltbyt/identity/AdministrationService.java) | [user_devices](CSDL.md#user_devices) | [BE-17](evidence/backend.md#be-17) | 3 |
| FR-27 | US-28 | 55–56 | [AdministrationService.java](../src/backend/src/main/java/vn/edu/qltbyt/identity/AdministrationService.java) | [role_permissions](CSDL.md#role_permissions) | [BE-12](evidence/backend.md#be-12), [BE-46](evidence/backend.md#be-46) · [Edge](evidence/edge.md) | 20 |
| FR-28 | US-29 | 57–58 | [OrganizationService.java](../src/backend/src/main/java/vn/edu/qltbyt/organization/OrganizationService.java) | [departments](CSDL.md#departments) | [BE-36](evidence/backend.md#be-36), [BE-11](evidence/backend.md#be-11) | 6 |
| FR-29 | US-30 | 59–60 | [EquipmentService.java](../src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentService.java) | [equipments](CSDL.md#equipments) | [BE-10](evidence/backend.md#be-10), [BE-05](evidence/backend.md#be-05) · [Edge](evidence/edge.md) | 15–16 |
| FR-30 | US-31 | 61–62 | [EquipmentService.java](../src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentService.java) | [equipment_commissioning](CSDL.md#equipment_commissioning) | [BE-16](evidence/backend.md#be-16) · [Edge](evidence/edge.md) | 13 |
| FR-31 | US-32 | 63–64 | [equipmentWorkbook.ts](../src/frontend/src/features/equipment/equipmentWorkbook.ts) | [equipments](CSDL.md#equipments) | [BE-49](evidence/backend.md#be-49) · [Edge](evidence/edge.md) | 14 |
| FR-32 | US-33 | 65–66 | [EntitySelect.tsx](../src/frontend/src/features/workspace/EntitySelect.tsx) | [users](CSDL.md#users) | [BE-35](evidence/backend.md#be-35) · [Edge](evidence/edge.md) | 2, 11 |

## Hai luồng đối chiếu từ giao diện đến dữ liệu

1. **US-30, TC-59/60.** [Hộp thoại](../src/frontend/src/features/equipment/ArchiveDialog.tsx) → POST /api/v1/equipments/{id}/archive → [EquipmentService.java](../src/backend/src/main/java/vn/edu/qltbyt/equipment/EquipmentService.java) → [V12](../src/backend/src/main/resources/db/migration/V12__equipment_archive.sql). Ca [BE-10](evidence/backend.md#be-10) đối chiếu lịch sử và phiên bản khi khôi phục. Ca [BE-05](evidence/backend.md#be-05) kiểm tra phiếu sửa đang mở. [DFD 4.5](diagrams/DFD-03-ho-so-may.png).
2. **US-24, TC-47/48.** [Phiếu cấp](anh-cap-phat.png) → POST /api/v1/stock/allocate → [StockService.java](../src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java) → supply_allocations, stock_movements và stock_movement_lots. Ca [BE-04](evidence/backend.md#be-04) đối chiếu thứ tự phân bổ và khoa nhận. Ca [BE-40](evidence/backend.md#be-40) kiểm tra giao dịch đồng thời. [DFD 6.3](diagrams/DFD-05-kho-vat-tu.png).

**US-GW-01.** Gateway phân biệt đường dẫn hợp lệ, dịch vụ đích và chế độ mô phỏng. [Kiểm thử Gateway](evidence/gateway.md).

## Yêu cầu phi chức năng

| Mã | Điều kiện | Bằng chứng và giới hạn |
|---|---|---|
| NFR-01 | Kiểm tra quyền và phạm vi tại API | [BE-49](evidence/backend.md#be-49) và [BE-21](evidence/backend.md#be-21) |
| NFR-02 | Không trả mật khẩu, có thể thu hồi phiên | [BE-13](evidence/backend.md#be-13) và [BE-17](evidence/backend.md#be-17) |
| NFR-03 | Ghi dữ liệu nguyên tử, xử lý cạnh tranh | [BE-22](evidence/backend.md#be-22) và [BE-40](evidence/backend.md#be-40) |
| NFR-04 | Đánh giá thời gian phản hồi dưới tải | Chưa chốt ngưỡng p95 và chưa đo tải. |
| NFR-05 | Thao tác đúng vai trò và hiển thị lỗi | [Edge](evidence/edge.md) kiểm tra giao diện. Chưa đo trải nghiệm người dùng. |
| NFR-06 | Có thể dựng lại phần mềm từ tài liệu | [Quy trình chạy](../README.md). Đã dựng tại máy có công cụ, chưa thử máy sạch. |
