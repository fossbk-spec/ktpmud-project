// Automated Test Suite (Static + DB + Real HTTP API Integration Tests)
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const vm = require('vm');
const { execSync } = require('child_process');
const { DatabaseSync } = require('node:sqlite');

let passed = 0;
let failed = 0;
const asyncTests = [];

function runTest(id, category, name, fn) {
  const start = Date.now();
  try {
    fn();
    passed++;
    console.log(`[PASS] ${id} - ${name} (${Date.now() - start}ms)`);
  } catch (err) {
    failed++;
    console.error(`[FAIL] ${id} - ${name}: ${err.message}`);
  }
}

function runAsyncTest(id, category, name, fn) {
  asyncTests.push({ id, category, name, fn });
}

function normalizeName(str) {
  if (!str) return '';
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, ' ').trim().split(/\s+/).filter(Boolean).sort().join(' ');
}

const rootDir = path.resolve(__dirname, '..');

// TC-01: Static syntax check
runTest('TC-01', 'Static Analysis', 'Kiểm tra cú pháp các module JavaScript (db.js, server.js, data.js, layout.js)', () => {
  for (const f of ['db.js', 'server.js', 'data.js', 'layout.js']) {
    execSync(`node -c "${path.join(rootDir, f)}"`, { stdio: 'pipe' });
  }
});

// TC-02: Inline JS syntax check for all 17 HTML pages
runTest('TC-02', 'Frontend UI', 'Kiểm tra cú pháp script nhúng trong toàn bộ 17 trang HTML', () => {
  const htmlFiles = fs.readdirSync(rootDir).filter(f => f.endsWith('.html'));
  assert(htmlFiles.length >= 17, `Expected >= 17 HTML files, got ${htmlFiles.length}`);
  for (const hf of htmlFiles) {
    const html = fs.readFileSync(path.join(rootDir, hf), 'utf8');
    const matches = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
    matches.forEach((m, idx) => {
      const code = m[1].trim();
      if (code) new vm.Script(code, { filename: `${hf}#${idx}` });
    });
  }
});

// Isolated SQLite DB for unit tests
const tempDbPath = path.join(__dirname, 'test_temp.sqlite');
if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
const db = new DatabaseSync(tempDbPath);

