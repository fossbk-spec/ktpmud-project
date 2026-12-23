# Thử luồng giao diện trên hai kích thước màn hình

Ngày 19/12/2026 · Edge 159.0.4402.55 · Playwright · Asia/Ho_Chi_Minh · dữ liệu giả. Tại 390 × 844 bật cảm ứng và thử vai trò phó quản trị. Tại 1366 × 880 thử quản trị viên. Cả hai cấu hình đều thử khách chưa đăng nhập. Đây là hai cửa sổ trình duyệt trên máy tính.

| Điểm kiểm tra | 390 × 844 | 1366 × 880 |
|---|---|---|
| Trang chủ trước khi mở hộp thoại | [Mở ảnh](screenshots/Home_390.png) | [Mở ảnh](screenshots/Home_1366.png) |
| Mốc 09:00 đã đủ chỗ | [Mở ảnh](screenshots/Full_slot_390.png) | [Mở ảnh](screenshots/Full_slot_1366.png) |
| Mốc vừa chọn không còn chỗ khi gửi | [Mở ảnh](screenshots/Slot_race_390.png) | [Mở ảnh](screenshots/Slot_race_1366.png) |
| Gửi lại với mốc còn trống | [Mở ảnh](screenshots/Booking_success_390.png) | [Mở ảnh](screenshots/Booking_success_1366.png) |
| Dịch vụ được chọn ở bảng giá | [Mở ảnh](screenshots/Selected_390.png) | [Mở ảnh](screenshots/Selected_1366.png) |
| Lựa chọn được chuyển sang hộp thoại | [Mở ảnh](screenshots/Price_modal_390.png) | [Mở ảnh](screenshots/Price_modal_1366.png) |
| Thao tác ghi vắng khi đủ 25 phút | [Mở ảnh](screenshots/No_show_390.png) | [Mở ảnh](screenshots/No_show_1366.png) |
| Sau khi nhân sự xác nhận | [Mở ảnh](screenshots/Marked_390.png) | [Mở ảnh](screenshots/Marked_1366.png) |

[Nhật ký](screenshots/ui_results.txt) ghi ba chuỗi thao tác ở mỗi kích thước. Trang chính cho đặt khi chưa biết dịch vụ. Khi nhận SLOT_FULL, khách còn họ tên đã nhập và có thể đổi giờ. Trên bảng giá, khách có thể mang theo một lựa chọn. Ở màn hình nhân sự, nút ghi vắng chỉ khả dụng khi đủ 25 phút. Xem [KT17–20](Test_Report_v1.md).

## Tái lập

Dùng bản sao sạch, Node 24, Edge và PowerShell. Mở một phiên riêng từ thư mục src. Các biến tạm chỉ dùng cho bản build mô phỏng này. Đóng phiên sau khi chạy và không triển khai thư mục dist vừa tạo. [Kịch bản](screenshots/verify_ui.cjs) chặn service worker và thay API từ trong trình duyệt.

```powershell
npm ci
$tools = Join-Path $env:TEMP ("n11-ui-" + [guid]::NewGuid())
npm install --prefix $tools playwright
$env:NODE_PATH = Join-Path $tools 'node_modules'
$env:N11_SHOTS = Join-Path $tools 'shots'
$env:VITE_SUPABASE_URL = 'https://n11.example.invalid'
$env:VITE_SUPABASE_ANON_KEY = 'mock'
npm run build
node ../report/screenshots/verify_ui.cjs
```

Xem ảnh mới trong thư mục N11_SHOTS. Không dùng kết quả này để kết luận về dữ liệu lưu thật, thông báo nền trên điện thoại, khả năng tiếp cận hoặc trải nghiệm của người dùng phòng khám.
