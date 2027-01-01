# SHAHRASP

SHAHRASP is a Windows-native, single-user, local-only desktop application for
double-entry bookkeeping and accounting. It uses Tauri 2 (Rust backend + webview
UI) and stores all data in an embedded SQLite file on the user's machine. There
is no server, cloud sync, or account service.

Formerly branded as Ledger; the application is now SHAHRASP.

## Download

Download the latest Windows installer from the GitHub Releases page:

**[Download SHAHRASP for Windows](https://github.com/S1NAPANAHI/ShahraspACC/releases/latest)**

The Releases page also contains versioned installers. On first run, create a profile.
If Windows shows a SmartScreen warning, choose **More info → Run anyway** because the
installer is not code-signed yet.

## What it does

- Double-entry accounting: chart of accounts, journal entries, invoices, cheques,
  contacts, documents, fiscal periods, and financial reports.
- Persian-aware number formatting and RTL-friendly UI.
- Local data storage with backup/restore helpers.
- Windows NSIS and MSI installers.

## Requirements

- Windows 10/11 (x64)
- Node.js 20+ and pnpm 8+
- Rust/Cargo and the MSVC build tools for Tauri builds
- WebView2 (preinstalled on most Windows 10/11 systems)

## Setup

```bash
git clone <repository-url>
cd ShahraspACC
pnpm install
pnpm tauri dev
```

`pnpm tauri dev` starts the Vite dev server and opens the desktop app. To run only
the web UI, use `pnpm dev` (http://localhost:1420).

## Build

```bash
pnpm install
pnpm build        # TypeScript check + production frontend build
pnpm tauri build  # production Tauri build
```

Installers are produced in:

```
src-tauri/target/<triple>/release/bundle/nsis/*.exe
src-tauri/target/<triple>/release/bundle/msi/*.msi
```

On Windows the target triple is typically `x86_64-pc-windows-msvc`.

## Windows installer

Build both installer types locally with `pnpm tauri build` (NSIS + MSI are enabled
in `src-tauri/tauri.conf.json`).

The GitHub Actions workflow `.github/workflows/build-windows.yml` builds NSIS + MSI
on `windows-latest`. Pushing a `v*` tag builds and publishes a GitHub Release with
direct download links. Dispatching the workflow manually builds a draft release/test
artifact instead. Build artifacts are not committed to the repo.

A manual `.github/workflows/smoke-test-windows.yml` run downloads a release installer,
silently installs it, launches the app, verifies the window title, and uninstalls it.

## Local-only data

- All data lives in a local SQLite database on the user's machine.
- No network requests, cloud sync, multi-user login, or server process.
- Single-user per installation; local profiles/workspaces may exist on one machine.
- Use the backup/restore helpers in `scripts/` and keep backups before major changes.
- Do not commit `.db`, `.sqlite`, build outputs, or credentials.

## License

MIT — see [LICENSE](LICENSE).

The project's intended license is dual MIT OR Apache-2.0. This repository currently
ships the MIT license; add the Apache-2.0 text if that option is required.
