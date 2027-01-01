# docs/STATE.md

- **Current phase:** S-170 implementation complete on Linux; Windows build/VM acceptance pending.
- **Active work:** S-170 branded NSIS installer (A1) — assets/config/workflow changes made; Windows `.exe` build and clean-VM install/upgrade/uninstall acceptance not run.
- **Blockers:** No Windows Rust target/mingw/makensis in this environment. `npm run verify:full` is blocked by pre-existing god-module/ESLint debt; `cargo test` has 6 unrelated document failures.
- **Session:** S-170 in progress. Baseline `9cde059`; setup commits `195ff0c`, `97749ea`; branding commit `b8ff2bc`.
- **Last known green:** `npx tsc --noEmit`, `pnpm run build`, `cargo fmt --check`, `cargo clippy -- -D warnings`, layer/module/doc/research/session checks, Prettier check on config/workflow.
- **Test notes:** `cargo test` 478 passed / 6 failed (document numbering tests expecting a sequence for `2027-01-01`); failures unrelated to installer changes. `verify:full` stops at `check:god-modules` with 24 pre-existing violations. Vitest 119 passed / 15 pre-existing failures (not run by `verify:full`).
- **Working tree note:** `.compliance/history.jsonl` is a generated artifact (modified, not committed).
- **S-170 files:** added `src-tauri/installer/windows/nsis/{header.bmp,sidebar.bmp}`; modified `src-tauri/tauri.conf.json`, `.github/workflows/build-windows.yml`, `sessions/SESSION.md`, `sessions/RECON.md`, `docs/DECISIONS.md` (D-117).
- **Pending:** S-157 remaining page restructures (ArApAgingPage, DocumentsPage, FiscalPeriodsPage) — separate follow-up sessions.
- **New decisions:** D-117 (S-170, A1 NSIS branding; standard pages, English-only, currentUser, no license page/code signing/custom template).
- **Palette:** page #1B1B1B, card #222222 border #333333, toolbar #282828 border-b #363636, KPI #2B2B2B border #3C3C3C, input #1A1A1A border #3A3A3A, text #F2F2F2, muted #9A9A9A, amber #E0A030.
