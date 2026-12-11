import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { ROOT, ENV_FILE, loadConfig } from './config.mjs';

function directorExists(config) {
  try {
    const db = new URL(config.DB_URL.substring(5));
    const result = spawnSync('psql', [
      '-X', '-w', '-qAt', '-v', 'ON_ERROR_STOP=1',
      '-h', db.hostname, '-p', db.port || '5432', '-U', config.DB_USER,
      '-d', db.pathname.slice(1), '-c', "SELECT count(*) FROM users WHERE role='DIRECTOR'"
    ], { encoding: 'utf8', timeout: 5000,
      env: { ...process.env, PGPASSWORD: config.DB_PASSWORD, PGCONNECT_TIMEOUT: '3' } });
    return result.status === 0 && result.stdout.trim() === '1';
  } catch { return false; }
}

function clearBootstrapWhenReady() {
  const raw = fs.readFileSync(ENV_FILE, 'utf8');
  const clean = raw.replace(/^BOOTSTRAP_DIRECTOR_(CODE|NAME|PASSWORD)=.*$/gm, 'BOOTSTRAP_DIRECTOR_$1=');
  if (raw !== clean) {
    const temporary = `${ENV_FILE}.tmp-${process.pid}`;
    try {
      fs.writeFileSync(temporary, clean, { encoding: 'utf8', mode: 0o600, flag: 'wx' });
      fs.renameSync(temporary, ENV_FILE);
    } finally {
      try { fs.rmSync(temporary, { force: true }); } catch { /* already renamed */ }
    }
    fs.chmodSync(ENV_FILE, 0o600);
    console.log('✓ Đã tự xóa mật khẩu khởi tạo khỏi file cấu hình sau khi server khởi động thành công.');
  }
}

try {
  const config = loadConfig();
  const jar = path.join(ROOT, 'backend', 'target', 'medical-assets-api-1.0.0.jar');
  if (!fs.existsSync(jar)) throw new Error('Không tìm thấy file JAR. Chạy BAT-DAU-MAC.command để tự cài/build.');
  const uploads = path.join(ROOT, 'data', 'secure-uploads');
  fs.mkdirSync(uploads, { recursive: true, mode: 0o700 });
  const env = { ...process.env, ...config, UPLOAD_DIR: uploads };
  const port = Number(config.PORT || 8080);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT không hợp lệ trong .env.local');
  const host = config.HOST || '127.0.0.1';
  const url = `http://localhost:${port}`;
  console.log(`\nĐang khởi động Quản lý thiết bị y tế Toàn Hùng...`);
  console.log(`Địa chỉ: ${url}`);
  console.log('Nhấn Ctrl+C trong cửa sổ Terminal để tắt ứng dụng.\n');
  const child = spawn('java', ['-jar', jar], { cwd: ROOT, env, stdio: 'inherit' });
  let stopped = false;
  child.on('error', err => { stopped = true; console.error('Không chạy được Java:', err.message); process.exitCode = 1; });
  child.on('exit', (code, signal) => {
    stopped = true;
    if (code !== 0 && signal !== 'SIGINT' && signal !== 'SIGTERM') console.error('Backend dừng bất thường, kiểm tra log ở trên.');
    process.exitCode = code ?? (signal ? 130 : 1);
  });
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { if (!stopped && child.pid) child.kill(sig); });

  // Chỉ xóa thông tin bootstrap nếu health báo ứng dụng đã khởi động thành công.
  // Mọi request đều là loopback; không mở các API quản trị ra ngoài.
  const deadline = Date.now() + 120_000;
  const readiness = async () => {
    while (!stopped && Date.now() < deadline) {
      const healthy = await new Promise(resolve => {
        const req = http.get({ hostname: host, port, path: '/actuator/health', timeout: 1800 }, res => {
          let text = ''; res.on('data', c => { text += c; });
          res.on('end', () => resolve(res.statusCode === 200 && text.includes('"UP"')));
        });
        req.on('timeout', () => req.destroy());
        req.on('error', () => resolve(false));
      });
      if (healthy && !stopped) {
        // Cần xác nhận Giám đốc đã được lưu vào DB (ApplicationRunner có thể chạy sau health).
        if ((config.BOOTSTRAP_DIRECTOR_PASSWORD || '') && !directorExists(config)) {
          await new Promise(resolve => setTimeout(resolve, 1500));
          continue;
        }
        try { clearBootstrapWhenReady(); } catch (e) { console.error('Không xóa được mật khẩu khởi tạo:', e.message); }
        console.log(`\n✓ Website đã sẵn sàng: ${url}`);
        if (process.platform === 'darwin') {
          const browser = spawn('open', [url], { stdio: 'ignore' });
          browser.on('error', () => {});
          browser.unref();
        }
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    if (!stopped) console.warn('Chưa xác nhận được trạng thái sẵn sàng. Kiểm tra log Spring Boot ở phía trên.');
  };
  void readiness();
} catch (error) {
  console.error(`KHÔNG KHỞI ĐỘNG ĐƯỢC: ${error.message}`);
  process.exitCode = 1;
}
