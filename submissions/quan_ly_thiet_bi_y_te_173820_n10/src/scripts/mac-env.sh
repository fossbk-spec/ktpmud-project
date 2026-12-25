#!/usr/bin/env bash
# Được source từ các script macOS để dùng đúng Java/Node/PostgreSQL trên Apple Silicon và Intel.
# Không thay đổi cấu hình PATH của người dùng trên máy.

th_brew() {
  if command -v brew >/dev/null 2>&1; then command -v brew; return 0; fi
  for candidate in /opt/homebrew/bin/brew /usr/local/bin/brew; do
    if [[ -x "$candidate" ]]; then printf '%s\n' "$candidate"; return 0; fi
  done
  return 1
}

th_activate() {
  local brew_bin
  if brew_bin="$(th_brew 2>/dev/null)"; then
    eval "$("$brew_bin" shellenv)"
    local prefix
    prefix="$(brew --prefix)"
    for pkg in postgresql@16 node@22 openjdk@21; do
      if [[ -d "$prefix/opt/$pkg/bin" ]]; then
        export PATH="$prefix/opt/$pkg/bin:$PATH"
      fi
    done
    if [[ -x "$prefix/opt/openjdk@21/bin/java" ]]; then
      export JAVA_HOME="$prefix/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home"
      export PATH="$JAVA_HOME/bin:$PATH"
    fi
  fi
  # JAVA_HOME có sẵn nhưng trỏ JDK 17/27 có thể khiến Maven dùng sai Java;
  # chỉ giữ JAVA_HOME khi nó thực sự là JDK 21.
  if [[ -n "${JAVA_HOME:-}" ]] && [[ -x "$JAVA_HOME/bin/java" ]] &&
     ! "$JAVA_HOME/bin/java" -version 2>&1 | head -n 1 | grep -Eq '(version "21\.|openjdk 21\.)'; then
    unset JAVA_HOME
  fi
  if [[ "$(uname -s)" == "Darwin" ]] && [[ -x /usr/libexec/java_home ]] && [[ -z "${JAVA_HOME:-}" ]]; then
    local home=""
    home="$(/usr/libexec/java_home -v 21 2>/dev/null || true)"
    if [[ -n "$home" ]]; then export JAVA_HOME="$home"; export PATH="$JAVA_HOME/bin:$PATH"; fi
  fi
}

th_has_java21() {
  command -v java >/dev/null 2>&1 && java -version 2>&1 | head -n 1 | grep -Eq '(version "21\.|openjdk 21\.)'
}

th_has_node() {
  command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1 &&
    node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=12)||(a===20&&b>=19)?0:1)' >/dev/null 2>&1
}

th_has_maven() { command -v mvn >/dev/null 2>&1 && mvn -version >/dev/null 2>&1; }
th_has_psql() { command -v psql >/dev/null 2>&1 && command -v pg_isready >/dev/null 2>&1; }

th_ensure_brew() {
  local installer
  if th_brew >/dev/null 2>&1; then return 0; fi
  if ! command -v curl >/dev/null 2>&1; then
    echo 'Không tìm thấy curl; cần có curl để cài Homebrew.' >&2; return 1
  fi
  echo 'Homebrew chưa có. Cài từ trình cài đặt chính thức của https://brew.sh (có thể yêu cầu mật khẩu quản trị macOS).'
  installer="$(curl --fail --show-error --silent --location --retry 3 --connect-timeout 20 \
    https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  if [[ -z "$installer" ]]; then echo 'Tải trình cài Homebrew thất bại.' >&2; return 1; fi
  /bin/bash -c "$installer"
  th_activate
  if ! th_brew >/dev/null 2>&1; then echo 'Homebrew chưa sẵn sàng. Đóng/mở Terminal và chạy lại.' >&2; return 1; fi
}

th_need_postgres_service() {
  if ! pg_isready -h 127.0.0.1 -p 5432 -q >/dev/null 2>&1; then
    if ! th_brew >/dev/null 2>&1 || ! brew list --versions postgresql@16 >/dev/null 2>&1; then
      echo 'PostgreSQL ở localhost:5432 chưa hoạt động và không có dịch vụ Homebrew để khởi động.' >&2
      return 1
    fi
    echo 'Khởi động PostgreSQL 16 (Homebrew service)...'
    brew services start postgresql@16
    local n
    for n in {1..25}; do
      if pg_isready -h 127.0.0.1 -p 5432 -q >/dev/null 2>&1; then return 0; fi
      sleep 1
    done
    echo 'PostgreSQL không sẵn sàng ở cổng 5432. Kiểm tra "brew services list" và ứng dụng PostgreSQL khác.' >&2
    return 1
  fi
}

th_ensure_runtime() {
  th_activate
  if ! th_has_java21; then echo 'Lỗi: cần JDK 21. Chạy ./CAI-DAT-MAC.command để tự cài.' >&2; return 1; fi
  if ! command -v node >/dev/null 2>&1; then echo 'Lỗi: cần Node.js. Chạy ./CAI-DAT-MAC.command để tự cài.' >&2; return 1; fi
  if ! th_has_psql; then echo 'Lỗi: cần PostgreSQL command-line tools.' >&2; return 1; fi
  th_need_postgres_service
}
