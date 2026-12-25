#!/bin/bash
set -u
cd "$(dirname "$0")"
source scripts/mac-env.sh
th_activate
printf '\n=== KIỂM TRA MÔI TRƯỜNG TOÀN HÙNG / MACOS ===\n'
printf 'Hệ điều hành: %s (%s)\n' "$(uname -s)" "$(uname -m)"
for executable in brew java mvn node npm psql pg_isready; do
  if command -v "$executable" >/dev/null 2>&1; then
    printf '✓ %-12s %s\n' "$executable" "$(command -v "$executable")"
  else
    printf '✗ %-12s chưa tìm thấy\n' "$executable"
  fi
done
java -version 2>&1 | head -n 1 || true
node --version 2>/dev/null || true
mvn -version 2>/dev/null | head -n 1 || true
psql --version 2>/dev/null || true
if command -v pg_isready >/dev/null 2>&1; then
  if pg_isready -h 127.0.0.1 -p 5432 -q >/dev/null 2>&1; then echo '✓ PostgreSQL localhost:5432 đang sẵn sàng';
  else echo '✗ PostgreSQL localhost:5432 chưa hoạt động'; fi
fi
if [[ -f .env.local ]]; then echo '✓ File cấu hình .env.local đã có (không in mật khẩu)';
else echo '✗ Thiếu .env.local (cần chạy BAT-DAU-MAC.command)'; fi
if [[ -f backend/target/medical-assets-api-1.0.0.jar ]]; then echo '✓ File chương trình đã được build';
else echo '✗ Chưa có JAR đã build'; fi
if command -v curl >/dev/null 2>&1 && curl -sf --connect-timeout 2 http://127.0.0.1:8080/actuator/health >/dev/null 2>&1; then
  echo '✓ Website đang chạy tại http://localhost:8080'
else echo '• Chưa thấy website ở http://localhost:8080 (nếu chưa chạy thì bình thường)'; fi
