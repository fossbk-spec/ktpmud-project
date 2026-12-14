# Toàn Hùng — cập nhật bổ sung theo “sủa đổi.docx” (3 trang)

## Các thay đổi

1. **Đăng nhập:** thẻ đăng nhập có đường viền trắng; nút **Đăng nhập** màu tím–đen Catppuccin tương ứng nền ngoài. Không thay đổi xác thực.
2. **Vật tư tiêu hao & tồn kho:** đổi đúng phần chữ của checkbox từ “Nhập tồn ban đầu khi bàn giao” thành **“Nhập tồn ban đầu”**. Giữ `name="openingInventory"`, request `openingInventory` và toàn bộ nghiệp vụ nhận tồn.
3. **Tồn theo lô và vị trí:** hai bộ lọc chọn **vị trí** (Tất cả / Kho chính / phòng cụ thể) và **mặt hàng** (Tất cả / tên mặt hàng) dùng được đồng thời; lọc thuần giao diện trên kết quả API `/api/supplies/stocks` đã cấp quyền. Giữ nguyên các cột, hiển thị **“Không có tồn kho phù hợp”** khi rỗng.
4. **Cập nhật giới tính:** frontend chuyển sang `POST /api/users/{id}/gender` để tương thích các client/proxy không hỗ trợ PATCH; backend chấp nhận cả `POST` và `PATCH` trong cùng hàm, giữ kiểm tra quyền cũ và ghi audit. Không thay đổi dữ liệu giới tính cũ hoặc bảng dữ liệu.
5. **Nhân viên VTTBYT — Vật tư tiêu hao:** hiển thị lịch sử **chỉ đọc** toàn phòng khám từ API đã có `GET /api/usage`; lọc kết hợp theo ngày, phòng, ca, mặt hàng và mã lô. Hiển thị ngày, phòng, ca, vật tư/lô, số đã dùng, kiểm kê cuối ca, tồn dự kiến, chênh lệch, người ghi và thời điểm. Nếu rỗng hiện **“Không có lịch sử sử dụng phù hợp”**. Không có nút sửa/xóa/ghi dùng/duyệt. Không yêu cầu thêm endpoint hay thay đổi nghiệp vụ.

## Phân quyền (theo mã nguồn hiện hành)

| Vai trò | Xem lịch sử sử dụng | Ghi mức sử dụng trong ca | Xin sửa sau khóa ca | Duyệt sửa |
|---|---|---|---|---|
| Giám đốc | API đọc toàn cơ sở (quyền hiện có) | Không | Không | Không |
| Trưởng phòng VTTBYT | API đọc toàn cơ sở (quyền hiện có) | Không | Không | Có |
| Nhân viên VTTBYT | Toàn cơ sở, giao diện lọc **chỉ đọc** | Không | Không | Không |
| Nhân viên phòng khám | Dữ liệu phòng được phép/đã ghi | Có, trong ca đang mở & được phân công | Có, sau khóa ca | Không |
| Kế toán | Không được gọi `/api/usage` | Không | Không | Không |
| Kỹ thuật viên | Không được gọi `/api/usage` | Không | Không | Không |

Quyền được chặn tại backend: `GET /api/usage` nhận DIRECTOR, VTTB_HEAD, VTTB_STAFF, CLINIC_STAFF; `POST /api/usage` và `POST /api/usage/corrections` chỉ nhận CLINIC_STAFF; `POST /api/usage/corrections/{id}/decision` chỉ nhận VTTB_HEAD. Các API lịch sử sử dụng không cung cấp CCCD, chi phí hay thông tin người bệnh.

Quyền đổi giới tính giữ nguyên: Giám đốc cập nhật tài khoản của Giám đốc/Kế toán/Trưởng phòng; Trưởng phòng cập nhật tài khoản của Trưởng phòng và các nhân viên thuộc thẩm quyền. Cả `POST` và `PATCH` kiểm tra **cùng quyền**, không tạo đường vượt kiểm soát.

## Các tệp thay đổi

- `frontend/src/style.css` — viền, màu đăng nhập, trình bày bộ lọc.
- `frontend/src/pages/Supplies.jsx` — đổi checkbox, lọc vị trí và mặt hàng.
- `frontend/src/stockFilters.js` — hàm lọc tồn kho thuần dữ liệu.
- `frontend/src/pages/Usage.jsx` — lịch sử chỉ đọc theo vai trò và 5 bộ lọc.
- `frontend/src/usageHistoryFilters.js` — hàm lọc lịch sử thuần dữ liệu.
- `frontend/src/pages/Employees.jsx` — dùng POST khi lưu giới tính.
- `backend/src/main/java/vn/toanhung/medical/AdminController.java` — hai HTTP method cùng một kiểm tra quyền cho giới tính.
- `frontend/tests/viewFilters.test.mjs` — kiểm thử bộ lọc.
- `docs/CAP-NHAT-TIEP-24-11-2026.md` — tài liệu này.

Không có migration SQL. Dữ liệu và quy trình nhập/xuất tồn không thay đổi.

## Chạy và kiểm tra

Dừng server cũ, sao lưu dữ liệu, chạy script cập nhật trong gói. Đăng nhập và thử với tài khoản của từng vai trò. Với frontend mới, nếu trình duyệt còn dùng mã cũ, nhấn **Cmd + Shift + R** để tải lại.

**Lưu ý:** kiểm tra parsing JSX/CSS, test bộ lọc và mô phỏng script không thay thế kiểm thử tích hợp bằng PostgreSQL thực và Spring Boot đang vận hành trên Mac. Đặc biệt cần xác nhận lỗi giới tính gốc đã được khắc phục, vì ảnh chụp chỉ cho thấy HTTP 403, chưa có log backend để truy ra nguyên nhân đầy đủ.
