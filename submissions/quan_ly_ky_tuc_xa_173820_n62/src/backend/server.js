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
const ROOM_STATUS_TO_API = {
  'Còn trống': 'AVAILABLE',
  'Đã đầy': 'FULL',
  'Đang bảo trì': 'MAINTENANCE',
};
const ROOM_STATUS_FROM_API = {
  AVAILABLE: 'Còn trống',
  FULL: 'Đã đầy',
  MAINTENANCE: 'Đang bảo trì',
};

const STAY_STATUS_TO_API = {
  'Đang ở': 'ACTIVE',
  'Chờ duyệt trả phòng': 'CHECKOUT_PENDING',
  'Đã trả phòng': 'CHECKED_OUT',
};
const STAY_STATUS_FROM_API = {
  ACTIVE: 'Đang ở',
  CHECKOUT_PENDING: 'Chờ duyệt trả phòng',
  CHECKED_OUT: 'Đã trả phòng',
};

const BILL_STATUS_TO_API = {
  'Chưa thanh toán': 'UNPAID',
  'Chờ xác nhận': 'PENDING_VERIFY',
  'Đã thanh toán': 'PAID',
};
const BILL_STATUS_FROM_API = {
  UNPAID: 'Chưa thanh toán',
  PENDING_VERIFY: 'Chờ xác nhận',
  PAID: 'Đã thanh toán',
};

const REPAIR_STATUS_TO_API = {
  'Đang chờ': 'NEW',
  'Đang xử lý': 'IN_PROGRESS',
  'Đã hoàn thành': 'DONE',
  'Từ chối': 'REJECTED',
};
const REPAIR_STATUS_FROM_API = {
  NEW: 'Đang chờ',
  IN_PROGRESS: 'Đang xử lý',
  DONE: 'Đã hoàn thành',
  REJECTED: 'Từ chối',
};

const FEEDBACK_STATUS_TO_API = {
  'Chờ xử lý': 'PENDING',
  'Đã tiếp nhận': 'REVIEWED',
  'Đã giải quyết': 'RESOLVED',
};
const FEEDBACK_STATUS_FROM_API = {
  PENDING: 'Chờ xử lý',
  REVIEWED: 'Đã tiếp nhận',
  RESOLVED: 'Đã giải quyết',
};

function loadEnvFile(envPath) {
  if (!envPath || !fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function hashPassword(plain) {
  return crypto.createHash('sha256').update(String(plain)).digest('hex');
}

function sanitizeStudent(student) {
  if (!student || typeof student !== 'object') return student;
  const { password, password_hash, ...rest } = student;
  return rest;
}

function validateStudentRow(row) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^0\d{9}$/;

  if (!row || !row.student_id || !row.full_name || !row.email) {
    return { ok: false, error: 'Thiếu MSSV, họ tên hoặc email.' };
  }
  if (!emailRegex.test(String(row.email).trim())) {
    return { ok: false, error: 'Email không hợp lệ.' };
  }
  if (row.phone && !phoneRegex.test(String(row.phone).trim())) {
    return { ok: false, error: 'Số điện thoại không hợp lệ.' };
  }
  return { ok: true };
}

function calcBillTotal(roomFee, electricityFee = 0, waterFee = 0) {
  const rf = Number(roomFee);
  const ef = Number(electricityFee);
  const wf = Number(waterFee);
  if (!Number.isFinite(rf) || !Number.isFinite(ef) || !Number.isFinite(wf)) {
    throw new Error('Các khoản phí phải là số hợp lệ.');
  }
  if (rf < 0 || ef < 0 || wf < 0) {
    throw new Error('Các khoản phí không được âm.');
  }
  return rf + ef + wf;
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
  if (match) return `${match[2]}-${match[1]}`;
  if (/^\d{4}-\d{2}$/.test(s)) return s;
  return s;
}

function periodToMonth(periodStr) {
  const s = String(periodStr || '').trim();
  const match = /^(\d{4})-(\d{2})$/.exec(s);
  if (match) return `${match[2]}/${match[1]}`;
  return s;
}

function parseBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim() || null;
}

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

