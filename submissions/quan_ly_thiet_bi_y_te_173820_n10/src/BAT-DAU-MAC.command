#!/bin/bash
# Lần đầu: tự cài phần mềm thiếu, tạo DB, build. Lần sau: chạy thẳng.
set -e
cd "$(dirname "$0")"
bash scripts/start-macos.sh
