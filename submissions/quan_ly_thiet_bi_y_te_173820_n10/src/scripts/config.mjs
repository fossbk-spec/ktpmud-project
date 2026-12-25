import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ENV_FILE = path.join(ROOT, '.env.local');

export function loadConfig() {
  if (!fs.existsSync(ENV_FILE)) throw new Error('Chưa cài đặt. Hãy chạy ./BAT-DAU-MAC.command trước.');
  const result = {};
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    if (!line || line.trimStart().startsWith('#')) continue;
    const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
    if (!match) throw new Error(`Dòng cấu hình không hợp lệ trong .env.local: ${line.slice(0, 30)}...`);
    result[match[1]] = match[2];
  }
  for (const key of ['DB_URL', 'DB_USER', 'DB_PASSWORD', 'JWT_SECRET', 'IDENTITY_KEY']) {
    if (!result[key]) throw new Error(`Thiếu biến ${key} trong .env.local`);
  }
  return result;
}
export function safeValue(value) {
  const string = String(value);
  if (/[\r\n\0]/.test(string)) throw new Error('Giá trị không được chứa ký tự xuống dòng/NUL.');
  return string;
}
