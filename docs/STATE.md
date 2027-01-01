# docs/STATE.md

## Current phase

S-173 Windows release is published and smoke-tested. S-172 is complete and committed (`1c839ea` implementation, `bc2e974` records); S-171 is closed (`50df6be` implementation, `71cf6bf` audit, `586f83c` close). S-173 version/commit is `2f28436`; release tag `v0.1.1` is published at https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1. This is the final records commit; its push completes the release record.

## Active work

S-173: bump to `0.1.1`, build/publish via existing Windows CI, run install/launch/uninstall smoke test, and update release records. CI build `53176092594` and smoke run `53177139468` succeeded; release assets are published.

## Blockers

- `npm run verify:full` is not green: pre-existing god-module/ESLint debt (24 violations), 6 cargo document-numbering failures, and 14 full-suite failures. These are not S-172/S-173 regressions.
- No local Windows build/installed app (Linux environment); CI build + smoke test are the release gates. The smoke test verifies install/launch/uninstall, not full onboarding/visual behavior.
- The installer is unsigned; SmartScreen warnings remain.
- `v0.1.0` remains as prior-release history; `v0.1.1` is the replacement/latest build. Literal overwrite of `v0.1.0` was not chosen.
- The original profile-creation rejection object/string is still uncaptured; the S-172 fix surfaces/logs it and recovers duplicates.

## Last known green

- `origin/main` includes `2f28436` (`S-173: bump to v0.1.1 and prepare Windows release`); push succeeded.
- `v0.1.1` CI build `53176092594` success; release published 2027-01-01T17:59:14Z, non-draft.
- Downloaded `SHAHRASP_0.1.1_x64-setup.exe` SHA-256 `ea03809ddb3da4404a5da7bbe22ac1c73033224e54879e947b18cb5703cbd0c7` (7,236,282 bytes); MSI SHA-256 `1f85f712486641d52e72f6e0257a1f5aa66cc89bb9c064fe491d6c484cf6a6c7` (8,925,184 bytes).
- Smoke test `53177139468` success in 21s: silent install, launch, window verification, uninstall.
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

## S-172/S-173 files

- `src/onboarding/utils/errors.ts`, `src/onboarding/utils/errors.test.ts`
- `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/hooks/useCreateProfile.test.ts`
- `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/CreateProfileScreen.test.tsx`
- `src/onboarding/App.tsx`, `src/onboarding/components/ProfileLoginScreen.tsx`
- `src/onboarding/components/ForgotPasswordModal.tsx`, `ResetPasswordModal.tsx`
- `src/components/ui/FullscreenToggle.tsx`, `FullscreenToggle.test.tsx`
- `src/components/shell/TopBar.tsx`, `src/onboarding/screens/LandingScreen.tsx`
- `src/index.css`
- `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (0.1.1)
- `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`
- `docs/DECISIONS.md` (D-121/D-122/D-123), `docs/LESSONS.md` (L-035)
- Targeted `docs/MAP.md`, `docs/ROADMAP.md`

## Pending

- Manual GUI onboarding/full-screen/scrollbar visual retest in the installed `v0.1.1` app (smoke test covers install/launch/uninstall only).
- If the user requires literal overwrite of `v0.1.0`, perform that as a separate approved release operation.
- Capture the real Tauri rejection if profile creation still fails.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.