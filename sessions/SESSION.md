# sessions/SESSION.md — S-175: release v0.1.2 with the S-174 profile-creation fix

## Status

Released. S-174 is committed and pushed (`0fc235e`). S-175 bumped the app to `0.1.2`, committed as `1d47f56`, tagged `v0.1.2`, and published the GitHub Release. Windows CI build `53180258240` and smoke test `53181484379` both succeeded. Release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.2

## Objective

- Push all S-174 work (already pushed as `0fc235e`).
- Bump `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` to `0.1.2`.
- Commit/push, tag `v0.1.2`, trigger the existing Windows CI build, publish NSIS + MSI, and run the smoke test.
- Verify asset URLs/SHA-256, update release notes/records, and commit/push the final records.
- Keep `v0.1.1` as prior history; `v0.1.2` is the replacement/latest build.

## Constraints / do-not-touch

- No new dependencies, backend/migration changes, code signing, or auto-updater.
- Do not delete or rewrite `v0.1.1`; it remains prior history.
- Do not commit build artifacts, `.db`, credentials, or generated installer files.
- `npm run verify:full` remains red from pre-existing god-module/ESLint/cargo debt; use CI build + smoke as release gates.
- The S-174 fix is already in `0fc235e`; no app source changes are expected for S-175.

## Context files read in order

1. `sessions/SESSION.md` (S-174)
2. `docs/STATE.md`
3. `docs/MAP.md` (header/L1/L4)
4. `docs/BACKEND_DATA_PIPELINES.md` (onboarding/IPC context)
5. `docs/DECISIONS.md` (D-118/D-123/D-124/index)
6. `docs/LESSONS.md` (index/L-035/L-036)
7. `docs/CONVENTIONS.md`
8. `docs/PROJECT.md` (release policy)
9. `docs/ROADMAP.md` (onboarding row/changelog)
10. `.github/workflows/build-windows.yml` and `smoke-test-windows.yml`
11. `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`
12. `gh release view v0.1.1` metadata/assets

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | S-174 commits pushed; `origin/main` at S-174 records commit | ✅ | `93a1c60..0fc235e` pushed |
| 2 | Version `0.1.2` in all three version files; committed | ✅ | Commit `1d47f56` (`S-175: bump to v0.1.2 and prepare release`) |
| 3 | `v0.1.2` tag pushed; Windows CI builds NSIS + MSI and publishes a non-draft release | ✅ | `build-windows.yml` run `53180258240` success; `gh release view v0.1.2` non-draft, published 2027-01-01T18:33:55Z |
| 4 | Published `SHAHRASP_0.1.2_x64-setup.exe` (and MSI) URLs return 200; SHA-256 recorded | ✅ | Downloaded exe SHA-256 `ee337e0751b202686f4d7e31d223470f74bf1c0e26d558fd2d30153e77b73b86` matches API; MSI SHA-256 `d3e00748c50a75fcf5d773ec07fdbec165c1c06d831b7a4a42c8b1e036845daa`; sizes 7,242,910 / 8,925,184 bytes |
| 5 | Smoke test installs/launches/verifies/uninstalls `v0.1.2` | ✅ | `smoke-test-windows.yml` run `53181484379` success in 15s |
| 6 | Release notes/records/SESSION/STATE/HANDOFF updated with commit/tag/assets/smoke; final records commit/push; clean tree | ✅ | This record + final records commit; `git status` clean after push |

## Notes

- `v0.1.1` release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1
- `v0.1.1` NSIS SHA-256: `ea03809ddb3da4404a5da7bbe22ac1c73033224e54879e947b18cb5703cbd0c7`; MSI SHA-256: `1f85f712486641d52e72f6e0257a1f5aa66cc89bb9c064fe491d6c484cf6a6c7`.
- S-174 fix commit: `6e54e77`; S-174 records: `0fc235e`.
- Release workflow builds `--target x86_64-pc-windows-msvc --bundles nsis,msi`; installer remains unsigned.

## Final status

