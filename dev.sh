#!/usr/bin/env bash
#
# Start the Ledger dev app (Vite + Tauri native window).
# Works on Linux/macOS. On Windows use dev.bat instead.
#
# Usage:
#   ./dev.sh            # install deps if needed, then start the app
#   ./dev.sh --install  # force (re)install of node dependencies first
#
set -euo pipefail
cd "$(dirname "$0")"

# Pick a package manager: prefer pnpm (used by the repo scripts), fall back to npm.
if command -v pnpm >/dev/null 2>&1; then
  PM="pnpm"
elif command -v npm >/dev/null 2>&1; then
  PM="npm"
else
  echo "error: neither pnpm nor npm is installed. Install Node.js first." >&2
  exit 1
fi

run_pm() {
  if [ "$PM" = "pnpm" ]; then
    pnpm "$@"
  else
    npm run "$@"
  fi
}

install_deps() {
  echo "==> installing node dependencies via $PM"
  if [ "$PM" = "pnpm" ]; then
    pnpm install
  else
    npm install
  fi
}

if [ "${1:-}" = "--install" ] || [ ! -d node_modules ]; then
  install_deps
fi

echo "==> starting Ledger (tauri dev) with $PM"
run_pm tauri dev