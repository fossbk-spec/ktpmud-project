# Báo Cáo Kiểm Thử v1 (`Test_Report_v1`) — Soccer Booker (`CS-18`, Nhóm `173820_n04`)

> **Ngày lập báo cáo v1:** `2026-11-29` *(Mốc Tuần 13: `198/198` FE tests)*  
> **Cập nhật đối chiếu bản cuối (`16/12/2026` — Tuần 15–16):** Bộ kiểm thử tự động đã được mở rộng liên tục qua các mốc `198` (Tuần 13) → `202` (Tuần 14) → **`221/221` PASS 100% ở bản cuối** (`26` file / **`212` FE tests** + `2` file / **`9` BE tests**, bao gồm test tranh chấp 10 request đồng thời `TC-BOOK-03`, chống IDOR `ownerUserId`, vá OWASP A05 `400 INVALID_ID` và đồng bộ `booking_services`).  
> **Mục tiêu:** Kiểm thử tích hợp toàn bộ luồng người chơi (`CLIENT`), chủ sân (`PITCH_OWNER`), module **Ghép kèo kiểu bảng tin Facebook (`/#/match`)**, rà soát logic hệ thống và chuẩn bị cho mốc nộp **Tuần 13 (`30/11/2026`)** đến **bản cuối (`20/12/2026`)**.  
> **Người thực hiện (Mã thành viên):** `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3` (tuân thủ Zero PII/PHI).

---

## 1. Phạm vi & Phương pháp kiểm thử

- **Môi trường:** React 19 + TypeScript + Vite 8 (`VITE_USE_MOCK_DB=true`), Vitest `4.1.9`, `@testing-library/react`, `localMockAdapter` (`localStorage` engine).
- **Lệnh kiểm thử tự động duy nhất (1 lệnh):**
  ```bash
  cd submissions/dat_san_bong_da_173820_n04/src/frontend
  npm test
  ```
- **Lệnh kiểm tra biên dịch & đóng gói production:**
  ```bash
  npm run build   # tsc -b && vite build
  ```

---

## 2. Kết quả kiểm thử tự động (Automated Test Summary)

| Nhóm kiểm thử | Số file | Số test case | Kết quả | Thời gian |
|---|---:|---:|:---:|---:|
| Tầng API giả lập & vòng đời dữ liệu (`localMockAdapter`, `bookingLifecycle`, `matchPosts`) | 3 | 13 | ✅ 13/13 Pass | ~0.07s |
| Giao diện tích hợp theo trang (`CheckoutAndProfile`, `AdminFlows`, `MatchFeed`, `CreateMatchModal`) | 4 | 14 | ✅ 14/14 Pass | ~10.29s |
| Components đặt sân, xác thực & tìm sân (`LoginForm`, `RegisterForm`, `SlotCard`, `BookingConfirmModal`, `SelectedSlotsBar`, `VenueCard`) | 6 | 44 | ✅ 44/44 Pass | ~8.30s |
| Hooks, Schemas & Business Utils (`booking.utils`, `statistics.utils`, `pitchManagement.*`, `team.utils`, `matchmaking.utils`, `security.schema`, `notification.schema`, `useSlotSelection`) | 10 | 127 | ✅ 127/127 Pass | ~0.12s |
| **Tổng cộng** | **23** | **198** | **✅ 198/198 Pass (100%)** | **23.72s** |

- **TypeScript + Vite Production Build (`npm run build`):** ✅ Pass (`0` lỗi biên dịch, `2965 modules transformed`).

---

## 3. Chi tiết các kịch bản kiểm thử tích hợp trọng tâm

