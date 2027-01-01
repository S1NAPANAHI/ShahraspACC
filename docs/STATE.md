# docs/STATE.md

## Current phase

S-176 is in records: fixed `set_profile_modules` and audited/fixed struct-param IPC commands; implementation commit `cdd1f41` is pushed. S-175 v0.1.2 release remains published and smoke-tested (`1d47f56`; records `019b166`). S-174 profile-creation IPC contract fix is complete and verified (`6e54e77`; records `0fc235e`). S-173 Windows release `v0.1.1` is published and smoke-tested (commit `2f28436`; records `93a1c60`). S-172 is complete (`1c839ea` implementation, `bc2e974` records); S-171 is closed (`50df6be` implementation, `71cf6bf` audit, `586f83c` close).

## Active work

S-176: fixed the `set_profile_modules` missing `input` envelope and audited/fixed all struct-param wrappers (`onboarding_change_password`, fiscal periods, notifications, document numbering, Persian normalization, Rial/Toman); hardened `ModuleTogglesSection`; added `invokeStruct` and contract tests. Implementation `cdd1f41` is pushed. This update is the S-176 records commit (SESSION/STATE/MAP/HANDOFF/LESSONS/DECISIONS/ROADMAP). No version bump or release.

## Blockers

- `npm run verify:full` is not green: pre-existing god-module/ESLint debt (24 violations), 6 cargo document-numbering failures, and 14 full-suite failures. The full suite is 158 passed / 14 failed (172) in the same 5 files as the S-174 baseline; these are not S-176 regressions.
- No local Windows/Tauri GUI launch (Linux environment); the contract is enforced by the fake backend, Tauri docs, and a production build. A real installed-app retest remains recommended.
- The installer remains unsigned; SmartScreen warnings remain. `v0.1.1` remains as prior history; `v0.1.2` is the replacement/latest.
- `pnpm lint` is blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).
- `src/lib/mock/handlers.ts` is 323 lines (pre-existing >300 god module; no new violation from S-176).
- The original profile-creation rejection object/string is still uncaptured; the S-172/S-174 surfacing/logs help but the exact old cause remains unconfirmed.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## Last known green

- `origin/main` includes `cdd1f41` (S-176 implementation) and was pushed.
- S-176 targeted tests: `structArgs.test.ts` 6/6, `document_numbering.test.ts` 3/3, `ModuleTogglesSection.test.tsx` 3/3 — 12/12.
- Full frontend suite: 158 passed / 14 failed (172); failures unchanged in 5 files: `ProductForm.test.tsx` (2), `metrics.test.ts` (2), `productStore.test.ts` (1), `post-entry.test.tsx` (4), `trial-balance.test.tsx` (5). S-174 baseline `586f83c`: 14 failed / 149 passed (163).
- `pnpm exec tsc --noEmit` clean; `pnpm build` passes (chunk-size warning only).
- `check:layers`, `check:modules`, and `check:session` pass; `check:god-modules` reports 24 pre-existing violations (including `src/lib/mock/handlers.ts`: 323 lines).
- S-175: version/commit/tag/CI/smoke published; CI build `53180258240`, smoke `53181484379`; release https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.2.
- S-174 commit `6e54e77`; S-174 records `0fc235e`.
- S-173 commit `2f28436`; S-173 records `93a1c60`; S-173 CI `53176092594` / smoke `53177139468`.
- S-172 commit `1c839ea`; S-172 records `bc2e974`.
- `pnpm vitest run src/onboarding` — 7 files / 41 tests passed (9 errors, 9 hook, 4 profile screen, 8 landing, 2 fullscreen, plus existing onboarding components).
- `cargo fmt --check` / `cargo clippy -- -D warnings` — pass with pre-existing test warnings.
- `cargo test` — 478 passed / 6 pre-existing document-numbering failures.

## Test notes

- S-176: `structArgs.test.ts` 6/6, `document_numbering.test.ts` 3/3, `ModuleTogglesSection.test.tsx` 3/3. Mock rejects flat `set_profile_modules`; full suite 158/172 with the same 14 pre-existing failures. `tsc` clean after the `invokeStruct` default type parameter; build passes. No new god-module violations; `handlers.ts` grew to 323 lines (pre-existing over-limit).
- S-175: release v0.1.2 with S-174 fix; CI/smoke success; assets/digests recorded.
- S-174: hook exact camelCase payload; fake backend enforces 7 camelCase keys and Tauri-style missing-key errors; empty Business Name blocks invoke; clean missing-key UI error; existing duplicate/lost-response and plain-string error tests pass. `errors.test.ts` 11/11.
- S-172: `FullscreenToggle.test.tsx` 2/2, `LandingScreen.test.tsx` 8/8.
- `pnpm lint` blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).

## S-171–S-176 files

- S-176: `src/lib/ipc/invokeStruct.ts` (new helper), `src/lib/ipc/structArgs.test.ts` (new contract tests), `src/components/settings/ModuleTogglesSection.test.tsx` (new UI tests), `src/components/settings/ModuleTogglesSection.tsx` (auto-save/coalesce/refresh/rollback/clean error), `src/lib/ipc/profile.ts`, `onboarding-auth.ts`, `fiscalPeriod.ts`, `notifications.ts`, `document_numbering.ts`, `persian.ts`, `rialToman.ts`, `src/lib/mock/handlers.ts` (strict `set_profile_modules`), `src/lib/ipc/document_numbering.test.ts`.
- S-175: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (0.1.2), release records.
- S-174: `src/onboarding/hooks/useCreateProfile.ts`, `CreateProfileScreen.tsx`, `utils/errors.ts`, their tests, `sessions/SESSION.md`, `docs/STATE.md`.
- S-172/S-171: onboarding profile creation/full-screen/scrollbar/error-helper files and tests.
- `docs/DECISIONS.md` (D-121–D-126), `docs/LESSONS.md` (L-035–L-037), `sessions/SESSION.md`, `sessions/HANDOFF.md`, `docs/STATE.md`.
- Targeted `docs/MAP.md` (header last audited S-176/cdd1f41), `docs/ROADMAP.md` (S-176 change-log row).

## Pending

- S-176 records: this STATE/HANDOFF/LESSONS/DECISIONS/MAP/ROADMAP update; implementation `cdd1f41` is pushed.
- Real Tauri/installed-app retest of module toggling after the fix.
- If the user wants the S-176 fix shipped as a release, bump to `0.1.3`, tag, CI/smoke; otherwise leave it as a main-only fix until the next release.
- If the user requires literal replacement/overwrite of `v0.1.1`, do that separately.
- Capture the real Tauri rejection if profile creation still fails.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.
- D-124: keep `business_name` required; align `onboarding_complete_setup` to Tauri camelCase args; enforce contract in tests.
- D-125: release `v0.1.2` with the S-174 fix; keep `v0.1.1` as history; no signing/auto-updater.
- D-126: shared struct-envelope IPC helper + audit every struct-param command; strict mock/tests; no backend/migration/dependency/version bump.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.