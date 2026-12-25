// ═══════════════════════════════════════════════════════════
//  KTPMUD – SQLite Database Module (node:sqlite)
// ═══════════════════════════════════════════════════════════

const { DatabaseSync } = require('node:sqlite');
const crypto = require('crypto');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');
const db = new DatabaseSync(dbPath);

// Kích hoạt WAL mode để tối ưu hiệu năng và bật ràng buộc khóa ngoại
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function hashPassword(plain) {
  const pwd = String(plain || '');
  if (pwd.startsWith('scrypt$')) return pwd;
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pwd, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(plain, stored) {
  const pwd = String(plain || '');
  const st = String(stored || '');
  if (!st.startsWith('scrypt$')) {
    return pwd === st;
  }
  const parts = st.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hex] = parts;
  const derived = crypto.scryptSync(pwd, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

db.hashPassword = hashPassword;
db.verifyPassword = verifyPassword;

// Khởi tạo các bảng SQL kèm khóa ngoại tường minh
function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT,
      semester TEXT NOT NULL,
      lecturer_id TEXT NOT NULL,
      total_weeks INTEGER DEFAULT 16,
      sem_start TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      class_id TEXT REFERENCES classes(id) ON DELETE SET NULL,
      mssv TEXT,
      original_email TEXT,
      requested_class_id TEXT,
      last_login TEXT
    );

    CREATE TABLE IF NOT EXISTS groups (
      id TEXT PRIMARY KEY,
      class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      project TEXT NOT NULL,
      tech TEXT,
      leader_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      description TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS group_members (
      group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      PRIMARY KEY (group_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      desc TEXT,
      status TEXT NOT NULL,
      assignee TEXT NOT NULL,
      deadline TEXT,
      created_by TEXT,
      created_at TEXT,
      done_at TEXT,
      priority TEXT DEFAULT 'medium'
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      week INTEGER NOT NULL,
      summary TEXT NOT NULL,
      plan TEXT,
      files TEXT,
      submitted_at TEXT,
      submitted_by TEXT,
      status TEXT DEFAULT 'submitted',
      grade REAL,
      feedback TEXT,
      graded_at TEXT
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT,
      github TEXT,
      demo TEXT,
      video TEXT,
      self_score REAL,
      files TEXT,
      submitted_at TEXT,
      submitted_by TEXT,
      grade REAL,
      feedback TEXT,
      graded_at TEXT
    );

    CREATE TABLE IF NOT EXISTS grades (
      group_id TEXT PRIMARY KEY REFERENCES groups(id) ON DELETE CASCADE,
      process_score REAL,
      midterm_score REAL,
      final_score REAL,
      total_score REAL,
      note TEXT,
      graded_by TEXT,
      graded_at TEXT
    );

    CREATE TABLE IF NOT EXISTS demos (
      id TEXT PRIMARY KEY,
      group_id TEXT UNIQUE NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
      demo_url TEXT,
      repo_url TEXT,
      title TEXT,
      status TEXT DEFAULT 'pending',
      updated_at TEXT,
      updated_by TEXT
    );

    CREATE TABLE IF NOT EXISTS demo_comments (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL REFERENCES demos(group_id) ON DELETE CASCADE,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_role TEXT NOT NULL,
      content TEXT NOT NULL,
      action_type TEXT DEFAULT 'comment',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  try { db.exec('ALTER TABLE users ADD COLUMN class_id TEXT'); } catch {}
  try { db.exec('ALTER TABLE users ADD COLUMN mssv TEXT'); } catch {}
  try { db.exec('ALTER TABLE users ADD COLUMN original_email TEXT'); } catch {}
  try { db.exec('ALTER TABLE users ADD COLUMN requested_class_id TEXT'); } catch {}
  try { db.exec('ALTER TABLE users ADD COLUMN last_login TEXT'); } catch {}

  try {
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(LOWER(email));
      CREATE INDEX IF NOT EXISTS idx_users_orig_email ON users(LOWER(original_email));
      CREATE INDEX IF NOT EXISTS idx_users_mssv ON users(mssv);
      CREATE INDEX IF NOT EXISTS idx_users_class ON users(class_id);
      CREATE INDEX IF NOT EXISTS idx_groups_class ON groups(class_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_group ON tasks(group_id);
      CREATE INDEX IF NOT EXISTS idx_reports_group_week ON reports(group_id, week);
      CREATE INDEX IF NOT EXISTS idx_demo_comments_group ON demo_comments(group_id);
    `);
  } catch {}

  const count = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (count === 0) {
    seedInitialData();
  }
}

db.getUpdatedAt = function() {
  try {
    const row = db.prepare("SELECT value FROM meta WHERE key = 'updated_at'").get();
    return row ? Number(row.value) || 0 : 0;
  } catch {
    return 0;
  }
};

db.setUpdatedAt = function(ts = Date.now()) {
  try {
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('updated_at', ?)").run(String(ts));
    return Number(ts);
  } catch {
    return 0;
  }
};

function seedInitialData() {
  console.log('Dang nap du lieu mau synthetic vao SQLite database...');
  const demoPwd = process.env.DEMO_PASSWORD || ('demo-' + Math.random().toString(36).slice(2, 8));
  const hashedDemoPwd = hashPassword(demoPwd);

  const insertUser = db.prepare('INSERT INTO users (id, name, email, password, role, class_id, mssv, original_email, requested_class_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  // Insert lecturer first (class_id = null)
  insertUser.run('u1', 'Giang vien 01', 'gv1@example.com', hashedDemoPwd, 'giaovien', null, null, null, null);

  const insertClass = db.prepare('INSERT INTO classes (id, name, code, semester, lecturer_id, total_weeks, sem_start, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const classes = [
    ['c1', 'KTPMUD - Lop 01', 'IT4082E-01', 'HK1 2026-2027', 'u1', 16, '2026-08-17', 1, '2026-08-17'],
    ['c2', 'KTPMUD - Lop 02', 'IT4082E-02', 'HK2 2025-2026', 'u1', 16, '2026-01-13', 0, '2026-01-13']
  ];
  classes.forEach(c => insertClass.run(...c));

  const students = [
    ['u3', 'Nhom truong 01', 'user1@example.com', hashedDemoPwd, 'nhomt', 'c1', '20260001', 'user1@example.com', null],
    ['u4', 'Sinh vien 02', 'user2@example.com', hashedDemoPwd, 'sinhvien', 'c1', '20260002', 'user2@example.com', null],
    ['u5', 'Sinh vien 03', 'user3@example.com', hashedDemoPwd, 'sinhvien', 'c1', '20260003', 'user3@example.com', null]
  ];
  students.forEach(u => insertUser.run(...u));

  const insertGroup = db.prepare('INSERT INTO groups (id, class_id, name, project, tech, leader_id, description, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const insertMember = db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)');
  insertGroup.run('g_nhom_01', 'c1', 'Nhom 01 (Mau)', 'He thong quan ly tien do project mon KTPMUD', 'HTML/CSS/JS · Node.js · SQLite', 'u3', 'Nhom du lieu mau synthetic phuc vu kiem thu chuc nang', new Date().toISOString());
  ['u3', 'u4', 'u5'].forEach(uid => insertMember.run('g_nhom_01', uid));

  const insertTask = db.prepare('INSERT INTO tasks (id, group_id, title, desc, status, assignee, deadline, created_by, created_at, done_at, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const tasks = [
    ['t1', 'g_nhom_01', 'Phan tich yeu cau he thong', 'Viet SRS va User Story', 'done', 'u4', '2026-09-05', 'u3', '2026-08-21', '2026-09-04', 'high'],
    ['t2', 'g_nhom_01', 'Thiet ke database schema', 'Ve ERD 11 bang', 'done', 'u3', '2026-09-12', 'u3', '2026-08-21', '2026-09-11', 'high'],
    ['t3', 'g_nhom_01', 'Xay dung API backend', 'Express + SQLite', 'doing', 'u3', '2026-10-15', 'u3', '2026-09-01', null, 'high'],
    ['t4', 'g_nhom_01', 'Xay dung giao dien frontend', 'Kanban & Bao cao tuan', 'todo', 'u5', '2026-10-25', 'u3', '2026-09-15', null, 'medium']
  ];
  tasks.forEach(t => insertTask.run(...t));

  const insertReport = db.prepare('INSERT INTO reports (id, group_id, week, summary, plan, files, submitted_at, submitted_by, status, grade, feedback, graded_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertReport.run('r1', 'g_nhom_01', 1, 'Tuan 1: Khoi tao du an mau', 'Trien khai tiep', '[]', new Date().toISOString(), 'u3', 'graded', 8.5, 'Dat yeu cau', new Date().toISOString());
}

initSchema();

module.exports = db;
