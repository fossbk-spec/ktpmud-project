import fs from 'node:fs';
import { ENV_FILE, loadConfig } from './config.mjs';

try {
  loadConfig();
  const before = fs.readFileSync(ENV_FILE, 'utf8');
  const after = before.replace(/^(BOOTSTRAP_DIRECTOR_(?:CODE|NAME|PASSWORD))=.*$/gm, '$1=');
  fs.writeFileSync(ENV_FILE, after, { mode: 0o600 });
  console.log('Đã xóa thông tin khởi tạo Giám đốc trong .env.local.');
  console.log('Chỉ chạy sau khi Giám đốc đã đăng nhập và đổi mật khẩu lần đầu.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