### 3.1. Luồng Đặt sân, Giữ chỗ 4h, Hủy & Đổi lịch (`bookingLifecycle.test.ts`, `CheckoutAndProfile.test.tsx`)
- Tìm kiếm cụm sân Hà Nội không dấu, lọc theo quận/huyện, kiểm tra `GET /player/venues/1/availability` trả về đủ `6` khung giờ (`06:00–22:00`).
- Tạo đơn đặt sân giữ chỗ 4 giờ (`WAITING_FOR_DEPOSIT`), kiểm tra chặn trùng slot trả về HTTP `409`.
- Giả lập trôi qua hơn 4 giờ (`vi.useFakeTimers()`) → xác nhận `expireHoldsInPlace` tự động chuyển đơn sang `EXPIRED` và giải phóng slot để người khác đặt lại thành công.
- Đổi lịch (`PATCH /player/bookings/:id/reschedule`) có kiểm tra xung đột slot mới (`409` nếu trùng, `200` nếu trống); hủy đơn (`CANCELLED`) giải phóng slot ngay.
- Trang `CheckoutPage` hiển thị đầy đủ thông tin ngân hàng, đếm ngược 4 giờ, khóa nút báo cọc khi hết hạn và gọi `POST /bookings/:id/deposit-reports` thành công.
- Trang `ProfilePage` hiển thị hồ sơ, cập nhật tên/SĐT, hiển thị lịch sử đặt sân và hủy đơn đang chờ cọc.

### 3.2. Luồng Chủ sân duyệt cọc, Chốt hóa đơn, Lịch sân & Thống kê (`AdminFlows.test.tsx`, `bookingLifecycle.test.ts`)
- Báo cáo chuyển khoản cọc tạo thông báo (`DEPOSIT_REPORTED`) và ghi `activityLogs`.
- Chủ sân duyệt đơn (`CONFIRMED`), từ chối đơn (`REJECTED` + giữ đúng `depositReportStatus: "REJECTED"` + gửi thông báo `DEPOSIT_REJECTED` cho khách), chốt hóa đơn kèm dịch vụ (`COMPLETED`).
- Kiểm tra `/admin/dashboard/stats` cộng dồn đúng doanh thu và số đơn hủy.
- `OrdersPage` & `FieldSchedulePage`: hiển thị bảng đơn, xác nhận đơn, chốt hóa đơn trong modal, đổi ngày & đổi cụm sân trên lưới lịch 6 khung giờ.

### 3.3. Module Ghép kèo kiểu bài đăng Facebook (`matchPosts.test.ts`, `MatchFeed.test.tsx`)
- Seed sẵn 6 bài đăng mẫu Hà Nội dùng 100% dữ liệu & SĐT synthetic (`0900000101`–`0900000106`), có migration an toàn cho `localStorage` cũ.
- Đăng bài tìm kèo mới không cần tạo Team, validate SĐT Việt Nam (`^0[35789]\d{8}$`), hỗ trợ chọn loại sân (`5v5`, `7v7`, `11v11`), cụm sân Hà Nội/tự nhập, ngày & khung giờ, trình độ, cách chia tiền sau trận (`50/50`, `60/40`, `70/30`, `Thua trả`, `Thỏa thuận`), trạng thái đã đặt sân hay chưa.
- Tìm kiếm không dấu, bình luận nhận kèo ngay dưới bài đăng (tạo thông báo cho tác giả), phân quyền chỉ tác giả bài viết được đổi trạng thái (`OPEN` / `MATCHED` / `CLOSED`) hoặc xóa bài (`403` với người khác).

---

## 4. Các lỗi / điểm chưa hợp lý đã phát hiện khi Audit & Cách khắc phục

