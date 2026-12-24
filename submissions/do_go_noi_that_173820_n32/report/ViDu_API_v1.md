# Ví dụ request/response của API

- Sinh tự động bởi `src/backend/scripts/vi_du_api.py` lúc 20/12/2026 02:51, gọi HTTP thật tới máy chủ demo `http://127.0.0.1:8011` (Hệ thống Quản lý & Bán hàng Nội thất Khanh Vân, phiên bản 2.0.0; OpenAPI có 82 đường dẫn, 92 thao tác).
- Script so mã HTTP nhận được với mã mong đợi ở từng ví dụ và chỉ ghi file khi tất cả khớp.
- Token JWT và mật khẩu đã được che. Response dài được lược bớt trường và có ghi rõ chỗ lược.

| # | Tình huống | Endpoint | Mong đợi | Nhận được |
|---|---|---|---:|---:|
| 1 | Kiểm tra máy chủ (công khai) | `GET /api/suc-khoe` | 200 | 200 |
| 2 | Đăng nhập sai mật khẩu | `POST /api/auth/dang-nhap` | 401 | 401 |
| 3 | Đăng nhập vai trò Thợ | `POST /api/auth/dang-nhap` | 200 | 200 |
| 4 | Đăng nhập vai trò Chủ | `POST /api/auth/dang-nhap` | 200 | 200 |
| 5 | Tra giá khi chưa đăng nhập | `GET /api/hang-hoa/tim-kiem` | 401 | 401 |
| 6 | Tra giá, vai trò Thợ: không có giá vốn, giá sàn | `GET /api/hang-hoa/tim-kiem` | 200 | 200 |
| 7 | Tra giá, vai trò Chủ: có giá vốn, giá sàn | `GET /api/hang-hoa/tim-kiem` | 200 | 200 |
| 8 | Tạo đơn (Thợ) kèm Idempotency-Key | `POST /api/don-hang` | 200 | 200 |
| 9 | Gửi lại đúng request đó (mạng chập chờn, bấm hai lần) | `POST /api/don-hang` | 200 | 200 |
| 10 | Tạo đơn chưa đăng nhập | `POST /api/don-hang` | 401 | 401 |
| 11 | Tạo đơn với số lượng 0 (vi phạm `so_luong > 0`) | `POST /api/don-hang` | 422 | 422 |
| 12 | Tạo đơn vượt tồn khả dụng | `POST /api/don-hang` | 409 | 409 |
| 13 | Thợ xem công nợ (chỉ Chủ được xem) | `GET /api/cong-no` | 403 | 403 |
| 14 | Xem đơn không tồn tại | `GET /api/don-hang/999999999` | 404 | 404 |
| 15 | Webhook tiền về với chữ ký sai | `POST /api/webhook/payos` | 400 | 400 |
| 16 | Webhook tiền về, chữ ký đúng | `POST /api/webhook/payos` | 200 | 200 |
| 17 | PayOS gửi lại đúng webhook đó | `POST /api/webhook/payos` | 200 | 200 |
| 18 | Xem lại đơn sau khi tiền về | `GET /api/don-hang/5` | 200 | 200 |

### 1. Kiểm tra máy chủ (công khai)

`GET /api/suc-khoe`

Response `200`:

```json
{
  "ok": true,
  "che_do_demo": true
}
```

### 2. Đăng nhập sai mật khẩu

`POST /api/auth/dang-nhap`

Request:

```json
{
  "ten_dang_nhap": "anhnam",
  "mat_khau": "<mật khẩu sai>"
}
```

Response `401`:

```json
{
  "loi": "SAI_DANG_NHAP",
  "thong_bao": "Sai tài khoản hoặc mật khẩu",
  "chi_tiet": null
}
```

### 3. Đăng nhập vai trò Thợ

`POST /api/auth/dang-nhap`

Request:

```json
{
  "ten_dang_nhap": "anhnam",
  "mat_khau": "<mật khẩu demo, đã che>"
}
```

Response `200`:

```json
{
  "token": "<token JWT, đã che>",
  "nguoi_dung": {
    "id": 2,
    "vai_tro": "THO",
    "ho_ten": "Trần Văn Nam (Anh Nam)"
  }
}
```

### 4. Đăng nhập vai trò Chủ

`POST /api/auth/dang-nhap`

Request:

```json
{
  "ten_dang_nhap": "covan",
  "mat_khau": "<mật khẩu demo, đã che>"
}
```

Response `200`:

```json
{
  "token": "<token JWT, đã che>",
  "nguoi_dung": {
    "id": 1,
    "vai_tro": "CHU",
    "ho_ten": "Nguyễn Thị Vân (Cô Vân)"
  }
}
```

