# Toàn vẹn, hiệu năng và bảo mật dữ liệu — CRE-HINT

Phân tích hai luồng ghi quan trọng nhất: **tiếp nhận + cấp số** và **công bố kết quả + đồng bộ đơn thuốc**. Mã: [`server.js`](../src/backend/server.js), [`database.js`](../src/backend/database.js), [`medications.js`](../src/backend/medications.js).

## 1. Luồng tiếp nhận: `POST /api/visits/{id}/check-in`

Mã: [server.js#L547](../src/backend/server.js#L547)

```
nhân viên y tế ─► check-in
  1. authenticateToken + allowRoles('receptionist')         → 401 / 403
  2. SELECT visit; không có → 404; status ≠ registered → 409
  3. parseVitals(): số hữu hạn, > 0, SpO2 0–100            → 400
  4. bác sĩ phải tồn tại và có role = doctor               → 400
  5. UPDATE visits SET doctor_id, room, status='waiting',
       queue_number = (SELECT COALESCE(MAX(queue_number),0)+1 FROM visits WHERE visit_date = ?)
     WHERE id = ? AND status = 'registered'                 → changes = 0 ⇒ 409
  6. INSERT vitals (visit_id, recorded_by, ...)
  7. 2 thông báo (bệnh nhân, bác sĩ)
```

| Khía cạnh | Cách xử lý | Bằng chứng |
|---|---|---|
| Validation | `parseVitals` ở server (không tin giao diện); CHECK `status` trong CSDL | TC-API-06, TC-07 |
| Truy cập đồng thời | **Trước 19/12:** đọc `MAX(queue_number)+1` rồi mới `UPDATE` ở hai câu riêng → hai quầy có thể cùng đọc một giá trị và cấp trùng số; tiếp nhận hai lần cùng lúc có thể ghi hai bộ sinh hiệu. **Sau:** cấp số trong cùng câu `UPDATE` (SQLite khoá ghi cho cả câu lệnh), điều kiện `status = 'registered'` biến bước 2 thành thao tác "giành quyền" nguyên tử | TC-API-07; [S#L563](../src/backend/server.js#L563) |
| Index | `idx_visits_date_queue (visit_date, queue_number)` phục vụ cả subquery `MAX` lẫn hàng đợi theo ngày | [D#L546](../src/backend/database.js#L546); benchmark ở dưới |
| Phân quyền | Chỉ `receptionist`; bác sĩ chỉ thấy lượt đã chuyển cho mình (`GET /api/visits/queue`) | TC-01 |
| Rủi ro còn lại | Bước 5 và 6 chưa nằm trong một giao dịch: nếu INSERT sinh hiệu lỗi, lượt khám đã sang `waiting` mà không có sinh hiệu. Chưa có `UNIQUE(visit_date, queue_number)` vì CSDL production có thể đã có số trùng từ trước | Backlog B-05 |

## 2. Luồng công bố: `POST /api/visits/{id}/publish`

Mã: [server.js#L506](../src/backend/server.js#L506), [medications.js#L70](../src/backend/medications.js#L70), giao dịch [database.js#L34](../src/backend/database.js#L34)

Một lần công bố ghi vào 4 bảng: `visits` (trạng thái), `visit_versions` (bản chụp), `patient_medications` (dừng phác đồ cũ, thêm phác đồ mới), `medication_doses` (chuyển liều đã đánh dấu hôm nay sang thuốc mới nếu trùng). Trước 19/12 các lệnh chạy rời: lỗi giữa chừng có thể để lại kết quả đã công bố nhưng bệnh nhân **không còn thuốc nào đang dùng** (phác đồ cũ đã dừng, phác đồ mới chưa thêm).

Từ PR #2, toàn bộ chạy trong `db.transaction(...)` (`client.transaction('write')` của libSQL): lỗi ở bất kỳ câu nào → `ROLLBACK`. Thông báo cho bệnh nhân được gửi **sau** khi commit. Kiểm chứng: `TC-API-11` ép lỗi sau một lệnh ghi và xác nhận số phiên bản không đổi; `TC-API-08` kiểm tra luồng thành công.

Ghi liều thuốc idempotent: `UNIQUE(medication_id, dose_date, slot)` + `INSERT ... ON CONFLICT DO UPDATE`; bấm hai lần không tạo hai bản ghi ([M#L179](../src/backend/medications.js#L179)).

## 3. Hiệu năng

| Đo | Kết quả | Nguồn |
|---|---|---|
| Query plan hàng đợi | `SEARCH visits USING INDEX idx_visits_date_queue (visit_date=?)`; bỏ index thành `SCAN visits` + `USE TEMP B-TREE FOR ORDER BY` | `npm run bench` |
| Thời gian truy vấn hàng đợi | 20.000 lượt: 0,2 ms có index / 1,4 ms không index; 100.000 lượt: 0,17 ms / 6,9 ms | [TEST_REPORT.md §4](TEST_REPORT.md#4-benchmark-truy-vấn-hàng-đợi) |
| HTTP cục bộ p95 | hàng đợi 4,5 ms, danh sách bệnh nhân 6,6 ms | `scripts/bench-api.js` |
| Điểm nghẽn đã biết | `GET /api/patients` gọi `medicationReport` cho **từng** bệnh nhân (N+1 truy vấn); `visitDetails` đếm người phía trước cho từng lượt | Backlog B-08 |

Index thêm ngày 19/12: `idx_visits_date_queue`, `idx_visits_patient`, `idx_vitals_user`, `idx_vitals_visit`, `idx_notifications_user`, `idx_visit_versions_visit`, `idx_patient_meds_patient` ([D#L546](../src/backend/database.js#L546)). Tạo bằng `CREATE INDEX IF NOT EXISTS` nên chạy an toàn trên CSDL production đang có dữ liệu.

## 4. Bảo mật và phân quyền

| Lớp | Cơ chế | Trạng thái |
|---|---|---|
| Mật khẩu | bcrypt 10 vòng; không lưu bản rõ; không có mật khẩu cố định trong mã nguồn (seed dùng `SEED_PASSWORD`) | ✅ |
| Phiên | JWT HS256, 12 giờ; server từ chối chạy production khi thiếu `JWT_SECRET`; Render sinh tự động | ✅ |
| Phân quyền vai trò | `allowRoles(...)` trên mọi route trừ health, register, login | ✅ (BUG-04 đã sửa) |
| Quyền sở hữu dữ liệu | Bệnh nhân: sinh hiệu, hồ sơ, lượt khám, thuốc, thông báo chỉ của mình (điều kiện `user_id/patient_id = req.user.id`) | ✅ TC-API-04, 05, 10 |
| Privacy Gate | Kết quả nháp trả `null` cho bệnh nhân | ✅ TC-API-08 |
| SQL injection | Mọi truy vấn tham số hoá `?`; chỗ ghép chuỗi duy nhất (`PUT /api/lab-orders/:id`) chỉ ghép tên cột cố định | ✅ |
| Bí mật | `.env` trong `.gitignore`; Turso token và JWT secret là biến môi trường Render | ✅ |
| Còn thiếu | Tự đăng ký vai trò bác sĩ; bác sĩ thao tác mọi lượt khám; CORS mở `*`; chưa rate limit; chưa có nhật ký truy cập hồ sơ | ⬜ Backlog B-01, B-02, B-06 |

## 5. Sao lưu và khôi phục

| Môi trường | Phương án | Đã thử khôi phục? |
|---|---|---|
| Production (Turso) | Dựa vào tính năng khôi phục theo thời điểm của Turso (tạo CSDL mới từ một thời điểm trước; thời gian lưu tuỳ gói dịch vụ). Bản demo không có dữ liệu thật nên nhóm chấp nhận mức này | **Chưa** |
| Cục bộ | Tệp `cre_hint.db`: sao chép tệp khi server dừng; `npm run seed` dựng lại dữ liệu mẫu | Có (seed chạy lại nhiều lần) |
| Logic | `visit_versions` cho phép khôi phục nội dung kết luận bị sửa nhầm ngay trong ứng dụng | Có (TC-05) |

Rủi ro mất dữ liệu đã nhận diện: `ON DELETE CASCADE` từ `users` xoá toàn bộ lịch sử y tế; chưa có xoá mềm (xem [ERD.md](ERD.md)). Kế hoạch: diễn tập khôi phục Turso một lần và ghi lại thời gian (backlog B-09).
