require('dotenv').config();

const os = require('os');
const path = require('path');
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const { ensureExtendedSchema, registerExtendedRoutes } = require('./routes_extended');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('JWT_SECRET phải được đặt trong file .env và dài ít nhất 32 ký tự.');
  process.exit(1);
}

function buildPoolConfig() {
  const base = {
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true,
    decimalNumbers: true,
    allowPublicKeyRetrieval: true
  };

  if (process.env.DATABASE_URL) {
    const parsed = new URL(process.env.DATABASE_URL);
    const isLocal = ['localhost', '127.0.0.1'].includes(parsed.hostname);
    const useSsl = process.env.DB_SSL === 'true' || (!isLocal && process.env.DB_SSL !== 'false');
    return {
      ...base,
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'mems_db',
      ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: false } } : {})
    };
  }

  const host = process.env.DB_HOST || '127.0.0.1';
  const isLocal = ['localhost', '127.0.0.1'].includes(host);
  const useSsl = process.env.DB_SSL === 'true' || (!isLocal && process.env.DB_SSL !== 'false');

  return {
    ...base,
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mems_db',
    ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: false } } : {})
  };
}

const pool = mysql.createPool(buildPoolConfig());

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false }));

const VALID_ROLES = new Set(['DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR']);
const ROLE_LABELS = {
  DIRECTOR: 'Giám đốc',
  MANAGER: 'Nhân viên quản lý',
  ENGINEER: 'Kỹ sư y sinh',
  DOCTOR: 'Bác sĩ khoa/phòng'
};

let stateVersion = Date.now();
const sseClients = new Set();

