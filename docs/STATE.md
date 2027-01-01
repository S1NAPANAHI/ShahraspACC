# docs/STATE.md

## Current phase

S-173 Windows release in progress. S-172 is complete and committed (`1c839ea` implementation, `bc2e974` records); S-171 is closed (`50df6be` implementation, `71cf6bf` audit, `586f83c` close). `main` was pushed at `bc2e974`.

## Active work

S-173: bump the app to `0.1.1`, commit/push the release records, tag `v0.1.1`, let CI build NSIS + MSI, publish the GitHub Release, run the Windows smoke test, and update release records with the tag/commit/asset digests.

## Blockers

- `npm run verify:full` is not green: pre-existing god-module/ESLint debt (24 violations), 6 cargo document-numbering failures, and 14 full-suite failures. These are not S-172/S-173 regressions.
- No local Windows build/installed app (Linux environment); CI + smoke test are the release gates.
- The installer is unsigned; SmartScreen warnings remain.
- `v0.1.0` will remain as prior history; `v0.1.1` is the replacement/latest build. Literal overwrite of `v0.1.0` was not chosen.
- The original profile-creation rejection object/string is still uncaptured; the S-172 fix now surfaces/logs it and recovers duplicates.

## Last known green

- `origin/main` includes `bc2e974` (`S-172: record final verification and commit hash`); `git push origin main` succeeded (`77cf279..bc2e974`).
- `pnpm vitest run src/onboarding` — 7 files / 37 tests passed.
- `pnpm build` — passes (chunk-size warning only).
- `cargo fmt --check` / `cargo clippy -- -D warnings` — pass with pre-existing test warnings.
- `cargo test` — 478 passed / 6 pre-existing document-numbering failures.
- `check:session`, `check:doc-freshness`, `check:research`, `check:layers`, `check:modules` — pass.

## Test notes

- S-172: `errors.test.ts` 9/9, `FullscreenToggle.test.tsx` 2/2, `useCreateProfile.test.ts` 9/9, `CreateProfileScreen.test.tsx` 4/4, `LandingScreen.test.tsx` 8/8.
- Full suite: 14 failed / 145 passed (159) in 5 unrelated files; baseline `586f83c` same 5 files: 14 failed / 13 passed (27), identical failures.
- `pnpm lint` blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).
- Cargo: 478 passed / 6 pre-existing document-numbering sequence failures.

## S-172 files

- `src/onboarding/utils/errors.ts`, `src/onboarding/utils/errors.test.ts`
- `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/hooks/useCreateProfile.test.ts`
- `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/CreateProfileScreen.test.tsx`
- `src/onboarding/App.tsx`, `src/onboarding/components/ProfileLoginScreen.tsx`
- `src/onboarding/components/ForgotPasswordModal.tsx`, `ResetPasswordModal.tsx`
- `src/components/ui/FullscreenToggle.tsx`, `FullscreenToggle.test.tsx`
- `src/components/shell/TopBar.tsx`, `src/onboarding/screens/LandingScreen.tsx`
- `src/index.css`
- `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`
- `docs/DECISIONS.md` (D-121/D-122/D-123), `docs/LESSONS.md` (L-035)
- Targeted `docs/MAP.md`, `docs/ROADMAP.md`

## Pending

- Version bump to `0.1.1` in `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`; commit/push.
- Tag `v0.1.1`, trigger Windows CI, publish NSIS + MSI, verify asset URLs/digests.
- Run smoke test for `v0.1.1` (install/launch/uninstall) and record result.
- Update SESSION/STATE/HANDOFF/release notes with tag/commit/digest/smoke result; final commit/push.
- Capture the real Tauri rejection if profile creation still fails.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.