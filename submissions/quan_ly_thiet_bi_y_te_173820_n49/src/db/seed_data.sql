-- =============================================================================
-- seed_data.sql — Dữ liệu mẫu 100% Synthetic (Zero PII/PHI) cho MEMS (CS-9)
-- Đồng nhất tên bảng tiếng Anh (departments, equipments, ...) & Enum (ACTIVE/MAINTENANCE/BROKEN/LIQUIDATED)
-- Bao gồm 1 bản ghi thiết bị lưu kho trung tâm (department_id = NULL) để kiểm chứng TC_NULL_01.
-- =============================================================================

INSERT INTO departments (id, name, floor_location) VALUES
  (1, 'Chẩn đoán hình ảnh', 'Tầng 1 - Khu A'),
  (2, 'Hồi sức tích cực (ICU)', 'Tầng 3 - Khu B'),
  (3, 'Cấp cứu A9', 'Tầng 1 - Khu C'),
  (4, 'Phẫu thuật - Gây mê', 'Tầng 4 - Khu B')
ON CONFLICT (id) DO NOTHING;

INSERT INTO equipment_categories (id, code, name, maint_cycle_months) VALUES
  (1, 'CAT-US',   'Máy siêu âm 4D', 6),
  (2, 'CAT-ECG',  'Máy đo điện tim 12 kênh', 12),
  (3, 'CAT-SYR',  'Bơm tiêm điện', 6),
  (4, 'CAT-MON',  'Monitor theo dõi bệnh nhân', 6),
  (5, 'CAT-XRAY', 'Máy chụp X-quang kỹ thuật số', 12)
ON CONFLICT (id) DO NOTHING;

-- Tài khoản demo synthetic (password_hash là chuỗi Bcrypt minh họa cục bộ, không dùng mật khẩu thật)
INSERT INTO users (id, username, full_name, email, password_hash, role, department_id, is_active) VALUES
  ('11111111-1111-4111-8111-111111111101', 'admin_demo',  'Quản trị viên MEMS',     'admin.demo@mems.local',  '$2a$12$SyntheticDemoHashOnlyNotForProductionUse0000000000001', 'ADMIN',    NULL, TRUE),
  ('11111111-1111-4111-8111-111111111102', 'tech_demo',   'Kỹ sư Y sinh Demo',      'tech.demo@mems.local',   '$2a$12$SyntheticDemoHashOnlyNotForProductionUse0000000000002', 'KY_THUAT', NULL, TRUE),
  ('11111111-1111-4111-8111-111111111103', 'doctor_demo', 'Bác sĩ Khoa ICU Demo',   'doctor.demo@mems.local', '$2a$12$SyntheticDemoHashOnlyNotForProductionUse0000000000003', 'BAC_SI',   2,    TRUE),
  ('11111111-1111-4111-8111-111111111104', 'locked_demo', 'Tài khoản Tạm khóa',     'locked.demo@mems.local', '$2a$12$SyntheticDemoHashOnlyNotForProductionUse0000000000004', 'BAC_SI',   3,    FALSE)
ON CONFLICT (id) DO NOTHING;

-- Thiết bị mẫu (dùng đúng Enum: ACTIVE, BROKEN, MAINTENANCE, LIQUIDATED; bản ghi #5 có department_id = NULL khớp TC_NULL_01)
INSERT INTO equipments (id, category_id, department_id, name, serial_number, status, purchase_date, warranty_expiry, cost) VALUES
  ('22222222-2222-4222-8222-222222222201', 1, 1,    'Máy siêu âm 4D #01',          'SN-2025-00101', 'ACTIVE',      '2025-01-15', '2027-01-15', 1480000000.00),
  ('22222222-2222-4222-8222-222222222202', 3, 2,    'Bơm tiêm điện #02',           'SN-2025-00102', 'ACTIVE',      '2025-02-20', '2027-02-20',   45000000.00),
  ('22222222-2222-4222-8222-222222222203', 4, 3,    'Monitor theo dõi #01',        'SN-2025-00103', 'BROKEN',      '2025-03-10', '2027-03-10',  185000000.00),
  ('22222222-2222-4222-8222-222222222204', 5, 1,    'Máy X-quang di động DR #01',  'SN-2025-00104', 'MAINTENANCE', '2025-05-05', '2027-05-05', 1120000000.00),
  ('22222222-2222-4222-8222-222222222205', 2, NULL, 'Máy điện tim 12 kênh (Lưu kho)', 'SN-2025-00105', 'ACTIVE',   '2025-06-01', '2027-06-01',   95000000.00)
ON CONFLICT (id) DO NOTHING;

INSERT INTO incidents (id, code, equipment_id, reporter_id, assigned_to, priority, incident_status, description) VALUES
  ('33333333-3333-4333-8333-333333333301', 'INC-2612-001', '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103', '11111111-1111-4111-8111-111111111102', 'CRITICAL', 'PENDING', 'Mất tín hiệu kênh SpO2 và cảnh báo lỗi nguồn pin dự phòng')
ON CONFLICT (id) DO NOTHING;

INSERT INTO consumables (id, name, category, stock, min_threshold, unit, unit_price) VALUES
  ('CS-01', 'Cảm biến SpO2 kẹp ngón người lớn', 'Phụ kiện Monitor', 42, 15, 'Bộ', 1200000.00),
  ('CS-02', 'Bộ dây thở máy dùng 1 lần kháng khuẩn', 'Vật tư ICU', 8, 20, 'Bộ', 850000.00),
  ('CS-04', 'Cảm biến lưu lượng Flow Sensor máy thở', 'Linh kiện Kỹ thuật', 3, 10, 'Cái', 4500000.00)
ON CONFLICT (id) DO NOTHING;