### 5. Tra giá khi chưa đăng nhập

`GET /api/hang-hoa/tim-kiem?q=giuong 1m8 soi&gioi_han=1`

Response `401`:

```json
{
  "loi": "CHUA_DANG_NHAP",
  "thong_bao": "Cần đăng nhập",
  "chi_tiet": null
}
```

### 6. Tra giá, vai trò Thợ: không có giá vốn, giá sàn

`GET /api/hang-hoa/tim-kiem?q=giuong 1m8 soi&gioi_han=1`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`

Response `200`:

```json
{
  "ket_qua": [
    {
      "kieu": "BIEN_THE",
      "id": 4,
      "ma": "GUONG-HOP-SOI-1800",
      "ten": "Giường hộp Gỗ Sồi Nga 1m8 × 2m (màu óc chó)",
      "mau_hang": "Giường hộp gỗ Sồi Nga",
      "loai_hang": "Giường",
      "don_vi_tinh": "cái",
      "loai_go": "Sồi",
      "dai_mm": 2000,
      "rong_mm": 1800,
      "cao_mm": 350,
      "mau_sac": "Óc chó",
      "dat_theo_kich_thuoc": false,
      "ton_toi_thieu": 2,
      "anh_url": null,
      "mau_hang_id": 3,
      "loai_hang_id": 2,
      "hoan_thien": "Sơn PU màu óc chó",
      "kieu_dang": "Hiện đại",
      "vat_lieu_phu": "Ray trượt ngăn kéo giảm chấn",
      "xuat_xu": "Hải Hậu, Nam Định",
      "khoi_luong_kg": 85,
      "bao_hanh_thang": 24,
      "mo_ta": null,
      "thuoc_tinh": {
        "Kiểu dáng": "Hộp",
        "Có ngăn kéo": true,
        "Đầu giường": "Bọc nỉ",
        "Kích thước nệm": "1m8 × 2m",
        "Chiều cao gầm (mm)": 0
      },
      "gia_niem_yet": 8500000,
      "ton_hien_co": 5,
      "dang_giu_cho": 1,
      "ton_kha_dung": 4,
      "kieu_cong_thuc": null,
      "dang_ban": true
    }
  ],
  "thoi_gian_ms": 40.8
}
```

### 7. Tra giá, vai trò Chủ: có giá vốn, giá sàn

`GET /api/hang-hoa/tim-kiem?q=giuong 1m8 soi&gioi_han=1`

Header: `Authorization: Bearer <token của Chủ (covan), đã che>`

Response `200`:

```json
{
  "ket_qua": [
    {
      "kieu": "BIEN_THE",
      "id": 4,
      "ma": "GUONG-HOP-SOI-1800",
      "ten": "Giường hộp Gỗ Sồi Nga 1m8 × 2m (màu óc chó)",
      "mau_hang": "Giường hộp gỗ Sồi Nga",
      "loai_hang": "Giường",
      "don_vi_tinh": "cái",
      "loai_go": "Sồi",
      "dai_mm": 2000,
      "rong_mm": 1800,
      "cao_mm": 350,
      "mau_sac": "Óc chó",
      "dat_theo_kich_thuoc": false,
      "ton_toi_thieu": 2,
      "anh_url": null,
      "mau_hang_id": 3,
      "loai_hang_id": 2,
      "hoan_thien": "Sơn PU màu óc chó",
      "kieu_dang": "Hiện đại",
      "vat_lieu_phu": "Ray trượt ngăn kéo giảm chấn",
      "xuat_xu": "Hải Hậu, Nam Định",
      "khoi_luong_kg": 85,
      "bao_hanh_thang": 24,
      "mo_ta": null,
      "thuoc_tinh": {
        "Kiểu dáng": "Hộp",
        "Có ngăn kéo": true,
        "Đầu giường": "Bọc nỉ",
        "Kích thước nệm": "1m8 × 2m",
        "Chiều cao gầm (mm)": 0
      },
      "gia_niem_yet": 8500000,
      "gia_san": 8100000,
      "gia_von": 6800000,
      "ton_hien_co": 5,
      "dang_giu_cho": 1,
      "ton_kha_dung": 4,
      "kieu_cong_thuc": null,
      "dang_ban": true
    }
  ],
  "thoi_gian_ms": 3.7
}
```

So với ví dụ trước, response của Thợ thiếu đúng các trường: `gia_san`, `gia_von` (lọc ở `catalog.an_gia_noi_bo`).

### 8. Tạo đơn (Thợ) kèm Idempotency-Key

`POST /api/don-hang`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`, `Idempotency-Key: 9bfee2b2-51e8-4d8c-bd3f-3bd1349feff6`

