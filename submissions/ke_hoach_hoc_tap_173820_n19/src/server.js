const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const os = require('os');
const multer = require('multer');
const db = require('./db.js');


const app = express();
const PORT = process.env.PORT || 3000;

// Quản lý phiên đăng nhập theo token (in-memory)
const sessions = new Map();
function issueToken(user) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { id: user.id, role: user.role, classId: user.classId || null });
  return token;
}

function updateSessionUser(userId, patch) {
  for (const [, sess] of sessions.entries()) {
    if (sess.id === userId) Object.assign(sess, patch);
  }
}

function sanitizeUser(u) {
  if (!u) return u;
  const { password, ...safe } = u;
  return safe;
}

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : (req.headers['x-auth-token'] || '');
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ success: false, message: 'Chưa xác thực hoặc phiên đăng nhập hết hạn' });
  }
  req.authUser = sessions.get(token);
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.authUser || !roles.includes(req.authUser.role)) {
      return res.status(403).json({ success: false, message: 'Không có quyền thực hiện thao tác này' });
    }
    next();
  };
}

function isGroupMember(groupId, userId) {
  if (!groupId || !userId) return false;
  const member = db.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(groupId, userId);
  if (member) return true;
  const grp = db.prepare('SELECT leader_id FROM groups WHERE id = ?').get(groupId);
  return Boolean(grp && grp.leader_id === userId);
}

function isValidScore(val) {
  if (val === undefined || val === null || val === '') return true;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 && n <= 10;
}

function groupExists(groupId) {
  return Boolean(groupId && db.prepare('SELECT 1 FROM groups WHERE id = ?').get(groupId));
}