function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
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
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(JSON.parse(raw));
      } catch (_) {
        const err = new Error('Dữ liệu JSON không hợp lệ.');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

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
  const utilFee = Number(b.utilFee) || 0;
  const electricityFee = b.electricityFee !== undefined ? Number(b.electricityFee) : utilFee;
  const waterFee = b.waterFee !== undefined ? Number(b.waterFee) : 0;
  const period = monthToPeriod(b.month);
  return {
    bill_id: b.id,
    room_id: b.room,
    billing_period: period,
    room_fee: roomFee,
    electricity_fee: electricityFee,
    water_fee: waterFee,
    total_amount: roomFee + electricityFee + waterFee,
    payment_status: BILL_STATUS_TO_API[b.status] || 'UNPAID',
    transfer_note: `KTX B5 ${b.room} ${b.id} T${String(b.month || '').replace('/', '')}`,
    paid_at: b.paidAt || null,
  };
}

function mapRepairToApi(r) {
  return {
    repair_id: r.id,
    room_id: r.room,
    reporter: r.reporter || '',
    category: r.asset || 'Khác',
    description: r.desc || '',
    image_data: r.image || null,
    status: REPAIR_STATUS_TO_API[r.status] || 'NEW',
    manager_reply: r.reply || null,
    date: r.date || '',
  };
}

function mapFeedbackToApi(f) {
  return {
    feedback_id: f.id,
    student: f.student || '',
    category: f.category || 'FEEDBACK',
    title: f.title || '',
    content: f.content || '',
    status: FEEDBACK_STATUS_TO_API[f.status] || 'PENDING',
    manager_reply: f.response || null,
    date: f.date || '',
  };
}

function mapNoticeToApi(n) {
  return {
    notice_id: n.id,
    title: n.title || '',
    content: n.content || '',
    target_scope: n.target || 'ALL',
    priority: n.priority || 'NORMAL',
    date: n.date || '',
  };
}

function generateId(prefix, existingList, field = 'id') {
  const existing = new Set(existingList.map((item) => item[field]));
  let num = existingList.length + 1;
  while (existing.has(`${prefix}${String(num).padStart(3, '0')}`)) {
    num++;
  }
  return `${prefix}${String(num).padStart(3, '0')}`;
}

function serveFrontendStatic(frontendDir, reqPath, res) {
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  const resolved = path.resolve(frontendDir, '.' + path.sep + safePath.replace(/^[/\\]+/, ''));

  if (!resolved.startsWith(path.resolve(frontendDir) + path.sep) && resolved !== path.resolve(frontendDir, 'index.html')) {
    sendJson(res, 404, { error: 'Không tìm thấy tài nguyên.' });
    return;
  }

  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    sendJson(res, 404, { error: 'Không tìm thấy tài nguyên.' });
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const content = fs.readFileSync(resolved);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': content.length,
  });
  res.end(content);
}

