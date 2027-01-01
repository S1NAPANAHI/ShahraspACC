# sessions/RECON.md — S-175: release v0.1.2 with the S-174 fix

## Session ID and baseline

- Session: S-175
- Baseline commit: `0fc235e` (S-174 records; `origin/main` after push)
- researchRequired: [R1, R3, R6] (version-bump false positives from `package.json`)

## Files inspected

- `sessions/SESSION.md` (S-174), `docs/STATE.md`, `docs/MAP.md` (header/L1/L4), `docs/BACKEND_DATA_PIPELINES.md`, `docs/DECISIONS.md` (D-118/D-123/D-124/index), `docs/LESSONS.md` (index/L-035/L-036), `docs/CONVENTIONS.md`, `docs/PROJECT.md`, `docs/ROADMAP.md`
- `.github/workflows/build-windows.yml`, `.github/workflows/smoke-test-windows.yml`
- `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (all `0.1.1`)
- `gh release view v0.1.1` metadata/assets (NSIS/MSI, SHA-256, timestamps)
- `src/onboarding/hooks/useCreateProfile.ts` and `CreateProfileScreen.tsx` (S-174 fix context)
- `git log`/`git status`/`git remote -v` (clean tree, `origin/main` at `0fc235e`)

## Root cause / task context

S-174 fixed the `missing required key businessName` runtime error by sending Tauri camelCase keys (`businessName`, `fiscalYearStart`, `coaTemplate`, `securityAnswers`) and enforcing the contract in tests. S-175 is a release follow-up: publish that fix as `v0.1.2` and replace `v0.1.1` as latest. No app source change is expected; this is a version bump plus CI release/smoke/records.

## Assumptions

- The existing tag-triggered `build-windows.yml` builds NSIS + MSI on `windows-latest` and publishes a non-draft release for `v0.1.2`.
- The existing smoke-test workflow installs/launches/uninstalls the published NSIS asset.
- `v0.1.1` remains as prior history; `v0.1.2` is the replacement/latest build.
- No code signing/auto-updater is available or requested.

## Risks and fragile areas

- `verify:full` is red from pre-existing god-module/ESLint/cargo debt; CI build + smoke are the release gates.
- Installer remains unsigned; SmartScreen warnings remain.
- Version fields must match before tagging; mismatched app/Cargo/tauri versions can confuse the release metadata.
- A failed CI/publish must not be mistaken for a release; verify the run conclusion and asset state.
- The S-174 fix is frontend-only; no backend/migration changes are included.

## Proposed blast radius

- Version metadata only: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`.
- Release records: SESSION/RECON/STATE/DECISIONS/ROADMAP/HANDOFF.
- External: GitHub Release `v0.1.2`, CI runs, tag.
- No app source/backend/migration/dependency/workflow changes.

## Open questions

None. The user explicitly asked for another release version; `v0.1.2` is the next sequential version.

## 7. Web Research Performed

