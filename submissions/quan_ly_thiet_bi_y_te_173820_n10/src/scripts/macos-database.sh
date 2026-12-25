#!/usr/bin/env bash
# Source bởi install-macos.sh sau khi psql / PostgreSQL đã sẵn sàng.
# Chỉ tạo DB ứng dụng mới và tài khoản riêng; không xóa/sửa dữ liệu phòng khám.

TH_APP_DB='toanhung_medical_local'
TH_APP_ROLE='toanhung_local_app'
TH_PG_HOST='127.0.0.1'
TH_PG_PORT='5432'

th_pg_as_admin() {
  local envpass="${TH_PG_ADMIN_PASSWORD:-}"
  PGPASSWORD="$envpass" PGCONNECT_TIMEOUT=5 psql -X -w -v ON_ERROR_STOP=1 \
    -h "$TH_PG_ADMIN_HOST" -p "$TH_PG_PORT" -U "$TH_PG_ADMIN_USER" -d postgres "$@"
}

th_try_pg_admin() {
  TH_PG_ADMIN_HOST="$1" TH_PG_ADMIN_USER="$2" TH_PG_ADMIN_PASSWORD="${3:-}" \
    th_pg_as_admin -qAt -c 'SELECT current_user' >/dev/null 2>&1
}

th_find_pg_admin() {
  local who
  who="$(id -un)"
  local candidate host
  for candidate in "$who" postgres; do
    for host in 127.0.0.1 localhost; do
      if th_try_pg_admin "$host" "$candidate" ''; then
        TH_PG_ADMIN_HOST="$host";TH_PG_ADMIN_USER="$candidate";TH_PG_ADMIN_PASSWORD=''
        echo "  ✓ Kết nối PostgreSQL bằng quyền $candidate (không cần mật khẩu)."
        return 0
      fi
    done
  done
  echo 'PostgreSQL đã có cấu hình mật khẩu riêng.'
  read -r -p "Tài khoản quản trị PostgreSQL [$who]: " candidate
  candidate="${candidate:-$who}"
  local pass
  read -r -s -p 'Mật khẩu tài khoản quản trị PostgreSQL: ' pass
  printf '\n'
  if th_try_pg_admin 127.0.0.1 "$candidate" "$pass"; then
    TH_PG_ADMIN_HOST='127.0.0.1';TH_PG_ADMIN_USER="$candidate";TH_PG_ADMIN_PASSWORD="$pass"
    unset pass
    return 0
  fi
  unset pass
  echo 'Không đăng nhập được PostgreSQL. Kiểm tra tài khoản/mật khẩu hoặc quyền quản trị.' >&2
  return 1
}

th_prepare_database() {
  if [[ -f "$ROOT/.env.local" ]]; then
    echo '  ✓ Cấu hình .env.local đã có: giữ nguyên tài khoản DB, dữ liệu và khóa mã hóa.'
    return 0
  fi
  echo 'Chuẩn bị database và tài khoản PostgreSQL riêng cho ứng dụng...'
  th_find_pg_admin
  local server_version
  server_version="$(th_pg_as_admin -qAt -c 'SHOW server_version_num' | tr -d '[:space:]')"
  if [[ ! "$server_version" =~ ^[0-9]+$ ]] || (( server_version < 160000 )); then
    echo "PostgreSQL đang chạy có phiên bản $server_version; dự án yêu cầu phiên bản máy chủ 16 trở lên." >&2
    return 1
  fi
  local db_owner role_exists
  db_owner="$(th_pg_as_admin -qAt -c "SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname='${TH_APP_DB}'" | tr -d '\r')"
  if [[ -n "$db_owner" ]]; then
    echo "CSDL '$TH_APP_DB' đã tồn tại (chủ sở hữu: '$db_owner') nhưng file .env.local không có." >&2
    echo 'Dừng để bảo vệ CCCD đã mã hóa và dữ liệu cũ. Khôi phục .env.local từ bản sao lưu trước khi chạy lại.' >&2
    echo 'Nếu chắc chắn database chỉ còn từ một lần cài bị ngắt, hãy nhờ người quản trị kiểm tra, không tự xóa database.' >&2
    return 1
  fi
  role_exists="$(th_pg_as_admin -qAt -c "SELECT count(*) FROM pg_roles WHERE rolname='${TH_APP_ROLE}'" | tr -d '[:space:]')"
  local password
  # Hex giúp tránh mọi ký tự cần escape khi ghi SQL/.env và có đủ entropy (256 bit).
  password="$(openssl rand -hex 32)"
  if [[ "$role_exists" == '0' ]]; then
    printf "CREATE ROLE %s WITH LOGIN PASSWORD '%s';\n" "$TH_APP_ROLE" "$password" | th_pg_as_admin -q -f - >/dev/null
  else
    # Role còn lại từ một lần cài dở trước khi tạo DB: có thể đặt mật khẩu mới.
    printf "ALTER ROLE %s WITH LOGIN PASSWORD '%s';\n" "$TH_APP_ROLE" "$password" | th_pg_as_admin -q -f - >/dev/null
  fi
  printf 'CREATE DATABASE %s WITH OWNER %s ENCODING '\''UTF8'\'';\n' "$TH_APP_DB" "$TH_APP_ROLE" | th_pg_as_admin -q -f - >/dev/null
  echo "  ✓ Đã tạo cơ sở dữ liệu $TH_APP_DB (không có dữ liệu mẫu)."
  # Phải kết nối được bằng tài khoản ứng dụng trước khi ghi file .env.local.
  PGPASSWORD="$password" PGCONNECT_TIMEOUT=5 psql -X -qAt -w -h 127.0.0.1 -p 5432 \
    -U "$TH_APP_ROLE" -d "$TH_APP_DB" -v ON_ERROR_STOP=1 -c 'SELECT 1' >/dev/null
  export TH_DB_USER="$TH_APP_ROLE" TH_DB_PASSWORD="$password"
  export TH_DB_URL="jdbc:postgresql://127.0.0.1:5432/$TH_APP_DB"
  unset TH_PG_ADMIN_PASSWORD password
  echo '  ✓ Đã xác nhận tài khoản PostgreSQL dành riêng cho ứng dụng.'
}
