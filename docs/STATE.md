# docs/STATE.md

## Current phase

S-177 is in final records: `v0.1.3` is released, non-draft/latest, and smoke-tested. Version bump commit `c6f8c20`, tag `v0.1.3`, CI build `53185298812`, smoke run `53186506659`; assets and SHA-256 verified. The S-176 fix is implemented/pushed (`cdd1f41` + records `ca14aa6`). S-175 `v0.1.2` remains published/history (`1d47f56`; records `019b166`). S-174 is complete (`6e54e77`; records `0fc235e`). S-173 `v0.1.1` is published/history (`2f28436`; records `93a1c60`). S-172 is complete (`1c839ea` implementation, `bc2e974` records); S-171 is closed (`50df6be`, `71cf6bf`, `586f83c`).

## Active work

S-177: released `v0.1.3` with the S-176 fix; final records update. This update is the S-177 records commit (SESSION/RECON/STATE/DECISIONS/ROADMAP/HANDOFF). No version bump is pending; `v0.1.3` is latest.

## Blockers

- `npm run verify:full` is not green: pre-existing god-module/ESLint debt (24 violations), 6 cargo document-numbering failures, and 14 full-suite failures. The full suite is 158 passed / 14 failed (172) in the same 5 files as the S-174 baseline; these are not S-176/S-177 regressions.
- No local Windows/Tauri GUI launch (Linux environment); the contract was verified by CI build, smoke, asset download/digests, and the fake backend/Tauri docs.
- The installer remains unsigned; SmartScreen warnings remain. `v0.1.2`/`v0.1.1` remain as prior history; `v0.1.3` is the replacement/latest.
- `pnpm lint` is blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).
- `src/lib/mock/handlers.ts` is 323 lines (pre-existing >300 god module; no new violation from S-176/S-177).
- The original profile-creation rejection object/string is still uncaptured; the S-172/S-174 surfacing/logs help but the exact old cause remains unconfirmed.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## Last known green

- `origin/main` includes `c6f8c20` (S-177 version bump) and tag `v0.1.3`; release `v0.1.3` is non-draft/latest at https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.3.
- S-177 Windows CI build `53185298812` success; smoke run `53186506659` success.
- S-177 assets verified: `SHAHRASP_0.1.3_x64-setup.exe` 7,245,649 bytes, SHA-256 `10fe46d952bc0d2ab7ac0dc1d1deed82f24676ad3984db6e75de7db2efea7385`; `SHAHRASP_0.1.3_x64_en-US.msi` 8,925,184 bytes, SHA-256 `69639c387a37b2d0d9b27af8d8bba9635fcb48549a577d5aa052ce54c2318e90`.
- S-176 targeted tests: 12/12; full suite 158 passed / 14 failed (172), same 5 files/14 pre-existing failures.
- `pnpm exec tsc --noEmit` clean; `pnpm build` passes (chunk-size warning only).
- `check:layers`, `check:modules`, `check:session`, `check-doc-freshness`, and `check-architecture` pass; `check:god-modules` reports 24 pre-existing violations (including `src/lib/mock/handlers.ts`: 323 lines).
- S-176 implementation `cdd1f41`, records `ca14aa6`; S-175 version/commit `1d47f56`, tag `v0.1.2`, CI `53180258240`, smoke `53181484379`; S-174 commit `6e54e77`, records `0fc235e`; S-173 commit `2f28436`, records `93a1c60`, CI `53176092594`, smoke `53177139468`; S-172 commit `1c839ea`, records `bc2e974`.
- `pnpm vitest run src/onboarding` — 7 files / 41 tests passed (9 errors, 9 hook, 4 profile screen, 8 landing, 2 fullscreen, plus existing onboarding components).
- `cargo fmt --check` / `cargo clippy -- -D warnings` — pass with pre-existing test warnings.
- `cargo test` — 478 passed / 6 pre-existing document-numbering failures.

## Test notes

- S-177 release: version `0.1.3` in all three files; production build passes; full suite before release 158/172 with the same 14 pre-existing failures; CI build/smoke success; asset digests match API; release notes updated.
- S-176: `structArgs.test.ts` 6/6, `document_numbering.test.ts` 3/3, `ModuleTogglesSection.test.tsx` 3/3. Mock rejects flat `set_profile_modules`; full suite 158/172 with the same 14 pre-existing failures. `tsc` clean after the `invokeStruct` default type parameter; build passes. No new god-module violations; `handlers.ts` grew to 323 lines (pre-existing over-limit).
- S-175: release v0.1.2 with S-174 fix; CI/smoke success; assets/digests recorded.
- S-174: hook exact camelCase payload; fake backend enforces 7 camelCase keys and Tauri-style missing-key errors; empty Business Name blocks invoke; clean missing-key UI error; existing duplicate/lost-response and plain-string error tests pass. `errors.test.ts` 11/11.
- S-172: `FullscreenToggle.test.tsx` 2/2, `LandingScreen.test.tsx` 8/8.
- `pnpm lint` blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).

## S-171–S-177 files

- S-177: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (0.1.3); `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`, `docs/DECISIONS.md` (D-127), `docs/ROADMAP.md` (S-177 row). No app source/backend/migration/dependency/workflow changes.
- S-176: `src/lib/ipc/invokeStruct.ts` (new helper), `src/lib/ipc/structArgs.test.ts` (new contract tests), `src/components/settings/ModuleTogglesSection.test.tsx` (new UI tests), `src/components/settings/ModuleTogglesSection.tsx` (auto-save/coalesce/refresh/rollback/clean error), `src/lib/ipc/profile.ts`, `onboarding-auth.ts`, `fiscalPeriod.ts`, `notifications.ts`, `document_numbering.ts`, `persian.ts`, `rialToman.ts`, `src/lib/mock/handlers.ts` (strict `set_profile_modules`), `src/lib/ipc/document_numbering.test.ts`.
- S-175: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (0.1.2), release records.
- S-174: `src/onboarding/hooks/useCreateProfile.ts`, `CreateProfileScreen.tsx`, `utils/errors.ts`, their tests, `sessions/SESSION.md`, `docs/STATE.md`.
- S-172/S-171: onboarding profile creation/full-screen/scrollbar/error-helper files and tests.
- `docs/DECISIONS.md` (D-121–D-127), `docs/LESSONS.md` (L-035–L-037), `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`.
- Targeted `docs/MAP.md` (header last audited S-176/cdd1f41), `docs/ROADMAP.md` (S-176/S-177 change-log rows).

## Pending

- S-177 final records: this STATE/HANDOFF/LESSONS/DECISIONS/MAP/ROADMAP/SESSION/RECON update; release/build commits are pushed.
- Real Tauri/installed-app retest of module toggling in `v0.1.3`.
- If the user requires literal replacement/overwrite of `v0.1.2`/`v0.1.1`, do that separately.
- Capture the real Tauri rejection if profile creation still fails.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.
- If a new defect is found after GUI retest, a patch release is a separate decision.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.
- D-124: keep `business_name` required; align `onboarding_complete_setup` to Tauri camelCase args; enforce contract in tests.
- D-125: release `v0.1.2` with the S-174 fix; keep `v0.1.1` as history; no signing/auto-updater.
- D-126: shared struct-envelope IPC helper + audit every struct-param command; strict mock/tests; no backend/migration/dependency/version bump.
- D-127: release `v0.1.3` with the S-176 fix; keep `v0.1.2`/`v0.1.1` history; no signing/auto-updater/workflow changes.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.