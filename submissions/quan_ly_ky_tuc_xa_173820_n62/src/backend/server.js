/**
 * server.js — Backend REST API cho Hệ thống quản lý KTX B5 HUST (Nhóm 62)
 * Bám sát đặc tả ERD (7 bảng) và REST API (/api/v1) trong báo cáo đồ án.
 *
 * Chạy: npm install express cors && node server.js
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// ================== HỖ TRỢ MÃ HÓA & PHIÊN ĐĂNG NHẬP ==================
const sessions = new Map(); // token -> { id, role, username }

function hashPassword(plain) {
  return crypto.createHash('sha256').update(String(plain)).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(24).toString('hex');
}

// Dữ liệu mẫu sạch (không chứa PII thật)
function createSeedData() {
  return {
    managerAccount: [
      {
        manager_id: 'MGR01',
        username: 'quanly_demo',
        password_hash: hashPassword('Manager@Demo2026'),
        full_name: 'Cô Quản lý Tòa nhà B5 (Demo)',
        email: 'manager.demo@example.test',
        role: 'MANAGER',
        is_active: true,
        updated_at: new Date().toISOString(),
      },
    ],
    rooms: [
      {
        room_id: 'B5-101',
        room_name: 'Phòng B5-101',
        floor: 1,
        capacity: 6,
        current_occupancy: 1,
        monthly_fee: 800000,
        facilities_note: '1 Điều hòa, 1 Bình nóng lạnh, 3 Giường tầng, 1 Wifi, 6 Tủ sắt',
        status: 'AVAILABLE',
      },
      {
        room_id: 'B5-102',
        room_name: 'Phòng B5-102',
        floor: 1,
        capacity: 4,
        current_occupancy: 0,
        monthly_fee: 800000,
        facilities_note: '1 Điều hòa, 1 Bình nóng lạnh, 2 Giường tầng, 1 Wifi, 4 Tủ sắt',
        status: 'AVAILABLE',
      },
      {
        room_id: 'B5-202',
        room_name: 'Phòng B5-202',
        floor: 2,
        capacity: 6,
        current_occupancy: 0,
        monthly_fee: 800000,
        facilities_note: 'Đang bảo dưỡng hệ thống ống nước & vòi sen',
        status: 'MAINTENANCE',
      },
    ],
    students: [
      {
        student_id: 'SV_DEMO_01',
        full_name: 'Sinh viên Mẫu 01',
        class_name: 'Lớp Mẫu 01-K69',
        email: 'demo01@example.test',
        phone: '0900000001',
        room_id: 'B5-101',
        password_hash: hashPassword('Student@Demo2026'),
        must_change_pw: true,
        stay_status: 'ACTIVE',
        created_at: new Date().toISOString(),
      },
    ],
    bills: [
      {
        bill_id: 'HD-202610-B5101',
        room_id: 'B5-101',
        billing_period: '2026-10',
        room_fee: 800000,
        electricity_fee: 320000,
        water_fee: 100000,
        total_amount: 1220000,
        payment_status: 'UNPAID',
        transfer_note: 'KTX B5-101 2026-10',
        paid_at: null,
        created_at: new Date().toISOString(),
      },
    ],
    repairs: [
      {
        repair_id: 'SC001',
        room_id: 'B5-101',
        student_id: 'SV_DEMO_01',
        manager_id: 'MGR01',
        category: 'Nước',
        description: 'Vòi sen phòng tắm bị rò nước mạnh',
        image_data: null,
        status: 'IN_PROGRESS',
        manager_reply: 'Đã cử thợ kỹ thuật lên kiểm tra.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
    feedbacks: [
      {
        feedback_id: 'FB001',
        student_id: 'SV_DEMO_01',
        manager_id: 'MGR01',
        category: 'FEEDBACK',
        title: 'Đề xuất bổ sung thêm máy giặt tầng 1',
        content: 'Cuối tuần máy giặt khu B5 thường xuyên quá tải, mong BQL bổ sung thêm.',
        status: 'RESOLVED',
        manager_reply: 'BQL đã ghi nhận và lên kế hoạch lắp thêm 2 máy giặt vào tháng tới.',
        created_at: new Date().toISOString(),
      },
    ],
    notices: [
      {
        notice_id: 'TB001',
        manager_id: 'MGR01',
        title: 'Kiểm tra định kỳ hệ thống PCCC và Bình nóng lạnh tòa B5',
        content: 'BQL phối hợp cùng bộ phận kỹ thuật kiểm tra thiết bị điện và PCCC tại tất cả các phòng vào 08:30 sáng Thứ Bảy.',
        target_scope: 'ALL',
        priority: 'IMPORTANT',
        published_at: new Date().toISOString(),
      },
    ],
  };
}

function loadDB() {
  if (!fs.existsSync(DATA_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveDB(db) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function sanitizeStudent(s) {
  const { password_hash, ...rest } = s;
  return rest;
}

function recalcRoomStatus(room) {
  if (room.status === 'MAINTENANCE') return;
  room.status = room.current_occupancy >= room.capacity ? 'FULL' : 'AVAILABLE';
}

// ================== MIDDLEWARE XÁC THỰC & PHÂN QUYỀN (RBAC) ==================
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Chưa đăng nhập hoặc phiên hết hạn.' });
  }
  req.user = sessions.get(token);
  req.token = token;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Bạn không có quyền thực hiện thao tác này.' });
    }
    next();
  };
}

const api = express.Router();

// ================== 1. XÁC THỰC (/auth) ==================
api.post('/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Thiếu tên đăng nhập hoặc mật khẩu.' });
  }

  const db = loadDB();
  const pwHash = hashPassword(password);

  const mgr = db.managerAccount.find(
    (m) => m.username === username && m.password_hash === pwHash && m.is_active
  );
  if (mgr) {
    const token = generateToken();
    sessions.set(token, { id: mgr.manager_id, role: 'MANAGER', username: mgr.username });
    return res.status(200).json({
      token,
      role: 'MANAGER',
      user: { manager_id: mgr.manager_id, full_name: mgr.full_name, email: mgr.email },
    });
  }

  const sv = db.students.find(
    (s) => (s.student_id === username || s.email === username) && s.password_hash === pwHash
  );
  if (sv) {
    const token = generateToken();
    sessions.set(token, { id: sv.student_id, role: 'STUDENT', username: sv.student_id });
    return res.status(200).json({
      token,
      role: 'STUDENT',
      user: sanitizeStudent(sv),
    });
  }

  return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu.' });
});

api.post('/auth/change-password', requireAuth, (req, res) => {
  const { old_password, new_password } = req.body || {};
  if (!old_password || !new_password || String(new_password).length < 6) {
    return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
  }

  const db = loadDB();
  const oldHash = hashPassword(old_password);
  const newHash = hashPassword(new_password);

  if (req.user.role === 'MANAGER') {
    const mgr = db.managerAccount.find((m) => m.manager_id === req.user.id);
    if (!mgr || mgr.password_hash !== oldHash) {
      return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng.' });
    }
    mgr.password_hash = newHash;
    mgr.updated_at = new Date().toISOString();
  } else {
    const sv = db.students.find((s) => s.student_id === req.user.id);
    if (!sv || sv.password_hash !== oldHash) {
      return res.status(401).json({ error: 'Mật khẩu hiện tại không đúng.' });
    }
    sv.password_hash = newHash;
    sv.must_change_pw = false;
  }

  saveDB(db);
  return res.status(200).json({ message: 'Đổi mật khẩu thành công.' });
});

api.post('/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: 'Vui lòng nhập email.' });
  }
  const db = loadDB();
  const exists =
    db.managerAccount.some((m) => m.email === email) ||
    db.students.some((s) => s.email === email);
  if (!exists) {
    return res.status(404).json({ error: 'Không tìm thấy tài khoản với email này.' });
  }
  return res.status(200).json({
    message: 'Đã ghi nhận yêu cầu khôi phục mật khẩu (bản demo mô phỏng gửi email).',
  });
});

// ================== 2. SINH VIÊN (/students) ==================
api.get('/students', requireAuth, requireRole('MANAGER'), (req, res) => {
  const db = loadDB();
  const { room_id, q } = req.query;
  let list = db.students.map(sanitizeStudent);
  if (room_id) list = list.filter((s) => s.room_id === room_id);
  if (q) {
    const kw = String(q).toLowerCase();
    list = list.filter(
      (s) =>
        s.student_id.toLowerCase().includes(kw) ||
        s.full_name.toLowerCase().includes(kw) ||
        s.email.toLowerCase().includes(kw)
    );
  }
  return res.status(200).json({ data: list });
});

api.post('/students/import', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { students } = req.body || {};
  if (!Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ error: 'Danh sách sinh viên nạp vào không hợp lệ.' });
  }

  const db = loadDB();
  const backupRooms = JSON.parse(JSON.stringify(db.rooms));
  const backupStudents = JSON.parse(JSON.stringify(db.students));

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^0\d{9}$/;

  for (let i = 0; i < students.length; i++) {
    const row = students[i];
    const line = i + 1;

    if (!row.student_id || !row.full_name || !row.email) {
      db.rooms = backupRooms;
      db.students = backupStudents;
      return res.status(400).json({ error: `Dòng ${line}: thiếu MSSV, họ tên hoặc email (đã rollback).` });
    }
    if (!emailRegex.test(row.email)) {
      db.rooms = backupRooms;
      db.students = backupStudents;
      return res.status(400).json({ error: `Dòng ${line}: email không hợp lệ (đã rollback).` });
    }
    if (row.phone && !phoneRegex.test(row.phone)) {
      db.rooms = backupRooms;
      db.students = backupStudents;
      return res.status(400).json({ error: `Dòng ${line}: số điện thoại không hợp lệ (đã rollback).` });
    }
    if (db.students.some((s) => s.student_id === row.student_id || s.email === row.email)) {
      db.rooms = backupRooms;
      db.students = backupStudents;
      return res.status(409).json({ error: `Dòng ${line}: trùng MSSV hoặc email (đã rollback).` });
    }

    let roomId = row.room_id || null;
    if (roomId) {
      const room = db.rooms.find((r) => r.room_id === roomId);
      if (!room) {
        db.rooms = backupRooms;
        db.students = backupStudents;
        return res.status(400).json({ error: `Dòng ${line}: phòng ${roomId} không tồn tại (đã rollback).` });
      }
      if (room.current_occupancy >= room.capacity) {
        db.rooms = backupRooms;
        db.students = backupStudents;
        return res.status(409).json({ error: `Dòng ${line}: phòng ${roomId} đã đầy (đã rollback).` });
      }
      room.current_occupancy += 1;
      recalcRoomStatus(room);
    }

    db.students.push({
      student_id: row.student_id,
      full_name: row.full_name,
      class_name: row.class_name || 'Chưa cập nhật',
      email: row.email,
      phone: row.phone || '',
      room_id: roomId,
      password_hash: hashPassword(row.password || 'Student@ChangeMe'),
      must_change_pw: true,
      stay_status: 'ACTIVE',
      created_at: new Date().toISOString(),
    });
  }

  saveDB(db);
  return res.status(201).json({
    message: `Đã nạp thành công ${students.length} sinh viên.`,
    count: students.length,
  });
});

api.patch('/students/:id/room', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { room_id } = req.body || {};
  const db = loadDB();
  const sv = db.students.find((s) => s.student_id === req.params.id);
  if (!sv) return res.status(404).json({ error: 'Không tìm thấy sinh viên.' });

  const oldRoom = sv.room_id ? db.rooms.find((r) => r.room_id === sv.room_id) : null;
  if (room_id === null || room_id === '') {
    if (oldRoom && oldRoom.current_occupancy > 0) {
      oldRoom.current_occupancy -= 1;
      recalcRoomStatus(oldRoom);
    }
    sv.room_id = null;
    sv.stay_status = 'CHECKED_OUT';
    saveDB(db);
    return res.status(200).json({ data: sanitizeStudent(sv) });
  }

  const newRoom = db.rooms.find((r) => r.room_id === room_id);
  if (!newRoom) return res.status(404).json({ error: 'Không tìm thấy phòng mới.' });
  if (sv.room_id !== newRoom.room_id && newRoom.current_occupancy >= newRoom.capacity) {
    return res.status(409).json({ error: `Phòng ${newRoom.room_id} đã đầy (${newRoom.current_occupancy}/${newRoom.capacity}).` });
  }

  if (oldRoom && oldRoom.room_id !== newRoom.room_id && oldRoom.current_occupancy > 0) {
    oldRoom.current_occupancy -= 1;
    recalcRoomStatus(oldRoom);
  }
  if (!oldRoom || oldRoom.room_id !== newRoom.room_id) {
    newRoom.current_occupancy += 1;
    recalcRoomStatus(newRoom);
  }
  sv.room_id = newRoom.room_id;
  sv.stay_status = 'ACTIVE';
  saveDB(db);
  return res.status(200).json({ data: sanitizeStudent(sv) });
});

// ================== 3. PHÒNG Ở (/rooms) ==================
api.get('/rooms', requireAuth, (req, res) => {
  const db = loadDB();
  return res.status(200).json({ data: db.rooms });
});

api.put('/rooms/:id', requireAuth, requireRole('MANAGER'), (req, res) => {
  const db = loadDB();
  const room = db.rooms.find((r) => r.room_id === req.params.id);
  if (!room) return res.status(404).json({ error: 'Không tìm thấy phòng.' });

  const { capacity, monthly_fee, facilities_note, status } = req.body || {};
  if (capacity !== undefined) {
    if (typeof capacity !== 'number' || capacity < room.current_occupancy || capacity <= 0) {
      return res.status(400).json({ error: 'Sức chứa phải > 0 và >= số sinh viên đang ở.' });
    }
    room.capacity = capacity;
  }
  if (monthly_fee !== undefined) {
    if (typeof monthly_fee !== 'number' || monthly_fee < 0) {
      return res.status(400).json({ error: 'Đơn giá phòng không hợp lệ.' });
    }
    room.monthly_fee = monthly_fee;
  }
  if (facilities_note !== undefined) room.facilities_note = String(facilities_note);
  if (['AVAILABLE', 'FULL', 'MAINTENANCE'].includes(status)) room.status = status;
  recalcRoomStatus(room);

  saveDB(db);
  return res.status(200).json({ data: room });
});

// ================== 4. HÓA ĐƠN & VIETQR (/bills) ==================
api.get('/bills', requireAuth, (req, res) => {
  const db = loadDB();
  if (req.user.role === 'MANAGER') {
    return res.status(200).json({ data: db.bills });
  }
  const sv = db.students.find((s) => s.student_id === req.user.id);
  const myBills = sv && sv.room_id ? db.bills.filter((b) => b.room_id === sv.room_id) : [];
  return res.status(200).json({ data: myBills });
});

api.post('/bills', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { room_id, billing_period, room_fee, electricity_fee = 0, water_fee = 0 } = req.body || {};
  if (!room_id || !/^\d{4}-\d{2}$/.test(billing_period || '')) {
    return res.status(400).json({ error: 'Thiếu room_id hoặc billing_period (định dạng YYYY-MM).' });
  }
  if (room_fee < 0 || electricity_fee < 0 || water_fee < 0) {
    return res.status(400).json({ error: 'Các khoản phí không được âm.' });
  }

  const db = loadDB();
  if (!db.rooms.some((r) => r.room_id === room_id)) {
    return res.status(400).json({ error: 'Phòng không tồn tại.' });
  }
  if (db.bills.some((b) => b.room_id === room_id && b.billing_period === billing_period)) {
    return res.status(409).json({ error: `Hóa đơn phòng ${room_id} kỳ ${billing_period} đã tồn tại.` });
  }

  const bill = {
    bill_id: `HD-${billing_period.replace('-', '')}-${room_id.replace('-', '')}`,
    room_id,
    billing_period,
    room_fee: Number(room_fee),
    electricity_fee: Number(electricity_fee),
    water_fee: Number(water_fee),
    total_amount: Number(room_fee) + Number(electricity_fee) + Number(water_fee),
    payment_status: 'UNPAID',
    transfer_note: `KTX ${room_id} ${billing_period}`,
    paid_at: null,
    created_at: new Date().toISOString(),
  };

  db.bills.push(bill);
  saveDB(db);
  return res.status(201).json({ data: bill });
});

api.get('/bills/:id/vietqr', requireAuth, (req, res) => {
  const db = loadDB();
  const bill = db.bills.find((b) => b.bill_id === req.params.id);
  if (!bill) return res.status(404).json({ error: 'Không tìm thấy hóa đơn.' });

  if (req.user.role === 'STUDENT') {
    const sv = db.students.find((s) => s.student_id === req.user.id);
    if (!sv || sv.room_id !== bill.room_id) {
      return res.status(403).json({ error: 'Bạn chỉ được xem hóa đơn phòng mình.' });
    }
  }

  const qrUrl = `https://img.vietqr.io/image/MB-0000000000-compact2.png?amount=${bill.total_amount}&addInfo=${encodeURIComponent(bill.transfer_note)}`;
  return res.status(200).json({ bill_id: bill.bill_id, total_amount: bill.total_amount, transfer_note: bill.transfer_note, qr_url: qrUrl });
});

api.patch('/bills/:id/status', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { payment_status } = req.body || {};
  if (!['UNPAID', 'PENDING_VERIFY', 'PAID'].includes(payment_status)) {
    return res.status(400).json({ error: 'Trạng thái thanh toán không hợp lệ.' });
  }
  const db = loadDB();
  const bill = db.bills.find((b) => b.bill_id === req.params.id);
  if (!bill) return res.status(404).json({ error: 'Không tìm thấy hóa đơn.' });

  bill.payment_status = payment_status;
  bill.paid_at = payment_status === 'PAID' ? new Date().toISOString() : null;
  saveDB(db);
  return res.status(200).json({ data: bill });
});

// ================== 5. SỬA CHỮA (/repairs) ==================
api.get('/repairs', requireAuth, (req, res) => {
  const db = loadDB();
  if (req.user.role === 'MANAGER') {
    return res.status(200).json({ data: db.repairs });
  }
  return res.status(200).json({ data: db.repairs.filter((r) => r.student_id === req.user.id) });
});

api.post('/repairs', requireAuth, requireRole('STUDENT'), (req, res) => {
  const { category, description, image_data = null } = req.body || {};
  if (!category || !description || String(description).trim().length < 10) {
    return res.status(400).json({ error: 'Mô tả sự cố phải có tối thiểu 10 ký tự.' });
  }
  if (image_data) {
    const validMime = /^data:image\/(jpeg|jpg|png|webp);base64,/.test(image_data);
    if (!validMime) {
      return res.status(415).json({ error: 'Chỉ chấp nhận ảnh jpg, png hoặc webp.' });
    }
    if (image_data.length > 2 * 1024 * 1024) {
      return res.status(413).json({ error: 'Dung lượng ảnh vượt quá giới hạn cho phép.' });
    }
  }

  const db = loadDB();
  const sv = db.students.find((s) => s.student_id === req.user.id);
  const repair = {
    repair_id: `SC${String(db.repairs.length + 1).padStart(3, '0')}`,
    room_id: sv ? sv.room_id : null,
    student_id: req.user.id,
    manager_id: null,
    category: String(category),
    description: String(description).trim(),
    image_data,
    status: 'NEW',
    manager_reply: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  db.repairs.push(repair);
  saveDB(db);
  return res.status(201).json({ data: repair });
});

api.patch('/repairs/:id', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { status, manager_reply } = req.body || {};
  if (status && !['NEW', 'IN_PROGRESS', 'DONE', 'REJECTED'].includes(status)) {
    return res.status(400).json({ error: 'Trạng thái phiếu sửa chữa không hợp lệ.' });
  }
  if (status === 'DONE' && (!manager_reply || String(manager_reply).trim().length < 5)) {
    return res.status(400).json({ error: 'Khi đóng phiếu phải có phản hồi rõ nghĩa.' });
  }

  const db = loadDB();
  const repair = db.repairs.find((r) => r.repair_id === req.params.id);
  if (!repair) return res.status(404).json({ error: 'Không tìm thấy phiếu sửa chữa.' });

  if (status) repair.status = status;
  if (manager_reply !== undefined) repair.manager_reply = String(manager_reply).trim();
  repair.manager_id = req.user.id;
  repair.updated_at = new Date().toISOString();

  saveDB(db);
  return res.status(200).json({ data: repair });
});

// ================== 6. PHẢN ÁNH (/feedbacks) ==================
api.get('/feedbacks', requireAuth, (req, res) => {
  const db = loadDB();
  if (req.user.role === 'MANAGER') {
    return res.status(200).json({ data: db.feedbacks });
  }
  return res.status(200).json({ data: db.feedbacks.filter((f) => f.student_id === req.user.id) });
});

api.post('/feedbacks', requireAuth, requireRole('STUDENT'), (req, res) => {
  const { category = 'FEEDBACK', title, content } = req.body || {};
  if (!title || !content || !['FEEDBACK', 'COMPLAINT', 'CHECKOUT_REQUEST'].includes(category)) {
    return res.status(400).json({ error: 'Dữ liệu phản ánh không hợp lệ.' });
  }
  const db = loadDB();
  const fb = {
    feedback_id: `FB${String(db.feedbacks.length + 1).padStart(3, '0')}`,
    student_id: req.user.id,
    manager_id: null,
    category,
    title: String(title).trim(),
    content: String(content).trim(),
    status: 'PENDING',
    manager_reply: null,
    created_at: new Date().toISOString(),
  };
  db.feedbacks.push(fb);
  saveDB(db);
  return res.status(201).json({ data: fb });
});

// ================== 7. THÔNG BÁO (/notices) ==================
api.get('/notices', requireAuth, (req, res) => {
  const db = loadDB();
  return res.status(200).json({ data: db.notices });
});

api.post('/notices', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { title, content, target_scope = 'ALL', priority = 'NORMAL' } = req.body || {};
  if (!title || !content || !['NORMAL', 'IMPORTANT', 'URGENT'].includes(priority)) {
    return res.status(400).json({ error: 'Dữ liệu thông báo không hợp lệ.' });
  }
  const db = loadDB();
  const notice = {
    notice_id: `TB${String(db.notices.length + 1).padStart(3, '0')}`,
    manager_id: req.user.id,
    title: String(title).trim(),
    content: String(content).trim(),
    target_scope,
    priority,
    published_at: new Date().toISOString(),
  };
  db.notices.push(notice);
  saveDB(db);
  return res.status(201).json({ data: notice });
});

// ================== 8. SAO LƯU / KHÔI PHỤC (/system) ==================
api.get('/system/backup', requireAuth, requireRole('MANAGER'), (req, res) => {
  const db = loadDB();
  return res.status(200).json({ backup: db, exported_at: new Date().toISOString() });
});

api.post('/system/restore', requireAuth, requireRole('MANAGER'), (req, res) => {
  const { backup } = req.body || {};
  const requiredKeys = ['managerAccount', 'rooms', 'students', 'bills', 'repairs', 'feedbacks', 'notices'];
  if (!backup || !requiredKeys.every((k) => Array.isArray(backup[k]))) {
    return res.status(400).json({ error: 'Tệp sao lưu JSON không đúng cấu trúc 7 bảng.' });
  }
  saveDB(backup);
  return res.status(200).json({ message: 'Khôi phục dữ liệu thành công.' });
});

app.use('/api/v1', api);

// Phục vụ file tĩnh (nếu đặt cùng thư mục với index.html)
app.use(express.static(__dirname));

app.listen(PORT, () => {
  loadDB();
  console.log(`KTX B5 HUST API server đang chạy tại http://localhost:${PORT}/api/v1`);
});