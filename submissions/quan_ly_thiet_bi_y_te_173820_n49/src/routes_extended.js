// Các phân hệ nghiệp vụ mở rộng cho MEMS (theo quy chế QLTB Bệnh viện)

function genCode(prefix) {
  const now = new Date();
  const ym = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const rnd = String(Math.floor(100 + Math.random() * 900));
  return `${prefix}-${ym}-${rnd}`;
}

async function ensureExtendedSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS equipment_transfers (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      from_dept VARCHAR(180) NOT NULL,
      to_dept VARCHAR(180) NOT NULL,
      reason TEXT NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      created_by VARCHAR(150) NOT NULL,
      approved_by VARCHAR(150) NULL,
      reject_reason TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS equipment_loans (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      borrower_dept VARCHAR(180) NOT NULL,
      borrower_name VARCHAR(150) NOT NULL,
      due_date DATE NULL,
      returned_date DATE NULL,
      reason TEXT NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      created_by VARCHAR(150) NOT NULL,
      approved_by VARCHAR(150) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS equipment_disposals (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      reason TEXT NOT NULL,
      recovered_value DECIMAL(14,3) NOT NULL DEFAULT 0,
      disposal_date DATE NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      created_by VARCHAR(150) NOT NULL,
      approved_by VARCHAR(150) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pm_plans (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      plan_type VARCHAR(10) NOT NULL DEFAULT '01A',
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      cycle_months INT NOT NULL DEFAULT 6,
      next_due_date DATE NULL,
      checklist TEXT NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
      assigned_to VARCHAR(150) NULL,
      result_note TEXT NULL,
      created_by VARCHAR(150) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS warranties (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      provider VARCHAR(180) NOT NULL,
      start_date DATE NULL,
      end_date DATE NULL,
      claim_note TEXT NULL,
      document_ref VARCHAR(120) NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
      created_by VARCHAR(150) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS compliance_records (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      record_type VARCHAR(40) NOT NULL DEFAULT 'CALIBRATION',
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      performed_date DATE NULL,
      expiry_date DATE NULL,
      agency VARCHAR(180) NULL,
      certificate_no VARCHAR(120) NULL,
      result VARCHAR(30) NOT NULL DEFAULT 'PASS',
      note TEXT NULL,
      created_by VARCHAR(150) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS stock_transactions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      tx_type VARCHAR(20) NOT NULL,
      consumable_id VARCHAR(50) NOT NULL,
      consumable_name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL,
      lot_number VARCHAR(80) NULL,
      expiry_date DATE NULL,
      unit_price DECIMAL(14,3) NOT NULL DEFAULT 0,
      warehouse VARCHAR(120) NULL,
      reason TEXT NULL,
      created_by VARCHAR(150) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS procurement_requests (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      item_type VARCHAR(30) NOT NULL DEFAULT 'EQUIPMENT',
      item_name VARCHAR(255) NOT NULL,
      dept VARCHAR(180) NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      estimated_cost DECIMAL(14,3) NOT NULL DEFAULT 0,
      reason TEXT NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
      created_by VARCHAR(150) NOT NULL,
      approved_by VARCHAR(150) NULL,
      reject_reason TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS inventory_audits (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(40) NOT NULL UNIQUE,
      audit_type VARCHAR(30) NOT NULL DEFAULT 'EQUIPMENT',
      title VARCHAR(255) NOT NULL,
      dept VARCHAR(180) NOT NULL DEFAULT 'ALL',
      status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS',
      items_json LONGTEXT NOT NULL,
      created_by VARCHAR(150) NOT NULL,
      completed_at TIMESTAMP NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS partners (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      partner_type VARCHAR(40) NOT NULL DEFAULT 'SUPPLIER',
      phone VARCHAR(50) NULL,
      email VARCHAR(120) NULL,
      address VARCHAR(255) NULL,
      note TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  // Khởi tạo vài đối tác mẫu nếu bảng partners trống
  const [[pCnt]] = await pool.query('SELECT COUNT(*) AS cnt FROM partners');
  if (pCnt.cnt === 0) {
    await pool.query(
      `INSERT INTO partners (name, partner_type, phone, email, address, note) VALUES
       ('Siemens Healthineers Việt Nam', 'SUPPLIER', '1800-588-810', 'service.vn@siemens-healthineers.com', 'Hà Nội / TP.HCM', 'Nhà cung cấp & bảo trì MRI/CT'),
       ('Viện Trang Thiết Bị và Công Trình Y Tế', 'CALIBRATION', '024-3822-6359', 'kiemdinh@nimec.gov.vn', '40 Phương Mai, Đống Đa, Hà Nội', 'Đơn vị kiểm định & kiểm xạ chuẩn Bộ Y tế'),
       ('GE HealthCare Việt Nam', 'MAINTENANCE', '024-3936-1122', 'support.vn@gehealthcare.com', 'Hoàn Kiếm, Hà Nội', 'Bảo hành & bảo trì máy gây mê, siêu âm, CT')`
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cold_rooms (
      id VARCHAR(40) NOT NULL PRIMARY KEY,
      name VARCHAR(180) NOT NULL,
      location VARCHAR(180) NOT NULL,
      min_temp DECIMAL(5,1) NOT NULL DEFAULT 2.0,
      max_temp DECIMAL(5,1) NOT NULL DEFAULT 8.0,
      current_temp DECIMAL(5,1) NOT NULL DEFAULT 4.0,
      current_humidity INT NOT NULL DEFAULT 45,
      status VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
      updated_by VARCHAR(150) NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cold_room_items (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      room_id VARCHAR(40) NOT NULL,
      item_name VARCHAR(255) NOT NULL,
      category VARCHAR(120) NOT NULL,
      lot_number VARCHAR(80) NULL,
      quantity INT NOT NULL DEFAULT 0,
      unit VARCHAR(40) NOT NULL DEFAULT 'Hộp',
      expiry_date DATE NULL,
      stored_by VARCHAR(150) NULL,
      note TEXT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cold_room_logs (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      room_id VARCHAR(40) NOT NULL,
      room_name VARCHAR(180) NOT NULL,
      temp DECIMAL(5,1) NOT NULL,
      humidity INT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
      note TEXT NULL,
      recorded_by VARCHAR(150) NOT NULL,
      recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  const [[crCnt]] = await pool.query('SELECT COUNT(*) AS cnt FROM cold_rooms');
  if (crCnt.cnt === 0) {
    await pool.query(
      `INSERT INTO cold_rooms (id, name, location, min_temp, max_temp, current_temp, current_humidity, status, updated_by) VALUES
       ('KL-VAC-01', 'Kho Lạnh Vắc-xin & Sinh Phẩm', 'Khoa Dược - Tầng 1', 2.0, 8.0, 4.2, 46, 'NORMAL', 'Hệ thống MEMS'),
       ('KL-BLOOD-02', 'Tủ Âm Sâu Huyết Tương & Chế Phẩm Máu', 'Ngân hàng Máu - Tầng 2', -25.0, -18.0, -21.5, 38, 'NORMAL', 'Hệ thống MEMS'),
       ('KL-LAB-03', 'Kho Lạnh Hóa Chất Xét Nghiệm', 'Khoa Xét nghiệm Trung tâm', 2.0, 8.0, 4.8, 44, 'NORMAL', 'Hệ thống MEMS'),
       ('PM-MRI-04', 'Phòng Máy MRI 3.0T & Buồng Lạnh Helium', 'Khoa Chẩn đoán hình ảnh', 18.0, 22.0, 19.6, 48, 'NORMAL', 'Hệ thống MEMS')`
    );

    await pool.query(
      `INSERT INTO cold_room_items (room_id, item_name, category, lot_number, quantity, unit, expiry_date, stored_by, note) VALUES
       ('KL-VAC-01', 'Vắc-xin Viêm gan B (Engerix-B)', 'Vắc-xin', 'LOT-HBV-2610', 120, 'Liều', '2027-08-15', 'Khoa Dược', 'Bảo quản ngăn 1 - chuẩn GSP'),
       ('KL-VAC-01', 'Huyết thanh kháng uốn ván SAT 1500UI', 'Sinh phẩm', 'LOT-SAT-2609', 85, 'Ống', '2027-03-20', 'Khoa Dược', 'Dự trữ Cấp cứu A9'),
       ('KL-BLOOD-02', 'Huyết tương tươi đông lạnh (FFP) nhóm O', 'Chế phẩm máu', 'BP-2612-001', 34, 'Đơn vị', '2027-06-30', 'Ngân hàng Máu', 'Khay A1 - âm sâu -20°C'),
       ('KL-BLOOD-02', 'Tủa lạnh yếu tố VIII (Cryoprecipitate)', 'Chế phẩm máu', 'BP-2612-014', 18, 'Túi', '2027-05-10', 'Ngân hàng Máu', 'Khay B2'),
       ('KL-LAB-03', 'Hóa chất sinh hóa Roche Cobas c503 (ALT/AST)', 'Hóa chất XN', 'RC-88210', 26, 'Hộp', '2027-02-28', 'Khoa Xét nghiệm', 'Dùng cho máy EQ-2026-007'),
       ('KL-LAB-03', 'Thuốc thử miễn dịch Troponin T hs', 'Hóa chất XN', 'RC-90145', 14, 'Hộp', '2027-01-25', 'Khoa Xét nghiệm', 'Sắp đến hạn dùng - ưu tiên xuất trước'),
       ('PM-MRI-04', 'Bình khí Helium lỏng dự phòng 98.4%', 'Vật tư đặc biệt', 'HE-MRI-01', 2, 'Bình', '2028-12-31', 'Tổ Kỹ thuật Y sinh', 'Kiểm tra áp suất hàng tuần')`
    );
  }
}

async function getExtendedState(pool, user) {
  const canViewCosts = user?.role === 'DIRECTOR';

  const [transfers] = await pool.query('SELECT * FROM equipment_transfers ORDER BY id DESC LIMIT 200');
  const [loans] = await pool.query('SELECT * FROM equipment_loans ORDER BY id DESC LIMIT 200');
  const [disposals] = await pool.query('SELECT * FROM equipment_disposals ORDER BY id DESC LIMIT 200');
  const [pmPlans] = await pool.query('SELECT * FROM pm_plans ORDER BY next_due_date ASC, id DESC LIMIT 200');
  const [warranties] = await pool.query('SELECT * FROM warranties ORDER BY end_date ASC, id DESC LIMIT 200');
  const [compliance] = await pool.query('SELECT * FROM compliance_records ORDER BY expiry_date ASC, id DESC LIMIT 200');
  const [stockTx] = await pool.query('SELECT * FROM stock_transactions ORDER BY id DESC LIMIT 200');
  const [procurements] = await pool.query('SELECT * FROM procurement_requests ORDER BY id DESC LIMIT 200');
  const [audits] = await pool.query('SELECT * FROM inventory_audits ORDER BY id DESC LIMIT 50');
  const [partners] = await pool.query('SELECT * FROM partners ORDER BY id DESC LIMIT 200');
  const [coldRooms] = await pool.query('SELECT * FROM cold_rooms ORDER BY id ASC');
  const [coldRoomItems] = await pool.query('SELECT * FROM cold_room_items ORDER BY expiry_date ASC, id DESC LIMIT 500');
  const [coldRoomLogs] = await pool.query('SELECT * FROM cold_room_logs ORDER BY id DESC LIMIT 100');

  return {
    transfers: transfers.map(r => ({
      id: r.id, code: r.code, eqId: r.eq_id, eqName: r.eq_name,
      fromDept: r.from_dept, toDept: r.to_dept, reason: r.reason, status: r.status,
      createdBy: r.created_by, approvedBy: r.approved_by, rejectReason: r.reject_reason, createdAt: r.created_at
    })),
    loans: loans.map(r => ({
      id: r.id, code: r.code, eqId: r.eq_id, eqName: r.eq_name,
      borrowerDept: r.borrower_dept, borrowerName: r.borrower_name,
      dueDate: r.due_date || '', returnedDate: r.returned_date || '',
      reason: r.reason, status: r.status, createdBy: r.created_by, approvedBy: r.approved_by, createdAt: r.created_at
    })),
    disposals: disposals.map(r => ({
      id: r.id, code: r.code, eqId: r.eq_id, eqName: r.eq_name, reason: r.reason,
      recoveredValue: canViewCosts ? Number(r.recovered_value) : null,
      disposalDate: r.disposal_date || '', status: r.status,
      createdBy: r.created_by, approvedBy: r.approved_by, createdAt: r.created_at
    })),
    pmPlans: pmPlans.map(r => ({
      id: r.id, code: r.code, planType: r.plan_type, eqId: r.eq_id, eqName: r.eq_name,
      cycleMonths: Number(r.cycle_months), nextDueDate: r.next_due_date || '',
      checklist: r.checklist, status: r.status, assignedTo: r.assigned_to || '',
      resultNote: r.result_note || '', createdBy: r.created_by, createdAt: r.created_at
    })),
    warranties: warranties.map(r => ({
      id: r.id, eqId: r.eq_id, eqName: r.eq_name, provider: r.provider,
      startDate: r.start_date || '', endDate: r.end_date || '',
      claimNote: r.claim_note || '', documentRef: r.document_ref || '',
      status: r.status, createdBy: r.created_by, createdAt: r.created_at
    })),
    compliance: compliance.map(r => ({
      id: r.id, recordType: r.record_type, eqId: r.eq_id, eqName: r.eq_name,
      performedDate: r.performed_date || '', expiryDate: r.expiry_date || '',
      agency: r.agency || '', certificateNo: r.certificate_no || '',
      result: r.result, note: r.note || '', createdBy: r.created_by, createdAt: r.created_at
    })),
    stockTx: stockTx.map(r => ({
      id: r.id, code: r.code, txType: r.tx_type, consumableId: r.consumable_id,
      consumableName: r.consumable_name, quantity: Number(r.quantity),
      lotNumber: r.lot_number || '', expiryDate: r.expiry_date || '',
      unitPrice: canViewCosts ? Number(r.unit_price) : null,
      warehouse: r.warehouse || '', reason: r.reason || '',
      createdBy: r.created_by, createdAt: r.created_at
    })),
    procurements: procurements.map(r => ({
      id: r.id, code: r.code, itemType: r.item_type, itemName: r.item_name,
      dept: r.dept, quantity: Number(r.quantity),
      estimatedCost: canViewCosts ? Number(r.estimated_cost) : null,
      reason: r.reason, status: r.status, createdBy: r.created_by,
      approvedBy: r.approved_by, rejectReason: r.reject_reason, createdAt: r.created_at
    })),
    audits: audits.map(r => {
      let items = [];
      try { items = JSON.parse(r.items_json || '[]'); } catch {}
      return {
        id: r.id, code: r.code, auditType: r.audit_type, title: r.title,
        dept: r.dept, status: r.status, items, createdBy: r.created_by,
        completedAt: r.completed_at, createdAt: r.created_at
      };
    }),
    partners: partners.map(r => ({
      id: r.id, name: r.name, partnerType: r.partner_type, phone: r.phone || '',
      email: r.email || '', address: r.address || '', note: r.note || ''
    })),
    coldRooms: coldRooms.map(r => ({
      id: r.id, name: r.name, location: r.location,
      minTemp: Number(r.min_temp), maxTemp: Number(r.max_temp),
      currentTemp: Number(r.current_temp), currentHumidity: Number(r.current_humidity),
      status: r.status, updatedBy: r.updated_by || '', updatedAt: r.updated_at
    })),
    coldRoomItems: coldRoomItems.map(r => ({
      id: r.id, roomId: r.room_id, itemName: r.item_name, category: r.category,
      lotNumber: r.lot_number || '', quantity: Number(r.quantity), unit: r.unit,
      expiryDate: r.expiry_date || '', storedBy: r.stored_by || '', note: r.note || ''
    })),
    coldRoomLogs: coldRoomLogs.map(r => ({
      id: r.id, roomId: r.room_id, roomName: r.room_name,
      temp: Number(r.temp), humidity: Number(r.humidity), status: r.status,
      note: r.note || '', recordedBy: r.recorded_by, recordedAt: r.recorded_at
    }))
  };
}

function registerExtendedRoutes(app, deps) {
  const { pool, requireAuth, requireRole, addActivityLog, broadcastStateChanged, getState, validDateOrNull, numberOr } = deps;

  // ==========================================
  // 1. PROFILE CÁ NHÂN
  // ==========================================
  app.put('/api/auth/profile', requireAuth, async (req, res, next) => {
    try {
      const displayName = String(req.body.displayName || '').trim().slice(0, 120);
      if (!displayName) return res.status(400).json({ error: 'Họ tên hiển thị không được để trống.' });
      await pool.execute('UPDATE users SET display_name = ? WHERE id = ?', [displayName, req.user.id]);
      await addActivityLog(pool, displayName, 'Cập nhật hồ sơ cá nhân', 'INFO');
      broadcastStateChanged('profile-updated', displayName);
      res.json({ message: 'Đã cập nhật hồ sơ cá nhân.', user: { ...req.user, displayName } });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 2. LẤY TOÀN BỘ DỮ LIỆU MỞ RỘNG
  // ==========================================
  app.get('/api/extended-state', requireAuth, async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store');
      res.json(await getExtendedState(pool, req.user));
    } catch (error) { next(error); }
  });

  // ==========================================
  // 3. ĐIỀU CHUYỂN THIẾT BỊ (4.4)
  // ==========================================
  app.post('/api/transfers', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'DOCTOR'), async (req, res, next) => {
    try {
      const eqId = String(req.body.eqId || '').trim();
      const toDept = String(req.body.toDept || '').trim();
      const reason = String(req.body.reason || '').trim();
      if (!eqId || !toDept || !reason) return res.status(400).json({ error: 'Vui lòng chọn thiết bị, khoa nhận và nhập lý do điều chuyển.' });

      const [eqRows] = await pool.execute('SELECT id, name, dept FROM equipment WHERE id = ? LIMIT 1', [eqId]);
      if (!eqRows.length) return res.status(404).json({ error: 'Không tìm thấy thiết bị.' });
      if (eqRows[0].dept === toDept) return res.status(400).json({ error: 'Khoa nhận phải khác khoa hiện tại.' });

      const code = genCode('DC');
      await pool.execute(
        `INSERT INTO equipment_transfers (code, eq_id, eq_name, from_dept, to_dept, reason, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
        [code, eqId, eqRows[0].name, eqRows[0].dept, toDept, reason, req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Lập phiếu điều chuyển ${code}: ${eqId} (${eqRows[0].dept} → ${toDept})`, 'INFO');
      broadcastStateChanged('transfer-created', req.user.displayName);
      res.status(201).json({ message: `Đã tạo phiếu điều chuyển ${code} chờ phê duyệt.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.patch('/api/transfers/:id/status', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
      const id = Number(req.params.id);
      const nextStatus = String(req.body.status || '').trim();
      const rejectReason = String(req.body.rejectReason || '').trim();
      if (!['APPROVED', 'COMPLETED', 'REJECTED'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
      }
      if ((nextStatus === 'APPROVED' || nextStatus === 'REJECTED') && req.user.role !== 'DIRECTOR') {
        return res.status(403).json({ error: 'Chỉ Giám đốc mới được phê duyệt hoặc từ chối phiếu điều chuyển.' });
      }

      await conn.beginTransaction();
      const [rows] = await conn.execute('SELECT * FROM equipment_transfers WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) { await conn.rollback(); return res.status(404).json({ error: 'Không tìm thấy phiếu điều chuyển.' }); }
      const tr = rows[0];

      await conn.execute(
        'UPDATE equipment_transfers SET status = ?, approved_by = COALESCE(approved_by, ?), reject_reason = ? WHERE id = ?',
        [nextStatus, req.user.displayName, rejectReason || null, id]
      );

      if (nextStatus === 'COMPLETED') {
        await conn.execute('UPDATE equipment SET dept = ? WHERE id = ?', [tr.to_dept, tr.eq_id]);
      }

      await addActivityLog(conn, req.user.displayName, `Phiếu điều chuyển ${tr.code} → ${nextStatus}`, nextStatus === 'REJECTED' ? 'ALERT' : 'SUCCESS');
      await conn.commit();
      broadcastStateChanged('transfer-updated', req.user.displayName);
      res.json({ message: `Đã cập nhật phiếu ${tr.code}.`, state: await getState(req.user), extended: await getExtendedState(pool, req.user) });
    } catch (error) {
      await conn.rollback();
      next(error);
    } finally {
      conn.release();
    }
  });

  // ==========================================
  // 4. MƯỢN & TRẢ THIẾT BỊ (4.5)
  // ==========================================
  app.post('/api/loans', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'DOCTOR'), async (req, res, next) => {
    try {
      const eqId = String(req.body.eqId || '').trim();
      const borrowerDept = String(req.body.borrowerDept || '').trim();
      const borrowerName = String(req.body.borrowerName || req.user.displayName).trim();
      const dueDate = validDateOrNull(req.body.dueDate);
      const reason = String(req.body.reason || '').trim();
      if (!eqId || !borrowerDept || !reason) return res.status(400).json({ error: 'Vui lòng điền đủ thiết bị, khoa mượn và mục đích.' });

      const [eqRows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [eqId]);
      if (!eqRows.length) return res.status(404).json({ error: 'Không tìm thấy thiết bị.' });

      const code = genCode('MT');
      await pool.execute(
        `INSERT INTO equipment_loans (code, eq_id, eq_name, borrower_dept, borrower_name, due_date, reason, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
        [code, eqId, eqRows[0].name, borrowerDept, borrowerName, dueDate, reason, req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Tạo phiếu mượn ${code}: ${eqId} cho ${borrowerDept}`, 'INFO');
      broadcastStateChanged('loan-created', req.user.displayName);
      res.status(201).json({ message: `Đã tạo phiếu mượn ${code}.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.patch('/api/loans/:id/status', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const nextStatus = String(req.body.status || '').trim();
      if (!['BORROWED', 'RETURNED', 'REJECTED'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
      }
      const [rows] = await pool.execute('SELECT * FROM equipment_loans WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy phiếu mượn.' });

      const returnedDate = nextStatus === 'RETURNED' ? new Date().toISOString().slice(0, 10) : null;
      await pool.execute(
        'UPDATE equipment_loans SET status = ?, approved_by = COALESCE(approved_by, ?), returned_date = COALESCE(?, returned_date) WHERE id = ?',
        [nextStatus, req.user.displayName, returnedDate, id]
      );
      await addActivityLog(pool, req.user.displayName, `Phiếu mượn ${rows[0].code} (${rows[0].eq_id}) → ${nextStatus}`, 'SUCCESS');
      broadcastStateChanged('loan-updated', req.user.displayName);
      res.json({ message: `Đã cập nhật phiếu mượn ${rows[0].code}.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 5. THANH LÝ THIẾT BỊ (4.6)
  // ==========================================
  app.post('/api/disposals', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const eqId = String(req.body.eqId || '').trim();
      const reason = String(req.body.reason || '').trim();
      const recoveredValue = req.user.role === 'DIRECTOR' ? Math.max(0, numberOr(req.body.recoveredValue, 0)) : 0;
      if (!eqId || !reason) return res.status(400).json({ error: 'Vui lòng chọn thiết bị và nhập lý do thanh lý.' });

      const [eqRows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [eqId]);
      if (!eqRows.length) return res.status(404).json({ error: 'Không tìm thấy thiết bị.' });

      const code = genCode('TL');
      await pool.execute(
        `INSERT INTO equipment_disposals (code, eq_id, eq_name, reason, recovered_value, status, created_by)
         VALUES (?, ?, ?, ?, ?, 'PENDING', ?)`,
        [code, eqId, eqRows[0].name, reason, recoveredValue, req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Lập đề nghị thanh lý ${code} cho thiết bị ${eqId}`, 'ALERT');
      broadcastStateChanged('disposal-created', req.user.displayName);
      res.status(201).json({ message: `Đã lập đề nghị thanh lý ${code}.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.patch('/api/disposals/:id/status', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
      const id = Number(req.params.id);
      const nextStatus = String(req.body.status || '').trim();
      if (!['APPROVED', 'COMPLETED', 'REJECTED'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
      }
      await conn.beginTransaction();
      const [rows] = await conn.execute('SELECT * FROM equipment_disposals WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) { await conn.rollback(); return res.status(404).json({ error: 'Không tìm thấy đề nghị thanh lý.' }); }
      const d = rows[0];

      const recoveredValue = req.body.recoveredValue !== undefined ? Math.max(0, numberOr(req.body.recoveredValue, d.recovered_value)) : Number(d.recovered_value);
      const disposalDate = nextStatus === 'COMPLETED' ? (validDateOrNull(req.body.disposalDate) || new Date().toISOString().slice(0, 10)) : d.disposal_date;

      await conn.execute(
        'UPDATE equipment_disposals SET status = ?, recovered_value = ?, disposal_date = ?, approved_by = ? WHERE id = ?',
        [nextStatus, recoveredValue, disposalDate, req.user.displayName, id]
      );

      if (nextStatus === 'COMPLETED') {
        await conn.execute("UPDATE equipment SET status = 'DISPOSED' WHERE id = ?", [d.eq_id]);
      }

      await addActivityLog(conn, req.user.displayName, `Đề nghị thanh lý ${d.code} (${d.eq_id}) → ${nextStatus}`, 'ALERT');
      await conn.commit();
      broadcastStateChanged('disposal-updated', req.user.displayName);
      res.json({ message: `Đã cập nhật đề nghị thanh lý ${d.code}.`, state: await getState(req.user), extended: await getExtendedState(pool, req.user) });
    } catch (error) {
      await conn.rollback();
      next(error);
    } finally {
      conn.release();
    }
  });

  // ==========================================
  // 6. BẢO DƯỠNG ĐỊNH KỲ (01A / 01B / 02) (5.3)
  // ==========================================
  app.post('/api/pm-plans', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR'), async (req, res, next) => {
    try {
      const planType = req.body.planType === '01B' ? '01B' : '01A';
      if (planType === '01A' && req.user.role === 'DOCTOR') {
        return res.status(403).json({ error: 'Bác sĩ chỉ lập yêu cầu bảo trì (01B); lập kế hoạch định kỳ (01A) thuộc Kỹ sư / Phòng Vật tư.' });
      }
      const eqId = String(req.body.eqId || '').trim();
      const cycleMonths = Math.max(1, Math.trunc(numberOr(req.body.cycleMonths, 6)));
      const nextDueDate = validDateOrNull(req.body.nextDueDate) || new Date().toISOString().slice(0, 10);
      const checklist = String(req.body.checklist || '').trim();
      if (!eqId || !checklist) return res.status(400).json({ error: 'Vui lòng chọn thiết bị và nhập nội dung bảo dưỡng.' });

      const [eqRows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [eqId]);
      if (!eqRows.length) return res.status(404).json({ error: 'Không tìm thấy thiết bị.' });

      const code = genCode(planType === '01B' ? 'PM01B' : 'PM01A');
      await pool.execute(
        `INSERT INTO pm_plans (code, plan_type, eq_id, eq_name, cycle_months, next_due_date, checklist, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'SCHEDULED', ?)`,
        [code, planType, eqId, eqRows[0].name, cycleMonths, nextDueDate, checklist, req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Tạo ${planType === '01B' ? 'yêu cầu bảo trì 01B' : 'kế hoạch bảo dưỡng 01A'} (${code}) cho ${eqId}`, 'INFO');
      broadcastStateChanged('pm-created', req.user.displayName);
      res.status(201).json({ message: `Đã lưu ${code} vào MySQL.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.patch('/api/pm-plans/:id/status', requireAuth, requireRole('DIRECTOR', 'ENGINEER'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const nextStatus = String(req.body.status || '').trim();
      const resultNote = String(req.body.resultNote || '').trim();
      if (!['IN_PROGRESS', 'COMPLETED'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Trạng thái bảo dưỡng không hợp lệ.' });
      }
      const [rows] = await pool.execute('SELECT * FROM pm_plans WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy kế hoạch bảo dưỡng.' });
      const pm = rows[0];

      let newNextDue = pm.next_due_date;
      if (nextStatus === 'COMPLETED' && pm.plan_type === '01A') {
        const d = new Date();
        d.setMonth(d.getMonth() + Number(pm.cycle_months || 6));
        newNextDue = d.toISOString().slice(0, 10);
      }

      await pool.execute(
        'UPDATE pm_plans SET status = ?, assigned_to = ?, result_note = ?, next_due_date = ? WHERE id = ?',
        [nextStatus, req.user.displayName, resultNote || pm.result_note, newNextDue, id]
      );
      if (nextStatus === 'COMPLETED') {
        await pool.execute('UPDATE equipment SET health = LEAST(100, health + 10) WHERE id = ?', [pm.eq_id]);
      }
      await addActivityLog(pool, req.user.displayName, `Bảo dưỡng ${pm.code} (${pm.eq_id}) → ${nextStatus}`, 'SUCCESS');
      broadcastStateChanged('pm-updated', req.user.displayName);
      res.json({ message: `Đã cập nhật bảo dưỡng ${pm.code}.`, state: await getState(req.user), extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 7. QUẢN LÝ BẢO HÀNH (5.4)
  // ==========================================
  app.post('/api/warranties', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER'), async (req, res, next) => {
    try {
      const eqId = String(req.body.eqId || '').trim();
      const provider = String(req.body.provider || '').trim();
      const startDate = validDateOrNull(req.body.startDate);
      const endDate = validDateOrNull(req.body.endDate);
      const claimNote = String(req.body.claimNote || '').trim();
      const documentRef = String(req.body.documentRef || '').trim();
      if (!eqId || !provider || !endDate) return res.status(400).json({ error: 'Vui lòng chọn thiết bị, đơn vị bảo hành và ngày hết hạn.' });

      const [eqRows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [eqId]);
      if (!eqRows.length) return res.status(404).json({ error: 'Không tìm thấy thiết bị.' });

      const status = new Date(endDate) < new Date() ? 'EXPIRED' : 'ACTIVE';
      await pool.execute(
        `INSERT INTO warranties (eq_id, eq_name, provider, start_date, end_date, claim_note, document_ref, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [eqId, eqRows[0].name, provider, startDate, endDate, claimNote, documentRef, status, req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Ghi nhận bảo hành cho ${eqId} (${provider}, đến ${endDate})`, 'INFO');
      broadcastStateChanged('warranty-created', req.user.displayName);
      res.status(201).json({ message: 'Đã ghi nhận thông tin bảo hành.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.delete('/api/warranties/:id', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
    try {
      await pool.execute('DELETE FROM warranties WHERE id = ?', [Number(req.params.id)]);
      broadcastStateChanged('warranty-deleted', req.user.displayName);
      res.json({ message: 'Đã xóa bản ghi bảo hành.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 8. KIỂM ĐỊNH / KIỂM XẠ / NGOẠI KIỂM / GIẤY PHÉP BỨC XẠ (5.5)
  // ==========================================
  app.post('/api/compliance', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER'), async (req, res, next) => {
    try {
      const recordType = String(req.body.recordType || 'CALIBRATION').trim();
      const eqId = String(req.body.eqId || '').trim();
      const performedDate = validDateOrNull(req.body.performedDate);
      const expiryDate = validDateOrNull(req.body.expiryDate);
      const agency = String(req.body.agency || '').trim();
      const certificateNo = String(req.body.certificateNo || '').trim();
      const result = String(req.body.result || 'PASS').trim();
      const note = String(req.body.note || '').trim();
      if (!eqId || !expiryDate) return res.status(400).json({ error: 'Vui lòng chọn thiết bị và ngày hết hạn.' });

      const [eqRows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [eqId]);
      const eqName = eqRows.length ? eqRows[0].name : eqId;

      await pool.execute(
        `INSERT INTO compliance_records (record_type, eq_id, eq_name, performed_date, expiry_date, agency, certificate_no, result, note, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [recordType, eqId, eqName, performedDate, expiryDate, agency, certificateNo, result, note, req.user.displayName]
      );

      if (recordType === 'CALIBRATION' && eqRows.length && result === 'PASS') {
        await pool.execute('UPDATE equipment SET next_calib = ? WHERE id = ?', [expiryDate, eqId]);
      }

      await addActivityLog(pool, req.user.displayName, `Ghi nhận hồ sơ ${recordType} cho ${eqId} (hết hạn ${expiryDate})`, 'SUCCESS');
      broadcastStateChanged('compliance-created', req.user.displayName);
      res.status(201).json({ message: 'Đã lưu hồ sơ kiểm định / giấy phép.', state: await getState(req.user), extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.post('/api/compliance/remind', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER'), async (req, res, next) => {
    try {
      const count = Number(req.body.count || 0);
      const summary = String(req.body.summary || '').trim();
      await addActivityLog(pool, req.user.displayName, `Gửi thông báo nhắc hạn kiểm định/giấy phép (${count} thiết bị)${summary ? ': ' + summary : ''}`, 'ALERT');
      broadcastStateChanged('compliance-reminded', req.user.displayName);
      res.json({ message: `Đã phát thông báo nhắc hạn cho ${count} thiết bị sắp/quá hạn.`, state: await getState(req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 9. DANH MỤC VẬT TƯ & PHIẾU NHẬP/XUẤT/CHUYỂN KHO (6.1 & 6.2)
  // ==========================================
  app.post('/api/consumables', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const id = String(req.body.id || '').trim();
      const name = String(req.body.name || '').trim();
      const category = String(req.body.category || 'Vật tư y tế').trim();
      const minThreshold = Math.max(0, Math.trunc(numberOr(req.body.minThreshold, 10)));
      const unit = String(req.body.unit || 'Cái').trim();
      const price = req.user.role === 'DIRECTOR' ? Math.max(0, numberOr(req.body.price, 0)) : 0;
      if (!id || !name) return res.status(400).json({ error: 'Vui lòng nhập mã và tên vật tư.' });

      const [dup] = await pool.execute('SELECT id FROM consumables WHERE id = ? LIMIT 1', [id]);
      if (dup.length) return res.status(409).json({ error: `Mã vật tư "${id}" đã tồn tại.` });

      await pool.execute(
        'INSERT INTO consumables (id, name, category, stock, min_threshold, unit, price, sort_order) VALUES (?, ?, ?, 0, ?, ?, ?, 0)',
        [id, name, category, minThreshold, unit, price]
      );
      await addActivityLog(pool, req.user.displayName, `Khai báo danh mục vật tư mới: ${id} (${name})`, 'SUCCESS');
      broadcastStateChanged('consumable-created', req.user.displayName);
      res.status(201).json({ message: `Đã tạo danh mục vật tư ${id} (tồn ban đầu = 0, hãy lập phiếu nhập kho).`, state: await getState(req.user) });
    } catch (error) { next(error); }
  });

  app.put('/api/consumables/:id', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const id = String(req.params.id || '').trim();
      const [rows] = await pool.execute('SELECT * FROM consumables WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: `Không tìm thấy vật tư ${id}.` });
      const cur = rows[0];

      const name = String(req.body.name || cur.name).trim();
      const category = String(req.body.category || cur.category).trim();
      const unit = String(req.body.unit || cur.unit).trim();
      const minThreshold = Math.max(0, Math.trunc(numberOr(req.body.minThreshold, cur.min_threshold)));
      const stock = Math.max(0, Math.trunc(numberOr(req.body.stock, cur.stock)));
      const price = req.user.role === 'DIRECTOR' ? Math.max(0, numberOr(req.body.price, cur.price)) : Number(cur.price);

      await pool.execute(
        'UPDATE consumables SET name = ?, category = ?, unit = ?, min_threshold = ?, stock = ?, price = ? WHERE id = ?',
        [name, category, unit, minThreshold, stock, price, id]
      );
      await addActivityLog(pool, req.user.displayName, `Cập nhật vật tư ${id} (${name}, tồn: ${stock} ${unit})`, 'INFO');
      broadcastStateChanged('consumable-updated', req.user.displayName);
      res.json({ message: `Đã cập nhật vật tư ${id}.`, state: await getState(req.user) });
    } catch (error) { next(error); }
  });

  app.post('/api/stock-transactions', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER'), async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
      const txType = String(req.body.txType || 'IN').trim();
      if (!['IN', 'OUT', 'TRANSFER', 'ADJUST'].includes(txType)) {
        return res.status(400).json({ error: 'Loại giao dịch kho không hợp lệ.' });
      }
      if (req.user.role === 'ENGINEER' && txType !== 'OUT') {
        return res.status(403).json({ error: 'Kỹ sư chỉ được lập phiếu Xuất linh kiện sửa chữa.' });
      }
      const consumableId = String(req.body.consumableId || '').trim();
      const quantity = Math.max(1, Math.trunc(numberOr(req.body.quantity, 0)));
      const lotNumber = String(req.body.lotNumber || '').trim();
      const expiryDate = validDateOrNull(req.body.expiryDate);
      const unitPrice = req.user.role === 'DIRECTOR' ? Math.max(0, numberOr(req.body.unitPrice, 0)) : 0;
      const warehouse = String(req.body.warehouse || 'Kho Trung tâm').trim();
      const reason = String(req.body.reason || '').trim();
      if (!consumableId || !quantity) return res.status(400).json({ error: 'Vui lòng chọn vật tư và nhập số lượng > 0.' });

      await conn.beginTransaction();
      const [rows] = await conn.execute('SELECT id, name, stock FROM consumables WHERE id = ? LIMIT 1', [consumableId]);
      if (!rows.length) { await conn.rollback(); return res.status(404).json({ error: 'Không tìm thấy vật tư.' }); }

      let newStock = Number(rows[0].stock);
      if (txType === 'IN') newStock += quantity;
      else if (txType === 'OUT') newStock = Math.max(0, newStock - quantity);
      else if (txType === 'ADJUST') newStock = quantity;

      await conn.execute('UPDATE consumables SET stock = ? WHERE id = ?', [newStock, consumableId]);

      const code = genCode(txType === 'IN' ? 'PNK' : txType === 'OUT' ? 'PXK' : txType === 'TRANSFER' ? 'PCK' : 'PDC');
      await conn.execute(
        `INSERT INTO stock_transactions (code, tx_type, consumable_id, consumable_name, quantity, lot_number, expiry_date, unit_price, warehouse, reason, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [code, txType, consumableId, rows[0].name, quantity, lotNumber || null, expiryDate, unitPrice, warehouse, reason || null, req.user.displayName]
      );

      await addActivityLog(conn, req.user.displayName, `Phiếu kho ${code} (${txType}): ${rows[0].name} x${quantity} → Tồn: ${newStock}`, 'INFO');
      await conn.commit();
      broadcastStateChanged('stock-tx-created', req.user.displayName);
      res.status(201).json({ message: `Đã lưu phiếu kho ${code}.`, state: await getState(req.user), extended: await getExtendedState(pool, req.user) });
    } catch (error) {
      await conn.rollback();
      next(error);
    } finally {
      conn.release();
    }
  });

  // ==========================================
  // 10. ĐỀ XUẤT MUA SẮM & PHÊ DUYỆT (6.3)
  // ==========================================
  app.post('/api/procurements', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR'), async (req, res, next) => {
    try {
      const itemType = String(req.body.itemType || 'EQUIPMENT').trim();
      const itemName = String(req.body.itemName || '').trim();
      const dept = String(req.body.dept || req.user.department || 'Toàn bệnh viện').trim();
      const quantity = Math.max(1, Math.trunc(numberOr(req.body.quantity, 1)));
      const estimatedCost = Math.max(0, numberOr(req.body.estimatedCost, 0));
      const reason = String(req.body.reason || '').trim();
      if (!itemName || !reason) return res.status(400).json({ error: 'Vui lòng nhập tên thiết bị/vật tư và lý do đề xuất.' });

      const code = genCode('MS');
      await pool.execute(
        `INSERT INTO procurement_requests (code, item_type, item_name, dept, quantity, estimated_cost, reason, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
        [code, itemType, itemName, dept, quantity, estimatedCost, reason, req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Lập đề xuất mua sắm ${code}: ${itemName} (SL: ${quantity})`, 'INFO');
      broadcastStateChanged('procurement-created', req.user.displayName);
      res.status(201).json({ message: `Đã gửi đề xuất mua sắm ${code} chờ Giám đốc duyệt.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.patch('/api/procurements/:id/status', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const nextStatus = String(req.body.status || '').trim();
      const rejectReason = String(req.body.rejectReason || '').trim();
      if (!['APPROVED', 'REJECTED'].includes(nextStatus)) {
        return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
      }
      const [rows] = await pool.execute('SELECT code, item_name FROM procurement_requests WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy đề xuất mua sắm.' });

      await pool.execute(
        'UPDATE procurement_requests SET status = ?, approved_by = ?, reject_reason = ? WHERE id = ?',
        [nextStatus, req.user.displayName, rejectReason || null, id]
      );
      await addActivityLog(pool, req.user.displayName, `${nextStatus === 'APPROVED' ? 'Phê duyệt' : 'Từ chối'} đề xuất mua sắm ${rows[0].code} (${rows[0].item_name})`, nextStatus === 'APPROVED' ? 'SUCCESS' : 'ALERT');
      broadcastStateChanged('procurement-updated', req.user.displayName);
      res.json({ message: `Đã ${nextStatus === 'APPROVED' ? 'phê duyệt' : 'từ chối'} đề xuất ${rows[0].code}.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 11. KIỂM KÊ ĐỊNH KỲ (6.4)
  // ==========================================
  app.post('/api/audits', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const auditType = req.body.auditType === 'CONSUMABLES' ? 'CONSUMABLES' : 'EQUIPMENT';
      const dept = String(req.body.dept || 'ALL').trim();
      const title = String(req.body.title || `Đợt kiểm kê ${auditType === 'CONSUMABLES' ? 'Vật tư' : 'Thiết bị'} ${new Date().toLocaleDateString('vi-VN')}`).trim();

      let items = [];
      if (auditType === 'CONSUMABLES') {
        const [rows] = await pool.query('SELECT id, name, stock, unit FROM consumables ORDER BY id ASC');
        items = rows.map(r => ({ id: r.id, name: r.name, expected: Number(r.stock), actual: Number(r.stock), unit: r.unit, note: '' }));
      } else {
        const [rows] = dept === 'ALL'
          ? await pool.query("SELECT id, name, dept, status FROM equipment WHERE status <> 'DISPOSED' ORDER BY id ASC")
          : await pool.execute("SELECT id, name, dept, status FROM equipment WHERE dept = ? AND status <> 'DISPOSED' ORDER BY id ASC", [dept]);
        items = rows.map(r => ({ id: r.id, name: r.name, dept: r.dept, expected: 1, actual: 1, unit: 'Máy', note: '' }));
      }

      const code = genCode('KK');
      await pool.execute(
        `INSERT INTO inventory_audits (code, audit_type, title, dept, status, items_json, created_by)
         VALUES (?, ?, ?, ?, 'IN_PROGRESS', ?, ?)`,
        [code, auditType, title, dept, JSON.stringify(items), req.user.displayName]
      );
      await addActivityLog(pool, req.user.displayName, `Bắt đầu đợt kiểm kê ${code}: ${title} (${items.length} hạng mục)`, 'INFO');
      broadcastStateChanged('audit-created', req.user.displayName);
      res.status(201).json({ message: `Đã tạo đợt kiểm kê ${code}.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.put('/api/audits/:id', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const items = Array.isArray(req.body.items) ? req.body.items : [];
      const complete = Boolean(req.body.complete);
      const [rows] = await pool.execute('SELECT code, title FROM inventory_audits WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy đợt kiểm kê.' });

      if (complete) {
        await pool.execute(
          "UPDATE inventory_audits SET items_json = ?, status = 'COMPLETED', completed_at = CURRENT_TIMESTAMP WHERE id = ?",
          [JSON.stringify(items), id]
        );
        await addActivityLog(pool, req.user.displayName, `Kết thúc đợt kiểm kê ${rows[0].code} (${rows[0].title})`, 'SUCCESS');
      } else {
        await pool.execute('UPDATE inventory_audits SET items_json = ? WHERE id = ?', [JSON.stringify(items), id]);
      }
      broadcastStateChanged('audit-updated', req.user.displayName);
      res.json({ message: complete ? `Đã chốt đợt kiểm kê ${rows[0].code}.` : 'Đã lưu số liệu thực đếm.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 12. NHẬP DỮ LIỆU HÀNG LOẠT EXCEL/CSV CÓ DRY-RUN (7.2)
  // ==========================================
  app.post('/api/import/equipment', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    const mode = ['CREATE', 'UPDATE', 'UPSERT'].includes(req.body.mode) ? req.body.mode : 'UPSERT';
    const dryRun = req.body.dryRun !== false;
    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
    if (!rows.length) return res.status(400).json({ error: 'Tệp không có dòng dữ liệu nào.' });

    try {
      const [existingRows] = await pool.query('SELECT id, price FROM equipment');
      const existingMap = new Map(existingRows.map(r => [r.id, Number(r.price)]));
      const errors = [];
      const validRows = [];

      rows.forEach((raw, idx) => {
        const line = idx + 2;
        const id = String(raw.id || raw.Ma_TB || '').trim();
        const name = String(raw.name || raw.Ten_TB || '').trim();
        const brand = String(raw.brand || raw.Hang || 'Chưa rõ').trim();
        const model = String(raw.model || raw.Model_Serial || 'N/A').trim();
        const dept = String(raw.dept || raw.Khoa || 'Chẩn đoán hình ảnh').trim();
        const risk = String(raw.risk || raw.Rui_Ro || 'B').trim().toUpperCase().slice(0, 1);
        const status = String(raw.status || raw.Trang_Thai || 'ACTIVE').trim().toUpperCase();
        const price = numberOr(raw.price ?? raw.Gia_Trieu_VND, 0);
        const health = Math.min(100, Math.max(0, Math.trunc(numberOr(raw.health ?? raw['Do_Ben_%'], 100))));
        const nextCalib = validDateOrNull(raw.nextCalib || raw.Han_KD);

        if (!id) errors.push(`Dòng ${line}: Thiếu Mã thiết bị (Ma_TB).`);
        if (!name) errors.push(`Dòng ${line}: Thiếu Tên thiết bị (Ten_TB).`);
        if (!['A', 'B', 'C', 'D'].includes(risk)) errors.push(`Dòng ${line}: Phân loại rủi ro "${risk}" không hợp lệ (chỉ A/B/C/D).`);
        if (mode === 'CREATE' && existingMap.has(id)) errors.push(`Dòng ${line}: Mã "${id}" đã tồn tại (chế độ CREATE).`);
        if (mode === 'UPDATE' && !existingMap.has(id)) errors.push(`Dòng ${line}: Mã "${id}" chưa tồn tại (chế độ UPDATE).`);

        validRows.push({ id, name, brand, model, dept, risk, status, price, health, nextCalib });
      });

      if (dryRun || errors.length > 0) {
        return res.json({
          dryRun: true,
          totalRows: rows.length,
          errorCount: errors.length,
          errors: errors.slice(0, 50),
          message: errors.length ? `Phát hiện ${errors.length} lỗi. Vui lòng sửa tệp trước khi lưu.` : `Kiểm tra hợp lệ ${validRows.length} dòng! Bạn có thể bỏ tích kiểm tra để lưu vào MySQL.`
        });
      }

      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const r of validRows) {
          const exists = existingMap.has(r.id);
          if (exists) {
            const finalPrice = req.user.role === 'DIRECTOR' ? Math.max(0, r.price) : existingMap.get(r.id);
            await conn.execute(
              'UPDATE equipment SET name=?, brand=?, model=?, dept=?, risk=?, status=?, price=?, health=?, next_calib=? WHERE id=?',
              [r.name, r.brand, r.model, r.dept, r.risk, r.status, finalPrice, r.health, r.nextCalib, r.id]
            );
          } else {
            const finalPrice = req.user.role === 'DIRECTOR' ? Math.max(0, r.price) : 0;
            await conn.execute(
              'INSERT INTO equipment (id, name, brand, model, dept, risk, status, price, health, next_calib, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,0)',
              [r.id, r.name, r.brand, r.model, r.dept, r.risk, r.status, finalPrice, r.health, r.nextCalib]
            );
          }
        }
        await addActivityLog(conn, req.user.displayName, `Nhập hàng loạt ${validRows.length} thiết bị từ Excel/CSV (chế độ ${mode})`, 'SUCCESS');
        await conn.commit();
        broadcastStateChanged('bulk-import-equipment', req.user.displayName);
        res.json({ dryRun: false, importedCount: validRows.length, message: `Đã nhập thành công ${validRows.length} thiết bị vào MySQL!`, state: await getState(req.user) });
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    } catch (error) { next(error); }
  });

  // ==========================================
  // 13. ĐỐI TÁC / NHÀ CUNG CẤP / ĐƠN VỊ BẢO TRÌ (7.3)
  // ==========================================
  app.post('/api/partners', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
    try {
      const name = String(req.body.name || '').trim();
      const partnerType = String(req.body.partnerType || 'SUPPLIER').trim();
      const phone = String(req.body.phone || '').trim();
      const email = String(req.body.email || '').trim();
      const address = String(req.body.address || '').trim();
      const note = String(req.body.note || '').trim();
      if (!name) return res.status(400).json({ error: 'Vui lòng nhập tên đối tác / nhà cung cấp.' });

      await pool.execute(
        'INSERT INTO partners (name, partner_type, phone, email, address, note) VALUES (?, ?, ?, ?, ?, ?)',
        [name, partnerType, phone || null, email || null, address || null, note || null]
      );
      await addActivityLog(pool, req.user.displayName, `Thêm đối tác ${name} (${partnerType})`, 'SUCCESS');
      broadcastStateChanged('partner-created', req.user.displayName);
      res.status(201).json({ message: 'Đã thêm đối tác vào MySQL.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.delete('/api/partners/:id', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
    try {
      await pool.execute('DELETE FROM partners WHERE id = ?', [Number(req.params.id)]);
      broadcastStateChanged('partner-deleted', req.user.displayName);
      res.json({ message: 'Đã xóa đối tác.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  // ==========================================
  // 14. KHO LẠNH & MÔI TRƯỜNG THỰC TẾ (GSP)
  // ==========================================
  app.post('/api/cold-rooms/:id/log', requireAuth, requireRole('ENGINEER', 'DOCTOR', 'DIRECTOR'), async (req, res, next) => {
    try {
      const id = String(req.params.id || '').trim();
      const [rows] = await pool.execute('SELECT * FROM cold_rooms WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy kho lạnh.' });
      const room = rows[0];

      const temp = numberOr(req.body.temp, room.current_temp);
      const humidity = Math.min(100, Math.max(0, Math.trunc(numberOr(req.body.humidity, room.current_humidity))));
      const note = String(req.body.note || '').trim();
      const outOfRange = temp < Number(room.min_temp) || temp > Number(room.max_temp);
      const status = outOfRange ? 'ALERT' : 'NORMAL';

      await pool.execute(
        'UPDATE cold_rooms SET current_temp = ?, current_humidity = ?, status = ?, updated_by = ? WHERE id = ?',
        [temp, humidity, status, req.user.displayName, id]
      );
      await pool.execute(
        'INSERT INTO cold_room_logs (room_id, room_name, temp, humidity, status, note, recorded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, room.name, temp, humidity, status, note || null, req.user.displayName]
      );
      await addActivityLog(
        pool,
        req.user.displayName,
        `${outOfRange ? 'CẢNH BÁO VƯỢT NGƯỠNG' : 'Ghi nhận nhiệt độ'} ${room.name}: ${temp}°C, ${humidity}%${note ? ' (' + note + ')' : ''}`,
        outOfRange ? 'ALERT' : 'INFO'
      );
      broadcastStateChanged('coldroom-logged', req.user.displayName);
      res.status(201).json({ message: outOfRange ? `Cảnh báo: Nhiệt độ ${temp}°C vượt ngưỡng [${room.min_temp}°C ~ ${room.max_temp}°C]!` : `Đã ghi nhận nhiệt độ ${room.name}: ${temp}°C.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.put('/api/cold-rooms/:id', requireAuth, requireRole('ENGINEER', 'DIRECTOR'), async (req, res, next) => {
    try {
      const id = String(req.params.id || '').trim();
      const [rows] = await pool.execute('SELECT * FROM cold_rooms WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy kho lạnh.' });
      const cur = rows[0];

      const name = String(req.body.name || cur.name).trim();
      const location = String(req.body.location || cur.location).trim();
      const minTemp = numberOr(req.body.minTemp, cur.min_temp);
      const maxTemp = numberOr(req.body.maxTemp, cur.max_temp);
      if (minTemp >= maxTemp) return res.status(400).json({ error: 'Nhiệt độ tối thiểu phải nhỏ hơn nhiệt độ tối đa.' });

      const status = (Number(cur.current_temp) < minTemp || Number(cur.current_temp) > maxTemp) ? 'ALERT' : 'NORMAL';
      await pool.execute(
        'UPDATE cold_rooms SET name = ?, location = ?, min_temp = ?, max_temp = ?, status = ?, updated_by = ? WHERE id = ?',
        [name, location, minTemp, maxTemp, status, req.user.displayName, id]
      );
      await addActivityLog(pool, req.user.displayName, `Cài đặt ngưỡng kho lạnh ${name}: ${minTemp}°C ~ ${maxTemp}°C`, 'INFO');
      broadcastStateChanged('coldroom-updated', req.user.displayName);
      res.json({ message: 'Đã cập nhật cấu hình kho lạnh.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.post('/api/cold-room-items', requireAuth, requireRole('ENGINEER', 'DOCTOR', 'MANAGER', 'DIRECTOR'), async (req, res, next) => {
    try {
      const roomId = String(req.body.roomId || '').trim();
      const itemName = String(req.body.itemName || '').trim();
      const category = String(req.body.category || 'Sinh phẩm').trim();
      const lotNumber = String(req.body.lotNumber || '').trim();
      const quantity = Math.max(0, Math.trunc(numberOr(req.body.quantity, 1)));
      const unit = String(req.body.unit || 'Hộp').trim();
      const expiryDate = validDateOrNull(req.body.expiryDate);
      const note = String(req.body.note || '').trim();
      if (!roomId || !itemName) return res.status(400).json({ error: 'Vui lòng chọn kho lạnh và nhập tên vật phẩm.' });

      await pool.execute(
        `INSERT INTO cold_room_items (room_id, item_name, category, lot_number, quantity, unit, expiry_date, stored_by, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [roomId, itemName, category, lotNumber || null, quantity, unit, expiryDate, req.user.displayName, note || null]
      );
      await addActivityLog(pool, req.user.displayName, `Nhập vào kho lạnh ${roomId}: ${itemName} (${quantity} ${unit})`, 'SUCCESS');
      broadcastStateChanged('coldroom-item-added', req.user.displayName);
      res.status(201).json({ message: 'Đã thêm vật phẩm vào kho lạnh.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.patch('/api/cold-room-items/:id/quantity', requireAuth, requireRole('ENGINEER', 'DOCTOR', 'MANAGER', 'DIRECTOR'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const delta = Math.trunc(numberOr(req.body.delta, 0));
      const [rows] = await pool.execute('SELECT id, room_id, item_name, quantity, unit FROM cold_room_items WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy vật phẩm trong kho lạnh.' });

      const newQty = Math.max(0, Number(rows[0].quantity) + delta);
      await pool.execute('UPDATE cold_room_items SET quantity = ? WHERE id = ?', [newQty, id]);
      await addActivityLog(pool, req.user.displayName, `Cập nhật kho lạnh ${rows[0].room_id} - ${rows[0].item_name}: ${delta >= 0 ? '+' : ''}${delta} → ${newQty} ${rows[0].unit}`, 'INFO');
      broadcastStateChanged('coldroom-item-updated', req.user.displayName);
      res.json({ message: `Đã cập nhật số lượng: ${newQty} ${rows[0].unit}.`, extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });

  app.delete('/api/cold-room-items/:id', requireAuth, requireRole('ENGINEER', 'MANAGER', 'DIRECTOR'), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [rows] = await pool.execute('SELECT item_name, room_id FROM cold_room_items WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy vật phẩm.' });
      await pool.execute('DELETE FROM cold_room_items WHERE id = ?', [id]);
      await addActivityLog(pool, req.user.displayName, `Xóa vật phẩm ${rows[0].item_name} khỏi kho lạnh ${rows[0].room_id}`, 'ALERT');
      broadcastStateChanged('coldroom-item-deleted', req.user.displayName);
      res.json({ message: 'Đã xóa vật phẩm khỏi kho lạnh.', extended: await getExtendedState(pool, req.user) });
    } catch (error) { next(error); }
  });
}

module.exports = { ensureExtendedSchema, registerExtendedRoutes };