function broadcastStateChanged(reason = 'update', actor = '') {
  stateVersion = Date.now();
  const payload = `event: state-changed\ndata: ${JSON.stringify({ version: stateVersion, reason, actor, at: new Date().toISOString() })}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

setInterval(() => {
  for (const res of sseClients) {
    try {
      res.write(': ping\n\n');
    } catch {
      sseClients.delete(res);
    }
  }
}, 25000);

function nowTimeStr() {
  return new Date().toLocaleTimeString('vi-VN', { hour12: false });
}

const numberOr = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

function validDateOrNull(value) {
  if (!value) return null;
  const s = String(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

async function addActivityLog(executor, displayName, actionText, logType = 'INFO') {
  await executor.execute(
    `INSERT INTO activity_logs (log_time, username, action_text, log_type, sort_order)
     VALUES (?, ?, ?, ?, 0)`,
    [nowTimeStr(), String(displayName || 'Hệ thống MEMS').slice(0, 150), String(actionText || ''), String(logType || 'INFO').slice(0, 20)]
  );
}

async function resolveUserFromToken(token) {
  if (!token) return null;
  const decoded = jwt.verify(token, JWT_SECRET);
  const [rows] = await pool.execute(
    'SELECT id, username, display_name, role, department, is_active FROM users WHERE id = ? LIMIT 1',
    [decoded.sub]
  );
  if (!rows.length) return null;
  const row = rows[0];
  if (!row.is_active) {
    const err = new Error('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Giám đốc.');
    err.status = 403;
    throw err;
  }
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name || row.username,
    role: VALID_ROLES.has(row.role) ? row.role : 'DOCTOR',
    department: row.department || ''
  };
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Bạn cần đăng nhập.' });
  try {
    const user = await resolveUserFromToken(token);
    if (!user) return res.status(401).json({ error: 'Tài khoản không tồn tại hoặc đã bị xóa.' });
    req.user = user;
    next();
  } catch (error) {
    if (error.status === 403) return res.status(403).json({ error: error.message });
    return res.status(401).json({ error: 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const names = allowedRoles.map(r => ROLE_LABELS[r] || r).join(' / ');
      return res.status(403).json({ error: `Bạn không có quyền thực hiện thao tác này. Chỉ ${names} mới được phép.` });
    }
    next();
  };
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Bạn đã thử đăng nhập quá nhiều lần. Hãy thử lại sau 15 phút.' }
});

async function getState(user = null) {
  const canViewCosts = user?.role === 'DIRECTOR';

  const [equipmentRows] = await pool.query(
    `SELECT id, name, brand, model, dept, risk, status, price, health, next_calib
     FROM equipment ORDER BY sort_order ASC, id ASC`
  );
  const [workOrderRows] = await pool.query(
    `SELECT wo_id, eq_id, eq_name, task, engineer, priority, status, created_at
     FROM work_orders ORDER BY sort_order ASC, wo_id DESC`
  );
  const [consumableRows] = await pool.query(
    `SELECT id, name, category, stock, min_threshold, unit, price
     FROM consumables ORDER BY sort_order ASC, id ASC`
  );
  const [logRows] = await pool.query(
    `SELECT log_time, username, action_text, log_type
     FROM activity_logs ORDER BY id DESC LIMIT 100`
  );

  return {
    version: stateVersion,
    canViewCosts,
    equipment: equipmentRows.map(r => ({
      id: r.id, name: r.name, brand: r.brand, model: r.model, dept: r.dept,
      risk: r.risk, status: r.status,
      price: canViewCosts ? Number(r.price) : null,
      health: Number(r.health),
      nextCalib: r.next_calib || ''
    })),
    workOrders: workOrderRows.map(r => ({
      woId: r.wo_id, eqId: r.eq_id, eqName: r.eq_name, task: r.task,
      engineer: r.engineer, priority: r.priority, status: r.status, createdAt: r.created_at
    })),
    consumables: consumableRows.map(r => ({
      id: r.id, name: r.name, category: r.category, stock: Number(r.stock),
      minThreshold: Number(r.min_threshold), unit: r.unit,
      price: canViewCosts ? Number(r.price) : null
    })),
    activityLogs: logRows.map(r => ({ time: r.log_time, user: r.username, action: r.action_text, type: r.log_type }))
  };
}

async function replaceState(state) {
  const equipmentRaw = Array.isArray(state.equipment) ? state.equipment : [];
  const workOrdersRaw = Array.isArray(state.workOrders) ? state.workOrders : [];
  const consumablesRaw = Array.isArray(state.consumables) ? state.consumables : [];
  const activityLogs = Array.isArray(state.activityLogs) ? state.activityLogs.slice(0, 100) : [];

  if (equipmentRaw.length > 2000 || workOrdersRaw.length > 5000 || consumablesRaw.length > 2000) {
    const error = new Error('Dữ liệu vượt giới hạn cho phép.');
    error.status = 400;
    throw error;
  }

  const seenEq = new Set();
  const equipment = equipmentRaw.filter(e => {
    const id = String(e?.id || '').trim();
    if (!id || seenEq.has(id)) return false;
    seenEq.add(id);
    return true;
  });

  const seenWo = new Set();
  const workOrders = workOrdersRaw.filter((w, idx) => {
    const woId = String(w?.woId || `WO-${idx + 1}`).trim();
    if (!woId || seenWo.has(woId)) return false;
    seenWo.add(woId);
    return true;
  });

  const seenCs = new Set();
  const consumables = consumablesRaw.filter(c => {
    const id = String(c?.id || '').trim();
    if (!id || seenCs.has(id)) return false;
    seenCs.add(id);
    return true;
  });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query('DELETE FROM activity_logs');
    await connection.query('DELETE FROM work_orders');
    await connection.query('DELETE FROM consumables');
    await connection.query('DELETE FROM equipment');

    for (let i = 0; i < equipment.length; i++) {
      const e = equipment[i];
      await connection.execute(
        `INSERT INTO equipment
         (id, name, brand, model, dept, risk, status, price, health, next_calib, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [String(e.id).trim(), String(e.name || ''), String(e.brand || ''), String(e.model || ''),
         String(e.dept || ''), String(e.risk || 'A').slice(0, 1), String(e.status || 'ACTIVE'),
         Math.max(0, numberOr(e.price)), Math.min(100, Math.max(0, Math.trunc(numberOr(e.health, 100)))),
         validDateOrNull(e.nextCalib), i]
      );
    }

    for (let i = 0; i < workOrders.length; i++) {
      const w = workOrders[i];
      await connection.execute(
        `INSERT INTO work_orders
         (wo_id, eq_id, eq_name, task, engineer, priority, status, created_at, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [String(w.woId || `WO-${i + 1}`).trim(), String(w.eqId || ''), String(w.eqName || ''),
         String(w.task || ''), String(w.engineer || ''), String(w.priority || 'NORMAL'),
         String(w.status || 'PENDING'), String(w.createdAt || ''), i]
      );
    }

    for (let i = 0; i < consumables.length; i++) {
      const c = consumables[i];
      await connection.execute(
        `INSERT INTO consumables (id, name, category, stock, min_threshold, unit, price, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [String(c.id).trim(), String(c.name || ''), String(c.category || ''),
         Math.max(0, Math.trunc(numberOr(c.stock))), Math.max(0, Math.trunc(numberOr(c.minThreshold))),
         String(c.unit || ''), Math.max(0, numberOr(c.price)), i]
      );
    }

    for (let i = activityLogs.length - 1; i >= 0; i--) {
      const log = activityLogs[i] || {};
      await connection.execute(
        `INSERT INTO activity_logs (log_time, username, action_text, log_type, sort_order)
         VALUES (?, ?, ?, ?, 0)`,
        [String(log.time || nowTimeStr()), String(log.user || ''), String(log.action || ''),
         String(log.type || 'INFO')]
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function nextWorkOrderId(executor) {
  const [allWo] = await executor.query('SELECT wo_id FROM work_orders');
  let maxNum = 0;
  for (const r of allWo) {
    const m = String(r.wo_id).match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  }
  return `WO-2610-${String(maxNum + 1).padStart(2, '0')}`;
}

// ==========================================
// HEALTH & REALTIME EVENTS (SSE)
// ==========================================
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', version: stateVersion });
  } catch (error) {
    console.error('Health check MySQL failed:', error.message);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.get('/api/events', async (req, res) => {
  const token = String(req.query.token || '');
  try {
    const user = await resolveUserFromToken(token);
    if (!user) return res.status(401).end();
  } catch {
    return res.status(401).end();
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  res.write(`event: connected\ndata: ${JSON.stringify({ version: stateVersion })}\n\n`);
  sseClients.add(res);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// ==========================================
// AUTHENTICATION
// ==========================================
app.post('/api/auth/login', loginLimiter, async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    if (!username || !password) return res.status(400).json({ error: 'Vui lòng nhập username và mật khẩu.' });

    const [rows] = await pool.execute(
      'SELECT id, username, password_hash, display_name, role, department, is_active FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ error: 'Username hoặc mật khẩu không chính xác.' });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({ error: 'Tài khoản này đang bị khóa. Vui lòng liên hệ Giám đốc.' });
    }

    const role = VALID_ROLES.has(user.role) ? user.role : 'DOCTOR';
    const displayName = user.display_name || user.username;
    const department = user.department || '';
    const token = jwt.sign({ sub: user.id, username: user.username, role }, JWT_SECRET, { expiresIn: '24h' });

    await addActivityLog(pool, displayName, `Đăng nhập hệ thống (${ROLE_LABELS[role]}${department ? ' - ' + department : ''})`, 'SUCCESS');
    broadcastStateChanged('login', displayName);

    res.json({
      token,
      user: { id: user.id, username: user.username, displayName, role, department }
    });
  } catch (error) { next(error); }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/change-password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    if (newPassword.length < 6) return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });

    const [rows] = await pool.execute('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [req.user.id]);
    if (!rows.length || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
      return res.status(400).json({ error: 'Mật khẩu hiện tại không chính xác.' });
    }
    const hash = await bcrypt.hash(newPassword, 12);
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.user.id]);
    await addActivityLog(pool, req.user.displayName, 'Đổi mật khẩu tài khoản thành công', 'SUCCESS');
    broadcastStateChanged('change-password', req.user.displayName);
    res.json({ message: 'Đổi mật khẩu thành công.' });
  } catch (error) { next(error); }
});

