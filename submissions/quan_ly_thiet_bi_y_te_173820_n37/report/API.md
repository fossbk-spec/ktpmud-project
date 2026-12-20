# Hợp đồng HTTP của MedEquip V12

[OpenAPI 3.0.1](openapi.json) được xuất từ /v3/api-docs của ứng dụng đóng gói trên máy cục bộ. Địa chỉ máy chủ trong bản công khai trỏ về cổng mặc định 8080. Có thể nhập trực tiếp tệp JSON vào Swagger Editor. Tệp YAML trong src/docs/api có cùng nội dung JSON, tương thích YAML 1.2. Bản cloud không mở Swagger.

## Ba thao tác để đối chiếu

| Thao tác | Điều kiện và dữ liệu | Kết quả và ngoại lệ |
|---|---|---|
| POST /api/v1/equipments/import | Quản lý phòng vật tư chọn tệp .xlsx tối đa 5 MB. Trình duyệt đọc tệp và gửi mảng rows gồm 1–500 hồ sơ với code, title, departmentId và deviceId. | 201 và số lượng created. Một dòng không hợp lệ làm cả đợt chưa được ghi. Mã trùng không cập nhật máy cũ. |
| POST /api/v1/equipments/{id}/archive | Người có quyền ghi hồ sơ gửi phiên bản và lý do. Máy đã bàn giao, không còn phiếu sửa hay việc khắc phục mở. | 204. Trạng thái thay đổi giữa hai lần đọc gây xung đột 409. Khôi phục qua /restore với phiên bản mới. |
| POST /api/v1/stock/allocate | Cần STOCK_MANAGE. Chọn mã vật tư, số lượng, khoa, chứng từ và requestKey của giao dịch. | 201 khi cấp được. Lặp cùng khóa và dữ liệu không trừ hai lần. Đổi nội dung dưới cùng khóa hoặc thiếu tồn bị từ chối. |

Các đường dẫn dùng biến kind có nhiều thao tác cụ thể. Ví dụ POST /stock/{kind} chấp nhận receipt và allocate. Mô tả tự sinh cho các tham số dạng Map có thể thiếu chi tiết. Đối chiếu [StockController.java](../src/backend/src/main/java/vn/edu/qltbyt/stock/StockController.java) và [StockService.java](../src/backend/src/main/java/vn/edu/qltbyt/stock/StockService.java). Xác thực dùng Bearer. 400 báo dữ liệu không hợp lệ, 401 yêu cầu đăng nhập lại, 403 thiếu quyền và 409 yêu cầu kiểm tra trạng thái mới. Tệp Excel xuất được tạo phía trình duyệt sau khi đọc danh sách theo bộ lọc.

## Danh sách thao tác

