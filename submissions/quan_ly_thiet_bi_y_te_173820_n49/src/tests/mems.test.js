const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC_DIR = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(SRC_DIR, rel), 'utf8');

const serverJs = read('server.js');
const routesExtJs = read('routes_extended.js');
const mysqlSql = read('database.sql');
const flywaySql = read(path.join('db', 'V1__init_schema.sql'));
const seedSql = read(path.join('db', 'seed_data.sql'));
const envExample = read('.env.example');

test('TC-AUTH-01.3: users schema has password_hash, is_active, department and login blocks locked accounts (403)', () => {
  assert.match(flywaySql, /password_hash\s+VARCHAR\(255\)\s+NOT NULL/i);
  assert.match(flywaySql, /is_active\s+BOOLEAN\s+NOT NULL\s+DEFAULT\s+TRUE/i);
  assert.match(flywaySql, /department_id\s+INT\s+NULL\s+REFERENCES\s+departments\(id\)/i);
  assert.match(mysqlSql, /password_hash\s+VARCHAR\(255\)\s+NOT NULL/i);
  assert.match(mysqlSql, /is_active\s+TINYINT\(1\)\s+NOT NULL\s+DEFAULT\s+1/i);
  assert.match(serverJs, /if\s*\(!user\.is_active\)\s*\{\s*return res\.status\(403\)/s);
});

test('TC_NULL_01: equipments.department_id allows NULL for unallocated central warehouse stock', () => {
  assert.match(flywaySql, /department_id\s+INT\s+NULL\s+REFERENCES\s+departments\(id\)\s+ON DELETE SET NULL/i);
  assert.match(seedSql, /'SN-2025-00105'/, 'Expected central warehouse synthetic seed record');
  assert.match(seedSql, /,\s*NULL,\s*'Máy điện tim 12 kênh/);
});

test('TC-ERD-01: Flyway schema contains separated incidents, equipment_transfers, audit_logs, and consumables tables', () => {
  for (const tbl of ['departments', 'users', 'equipment_categories', 'equipments', 'incidents', 'maintenance_logs', 'documents', 'equipment_transfers', 'audit_logs', 'consumables']) {
    assert.match(flywaySql, new RegExp(`CREATE TABLE IF NOT EXISTS\\s+${tbl}\\b`, 'i'), `Missing table ${tbl}`);
  }
});

test('TC-ENUM-01: SQL schema and seed use canonical English Enum (ACTIVE, MAINTENANCE, BROKEN, LIQUIDATED) without typos', () => {
  assert.match(flywaySql, /CHECK\s*\(status\s+IN\s*\('ACTIVE',\s*'MAINTENANCE',\s*'BROKEN',\s*'LIQUIDATED'\)\)/i);
  for (const bad of ['SANG_SAN_SUNG', 'SANG SAN SUNG', 'DANG_SU_DUNG', "'HONG'", "'BAO_TRI'", "'THANH_LY'"]) {
    assert.equal(flywaySql.includes(bad), false, `Found legacy/typo enum ${bad} in V1__init_schema.sql`);
    assert.equal(seedSql.includes(bad), false, `Found legacy/typo enum ${bad} in seed_data.sql`);
  }
});

test('TC-EQ-01.3: Duplicate equipment / serial number is blocked (UNIQUE + HTTP 409)', () => {
  assert.match(flywaySql, /serial_number\s+VARCHAR\(100\)\s+NOT NULL\s+UNIQUE/i);
  assert.match(serverJs, /res\.status\(409\)\.json\(\{\s*error:\s*`Mã thiết bị/);
});

test('TC-EQ-02.3: Upload and JSON payload size limits are enforced at SQL & Express layers', () => {
  assert.match(flywaySql, /file_size_bytes\s*<=\s*10485760/);
  assert.match(serverJs, /express\.json\(\{\s*limit:\s*'2mb'\s*\}\)/);
});

test('TC-MNT-01.1: Report broken transitions equipment to BROKEN and creates CRITICAL work order in ACID transaction', () => {
  assert.match(serverJs, /app\.post\('\/api\/equipment\/:id\/report-broken'/);
  assert.match(serverJs, /UPDATE equipment SET status = 'BROKEN' WHERE id = \?/);
  assert.match(serverJs, /'CRITICAL',\s*'PENDING'/);
  assert.match(serverJs, /await connection\.beginTransaction\(\)/);
  assert.match(serverJs, /await connection\.commit\(\)/);
});

test('TC-SEC-01.1: RBAC restricts DELETE equipment to DIRECTOR and masks cost fields for non-DIRECTOR roles', () => {
  assert.match(serverJs, /app\.delete\('\/api\/equipment\/:id',\s*requireAuth,\s*requireRole\('DIRECTOR'\)/);
  assert.match(serverJs, /const canViewCosts = user\?\.role === 'DIRECTOR'/);
  assert.match(serverJs, /price:\s*canViewCosts\s*\?\s*Number\(r\.price\)\s*:\s*null/);
  assert.match(routesExtJs, /app\.patch\('\/api\/disposals\/:id\/status',\s*requireAuth,\s*requireRole\('DIRECTOR'\)/);
});

test('TC-PII-01: Source files and .env.example contain zero hardcoded production secrets or personal identifiers', () => {
  assert.match(envExample, /JWT_SECRET=/);
  assert.match(envExample, /DB_PASSWORD=YOUR_MYSQL_PASSWORD/);
  for (const pat of [/AKIA[0-9A-Z]{16}/, /sk-[a-zA-Z0-9]{20,}/, /ghp_[a-zA-Z0-9]{36}/, /hust\.edu\.vn/i]) {
    assert.equal(pat.test(serverJs), false);
    assert.equal(pat.test(envExample), false);
    assert.equal(pat.test(seedSql), false);
  }
});