| STT | Mức độ | Vấn đề phát hiện | Trạng thái & Cách xử lý |
|:---:|---|---|---|
| 1 | Nghiêm trọng | `PitchManagementTab` truyền `Number("all")` = `NaN` vào `ServiceManagementPanel`, gây crash `.map is not a function` | ✅ **Đã sửa:** Kiểm tra `Number.isFinite(Number(selectedVenueId))` trước khi render `ServiceManagementPanel`. |
| 2 | Nghiêm trọng | `PATCH /admin/bookings/:id/status` gộp `REJECTED` thành `CANCELLED` và không tạo thông báo từ chối | ✅ **Đã sửa:** Giữ nguyên trạng thái `REJECTED`, cập nhật `depositReportStatus: "REJECTED"` và tạo notification cho khách. |
| 3 | Nghiêm trọng | `POST /player/bookings/recurring` và `POST /wallet/top-up` rơi vào fallback `{}` trong `localMockAdapter.ts` | ✅ **Đã sửa:** Bổ sung đầy đủ handler tạo đơn định kỳ (kèm `skippedOccurrences`) và nạp tiền ví (`walletBalance`). |
| 4 | Nghiêm trọng | `GET /player/venues/:id/services` luôn trả `[]`, `PUT/DELETE /admin/services/:id` chưa xử lý, `GET /admin/venues/:id/services` lộ dịch vụ sân 1 | ✅ **Đã sửa:** Trả đúng dịch vụ theo `venueId`, cộng tiền dịch vụ khi đặt sân và thêm `PUT/DELETE /admin/services/:id`. |
| 5 | Trung bình | `CheckoutPage` vẫn cho bấm báo cọc sau khi hết hạn 4h; `useBookingFieldFlow` không sort các ca chọn theo giờ tăng dần | ✅ **Đã sửa:** Disable nút khi hết hạn giữ chỗ và sắp xếp `selectedSlots` theo `startTime`. |
| 6 | Trung bình | `PlayerNavBar` thiếu menu mobile (`< 1024px`); `ProfilePage` khi chưa đăng nhập chỉ hiện text lỗi không có nút chuyển hướng | ✅ **Đã sửa:** Bổ sung menu di động và nút `"Đăng nhập ngay"` trên `ProfilePage`. |
| 7 | Trung bình | Module Ghép kèo cũ yêu cầu tạo Team & chờ Admin duyệt gây bất tiện cho khách đá phủi | ✅ **Đã sửa:** Thiết kế lại `/#/match` theo kiểu bảng tin Facebook đăng tin nhanh. |

---

## 5. Điểm tồn đọng có chủ đích (Giới hạn kiến trúc Zero-DB) & Kế hoạch Tuần 14

- **Lưu trữ cục bộ trên trình duyệt (`localStorage`):** Dữ liệu tạo mới không đồng bộ giữa các máy khác nhau; khi demo đóng vai Khách và Chủ sân cần thao tác trên cùng 1 trình duyệt.
- **Một số hạng mục ghi nhận cho Tuần 14 (`07/12`):**
  - Thêm handler khóa/mở khóa bảo trì slot thủ công trên `FieldSchedulePage` + `localMockAdapter.ts`.
  - Chuẩn hóa filter `timeRange` (`7d`, `30d`, `custom`) trong `/admin/dashboard/stats` và chuẩn hóa múi giờ `yyyy-MM-dd` theo giờ địa phương (`date-fns`).
  - **Bổ sung giao diện Đổi mật khẩu cho Khách hàng (`CLIENT`) trên `ProfilePage.tsx`** (`/#/profile` → tab Bảo mật gọi `PATCH /users/me/password`, hiện mới chỉ có ở `/#/admin/settings` của Chủ sân).
  - **Cải thiện UX tách vai trò `PITCH_OWNER` khi đặt sân & nút `"Chuyển sau (Giữ 4h)"`:** Đổi nhãn rõ nghĩa hơn (vd `"Thanh toán sau (Giữ 4h)"`), hiển thị cảnh báo/badge rõ khi đang đăng nhập vai `PITCH_OWNER` mà thao tác ở trang Player (`/#/booking`, `/#/checkout`, `/#/profile`) để tránh nhầm tưởng bị tự chuyển tài khoản, và thêm đường dẫn chuyển nhanh về `/#/admin` cho Chủ sân.
  - Hoàn thiện báo cáo Bảo mật & Đánh giá AI.
