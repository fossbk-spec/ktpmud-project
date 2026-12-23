// Khóa chỉ nằm trong thư mục cá nhân, ngoài repository. Không in ra terminal.
import { createECDH, randomBytes } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
const folder = join(homedir(), '.ngoc-dieu')
const path = join(folder, 'push.env')
if (existsSync(path)) {
  console.log('Đã có khóa. Dùng lại tệp', path)
} else {
  mkdirSync(folder, { recursive:true, mode:0o700 })
  const pair = createECDH('prime256v1')
  pair.generateKeys()
  const body = [
    'VAPID_SUBJECT=mailto:demo@example.org',
    'VAPID_PUBLIC_KEY=' + pair.getPublicKey().toString('base64url'),
    'VAPID_PRIVATE_KEY=' + Buffer.from(pair.getPrivateKey('hex').padStart(64,'0'),'hex').toString('base64url'),
    'PUSH_HOOK_TOKEN=' + randomBytes(32).toString('hex'),
  ]
  writeFileSync(path, body.join('\n') + '\n', { flag:'wx', mode:0o600 })
  console.log('Đã tạo khóa riêng tại', path)
}
