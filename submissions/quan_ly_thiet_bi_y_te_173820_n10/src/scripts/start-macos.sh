#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
source scripts/mac-env.sh
if [[ "$(uname -s)" != 'Darwin' ]]; then echo 'Lệnh này chỉ hỗ trợ macOS.' >&2; exit 1; fi
th_activate
if [[ ! -f .env.local || ! -f backend/target/medical-assets-api-1.0.0.jar ]]; then
  echo 'Chưa cài lần đầu hoặc chưa build. Đang cài những phần mềm còn thiếu...'
  bash scripts/install-macos.sh
  th_activate
fi
if ! th_ensure_runtime; then
  echo 'Phát hiện công cụ/dịch vụ thiếu, sẽ tự cài hoặc khởi động lại các thành phần cần thiết...'
  bash scripts/install-macos.sh
  th_activate
  th_ensure_runtime
fi
node scripts/run.mjs