// ==========================================
// USER MANAGEMENT (DIRECTOR ONLY)
// ==========================================
app.get('/api/users', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, username, display_name, role, department, is_active, created_at FROM users ORDER BY FIELD(role, 'DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR'), id ASC"
    );
    res.json({
      users: rows.map(r => ({
        id: r.id,
        username: r.username,
        displayName: r.display_name,
        role: r.role,
        department: r.department || '',
        isActive: Boolean(r.is_active),
        createdAt: r.created_at
      }))
    });
  } catch (error) { next(error); }
});

app.post('/api/users', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    const displayName = String(req.body.displayName || '').trim().slice(0, 120);
    const role = VALID_ROLES.has(req.body.role) ? req.body.role : 'ENGINEER';
    const department = String(req.body.department || '').trim().slice(0, 180) || null;

    if (!username || username.length < 3 || username.length > 80) {
      return res.status(400).json({ error: 'Username phải từ 3 đến 80 ký tự.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có ít nhất 6 ký tự.' });
    }
    if (!displayName) {
      return res.status(400).json({ error: 'Vui lòng nhập họ tên hiển thị.' });
    }

    const [exists] = await pool.execute('SELECT id FROM users WHERE username = ? LIMIT 1', [username]);
    if (exists.length) {
      return res.status(409).json({ error: `Username "${username}" đã tồn tại.` });
    }

    const hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (username, password_hash, display_name, role, department, is_active) VALUES (?, ?, ?, ?, ?, 1)',
      [username, hash, displayName, role, department]
    );

    await addActivityLog(pool, req.user.displayName, `Tạo tài khoản ${ROLE_LABELS[role]}: ${displayName} (@${username})`, 'SUCCESS');
    broadcastStateChanged('user-created', req.user.displayName);

    res.status(201).json({
      user: { id: result.insertId, username, displayName, role, department: department || '', isActive: true }
    });
  } catch (error) { next(error); }
});

app.put('/api/users/:id', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({ error: 'ID tài khoản không hợp lệ.' });
    }

    const [rows] = await pool.execute('SELECT id, username, display_name, role, department, is_active FROM users WHERE id = ? LIMIT 1', [targetId]);
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
    const target = rows[0];

    const displayName = req.body.displayName !== undefined
      ? String(req.body.displayName).trim().slice(0, 120)
      : target.display_name;
    const role = req.body.role !== undefined && VALID_ROLES.has(req.body.role)
      ? req.body.role
      : target.role;
    const department = req.body.department !== undefined
      ? (String(req.body.department || '').trim().slice(0, 180) || null)
      : target.department;
    const isActive = req.body.isActive !== undefined ? (req.body.isActive ? 1 : 0) : target.is_active;
    const newPassword = req.body.newPassword ? String(req.body.newPassword) : '';

    if (!displayName) return res.status(400).json({ error: 'Họ tên hiển thị không được để trống.' });
    if (newPassword && newPassword.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }

    if (target.role === 'DIRECTOR' && (role !== 'DIRECTOR' || !isActive)) {
      const [directors] = await pool.query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'DIRECTOR' AND is_active = 1");
      if (directors[0].cnt <= 1) {
        return res.status(400).json({ error: 'Không thể hạ quyền hoặc khóa Giám đốc duy nhất còn lại.' });
      }
    }

    if (newPassword) {
      const hash = await bcrypt.hash(newPassword, 12);
      await pool.execute(
        'UPDATE users SET display_name = ?, role = ?, department = ?, is_active = ?, password_hash = ? WHERE id = ?',
        [displayName, role, department, isActive, hash, targetId]
      );
    } else {
      await pool.execute(
        'UPDATE users SET display_name = ?, role = ?, department = ?, is_active = ? WHERE id = ?',
        [displayName, role, department, isActive, targetId]
      );
    }

    await addActivityLog(pool, req.user.displayName, `Cập nhật tài khoản @${target.username} (${ROLE_LABELS[role]}, ${isActive ? 'Hoạt động' : 'Đã khóa'})`, 'INFO');
    broadcastStateChanged('user-updated', req.user.displayName);

    res.json({ message: 'Đã cập nhật tài khoản thành công.' });
  } catch (error) { next(error); }
});

