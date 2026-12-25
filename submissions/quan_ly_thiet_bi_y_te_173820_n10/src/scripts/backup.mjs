import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, ENV_FILE, loadConfig } from './config.mjs';

const config = loadConfig();
const backups = path.join(ROOT, 'backups');
fs.mkdirSync(backups, { recursive: true, mode: 0o700 });
fs.chmodSync(backups, 0o700);
const staging = fs.mkdtempSync(path.join(backups, '.working-'));
fs.chmodSync(staging, 0o700);

function call(binary, args, options = {}) {
  const result = spawnSync(binary, args, { encoding: 'utf8', stdio: 'inherit', ...options });
  if (result.error || result.status !== 0) throw new Error(`${binary} thất bại (mã ${result.status}): ${result.error?.message ?? ''}`);
}

try {
  const url = new URL(config.DB_URL.substring(5));
  if (url.protocol !== 'postgresql:' || !/^\/[a-zA-Z0-9_]+$/.test(url.pathname)) throw new Error('DB_URL không hợp lệ');
  const database = url.pathname.slice(1);
  const dump = path.join(staging, 'database.backup');
  console.log(`Sao lưu database ${database}...`);
  call('pg_dump', ['-Fc', '-h', url.hostname, '-p', url.port || '5432', '-U', config.DB_USER, '-d', database, '-f', dump],
    { env: { ...process.env, PGPASSWORD: config.DB_PASSWORD } });
  fs.copyFileSync(ENV_FILE, path.join(staging, '.env.local'));
  fs.chmodSync(path.join(staging, '.env.local'), 0o600);
  const uploads = path.join(ROOT, 'data', 'secure-uploads');
  if (fs.existsSync(uploads)) fs.cpSync(uploads, path.join(staging, 'secure-uploads'), { recursive: true });
  else fs.mkdirSync(path.join(staging, 'secure-uploads'));
  const now = new Date().toISOString().replace(/[:.]/g, '-');
  const out = path.join(backups, `toan-hung-backup-${now}.tar.gz`);
  call('tar', ['-czf', out, '-C', staging, '.']);
  fs.chmodSync(out, 0o600);
  console.log(`\n✓ Sao lưu thành công: ${out}`);
  console.log('Gói sao lưu có dữ liệu nhạy cảm/khóa CCCD. Chuyển vào ổ đĩa hoặc thư mục được mã hóa.');
} catch (e) {
  console.error('KHÔNG SAO LƯU ĐƯỢC:', e.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(staging, { recursive: true, force: true });
}