Released. `v0.1.2` is published as latest and smoke-tested. S-175 version/commit/tag/CI/smoke/records are complete; the final records commit and push complete the release record. Manual GUI onboarding/full-screen/scrollbar visual verification is still recommended beyond the install/launch/uninstall smoke test; the installer is unsigned and `verify:full` remains red from pre-existing debt.

## S-176 (current): fix set_profile_modules input envelope and audit struct-param IPC

## Status

Implementation committed as `cdd1f41` (`S-176: fix set_profile_modules input envelope and audit struct-param IPC`). Records commit is the S-176 records update. No version bump; `v0.1.2` remains latest.

## Objective

- Fix the runtime error when enabling/disabling profile modules: `set_profile_modules` must receive its struct under `input`.
- Audit and fix the same struct-parameter wrapping bug across related commands.
- Harden `ModuleTogglesSection` with auto-save/coalesce/refresh/rollback and clean Persian errors.
- Add contract tests; verify targeted/full tests, `tsc`, build, and project checks; commit/push and update records.

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | `set_profile_modules` sends `{ input: { profile_id, modules } }`; fake backend accepts and rejects flat payload | ✅ | `structArgs.test.ts` 6/6; `ModuleTogglesSection.test.tsx` 3/3; mock strict |
| 2 | Module toggle persists, refreshes, rolls back; rapid toggles coalesce; clean Persian error; raw logged | ✅ | 3/3 |
| 3 | Other struct-param commands audited/fixed: `onboarding_change_password` (`params`), 6 fiscal, 5 notifications, 3 document numbering, Persian, Rial/Toman | ✅ | 12/12 targeted |
| 4 | Full suite no new failures vs 14 pre-existing | ✅ | 158 passed / 14 failed (172); same 5 files/14 |
| 5 | `tsc --noEmit`, build, layer/module/session checks pass | ✅ | tsc clean; build passes; checks pass |
| 6 | Commit/push and records updated | ✅ | `cdd1f41`; records `ca14aa6` pushed |

## Constraints / do-not-touch

- No backend/migration/dependency/version bump/signing/auto-updater.
- Do not rewrite `v0.1.1`/`v0.1.2` tags/releases without approval.
- `verify:full` remains red from pre-existing god-module/ESLint/cargo debt; it is not the gate. `check:god-modules` still reports 24 pre-existing violations, including `src/lib/mock/handlers.ts` at 323 lines (pre-existing over-limit; no new file).
- No local Windows/Tauri GUI; installed-app retest remains manual.
- Keep the 14 pre-existing full-suite failures in scope as debt, not regressions.

## Notes

- Root cause: Tauri exposes a top-level struct argument under `input` (or `params` when the Rust param is named `params`); struct fields stay snake_case unless `rename_all`.
- `invokeStruct` is a thin wrapper around the existing `invoke` chokepoint; the mock enforces `input.profile_id`/`input.modules`.
- `ModuleTogglesSection` removes the dead Save button, saves each toggle, queues rapid changes, refreshes via `getProfile`, updates `useProfileStore`, rolls back to `savedRef` on failure, logs raw errors, and shows `خطا در فعال‌سازی ماژول‌ها. لطفاً دوباره تلاش کنید.`.
- Full suite: 158 passed / 14 failed / 172; failures unchanged in `ProductForm.test.tsx` (2), `metrics.test.ts` (2), `productStore.test.ts` (1), `post-entry.test.tsx` (4), `trial-balance.test.tsx` (5).
- `check:god-modules` 24 violations; `check:layers/modules/session` pass; `tsc` clean; build passes.

## Final status

Implemented, tested, and committed as `cdd1f41`. Records commit is the S-176 records update. No new release. Manual GUI retest of module toggling remains pending; pre-existing `verify:full` debt is unchanged.

## S-177: release v0.1.3 with the S-176 struct-envelope fix

## Status

