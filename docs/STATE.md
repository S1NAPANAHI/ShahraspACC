# docs/STATE.md

## Current phase

S-174 profile-creation IPC contract fix is complete and verified. S-173 Windows release `v0.1.1` is published and smoke-tested (commit `2f28436`; records commit `93a1c60`). S-172 is complete (`1c839ea` implementation, `bc2e974` records); S-171 is closed (`50df6be` implementation, `71cf6bf` audit, `586f83c` close). S-174 final commit pending.

## Active work

S-174: align `onboarding_complete_setup` frontend args with Tauri camelCase (`businessName`, `fiscalYearStart`, `coaTemplate`, `securityAnswers`), keep Business Name required/trimmed/validated, add a clean Persian error for Tauri contract failures, and enforce the contract in the fake backend. Fix/tests/build are green; final commit pending.

## Blockers

- `npm run verify:full` is not green: pre-existing god-module/ESLint debt (24 violations), 6 cargo document-numbering failures, and 14 full-suite failures. These are not S-174 regressions; full suite is 14 failed / 149 passed (163) with the same 14 pre-existing failures.
- No local Windows/Tauri GUI launch (Linux environment); the contract is enforced by the fake backend and Tauri docs, plus a production build. A real installed-app retest remains recommended.
- The installer remains unsigned; SmartScreen warnings remain. `v0.1.0` remains as prior history; `v0.1.1` is the replacement/latest.
- The original profile-creation rejection object/string is still uncaptured; the S-172/S-174 surfacing/logs help but the exact old cause remains unconfirmed.

## Last known green

- `origin/main` includes `93a1c60` (S-173 records) and was pushed; S-173 version/commit `2f28436`, tag `v0.1.1`, CI build `53176092594` success, smoke `53177139468` success, release https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1.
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
- `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (0.1.1)
- `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`
- `docs/DECISIONS.md` (D-121/D-122/D-123/D-124), `docs/LESSONS.md` (L-035/L-036)
- Targeted `docs/MAP.md`, `docs/ROADMAP.md`

## Pending

- S-174 final commit/push (commit not yet made; no release/tag requested).
- Real Tauri/installed-app retest of profile creation and the full onboarding flow after the fix.
- If the user wants a new installer build, bump/tag/release separately; do not silently rebuild v0.1.1.
- Capture the real Tauri rejection if profile creation still fails.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.
- D-124: keep `business_name` required; align `onboarding_complete_setup` to Tauri camelCase args; enforce contract in tests.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.