# MedEquip · Mô hình C4

## C1. Bối cảnh

```mermaid
flowchart LR
  A["Quản trị hệ thống"] -->|Tài khoản và quyền| M["MedEquip"]
  B["Quản lý phòng vật tư"] -->|Hồ sơ, nghiệm thu, kho| M
  C["Kỹ thuật viên"] -->|Kết quả kỹ thuật| M
  D["Nhân viên khoa"] -->|Báo hỏng, sử dụng và giao nhận| M
  E["Ban giám đốc"] -->|Chọn khoa và kỳ| M
  M -->|Hiện trạng và chi phí| E
```

Phạm vi bao gồm quản lý nội bộ thiết bị và vật tư. Trung tâm dữ liệu của bệnh viện, hệ thống bệnh án và thiết bị vật lý chưa tích hợp. [Luồng vào và ra của năm tác nhân](diagrams/DFD-01-ngu-canh.png).

## C2. Các thành phần triển khai

```mermaid
flowchart TB
  user["Người dùng"] --> app["Ứng dụng React trong trình duyệt"]
  app -->|Trang web và REST JSON| gw["API Gateway · Spring Cloud Gateway MVC"]
  gw -->|Định tuyến đường dẫn cho phép| api["Backend · Spring Boot 3.5.16"]
  api -->|JDBC và Flyway| db[("PostgreSQL")]
  api -->|Phục vụ các tệp giao diện đã đóng gói| gw
```

Ở môi trường local, cổng vào là 8081 và backend là 8080. Khi triển khai, Render chạy hai dịch vụ, Neon lưu dữ liệu. Gateway không có tài khoản cơ sở dữ liệu. Backend xác định người thao tác, quyền và khoa, sau đó áp dụng quy tắc nghiệp vụ trong giao dịch.

## C3. Trách nhiệm trong backend

| Thành phần | Quyết định | Nơi kiểm tra |
|---|---|---|
| identity và config | Xác thực, phiên, quyền, tài khoản đang hoạt động | [Mã xác thực](../src/backend/src/main/java/vn/edu/qltbyt/identity/) |
| equipment và organization | Giới hạn theo khoa, bàn giao, giờ máy, lưu hồ sơ đã xóa | [Thiết bị](../src/backend/src/main/java/vn/edu/qltbyt/equipment/) |
| repair và care | Ghi nhận sự cố, kết quả, nghiệm thu, kiểm định lại | [Sửa chữa](../src/backend/src/main/java/vn/edu/qltbyt/repair/) |
| stock và catalog | Chọn lô, khóa số dư, truy xuất và đối chiếu | [Kho](../src/backend/src/main/java/vn/edu/qltbyt/stock/) |

[Sơ đồ kiến trúc](diagrams/Kien-truc.png) · [Phân rã chức năng](diagrams/Phan-ra-chuc-nang.png) · [Use Case](diagrams/UC-Tong-quat.png) · [DFD mức 1](diagrams/DFD-02-luong-du-lieu.png)

## Trình tự xử lý một lần cấp phát

```mermaid
sequenceDiagram
 participant Q as Quản lý phòng vật tư
 participant W as React
 participant G as Gateway
 participant B as Backend
 participant D as PostgreSQL
 Q->>W: Chọn vật tư, khoa, số lượng và chứng từ
 W->>G: POST /api/v1/stock/allocate
 G->>B: Chuyển yêu cầu
 B->>B: Kiểm tra quyền và dữ liệu
 B->>D: Kiểm tra giao dịch, khóa số dư và chọn lô
 alt Còn đủ hàng hợp lệ
 B->>D: Ghi cấp phát, biến động và phân bổ lô
 B-->>G: 201
 else Không đủ tồn khả dụng
 B-->>G: 409 và không ghi thay đổi
 end
 G-->>W: Trả kết quả
 W-->>Q: Hiển thị kết quả để đối chiếu
```


## Các quyết định kiến trúc

| Quyết định | Lý do | Hệ quả và cách kiểm tra |
|---|---|---|
| Đóng gói React trong ứng dụng Spring Boot và đặt Gateway phía trước | Truy cập giao diện và API qua một địa chỉ khi trình diễn. Có thể chạy giao diện riêng trong lúc phát triển. | Phiên bản giao diện được đóng gói cùng backend. Cần dựng lại ứng dụng khi giao diện thay đổi. [Cấu hình build](../src/backend/pom.xml). |
| Giữ ràng buộc nghiệp vụ ở backend và giao dịch PostgreSQL | Một thao tác có thể đổi số dư, tạo chứng từ và phân bổ nhiều lô. | Các thay đổi phải thành công hoặc thất bại cùng nhau. Tranh chấp trên một mã vật tư có thể tăng thời gian chờ khóa. [BE-40](evidence/backend.md#be-40). |
| Dùng migration nối tiếp và lưu máy ngừng sử dụng | Lịch sử kỹ thuật phải tra cứu được sau khi ngừng vận hành. | Cần lọc hồ sơ đã xóa trong truy vấn hoạt động và bảo đảm mã duy nhất khi khôi phục. [BE-10](evidence/backend.md#be-10). |

## Vòng đời phiếu sửa chữa

```mermaid
stateDiagram-v2
    [*] --> ChoTiepNhan
    ChoTiepNhan --> DangSua : Kỹ thuật viên nhận
    DangSua --> HenXuLy : Chưa phục hồi
    HenXuLy --> DangSua : Tiếp tục trên cùng phiếu
    DangSua --> ChoNghiemThu : Đã phục hồi
    DangSua --> KhongSuaDuoc : Kết thúc phiếu, máy vẫn hỏng
    ChoNghiemThu --> DangSua : Nghiệm thu không đạt
    ChoNghiemThu --> ChoKhoaNhan : Người độc lập xác nhận đạt
    ChoKhoaNhan --> HoanTat : Đúng khoa nhận và đủ điều kiện
    HoanTat --> [*]
    KhongSuaDuoc --> [*]
```

Đây là sơ đồ trạng thái nghiệp vụ rút gọn. HenXuLy gộp các lý do hẹn xử lý tiếp.