| Trigger | Query | Sources | Findings | Decision impact |
|---|---|---|---|---|
| R1 | "new dependency required for Tauri Windows release" | Local `package.json`/`Cargo.toml`; existing workflows | No new dependency; app version bump and existing NSIS/MSI workflow only. | No R1 dependency review needed. |
| R3 | "Tauri v2 release workflow/tag-triggered build/smoke" | Tauri docs (https://tauri.app/develop/calling-rust/, accessed 2027-01-01); local `.github/workflows` | Existing tag-triggered build and smoke workflows are sufficient; no new release architecture. | Reuse existing workflows; no D-125 architecture decision. |
| R6 | "app version bump vs Tauri/React/Rust framework upgrade" | Local `package.json`/`tauri.conf.json`/`Cargo.toml`; Tauri docs | Only the app version changes to 0.1.2; Tauri/React/Rust toolchains are not upgraded. | No R6 migration research needed. |

## Gap Analysis

| # | Gap | Category | Severity | Why it matters | Recommendation | Needs human decision? |
|---|---|---|---|---|---|---|
| 1 | `verify:full` is red from pre-existing god-module/ESLint and 6 cargo document failures; full suite has 14 pre-existing failures | Verification / build | high (pre-existing) | Full verify cannot be the release gate. | Use CI build + smoke; record pre-existing debt; do not fix adjacent code. | no — pre-existing |
| 2 | No local Windows build/installed app (Linux) | Verification / non-functional | medium | Actual installer/launch behavior needs CI/smoke. | Run `build-windows.yml` and `smoke-test-windows.yml` for `v0.1.2`; inspect logs/assets. | no — CI/smoke |
| 3 | Installer is unsigned | Security / distribution | medium | SmartScreen warnings remain. | Keep documented; code signing is separate hardening. | no — known limitation |
| 4 | `v0.1.1` remains downloadable; literal asset replacement is not performed | Release process | low | Users may still access the previous build. | Keep history; `/releases/latest` points to `v0.1.2`. If literal replacement is required, separate approval. | no — prior policy |

## 11. Recon self-check

- [x] Baseline commit/push state recorded
- [x] Files inspected listed
- [x] Assumptions stated
- [x] Risks/fragile areas stated
- [x] Proposed blast radius stated
- [x] Open questions stated
- [x] Web research recorded for R1/R3/R6
- [x] Gap Analysis block present with required columns
- [x] No `<...>` or `{{...}}` placeholders remaining

## Final status

S-174 fix committed/pushed (`0fc235e`). S-175 version/commit `1d47f56`, tag `v0.1.2`, CI build `53180258240` success, smoke run `53181484379` success in 15s, release published at https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.2. Final records commit/push completes the S-175 record.

## S-177: release v0.1.3 with the S-176 struct-envelope fix

### Session ID and baseline

- Session: S-177
- Baseline commit: `ca14aa6` (S-176 records; `origin/main` after push)
- Version before: `0.1.2`; latest release `v0.1.2`; prior history `v0.1.1`
- researchRequired: none applicable; R1/R3/R6 are false positives from the version bump (no new dependency, no new workflow/architecture, no framework/toolchain upgrade)

### Files inspected

- `sessions/SESSION.md` (S-176), `docs/STATE.md`, `docs/MAP.md` (header), `docs/BACKEND_DATA_PIPELINES.md` (scope/check), `docs/DECISIONS.md` (D-121–D-126/index), `docs/LESSONS.md` (L-035–L-037/index), `docs/CONVENTIONS.md`, `docs/PROJECT.md`, `docs/ROADMAP.md` (S-175/S-176 rows)
- `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` (all `0.1.2`)
- `.github/workflows/build-windows.yml`, `.github/workflows/smoke-test-windows.yml`
- `gh release view v0.1.2` metadata/body/assets (NSIS/MSI, sizes, digests, published time)
- `git status`/`git log`/`git remote -v` (clean tree, `origin/main` at `ca14aa6`)
- S-176 commits `cdd1f41` (implementation) and `ca14aa6` (records)

### Root cause / task context

S-176 fixed the `set_profile_modules` missing `input` envelope and audited/fixed the related struct-param commands. The fix is committed/pushed and released as `v0.1.3`; `v0.1.2` predates it. S-177 is the release follow-up: bump to `0.1.3`, publish, smoke-test, verify assets, and update records. No app source changes were expected; this was version metadata plus CI/smoke/records.

### Assumptions

- The existing tag-triggered `build-windows.yml` builds NSIS + MSI on `windows-latest` and publishes a non-draft release for `v0.1.3`.
- The existing smoke-test workflow accepts `release=v0.1.3` and installs/launches/uninstalls the NSIS asset.
- `v0.1.2` remains as prior history; `v0.1.3` is the replacement/latest build.
- No code signing/auto-updater is available or requested; the installer remains unsigned.
- `verify:full` is red from pre-existing god-module/ESLint/cargo debt; CI build + smoke are the release gates.

### Risks and fragile areas

- Version fields must match in all three files before tagging; mismatches confuse release metadata.
- A failed CI/publish or asset upload must not be mistaken for a release; verify the run conclusion, release state, and asset list.
- Asset download/digest mismatches must be verified after publication.
- Installer remains unsigned; SmartScreen warnings remain.
- Pre-existing `verify:full`/full-suite debt is not a release regression; do not fix adjacent code in this release.
- No local Windows build/installed app (Linux); smoke is the installed-app test.
- Do not rewrite/delete `v0.1.1`/`v0.1.2` tags/releases.

### Proposed blast radius

- Version metadata only: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`.
- Release records: SESSION/RECON/STATE/DECISIONS/ROADMAP/HANDOFF.
- External: GitHub Release `v0.1.3`, tag, CI build run, smoke run.
- No app source/backend/migration/dependency/workflow changes.

### Open questions

None. The user explicitly asked for another release version; `v0.1.3` is the next sequential version. Literal replacement of prior releases is not required; keep history.

### 7. Web Research Performed

| Trigger | Query | Sources | Findings | Decision impact |
|---|---|---|---|---|
| R1 | "new dependency required for Tauri Windows release" | Local `package.json`/`Cargo.toml`; existing workflows | No new dependency; app version bump and existing NSIS/MSI workflow only. | No R1 dependency review needed. |
| R3 | "Tauri v2 release workflow/tag-triggered build/smoke" | Tauri docs (https://tauri.app/develop/calling-rust/, accessed 2027-01-01); local `.github/workflows` | Existing tag-triggered build and smoke workflows are sufficient; no new release architecture. | Reuse existing workflows; no D-127 architecture decision. |
| R6 | "app version bump vs Tauri/React/Rust framework upgrade" | Local `package.json`/`tauri.conf.json`/`Cargo.toml`; Tauri docs | Only the app version changes to 0.1.3; Tauri/React/Rust toolchains are not upgraded. | No R6 migration research needed. |

### Gap Analysis

| # | Gap | Category | Severity | Why it matters | Recommendation | Needs human decision? |
|---|---|---|---|---|---|---|
| 1 | `verify:full` is red from pre-existing god-module/ESLint and 6 cargo document failures; full suite has 14 pre-existing failures | Verification / build | high (pre-existing) | Full verify cannot be the release gate. | Use CI build + smoke; record pre-existing debt; do not fix adjacent code. | no — pre-existing |
| 2 | No local Windows build/installed app (Linux) | Verification / non-functional | medium | Actual installer/launch behavior needs CI/smoke. | Run `build-windows.yml` and `smoke-test-windows.yml` for `v0.1.3`; inspect logs/assets. | no — CI/smoke |
| 3 | Installer is unsigned | Security / distribution | medium | SmartScreen warnings remain. | Keep documented; code signing is separate hardening. | no — known limitation |
| 4 | `v0.1.1`/`v0.1.2` remain downloadable; literal asset replacement is not performed | Release process | low | Users may still access previous builds. | Keep history; `/releases/latest` points to `v0.1.3`. If literal replacement is required, separate approval. | no — prior policy |

### 11. Recon self-check

- [x] Baseline commit/push state recorded
- [x] Files inspected listed
- [x] Assumptions stated
- [x] Risks/fragile areas stated
- [x] Proposed blast radius stated
- [x] Open questions stated
- [x] Web research recorded for R1/R3/R6 (false positives)
- [x] Gap Analysis block present with required columns
- [x] No `<...>` or `{{...}}` placeholders remaining

### Final status

Released. Version bump commit `c6f8c20`; tag `v0.1.3`; CI build `53185298812` success; smoke run `53186506659` success; release published 2027-01-01T19:15:05Z, non-draft/latest. Assets verified: `SHAHRASP_0.1.3_x64-setup.exe` 7,245,649 bytes / SHA-256 `10fe46d952bc0d2ab7ac0dc1d1deed82f24676ad3984db6e75de7db2efea7385`; `SHAHRASP_0.1.3_x64_en-US.msi` 8,925,184 bytes / SHA-256 `69639c387a37b2d0d9b27af8d8bba9635fcb48549a577d5aa052ce54c2318e90`. Release notes updated. Final records commit is the S-177 records update. `v0.1.2`/`v0.1.1` remain history.