app.delete('/api/users/:id', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ error: 'Bạn không thể tự xóa tài khoản đang đăng nhập.' });
    }
    const [rows] = await pool.execute('SELECT id, username, role FROM users WHERE id = ? LIMIT 1', [targetId]);
    if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy tài khoản.' });

    if (rows[0].role === 'DIRECTOR') {
      const [directors] = await pool.query("SELECT COUNT(*) AS cnt FROM users WHERE role = 'DIRECTOR' AND is_active = 1");
      if (directors[0].cnt <= 1) {
        return res.status(400).json({ error: 'Không thể xóa Giám đốc duy nhất còn lại.' });
      }
    }

    await pool.execute('DELETE FROM users WHERE id = ?', [targetId]);
    await addActivityLog(pool, req.user.displayName, `Xóa tài khoản @${rows[0].username}`, 'ALERT');
    broadcastStateChanged('user-deleted', req.user.displayName);
    res.json({ message: 'Đã xóa tài khoản.' });
  } catch (error) { next(error); }
});

// ==========================================
// SHARED STATE & PER-RECORD CRUD APIs
// ==========================================
app.get('/api/state', requireAuth, async (req, res, next) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await getState(req.user));
  } catch (error) { next(error); }
});

app.put('/api/state', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    await replaceState(req.body || {});
    await addActivityLog(pool, req.user.displayName, 'Khôi phục / Đồng bộ toàn bộ dữ liệu hệ thống', 'INFO');
    broadcastStateChanged('state-replaced', req.user.displayName);
    res.json({ message: 'Đã lưu toàn bộ dữ liệu vào MySQL.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

// --- EQUIPMENT CRUD ---
// Chỉ Giám đốc và Nhân viên quản lý được thêm mới thiết bị vào tài sản bệnh viện
app.post('/api/equipment', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
  try {
    const e = req.body || {};
    const id = String(e.id || '').trim();
    const name = String(e.name || '').trim();
    if (!id || !name) return res.status(400).json({ error: 'Mã thiết bị và Tên thiết bị là bắt buộc.' });

    const [exists] = await pool.execute('SELECT id FROM equipment WHERE id = ? LIMIT 1', [id]);
    if (exists.length) return res.status(409).json({ error: `Mã thiết bị "${id}" đã tồn tại. Vui lòng chọn mã khác.` });

    const [[minRow]] = await pool.query('SELECT COALESCE(MIN(sort_order), 0) AS minOrder FROM equipment');
    const sortOrder = Number(minRow.minOrder) - 1;
    const price = req.user.role === 'DIRECTOR' ? Math.max(0, numberOr(e.price, 0)) : 0;

    await pool.execute(
      `INSERT INTO equipment (id, name, brand, model, dept, risk, status, price, health, next_calib, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, name, String(e.brand || ''), String(e.model || ''), String(e.dept || ''),
       String(e.risk || 'A').slice(0, 1), String(e.status || 'ACTIVE'),
       price, Math.min(100, Math.max(0, Math.trunc(numberOr(e.health, 100)))),
       validDateOrNull(e.nextCalib), sortOrder]
    );

    await addActivityLog(pool, req.user.displayName, `Thêm mới thiết bị ${id} (${name}) vào ${e.dept || ''}`, 'SUCCESS');
    broadcastStateChanged('equipment-created', req.user.displayName);
    res.status(201).json({ message: 'Đã thêm thiết bị vào MySQL.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

// Giám đốc: sửa toàn bộ kể cả giá; Quản lý: sửa hồ sơ (giữ nguyên giá); Kỹ sư: chỉ cập nhật trạng thái/độ bền/hạn KĐ
app.put('/api/equipment/:id', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER'), async (req, res, next) => {
  try {
    const origId = String(req.params.id || '').trim();
    const e = req.body || {};

    const [rows] = await pool.execute('SELECT * FROM equipment WHERE id = ? LIMIT 1', [origId]);
    if (!rows.length) return res.status(404).json({ error: `Không tìm thấy thiết bị ${origId}.` });
    const cur = rows[0];

    if (req.user.role === 'ENGINEER') {
      const status = String(e.status || cur.status);
      const health = Math.min(100, Math.max(0, Math.trunc(numberOr(e.health, cur.health))));
      const nextCalib = validDateOrNull(e.nextCalib !== undefined ? e.nextCalib : cur.next_calib);

      await pool.execute(
        'UPDATE equipment SET status = ?, health = ?, next_calib = ? WHERE id = ?',
        [status, health, nextCalib, origId]
      );
      await addActivityLog(pool, req.user.displayName, `Kỹ sư cập nhật tình trạng kỹ thuật ${origId} (${status}, độ bền ${health}%)`, 'INFO');
      broadcastStateChanged('equipment-updated', req.user.displayName);
      return res.json({ message: 'Đã cập nhật thông số kỹ thuật vào MySQL.', state: await getState(req.user) });
    }

    const newId = String(e.id || origId).trim();
    const name = String(e.name || '').trim();
    if (!newId || !name) return res.status(400).json({ error: 'Mã thiết bị và Tên thiết bị là bắt buộc.' });

    if (newId !== origId) {
      const [dup] = await pool.execute('SELECT id FROM equipment WHERE id = ? LIMIT 1', [newId]);
      if (dup.length) return res.status(409).json({ error: `Mã thiết bị "${newId}" đã tồn tại.` });
    }

    // Chỉ Giám đốc được sửa giá trị đầu tư; Nhân viên quản lý giữ nguyên giá cũ trong MySQL
    const price = req.user.role === 'DIRECTOR'
      ? Math.max(0, numberOr(e.price, cur.price))
      : Number(cur.price);

    await pool.execute(
      `UPDATE equipment
       SET id = ?, name = ?, brand = ?, model = ?, dept = ?, risk = ?, status = ?, price = ?, health = ?, next_calib = ?
       WHERE id = ?`,
      [newId, name, String(e.brand || ''), String(e.model || ''), String(e.dept || ''),
       String(e.risk || 'A').slice(0, 1), String(e.status || 'ACTIVE'),
       price, Math.min(100, Math.max(0, Math.trunc(numberOr(e.health, 100)))),
       validDateOrNull(e.nextCalib), origId]
    );

    await addActivityLog(pool, req.user.displayName, `Cập nhật hồ sơ thiết bị ${newId} (${name})`, 'INFO');
    broadcastStateChanged('equipment-updated', req.user.displayName);
    res.json({ message: 'Đã cập nhật thiết bị trong MySQL.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

// Báo hỏng thiết bị (Bác sĩ khoa/phòng hoặc bất kỳ nhân sự nào đều báo hỏng khẩn cấp được)
app.post('/api/equipment/:id/report-broken', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR'), async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const id = String(req.params.id || '').trim();
    const note = String(req.body.note || 'Báo hỏng từ khoa lâm sàng - yêu cầu Kỹ sư kiểm tra khẩn').trim();

    await connection.beginTransaction();
    const [rows] = await connection.execute('SELECT id, name, dept FROM equipment WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ error: `Không tìm thấy thiết bị ${id}.` });
    }

    await connection.execute("UPDATE equipment SET status = 'BROKEN' WHERE id = ?", [id]);

    const woId = await nextWorkOrderId(connection);
    const [[minRow]] = await connection.query('SELECT COALESCE(MIN(sort_order), 0) AS minOrder FROM work_orders');
    const createdAt = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

    await connection.execute(
      `INSERT INTO work_orders (wo_id, eq_id, eq_name, task, engineer, priority, status, created_at, sort_order)
       VALUES (?, ?, ?, ?, ?, 'CRITICAL', 'PENDING', ?, ?)`,
      [woId, id, rows[0].name, `[Báo hỏng] ${note}`, `Yêu cầu bởi ${req.user.displayName}`, createdAt, Number(minRow.minOrder) - 1]
    );

    await addActivityLog(connection, req.user.displayName, `Báo hỏng khẩn thiết bị ${id} (${rows[0].name}) → Tạo phiếu ${woId}`, 'ALERT');
    await connection.commit();
    broadcastStateChanged('equipment-broken', req.user.displayName);
    res.json({ message: `Đã báo hỏng ${id} và lập phiếu ${woId} gửi Kỹ sư Y sinh.`, woId, state: await getState(req.user) });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

// Khôi phục nhanh thiết bị sau sửa chữa: chỉ Kỹ sư y sinh & Giám đốc
app.post('/api/equipment/:id/quick-fix', requireAuth, requireRole('DIRECTOR', 'ENGINEER'), async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    const [rows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) return res.status(404).json({ error: `Không tìm thấy thiết bị ${id}.` });

    await pool.execute(
      "UPDATE equipment SET status = 'ACTIVE', health = GREATEST(health, 92) WHERE id = ?",
      [id]
    );

    await addActivityLog(pool, req.user.displayName, `Khôi phục hoạt động thiết bị ${id} (${rows[0].name})`, 'SUCCESS');
    broadcastStateChanged('equipment-quickfix', req.user.displayName);
    res.json({ message: 'Đã khôi phục thiết bị.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

app.delete('/api/equipment/:id', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    const [rows] = await pool.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) return res.status(404).json({ error: `Không tìm thấy thiết bị ${id}.` });

    await pool.execute('DELETE FROM equipment WHERE id = ?', [id]);
    await addActivityLog(pool, req.user.displayName, `Xóa thiết bị ${id} (${rows[0].name})`, 'ALERT');
    broadcastStateChanged('equipment-deleted', req.user.displayName);
    res.json({ message: 'Đã xóa thiết bị khỏi MySQL.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

// --- WORK ORDERS CRUD ---
// Tất cả vai trò đều có thể tạo phiếu bảo trì / báo hỏng (Bác sĩ tạo yêu cầu, Quản lý lập lịch định kỳ, Kỹ sư lập phiếu sửa)
app.post('/api/work-orders', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR'), async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const w = req.body || {};
    const eqId = String(w.eqId || '').trim();
    const task = String(w.task || '').trim();
    const engineer = String(w.engineer || req.user.displayName).trim();
    const priority = String(w.priority || 'NORMAL').trim();
    if (!eqId || !task) return res.status(400).json({ error: 'Vui lòng chọn thiết bị và nhập nội dung công việc.' });

    await connection.beginTransaction();
    const [eqRows] = await connection.execute('SELECT id, name FROM equipment WHERE id = ? LIMIT 1', [eqId]);
    const eqName = eqRows.length ? eqRows[0].name : String(w.eqName || eqId);

    const woId = await nextWorkOrderId(connection);
    const [[minRow]] = await connection.query('SELECT COALESCE(MIN(sort_order), 0) AS minOrder FROM work_orders');
    const createdAt = String(w.createdAt || new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }));

    await connection.execute(
      `INSERT INTO work_orders (wo_id, eq_id, eq_name, task, engineer, priority, status, created_at, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)`,
      [woId, eqId, eqName, task, engineer, priority, createdAt, Number(minRow.minOrder) - 1]
    );

    if (eqRows.length && priority === 'CRITICAL') {
      await connection.execute("UPDATE equipment SET status = 'MAINTENANCE' WHERE id = ?", [eqId]);
    }

    await addActivityLog(connection, req.user.displayName, `Tạo phiếu bảo trì ${woId} cho ${eqId}`, 'INFO');
    await connection.commit();
    broadcastStateChanged('workorder-created', req.user.displayName);
    res.status(201).json({ message: `Đã lưu phiếu ${woId} vào MySQL.`, woId, state: await getState(req.user) });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

// Chỉ Kỹ sư y sinh & Giám đốc được tiếp nhận xử lý và nghiệm thu hoàn tất phiếu bảo trì
app.patch('/api/work-orders/:woId/status', requireAuth, requireRole('DIRECTOR', 'ENGINEER'), async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    const woId = String(req.params.woId || '').trim();
    const nextStatus = String(req.body.status || '').trim();
    if (!['PENDING', 'PROGRESS', 'COMPLETED'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Trạng thái phiếu không hợp lệ.' });
    }

    await connection.beginTransaction();
    const [rows] = await connection.execute('SELECT wo_id, eq_id FROM work_orders WHERE wo_id = ? LIMIT 1', [woId]);
    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ error: `Không tìm thấy phiếu ${woId}.` });
    }

    await connection.execute('UPDATE work_orders SET status = ?, engineer = ? WHERE wo_id = ?', [nextStatus, req.user.displayName, woId]);
    if (nextStatus === 'PROGRESS') {
      await connection.execute("UPDATE equipment SET status = 'MAINTENANCE' WHERE id = ?", [rows[0].eq_id]);
    } else if (nextStatus === 'COMPLETED') {
      await connection.execute("UPDATE equipment SET status = 'ACTIVE', health = LEAST(100, health + 15) WHERE id = ?", [rows[0].eq_id]);
    }

    await addActivityLog(connection, req.user.displayName, `Chuyển phiếu ${woId} sang ${nextStatus}`, 'SUCCESS');
    await connection.commit();
    broadcastStateChanged('workorder-status', req.user.displayName);
    res.json({ message: `Đã cập nhật phiếu ${woId}.`, state: await getState(req.user) });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

app.delete('/api/work-orders/:woId', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    const woId = String(req.params.woId || '').trim();
    const [rows] = await pool.execute('SELECT wo_id FROM work_orders WHERE wo_id = ? LIMIT 1', [woId]);
    if (!rows.length) return res.status(404).json({ error: `Không tìm thấy phiếu ${woId}.` });

    await pool.execute('DELETE FROM work_orders WHERE wo_id = ?', [woId]);
    await addActivityLog(pool, req.user.displayName, `Xóa phiếu bảo trì ${woId}`, 'ALERT');
    broadcastStateChanged('workorder-deleted', req.user.displayName);
    res.json({ message: `Đã xóa phiếu ${woId}.`, state: await getState(req.user) });
  } catch (error) { next(error); }
});

// --- CONSUMABLES CRUD ---
// Giám đốc & Quản lý: nhập & xuất kho; Kỹ sư: chỉ xuất linh kiện thay thế (delta < 0); Bác sĩ: chỉ xem
app.patch('/api/consumables/:id/stock', requireAuth, requireRole('DIRECTOR', 'MANAGER', 'ENGINEER'), async (req, res, next) => {
  try {
    const id = String(req.params.id || '').trim();
    const delta = Math.trunc(numberOr(req.body.delta, 0));

    if (req.user.role === 'ENGINEER' && delta > 0) {
      return res.status(403).json({ error: 'Kỹ sư chỉ được xuất linh kiện thay thế; việc nhập kho thuộc Phòng Quản lý hoặc Giám đốc.' });
    }

    const [rows] = await pool.execute('SELECT id, name, stock FROM consumables WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) return res.status(404).json({ error: `Không tìm thấy vật tư ${id}.` });

    const newStock = Math.max(0, Number(rows[0].stock) + delta);
    await pool.execute('UPDATE consumables SET stock = ? WHERE id = ?', [newStock, id]);
    const verb = delta < 0 ? `Xuất kho (${delta})` : `Nhập kho (+${delta})`;
    await addActivityLog(pool, req.user.displayName, `${verb} ${rows[0].name} → Tồn: ${newStock}`, 'INFO');
    broadcastStateChanged('consumable-stock', req.user.displayName);
    res.json({ message: 'Đã lưu tồn kho vào MySQL.', stock: newStock, state: await getState(req.user) });
  } catch (error) { next(error); }
});

app.post('/api/consumables/restock-low', requireAuth, requireRole('DIRECTOR', 'MANAGER'), async (req, res, next) => {
  try {
    await pool.query('UPDATE consumables SET stock = min_threshold * 2 + 10 WHERE stock <= min_threshold');
    await addActivityLog(pool, req.user.displayName, 'Nhập bổ sung tự động toàn bộ vật tư dưới định mức', 'SUCCESS');
    broadcastStateChanged('consumable-restock', req.user.displayName);
    res.json({ message: 'Đã nhập bổ sung vật tư vào MySQL.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

// --- ACTIVITY LOGS ---
app.post('/api/logs', requireAuth, async (req, res, next) => {
  try {
    const action = String(req.body.action || '').trim();
    const type = String(req.body.type || 'INFO').trim();
    if (!action) return res.status(400).json({ error: 'Nội dung nhật ký không được để trống.' });
    await addActivityLog(pool, req.user.displayName, action, type);
    broadcastStateChanged('log-added', req.user.displayName);
    res.status(201).json({ state: await getState(req.user) });
  } catch (error) { next(error); }
});

app.delete('/api/logs', requireAuth, requireRole('DIRECTOR'), async (req, res, next) => {
  try {
    await pool.query('DELETE FROM activity_logs');
    broadcastStateChanged('logs-cleared', req.user.displayName);
    res.json({ message: 'Đã xóa nhật ký hoạt động.', state: await getState(req.user) });
  } catch (error) { next(error); }
});

// ==========================================
// EXTENDED HOSPITAL SUBSYSTEM ROUTES
// ==========================================
registerExtendedRoutes(app, {
  pool, requireAuth, requireRole, addActivityLog, broadcastStateChanged, getState, validDateOrNull, numberOr
});

// ==========================================
// STATIC FRONTEND
// ==========================================
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Lỗi máy chủ. Hãy kiểm tra cấu hình Backend/MySQL.' });
});

async function ensureSchemaAndSeedUsers() {
  // Tự động tạo đủ 5 bảng nếu deploy lên Cloud MySQL mới (TiDB Cloud / Aiven / Railway...)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(80) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      display_name VARCHAR(120) NOT NULL,
      role ENUM('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR') NOT NULL DEFAULT 'ENGINEER',
      department VARCHAR(180) NULL DEFAULT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS equipment (
      id VARCHAR(50) NOT NULL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      brand VARCHAR(180) NOT NULL,
      model VARCHAR(180) NOT NULL,
      dept VARCHAR(180) NOT NULL,
      risk CHAR(1) NOT NULL DEFAULT 'A',
      status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
      price DECIMAL(14,3) NOT NULL DEFAULT 0,
      health TINYINT UNSIGNED NOT NULL DEFAULT 100,
      next_calib DATE NULL,
      sort_order INT NOT NULL DEFAULT 0,
      INDEX idx_equipment_dept (dept),
      INDEX idx_equipment_status (status)
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS work_orders (
      wo_id VARCHAR(50) NOT NULL PRIMARY KEY,
      eq_id VARCHAR(50) NOT NULL,
      eq_name VARCHAR(255) NOT NULL,
      task TEXT NOT NULL,
      engineer VARCHAR(150) NOT NULL,
      priority VARCHAR(30) NOT NULL,
      status VARCHAR(30) NOT NULL,
      created_at VARCHAR(80) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      INDEX idx_work_orders_equipment (eq_id),
      INDEX idx_work_orders_status (status)
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS consumables (
      id VARCHAR(50) NOT NULL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      category VARCHAR(150) NOT NULL,
      stock INT UNSIGNED NOT NULL DEFAULT 0,
      min_threshold INT UNSIGNED NOT NULL DEFAULT 0,
      unit VARCHAR(50) NOT NULL,
      price DECIMAL(14,3) NOT NULL DEFAULT 0,
      sort_order INT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      log_time VARCHAR(40) NOT NULL,
      username VARCHAR(150) NOT NULL,
      action_text TEXT NOT NULL,
      log_type VARCHAR(20) NOT NULL DEFAULT 'INFO',
      sort_order INT NOT NULL DEFAULT 0,
      INDEX idx_activity_logs_order (sort_order)
    ) ENGINE=InnoDB
  `);

  await ensureExtendedSchema(pool);

  const [roleCol] = await pool.query("SHOW COLUMNS FROM users LIKE 'role'");
  if (!roleCol.length) {
    await pool.query("ALTER TABLE users ADD COLUMN role ENUM('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR') NOT NULL DEFAULT 'ENGINEER' AFTER display_name");
    await pool.query("UPDATE users SET role = 'DIRECTOR'");
    console.log('Đã nâng cấp bảng users: bổ sung cột phân quyền 4 vai trò.');
  } else if (!String(roleCol[0].Type).includes('ENGINEER')) {
    await pool.query("ALTER TABLE users MODIFY COLUMN role ENUM('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR', 'STAFF') NOT NULL DEFAULT 'ENGINEER'");
    await pool.query("UPDATE users SET role = 'MANAGER' WHERE role = 'STAFF'");
    await pool.query("ALTER TABLE users MODIFY COLUMN role ENUM('DIRECTOR', 'MANAGER', 'ENGINEER', 'DOCTOR') NOT NULL DEFAULT 'ENGINEER'");
    console.log('Đã nâng cấp cột role lên 4 vai trò chuẩn bệnh viện (Giám đốc / Quản lý / Kỹ sư / Bác sĩ).');
  }

  const [deptCol] = await pool.query("SHOW COLUMNS FROM users LIKE 'department'");
  if (!deptCol.length) {
    await pool.query('ALTER TABLE users ADD COLUMN department VARCHAR(180) NULL DEFAULT NULL AFTER role');
    console.log('Đã bổ sung cột department (Khoa/Phòng) cho bảng users.');
  }

  const [activeCol] = await pool.query("SHOW COLUMNS FROM users LIKE 'is_active'");
  if (!activeCol.length) {
    await pool.query('ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER department');
  }

  // Đảm bảo tài khoản Giám đốc gốc tồn tại
  const adminUsername = process.env.ADMIN_USERNAME || '123';
  const adminPassword = process.env.ADMIN_PASSWORD || '123';
  const adminDisplayName = process.env.ADMIN_DISPLAY_NAME || 'Giám đốc MEMS';
  const [existingAdmin] = await pool.execute('SELECT id, role FROM users WHERE username = ? LIMIT 1', [adminUsername]);
  if (!existingAdmin.length) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await pool.execute(
      "INSERT INTO users (username, password_hash, display_name, role, department, is_active) VALUES (?, ?, ?, 'DIRECTOR', 'Ban Giám đốc', 1)",
      [adminUsername, hash, adminDisplayName]
    );
    console.log(`Đã tạo tài khoản Giám đốc: ${adminUsername}`);
  } else if (existingAdmin[0].role !== 'DIRECTOR') {
    await pool.execute("UPDATE users SET role = 'DIRECTOR', is_active = 1 WHERE id = ?", [existingAdmin[0].id]);
  }

  // Tạo sẵn 3 tài khoản mẫu thực tế (chỉ tạo nếu chưa có username tương ứng)
  const sampleUsers = [
    { username: 'quanly', password: '123456', displayName: 'Trần Minh Quân', role: 'MANAGER', department: 'Phòng Vật tư - TBYT' },
    { username: 'kysu', password: '123456', displayName: 'Kỹ sư Nguyễn Hoàng Nam', role: 'ENGINEER', department: 'Tổ Kỹ thuật Y sinh' },
    { username: 'bacsi', password: '123456', displayName: 'BS.CKII Phạm Thu Hà', role: 'DOCTOR', department: 'Hồi sức tích cực (ICU)' }
  ];

  for (const s of sampleUsers) {
    const [found] = await pool.execute('SELECT id FROM users WHERE username = ? LIMIT 1', [s.username]);
    if (!found.length) {
      const hash = await bcrypt.hash(s.password, 12);
      await pool.execute(
        'INSERT INTO users (username, password_hash, display_name, role, department, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [s.username, hash, s.displayName, s.role, s.department]
      );
      console.log(`Đã tạo tài khoản mẫu ${ROLE_LABELS[s.role]}: ${s.username} / ${s.password}`);
    }
  }
}

function getLanUrls(port) {
  const urls = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const iface of ifaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        urls.push(`http://${iface.address}:${port}`);
      }
    }
  }
  return urls;
}

async function start() {
  await pool.query('SELECT 1');
  await ensureSchemaAndSeedUsers();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MEMS đang chạy tại: http://localhost:${PORT}`);
    const lanUrls = getLanUrls(PORT);
    if (lanUrls.length) {
      console.log('Địa chỉ cho máy khác trong cùng mạng LAN:');
      lanUrls.forEach(u => console.log('  ->', u));
    }
    console.log('API status:', `http://localhost:${PORT}/api/health`);
  });
}

start().catch(error => {
  console.error('Không thể khởi động MEMS:', error.message);
  console.error('Hãy kiểm tra MySQL đang chạy, database đã tạo và thông tin .env chính xác.');
  process.exit(1);
});