// Thư mục uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_\-\u00C0-\u024F\u1E00-\u1EFF]/g, '_');
    cb(null, `${Date.now()}_${baseName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.docx', '.doc', '.pptx', '.ppt', '.pdf', '.xlsx', '.xls', '.zip', '.rar'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`Định dạng ${ext} không được hỗ trợ!`));
  }
});

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve files (chặn tải trực tiếp CSDL, mã nguồn backend và tệp cấu hình)
app.use('/uploads', express.static(uploadsDir));
app.use((req, res, next) => {
  let p;
  try { p = decodeURIComponent(req.path).replace(/[\\/]+/g, '/').toLowerCase(); }
  catch { return res.status(400).json({ success: false, message: 'Đường dẫn không hợp lệ' }); }
  const blockedExact = new Set(['/server.js', '/db.js', '/package.json', '/package-lock.json', '/.env', '/.gitignore']);
  if (blockedExact.has(p) || p.endsWith('.sqlite') || p.endsWith('.sqlite-wal') || p.endsWith('.sqlite-shm') || p.startsWith('/tests/')) {
    return res.status(403).json({ success: false, message: 'Truy cập bị từ chối' });
  }
  next();
});
app.use(express.static(__dirname));

// ═══════════════════════════════════════════════════════════
//  API ROUTES – KẾT NỐI VỚI CƠ SỞ DỮ LIỆU SQLITE
// ═══════════════════════════════════════════════════════════

// Health check cho Keep-Alive chống ngủ đông
app.get('/api/health', (req, res) => {
  res.json({ ok: true, updatedAt: db.getUpdatedAt(), time: new Date().toISOString() });
});

// Helper lấy toàn bộ groups kèm mảng members
function getFullGroups() {
  const groups = db.prepare('SELECT id, class_id as classId, name, project, tech, leader_id as leaderId, description, created_at as createdAt FROM groups').all();
  const members = db.prepare('SELECT group_id as groupId, user_id as userId FROM group_members').all();
  return groups.map(g => ({
    ...g,
    members: members.filter(m => m.groupId === g.id).map(m => m.userId)
  }));
}

// 1. Bootstrap: Lấy dữ liệu ban đầu cho client (yêu cầu xác thực, không trả password)
app.get('/api/bootstrap', requireAuth, (req, res) => {
  try {
    const me = db.prepare('SELECT id, name, email, role, class_id as classId, mssv, original_email as originalEmail, requested_class_id as requestedClassId, last_login as lastLogin FROM users WHERE id = ?').get(req.authUser.id);
    if (!me) return res.status(401).json({ success: false, message: 'Tài khoản không còn tồn tại' });

    const inAnyGroup = Boolean(db.prepare('SELECT 1 FROM group_members WHERE user_id = ?').get(me.id) || db.prepare('SELECT 1 FROM groups WHERE leader_id = ?').get(me.id));
    const isConfirmed = me.role === 'giaovien' || Boolean(me.classId) || inAnyGroup;

    const classes = db.prepare('SELECT id, name, code, semester, lecturer_id as lecturerId, total_weeks as totalWeeks, sem_start as semStart, active, created_at as createdAt FROM classes').all()
      .map(c => ({ ...c, active: Boolean(c.active) }));

    // Tài khoản mới chờ duyệt (chưa vào lớp, chưa thuộc nhóm) chỉ nhận thông tin của chính mình và danh sách lớp để xin vào lớp
    if (!isConfirmed) {
      return res.json({
        success: true,
        updatedAt: db.getUpdatedAt(),
        data: {
          users: [me],
          classes: classes.map(c => ({ id: c.id, name: c.name, code: c.code, semester: c.semester, active: c.active })),
          groups: [], tasks: [], reports: [], products: [], grades: [], demos: [], demoComments: []
        }
      });
    }

    const users = db.prepare('SELECT id, name, email, role, class_id as classId, mssv, original_email as originalEmail, requested_class_id as requestedClassId, last_login as lastLogin FROM users').all();
    const groups = getFullGroups();
    const tasks = db.prepare('SELECT id, group_id as groupId, title, desc, status, assignee, deadline, created_by as createdBy, created_at as createdAt, done_at as doneAt, priority FROM tasks').all();
    const reports = db.prepare('SELECT id, group_id as groupId, week, summary, plan, files, submitted_at as submittedAt, submitted_by as submittedBy, status, grade, feedback, graded_at as gradedAt FROM reports').all()
      .map(r => ({ ...r, files: JSON.parse(r.files || '[]') }));
    const products = db.prepare('SELECT id, group_id as groupId, name, description, github, demo, video, self_score as selfScore, files, submitted_at as submittedAt, submitted_by as submittedBy, grade, feedback, graded_at as gradedAt FROM products').all();
    const grades = db.prepare('SELECT group_id as groupId, process_score as processScore, midterm_score as midtermScore, final_score as finalScore, total_score as totalScore, note, graded_by as gradedBy, graded_at as gradedAt FROM grades').all();
    const demos = db.prepare('SELECT id, group_id as groupId, demo_url as demoUrl, repo_url as repoUrl, title, status, updated_at as updatedAt, updated_by as updatedBy FROM demos').all();
    const demoComments = db.prepare('SELECT id, group_id as groupId, author_id as authorId, author_name as authorName, author_role as authorRole, content, action_type as actionType, created_at as createdAt FROM demo_comments ORDER BY created_at ASC').all();

    res.json({
      success: true,
      updatedAt: db.getUpdatedAt(),
      data: { users, classes, groups, tasks, reports, products, grades, demos, demoComments }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 1b. Auto-Restore: Tự động khôi phục dữ liệu từ client (chỉ giảng viên, giữ/băm mật khẩu)
app.post('/api/restore', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    const { updatedAt, data } = req.body || {};
    const clientTs = Number(updatedAt) || 0;
    const serverTs = db.getUpdatedAt();

    if (!data || clientTs <= serverTs) {
      return res.json({ success: true, restored: false, updatedAt: serverTs });
    }

    db.exec('BEGIN');
    try {
      if (Array.isArray(data.users) && data.users.length > 0) {
        // Lưu lại mật khẩu đã băm và các tài khoản Google chưa có trong bản khôi phục của client
        const clientIds = new Set(data.users.map(u => u.id));
        const clientEmails = new Set(data.users.map(u => (u.email || '').toLowerCase()));
        const existingPwdMap = new Map();
        let preservedUsers = [];
        try {
          const currentDbUsers = db.prepare('SELECT id, name, email, password, role, class_id as classId, mssv, original_email as originalEmail, requested_class_id as requestedClassId FROM users').all();
          currentDbUsers.forEach(u => {
            if (u.password) existingPwdMap.set(u.id, u.password);
          });
          preservedUsers = currentDbUsers.filter(u =>
            !clientIds.has(u.id) && !clientEmails.has((u.email || '').toLowerCase())
          );
        } catch {}

        const resolvePassword = (u) => {
          if (u.password && String(u.password).startsWith('scrypt$')) return u.password;
          if (u.password) return db.hashPassword(String(u.password));
          if (existingPwdMap.has(u.id)) return existingPwdMap.get(u.id);
          return db.hashPassword(process.env.DEMO_PASSWORD || ('demo-' + crypto.randomBytes(6).toString('hex')));
        };

        const insU = db.prepare(`
          INSERT INTO users (id, name, email, password, role, class_id, mssv, original_email, requested_class_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            email = excluded.email,
            password = excluded.password,
            role = excluded.role,
            class_id = excluded.class_id,
            mssv = excluded.mssv,
            original_email = excluded.original_email,
            requested_class_id = excluded.requested_class_id
        `);
        data.users.forEach(u => insU.run(u.id, u.name, u.email, resolvePassword(u), u.role, u.classId || null, u.mssv || null, u.originalEmail || null, u.requestedClassId || null));

        // Giữ nguyên các tài khoản Google đã đăng ký trên server mà client chưa kịp tải về
        preservedUsers.forEach(u => {
          try {
            insU.run(u.id, u.name, u.email, resolvePassword(u), u.role, u.classId || null, u.mssv || null, u.originalEmail || null, u.requestedClassId || null);
          } catch {}
        });
      }

      if (Array.isArray(data.classes)) {
        db.prepare('DELETE FROM classes').run();
        const insC = db.prepare('INSERT INTO classes (id, name, code, semester, lecturer_id, total_weeks, sem_start, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        data.classes.forEach(c => insC.run(c.id, c.name, c.code || '', c.semester || '', c.lecturerId, c.totalWeeks || 16, c.semStart || '', c.active ? 1 : 0, c.createdAt || new Date().toISOString()));
      }

      if (Array.isArray(data.groups)) {
        db.prepare('DELETE FROM group_members').run();
        db.prepare('DELETE FROM groups').run();
        const insG = db.prepare('INSERT INTO groups (id, class_id, name, project, tech, leader_id, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        const insM = db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)');
        const updUClass = db.prepare('UPDATE users SET class_id = COALESCE(class_id, ?) WHERE id = ?');
        data.groups.forEach(g => {
          insG.run(g.id, g.classId, g.name, g.project || '', g.tech || '', g.leaderId || '', g.description || '', g.createdAt || new Date().toISOString());
          if (Array.isArray(g.members)) {
            g.members.forEach(uid => {
              insM.run(g.id, uid);
              updUClass.run(g.classId, uid);
            });
          }
        });
      }

      if (Array.isArray(data.tasks)) {
        db.prepare('DELETE FROM tasks').run();
        const insT = db.prepare('INSERT INTO tasks (id, group_id, title, desc, status, assignee, deadline, created_by, created_at, done_at, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        data.tasks.forEach(t => insT.run(t.id, t.groupId, t.title, t.desc || '', t.status || 'todo', t.assignee || '', t.deadline || null, t.createdBy || '', t.createdAt || new Date().toISOString(), t.doneAt || null, t.priority || 'medium'));
      }

      if (Array.isArray(data.reports)) {
        db.prepare('DELETE FROM reports').run();
        const insR = db.prepare('INSERT INTO reports (id, group_id, week, summary, plan, files, submitted_at, submitted_by, status, grade, feedback, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        data.reports.forEach(r => insR.run(r.id, r.groupId, r.week, r.summary || '', r.plan || '', JSON.stringify(r.files || []), r.submittedAt || new Date().toISOString(), r.submittedBy || '', r.status || 'submitted', r.grade ?? null, r.feedback ?? null, r.gradedAt ?? null));
      }

      if (Array.isArray(data.products)) {
        db.prepare('DELETE FROM products').run();
        const insP = db.prepare('INSERT INTO products (id, group_id, name, description, github, demo, video, self_score, files, submitted_at, submitted_by, grade, feedback, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        data.products.forEach(p => insP.run(p.id, p.groupId, p.name || '', p.description || '', p.github || '', p.demo || '', p.video || '', p.selfScore ?? null, typeof p.files === 'string' ? p.files : JSON.stringify(p.files || []), p.submittedAt || new Date().toISOString(), p.submittedBy || '', p.grade ?? null, p.feedback ?? null, p.gradedAt ?? null));
      }

      if (Array.isArray(data.grades)) {
        db.prepare('DELETE FROM grades').run();
        const insGr = db.prepare('INSERT INTO grades (group_id, process_score, midterm_score, final_score, total_score, note, graded_by, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        data.grades.forEach(gr => insGr.run(gr.groupId, gr.processScore ?? null, gr.midtermScore ?? null, gr.finalScore ?? null, gr.totalScore ?? null, gr.note || '', gr.gradedBy || '', gr.gradedAt ?? null));
      }

      if (Array.isArray(data.demos)) {
        db.prepare('DELETE FROM demos').run();
        const insD = db.prepare('INSERT INTO demos (id, group_id, demo_url, repo_url, title, status, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        data.demos.forEach(d => insD.run(d.id, d.groupId, d.demoUrl || '', d.repoUrl || '', d.title || '', d.status || 'pending', d.updatedAt || new Date().toISOString(), d.updatedBy || ''));
      }

      if (Array.isArray(data.demoComments)) {
        db.prepare('DELETE FROM demo_comments').run();
        const insDc = db.prepare('INSERT INTO demo_comments (id, group_id, author_id, author_name, author_role, content, action_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        data.demoComments.forEach(c => insDc.run(c.id, c.groupId, c.authorId, c.authorName || '', c.authorRole || 'sinhvien', c.content || '', c.actionType || 'comment', c.createdAt || new Date().toISOString()));
      }

      db.setUpdatedAt(clientTs);
      db.exec('COMMIT');
      console.log(`♻️ Đã tự động khôi phục dữ liệu SQLite từ bản lưu trình duyệt (ts=${clientTs})`);
      res.json({ success: true, restored: true, updatedAt: clientTs });
    } catch (innerErr) {
      db.exec('ROLLBACK');
      throw innerErr;
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Auth: Đăng nhập thường
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu' });

    const q = email.trim().toLowerCase();
    const user = db.prepare(`
      SELECT id, name, email, password, role, class_id as classId, mssv, original_email as originalEmail, requested_class_id as requestedClassId, last_login as lastLogin
      FROM users 
      WHERE LOWER(email) = ? OR LOWER(original_email) = ? OR LOWER(email) = ?
    `).get(q, q, q.replace('@edu.vn', '@ktpmud.edu'));

    if (!user || !db.verifyPassword(password, user.password)) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng!' });
    }

    const nowIso = new Date().toISOString();
    try {
      db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(nowIso, user.id);
      user.lastLogin = nowIso;
    } catch {}

    const safeUser = sanitizeUser(user);
    res.json({ success: true, user: safeUser, token: issueToken(safeUser) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2b. Auth: Đăng nhập Google OAuth (Xác thực chữ ký Google ID token qua tokeninfo)
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body || {};
    if (!credential || typeof credential !== 'string') {
      return res.status(400).json({ success: false, message: 'Thiếu Google ID token (credential)' });
    }

    let info = null;
    try {
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
      if (!verifyRes.ok) {
        return res.status(401).json({ success: false, message: 'Token Google không hợp lệ hoặc đã hết hạn' });
      }
      info = await verifyRes.json();
    } catch {
      return res.status(502).json({ success: false, message: 'Không thể kết nối máy chủ xác thực Google' });
    }

    if (!info || !info.email || !(info.email_verified === true || info.email_verified === 'true')) {
      return res.status(401).json({ success: false, message: 'Tài khoản Google chưa xác thực email' });
    }
    if (process.env.GOOGLE_CLIENT_ID && info.aud !== process.env.GOOGLE_CLIENT_ID) {
      return res.status(401).json({ success: false, message: 'Google Client ID không khớp' });
    }

    const email = info.email;
    const name = info.name || '';
    const q = email.trim().toLowerCase();

    // Chỉ khớp chính xác email hệ thống hoặc original_email (bỏ khoảng trắng, không phân biệt hoa thường).
    // Tuyệt đối không ghép theo họ tên, MSSV hay phần trước dấu @.
    let user = db.prepare(`
      SELECT id, name, email, password, role, class_id as classId, mssv, original_email as originalEmail, requested_class_id as requestedClassId 
      FROM users 
      WHERE LOWER(TRIM(original_email)) = ? OR LOWER(TRIM(email)) = ?
      ORDER BY CASE WHEN class_id IS NOT NULL THEN 0 ELSE 1 END, id ASC
    `).get(q, q);

    if (!user) {
      // Không trùng khớp -> tạo tài khoản chờ duyệt (role = sinhvien, class_id = null) với mật khẩu ngẫu nhiên
      const newId = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const userName = name && name.trim() ? name.trim() : email.split('@')[0];
      const hashedPwd = db.hashPassword(crypto.randomBytes(16).toString('hex'));
      db.prepare(`
        INSERT INTO users (id, name, email, password, role, class_id, mssv, original_email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(newId, userName, q, hashedPwd, 'sinhvien', null, null, q);
      db.setUpdatedAt();

      user = {
        id: newId,
        name: userName,
        email: q,
        role: 'sinhvien',
        classId: null,
        mssv: null,
        originalEmail: q
      };
    }

    // Nếu tài khoản đã khớp chưa có original_email, điền bổ sung mà không làm tăng updated_at
    if (!user.originalEmail) {
      try {
        db.prepare('UPDATE users SET original_email = ? WHERE id = ?').run(q, user.id);
        user.originalEmail = q;
      } catch {}
    }

    // Ghi nhận thời điểm đăng nhập thành công gần nhất (không gọi db.setUpdatedAt để tránh cản auto-restore)
    const nowIso = new Date().toISOString();
    try {
      db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(nowIso, user.id);
      user.lastLogin = nowIso;
    } catch {}

    const safeUser = sanitizeUser(user);
    res.json({ success: true, user: safeUser, token: issueToken(safeUser) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Users CRUD
app.post('/api/users', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    const { id, name, email, password, role, classId, mssv, originalEmail, requestedClassId } = req.body;
    const hashed = db.hashPassword(password || ('demo-' + crypto.randomBytes(6).toString('hex')));
    db.prepare('INSERT INTO users (id, name, email, password, role, class_id, mssv, original_email, requested_class_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, name, email, hashed, role, classId || null, mssv || null, originalEmail || null, requestedClassId || null);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts, message: 'Đã thêm người dùng' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/users/:id', requireAuth, (req, res) => {
  try {
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && req.authUser.id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Chỉ giảng viên mới có quyền sửa tài khoản khác' });
    }
    const targetUser = db.prepare('SELECT id, role, class_id as classId FROM users WHERE id = ?').get(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    const { name, email, password, role, classId, mssv, originalEmail, requestedClassId } = req.body || {};
    if (!isLecturer && ((role !== undefined && role !== targetUser.role) || (classId !== undefined && classId !== targetUser.classId))) {
      return res.status(403).json({ success: false, message: 'Không có quyền tự thay đổi vai trò hoặc lớp học' });
    }
    const hashed = password ? db.hashPassword(password) : null;
    db.prepare(`
      UPDATE users 
      SET name = COALESCE(?, name), 
          email = COALESCE(?, email), 
          password = COALESCE(?, password), 
          role = COALESCE(?, role), 
          class_id = COALESCE(?, class_id), 
          mssv = COALESCE(?, mssv), 
          original_email = COALESCE(?, original_email),
          requested_class_id = ?
      WHERE id = ?
    `).run(
      name ?? null,
      email ?? null,
      hashed,
      isLecturer ? (role ?? null) : null,
      isLecturer ? (classId ?? null) : null,
      mssv ?? null,
      originalEmail ?? null,
      requestedClassId ?? null,
      req.params.id
    );
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/users/:id', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    db.prepare('DELETE FROM group_members WHERE user_id = ?').run(req.params.id);
    db.prepare('UPDATE groups SET leader_id = NULL WHERE leader_id = ?').run(req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. Classes CRUD
app.post('/api/classes', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    const { id, name, code, semester, lecturerId, totalWeeks, semStart, active, createdAt } = req.body;
    db.prepare('INSERT INTO classes (id, name, code, semester, lecturer_id, total_weeks, sem_start, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, name, code, semester, lecturerId, totalWeeks || 16, semStart, active ? 1 : 0, createdAt || new Date().toISOString());
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/classes/:id', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    const { name, code, semester, totalWeeks, semStart, active } = req.body;
    db.prepare('UPDATE classes SET name = COALESCE(?, name), code = COALESCE(?, code), semester = COALESCE(?, semester), total_weeks = COALESCE(?, total_weeks), sem_start = COALESCE(?, sem_start), active = COALESCE(?, active) WHERE id = ?')
      .run(name ?? null, code ?? null, semester ?? null, totalWeeks || 16, semStart ?? null, active !== undefined ? (active ? 1 : 0) : null, req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/classes/:id', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    const classId = req.params.id;
    // 1. Xóa các sinh viên/nhóm trưởng thuộc lớp này
    db.prepare("DELETE FROM users WHERE class_id = ? AND role != 'giaovien'").run(classId);

    // 2. Xóa các nhóm và dữ liệu liên quan
    const classGroups = db.prepare('SELECT id FROM groups WHERE class_id = ?').all(classId);
    classGroups.forEach(g => {
      db.prepare('DELETE FROM group_members WHERE group_id = ?').run(g.id);
      db.prepare('DELETE FROM tasks WHERE group_id = ?').run(g.id);
      db.prepare('DELETE FROM reports WHERE group_id = ?').run(g.id);
      db.prepare('DELETE FROM grades WHERE group_id = ?').run(g.id);
    });
    db.prepare('DELETE FROM groups WHERE class_id = ?').run(classId);
    db.prepare('DELETE FROM classes WHERE id = ?').run(classId);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. Groups CRUD
app.post('/api/groups', requireAuth, (req, res) => {
  try {
    const { id, classId, name, project, tech, leaderId, description, createdAt, members } = req.body || {};
    if (!id || !name || !classId) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin id, tên nhóm hoặc mã lớp' });
    }
    const cls = db.prepare('SELECT 1 FROM classes WHERE id = ?').get(classId);
    if (!cls) {
      return res.status(400).json({ success: false, message: 'Lớp học không tồn tại' });
    }
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer) {
      const me = db.prepare('SELECT class_id as classId FROM users WHERE id = ?').get(req.authUser.id);
      if (!me || !me.classId || me.classId !== classId) {
        return res.status(403).json({ success: false, message: 'Tài khoản chưa được duyệt vào lớp này nên không thể tạo nhóm' });
      }
      const alreadyInGroup = db.prepare('SELECT group_id FROM group_members WHERE user_id = ?').get(req.authUser.id);
      if (alreadyInGroup) {
        return res.status(400).json({ success: false, message: 'Bạn đã thuộc một nhóm dự án khác rồi' });
      }
    }

    const effectiveLeaderId = leaderId || (!isLecturer ? req.authUser.id : null);
    const memberSet = new Set(Array.isArray(members) ? members.filter(Boolean) : []);
    if (!isLecturer) memberSet.add(req.authUser.id);

    db.exec('BEGIN');
    try {
      db.prepare('INSERT INTO groups (id, class_id, name, project, tech, leader_id, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(id, classId, name, project || '', tech || '', effectiveLeaderId, description || '', createdAt || new Date().toISOString());

      const ins = db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)');
      const updU = db.prepare('UPDATE users SET class_id = ? WHERE id = ?');
      memberSet.forEach(m => {
        ins.run(id, m);
        updU.run(classId, m);
      });

      if (!isLecturer) {
        db.prepare("UPDATE users SET role = 'nhomt' WHERE id = ? AND role = 'sinhvien'").run(req.authUser.id);
        updateSessionUser(req.authUser.id, { role: 'nhomt', classId });
      }
      const ts = db.setUpdatedAt();
      db.exec('COMMIT');
      res.json({ success: true, updatedAt: ts });
    } catch (innerErr) {
      db.exec('ROLLBACK');
      throw innerErr;
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/groups/:id', requireAuth, (req, res) => {
  try {
    const grpRow = db.prepare('SELECT id, class_id FROM groups WHERE id = ?').get(req.params.id);
    if (!grpRow) return res.status(404).json({ success: false, message: 'Không tìm thấy nhóm' });
    if (req.authUser.role !== 'giaovien' && !isGroupMember(req.params.id, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Chỉ giảng viên hoặc thành viên nhóm mới được sửa nhóm này' });
    }
    const { name, project, tech, leaderId, description, members, classId } = req.body || {};
    db.prepare('UPDATE groups SET name = COALESCE(?, name), project = COALESCE(?, project), tech = COALESCE(?, tech), leader_id = COALESCE(?, leader_id), description = COALESCE(?, description), class_id = COALESCE(?, class_id) WHERE id = ?')
      .run(name ?? null, project ?? null, tech ?? null, leaderId ?? null, description ?? null, req.authUser.role === 'giaovien' ? (classId ?? null) : null, req.params.id);

    if (Array.isArray(members)) {
      db.prepare('DELETE FROM group_members WHERE group_id = ?').run(req.params.id);
      const ins = db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id) VALUES (?, ?)');
      const updU = db.prepare('UPDATE users SET class_id = ? WHERE id = ?');
      members.forEach(m => {
        if (m) {
          ins.run(req.params.id, m);
          if (grpRow.class_id) updU.run(grpRow.class_id, m);
        }
      });
    }
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/groups/:id', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    db.prepare('DELETE FROM groups WHERE id = ?').run(req.params.id);
    db.prepare('DELETE FROM group_members WHERE group_id = ?').run(req.params.id);
    db.prepare('DELETE FROM tasks WHERE group_id = ?').run(req.params.id);
    db.prepare('DELETE FROM reports WHERE group_id = ?').run(req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5b. Sinh viên tự tham gia nhóm cùng lớp khi chưa có nhóm
app.post('/api/groups/:id/join', requireAuth, (req, res) => {
  try {
    const grp = db.prepare('SELECT id, class_id as classId FROM groups WHERE id = ?').get(req.params.id);
    if (!grp) return res.status(404).json({ success: false, message: 'Không tìm thấy nhóm' });
    if (req.authUser.role === 'giaovien') {
      return res.status(403).json({ success: false, message: 'Chỉ sinh viên mới sử dụng chức năng tham gia nhóm' });
    }
    const me = db.prepare('SELECT id, class_id as classId FROM users WHERE id = ?').get(req.authUser.id);
    if (!me || !me.classId || me.classId !== grp.classId) {
      return res.status(403).json({ success: false, message: 'Bạn chỉ có thể tham gia nhóm thuộc lớp của mình' });
    }
    const existingGrp = db.prepare('SELECT group_id FROM group_members WHERE user_id = ?').get(me.id);
    if (existingGrp) {
      return res.status(400).json({ success: false, message: 'Bạn đã là thành viên của một nhóm rồi' });
    }
    db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run(grp.id, me.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5c. Chuyển quyền nhóm trưởng trong một transaction
app.post('/api/groups/:id/transfer-leader', requireAuth, (req, res) => {
  try {
    const grp = db.prepare('SELECT id, leader_id as leaderId FROM groups WHERE id = ?').get(req.params.id);
    if (!grp) return res.status(404).json({ success: false, message: 'Không tìm thấy nhóm' });
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && grp.leaderId !== req.authUser.id) {
      return res.status(403).json({ success: false, message: 'Chỉ nhóm trưởng hiện tại hoặc giảng viên mới được chuyển quyền' });
    }
    const { newLeaderId } = req.body || {};
    if (!newLeaderId) return res.status(400).json({ success: false, message: 'Thiếu mã thành viên nhóm trưởng mới (newLeaderId)' });
    const isMem = db.prepare('SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ?').get(grp.id, newLeaderId);
    if (!isMem) {
      return res.status(400).json({ success: false, message: 'Thành viên được chọn không thuộc nhóm này' });
    }

    db.exec('BEGIN');
    try {
      const oldLeaderId = grp.leaderId;
      db.prepare('UPDATE groups SET leader_id = ? WHERE id = ?').run(newLeaderId, grp.id);
      if (oldLeaderId && oldLeaderId !== newLeaderId) {
        db.prepare("UPDATE users SET role = 'sinhvien' WHERE id = ? AND role != 'giaovien'").run(oldLeaderId);
        updateSessionUser(oldLeaderId, { role: 'sinhvien' });
      }
      db.prepare("UPDATE users SET role = 'nhomt' WHERE id = ? AND role != 'giaovien'").run(newLeaderId);
      updateSessionUser(newLeaderId, { role: 'nhomt' });
      const ts = db.setUpdatedAt();
      db.exec('COMMIT');
      res.json({ success: true, updatedAt: ts });
    } catch (innerErr) {
      db.exec('ROLLBACK');
      throw innerErr;
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. Tasks (Kanban) CRUD
app.post('/api/tasks', requireAuth, (req, res) => {
  try {
    const { id, groupId, title, desc, status, assignee, deadline, createdBy, createdAt, doneAt, priority } = req.body || {};
    if (!id || !groupId || !title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Thiếu tiêu đề hoặc mã nhóm của công việc' });
    }
    if (!groupExists(groupId)) {
      return res.status(400).json({ success: false, message: 'Nhóm không tồn tại' });
    }
    if (req.authUser.role !== 'giaovien' && !isGroupMember(groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền tạo công việc cho nhóm khác' });
    }
    db.prepare('INSERT INTO tasks (id, group_id, title, desc, status, assignee, deadline, created_by, created_at, done_at, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, groupId, String(title).trim(), desc ?? '', status || 'todo', assignee || '', deadline ?? null, createdBy ?? req.authUser.id, createdAt || new Date().toISOString(), doneAt ?? null, priority || 'medium');
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/tasks/:id', requireAuth, (req, res) => {
  try {
    const task = db.prepare('SELECT id, group_id as groupId, status, done_at as doneAt FROM tasks WHERE id = ?').get(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Không tìm thấy công việc' });
    if (req.authUser.role !== 'giaovien' && !isGroupMember(task.groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền sửa công việc của nhóm khác' });
    }
    const { title, desc, status, assignee, deadline, doneAt, priority } = req.body || {};
    if (title !== undefined && !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Tiêu đề công việc không được để trống' });
    }
    let nextDoneAt = task.doneAt;
    if (status === 'done') {
      nextDoneAt = doneAt || task.doneAt || new Date().toISOString();
    } else if (status !== undefined && status !== 'done') {
      nextDoneAt = null;
    } else if (Object.prototype.hasOwnProperty.call(req.body || {}, 'doneAt')) {
      nextDoneAt = doneAt ?? null;
    }
    db.prepare('UPDATE tasks SET title = COALESCE(?, title), desc = COALESCE(?, desc), status = COALESCE(?, status), assignee = COALESCE(?, assignee), deadline = COALESCE(?, deadline), done_at = ?, priority = COALESCE(?, priority) WHERE id = ?')
      .run(title !== undefined ? String(title).trim() : null, desc ?? null, status ?? null, assignee ?? null, deadline ?? null, nextDoneAt, priority ?? null, req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/tasks/:id', requireAuth, (req, res) => {
  try {
    const task = db.prepare('SELECT id, group_id as groupId FROM tasks WHERE id = ?').get(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Không tìm thấy công việc' });
    if (req.authUser.role !== 'giaovien' && !isGroupMember(task.groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền xóa công việc của nhóm khác' });
    }
    db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. Reports CRUD
app.post('/api/reports', requireAuth, (req, res) => {
  try {
    const { id, groupId, week, summary, plan, files, submittedAt, submittedBy, status, grade, feedback, gradedAt } = req.body || {};
    if (!id || !groupId || week === undefined || week === null) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin báo cáo (id, groupId, week)' });
    }
    if (!groupExists(groupId)) {
      return res.status(400).json({ success: false, message: 'Nhóm không tồn tại' });
    }
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && !isGroupMember(groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền nộp báo cáo cho nhóm khác' });
    }
    if (!isLecturer && (grade !== undefined && grade !== null || feedback !== undefined && feedback !== null || gradedAt !== undefined && gradedAt !== null)) {
      return res.status(403).json({ success: false, message: 'Chỉ giảng viên mới có quyền chấm điểm và nhận xét' });
    }
    if (!isValidScore(grade)) {
      return res.status(400).json({ success: false, message: 'Điểm báo cáo phải nằm trong khoảng 0 - 10' });
    }
    db.prepare('INSERT INTO reports (id, group_id, week, summary, plan, files, submitted_at, submitted_by, status, grade, feedback, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, groupId, week, summary || '', plan || '', JSON.stringify(files || []), submittedAt || new Date().toISOString(), submittedBy || req.authUser.id, isLecturer ? (status || 'submitted') : 'submitted', isLecturer ? (grade ?? null) : null, isLecturer ? (feedback ?? null) : null, isLecturer ? (gradedAt ?? null) : null);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/reports/:id', requireAuth, (req, res) => {
  try {
    const rep = db.prepare('SELECT id, group_id as groupId, status FROM reports WHERE id = ?').get(req.params.id);
    if (!rep) return res.status(404).json({ success: false, message: 'Không tìm thấy báo cáo' });
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && !isGroupMember(rep.groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền sửa báo cáo của nhóm khác' });
    }
    if (!isLecturer && rep.status === 'graded') {
      return res.status(403).json({ success: false, message: 'Báo cáo đã chấm điểm không thể chỉnh sửa' });
    }
    const { summary, plan, files, status, grade, feedback, gradedAt } = req.body || {};
    if (!isLecturer && (grade !== undefined || feedback !== undefined || gradedAt !== undefined || status === 'graded')) {
      return res.status(403).json({ success: false, message: 'Chỉ giảng viên mới có quyền chấm điểm và nhận xét báo cáo' });
    }
    if (!isValidScore(grade)) {
      return res.status(400).json({ success: false, message: 'Điểm báo cáo phải nằm trong khoảng 0 - 10' });
    }
    db.prepare('UPDATE reports SET summary = COALESCE(?, summary), plan = COALESCE(?, plan), files = COALESCE(?, files), status = COALESCE(?, status), grade = COALESCE(?, grade), feedback = COALESCE(?, feedback), graded_at = COALESCE(?, graded_at) WHERE id = ?')
      .run(summary ?? null, plan ?? null, files ? JSON.stringify(files) : null, isLecturer ? (status ?? null) : null, isLecturer ? (grade ?? null) : null, isLecturer ? (feedback ?? null) : null, isLecturer ? (gradedAt ?? null) : null, req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 8. Products CRUD
app.post('/api/products', requireAuth, (req, res) => {
  try {
    const { id, groupId, name, description, github, demo, video, selfScore, files, submittedAt, submittedBy, grade, feedback, gradedAt } = req.body || {};
    if (!id || !groupId || !name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Thiếu tên sản phẩm hoặc mã nhóm' });
    }
    if (!groupExists(groupId)) {
      return res.status(400).json({ success: false, message: 'Nhóm không tồn tại' });
    }
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && !isGroupMember(groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền nộp sản phẩm cho nhóm khác' });
    }
    if (!isLecturer && (grade !== undefined && grade !== null || feedback !== undefined && feedback !== null || gradedAt !== undefined && gradedAt !== null)) {
      return res.status(403).json({ success: false, message: 'Chỉ giảng viên mới có quyền chấm điểm sản phẩm' });
    }
    if (!isValidScore(selfScore) || !isValidScore(grade)) {
      return res.status(400).json({ success: false, message: 'Điểm sản phẩm phải nằm trong khoảng 0 - 10' });
    }
    db.prepare('INSERT INTO products (id, group_id, name, description, github, demo, video, self_score, files, submitted_at, submitted_by, grade, feedback, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id, groupId, String(name).trim(), description || '', github || '', demo || '', video || '', selfScore ?? null, files ? (typeof files === 'string' ? files : JSON.stringify(files)) : '[]', submittedAt || new Date().toISOString(), submittedBy || req.authUser.id, isLecturer ? (grade ?? null) : null, isLecturer ? (feedback ?? null) : null, isLecturer ? (gradedAt ?? null) : null);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/products/:id', requireAuth, (req, res) => {
  try {
    const prod = db.prepare('SELECT id, group_id as groupId FROM products WHERE id = ?').get(req.params.id);
    if (!prod) return res.status(404).json({ success: false, message: 'Không tìm thấy sản phẩm' });
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && !isGroupMember(prod.groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền sửa sản phẩm của nhóm khác' });
    }
    const { name, description, github, demo, video, selfScore, files, grade, feedback, gradedAt } = req.body || {};
    if (!isLecturer && (grade !== undefined || feedback !== undefined || gradedAt !== undefined)) {
      return res.status(403).json({ success: false, message: 'Chỉ giảng viên mới có quyền chấm điểm và nhận xét sản phẩm' });
    }
    if (!isValidScore(selfScore) || !isValidScore(grade)) {
      return res.status(400).json({ success: false, message: 'Điểm sản phẩm phải nằm trong khoảng 0 - 10' });
    }
    db.prepare('UPDATE products SET name = COALESCE(?, name), description = COALESCE(?, description), github = COALESCE(?, github), demo = COALESCE(?, demo), video = COALESCE(?, video), self_score = COALESCE(?, self_score), files = COALESCE(?, files), grade = COALESCE(?, grade), feedback = COALESCE(?, feedback), graded_at = COALESCE(?, graded_at) WHERE id = ?')
      .run(name ?? null, description ?? null, github ?? null, demo ?? null, video ?? null, selfScore ?? null, files ? (typeof files === 'string' ? files : JSON.stringify(files)) : null, isLecturer ? (grade ?? null) : null, isLecturer ? (feedback ?? null) : null, isLecturer ? (gradedAt ?? null) : null, req.params.id);
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9. Grades CRUD
app.post('/api/grades', requireAuth, requireRole('giaovien'), (req, res) => {
  try {
    const { groupId, processScore, midtermScore, finalScore, totalScore, note, gradedBy, gradedAt } = req.body || {};
    if (!groupExists(groupId)) {
      return res.status(400).json({ success: false, message: 'Nhóm không tồn tại' });
    }
    if (!isValidScore(processScore) || !isValidScore(midtermScore) || !isValidScore(finalScore) || !isValidScore(totalScore)) {
      return res.status(400).json({ success: false, message: 'Điểm phải là số trong khoảng 0 - 10' });
    }
    const exists = db.prepare('SELECT group_id FROM grades WHERE group_id = ?').get(groupId);
    if (exists) {
      db.prepare('UPDATE grades SET process_score = ?, midterm_score = ?, final_score = ?, total_score = ?, note = ?, graded_by = ?, graded_at = ? WHERE group_id = ?')
        .run(processScore ?? null, midtermScore ?? null, finalScore ?? null, totalScore ?? null, note ?? '', gradedBy ?? '', gradedAt || new Date().toISOString(), groupId);
    } else {
      db.prepare('INSERT INTO grades (group_id, process_score, midterm_score, final_score, total_score, note, graded_by, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(groupId, processScore ?? null, midtermScore ?? null, finalScore ?? null, totalScore ?? null, note ?? '', gradedBy ?? '', gradedAt || new Date().toISOString());
    }
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9b. Sản phẩm Demo & Trao đổi 2 chiều (Thầy <-> Nhóm)
app.post('/api/demos', requireAuth, (req, res) => {
  try {
    const { id, groupId, demoUrl, repoUrl, title, status, updatedAt, updatedBy } = req.body || {};
    if (!groupId || !groupExists(groupId)) return res.status(400).json({ success: false, message: 'Thiếu hoặc sai groupId' });
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && !isGroupMember(groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền cập nhật demo của nhóm khác' });
    }
    const now = updatedAt || new Date().toISOString();
    const exists = db.prepare('SELECT id, status FROM demos WHERE group_id = ?').get(groupId);
    let safeStatus = exists?.status || 'pending';
    if (isLecturer) {
      safeStatus = status || 'pending';
    } else if (status === 'updated' || status === 'pending') {
      safeStatus = status;
    }
    if (exists) {
      db.prepare('UPDATE demos SET demo_url = ?, repo_url = ?, title = ?, status = ?, updated_at = ?, updated_by = ? WHERE group_id = ?')
        .run(demoUrl || '', repoUrl || '', title || '', safeStatus, now, updatedBy || req.authUser.id, groupId);
    } else {
      db.prepare('INSERT INTO demos (id, group_id, demo_url, repo_url, title, status, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .run(id || ('demo_' + Date.now()), groupId, demoUrl || '', repoUrl || '', title || '', safeStatus, now, updatedBy || req.authUser.id);
    }
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/demos/comments', requireAuth, (req, res) => {
  try {
    const { id, groupId, authorId, authorName, authorRole, content, actionType, newStatus, createdAt } = req.body || {};
    if (!groupId || !groupExists(groupId) || !content || !String(content).trim()) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin bình luận hoặc sai groupId' });
    }
    const isLecturer = req.authUser.role === 'giaovien';
    if (!isLecturer && !isGroupMember(groupId, req.authUser.id)) {
      return res.status(403).json({ success: false, message: 'Không có quyền bình luận vào demo của nhóm khác' });
    }
    const existingDemo = db.prepare('SELECT id, demo_url as demoUrl FROM demos WHERE group_id = ?').get(groupId);
    if (!existingDemo || !String(existingDemo.demoUrl || '').trim()) {
      return res.status(400).json({ success: false, message: 'Nhóm chưa gắn link Demo' });
    }
    const now = createdAt || new Date().toISOString();
    db.prepare('INSERT INTO demo_comments (id, group_id, author_id, author_name, author_role, content, action_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(id || ('dc_' + Date.now()), groupId, req.authUser.id, authorName || '', req.authUser.role, String(content), actionType || 'comment', now);

    const canSetStatus = newStatus && (isLecturer || newStatus === 'updated' || newStatus === 'pending');
    if (canSetStatus) {
      const exists = db.prepare('SELECT id FROM demos WHERE group_id = ?').get(groupId);
      if (exists) {
        db.prepare('UPDATE demos SET status = ?, updated_at = ? WHERE group_id = ?').run(newStatus, now, groupId);
      } else {
        db.prepare('INSERT INTO demos (id, group_id, demo_url, repo_url, title, status, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
          .run('demo_' + Date.now(), groupId, '', '', '', newStatus, now, req.authUser.id);
      }
    }
    const ts = db.setUpdatedAt();
    res.json({ success: true, updatedAt: ts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 10. Upload file
app.post('/api/upload', requireAuth, upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Chưa chọn file nào' });
    }
    const savedFiles = req.files.map(f => ({
      originalName: f.originalname,
      fileName: f.filename,
      size: f.size,
      path: `/uploads/${f.filename}`,
      type: path.extname(f.originalname).replace('.', '').toLowerCase()
    }));
    res.json({ success: true, files: savedFiles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Route mặc định
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Khởi chạy server
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    const localIP = getLocalIP();
    console.log(`Server running at http://localhost:${PORT} (LAN: http://${localIP}:${PORT})`);

    const externalUrl = process.env.RENDER_EXTERNAL_URL;
    if (process.env.RENDER || process.env.RENDER_EXTERNAL_URL) {
      setInterval(() => {
        if (externalUrl) fetch(`${externalUrl}/api/health`).catch(() => {});
      }, 10 * 60 * 1000);
    }
  });
}

module.exports = app;