| Phương thức | Đường dẫn | Tên trong OpenAPI |
|---|---|---|
| GET | `/api/v1/administration/accounts` | accounts |
| PUT | `/api/v1/administration/accounts/{id}/password` | resetPassword |
| PUT | `/api/v1/administration/accounts/{id}/roles` | roles |
| GET | `/api/v1/administration/catalogs/providers/{id}/categories` | categories |
| PUT | `/api/v1/administration/catalogs/providers/{id}/categories` | categories_1 |
| GET | `/api/v1/administration/catalogs/{kind}` | list_6 |
| POST | `/api/v1/administration/catalogs/{kind}` | create_5 |
| PUT | `/api/v1/administration/catalogs/{kind}/{id}` | update_3 |
| GET | `/api/v1/administration/overview` | overview |
| PUT | `/api/v1/administration/password` | password |
| GET | `/api/v1/administration/people` | people |
| GET | `/api/v1/administration/permissions` | permissions |
| GET | `/api/v1/administration/profile` | profile |
| PUT | `/api/v1/administration/profile` | profile_1 |
| GET | `/api/v1/administration/roles` | roles_1 |
| POST | `/api/v1/administration/roles` | role_1 |
| PUT | `/api/v1/administration/roles/{id}` | role |
| GET | `/api/v1/administration/sessions` | sessions |
| DELETE | `/api/v1/administration/sessions/{id}` | revoke |
| POST | `/api/v1/auth/login` | login |
| POST | `/api/v1/auth/logout` | logout |
| GET | `/api/v1/auth/me` | me |
| POST | `/api/v1/auth/refresh` | refresh |
| GET | `/api/v1/care/corrective-actions` | correctiveActions |
| POST | `/api/v1/care/corrective-actions/{id}/{action}` | process |
| GET | `/api/v1/care/due` | schedule |
| GET | `/api/v1/care/maintenance-logs` | logs |
| POST | `/api/v1/care/maintenances/{id}/logs` | log |
| GET | `/api/v1/care/{kind}` | list_5 |
| POST | `/api/v1/care/{kind}` | create_4 |
| PUT | `/api/v1/care/{kind}/{id}` | update_2 |
| GET | `/api/v1/catalogs` | all |
| GET | `/api/v1/departments` | list_4 |
| POST | `/api/v1/departments` | create_3 |
| PUT | `/api/v1/departments/{id}` | update_1 |
| GET | `/api/v1/departments/{id}/members` | members |
| POST | `/api/v1/departments/{id}/members` | add |
| PUT | `/api/v1/departments/{id}/members/{member}/end` | end |
| GET | `/api/v1/equipments` | list_3 |
| POST | `/api/v1/equipments` | create_2 |
| POST | `/api/v1/equipments/import` | importRows |
| GET | `/api/v1/equipments/performance` | performance |
| GET | `/api/v1/equipments/status-by-department` | statusByDepartment |
| GET | `/api/v1/equipments/{id}` | get |
| PUT | `/api/v1/equipments/{id}` | update |
| POST | `/api/v1/equipments/{id}/archive` | archive |
| GET | `/api/v1/equipments/{id}/assignees` | assignees |
| POST | `/api/v1/equipments/{id}/assignees` | assign |
| DELETE | `/api/v1/equipments/{id}/assignees/{target}` | unassign |
| POST | `/api/v1/equipments/{id}/commissioning/{action}` | commission |
| GET | `/api/v1/equipments/{id}/history` | history |
| GET | `/api/v1/equipments/{id}/lifecycle` | lifecycle |
| POST | `/api/v1/equipments/{id}/restore` | restore |
| POST | `/api/v1/equipments/{id}/usage` | usage |
| GET | `/api/v1/repair-requests` | list_2 |
| POST | `/api/v1/repair-requests` | create_1 |
| GET | `/api/v1/repair-requests/{id}` | get_1 |
| POST | `/api/v1/repair-requests/{id}/accept` | accept |
| POST | `/api/v1/repair-requests/{id}/complete` | complete |
| POST | `/api/v1/repair-requests/{id}/receive` | receive |
| POST | `/api/v1/repair-requests/{id}/review` | review |
| PUT | `/api/v1/stock/balances/{category}/threshold` | threshold |
| POST | `/api/v1/stock/lot-trace/{id}/reconcile` | reconcile |
| POST | `/api/v1/stock/lots/{id}/recall` | recall |
| GET | `/api/v1/stock/{kind}` | list_1 |
| POST | `/api/v1/stock/{kind}` | move |
| GET | `/api/v1/users` | list |
| POST | `/api/v1/users` | create |
| PATCH | `/api/v1/users/{id}/active` | active |


## Dữ liệu thử cho ba thao tác

Lấy các ID từ danh mục và hồ sơ trong môi trường thử nghiệm. Số trong ví dụ chỉ minh họa định dạng. Sau khi tạo máy, cần hoàn tất nghiệm thu và bàn giao trước khi thử xóa mềm. Dùng chức năng đăng nhập của ứng dụng hoặc Authorize trong Swagger cục bộ. Không đưa mã phiên vào tệp dùng chung.

**Tạo danh sách hồ sơ**

```json
{"rows":[{"code":"VT-MINHHOA-01","title":"Máy theo dõi","departmentId":1,"deviceId":1}]}
```

Kiểm tra giá trị created trong phản hồi. Nếu mã đã tồn tại, chọn mã mới và đọc lại danh sách trước khi gửi lại.

**Lưu hồ sơ máy ngừng sử dụng**

```json
{"version":3,"reason":"Máy đã ngừng sử dụng tại khoa"}
```

Dùng số phiên bản thực tế của máy đang mở. Khi nhận 204, tìm lại trong mục Đã xóa. Nếu nhận 409, tải lại và kiểm tra phiếu đang mở.

**Cấp phát cho một khoa**

```json
{"supplyCategoryId":1,"quantity":5,"departmentId":1,"reference":"PX-MINHHOA-01","requestKey":"phieu-cap-minh-hoa-01"}
```

Trước khi gửi, đối chiếu mã vật tư, khoa và tồn có thể cấp. Khi thử gửi lại cùng một nghiệp vụ, giữ nguyên requestKey và dữ liệu. Một phiếu mới phải có khóa mới. Đối chiếu số dư và lô cấp tại Sổ giao dịch và Truy xuất lô.
