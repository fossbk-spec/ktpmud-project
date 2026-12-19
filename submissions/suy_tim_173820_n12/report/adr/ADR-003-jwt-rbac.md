# ADR-003: JWT 12 giờ + RBAC bằng middleware `allowRoles`

- **Trạng thái:** Chấp nhận · **Ngày:** Tuần 8

## Quyết định
`POST /api/login` trả JWT HS256 chứa `{id, role}`, hết hạn sau 12 giờ (một ca làm việc). Mật khẩu băm bcrypt 10 vòng. Mỗi route khai báo vai trò được phép: `authenticateToken, allowRoles('doctor')`. Bệnh nhân đăng nhập bằng mã BNxxxx, không cần email.

## Phương án đã cân nhắc
- **Session phía server:** thu hồi được ngay, nhưng cần lưu session trong CSDL và xử lý khi Render khởi động lại.
- **JWT (chọn):** không trạng thái, kiểm quyền nhanh; đổi lại không thu hồi token trước hạn.

## Hệ quả
- Kiểm tra quyền sở hữu (bệnh nhân chỉ xem dữ liệu của mình) phải viết thêm trong từng route, ví dụ `GET /api/vitals`, `PUT /api/patients/:userId/profile`, `POST /api/medications/:id/doses` (truy vấn có `AND patient_id = ?`).
- Lỗi đã gặp: `PUT /api/patients/:userId/profile` thiếu middleware nên ai cũng sửa được hồ sơ (BUG-04), sửa ở [CRE-HINT PR #2](https://github.com/truonghoanglong364/CRE-HINT/pull/2), có test hồi quy `TC-API-04`.
- Nợ kỹ thuật: `/api/register` cho tự đăng ký vai trò bác sĩ/nhân viên; bác sĩ thao tác được mọi lượt khám, chưa giới hạn theo bác sĩ phụ trách; chưa rate limit đăng nhập.
