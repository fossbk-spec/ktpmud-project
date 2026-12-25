#!/usr/bin/env bash
set -euo pipefail

FLUTTER_DIR="${FLUTTER_DIR:-$HOME/flutter}"

if [ ! -d "$FLUTTER_DIR" ]; then
  echo "Installing Flutter SDK (stable)..."
  git clone https://github.com/flutter/flutter.git -b stable --depth 1 "$FLUTTER_DIR"
fi

git config --global --add safe.directory "$FLUTTER_DIR" || true
export PATH="$FLUTTER_DIR/bin:$PATH"

flutter --version
flutter config --enable-web
flutter pub get

if [ -n "${API_BASE_URL:-}" ]; then
  CLEAN_API_BASE_URL="${API_BASE_URL%/}"
  echo "Building Flutter Web with API_BASE_URL=${CLEAN_API_BASE_URL}"
  flutter build web --release --dart-define="API_BASE_URL=${CLEAN_API_BASE_URL}"
else
  echo "WARNING: API_BASE_URL is not set. Falling back to default baseUrl in MyK."
  flutter build web --release
fi