// TC-03: Schema initialization
runTest('TC-03', 'Database', 'Khởi tạo đầy đủ 11 bảng SQLite và ràng buộc khóa ngoại', () => {
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE classes (id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT, semester TEXT NOT NULL, lecturer_id TEXT NOT NULL, total_weeks INTEGER DEFAULT 16, sem_start TEXT, active INTEGER DEFAULT 1, created_at TEXT);
    CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL, class_id TEXT REFERENCES classes(id) ON DELETE SET NULL, mssv TEXT, original_email TEXT, requested_class_id TEXT, last_login TEXT);
    CREATE TABLE groups (id TEXT PRIMARY KEY, class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE, name TEXT NOT NULL, project TEXT NOT NULL, tech TEXT, leader_id TEXT REFERENCES users(id) ON DELETE SET NULL, description TEXT, created_at TEXT);
    CREATE TABLE group_members (group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY (group_id, user_id));
    CREATE TABLE tasks (id TEXT PRIMARY KEY, group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE, title TEXT NOT NULL, desc TEXT, status TEXT NOT NULL, assignee TEXT NOT NULL, deadline TEXT, created_by TEXT, created_at TEXT, done_at TEXT, priority TEXT DEFAULT 'medium');
    CREATE TABLE reports (id TEXT PRIMARY KEY, group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE, week INTEGER NOT NULL, summary TEXT NOT NULL, plan TEXT, files TEXT, submitted_at TEXT, submitted_by TEXT, status TEXT DEFAULT 'submitted', grade REAL, feedback TEXT, graded_at TEXT);
    CREATE TABLE products (id TEXT PRIMARY KEY, group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE, name TEXT NOT NULL, description TEXT, github TEXT, demo TEXT, video TEXT, self_score REAL, files TEXT, submitted_at TEXT, submitted_by TEXT, grade REAL, feedback TEXT, graded_at TEXT);
    CREATE TABLE grades (group_id TEXT PRIMARY KEY REFERENCES groups(id) ON DELETE CASCADE, process_score REAL, midterm_score REAL, final_score REAL, total_score REAL, note TEXT, graded_by TEXT, graded_at TEXT);
    CREATE TABLE demos (id TEXT PRIMARY KEY, group_id TEXT UNIQUE NOT NULL REFERENCES groups(id) ON DELETE CASCADE, demo_url TEXT, repo_url TEXT, title TEXT, status TEXT DEFAULT 'pending', updated_at TEXT, updated_by TEXT);
    CREATE TABLE demo_comments (id TEXT PRIMARY KEY, group_id TEXT NOT NULL REFERENCES demos(group_id) ON DELETE CASCADE, author_id TEXT NOT NULL, author_name TEXT NOT NULL, author_role TEXT NOT NULL, content TEXT NOT NULL, action_type TEXT DEFAULT 'comment', created_at TEXT NOT NULL);
    CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT);
  `);
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r => r.name);
  assert.strictEqual(tables.length, 11);
});

// TC-04: Name normalization
runTest('TC-04', 'Authentication', 'Chuẩn hóa và đối chiếu họ tên tiếng Việt không phụ thuộc dấu và thứ tự', () => {
  assert.strictEqual(normalizeName('Nguyễn Văn An'), normalizeName('An Nguyen Van'));
  assert.strictEqual(normalizeName('Đỗ Xuân Test'), normalizeName('Test Xuan Do'));
  assert.notStrictEqual(normalizeName('Nguyễn Văn An'), normalizeName('Trần Văn Bình'));
});

// TC-05: Excel Import without email & Pending Google user auto-merge
runTest('TC-05', 'Excel Import & Google Auth', 'Import sinh viên chưa có email và tự động gộp với tài khoản Google chờ duyệt', () => {
  db.prepare('INSERT INTO classes (id, name, semester, lecturer_id) VALUES (?, ?, ?, ?)').run('c_test', 'KTPM Test', 'HK1 2026', 'gv_1');
  db.prepare('INSERT INTO users (id, name, email, password, role, class_id, mssv, original_email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'u_imp', 'Nguyen Van Test', 'pending_20260099@noemail.local', 'test-pass-01', 'sinhvien', 'c_test', '20260099', null
  );
  db.prepare('INSERT INTO users (id, name, email, password, role, class_id, mssv, original_email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'u_pend', 'Test Nguyen Van', 'testsv@example.com', 'test-pass-01', 'sinhvien', null, null, 'testsv@example.com'
  );
  const classUsers = db.prepare('SELECT * FROM users WHERE class_id IS NOT NULL').all();
  const pend = db.prepare('SELECT * FROM users WHERE id = ?').get('u_pend');
  const matched = classUsers.find(cu => normalizeName(cu.name) === normalizeName(pend.name));
  assert(matched && matched.id === 'u_imp');
  db.prepare('DELETE FROM users WHERE id = ?').run(pend.id);
  db.prepare('UPDATE users SET email = ?, original_email = ?, last_login = ? WHERE id = ?').run(pend.email, pend.email, new Date().toISOString(), matched.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get('u_imp');
  assert.strictEqual(updated.email, 'testsv@example.com');
  assert.strictEqual(updated.class_id, 'c_test');
});

// TC-06: Kanban Task
runTest('TC-06', 'Kanban & Progress', 'Tạo công việc Kanban và chuyển trạng thái hoàn thành', () => {
  db.prepare('INSERT INTO groups (id, class_id, name, project, leader_id) VALUES (?, ?, ?, ?, ?)').run('g_test', 'c_test', 'Nhóm Test', 'Đề tài Test', 'u_imp');
  db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run('g_test', 'u_imp');
  db.prepare('INSERT INTO tasks (id, group_id, title, status, assignee) VALUES (?, ?, ?, ?, ?)').run('tk_1', 'g_test', 'Viết test', 'todo', 'u_imp');
  db.prepare('UPDATE tasks SET status = ? WHERE id = ?').run('done', 'tk_1');
  assert.strictEqual(db.prepare('SELECT status FROM tasks WHERE id = ?').get('tk_1').status, 'done');
});

// TC-07: Reports & Grading
runTest('TC-07', 'Reports & Grading', 'Nộp báo cáo tuần kèm file đính kèm và chấm điểm', () => {
  const files = JSON.stringify([{ name: 'BaoCaoTuan12.docx', size: 102400, path: '/uploads/sample.docx' }]);
  db.prepare('INSERT INTO reports (id, group_id, week, summary, files, status) VALUES (?, ?, ?, ?, ?, ?)').run('rep_1', 'g_test', 12, 'Hoàn thành MVP', files, 'submitted');
  db.prepare('UPDATE reports SET status = ?, grade = ?, feedback = ? WHERE id = ?').run('graded', 9.5, 'Tốt', 'rep_1');
  const r = db.prepare('SELECT * FROM reports WHERE id = ?').get('rep_1');
  assert.strictEqual(r.status, 'graded');
  assert.strictEqual(r.grade, 9.5);
});

// TC-08: Demo 2-Way Feedback
runTest('TC-08', 'Demo 2-Way Feedback', 'Gắn link Demo, Giảng viên yêu cầu sửa và Nhóm báo đã sửa xong', () => {
  db.prepare('INSERT INTO demos (id, group_id, demo_url, repo_url, title, status) VALUES (?, ?, ?, ?, ?, ?)').run(
    'dm_1', 'g_test', 'https://example.com', 'https://example.com/repo', 'v1.0', 'pending'
  );
  db.prepare('INSERT INTO demo_comments (id, group_id, author_id, author_name, author_role, content, action_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    'dc_1', 'g_test', 'gv_1', 'Giảng viên', 'giaovien', 'Cần sửa giao diện', 'request_fix', new Date().toISOString()
  );
  db.prepare('UPDATE demos SET status = ? WHERE group_id = ?').run('need_fix', 'g_test');
  assert.strictEqual(db.prepare('SELECT status FROM demos WHERE group_id = ?').get('g_test').status, 'need_fix');
});

// TC-09: Cascade Delete User
runTest('TC-09', 'Security & Integrity', 'Xóa tài khoản tự động gỡ khỏi nhóm dự án', () => {
  db.prepare('DELETE FROM users WHERE id = ?').run('u_imp');
  const cnt = db.prepare('SELECT COUNT(*) as c FROM group_members WHERE user_id = ?').get('u_imp').c;
  assert.strictEqual(cnt, 0);
});

// TC-10: Submission Package Integrity
runTest('TC-10', 'Compliance', 'Kiểm tra cấu trúc gói nộp bài submissions/ke_hoach_hoc_tap_173820_n19', () => {
  const directSub = path.join(rootDir, '..');
  const nestedSub = path.join(rootDir, 'submissions', 'ke_hoach_hoc_tap_173820_n19');
  const subDir = fs.existsSync(path.join(directSub, 'submission.json')) ? directSub : nestedSub;
  assert(fs.existsSync(path.join(subDir, 'submission.json')), 'Missing submission.json');
  assert(fs.existsSync(path.join(subDir, 'README.md')), 'Missing README.md');
  const subJson = JSON.parse(fs.readFileSync(path.join(subDir, 'submission.json'), 'utf8'));
  assert.strictEqual(subJson.case_study_slug, 'ke_hoach_hoc_tap');
  assert.strictEqual(subJson.group_code, '173820_n19');
  assert(Array.isArray(subJson.members) && subJson.members.length >= 1);
});

db.close();
if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);

// HTTP Integration Tests against real Express server.js
const httpDbPath = path.join(__dirname, 'http_test_temp.sqlite');
if (fs.existsSync(httpDbPath)) fs.unlinkSync(httpDbPath);
process.env.DB_PATH = httpDbPath;
process.env.DEMO_PASSWORD = 'TestDemo#2026';

const app = require(path.join(rootDir, 'server.js'));
const appDb = require(path.join(rootDir, 'db.js'));

function httpReq(port, method, reqPath, body = null, token = '') {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = {};
    if (data) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(data);
    }
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers }, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
        catch { resolve({ status: res.statusCode, body: raw }); }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  const mockGoogleTokens = new Map();
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts) => {
    if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      const tok = new URL(String(url)).searchParams.get('id_token');
      const info = mockGoogleTokens.get(tok);
      if (!info) return { ok: false, status: 401, json: async () => ({ error: 'invalid_token' }) };
      return { ok: true, status: 200, json: async () => info };
    }
    return origFetch(url, opts);
  };

  const server = await new Promise(res => {
    const s = app.listen(0, '127.0.0.1', () => res(s));
  });
  const port = server.address().port;
  let gvToken = '';
  let svToken = '';

  const httpCases = [
    ['TC-11', 'Security', 'Chặn tải trực tiếp database.sqlite và server.js (403 Forbidden)', async () => {
      const r1 = await httpReq(port, 'GET', '/database.sqlite');
      const r2 = await httpReq(port, 'GET', '/server.js');
      assert.strictEqual(r1.status, 403);
      assert.strictEqual(r2.status, 403);
    }],
    ['TC-12', 'Security', 'Chặn GET /api/bootstrap và API ghi khi chưa có token (401)', async () => {
      const boot = await httpReq(port, 'GET', '/api/bootstrap');
      assert.strictEqual(boot.status, 401);
      const unauth = await httpReq(port, 'POST', '/api/tasks', { id: 'tk_unauth', groupId: 'g_nhom_01', title: 'X', status: 'todo', assignee: 'u3' });
      assert.strictEqual(unauth.status, 401);
    }],
    ['TC-13', 'Auth API', 'POST /api/auth/login xác thực mật khẩu đã băm scrypt và cấp token', async () => {
      const storedPwd = appDb.prepare('SELECT password FROM users WHERE email = ?').get('gv1@example.com').password;
      assert(storedPwd.startsWith('scrypt$'), 'Password in SQLite must be hashed with scrypt');
      const res = await httpReq(port, 'POST', '/api/auth/login', { email: 'gv1@example.com', password: 'TestDemo#2026' });
      assert.strictEqual(res.status, 200);
      assert(res.body.token, 'Token must be issued');
      assert(!('password' in res.body.user), 'Password must not be returned in login');
      gvToken = res.body.token;
    }],
    ['TC-14', 'RBAC & CRUD API', 'Tạo task/demo có token (200) và chặn sinh viên xóa tài khoản (403)', async () => {
      const svLogin = await httpReq(port, 'POST', '/api/auth/login', { email: 'user2@example.com', password: 'TestDemo#2026' });
      svToken = svLogin.body.token;
      const forbid = await httpReq(port, 'DELETE', '/api/users/u5', null, svToken);
      assert.strictEqual(forbid.status, 403);
      const tRes = await httpReq(port, 'POST', '/api/tasks', {
        id: 'tk_http_1', groupId: 'g_nhom_01', title: 'API Task', status: 'todo', assignee: 'u3'
      }, gvToken);
      assert.strictEqual(tRes.status, 200);
      const dRes = await httpReq(port, 'POST', '/api/demos', {
        groupId: 'g_nhom_01', demoUrl: 'https://example.com', repoUrl: 'https://example.com/repo', title: 'v1.0', status: 'pending'
      }, gvToken);
      assert.strictEqual(dRes.status, 200);
      const cRes = await httpReq(port, 'POST', '/api/demos/comments', {
        groupId: 'g_nhom_01', authorId: 'u1', authorName: 'Giang vien 01', authorRole: 'giaovien', content: 'Dat', actionType: 'approve', newStatus: 'approved'
      }, gvToken);
      assert.strictEqual(cRes.status, 200);
    }],
    ['TC-15', 'Auth Hardening API', 'Chặn /api/auth/google giả mạo email (400) và /api/bootstrap chưa đăng nhập (401)', async () => {
      const gRes = await httpReq(port, 'POST', '/api/auth/google', { email: 'lecturer@example.com', name: 'Fake GV' });
      assert.strictEqual(gRes.status, 400);
      const bUnauth = await httpReq(port, 'GET', '/api/bootstrap');
      assert.strictEqual(bUnauth.status, 401);
      const bAuth = await httpReq(port, 'GET', '/api/bootstrap', null, svToken);
      assert.strictEqual(bAuth.status, 200);
      assert(!('password' in bAuth.body.data.users[0]), 'Password must not be returned in bootstrap');
    }],
    ['TC-16', 'RBAC Hardening API', 'Chặn SV leo thang role (403), sửa user khác (403), chấm báo cáo (403), xóa nhóm (403), restore (403)', async () => {
      const escRole = await httpReq(port, 'PUT', '/api/users/u3', { role: 'giaovien' }, svToken);
      assert.strictEqual(escRole.status, 403);
      const editOther = await httpReq(port, 'PUT', '/api/users/u1', { name: 'Hacked' }, svToken);
      assert.strictEqual(editOther.status, 403);
      const gradeRep = await httpReq(port, 'POST', '/api/reports', {
        id: 'rep_sv_hack', groupId: 'g_nhom_01', week: 1, summary: 'test', grade: 10
      }, svToken);
      assert.strictEqual(gradeRep.status, 403);
      const delGrp = await httpReq(port, 'DELETE', '/api/groups/g_nhom_01', null, svToken);
      assert.strictEqual(delGrp.status, 403);
      const svRestore = await httpReq(port, 'POST', '/api/restore', { updatedAt: Date.now() + 1000, data: {} }, svToken);
      assert.strictEqual(svRestore.status, 403);
    }],
    ['TC-17', 'Validation API', 'Trả 400 khi thiếu tiêu đề task, sai nhóm hoặc điểm 99 ngoài khoảng 0-10', async () => {
      const badTask = await httpReq(port, 'POST', '/api/tasks', { id: 'tk_bad', groupId: 'g_nhom_01', title: '   ' }, gvToken);
      assert.strictEqual(badTask.status, 400);
      const badGrpTask = await httpReq(port, 'POST', '/api/tasks', { id: 'tk_bad2', groupId: 'g_not_exist', title: 'OK' }, gvToken);
      assert.strictEqual(badGrpTask.status, 400);
      const badGrade = await httpReq(port, 'POST', '/api/grades', { groupId: 'g_nhom_01', totalScore: 99 }, gvToken);
      assert.strictEqual(badGrade.status, 400);
    }],
    ['TC-18', 'Restore Password Hash', 'Giảng viên /api/restore giữ nguyên mật khẩu đã băm scrypt', async () => {
      const rRes = await httpReq(port, 'POST', '/api/restore', {
        updatedAt: Date.now() + 50000,
        data: {
          users: [{ id: 'u1', name: 'Giang vien 01', email: 'lecturer@example.com', role: 'giaovien' }]
        }
      }, gvToken);
      assert.strictEqual(rRes.status, 200);
      const u1 = appDb.prepare('SELECT password FROM users WHERE id = ?').get('u1');
      assert(u1 && u1.password.startsWith('scrypt$'), 'Restored user must keep scrypt hash');
    }],
    ['TC-19', 'Demo 2-Way Workflow', 'Nhóm bấm Đã sửa xong (updated) đổi được trạng thái, nhưng không tự duyệt (approved)', async () => {
      const fixRes = await httpReq(port, 'POST', '/api/demos/comments', {
        groupId: 'g_nhom_01', content: 'Nhóm đã sửa xong theo góp ý', actionType: 'fixed_report', newStatus: 'updated'
      }, svToken);
      assert.strictEqual(fixRes.status, 200);
      const demoRow1 = appDb.prepare('SELECT status FROM demos WHERE group_id = ?').get('g_nhom_01');
      assert.strictEqual(demoRow1.status, 'updated');
      await httpReq(port, 'POST', '/api/demos/comments', {
        groupId: 'g_nhom_01', content: 'Tự duyệt', actionType: 'approve', newStatus: 'approved'
      }, svToken);
      const demoRow2 = appDb.prepare('SELECT status FROM demos WHERE group_id = ?').get('g_nhom_01');
      assert.strictEqual(demoRow2.status, 'updated');
    }],
    ['TC-20', 'Pending User Isolation', 'Tài khoản chờ duyệt chỉ thấy mình trong /api/bootstrap và bị chặn tạo nhóm (403)', async () => {
      await httpReq(port, 'POST', '/api/users', {
        id: 'u_pending_1', name: 'Pending Outsider', email: 'outsider@example.com', password: 'TestDemo#2026', role: 'sinhvien', classId: null
      }, gvToken);
      const pLogin = await httpReq(port, 'POST', '/api/auth/login', { email: 'outsider@example.com', password: 'TestDemo#2026' });
      const pToken = pLogin.body.token;
      const pBoot = await httpReq(port, 'GET', '/api/bootstrap', null, pToken);
      assert.strictEqual(pBoot.status, 200);
      assert.strictEqual(pBoot.body.data.users.length, 1);
      assert.strictEqual(pBoot.body.data.groups.length, 0);
      const pGrp = await httpReq(port, 'POST', '/api/groups', {
        id: 'g_hack', classId: 'c1', name: 'Hack Group'
      }, pToken);
      assert.strictEqual(pGrp.status, 403);
      const pReq = await httpReq(port, 'PUT', '/api/users/u_pending_1', {
        mssv: '20269999', requestedClassId: 'c1'
      }, pToken);
      assert.strictEqual(pReq.status, 200);
    }],
    ['TC-21', 'Google Auth Exact Match', 'Email trong danh sách (kể cả viết hoa) vào đúng lớp; email lạ vào chờ duyệt', async () => {
      mockGoogleTokens.set('tok_u3_upper', { email: 'USER1@EXAMPLE.COM', email_verified: true, name: 'Any Name' });
      const resOk = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_u3_upper' });
      assert.strictEqual(resOk.status, 200);
      assert.strictEqual(resOk.body.user.id, 'u3');
      assert.strictEqual(resOk.body.user.classId, 'c1');

      mockGoogleTokens.set('tok_stranger', { email: 'stranger.new@gmail.com', email_verified: true, name: 'Nguoi La' });
      const resWait = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_stranger' });
      assert.strictEqual(resWait.status, 200);
      assert.strictEqual(resWait.body.user.classId, null);
      assert.strictEqual(resWait.body.user.role, 'sinhvien');
      const dbUser = appDb.prepare('SELECT password FROM users WHERE email = ?').get('stranger.new@gmail.com');
      assert(dbUser && !appDb.verifyPassword('TestDemo#2026', dbUser.password), 'New Google user must not use DEMO_PASSWORD');
    }],
    ['TC-22', 'Google Auth No Spoofing', 'Trùng họ tên GV/SV, trùng phần trước @, hoặc email chứa MSSV đều phải chờ duyệt', async () => {
      mockGoogleTokens.set('tok_same_gv_name', { email: 'imposter1@gmail.com', email_verified: true, name: 'Giang vien 01' });
      const r1 = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_same_gv_name' });
      assert.strictEqual(r1.status, 200);
      assert.strictEqual(r1.body.user.role, 'sinhvien');
      assert.strictEqual(r1.body.user.classId, null);

      mockGoogleTokens.set('tok_same_sv_name', { email: 'imposter2@gmail.com', email_verified: true, name: 'Nhom truong 01' });
      const r2 = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_same_sv_name' });
      assert.strictEqual(r2.status, 200);
      assert.strictEqual(r2.body.user.classId, null);

      mockGoogleTokens.set('tok_same_prefix', { email: 'gv1@gmail.com', email_verified: true, name: 'Fake Prefix' });
      const r3 = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_same_prefix' });
      assert.strictEqual(r3.status, 200);
      assert.strictEqual(r3.body.user.role, 'sinhvien');
      assert.strictEqual(r3.body.user.classId, null);

      mockGoogleTokens.set('tok_mssv_in_email', { email: '20260002.hacker@gmail.com', email_verified: true, name: 'Hacker' });
      const r4 = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_mssv_in_email' });
      assert.strictEqual(r4.status, 200);
      assert.strictEqual(r4.body.user.classId, null);
    }],
    ['TC-23', 'Google Auth After Import', 'Tài khoản đang chờ sau khi giảng viên cập nhật email vào lớp đăng nhập lại vào được lớp', async () => {
      const pendingId = appDb.prepare('SELECT id FROM users WHERE email = ?').get('stranger.new@gmail.com').id;
      const upd = await httpReq(port, 'PUT', `/api/users/${pendingId}`, { classId: 'c1', mssv: '20268888' }, gvToken);
      assert.strictEqual(upd.status, 200);
      const resAgain = await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_stranger' });
      assert.strictEqual(resAgain.status, 200);
      assert.strictEqual(resAgain.body.user.classId, 'c1');
    }],
    ['TC-24', 'Timestamp & Report Lock', 'Login không tăng updatedAt; SV sửa báo cáo đã nộp OK nhưng bị chặn 403 nếu đã chấm', async () => {
      const tsBefore = appDb.getUpdatedAt();
      await httpReq(port, 'POST', '/api/auth/login', { email: 'gv1@example.com', password: 'TestDemo#2026' });
      await httpReq(port, 'POST', '/api/auth/google', { credential: 'tok_u3_upper' });
      assert.strictEqual(appDb.getUpdatedAt(), tsBefore, 'Login must not bump server updatedAt');

      const cr = await httpReq(port, 'POST', '/api/reports', {
        id: 'rep_edit_1', groupId: 'g_nhom_01', week: 3, summary: 'Ban dau', plan: 'Ke hoach'
      }, svToken);
      assert.strictEqual(cr.status, 200);
      const ed = await httpReq(port, 'PUT', '/api/reports/rep_edit_1', {
        summary: 'Da cap nhat', plan: 'Ke hoach moi', status: 'submitted'
      }, svToken);
      assert.strictEqual(ed.status, 200);
      await httpReq(port, 'PUT', '/api/reports/rep_edit_1', { status: 'graded', grade: 9, feedback: 'Tot' }, gvToken);
      const edAfterGrade = await httpReq(port, 'PUT', '/api/reports/rep_edit_1', { summary: 'Sua lai' }, svToken);
      assert.strictEqual(edAfterGrade.status, 403);
    }],
    ['TC-25', 'Group Join, Create & Transfer', 'SV tạo nhóm atomically thành nhomt, SV cùng lớp join (200), và transfer-leader (200)', async () => {
      await httpReq(port, 'POST', '/api/users', { id: 'u_free1', name: 'SV Free 1', email: 'free1@example.com', password: 'TestDemo#2026', role: 'sinhvien', classId: 'c1' }, gvToken);
      await httpReq(port, 'POST', '/api/users', { id: 'u_free2', name: 'SV Free 2', email: 'free2@example.com', password: 'TestDemo#2026', role: 'sinhvien', classId: 'c1' }, gvToken);
      const l1 = await httpReq(port, 'POST', '/api/auth/login', { email: 'free1@example.com', password: 'TestDemo#2026' });
      const l2 = await httpReq(port, 'POST', '/api/auth/login', { email: 'free2@example.com', password: 'TestDemo#2026' });
      const tok1 = l1.body.token, tok2 = l2.body.token;

      const cg = await httpReq(port, 'POST', '/api/groups', { id: 'g_sv_new', classId: 'c1', name: 'Nhom SV Tu Tao', project: 'Demo App' }, tok1);
      assert.strictEqual(cg.status, 200);
      assert.strictEqual(appDb.prepare('SELECT role FROM users WHERE id = ?').get('u_free1').role, 'nhomt');

      const jRes = await httpReq(port, 'POST', '/api/groups/g_sv_new/join', {}, tok2);
      assert.strictEqual(jRes.status, 200);

      const badTrans = await httpReq(port, 'POST', '/api/groups/g_sv_new/transfer-leader', { newLeaderId: 'u_free2' }, tok2);
      assert.strictEqual(badTrans.status, 403);
      const okTrans = await httpReq(port, 'POST', '/api/groups/g_sv_new/transfer-leader', { newLeaderId: 'u_free2' }, tok1);
      assert.strictEqual(okTrans.status, 200);
      assert.strictEqual(appDb.prepare('SELECT role FROM users WHERE id = ?').get('u_free1').role, 'sinhvien');
      assert.strictEqual(appDb.prepare('SELECT role FROM users WHERE id = ?').get('u_free2').role, 'nhomt');
      assert.strictEqual(appDb.prepare('SELECT leader_id FROM groups WHERE id = ?').get('g_sv_new').leader_id, 'u_free2');
    }],
    ['TC-26', 'Kanban doneAt & Deadline VN', 'Chuyển Done lưu done_at, chuyển khỏi Done xóa done_at; deadline hôm nay không trễ', async () => {
      const doneRes = await httpReq(port, 'PUT', '/api/tasks/tk_http_1', { status: 'done' }, gvToken);
      assert.strictEqual(doneRes.status, 200);
      assert(appDb.prepare('SELECT done_at FROM tasks WHERE id = ?').get('tk_http_1').done_at, 'done_at must be set');

      const undoRes = await httpReq(port, 'PUT', '/api/tasks/tk_http_1', { status: 'doing' }, gvToken);
      assert.strictEqual(undoRes.status, 200);
      assert.strictEqual(appDb.prepare('SELECT done_at FROM tasks WHERE id = ?').get('tk_http_1').done_at, null);

      const vmCtx = { localStorage: { getItem: () => null, setItem: () => {} }, sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, location: { protocol: 'file:' }, window: { addEventListener: () => {} }, document: { addEventListener: () => {}, getElementById: () => null } };
      const dataCode = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8');
      const fn = new Function('window', 'document', 'localStorage', 'sessionStorage', 'location', dataCode + '; return { vnDateStr, isTaskOverdue };');
      const { vnDateStr, isTaskOverdue } = fn(vmCtx.window, vmCtx.document, vmCtx.localStorage, vmCtx.sessionStorage, vmCtx.location);
      const todayVN = vnDateStr();
      const yestVN = vnDateStr(new Date(Date.now() - 86400000));
      assert.strictEqual(isTaskOverdue({ status: 'todo', deadline: todayVN }), false, 'Deadline today in VN must NOT be overdue');
      assert.strictEqual(isTaskOverdue({ status: 'todo', deadline: yestVN }), true, 'Yesterday deadline in VN must be overdue');
    }],
    ['TC-27', 'Demo Comment Validation', 'Gửi nhận xét demo khi nhóm chưa gắn link trả 400 thay vì 500', async () => {
      const noLinkRes = await httpReq(port, 'POST', '/api/demos/comments', {
        groupId: 'g_sv_new', content: 'Nhan xet khi chua co link'
      }, gvToken);
      assert.strictEqual(noLinkRes.status, 400);
    }],
    ['TC-28', 'Excel Gmail Parser', 'Chuẩn hóa an @gmail.com / an@gmail,com / an@gmail, nhận diện Outlook/mail trường và ô trống', async () => {
      const usersHtml = fs.readFileSync(path.join(__dirname, '..', 'users.html'), 'utf8');
      const m = usersHtml.match(/function parseExcelEmail\(rawVal\) \{[\s\S]*?\n      \}/);
      assert(m, 'parseExcelEmail function must exist in users.html');
      const parseExcelEmail = new Function('return ' + m[0])();
      assert.deepStrictEqual(parseExcelEmail('an@gmail.com'), { email: 'an@gmail.com', status: 'gmail', corrected: false });
      assert.strictEqual(parseExcelEmail('an @gmail.com').email, 'an@gmail.com');
      assert.strictEqual(parseExcelEmail('an@gmail,com').email, 'an@gmail.com');
      assert.strictEqual(parseExcelEmail('an@gmail').email, 'an@gmail.com');
      assert.strictEqual(parseExcelEmail('an@outlook.com').status, 'non_gmail');
      assert.strictEqual(parseExcelEmail('an@sis.hust.edu.vn').status, 'non_gmail');
      assert.strictEqual(parseExcelEmail('').status, 'empty');
    }]
  ];

  for (const [id, cat, name, fn] of httpCases) {
    const t0 = Date.now();
    try {
      await fn();
      passed++;
      console.log(`[PASS] ${id} - ${name} (${Date.now() - t0}ms)`);
    } catch (err) {
      failed++;
      console.error(`[FAIL] ${id} - ${name}: ${err.message}`);
    }
  }

  server.close();
  appDb.close();
  for (const ext of ['', '-wal', '-shm']) {
    if (fs.existsSync(httpDbPath + ext)) fs.unlinkSync(httpDbPath + ext);
  }
  console.log(`\nSummary: ${passed} passed, ${failed} failed (Total: ${passed + failed})`);
  process.exit(failed > 0 ? 1 : 0);
})();