Request:

```json
{
  "dong": [
    {
      "ma": "KE-TIVI-MDF-1800",
      "so_luong": 1
    }
  ],
  "ghi_chu": "Ví dụ tài liệu API"
}
```

Response `200`:

```json
{
  "id": 5,
  "ma": "KV261220001",
  "khach_hang_id": null,
  "bao_gia_id": null,
  "nguoi_lap_id": 2,
  "kenh": "QUAY",
  "trang_thai": "CHO_THANH_TOAN",
  "trang_thai_giao": "CHUA_GIAO",
  "tong_tien": 2600000,
  "da_thu": 0,
  "giam_tru": 0,
  "giu_cho_den": "2026-12-20T03:21:16.915790+07:00",
  "can_hoa_don": false,
  "idempotency_key": "9bfee2b2-51e8-4d8c-bd3f-3bd1349feff6",
  "ghi_chu": "Ví dụ tài liệu API",
  "tao_luc": "2026-12-20T02:51:16.908023+07:00",
  "cap_nhat_luc": "2026-12-20T02:51:16.908023+07:00",
  "ten_khach": null,
  "so_dien_thoai": null,
  "ma_so_thue": null,
  "nguoi_lap": "Trần Văn Nam (Anh Nam)",
  "dong": [
    {
      "id": 5,
      "don_hang_id": 5,
      "bien_the_id": 11,
      "bo_san_pham_id": null,
      "mo_ta": "Kệ tivi MDF 1m8 hai ngăn kéo",
      "so_luong": 1,
      "don_gia_ban": 2600000,
      "gia_niem_yet_chup": 2600000,
      "kieu_cong_thuc": null,
      "tham_so": {
        "ma": "KE-TIVI-MDF-1800"
      },
      "thanh_tien": 2600000,
      "dat_rieng": false,
      "da_xuat": false
    }
  ],
  "thanh_toan": [],
  "yeu_cau_duyet": [],
  "hoa_don": null,
  "con_phai_thu": 2600000,
  "vietqr": "00020101021238570010A00000072701270006970436011300110044556670208QRIBFTTA5303704540726000005802VN62150811KV2612200016304573D",
  "tai_khoan_nhan": {
    "ngan_hang_bin": "970436",
    "so_tai_khoan": "0011004455667",
    "chu_tai_khoan": "NGUYEN THI VAN"
  }
}
```

Đơn ở trạng thái `CHO_THANH_TOAN` và đang giữ chỗ hàng tới `giu_cho_den`. Dòng đơn chụp lại giá niêm yết lúc bán (`gia_niem_yet_chup`); `gia_von_chup`, `gia_san_chup` có trong CSDL nhưng không trả cho Thợ.

### 9. Gửi lại đúng request đó (mạng chập chờn, bấm hai lần)

`POST /api/don-hang`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`, `Idempotency-Key: 9bfee2b2-51e8-4d8c-bd3f-3bd1349feff6`

Request:

```json
{
  "dong": [
    {
      "ma": "KE-TIVI-MDF-1800",
      "so_luong": 1
    }
  ],
  "ghi_chu": "Ví dụ tài liệu API"
}
```

Response `200`:

```json
{
  "id": 5,
  "ma": "KV261220001",
  "trang_thai": "CHO_THANH_TOAN",
  "tong_tien": 2600000,
  "trung_lap": true,
  "…": "lược 24 trường khác của response thật"
}
```

Cùng `id` = 5 với lần 1 và `trung_lap: true`: không sinh đơn thứ hai, không giữ chỗ thêm hàng (khóa advisory theo key + cột `idempotency_key` UNIQUE).

### 10. Tạo đơn chưa đăng nhập

`POST /api/don-hang`

Request:

```json
{
  "dong": [
    {
      "ma": "KE-TIVI-MDF-1800",
      "so_luong": 1
    }
  ],
  "ghi_chu": "Ví dụ tài liệu API"
}
```

Response `401`:

```json
{
  "loi": "CHUA_DANG_NHAP",
  "thong_bao": "Cần đăng nhập",
  "chi_tiet": null
}
```

### 11. Tạo đơn với số lượng 0 (vi phạm `so_luong > 0`)

`POST /api/don-hang`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`

Request:

```json
{
  "dong": [
    {
      "ma": "KE-TIVI-MDF-1800",
      "so_luong": 0
    }
  ]
}
```

Response `422`:

