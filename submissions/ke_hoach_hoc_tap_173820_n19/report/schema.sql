-- KTPMUD SQLite Schema (11 tables + 8 indexes)
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  class_id TEXT,
  mssv TEXT,
  original_email TEXT,
  requested_class_id TEXT,
  last_login TEXT
);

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

CREATE TABLE IF NOT EXISTS groups (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  name TEXT NOT NULL,
  project TEXT NOT NULL,
  tech TEXT,
  leader_id TEXT,
  description TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS group_members (
  group_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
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
  group_id TEXT NOT NULL,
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
  group_id TEXT NOT NULL,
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
  group_id TEXT PRIMARY KEY,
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
  group_id TEXT UNIQUE NOT NULL,
  demo_url TEXT,
  repo_url TEXT,
  title TEXT,
  status TEXT DEFAULT 'pending',
  updated_at TEXT,
  updated_by TEXT
);

CREATE TABLE IF NOT EXISTS demo_comments (
  id TEXT PRIMARY KEY,
  group_id TEXT NOT NULL,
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

CREATE INDEX IF NOT EXISTS idx_users_email ON users(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_orig_email ON users(LOWER(original_email));
CREATE INDEX IF NOT EXISTS idx_users_mssv ON users(mssv);
CREATE INDEX IF NOT EXISTS idx_users_class ON users(class_id);
CREATE INDEX IF NOT EXISTS idx_groups_class ON groups(class_id);
CREATE INDEX IF NOT EXISTS idx_tasks_group ON tasks(group_id);
CREATE INDEX IF NOT EXISTS idx_reports_group_week ON reports(group_id, week);
CREATE INDEX IF NOT EXISTS idx_demo_comments_group ON demo_comments(group_id);
