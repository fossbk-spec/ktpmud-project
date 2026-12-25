'use strict';

/**
 * src/backend/server.js
 * Backend HTTP server khong dung thu vien ngoai (Zero external dependencies)
 * cho He thong Quan ly Ky tuc xa B5 HUST - Lop 173820, Nhom 62.
 *
 * Ho tro dong thoi:
 *  - Giao dien SPA tai src/frontend/ (chi serve thu muc frontend, khong lo backend/data)
 *  - API dong bo cho frontend: /api/health, /api/auth/login, /api/auth/forgot-password,
 *    /api/sync (GET/PUT), /api/reset, /api/audit-logs, /api/audit-logs/export
 *  - REST API /api/v1/* bam sat dac ta ERD (7 bang) trong bao cao, dung chung mot KTXStore
 *
 * Chay: npm start (hoac node backend/server.js)
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { KTXStore, buildVietQRUrl, sortAndSyncRoomsStudents } = require('./store');

// ------------------------------------------------------------- constants

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.csv': 'text/csv; charset=utf-8',
};

// Map trang thai giua KTXStore (tieng Viet) va REST API /api/v1 (enum ERD)
const invert = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));

const ROOM_STATUS_TO_API = { 'Còn trống': 'AVAILABLE', 'Đã đầy': 'FULL', 'Đang bảo trì': 'MAINTENANCE' };
const STAY_STATUS_TO_API = { 'Đang ở': 'ACTIVE', 'Chờ duyệt trả phòng': 'CHECKOUT_PENDING', 'Đã trả phòng': 'CHECKED_OUT' };
const BILL_STATUS_TO_API = { 'Chưa thanh toán': 'UNPAID', 'Chờ xác nhận': 'PENDING_VERIFY', 'Đã thanh toán': 'PAID' };
const REPAIR_STATUS_TO_API = { 'Đang chờ': 'NEW', 'Đang xử lý': 'IN_PROGRESS', 'Đã hoàn thành': 'DONE', 'Từ chối': 'REJECTED' };
const FEEDBACK_STATUS_TO_API = { 'Chờ xử lý': 'PENDING', 'Đã tiếp nhận': 'REVIEWED', 'Đã giải quyết': 'RESOLVED' };

const ROOM_STATUS_FROM_API = invert(ROOM_STATUS_TO_API);
const STAY_STATUS_FROM_API = invert(STAY_STATUS_TO_API);
const BILL_STATUS_FROM_API = invert(BILL_STATUS_TO_API);
const REPAIR_STATUS_FROM_API = invert(REPAIR_STATUS_TO_API);
const FEEDBACK_STATUS_FROM_API = invert(FEEDBACK_STATUS_TO_API);

const MSG_UNAUTHENTICATED = 'Chưa đăng nhập hoặc phiên làm việc đã hết hạn.';
const MSG_FORBIDDEN = 'Bạn không có quyền thực hiện thao tác này.';

// ------------------------------------------------------- pure utilities

function loadEnvFile(envPath) {
  if (!envPath || !fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

function hashPassword(plain) {
  return crypto.createHash('sha256').update(String(plain)).digest('hex');
}

function sanitizeStudent(student) {
  if (!student || typeof student !== 'object') return student;
  const { password, password_hash, password_salt, ...rest } = student;
  return rest;
}

function validateStudentRow(row) {
  if (!row || !row.student_id || !row.full_name || !row.email) {
    return { ok: false, error: 'Thiếu MSSV, họ tên hoặc email.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(row.email).trim())) {
    return { ok: false, error: 'Email không hợp lệ.' };
  }
  if (row.phone && !/^0\d{9}$/.test(String(row.phone).trim())) {
    return { ok: false, error: 'Số điện thoại không hợp lệ.' };
  }
  return { ok: true };
}

function calcBillTotal(roomFee, electricityFee = 0, waterFee = 0) {
  const fees = [roomFee, electricityFee, waterFee].map(Number);
  if (!fees.every(Number.isFinite)) throw new Error('Các khoản phí phải là số hợp lệ.');
  if (fees.some((f) => f < 0)) throw new Error('Các khoản phí không được âm.');
  return fees[0] + fees[1] + fees[2];
}

function isValidImageDataUrl(dataUrl) {
  if (!dataUrl) return { ok: true };
  if (typeof dataUrl !== 'string' || !/^data:image\/(jpeg|jpg|png|webp);base64,/.test(dataUrl)) {
    return { ok: false, status: 415, error: 'Chỉ chấp nhận ảnh jpg, png hoặc webp.' };
  }
  if (dataUrl.length > 2 * 1024 * 1024) {
    return { ok: false, status: 413, error: 'Dung lượng ảnh vượt quá giới hạn cho phép.' };
  }
  return { ok: true };
}

function monthToPeriod(monthStr) {
  const s = String(monthStr || '').trim();
  const match = /^(\d{2})\/(\d{4})$/.exec(s);
  return match ? `${match[2]}-${match[1]}` : s;
}

function periodToMonth(periodStr) {
  const s = String(periodStr || '').trim();
  const match = /^(\d{4})-(\d{2})$/.exec(s);
  return match ? `${match[2]}/${match[1]}` : s;
}

function parseBearerToken(req) {
  const auth = req.headers.authorization || '';
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() || null : null;
}

function generateId(prefix, existingList, field = 'id') {
  const existing = new Set(existingList.map((item) => item[field]));
  let num = existingList.length + 1;
  while (existing.has(`${prefix}${String(num).padStart(3, '0')}`)) num++;
  return `${prefix}${String(num).padStart(3, '0')}`;
}

const today = () => new Date().toLocaleDateString('vi-VN');
const clone = (obj) => JSON.parse(JSON.stringify(obj));

// ------------------------------------------------------------ http I/O

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendText(res, statusCode, contentType, text, extraHeaders = {}) {
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(text),
    ...extraHeaders,
  });
  res.end(text);
}

function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        const err = new Error('Payload vượt quá giới hạn dung lượng.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (_) {
        const err = new Error('Dữ liệu JSON không hợp lệ.');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function serveFrontendStatic(frontendDir, reqPath, res) {
  const notFound = () => sendJson(res, 404, { error: 'Không tìm thấy tài nguyên.' });
  const root = path.resolve(frontendDir);
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  const resolved = path.resolve(frontendDir, '.' + path.sep + safePath.replace(/^[/\\]+/, ''));

  if (!resolved.startsWith(root + path.sep) && resolved !== path.resolve(frontendDir, 'index.html')) {
    return notFound();
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) return notFound();

  const content = fs.readFileSync(resolved);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[path.extname(resolved).toLowerCase()] || 'application/octet-stream',
    'Content-Length': content.length,
  });
  res.end(content);
}

// ------------------------------------------------------ API <-> store maps

function mapRoomToApi(store, room) {
  const occ = store.db.students.filter((s) => s.room === room.id && s.status === 'Đang ở').length;
  return {
    room_id: room.id,
    room_name: `Phòng ${room.id}`,
    floor: Number(room.floor) || 1,
    capacity: Number(room.capacity) || 6,
    current_occupancy: occ,
    monthly_fee: Number(room.monthlyFee) || 800000,
    facilities_note: room.assets || '',
    status: ROOM_STATUS_TO_API[room.status] || 'AVAILABLE',
  };
}

function mapStudentToApi(s) {
  return sanitizeStudent({
    student_id: s.mssv,
    full_name: s.name,
    class_name: s.className || '',
    email: s.email || '',
    phone: s.phone || '',
    room_id: s.room || null,
    stay_status: STAY_STATUS_TO_API[s.status] || 'ACTIVE',
  });
}

function mapBillToApi(b) {
  const roomFee = Number(b.roomFee) || 0;
  const electricityFee = b.electricityFee !== undefined ? Number(b.electricityFee) : Number(b.utilFee) || 0;
  const waterFee = b.waterFee !== undefined ? Number(b.waterFee) : 0;
  return {
    bill_id: b.id,
    room_id: b.room,
    billing_period: monthToPeriod(b.month),
    room_fee: roomFee,
    electricity_fee: electricityFee,
    water_fee: waterFee,
    total_amount: roomFee + electricityFee + waterFee,
    payment_status: BILL_STATUS_TO_API[b.status] || 'UNPAID',
    transfer_note: `KTX B5 ${b.room} ${b.id} T${String(b.month || '').replace('/', '')}`,
    paid_at: b.paidAt || null,
  };
}

const mapRepairToApi = (r) => ({
  repair_id: r.id,
  room_id: r.room,
  reporter: r.reporter || '',
  category: r.asset || 'Khác',
  description: r.desc || '',
  image_data: r.image || null,
  status: REPAIR_STATUS_TO_API[r.status] || 'NEW',
  manager_reply: r.reply || null,
  date: r.date || '',
});

const mapFeedbackToApi = (f) => ({
  feedback_id: f.id,
  student: f.student || '',
  category: f.category || 'FEEDBACK',
  title: f.title || '',
  content: f.content || '',
  status: FEEDBACK_STATUS_TO_API[f.status] || 'PENDING',
  manager_reply: f.response || null,
  date: f.date || '',
});

const mapNoticeToApi = (n) => ({
  notice_id: n.id,
  title: n.title || '',
  content: n.content || '',
  target_scope: n.target || 'ALL',
  priority: n.priority || 'NORMAL',
  date: n.date || '',
});

// ------------------------------------------------------------------- app

function createApp({
  dbFile = null,
  auditFile = null,
  env = process.env,
  frontendDir = path.resolve(__dirname, '../frontend'),
} = {}) {
  const store = new KTXStore({ dbFile, auditFile, env });
  const save = () => store._persist(store.db);
  const resync = () => {
    sortAndSyncRoomsStudents(store.db);
    save();
  };
  const occupancy = (roomId) =>
    store.db.students.filter((s) => s.room === roomId && s.status === 'Đang ở').length;

  // ---- auth guards: tra ve session hoac null (da gui response loi) ----

  function requireSession(req, res) {
    const session = store.getSession(parseBearerToken(req));
    if (!session) {
      sendJson(res, 401, { message: MSG_UNAUTHENTICATED, error: MSG_UNAUTHENTICATED });
      return null;
    }
    return session;
  }

  function requireManager(req, res) {
    const session = requireSession(req, res);
    if (!session) return null;
    if (session.role !== 'manager') {
      store.audit.record({
        actor: session.username,
        role: session.role,
        action: 'RBAC_DENIED',
        resource: req.url,
        outcome: 'DENIED',
        detail: 'Sinh viên bị chặn truy cập endpoint quản trị',
      });
      sendJson(res, 403, { message: MSG_FORBIDDEN, error: MSG_FORBIDDEN });
      return null;
    }
    return session;
  }

  // ---- bang dinh tuyen: on(method, pattern, access, handler) ----
  // access: null (cong khai) | 'user' (da dang nhap) | 'manager'

  const routes = [];
  const on = (method, pattern, access, handler) => {
    const names = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, n) => (names.push(n), '([^/]+)')) + '$');
    routes.push({ method, re, names, access, handler });
  };

  // ---- handler dung chung giua /api va /api/v1 ----

  // errKey: ten truong loi trong body 400 (frontend cu dung "message", v1 dung "error")
  const changePassword = (errKey) => async ({ session, readBody, json }) => {
    const { old_password, new_password } = await readBody();
    if (!old_password || !new_password || String(new_password).length < 6) {
      return json(400, { [errKey]: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
    }
    store.changePassword(session, old_password, new_password);
    json(200, { message: 'Đổi mật khẩu thành công.' });
  };

  const forgotPassword = async ({ readBody, json }) => json(200, store.forgotPassword((await readBody()).email));

  const health = ({ json }) =>
    json(200, {
      status: 'ok',
      rooms: store.db.rooms.length,
      students: store.db.students.length,
      timestamp: new Date().toISOString(),
    });

  // ================== 0. HEALTH ==================
  on('GET', '/api/health', null, health);
  on('GET', '/api/v1/health', null, health);

  // ================== A. API DONG BO CHO FRONTEND SPA (/api/*) ==================
  on('POST', '/api/auth/login', null, async ({ readBody, json }) => {
    const body = await readBody();
    const result = store.login(body.username, body.password);
    if (!result) return json(401, { message: 'Tên đăng nhập hoặc mật khẩu không đúng!' });
    json(200, result);
  });
  on('POST', '/api/auth/forgot-password', null, forgotPassword);
  on('POST', '/api/auth/change-password', 'user', changePassword('message'));

  on('GET', '/api/sync', 'user', ({ session, json }) => json(200, { db: store.getDbForUser(session) }));
  on('PUT', '/api/sync', 'user', async ({ session, readBody, json }) => {
    const body = await readBody();
    json(200, { db: store.syncUpdate(session, body.db || body) });
  });
  on('POST', '/api/reset', 'user', ({ session, json }) => json(200, { db: store.reset(session) }));

  on('GET', '/api/audit-logs', 'user', ({ session, url, json }) => {
    const q = url.searchParams;
    json(200, {
      data: store.getAuditLogs(session, {
        action: q.get('action') || '',
        outcome: q.get('outcome') || '',
        actor: q.get('actor') || '',
        limit: q.get('limit') || 100,
      }),
    });
  });
  on('GET', '/api/audit-logs/export', 'manager', ({ res, url }) => {
    const csv = store.audit.toCSV(url.searchParams.get('limit') || 200);
    sendText(res, 200, 'text/csv; charset=utf-8', csv, {
      'Content-Disposition': 'attachment; filename="audit_logs.csv"',
    });
  });

  // ================== B. REST API /api/v1/* (DUNG CHUNG KTXStore) ==================
  on('POST', '/api/v1/auth/login', null, async ({ readBody, json }) => {
    const body = await readBody();
    if (!body.username || !body.password) return json(400, { error: 'Thiếu tên đăng nhập hoặc mật khẩu.' });
    const result = store.login(body.username, body.password);
    if (!result) return json(401, { error: 'Sai tài khoản hoặc mật khẩu.' });
    json(200, {
      token: result.token,
      role: result.user.role === 'manager' ? 'MANAGER' : 'STUDENT',
      user: sanitizeStudent(result.user),
    });
  });
  on('POST', '/api/v1/auth/change-password', 'user', changePassword('error'));
  on('POST', '/api/v1/auth/forgot-password', null, forgotPassword);

  // ---- Sinh vien ----
  on('GET', '/api/v1/students', 'manager', ({ url, json }) => {
    const roomFilter = url.searchParams.get('room_id');
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    let list = store.db.students.map(mapStudentToApi);
    if (roomFilter) list = list.filter((s) => s.room_id === roomFilter);
    if (q) {
      list = list.filter(
        (s) =>
          s.student_id.toLowerCase().includes(q) ||
          s.full_name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q)
      );
    }
    json(200, { data: list });
  });

  on('POST', '/api/v1/students/import', 'manager', async ({ session, readBody, json }) => {
    const rows = (await readBody()).students;
    if (!Array.isArray(rows) || rows.length === 0) {
      return json(400, { error: 'Danh sách sinh viên nạp vào không hợp lệ.' });
    }

    const backupDb = clone(store.db);
    // Rollback toan bo; audit chi ghi khi co ly do (auditDetail)
    const abort = (status, line, reason, auditDetail) => {
      store.db = backupDb;
      if (auditDetail) {
        store.audit.record({
          actor: session.username,
          role: 'manager',
          action: 'SYNC_ROLLBACK',
          resource: 'students/import',
          outcome: 'FAILED',
          detail: auditDetail,
        });
      }
      return json(status, { error: `Dòng ${line}: ${reason} (đã rollback).` });
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const line = i + 1;

      const check = validateStudentRow(row);
      if (!check.ok) {
        store.db = backupDb;
        store.audit.record({
          actor: session.username,
          role: 'manager',
          action: 'SYNC_ROLLBACK',
          resource: 'students/import',
          outcome: 'FAILED',
          detail: `Dòng ${line}: ${check.error}`,
        });
        return json(400, { error: `Dòng ${line}: ${check.error} (đã rollback).` });
      }

      const email = String(row.email).toLowerCase();
      if (store.db.students.some((s) => s.mssv === row.student_id || String(s.email || '').toLowerCase() === email)) {
        return abort(409, line, 'trùng MSSV hoặc email', `Dòng ${line}: trùng MSSV hoặc email`);
      }

      const roomId = row.room_id ? String(row.room_id).trim() : '';
      if (roomId) {
        const room = store.db.rooms.find((r) => r.id === roomId);
        if (!room) return abort(400, line, `phòng ${roomId} không tồn tại`);
        if (occupancy(roomId) >= (Number(room.capacity) || 6)) {
          return abort(409, line, `phòng ${roomId} đã đầy`);
        }
      }

      const password = row.password ? String(row.password) : crypto.randomBytes(18).toString('base64url');
      store.db.students.push({
        mssv: String(row.student_id).trim(),
        name: String(row.full_name).trim(),
        className: String(row.class_name || 'Chưa cập nhật').trim(),
        room: roomId || '',
        phone: String(row.phone || '').trim(),
        email: String(row.email).trim(),
        username: String(row.student_id).trim(),
        ...store.makePasswordCredential(password),
        status: roomId ? 'Đang ở' : 'Đã trả phòng',
      });
    }

    resync();
    store.audit.record({
      actor: session.username,
      role: 'manager',
      action: 'IMPORT_STUDENTS',
      resource: 'students/import',
      detail: `Nạp thành công ${rows.length} sinh viên`,
    });
    json(201, { message: `Đã nạp thành công ${rows.length} sinh viên.`, count: rows.length });
  });

  on('PATCH', '/api/v1/students/:id/room', 'manager', async ({ params, readBody, json }) => {
    const body = await readBody();
    const sv = store.db.students.find((s) => s.mssv === params.id);
    if (!sv) return json(404, { error: 'Không tìm thấy sinh viên.' });

    const targetRoomId = body.room_id === null || body.room_id === '' ? '' : String(body.room_id || '').trim();
    if (!targetRoomId) {
      sv.room = '';
      sv.status = 'Đã trả phòng';
    } else {
      const room = store.db.rooms.find((r) => r.id === targetRoomId);
      if (!room) return json(404, { error: 'Không tìm thấy phòng mới.' });
      const occ = occupancy(targetRoomId);
      if (sv.room !== targetRoomId && occ >= (Number(room.capacity) || 6)) {
        return json(409, { error: `Phòng ${targetRoomId} đã đầy (${occ}/${room.capacity}).` });
      }
      sv.room = targetRoomId;
      sv.status = 'Đang ở';
    }

    resync();
    json(200, { data: mapStudentToApi(sv) });
  });

  // ---- Phong o ----
  on('GET', '/api/v1/rooms', 'user', ({ json }) =>
    json(200, { data: store.db.rooms.map((r) => mapRoomToApi(store, r)) })
  );

  on('PUT', '/api/v1/rooms/:id', 'manager', async ({ params, readBody, json }) => {
    const room = store.db.rooms.find((r) => r.id === params.id);
    if (!room) return json(404, { error: 'Không tìm thấy phòng.' });

    const body = await readBody();
    if (body.capacity !== undefined) {
      if (typeof body.capacity !== 'number' || body.capacity < occupancy(room.id) || body.capacity <= 0) {
        return json(400, { error: 'Sức chứa phải > 0 và >= số sinh viên đang ở.' });
      }
      room.capacity = body.capacity;
      room.type = `Phòng ${body.capacity} người`;
    }
    if (body.monthly_fee !== undefined) {
      if (typeof body.monthly_fee !== 'number' || body.monthly_fee < 0) {
        return json(400, { error: 'Đơn giá phòng không hợp lệ.' });
      }
      room.monthlyFee = body.monthly_fee;
    }
    if (body.facilities_note !== undefined) room.assets = String(body.facilities_note);
    if (body.status && ROOM_STATUS_FROM_API[body.status]) room.status = ROOM_STATUS_FROM_API[body.status];

    resync();
    json(200, { data: mapRoomToApi(store, room) });
  });

  // ---- Hoa don & VietQR ----
  on('GET', '/api/v1/bills', 'user', ({ session, json }) => {
    const bills = session.role === 'manager' ? store.db.bills : store.db.bills.filter((b) => b.room === session.room);
    json(200, { data: bills.map(mapBillToApi) });
  });

  on('POST', '/api/v1/bills', 'manager', async ({ readBody, json }) => {
    const { room_id, billing_period, room_fee, electricity_fee = 0, water_fee = 0 } = await readBody();
    if (!room_id || !/^\d{4}-\d{2}$/.test(String(billing_period || ''))) {
      return json(400, { error: 'Thiếu room_id hoặc billing_period (định dạng YYYY-MM).' });
    }

    let total;
    try {
      total = calcBillTotal(room_fee, electricity_fee, water_fee);
    } catch (err) {
      return json(400, { error: err.message });
    }

    if (!store.db.rooms.some((r) => r.id === room_id)) return json(400, { error: 'Phòng không tồn tại.' });

    const month = periodToMonth(billing_period);
    if (store.db.bills.some((b) => b.room === room_id && (monthToPeriod(b.month) === billing_period || b.month === month))) {
      return json(409, { error: `Hóa đơn phòng ${room_id} kỳ ${billing_period} đã tồn tại.` });
    }

    const bill = {
      id: `HD-${billing_period.replace('-', '')}-${String(room_id).replace('-', '')}`,
      room: room_id,
      month,
      roomFee: Number(room_fee),
      utilFee: Number(electricity_fee) + Number(water_fee),
      electricityFee: Number(electricity_fee),
      waterFee: Number(water_fee),
      status: 'Chưa thanh toán',
      paidAt: null,
    };
    store.db.bills.unshift(bill);
    save();
    json(201, { data: { ...mapBillToApi(bill), total_amount: total } });
  });

  on('GET', '/api/v1/bills/:id/vietqr', 'user', ({ session, params, json }) => {
    const bill = store.db.bills.find((b) => b.id === params.id);
    if (!bill) return json(404, { error: 'Không tìm thấy hóa đơn.' });
    if (session.role === 'student' && bill.room !== session.room) {
      return json(403, { error: 'Bạn chỉ được xem hóa đơn phòng mình.' });
    }
    const qr = buildVietQRUrl(bill);
    json(200, {
      bill_id: bill.id,
      total_amount: qr.totalAmount,
      transfer_note: qr.transferInfo,
      qr_url: qr.url,
    });
  });

  on('PATCH', '/api/v1/bills/:id/status', 'manager', async ({ params, readBody, json }) => {
    const body = await readBody();
    if (!body.payment_status || !BILL_STATUS_FROM_API[body.payment_status]) {
      return json(400, { error: 'Trạng thái thanh toán không hợp lệ.' });
    }
    const bill = store.db.bills.find((b) => b.id === params.id);
    if (!bill) return json(404, { error: 'Không tìm thấy hóa đơn.' });
    bill.status = BILL_STATUS_FROM_API[body.payment_status];
    bill.paidAt = body.payment_status === 'PAID' ? new Date().toISOString() : null;
    save();
    json(200, { data: mapBillToApi(bill) });
  });

  // ---- Sua chua ----
  on('GET', '/api/v1/repairs', 'user', ({ session, json }) => {
    const list = session.role === 'manager' ? store.db.repairs : store.db.repairs.filter((r) => r.room === session.room);
    json(200, { data: list.map(mapRepairToApi) });
  });

  on('POST', '/api/v1/repairs', 'user', async ({ session, readBody, json }) => {
    if (session.role !== 'student') {
      return json(403, { error: 'Chỉ sinh viên mới gửi phiếu báo hỏng qua endpoint này.' });
    }
    const { category, description, image_data = null } = await readBody();
    if (!category || !description || String(description).trim().length < 10) {
      return json(400, { error: 'Mô tả sự cố phải có tối thiểu 10 ký tự.' });
    }
    const imgCheck = isValidImageDataUrl(image_data);
    if (!imgCheck.ok) return json(imgCheck.status, { error: imgCheck.error });

    const sv = store.db.students.find((s) => s.username === session.username);
    const repair = {
      id: generateId('SC', store.db.repairs),
      room: sv ? sv.room : session.room,
      asset: String(category),
      desc: String(description).trim(),
      image: image_data || '',
      reporter: sv ? `${sv.name} (${sv.mssv})` : session.username,
      date: today(),
      status: 'Đang chờ',
      reply: 'Chờ tiếp nhận',
    };
    store.db.repairs.unshift(repair);
    save();
    json(201, { data: mapRepairToApi(repair) });
  });

  on('PATCH', '/api/v1/repairs/:id', 'manager', async ({ params, readBody, json }) => {
    const { status, manager_reply } = await readBody();
    if (status && !REPAIR_STATUS_FROM_API[status]) {
      return json(400, { error: 'Trạng thái phiếu sửa chữa không hợp lệ.' });
    }
    if (status === 'DONE' && (!manager_reply || String(manager_reply).trim().length < 5)) {
      return json(400, { error: 'Khi đóng phiếu phải có phản hồi rõ nghĩa.' });
    }
    const repair = store.db.repairs.find((r) => r.id === params.id);
    if (!repair) return json(404, { error: 'Không tìm thấy phiếu sửa chữa.' });
    if (status) repair.status = REPAIR_STATUS_FROM_API[status];
    if (manager_reply !== undefined) repair.reply = String(manager_reply).trim();
    save();
    json(200, { data: mapRepairToApi(repair) });
  });

  // ---- Phan anh ----
  on('GET', '/api/v1/feedbacks', 'user', ({ session, json }) => {
    const list =
      session.role === 'manager'
        ? store.db.feedbacks
        : store.db.feedbacks.filter((f) => String(f.student || '').includes(session.mssv || session.username));
    json(200, { data: list.map(mapFeedbackToApi) });
  });

  on('POST', '/api/v1/feedbacks', 'user', async ({ session, readBody, json }) => {
    if (session.role !== 'student') {
      return json(403, { error: 'Chỉ sinh viên mới gửi phản ánh qua endpoint này.' });
    }
    const { category = 'FEEDBACK', title, content } = await readBody();
    if (!title || !content || !['FEEDBACK', 'COMPLAINT', 'CHECKOUT_REQUEST'].includes(category)) {
      return json(400, { error: 'Dữ liệu phản ánh không hợp lệ.' });
    }
    const sv = store.db.students.find((s) => s.username === session.username);
    const fb = {
      id: generateId('PA', store.db.feedbacks),
      student: sv ? `${sv.name} (${sv.mssv})` : session.username,
      category,
      title: String(title).trim(),
      content: String(content).trim(),
      date: today(),
      status: 'Chờ xử lý',
      response: '',
    };
    store.db.feedbacks.unshift(fb);
    save();
    json(201, { data: mapFeedbackToApi(fb) });
  });

  // ---- Thong bao ----
  on('GET', '/api/v1/notices', 'user', ({ json }) => json(200, { data: store.db.notices.map(mapNoticeToApi) }));

  on('POST', '/api/v1/notices', 'manager', async ({ readBody, json }) => {
    const { title, content, target_scope = 'Toàn bộ KTX B5', priority = 'NORMAL' } = await readBody();
    if (!title || !content || !['NORMAL', 'IMPORTANT', 'URGENT'].includes(priority)) {
      return json(400, { error: 'Dữ liệu thông báo không hợp lệ.' });
    }
    const notice = {
      id: generateId('TB', store.db.notices),
      title: String(title).trim(),
      target: String(target_scope),
      priority,
      content: String(content).trim(),
      date: today(),
    };
    store.db.notices.unshift(notice);
    save();
    json(201, { data: mapNoticeToApi(notice) });
  });

  // ---- Sao luu / Khoi phuc ----
  on('GET', '/api/v1/system/backup', 'manager', ({ json }) =>
    json(200, { backup: clone(store.db), exported_at: new Date().toISOString() })
  );

  on('POST', '/api/v1/system/restore', 'manager', async ({ session, readBody, json }) => {
    const backup = (await readBody()).backup;
    const arrayKeys = ['rooms', 'students', 'bills', 'repairs', 'feedbacks', 'notices'];
    if (!backup || !arrayKeys.every((k) => Array.isArray(backup[k]))) {
      return json(400, { error: 'Tệp sao lưu JSON không đúng cấu trúc.' });
    }
    if (!backup.managerAccount || typeof backup.managerAccount !== 'object') {
      backup.managerAccount = clone(store.db.managerAccount);
    }
    store.db = sortAndSyncRoomsStudents(clone(backup));
    save();
    store.audit.record({
      actor: session.username,
      role: 'manager',
      action: 'RESTORE_DATA',
      resource: 'system/restore',
      detail: 'Khôi phục dữ liệu từ bản sao lưu JSON',
    });
    json(200, { message: 'Khôi phục dữ liệu thành công.' });
  });

  // ---- dispatcher ----

  const guards = { user: requireSession, manager: requireManager };

  const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    try {
      for (const route of routes) {
        if (route.method !== method) continue;
        const m = route.re.exec(pathname);
        if (!m) continue;

        let session = null;
        if (route.access) {
          session = guards[route.access](req, res);
          if (!session) return;
        }
        const params = {};
        route.names.forEach((name, i) => (params[name] = decodeURIComponent(m[i + 1])));

        return await route.handler({
          req,
          res,
          url,
          session,
          params,
          readBody: () => readJsonBody(req),
          json: (status, payload) => sendJson(res, status, payload),
        });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: `Không tìm thấy endpoint ${method} ${pathname}.` });
      }

      // ================== C. FILE TINH (CHI src/frontend/) ==================
      if (method === 'GET' || method === 'HEAD') return serveFrontendStatic(frontendDir, pathname, res);

      return sendJson(res, 405, { error: 'Phương thức không được hỗ trợ.' });
    } catch (err) {
      const code = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
      const message = err ? err.message : 'Lỗi máy chủ nội bộ.';
      return sendJson(res, code, { message, error: message });
    }
  });

  return { server, store };
}

function startServer() {
  const srcRoot = path.resolve(__dirname, '..');
  loadEnvFile(path.join(srcRoot, '.env'));

  const port = Number(process.env.PORT) || 5000;
  const host = process.env.HOST || '127.0.0.1';
  const fromEnv = (key, fallback) => (process.env[key] ? path.resolve(srcRoot, process.env[key]) : fallback);
  const dbFile = fromEnv('DB_FILE', path.join(srcRoot, 'data', 'db.json'));
  const auditFile = fromEnv('AUDIT_LOG_FILE', path.join(srcRoot, 'data', 'audit.jsonl'));

  const { server, store } = createApp({ dbFile, auditFile, env: process.env });
  server.listen(port, host, () => {
    console.log(`[KTX B5 HUST] Server dang chay tai http://${host}:${port}`);
    console.log(`[KTX B5 HUST] REST API v1: http://${host}:${port}/api/v1`);
    console.log(`[KTX B5 HUST] Da nap ${store.db.rooms.length} phong, ${store.db.students.length} sinh vien synthetic`);
  });
  return server;
}

if (require.main === module) startServer();

module.exports = {
  createApp,
  startServer,
  loadEnvFile,
  hashPassword,
  sanitizeStudent,
  validateStudentRow,
  calcBillTotal,
  isValidImageDataUrl,
  monthToPeriod,
  periodToMonth,
  ROOM_STATUS_TO_API,
  ROOM_STATUS_FROM_API,
  STAY_STATUS_TO_API,
  STAY_STATUS_FROM_API,
  BILL_STATUS_TO_API,
  BILL_STATUS_FROM_API,
  REPAIR_STATUS_TO_API,
  REPAIR_STATUS_FROM_API,
  FEEDBACK_STATUS_TO_API,
  FEEDBACK_STATUS_FROM_API,
};
