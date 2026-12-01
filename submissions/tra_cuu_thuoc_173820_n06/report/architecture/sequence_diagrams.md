# Sequence Diagrams

> ThamThuoc v1.0 — Nhóm 6 (202414334, 202414030). Tài liệu mô tả phiên bản đồ án; không thay thế tư vấn y tế. Các yêu cầu là tiêu chí thiết kế, không phải kết quả kiểm thử.

## SD01. Tra cứu thuốc
![Tra cứu thuốc](./images/sequence_search.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Tra cứu thuốc
 F->>A: GET /medicines
 A->>S: Kiểm tra và xử lý
 S->>D: Tìm kiếm danh mục
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD02. Chi tiết thuốc
![Chi tiết thuốc](./images/sequence_detail.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Chi tiết thuốc
 F->>A: GET /medicines/{id}/detail-with-alternatives
 A->>S: Kiểm tra và xử lý
 S->>D: Truy xuất chi tiết và hoạt chất
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD03. Nhận diện bao bì
![Nhận diện bao bì](./images/sequence_package.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 participant G as Groq Vision
 U->>F: Nhận diện bao bì
 F->>A: POST /api/v1/medicines/identify-by-image
 A->>S: Kiểm tra và xử lý
 S->>G: Gửi ảnh
 G-->>S: Nội dung nhận diện
 S->>D: Nhận diện ảnh và đối chiếu
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD04. Quét đơn thuốc
![Quét đơn thuốc](./images/sequence_scan.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 participant G as Groq Vision
 U->>F: Quét đơn thuốc
 F->>A: POST /api/v1/ocr/scan
 A->>S: Kiểm tra và xử lý
 S->>G: Gửi ảnh
 G-->>S: Nội dung nhận diện
 S->>D: Nhận diện, parser, matching, tương tác
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD05. Nhập đơn thủ công
![Nhập đơn thủ công](./images/sequence_manual.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Nhập đơn thủ công
 F->>A: POST /api/v1/prescriptions/manual
 A->>S: Kiểm tra và xử lý
 S->>D: Kiểm tra dữ liệu và phân tích
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD06. Chỉnh sửa đơn
![Chỉnh sửa đơn](./images/sequence_edit.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Chỉnh sửa đơn
 F->>A: PUT /api/v1/history/{id}/medicines
 A->>S: Kiểm tra và xử lý
 S->>D: Cập nhật thuốc và kết quả
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD07. Tương tác nhiều đơn
![Tương tác nhiều đơn](./images/sequence_cross.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Tương tác nhiều đơn
 F->>A: POST /api/v1/interactions/check-multiple-prescriptions
 A->>S: Kiểm tra và xử lý
 S->>D: Đọc các đơn và đối chiếu hoạt chất
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD08. Lịch sử
![Lịch sử](./images/sequence_history.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Lịch sử
 F->>A: GET /api/v1/history
 A->>S: Kiểm tra và xử lý
 S->>D: Truy xuất bản ghi
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```

## SD09. Quản lý hồ sơ
![Quản lý hồ sơ](./images/sequence_profile.png)

```mermaid
sequenceDiagram
 actor U as Người dùng
 participant F as Frontend
 participant A as FastAPI
 participant S as Service
 participant D as SQLite
 U->>F: Quản lý hồ sơ
 F->>A: POST /api/v1/profiles
 A->>S: Kiểm tra và xử lý
 S->>D: Tạo hồ sơ
 D-->>S: Dữ liệu hoặc kết quả lưu
 S-->>A: Kết quả nghiệp vụ
 alt Thành công
 A-->>F: JSON kết quả
 F-->>U: Hiển thị kết quả
 else Lỗi
 A-->>F: Phản hồi lỗi
 F-->>U: Thông báo lỗi
 end
```
