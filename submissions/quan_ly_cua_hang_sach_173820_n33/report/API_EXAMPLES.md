# API Examples & Error Catalog – PinkBook Manager

Tài liệu này bổ sung ví dụ request/response cho các endpoint đang có trong `src/server/app.js`. Response của `/api/action/:action` phụ thuộc từng action; ví dụ dưới đây chỉ mô tả các trường được kiểm tra trong mã nguồn kiểm thử hiện tại.

## 1. Quy ước chung

- Base URL local: `http://127.0.0.1:3001`.
- Request thay đổi dữ liệu cần `Content-Type: application/json` và header `x-app-request: nhom31`.
- Endpoint cần phiên sử dụng cookie `session` do server cấp khi đăng nhập.
- Cookie có `HttpOnly`, `SameSite=Strict`; `Secure` phụ thuộc `COOKIE_SECURE=1`.
- Không ghi cookie, mật khẩu hoặc dữ liệu cá nhân thật vào log/báo cáo.

## 2. Health check

**Request**

```http
GET /api/health HTTP/1.1
Host: 127.0.0.1:3001
```

**Response – 200**

```json
{ "ok": true }
```

## 3. Đăng nhập

**Request**

```http
POST /api/login HTTP/1.1
Host: 127.0.0.1:3001
Content-Type: application/json
x-app-request: nhom31

{
  "phone": "09XXXXXXXX",
  "password": "<demo-password>"
}
```

**Response thành công – 200**

```json
{
  "user": {
    "id": 1,
    "phone": "09XXXXXXXX",
    "name": "Người dùng demo",
    "role": "owner",
    "active": true
  }
}
```

Server đồng thời gửi header `Set-Cookie: session=...` với cookie HttpOnly. Ví dụ trên là dữ liệu minh họa, không phải thông tin tài khoản demo thật.

**Response lỗi – 401**

```json
{ "error": "Mật khẩu không đúng" }
```

## 4. Đăng ký nhân viên

**Request**

```http
POST /api/register HTTP/1.1
Content-Type: application/json
x-app-request: nhom31

{
  "name": "Nhân viên thử nghiệm",
  "phone": "09XXXXXXXX",
  "password": "<password-at-least-10-characters>"
}
```

**Response – 200**

```json
{
  "message": "Đăng ký thành công. Hãy chờ quản lý duyệt tài khoản."
}
```

Tài khoản nhân viên mới được tạo với trạng thái chưa active; cần chủ cửa hàng duyệt trước khi đăng nhập.

## 5. Nhập kho

**Request**

```http
POST /api/action/stock.receive HTTP/1.1
Content-Type: application/json
x-app-request: nhom31
Cookie: session=<session-cookie>

{
  "product_id": 1,
  "quantity": 5
}
```

**Response:** HTTP 200 khi action hoàn tất; cấu trúc JSON chi tiết phụ thuộc kết quả hàm nghiệp vụ. Cần cập nhật ví dụ đầy đủ từ response thực tế sau khi chạy API trên commit bàn giao.

## 6. Bán hàng tại quầy

**Request**

```http
POST /api/action/pos.sale HTTP/1.1
Content-Type: application/json
x-app-request: nhom31
Cookie: session=<session-cookie>

{
  "buyer_name": "Khách thử nghiệm",
  "buyer_phone": "09XXXXXXXX",
  "lines": [
    { "product_id": 1, "quantity": 2 }
  ]
}
```

**Response minh họa các trường đã được runtime test sử dụng**

```json
{
  "id": 101,
  "earned": 5000
}
```

Các trường bổ sung (nếu có) cần được lấy từ response thực tế; không suy diễn cấu trúc trả về chỉ từ OpenAPI tổng quát.

## 7. Mã lỗi HTTP

| HTTP | Trường hợp trong source | Body mẫu |
|---:|---|---|
| 400 | Dữ liệu đầu vào không hợp lệ; JSON sai cú pháp; khóa ngoại tham chiếu không tồn tại | `{"error":"Dữ liệu không hợp lệ."}` |
| 401 | Chưa đăng nhập hoặc thông tin đăng nhập sai | `{"error":"Vui lòng đăng nhập."}` |
| 403 | Không đủ quyền; tài khoản chưa duyệt/đã khóa; origin hoặc header yêu cầu không hợp lệ | `{"error":"Bạn không có quyền thực hiện thao tác này."}` |
| 404 | Endpoint API không tồn tại | `{"error":"API không tồn tại."}` |
| 409 | Vi phạm unique constraint, ví dụ số điện thoại đã tồn tại | `{"error":"Số điện thoại này đã được đăng ký hoặc dữ liệu đã tồn tại."}` |
| 413 | JSON body vượt giới hạn 256 KB | `{"error":"Dữ liệu gửi quá lớn."}` |
| 429 | Vượt giới hạn request theo IP trong cửa sổ 15 phút | `{"error":"Quá nhiều lần thử. Chờ 15 phút."}` |
| 500 | Lỗi không dự kiến; transaction được rollback nếu phát sinh trong transaction | `{"error":"Không thể xử lý. Dữ liệu đã được hoàn tác."}` |

**Lưu ý:** Một số lỗi validation trả HTTP 400 với thông báo cụ thể từ backend; bảng trên là phân loại theo nhóm. Không phải mọi endpoint đều phát sinh mọi mã lỗi.

## 8. Giới hạn OpenAPI hiện tại

OpenAPI hiện mô tả endpoint dispatch chung `POST /api/action/{action}` với request body mở. Cách này phản ánh thiết kế hiện tại nhưng chưa đủ chặt để sinh client hoặc kiểm tra contract tự động. Đề xuất tách schema theo action quan trọng (ít nhất `stock.receive`, `pos.sale`, `customer.save`, `user.active`) và khai báo response/error schema cụ thể sau khi chốt payload thực tế.
