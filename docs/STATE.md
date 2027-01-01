# docs/STATE.md

- **Current phase:** S-170 distribution implementation and public release complete; v0.1.0 published and downloadable anonymously. Clean-VM install/upgrade/uninstall acceptance pending.
- **Active work:** S-170 branded NSIS installer (A1) — assets/config/workflow/README complete; CI build green; release `v0.1.0` non-draft with `.exe` and `.msi` assets; repository public; Windows VM acceptance still open.
- **Blockers:** No local Windows Rust target/mingw/makensis, so clean-VM acceptance is unrun. `npm run verify:full` is blocked by pre-existing god-module/ESLint debt; `cargo test` has 6 unrelated document failures.
- **Session:** S-170 in progress. Baseline `9cde059`; setup commits `195ff0c`, `97749ea`; branding commit `b8ff2bc`; implementation commit `1b031e4`; release `v0.1.0` published `2027-01-01T14:20:15Z` (CI run `53149866651`, 9m42s); repo made public (D-118).
- **Last known green:** `npx tsc --noEmit`, `pnpm run build`, `cargo fmt --check`, `cargo clippy -- -D warnings`, layer/module/doc/research/session checks, Prettier check on config/workflow, GitHub Actions `v0.1.0` build/release, and anonymous public release download (200, matching exe sha256).
- **Test notes:** `cargo test` 478 passed / 6 failed (document numbering tests expecting a sequence for `2027-01-01`); failures unrelated to installer changes. `verify:full` stops at `check:god-modules` with 24 pre-existing violations. Vitest 119 passed / 15 pre-existing failures (not run by `verify:full`).
- **Working tree note:** `.compliance/history.jsonl` is a generated artifact (modified, not committed).
- **S-170 files:** added `src-tauri/installer/windows/nsis/{header.bmp,sidebar.bmp}`; modified `src-tauri/tauri.conf.json`, `.github/workflows/build-windows.yml`, `README.md`, `sessions/SESSION.md`, `sessions/RECON.md`, `docs/DECISIONS.md` (D-117); deleted `.github/workflows/release.yml`.
- **Pending:** S-157 remaining page restructures (ArApAgingPage, DocumentsPage, FiscalPeriodsPage) — separate follow-up sessions.
- **New decisions:** D-117 (S-170, A1 NSIS branding; standard pages, English-only, currentUser, no license page/code signing/custom template); D-118 (S-170, public repository visibility for anonymous direct downloads; source public, installer still unsigned).
- **Palette:** page #1B1B1B, card #222222 border #333333, toolbar #282828 border-b #363636, KPI #2B2B2B border #3C3C3C, input #1A1A1A border #3A3A3A, text #F2F2F2, muted #9A9A9A, amber #E0A030.