```json
{
  "loi": "DU_LIEU_KHONG_HOP_LE",
  "thong_bao": "Dữ liệu gửi lên không hợp lệ",
  "chi_tiet": [
    {
      "truong": "body.dong.0.so_luong",
      "loi": "Input should be greater than 0"
    }
  ]
}
```

### 12. Tạo đơn vượt tồn khả dụng

`POST /api/don-hang`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`

Request:

```json
{
  "dong": [
    {
      "ma": "KE-TIVI-MDF-1800",
      "so_luong": 9999
    }
  ]
}
```

Response `409`:

```json
{
  "loi": "KHONG_DU_TON",
  "thong_bao": "Không đủ tồn khả dụng để giữ chỗ",
  "chi_tiet": [
    {
      "bien_the_id": 11,
      "can": 9999,
      "kha_dung": 7,
      "ma_noi_bo": "KE-TIVI-MDF-1800"
    }
  ]
}
```

Không có đơn nào được tạo: lỗi nghiệp vụ làm cả giao dịch ROLLBACK.

### 13. Thợ xem công nợ (chỉ Chủ được xem)

`GET /api/cong-no`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`

Response `403`:

```json
{
  "loi": "KHONG_DU_QUYEN",
  "thong_bao": "Bạn không có quyền thực hiện thao tác này",
  "chi_tiet": null
}
```

### 14. Xem đơn không tồn tại

`GET /api/don-hang/999999999`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`

Response `404`:

```json
{
  "loi": "KHONG_TIM_THAY",
  "thong_bao": "Không tìm thấy đơn hàng",
  "chi_tiet": null
}
```

### 15. Webhook tiền về với chữ ký sai

`POST /api/webhook/payos`

Request:

```json
{
  "data": {
    "orderCode": 5,
    "amount": 2600000,
    "description": "KV261220001 CK",
    "reference": "FTCC2DB8FC67",
    "transactionDateTime": "2026-12-20 02:51:16"
  },
  "signature": "0000000000000000000000000000000000000000000000000000000000000000"
}
```

Response `400`:

```json
{
  "loi": "WEBHOOK_KHONG_HOP_LE",
  "thong_bao": "Chữ ký webhook không hợp lệ",
  "chi_tiet": null
}
```

### 16. Webhook tiền về, chữ ký đúng

`POST /api/webhook/payos`

Request:

```json
{
  "data": {
    "orderCode": 5,
    "amount": 2600000,
    "description": "KV261220001 CK",
    "reference": "FTCC2DB8FC67",
    "transactionDateTime": "2026-12-20 02:51:16"
  },
  "signature": "5a39b4b04c0b…(HMAC-SHA256, 64 ký tự hex)"
}
```

Response `200`:

```json
{
  "success": true,
  "ket_qua": "DA_KHOP"
}
```

Nội dung chuyển khoản có mã đơn và đủ số tiền, nên đơn được chốt ngay trong cùng giao dịch (`orders.chot_don`: xuất kho, lập phiếu bán hàng, ghi dòng `hoa_don_dt`). Xem ví dụ cuối.

### 17. PayOS gửi lại đúng webhook đó

`POST /api/webhook/payos`

Request:

```json
{
  "data": {
    "orderCode": 5,
    "amount": 2600000,
    "description": "KV261220001 CK",
    "reference": "FTCC2DB8FC67",
    "transactionDateTime": "2026-12-20 02:51:16"
  },
  "signature": "5a39b4b04c0b…(HMAC-SHA256, 64 ký tự hex)"
}
```

Response `200`:

```json
{
  "success": true,
  "ket_qua": "TRUNG_LAP"
}
```

Không ghi nhận tiền hai lần: `giao_dich_nh.ma_bam` UNIQUE + `ON CONFLICT DO NOTHING`.

### 18. Xem lại đơn sau khi tiền về

`GET /api/don-hang/5`

Header: `Authorization: Bearer <token của Thợ (anhnam), đã che>`

Response `200`:

```json
{
  "id": 5,
  "ma": "KV261220001",
  "trang_thai": "DA_THANH_TOAN",
  "trang_thai_giao": "DA_GIAO",
  "tong_tien": 2600000,
  "da_thu": 2600000,
  "con_phai_thu": 0,
  "…": "lược 21 trường khác của response thật"
}
```

Trong phần đã lược của response này: `dong[0].da_xuat` = true, `hoa_don.trang_thai` = `CHUA_CAN` (đơn không yêu cầu hóa đơn nên không gửi sang nhà cung cấp HĐĐT), `len(thanh_toan)` = 1: chỉ một lần thu dù webhook đến hai lần.

