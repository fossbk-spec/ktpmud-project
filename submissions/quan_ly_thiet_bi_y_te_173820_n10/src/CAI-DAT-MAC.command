#!/bin/bash
# Chạy lại để build khi sửa mã, không xóa cơ sở dữ liệu hay file cấu hình.
set -e
cd "$(dirname "$0")"
bash scripts/install-macos.sh
