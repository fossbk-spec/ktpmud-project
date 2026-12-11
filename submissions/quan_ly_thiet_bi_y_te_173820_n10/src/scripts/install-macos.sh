#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
source scripts/mac-env.sh
source scripts/macos-database.sh
if [[ "$(uname -s)" != 'Darwin' ]]; then echo 'Trình cài đặt này dành cho macOS (Apple Silicon hoặc Intel), không chạy trên hệ điều hành khác.' >&2; exit 1; fi
if [[ "$(id -u)" == '0' ]]; then echo 'Không chạy trình cài bằng sudo/root. Chạy bằng tài khoản macOS bình thường.' >&2; exit 1; fi

printf '\n=== PHÒNG KHÁM TOÀN HÙNG | CÀI ĐẶT TỰ ĐỘNG TRÊN MAC ===\n\n'
th_activate

if ! th_has_java21 || ! th_has_node || ! th_has_maven || ! th_has_psql; then
  th_ensure_brew
  th_activate
  if ! th_has_java21; then
    echo '[1/5] Cài Java 21 (nếu có Java bản khác sẽ không gỡ bỏ)...'
    brew install openjdk@21
    th_activate
  else echo '[1/5] Java 21: đã có'; fi
  if ! th_has_node; then
    echo '[2/5] Cài Node.js 22 và npm...'
    brew install node@22
    th_activate
  else echo '[2/5] Node.js/npm: đã có'; fi
  if ! th_has_maven; then
    echo '[3/5] Cài Maven...'
    brew install maven
    th_activate
  else echo '[3/5] Maven: đã có'; fi
  if ! th_has_psql; then
    echo '[4/5] Cài PostgreSQL 16...'
    brew install postgresql@16
    th_activate
  else echo '[4/5] PostgreSQL CLI: đã có'; fi
else
  echo '[1–4/5] Java 21, Node.js/npm, Maven và PostgreSQL: đã có.'
fi

th_activate
# psql có sẵn nhưng chưa có PostgreSQL server thì cũng phải tự cài dịch vụ 16.
if th_has_psql && ! pg_isready -h 127.0.0.1 -p 5432 -q >/dev/null 2>&1; then
  if ! th_brew >/dev/null 2>&1 || ! brew list --versions postgresql@16 >/dev/null 2>&1; then
    echo 'Có PostgreSQL CLI nhưng chưa có server ở cổng 5432. Bổ sung PostgreSQL 16 qua Homebrew...'
    th_ensure_brew
    brew install postgresql@16
    th_activate
  fi
fi
if ! th_has_java21 || ! th_has_node || ! th_has_maven || ! th_has_psql; then
  echo 'Một hoặc nhiều công cụ không hoạt động đúng phiên bản. Kiểm tra JAVA_HOME/PATH và chạy lại.' >&2
  exit 1
fi
th_need_postgres_service
th_prepare_database

printf '\n[5/5] Cấu hình Giám đốc lần đầu, cài React và đóng gói Spring Boot...\n'
node scripts/setup.mjs
printf '\n✓ ĐÃ CÀI ĐẶT! Chạy ./CHAY-MAC.command hoặc ./BAT-DAU-MAC.command\n'
