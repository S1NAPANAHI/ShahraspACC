# docs/STATE.md

## Current phase

S-175 Windows release `v0.1.2` is published and smoke-tested (commit `1d47f56`; final records commit pending). S-174 profile-creation IPC contract fix is complete and verified (`6e54e77`; records `0fc235e`). S-173 Windows release `v0.1.1` is published and smoke-tested (commit `2f28436`; records `93a1c60`). S-172 is complete (`1c839ea` implementation, `bc2e974` records); S-171 is closed (`50df6be` implementation, `71cf6bf` audit, `586f83c` close).

## Active work

S-175: bump to `0.1.2`, tag/publish via existing Windows CI, run smoke, and update release records. CI build `53180258240` and smoke `53181484379` succeeded; release assets are published. Final records commit pending.

## Blockers

- `npm run verify:full` is not green: pre-existing god-module/ESLint debt (24 violations), 6 cargo document-numbering failures, and 14 full-suite failures. These are not S-174 regressions; full suite is 14 failed / 149 passed (163) with the same 14 pre-existing failures.
- No local Windows/Tauri GUI launch (Linux environment); the contract is enforced by the fake backend and Tauri docs, plus a production build. A real installed-app retest remains recommended.
- The installer remains unsigned; SmartScreen warnings remain. `v0.1.1` remains as prior history; `v0.1.2` is the replacement/latest.
- S-175 final records commit/push pending.
- The original profile-creation rejection object/string is still uncaptured; the S-172/S-174 surfacing/logs help but the exact old cause remains unconfirmed.

## Last known green

- `origin/main` includes `1d47f56` (S-175 version bump) and was pushed; S-175 version/commit `1d47f56`, tag `v0.1.2`, CI build `53180258240` success, smoke `53181484379` success in 15s, release https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.2.
- S-174 commit `6e54e77`; S-174 records `0fc235e`.
- S-173 commit `2f28436`; S-173 records `93a1c60`; S-173 CI `53176092594` / smoke `53177139468`.
- S-172 commit `1c839ea`; S-172 records `bc2e974`.
- `pnpm vitest run src/onboarding` — 7 files / 41 tests passed (9 errors, 9 hook, 4 profile screen, 8 landing, 2 fullscreen, plus existing onboarding components).
- `pnpm build` — passes (chunk-size warning only).
- Full frontend suite — 14 failed / 149 passed (163) in 5 unrelated pre-existing files; baseline `586f83c` same 5 files: 14 failed / 13 passed (27), identical failures.
- `check:session`, `check:doc-freshness`, `check:research`, `check:layers`, `check:modules` — pass.
- `cargo fmt --check` / `cargo clippy -- -D warnings` — pass with pre-existing test warnings.
- `cargo test` — 478 passed / 6 pre-existing document-numbering failures.

## Test notes

- S-174: hook exact camelCase payload; fake backend enforces 7 camelCase keys and Tauri-style missing-key errors; empty Business Name blocks invoke; clean missing-key UI error; existing duplicate/lost-response and plain-string error tests still pass. `errors.test.ts` now 11/11.
- S-172: `FullscreenToggle.test.tsx` 2/2, `LandingScreen.test.tsx` 8/8.
- `pnpm lint` blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).

## S-172/S-173/S-174 files

- `src/onboarding/hooks/useCreateProfile.ts` (camelCase payload + comment), `useCreateProfile.test.ts` (camelCase expectation)
- `src/onboarding/utils/errors.ts` (`getOnboardingErrorMessage`/`isTauriContractError`), `errors.test.ts` (11/11)
- `src/onboarding/screens/CreateProfileScreen.tsx` (clean error mapper), `CreateProfileScreen.test.tsx` (empty validation + clean missing-key + camelCase fake backend, 6/6)
- `src/onboarding/screens/LandingScreen.tsx` (untouched in S-174; S-171/172 full-screen/scroll work)
- `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (0.1.2)
- `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`
- `docs/DECISIONS.md` (D-121/D-122/D-123/D-124/D-125), `docs/LESSONS.md` (L-035/L-036)
- Targeted `docs/MAP.md`, `docs/ROADMAP.md`

## Pending

- S-175 final records commit/push.
- Real Tauri/installed-app retest of profile creation and the full onboarding flow after the fix.
- If the user requires literal replacement/overwrite of `v0.1.1` (rather than `v0.1.2` as latest), do that as a separate approved operation.
- Capture the real Tauri rejection if profile creation still fails.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.
- D-124: keep `business_name` required; align `onboarding_complete_setup` to Tauri camelCase args; enforce contract in tests.
- D-125: release `v0.1.2` with the S-174 fix; keep `v0.1.1` as history; no signing/auto-updater.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.