'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { AuditLogger } = require('./audit');
const { createSeedData } = require('./seedData');

// ---------------------------------------------------------------- helpers

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
const today = () => new Date().toLocaleDateString('vi-VN');
const fail = (message, statusCode) => Object.assign(new Error(message), { statusCode });

function compareRoomAsc(roomA, roomB) {
  return String(roomA || '').localeCompare(String(roomB || ''), 'vi', {
    numeric: true,
    sensitivity: 'base',
  });
}

function sortAndSyncRoomsStudents(dataObj) {
  if (!dataObj) return dataObj;
  dataObj.rooms = Array.isArray(dataObj.rooms) ? dataObj.rooms : [];
  dataObj.students = Array.isArray(dataObj.students) ? dataObj.students : [];

  for (const s of dataObj.students) {
    const rm = String(s.room || 'B5-101').trim();
    if (rm && !dataObj.rooms.some((r) => r.id.toLowerCase() === rm.toLowerCase())) {
      const floorGuess = rm.includes('-') && rm.split('-')[1] ? parseInt(rm.split('-')[1][0], 10) || 1 : 1;
      dataObj.rooms.push({
        id: rm,
        floor: floorGuess,
        type: 'Phòng 6 người',
        capacity: 6,
        status: 'Còn trống',
        assets: '1 Điều hòa, 1 Bình nóng lạnh, 3 Giường tầng, 1 Wifi, 6 Tủ sắt',
      });
    }
  }

  dataObj.rooms.sort((a, b) => compareRoomAsc(a.id, b.id));
  for (const r of dataObj.rooms) {
    if (r.status !== 'Đang bảo trì') {
      const count = dataObj.students.filter((s) => s.room === r.id && s.status === 'Đang ở').length;
      r.status = count >= (Number(r.capacity) || 6) ? 'Đã đầy' : 'Còn trống';
    }
  }

  dataObj.students.sort(
    (a, b) =>
      compareRoomAsc(a.room, b.room) ||
      String(a.mssv || '').localeCompare(String(b.mssv || ''), 'vi', { numeric: true })
  );

  return dataObj;
}

function buildVietQRUrl(
  bill,
  config = { bankId: 'MB', accountNo: '0000000000000', accountName: 'BAN QUAN LY KTX B5 HUST' }
) {
  const totalAmount = Number(bill.roomFee || 0) + Number(bill.utilFee || 0);
  if (totalAmount <= 0) throw new Error('Tổng tiền hóa đơn phải lớn hơn 0');

  const transferInfo = `KTX B5 ${bill.room} ${bill.id} T${String(bill.month || '').replace('/', '')}`;
  const url =
    `https://img.vietqr.io/image/${encodeURIComponent(config.bankId)}-${encodeURIComponent(config.accountNo)}-compact2.png` +
    `?amount=${totalAmount}&addInfo=${encodeURIComponent(transferInfo)}&accountName=${encodeURIComponent(config.accountName)}`;
  return { totalAmount, transferInfo, url };
}

// -------------------------------------------------------------- passwords

function createPasswordCredential(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 64);
  return { password_hash: hash.toString('hex'), password_salt: salt.toString('hex') };
}

