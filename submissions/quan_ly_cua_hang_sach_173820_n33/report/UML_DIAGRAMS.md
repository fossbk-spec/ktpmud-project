# UML Diagrams – PinkBook Manager

Tài liệu này bổ sung bản nguồn dạng văn bản cho các sơ đồ UML của MVP. Sơ đồ được mô tả theo các vai trò và endpoint hiện có; đây là mô hình thiết kế/nghiệp vụ, không thay thế kiểm thử thực thi.

## 1. Use Case Diagram

```plantuml
@startuml
left to right direction
actor "Chủ cửa hàng" as Owner
actor "Nhân viên" as Staff
actor "Khách hàng" as Customer

rectangle "PinkBook Manager" {
  usecase "Đăng nhập / đăng xuất" as UC1
  usecase "Quản lý sách, thể loại, giá" as UC2
  usecase "Quản lý vị trí và tồn kho" as UC3
  usecase "Lập phiếu nhập" as UC4
  usecase "Bán hàng tại quầy" as UC5
  usecase "Quản lý khách hàng / thành viên" as UC6
  usecase "Quản lý tài khoản và phân quyền" as UC7
  usecase "Phân ca và chấm công" as UC8
  usecase "Xem thống kê" as UC9
  usecase "Tra cứu thông tin / điểm thành viên" as UC10
}
Owner --> UC1
Owner --> UC2
Owner --> UC3
Owner --> UC4
Owner --> UC5
Owner --> UC6
Owner --> UC7
Owner --> UC8
Owner --> UC9
Staff --> UC1
Staff --> UC2
Staff --> UC5
Staff --> UC6
Staff --> UC8
Customer --> UC10
@enduml
```

**Lưu ý:** quyền cụ thể của nhân viên được giới hạn bởi kiểm tra backend và cấu hình quyền; sơ đồ biểu diễn nhóm nghiệp vụ, không cấp quyền mặc định cho mọi nhân viên.

## 2. Activity Diagram – Bán hàng tại quầy

```plantuml
@startuml
start
:Nhân viên đăng nhập;
:Tra cứu và chọn sách;
:Nhập số lượng;
if (Số lượng hợp lệ và đủ tồn?) then (Có)
  :Chọn khách lẻ hoặc khách thành viên;
  :Tính tổng tiền và ưu đãi/điểm theo quy tắc hiện thực;
  :Gửi yêu cầu pos.sale;
  if (Backend xác thực quyền và dữ liệu?) then (Hợp lệ)
    :Mở transaction;
    :Tạo hóa đơn/phiếu bán;
    :Trừ tồn kho và ghi movement;
    :Cập nhật điểm nếu đủ điều kiện;
    :Commit transaction;
    :Trả kết quả hóa đơn;
  else (Không hợp lệ)
    :Rollback và trả lỗi;
  endif
else (Không)
  :Hiển thị lỗi số lượng/tồn kho;
endif
stop
@enduml
```

## 3. Sequence Diagram – Đăng nhập

```plantuml
@startuml
actor User
participant "React UI" as UI
participant "Express API" as API
participant "Security" as SEC
database "Database" as DB
User -> UI: Nhập số điện thoại và mật khẩu
UI -> API: POST /api/login
API -> SEC: Kiểm tra định dạng / xác minh mật khẩu
API -> DB: Tìm users theo phone
DB --> API: User + password hash + active
API -> SEC: verifyPassword()
alt Thông tin hợp lệ và tài khoản active
  API -> DB: Tạo digest phiên trong sessions
  API --> UI: 200 + Set-Cookie HttpOnly
  UI --> User: Hiển thị màn hình theo vai trò
else Sai mật khẩu / chưa duyệt / bị khóa
  API --> UI: 401 hoặc 403 + {error}
  UI --> User: Hiển thị thông báo
end
@enduml
```

## 4. Sequence Diagram – Ghi nhận bán hàng

```plantuml
@startuml
actor Employee
participant "React POS" as UI
participant "Express API" as API
participant "Service" as SVC
database "Database" as DB
Employee -> UI: Xác nhận giỏ hàng
UI -> API: POST /api/action/pos.sale
API -> SVC: command(user, "pos.sale", payload)
SVC -> SVC: Kiểm tra phiên, quyền, dữ liệu
SVC -> DB: BEGIN
SVC -> DB: Kiểm tra tồn kho và tạo giao dịch
SVC -> DB: Cập nhật stock / movements / orders
SVC -> DB: Cập nhật điểm nếu có
alt Nghiệp vụ hợp lệ
  SVC -> DB: COMMIT
  API --> UI: 200 + kết quả bán hàng
  UI --> Employee: Hiển thị hóa đơn
else Có lỗi
  SVC -> DB: ROLLBACK
  API --> UI: HTTP error + {error}
  UI --> Employee: Hiển thị lỗi
end
@enduml
```

## 5. Phạm vi và giới hạn

- C4 mô tả kiến trúc hệ thống ở mức context/container/component; tài liệu này bổ sung góc nhìn UML về tác nhân và tương tác.
- Các sơ đồ sequence dùng endpoint/action đang có trong source: `/api/login`, `/api/action/pos.sale`.
- Sơ đồ là mô hình tĩnh theo thiết kế hiện tại; cần cập nhật nếu API hoặc quy trình nghiệp vụ thay đổi.
