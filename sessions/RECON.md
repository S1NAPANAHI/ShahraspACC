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