function verifyPassword(account, password) {
  if (!account || !account.password_hash || !account.password_salt) return false;
  try {
    const expected = Buffer.from(account.password_hash, 'hex');
    const salt = Buffer.from(account.password_salt, 'hex');
    if (expected.length !== 64 || salt.length !== 16) return false;
    const actual = crypto.scryptSync(String(password), salt, expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch (_) {
    return false;
  }
}

function migratePassword(account) {
  if (!account || typeof account !== 'object') return;
  if (!account.password_hash || !account.password_salt) {
    if (typeof account.password === 'string' && account.password.length > 0) {
      Object.assign(account, createPasswordCredential(account.password));
    }
  }
  delete account.password;
}

function migrateDbPasswords(data) {
  if (!data || typeof data !== 'object') return data;
  migratePassword(data.managerAccount);
  if (Array.isArray(data.students)) data.students.forEach(migratePassword);
  return data;
}

const freshSeed = (env) => migrateDbPasswords(sortAndSyncRoomsStudents(createSeedData(env)));

// ------------------------------------------------------------------ store

class KTXStore {
  constructor({ dbFile = null, auditFile = null, env = process.env } = {}) {
    this.dbFile = dbFile ? path.resolve(dbFile) : null;
    this.env = env;
    this.audit = new AuditLogger(auditFile);
    this.sessions = new Map();
    this.db = this._loadOrSeed();
  }

  // ---- persistence ----

  _loadOrSeed() {
    if (this.dbFile && fs.existsSync(this.dbFile)) {
      try {
        const loaded = migrateDbPasswords(JSON.parse(fs.readFileSync(this.dbFile, 'utf8')));
        const sorted = sortAndSyncRoomsStudents(loaded);
        this._persist(sorted);
        return sorted;
      } catch (_) {
        // File hỏng -> dùng dữ liệu mẫu
      }
    }
    const seeded = freshSeed(this.env);
    this._persist(seeded);
    this.audit.record({
      actor: 'system',
      role: 'manager',
      action: 'SEED_DATA',
      resource: 'database',
      detail: `Khởi tạo ${seeded.rooms.length} phòng và ${seeded.students.length} sinh viên synthetic`,
    });
    return seeded;
  }

  _persist(dataObj) {
    if (!this.dbFile) return;
    fs.mkdirSync(path.dirname(this.dbFile), { recursive: true });
    const tmpFile = `${this.dbFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(dataObj, null, 2), 'utf8');
    fs.renameSync(tmpFile, this.dbFile);
  }

  _denied(session, resource, detail) {
    this.audit.record({
      actor: session.username,
      role: session.role,
      action: 'RBAC_DENIED',
      resource,
      outcome: 'DENIED',
      detail,
    });
  }

  _requireManager(session, resource, detail, message) {
    if (session.role === 'manager') return;
    this._denied(session, resource, detail);
    throw fail(message, 403);
  }

  // ---- views ----

  getDbForUser(session) {
    const view = deepClone(this.db);
    for (const account of [view.managerAccount, ...(Array.isArray(view.students) ? view.students : [])]) {
      if (!account) continue;
      delete account.password_hash;
      delete account.password_salt;
      account.password = '';
    }
    if (session.role !== 'manager') {
      const studentId = session.mssv || session.username;
      view.students = view.students.filter((s) => s.username === session.username);
      view.repairs = view.repairs.filter((r) => r.room === session.room);
      view.bills = view.bills.filter((b) => b.room === session.room);
      view.feedbacks = view.feedbacks.filter((f) => {
        const owner = String(f.student || '');
        return owner === studentId || owner.endsWith('(' + studentId + ')');
      });
    }
    return view;
  }

  // ---- auth ----

  _openSession(user, detail) {
    const token = crypto.randomBytes(24).toString('hex');
    this.sessions.set(token, user);
    this.audit.record({ actor: user.username, role: user.role, action: 'LOGIN', resource: 'auth', detail });
    return { token, user, db: this.getDbForUser(user) };
  }

  login(username, password) {
    const u = String(username || '').trim();
    const p = String(password || '');
    const mgr = this.db.managerAccount;

    if (u === mgr.username && verifyPassword(mgr, p)) {
      return this._openSession(
        { username: mgr.username, name: mgr.name, email: mgr.email, role: 'manager' },
        'Đăng nhập thành công'
      );
    }

    const stu = this.db.students.find((s) => s.username === u && verifyPassword(s, p));
    if (stu) {
      return this._openSession(
        { username: stu.username, mssv: stu.mssv, name: stu.name, room: stu.room, email: stu.email, role: 'student' },
        `SV phòng ${stu.room} đăng nhập`
      );
    }

    this.audit.record({
      actor: u || 'anonymous',
      role: 'unknown',
      action: 'LOGIN_FAILED',
      resource: 'auth',
      outcome: 'DENIED',
      detail: 'Sai tên đăng nhập hoặc mật khẩu',
    });
    return null;
  }

  getSession(token) {
    return token ? this.sessions.get(token) || null : null;
  }

  forgotPassword(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) {
      throw fail('Vui lòng nhập địa chỉ email hợp lệ.', 400);
    }
    this.audit.record({
      actor: 'anonymous',
      role: 'user',
      action: 'FORGOT_PASSWORD',
      resource: 'auth',
      detail: 'Yêu cầu hỗ trợ đặt lại mật khẩu; email tự động chưa được cấu hình',
    });
    return { message: 'Khôi phục tự động chưa được cấu hình. Vui lòng liên hệ Ban Quản lý để được hỗ trợ.' };
  }

  makePasswordCredential(password) {
    return createPasswordCredential(password);
  }

  changePassword(session, oldPassword, newPassword) {
    if (String(newPassword || '').trim().length < 6) {
      throw fail('Mật khẩu mới phải có ít nhất 6 ký tự.', 400);
    }
    const account =
      session.role === 'manager'
        ? this.db.managerAccount
        : this.db.students.find((s) => s.username === session.username);
    if (!account || !verifyPassword(account, oldPassword)) {
      throw fail('Mật khẩu hiện tại không đúng.', 401);
    }
    Object.assign(account, createPasswordCredential(newPassword));
    delete account.password;
    this._persist(this.db);
    this.audit.record({
      actor: session.username,
      role: session.role,
      action: 'CHANGE_PASSWORD',
      resource: 'auth',
      detail: 'Đổi mật khẩu thành công',
    });
    return true;
  }

  // ---- sync ----

  syncUpdate(session, incomingDb) {
    if (!incomingDb || typeof incomingDb !== 'object') throw fail('Payload dữ liệu không hợp lệ', 400);
    return session.role === 'manager'
      ? this._syncManager(session, incomingDb)
      : this._syncStudent(session, incomingDb);
  }

  _syncManager(session, incomingDb) {
    if (!Array.isArray(incomingDb.rooms) || !Array.isArray(incomingDb.students)) {
      throw fail('Thiếu danh sách rooms hoặc students (rollback)', 400);
    }

    incomingDb.students.forEach((s, i) => {
      if (s && String(s.mssv || '').trim() && String(s.username || '').trim()) return;
      this.audit.record({
        actor: session.username,
        role: 'manager',
        action: 'SYNC_ROLLBACK',
        resource: 'sync',
        outcome: 'FAILED',
        detail: `Dòng sinh viên thứ ${i + 1} thiếu MSSV/username`,
      });
      throw fail(`Dữ liệu sinh viên dòng ${i + 1} không hợp lệ (đã rollback)`, 400);
    });

    const nextDb = deepClone(incomingDb);
    const prevManager = this.db.managerAccount;
    nextDb.managerAccount = {
      ...prevManager,
      ...(nextDb.managerAccount || {}),
      password_hash: prevManager.password_hash,
      password_salt: prevManager.password_salt,
    };
    delete nextDb.managerAccount.password;

    nextDb.students = nextDb.students.map((student) => {
      const clean = { ...student };
      const previous = this.db.students.find((p) => p.username === clean.username || p.mssv === clean.mssv);
      const supplied = typeof clean.password === 'string' ? clean.password : '';
      delete clean.password;
      delete clean.password_hash;
      delete clean.password_salt;

      if (supplied) {
        if (supplied.trim().length < 6) throw fail('Mật khẩu sinh viên mới phải có ít nhất 6 ký tự.', 400);
        Object.assign(clean, createPasswordCredential(supplied));
      } else if (previous && previous.password_hash && previous.password_salt) {
        clean.password_hash = previous.password_hash;
        clean.password_salt = previous.password_salt;
      } else {
        throw fail('Sinh viên mới phải có mật khẩu.', 400);
      }
      return clean;
    });

    sortAndSyncRoomsStudents(nextDb);
    this.db = nextDb;
    this._persist(this.db);
    this.audit.record({
      actor: session.username,
      role: 'manager',
      action: 'SYNC_MANAGER',
      resource: 'database',
      detail: `Đồng bộ ${this.db.rooms.length} phòng, ${this.db.students.length} SV, ${this.db.repairs.length} sửa chữa, ${this.db.bills.length} hóa đơn`,
    });
    return this.getDbForUser(session);
  }

  _syncStudent(session, incomingDb) {
    const me = this.db.students.find((s) => s.username === session.username);
    if (!me) throw fail('Không tìm thấy hồ sơ sinh viên', 404);

    const incomingMe = Array.isArray(incomingDb.students)
      ? incomingDb.students.find((s) => s.username === session.username)
      : null;
    if (incomingMe) {
      if (incomingMe.name) me.name = String(incomingMe.name).trim();
      if (incomingMe.email) me.email = String(incomingMe.email).trim();
      if (incomingMe.className !== undefined) me.className = String(incomingMe.className).trim();
      if (incomingMe.phone !== undefined) me.phone = String(incomingMe.phone).trim();
      if (incomingMe.status === 'Chờ duyệt trả phòng') me.status = 'Chờ duyệt trả phòng';
      session.name = me.name;
    }

    if (Array.isArray(incomingDb.repairs)) {
      const known = new Set(this.db.repairs.map((r) => r.id));
      for (const r of incomingDb.repairs) {
        if (!(r && r.id && !known.has(r.id) && r.room === me.room)) continue;
        this.db.repairs.unshift({
          id: String(r.id),
          room: me.room,
          asset: String(r.asset || 'Khác'),
          desc: String(r.desc || ''),
          image: String(r.image || ''),
          reporter: `${me.name} (${me.mssv})`,
          date: String(r.date || today()),
          status: 'Đang chờ',
          reply: 'Chờ tiếp nhận',
        });
      }
    }

    if (Array.isArray(incomingDb.feedbacks)) {
      const known = new Set(this.db.feedbacks.map((f) => f.id));
      for (const f of incomingDb.feedbacks) {
        if (!(f && f.id && !known.has(f.id))) continue;
        this.db.feedbacks.unshift({
          id: String(f.id),
          student: `${me.name} (${me.mssv})`,
          title: String(f.title || ''),
          content: String(f.content || ''),
          date: String(f.date || today()),
          status: 'Chờ xử lý',
          response: '',
        });
      }
    }

    if (Array.isArray(incomingDb.bills)) {
      for (const inc of incomingDb.bills) {
        const real = this.db.bills.find((b) => b.id === inc.id && b.room === me.room);
        if (!real) continue;
        if (inc.status === 'Đã thanh toán' && real.status !== 'Đã thanh toán') {
          this._denied(session, `bills/${real.id}`, 'Chặn sinh viên tự duyệt hóa đơn sang Đã thanh toán');
          throw fail('Sinh viên không có quyền tự duyệt thanh toán hóa đơn!', 403);
        }
        if (real.status === 'Chưa thanh toán' && inc.status === 'Chờ xác nhận') {
          real.status = 'Chờ xác nhận';
        }
      }
    }

    sortAndSyncRoomsStudents(this.db);
    this._persist(this.db);
    this.audit.record({
      actor: session.username,
      role: 'student',
      action: 'SYNC_STUDENT',
      resource: `students/${me.mssv}`,
      detail: `Cập nhật hồ sơ / yêu cầu từ SV phòng ${me.room}`,
    });
    return this.getDbForUser(session);
  }

  // ---- admin ----

  reset(session) {
    this._requireManager(
      session,
      'reset',
      'Chặn sinh viên khôi phục dữ liệu gốc',
      'Chỉ Cán bộ Quản lý mới có quyền khôi phục dữ liệu!'
    );
    this.db = freshSeed(this.env);
    this._persist(this.db);
    this.audit.record({
      actor: session.username,
      role: 'manager',
      action: 'RESET_DATA',
      resource: 'database',
      detail: 'Khôi phục dữ liệu gốc synthetic (18 phòng, 100 SV)',
    });
    return this.getDbForUser(session);
  }

  getAuditLogs(session, query = {}) {
    this._requireManager(
      session,
      'audit-logs',
      'Chặn sinh viên truy cập Audit Trail',
      'Chỉ Cán bộ Quản lý mới được xem Nhật ký Audit Trail!'
    );
    return this.audit.query(query);
  }
}

module.exports = {
  KTXStore,
  compareRoomAsc,
  sortAndSyncRoomsStudents,
  buildVietQRUrl,
};
