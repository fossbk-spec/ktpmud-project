#!/bin/bash
set -e
cd "$(dirname "$0")"
source scripts/mac-env.sh
th_activate
if ! command -v pg_dump >/dev/null 2>&1; then
  echo 'Thiếu pg_dump. Hãy cài PostgreSQL 16 bằng BAT-DAU-MAC.command.' >&2
  exit 1
fi
node scripts/backup.mjs