Released. Baseline `ca14aa6` (S-176 records, pushed). S-177 bump commit `c6f8c20` (`S-177: bump to v0.1.3 and prepare release`) is pushed; annotated tag `v0.1.3` is pushed. Windows CI build `53185298812` succeeded; smoke run `53186506659` succeeded. Release `v0.1.3` is published, non-draft, and latest; asset URLs/digests were verified and release notes updated. Final records commit is the S-177 records update.

## Objective

- Ensure the S-176 fix is pushed (already `cdd1f41` + records `ca14aa6`).
- Bump `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` to `0.1.3`.
- Commit/push, create/push tag `v0.1.3`, trigger the existing Windows CI build, and publish a non-draft release.
- Run the Windows smoke test for `v0.1.3`, verify asset URLs/SHA-256, and update release notes/records.
- Commit/push final records; keep `v0.1.2`/`v0.1.1` history.

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | Version `0.1.3` in all three version files and included in the tagged commit | ✅ | `package.json`/`tauri.conf.json`/`Cargo.toml` = 0.1.3; commit `c6f8c20` |
| 2 | S-177 release commit pushed; tag `v0.1.3` pushed | ✅ | `c6f8c20` pushed; `v0.1.3` tag pushed |
| 3 | Windows CI build succeeds and publishes non-draft `v0.1.3` with NSIS + MSI | ✅ | build run `53185298812` success; release non-draft, latest |
| 4 | Published asset URLs return 200; SHA-256 recorded and matches published digests | ✅ | downloaded exe/MSI match API digests `10fe46…`/`69639c…` |
| 5 | Smoke test for `v0.1.3` succeeds (silent install, launch, verify, uninstall) | ✅ | smoke run `53186506659` success |
| 6 | Release notes/records/SESSION/STATE/HANDOFF updated; final records commit/push; clean tree | ✅ | release body updated; final records commit is the S-177 records update |

## Constraints / do-not-touch

- No new dependencies, backend/migration changes, code signing, auto-updater, or workflow changes.
- Do not rewrite/delete `v0.1.1`/`v0.1.2` tags/releases; keep history. `v0.1.3` is the replacement/latest build.
- Do not commit build artifacts, `.db`, credentials, or generated installer files.
- `verify:full` remains red from pre-existing god-module/ESLint/cargo debt; CI build + smoke are the release gates.
- Keep the 14 pre-existing full-suite failures in scope as debt, not regressions.
- No local Windows/Tauri GUI; the smoke test is the installed-app verification.

## Notes

- S-176 fix is already on `origin/main`: implementation `cdd1f41`, records `ca14aa6`; tree clean before the release bump.
- This release is version metadata + CI/smoke/records; no app source/backend/migration/dependency/workflow changes.
- Full suite before release: 158 passed / 14 failed (172); failures unchanged in 5 files. `check:god-modules` 24 pre-existing violations; `handlers.ts` 323 lines.
- Release commit `c6f8c20`; tag `v0.1.3`; CI build `53185298812`; smoke `53186506659`.
- Artifacts: `SHAHRASP_0.1.3_x64-setup.exe` 7,245,649 bytes, SHA-256 `10fe46d952bc0d2ab7ac0dc1d1deed82f24676ad3984db6e75de7db2efea7385`; `SHAHRASP_0.1.3_x64_en-US.msi` 8,925,184 bytes, SHA-256 `69639c387a37b2d0d9b27af8d8bba9635fcb48549a577d5aa052ce54c2318e90`.
- Published 2027-01-01T19:15:05Z; non-draft/latest; `v0.1.2`/`v0.1.1` remain history.
- Release body includes the S-176 fix, build commit, CI/smoke run IDs, asset sizes/SHA-256, unsigned/SmartScreen note, and prior-release history.
- No web research trigger fires: no new dependency, unfamiliar API/integration, architectural decision, security implementation, performance work, framework upgrade, or schema change; existing workflow reuse only.

## Final status

Released. `v0.1.3` is published as latest, smoke-tested, and asset/digest verified. Final records commit is the S-177 records update. `v0.1.2`/`v0.1.1` remain history. Manual GUI retest of module toggling remains pending; pre-existing `verify:full` debt is unchanged.