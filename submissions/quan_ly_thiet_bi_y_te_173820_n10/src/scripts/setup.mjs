import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { ROOT, ENV_FILE, loadConfig, safeValue } from './config.mjs';

function run(binary, args, options = {}) {
  const result = spawnSync(binary, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, ...options });
  if (result.error) throw new Error(`Không chạy được ${binary}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`${path.basename(binary)} dừng (mã ${result.status}). ${String(result.stderr || '').slice(-1200)}`);
  return String(result.stdout ?? '').trim();
}

function verifyTools() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (!(major > 22 || (major === 22 && minor >= 12) || (major === 20 && minor >= 19))) {
    throw new Error('Yêu cầu Node.js 20.19+ hoặc 22.12+ (khuyên dùng 22).');
  }
  const javaVersion = spawnSync('java', ['-version'], { encoding: 'utf8' });
  if (javaVersion.error || javaVersion.status !== 0 ||
    !/(version "21\.|openjdk 21\.)/.test(`${javaVersion.stdout} ${javaVersion.stderr}`)) {
    throw new Error('Cần Java 21. Hãy chạy từ BAT-DAU-MAC.command để tự chọn/cài Java 21.');
  }
  run('npm', ['--version']);
  run('mvn', ['--version']);
  run('psql', ['--version']);
  console.log('✓ Đã nhận diện Java 21, Maven, Node.js/npm và PostgreSQL CLI.');
}

async function prompt(label, defaultValue = '') {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(defaultValue ? `${label} [${defaultValue}]: ` : `${label}: `);
    return safeValue(answer.trim() || defaultValue);
  } finally { rl.close(); }
}

async function hidden(label) {
  if (!process.stdin.isTTY || !process.stdin.setRawMode) {
    throw new Error('Hãy mở trong Terminal trên macOS để nhập mật khẩu (không chạy stdin chuyển hướng).');
  }
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    const previousRaw = input.isRaw;
    let value = '';
    process.stdout.write(`${label}: `);
    input.setRawMode(true);
    input.resume();
    const finish = () => {
      input.off('data', handler);
      input.setRawMode(Boolean(previousRaw));
      input.pause();
      process.stdout.write('\n');
    };
    const handler = chunk => {
      for (const ch of chunk.toString('utf8')) {
        if (ch === '\r' || ch === '\n') { finish(); resolve(safeValue(value)); return; }
        if (ch === '\u0003') { finish(); reject(new Error('Người dùng hủy cài đặt.')); return; }
        if (ch === '\u007f' || ch === '\b') { value = value.slice(0, -1); continue; }
        if (!/[\x00-\x1f\x7f]/.test(ch)) value += ch;
      }
    };
    input.on('data', handler);
  });
}

function verifyDatabase(config) {
  const url = config.DB_URL;
  if (!url?.startsWith('jdbc:postgresql://')) throw new Error('DB_URL phải là jdbc:postgresql://host:port/database');
  const parsed = new URL(url.substring(5));
  if (parsed.protocol !== 'postgresql:' || !parsed.hostname || !/^\/[a-zA-Z0-9_]+$/.test(parsed.pathname)) {
    throw new Error('DB_URL sai định dạng (không được có tham số tùy ý).');
  }
  const dbName = parsed.pathname.slice(1);
  run('psql', ['-X', '-w', '-qAt', '-v', 'ON_ERROR_STOP=1', '-h', parsed.hostname,
    '-p', parsed.port || '5432', '-U', config.DB_USER, '-d', dbName, '-c', 'SELECT 1'],
  { env: { ...process.env, PGPASSWORD: config.DB_PASSWORD, PGCONNECT_TIMEOUT: '5' } });
  console.log(`✓ PostgreSQL đã kết nối: ${dbName}. Không tạo/xóa dữ liệu mẫu.`);
}

async function initializeConfig() {
  if (fs.existsSync(ENV_FILE)) {
    console.log('✓ Cài lại với .env.local hiện có: không ghi đè khóa mã hóa/mật khẩu CSDL.');
    const config = loadConfig();
    verifyDatabase(config);
    return;
  }
  const dbUser = process.env.TH_DB_USER;
  const dbPassword = process.env.TH_DB_PASSWORD;
  const dbUrl = process.env.TH_DB_URL;
  if (!dbUser || !dbPassword || !dbUrl) {
    throw new Error('Chưa chuẩn bị PostgreSQL. Hãy chạy BAT-DAU-MAC.command (không chạy trực tiếp setup.mjs).');
  }
  console.log('\nTẠO TÀI KHOẢN GIÁM ĐỐC DUY NHẤT (sẽ phải đổi mật khẩu lần đầu đăng nhập).');
  const code = await prompt('Mã nhân viên Giám đốc', 'GD001');
  const name = await prompt('Họ tên Giám đốc');
  if (!/^[a-zA-Z0-9_-]{2,40}$/.test(code)) throw new Error('Mã nhân viên phải dài 2–40 ký tự, chỉ dùng chữ Latin, số, _ hoặc -.');
  if (!name || name.length > 255) throw new Error('Cần nhập họ tên Giám đốc hợp lệ (tối đa 255 ký tự).');
  const password = await hidden('Mật khẩu Giám đốc ban đầu (tối thiểu 12 ký tự)');
  const repeated = await hidden('Nhập lại mật khẩu Giám đốc');
  if (password !== repeated) throw new Error('Mật khẩu nhập lại không khớp.');
  if (password.length < 12 || password.length > 120) throw new Error('Mật khẩu ban đầu phải dài 12–120 ký tự.');
  const config = {
    DB_URL: dbUrl,
    DB_USER: dbUser,
    DB_PASSWORD: dbPassword,
    HOST: '127.0.0.1',
    PORT: '8080',
    UPLOAD_DIR: './data/secure-uploads',
    JWT_SECRET: crypto.randomBytes(48).toString('hex'),
    IDENTITY_KEY: crypto.randomBytes(32).toString('base64'),
    BOOTSTRAP_DIRECTOR_CODE: code,
    BOOTSTRAP_DIRECTOR_NAME: name,
    BOOTSTRAP_DIRECTOR_PASSWORD: password,
  };
  verifyDatabase(config);
  const content = Object.entries(config).map(([key, val]) => `${key}=${safeValue(val)}`).join('\n') + '\n';
  fs.writeFileSync(ENV_FILE, content, { flag: 'wx', mode: 0o600, encoding: 'utf8' });
  fs.chmodSync(ENV_FILE, 0o600);
  console.log('✓ Đã lưu cấu hình bí mật vào .env.local (quyền chỉ chủ máy có thể đọc).');
}

function build() {
  const frontend = path.join(ROOT, 'frontend');
  const backend = path.join(ROOT, 'backend');
  console.log('\n[React] Cài các thư viện cần thiết và tạo giao diện...');
  run('npm', [fs.existsSync(path.join(frontend, 'package-lock.json')) ? 'ci' : 'install', '--no-audit', '--no-fund'],
    { cwd: frontend, stdio: 'inherit' });
  run('npm', ['run', 'build'], { cwd: frontend, stdio: 'inherit' });
  const dist = path.join(frontend, 'dist');
  if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('Không tạo được frontend/dist/index.html.');
  const dest = path.join(backend, 'src', 'main', 'resources', 'static');
  const tmp = `${dest}.new`;
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.cpSync(dist, tmp, { recursive: true });
  fs.rmSync(dest, { recursive: true, force: true });
  fs.renameSync(tmp, dest);
  console.log('\n[Spring Boot] Biên dịch và chạy unit test, đóng gói chung React vào JAR...');
  run('mvn', ['-B', 'clean', 'package'], { cwd: backend, stdio: 'inherit' });
  const jar = path.join(backend, 'target', 'medical-assets-api-1.0.0.jar');
  if (!fs.existsSync(jar)) throw new Error('Maven không tạo được JAR.');
  console.log('✓ Đã đóng gói backend và frontend thành một ứng dụng.');
}

try {
  process.chdir(ROOT);
  console.log('\n=== CÀI ĐẶT TOÀN HÙNG (MACOS • KHÔNG DOCKER) ===\n');
  verifyTools();
  await initializeConfig();
  fs.mkdirSync(path.join(ROOT, 'data', 'secure-uploads'), { recursive: true, mode: 0o700 });
  build();
  console.log('\nCÀI ĐẶT THÀNH CÔNG. Chạy ./CHAY-MAC.command hoặc ./BAT-DAU-MAC.command');
  console.log('Website: http://localhost:8080\n');
} catch (error) {
  console.error(`\nCÀI ĐẶT THẤT BẠI: ${error.message}`);
  console.error('Không xóa .env.local, database hay dữ liệu phòng khám khi xử lý lỗi.');
  process.exitCode = 1;
}