function createApp({
  dbFile = null,
  auditFile = null,
  env = process.env,
  frontendDir = path.resolve(__dirname, '../frontend'),
} = {}) {
  const store = new KTXStore({ dbFile, auditFile, env });

  function requireSession(req, res) {
    const token = parseBearerToken(req);
    const session = store.getSession(token);
    if (!session) {
      sendJson(res, 401, {
        message: 'Chưa đăng nhập hoặc phiên làm việc đã hết hạn.',
        error: 'Chưa đăng nhập hoặc phiên làm việc đã hết hạn.',
      });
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
      sendJson(res, 403, {
        message: 'Bạn không có quyền thực hiện thao tác này.',
        error: 'Bạn không có quyền thực hiện thao tác này.',
      });
      return null;
    }
    return session;
  }

  const server = http.createServer(async (req, res) => {
    setCorsHeaders(req, res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    try {
      // ================== 0. HEALTH CHECK ==================
      if (method === 'GET' && (pathname === '/api/health' || pathname === '/api/v1/health')) {
        return sendJson(res, 200, {
          status: 'ok',
          rooms: store.db.rooms.length,
          students: store.db.students.length,
          timestamp: new Date().toISOString(),
        });
      }

      // ================== A. API ĐỒNG BỘ CHO FRONTEND SPA (/api/*) ==================
      if (method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJsonBody(req);
        const result = store.login(body.username, body.password);
        if (!result) {
          return sendJson(res, 401, { message: 'Tên đăng nhập hoặc mật khẩu không đúng!' });
        }
        return sendJson(res, 200, result);
      }

      if (method === 'POST' && pathname === '/api/auth/forgot-password') {
        const body = await readJsonBody(req);
        const result = store.forgotPassword(body.email);
        return sendJson(res, 200, result);
      }

      if (method === 'GET' && pathname === '/api/sync') {
        const session = requireSession(req, res);
        if (!session) return;
        return sendJson(res, 200, { db: store.getDbForUser(session) });
      }

      if (method === 'PUT' && pathname === '/api/sync') {
        const session = requireSession(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const payloadDb = body.db || body;
        const nextDb = store.syncUpdate(session, payloadDb);
        return sendJson(res, 200, { db: nextDb });
      }

      if (method === 'POST' && pathname === '/api/reset') {
        const session = requireSession(req, res);
        if (!session) return;
        const resetDb = store.reset(session);
        return sendJson(res, 200, { db: resetDb });
      }

      if (method === 'GET' && pathname === '/api/audit-logs') {
        const session = requireSession(req, res);
        if (!session) return;
        const logs = store.getAuditLogs(session, {
          action: url.searchParams.get('action') || '',
          outcome: url.searchParams.get('outcome') || '',
          actor: url.searchParams.get('actor') || '',
          limit: url.searchParams.get('limit') || 100,
        });
        return sendJson(res, 200, { data: logs });
      }

      if (method === 'GET' && pathname === '/api/audit-logs/export') {
        const session = requireManager(req, res);
        if (!session) return;
        const csv = store.audit.toCSV(url.searchParams.get('limit') || 200);
        return sendText(res, 200, 'text/csv; charset=utf-8', csv, {
          'Content-Disposition': 'attachment; filename="audit_logs.csv"',
        });
      }

      // ================== B. REST API /api/v1/* (DÙNG CHUNG KTXStore) ==================
      if (method === 'POST' && pathname === '/api/v1/auth/login') {
        const body = await readJsonBody(req);
        if (!body.username || !body.password) {
          return sendJson(res, 400, { error: 'Thiếu tên đăng nhập hoặc mật khẩu.' });
        }
        const result = store.login(body.username, body.password);
        if (!result) {
          return sendJson(res, 401, { error: 'Sai tài khoản hoặc mật khẩu.' });
        }
        return sendJson(res, 200, {
          token: result.token,
          role: result.user.role === 'manager' ? 'MANAGER' : 'STUDENT',
          user: sanitizeStudent(result.user),
        });
      }

      if (method === 'POST' && pathname === '/api/v1/auth/change-password') {
        const session = requireSession(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const { old_password, new_password } = body;
        if (!old_password || !new_password || String(new_password).length < 6) {
          return sendJson(res, 400, { error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' });
        }
        if (session.role === 'manager') {
          if (store.db.managerAccount.password !== String(old_password)) {
            return sendJson(res, 401, { error: 'Mật khẩu hiện tại không đúng.' });
          }
          store.db.managerAccount.password = String(new_password);
        } else {
          const sv = store.db.students.find((s) => s.username === session.username);
          if (!sv || sv.password !== String(old_password)) {
            return sendJson(res, 401, { error: 'Mật khẩu hiện tại không đúng.' });
          }
          sv.password = String(new_password);
        }
        store._persist(store.db);
        store.audit.record({
          actor: session.username,
          role: session.role,
          action: 'CHANGE_PASSWORD',
          resource: 'auth',
          detail: 'Đổi mật khẩu thành công',
        });
        return sendJson(res, 200, { message: 'Đổi mật khẩu thành công.' });
      }

      if (method === 'POST' && pathname === '/api/v1/auth/forgot-password') {
        const body = await readJsonBody(req);
        if (!body.email) {
          return sendJson(res, 400, { error: 'Vui lòng nhập email.' });
        }
        const clean = String(body.email).trim().toLowerCase();
        const exists =
          String(store.db.managerAccount.email || '').toLowerCase() === clean ||
          store.db.students.some((s) => String(s.email || '').toLowerCase() === clean);
        if (!exists) {
          return sendJson(res, 404, { error: 'Không tìm thấy tài khoản với email này.' });
        }
        store.audit.record({
          actor: clean,
          role: 'user',
          action: 'FORGOT_PASSWORD',
          resource: 'auth',
          detail: 'Ghi nhận yêu cầu khôi phục mật khẩu (mô phỏng)',
        });
        return sendJson(res, 200, {
          message: 'Đã ghi nhận yêu cầu khôi phục mật khẩu (bản demo mô phỏng gửi email).',
        });
      }

      // ---- Sinh viên ----
      if (method === 'GET' && pathname === '/api/v1/students') {
        const session = requireManager(req, res);
        if (!session) return;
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
        return sendJson(res, 200, { data: list });
      }

      if (method === 'POST' && pathname === '/api/v1/students/import') {
        const session = requireManager(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const rows = body.students;
        if (!Array.isArray(rows) || rows.length === 0) {
          return sendJson(res, 400, { error: 'Danh sách sinh viên nạp vào không hợp lệ.' });
        }

        const backupDb = JSON.parse(JSON.stringify(store.db));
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
            return sendJson(res, 400, { error: `Dòng ${line}: ${check.error} (đã rollback).` });
          }

          const duplicate = store.db.students.some(
            (s) => s.mssv === row.student_id || String(s.email || '').toLowerCase() === String(row.email).toLowerCase()
          );
          if (duplicate) {
            store.db = backupDb;
            store.audit.record({
              actor: session.username,
              role: 'manager',
              action: 'SYNC_ROLLBACK',
              resource: 'students/import',
              outcome: 'FAILED',
              detail: `Dòng ${line}: trùng MSSV hoặc email`,
            });
            return sendJson(res, 409, { error: `Dòng ${line}: trùng MSSV hoặc email (đã rollback).` });
          }

          const roomId = row.room_id ? String(row.room_id).trim() : '';
          if (roomId) {
            const room = store.db.rooms.find((r) => r.id === roomId);
            if (!room) {
              store.db = backupDb;
              return sendJson(res, 400, { error: `Dòng ${line}: phòng ${roomId} không tồn tại (đã rollback).` });
            }
            const currentOcc = store.db.students.filter((s) => s.room === roomId && s.status === 'Đang ở').length;
            if (currentOcc >= (Number(room.capacity) || 6)) {
              store.db = backupDb;
              return sendJson(res, 409, { error: `Dòng ${line}: phòng ${roomId} đã đầy (đã rollback).` });
            }
          }

          store.db.students.push({
            mssv: String(row.student_id).trim(),
            name: String(row.full_name).trim(),
            className: String(row.class_name || 'Chưa cập nhật').trim(),
            room: roomId || '',
            phone: String(row.phone || '').trim(),
            email: String(row.email).trim(),
            username: String(row.student_id).trim(),
            password: row.password ? String(row.password) : crypto.randomBytes(9).toString('base64url'),
            status: roomId ? 'Đang ở' : 'Đã trả phòng',
          });
        }

        sortAndSyncRoomsStudents(store.db);
        store._persist(store.db);
        store.audit.record({
          actor: session.username,
          role: 'manager',
          action: 'IMPORT_STUDENTS',
          resource: 'students/import',
          detail: `Nạp thành công ${rows.length} sinh viên`,
        });
        return sendJson(res, 201, { message: `Đã nạp thành công ${rows.length} sinh viên.`, count: rows.length });
      }

      const patchStudentRoomMatch = /^\/api\/v1\/students\/([^/]+)\/room$/.exec(pathname);
      if (method === 'PATCH' && patchStudentRoomMatch) {
        const session = requireManager(req, res);
        if (!session) return;
        const studentId = decodeURIComponent(patchStudentRoomMatch[1]);
        const body = await readJsonBody(req);
        const sv = store.db.students.find((s) => s.mssv === studentId);
        if (!sv) return sendJson(res, 404, { error: 'Không tìm thấy sinh viên.' });

        const targetRoomId = body.room_id === null || body.room_id === '' ? '' : String(body.room_id || '').trim();
        if (!targetRoomId) {
          sv.room = '';
          sv.status = 'Đã trả phòng';
        } else {
          const room = store.db.rooms.find((r) => r.id === targetRoomId);
          if (!room) return sendJson(res, 404, { error: 'Không tìm thấy phòng mới.' });
          const occ = store.db.students.filter((s) => s.room === targetRoomId && s.status === 'Đang ở').length;
          if (sv.room !== targetRoomId && occ >= (Number(room.capacity) || 6)) {
            return sendJson(res, 409, { error: `Phòng ${targetRoomId} đã đầy (${occ}/${room.capacity}).` });
          }
          sv.room = targetRoomId;
          sv.status = 'Đang ở';
        }

        sortAndSyncRoomsStudents(store.db);
        store._persist(store.db);
        return sendJson(res, 200, { data: mapStudentToApi(sv) });
      }

      // ---- Phòng ở ----
      if (method === 'GET' && pathname === '/api/v1/rooms') {
        const session = requireSession(req, res);
        if (!session) return;
        return sendJson(res, 200, { data: store.db.rooms.map((r) => mapRoomToApi(store, r)) });
      }

      const putRoomMatch = /^\/api\/v1\/rooms\/([^/]+)$/.exec(pathname);
      if (method === 'PUT' && putRoomMatch) {
        const session = requireManager(req, res);
        if (!session) return;
        const roomId = decodeURIComponent(putRoomMatch[1]);
        const room = store.db.rooms.find((r) => r.id === roomId);
        if (!room) return sendJson(res, 404, { error: 'Không tìm thấy phòng.' });

        const body = await readJsonBody(req);
        const occ = store.db.students.filter((s) => s.room === room.id && s.status === 'Đang ở').length;
        if (body.capacity !== undefined) {
          if (typeof body.capacity !== 'number' || body.capacity < occ || body.capacity <= 0) {
            return sendJson(res, 400, { error: 'Sức chứa phải > 0 và >= số sinh viên đang ở.' });
          }
          room.capacity = body.capacity;
          room.type = `Phòng ${body.capacity} người`;
        }
        if (body.monthly_fee !== undefined) {
          if (typeof body.monthly_fee !== 'number' || body.monthly_fee < 0) {
            return sendJson(res, 400, { error: 'Đơn giá phòng không hợp lệ.' });
          }
          room.monthlyFee = body.monthly_fee;
        }
        if (body.facilities_note !== undefined) {
          room.assets = String(body.facilities_note);
        }
        if (body.status && ROOM_STATUS_FROM_API[body.status]) {
          room.status = ROOM_STATUS_FROM_API[body.status];
        }
        sortAndSyncRoomsStudents(store.db);
        store._persist(store.db);
        return sendJson(res, 200, { data: mapRoomToApi(store, room) });
      }

      // ---- Hóa đơn & VietQR ----
      if (method === 'GET' && pathname === '/api/v1/bills') {
        const session = requireSession(req, res);
        if (!session) return;
        const bills =
          session.role === 'manager'
            ? store.db.bills
            : store.db.bills.filter((b) => b.room === session.room);
        return sendJson(res, 200, { data: bills.map(mapBillToApi) });
      }

      if (method === 'POST' && pathname === '/api/v1/bills') {
        const session = requireManager(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const { room_id, billing_period, room_fee, electricity_fee = 0, water_fee = 0 } = body;
        if (!room_id || !/^\d{4}-\d{2}$/.test(String(billing_period || ''))) {
          return sendJson(res, 400, { error: 'Thiếu room_id hoặc billing_period (định dạng YYYY-MM).' });
        }

        let total;
        try {
          total = calcBillTotal(room_fee, electricity_fee, water_fee);
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }

        if (!store.db.rooms.some((r) => r.id === room_id)) {
          return sendJson(res, 400, { error: 'Phòng không tồn tại.' });
        }

        const month = periodToMonth(billing_period);
        const exists = store.db.bills.some(
          (b) => b.room === room_id && (monthToPeriod(b.month) === billing_period || b.month === month)
        );
        if (exists) {
          return sendJson(res, 409, { error: `Hóa đơn phòng ${room_id} kỳ ${billing_period} đã tồn tại.` });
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
        store._persist(store.db);
        return sendJson(res, 201, { data: { ...mapBillToApi(bill), total_amount: total } });
      }

      const billQrMatch = /^\/api\/v1\/bills\/([^/]+)\/vietqr$/.exec(pathname);
      if (method === 'GET' && billQrMatch) {
        const session = requireSession(req, res);
        if (!session) return;
        const billId = decodeURIComponent(billQrMatch[1]);
        const bill = store.db.bills.find((b) => b.id === billId);
        if (!bill) return sendJson(res, 404, { error: 'Không tìm thấy hóa đơn.' });
        if (session.role === 'student' && bill.room !== session.room) {
          return sendJson(res, 403, { error: 'Bạn chỉ được xem hóa đơn phòng mình.' });
        }
        const qr = buildVietQRUrl(bill);
        return sendJson(res, 200, {
          bill_id: bill.id,
          total_amount: qr.totalAmount,
          transfer_note: qr.transferInfo,
          qr_url: qr.url,
        });
      }

      const billStatusMatch = /^\/api\/v1\/bills\/([^/]+)\/status$/.exec(pathname);
      if (method === 'PATCH' && billStatusMatch) {
        const session = requireManager(req, res);
        if (!session) return;
        const billId = decodeURIComponent(billStatusMatch[1]);
        const body = await readJsonBody(req);
        if (!body.payment_status || !BILL_STATUS_FROM_API[body.payment_status]) {
          return sendJson(res, 400, { error: 'Trạng thái thanh toán không hợp lệ.' });
        }
        const bill = store.db.bills.find((b) => b.id === billId);
        if (!bill) return sendJson(res, 404, { error: 'Không tìm thấy hóa đơn.' });
        bill.status = BILL_STATUS_FROM_API[body.payment_status];
        bill.paidAt = body.payment_status === 'PAID' ? new Date().toISOString() : null;
        store._persist(store.db);
        return sendJson(res, 200, { data: mapBillToApi(bill) });
      }

      // ---- Sửa chữa ----
      if (method === 'GET' && pathname === '/api/v1/repairs') {
        const session = requireSession(req, res);
        if (!session) return;
        const list =
          session.role === 'manager'
            ? store.db.repairs
            : store.db.repairs.filter((r) => r.room === session.room);
        return sendJson(res, 200, { data: list.map(mapRepairToApi) });
      }

      if (method === 'POST' && pathname === '/api/v1/repairs') {
        const session = requireSession(req, res);
        if (!session) return;
        if (session.role !== 'student') {
          return sendJson(res, 403, { error: 'Chỉ sinh viên mới gửi phiếu báo hỏng qua endpoint này.' });
        }
        const body = await readJsonBody(req);
        const { category, description, image_data = null } = body;
        if (!category || !description || String(description).trim().length < 10) {
          return sendJson(res, 400, { error: 'Mô tả sự cố phải có tối thiểu 10 ký tự.' });
        }
        const imgCheck = isValidImageDataUrl(image_data);
        if (!imgCheck.ok) {
          return sendJson(res, imgCheck.status, { error: imgCheck.error });
        }

        const sv = store.db.students.find((s) => s.username === session.username);
        const repair = {
          id: generateId('SC', store.db.repairs),
          room: sv ? sv.room : session.room,
          asset: String(category),
          desc: String(description).trim(),
          image: image_data || '',
          reporter: sv ? `${sv.name} (${sv.mssv})` : session.username,
          date: new Date().toLocaleDateString('vi-VN'),
          status: 'Đang chờ',
          reply: 'Chờ tiếp nhận',
        };
        store.db.repairs.unshift(repair);
        store._persist(store.db);
        return sendJson(res, 201, { data: mapRepairToApi(repair) });
      }

      const patchRepairMatch = /^\/api\/v1\/repairs\/([^/]+)$/.exec(pathname);
      if (method === 'PATCH' && patchRepairMatch) {
        const session = requireManager(req, res);
        if (!session) return;
        const repairId = decodeURIComponent(patchRepairMatch[1]);
        const body = await readJsonBody(req);
        const { status, manager_reply } = body;
        if (status && !REPAIR_STATUS_FROM_API[status]) {
          return sendJson(res, 400, { error: 'Trạng thái phiếu sửa chữa không hợp lệ.' });
        }
        if (status === 'DONE' && (!manager_reply || String(manager_reply).trim().length < 5)) {
          return sendJson(res, 400, { error: 'Khi đóng phiếu phải có phản hồi rõ nghĩa.' });
        }
        const repair = store.db.repairs.find((r) => r.id === repairId);
        if (!repair) return sendJson(res, 404, { error: 'Không tìm thấy phiếu sửa chữa.' });
        if (status) repair.status = REPAIR_STATUS_FROM_API[status];
        if (manager_reply !== undefined) repair.reply = String(manager_reply).trim();
        store._persist(store.db);
        return sendJson(res, 200, { data: mapRepairToApi(repair) });
      }

      // ---- Phản ánh ----
      if (method === 'GET' && pathname === '/api/v1/feedbacks') {
        const session = requireSession(req, res);
        if (!session) return;
        const list =
          session.role === 'manager'
            ? store.db.feedbacks
            : store.db.feedbacks.filter((f) => String(f.student || '').includes(session.mssv || session.username));
        return sendJson(res, 200, { data: list.map(mapFeedbackToApi) });
      }

      if (method === 'POST' && pathname === '/api/v1/feedbacks') {
        const session = requireSession(req, res);
        if (!session) return;
        if (session.role !== 'student') {
          return sendJson(res, 403, { error: 'Chỉ sinh viên mới gửi phản ánh qua endpoint này.' });
        }
        const body = await readJsonBody(req);
        const { category = 'FEEDBACK', title, content } = body;
        if (!title || !content || !['FEEDBACK', 'COMPLAINT', 'CHECKOUT_REQUEST'].includes(category)) {
          return sendJson(res, 400, { error: 'Dữ liệu phản ánh không hợp lệ.' });
        }
        const sv = store.db.students.find((s) => s.username === session.username);
        const fb = {
          id: generateId('PA', store.db.feedbacks),
          student: sv ? `${sv.name} (${sv.mssv})` : session.username,
          category,
          title: String(title).trim(),
          content: String(content).trim(),
          date: new Date().toLocaleDateString('vi-VN'),
          status: 'Chờ xử lý',
          response: '',
        };
        store.db.feedbacks.unshift(fb);
        store._persist(store.db);
        return sendJson(res, 201, { data: mapFeedbackToApi(fb) });
      }

      // ---- Thông báo ----
      if (method === 'GET' && pathname === '/api/v1/notices') {
        const session = requireSession(req, res);
        if (!session) return;
        return sendJson(res, 200, { data: store.db.notices.map(mapNoticeToApi) });
      }

      if (method === 'POST' && pathname === '/api/v1/notices') {
        const session = requireManager(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const { title, content, target_scope = 'Toàn bộ KTX B5', priority = 'NORMAL' } = body;
        if (!title || !content || !['NORMAL', 'IMPORTANT', 'URGENT'].includes(priority)) {
          return sendJson(res, 400, { error: 'Dữ liệu thông báo không hợp lệ.' });
        }
        const notice = {
          id: generateId('TB', store.db.notices),
          title: String(title).trim(),
          target: String(target_scope),
          priority,
          content: String(content).trim(),
          date: new Date().toLocaleDateString('vi-VN'),
        };
        store.db.notices.unshift(notice);
        store._persist(store.db);
        return sendJson(res, 201, { data: mapNoticeToApi(notice) });
      }

      // ---- Sao lưu / Khôi phục ----
      if (method === 'GET' && pathname === '/api/v1/system/backup') {
        const session = requireManager(req, res);
        if (!session) return;
        return sendJson(res, 200, {
          backup: JSON.parse(JSON.stringify(store.db)),
          exported_at: new Date().toISOString(),
        });
      }

      if (method === 'POST' && pathname === '/api/v1/system/restore') {
        const session = requireManager(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const backup = body.backup;
        const arrayKeys = ['rooms', 'students', 'bills', 'repairs', 'feedbacks', 'notices'];
        if (!backup || !arrayKeys.every((k) => Array.isArray(backup[k]))) {
          return sendJson(res, 400, { error: 'Tệp sao lưu JSON không đúng cấu trúc.' });
        }
        if (!backup.managerAccount || typeof backup.managerAccount !== 'object') {
          backup.managerAccount = JSON.parse(JSON.stringify(store.db.managerAccount));
        }
        store.db = sortAndSyncRoomsStudents(JSON.parse(JSON.stringify(backup)));
        store._persist(store.db);
        store.audit.record({
          actor: session.username,
          role: 'manager',
          action: 'RESTORE_DATA',
          resource: 'system/restore',
          detail: 'Khôi phục dữ liệu từ bản sao lưu JSON',
        });
        return sendJson(res, 200, { message: 'Khôi phục dữ liệu thành công.' });
      }

      // Unknown API route
      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: `Không tìm thấy endpoint ${method} ${pathname}.` });
      }

      // ================== C. FILE TĨNH (CHỈ src/frontend/) ==================
      if (method === 'GET' || method === 'HEAD') {
        return serveFrontendStatic(frontendDir, pathname, res);
      }

      return sendJson(res, 405, { error: 'Phương thức không được hỗ trợ.' });
    } catch (err) {
      const code = err && Number.isInteger(err.statusCode) ? err.statusCode : 500;
      return sendJson(res, code, {
        message: err ? err.message : 'Lỗi máy chủ nội bộ.',
        error: err ? err.message : 'Lỗi máy chủ nội bộ.',
      });
    }
  });

  return { server, store };
}

function startServer() {
  const srcRoot = path.resolve(__dirname, '..');
  loadEnvFile(path.join(srcRoot, '.env'));

  const port = Number(process.env.PORT) || 5000;
  const host = process.env.HOST || '127.0.0.1';
  const dbFile = process.env.DB_FILE
    ? path.resolve(srcRoot, process.env.DB_FILE)
    : path.join(srcRoot, 'data', 'db.json');
  const auditFile = process.env.AUDIT_LOG_FILE
    ? path.resolve(srcRoot, process.env.AUDIT_LOG_FILE)
    : path.join(srcRoot, 'data', 'audit.jsonl');

  const { server, store } = createApp({ dbFile, auditFile, env: process.env });
  server.listen(port, host, () => {
    console.log(`[KTX B5 HUST] Server dang chay tai http://${host}:${port}`);
    console.log(`[KTX B5 HUST] REST API v1: http://${host}:${port}/api/v1`);
    console.log(`[KTX B5 HUST] Da nap ${store.db.rooms.length} phong, ${store.db.students.length} sinh vien synthetic`);
  });
  return server;
}

if (require.main === module) {
  startServer();
}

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
