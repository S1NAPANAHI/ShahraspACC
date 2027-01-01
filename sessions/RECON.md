# sessions/RECON.md — S-173: release v0.1.1 Windows installer

## Session ID and baseline

- Session: S-173
- Baseline commit: `bc2e974` (S-172 records; `origin/main` after push)
- researchRequired: [none]

## Files inspected

- `sessions/SESSION.md` (S-172), `docs/STATE.md`, `docs/MAP.md` (header/onboarding/L4),
  `docs/ROADMAP.md` (onboarding row/changelog), `docs/DECISIONS.md` (D-118/index),
  `docs/LESSONS.md` (index), `docs/PROJECT.md` (release policy), `README.md`
- `.github/workflows/build-windows.yml`, `.github/workflows/smoke-test-windows.yml`
- `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `package.json`
- GitHub `v0.1.0` release metadata via `gh`/API: tag, target commit, assets, SHA-256, timestamps
- `git status`/`git log`/`git ls-remote --tags` (clean tree; 8 unpushed S-171/S-172 commits)

## Assumptions

- The Windows CI runner can build the existing Tauri NSIS+MSI configuration without new dependencies.
- Tagging `v0.1.1` triggers `build-windows.yml`, which publishes a non-draft GitHub Release.
- The existing smoke-test workflow can install/launch/uninstall the published NSIS asset on `windows-latest`.
- A new version (`0.1.1`) is the correct replacement build; `v0.1.0` remains as prior history.
- No code signing is available; the installer remains unsigned and may trigger SmartScreen.

## Risks and fragile areas

- `verify:full` is not green due pre-existing god-module/ESLint debt and 6 cargo document failures; the release gate must be the CI build + smoke test, not the local full verify.
- The installer is unsigned; users may see SmartScreen. This is known and documented.
- Tagging/publishing is externally visible; a failed CI run must not be mistaken for a release.
- Asset names must be `0.1.1`; the workflow uses the tag/ref name, so the version fields must match before tagging.
- Releasing from `main` requires the version bump commit to be pushed before the tag.

## Proposed blast radius

- Version metadata only: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`.
- Release records: SESSION/RECON/STATE/DECISIONS/ROADMAP/MAP if needed.
- No app source, backend, migration, dependency, or workflow logic changes.
- External: GitHub Release `v0.1.1` and CI runs.

## Open questions

- Does the user require `v0.1.0` to be deleted/overwritten, or is `v0.1.1` as `/releases/latest` sufficient? This plan chooses the latter to preserve release history; confirm only if literal asset replacement is required.

## 7. Web Research Performed

The release is a version bump plus use of the existing CI/smoke workflows; it adds no dependency, integration, architecture, framework upgrade, or schema change. The checker's R1/R3/R6 flags are false positives from touching `package.json` for the app version. Recorded for traceability:

| Trigger | Query | Sources | Findings | Decision impact |
|---|---|---|---|---|
| R1 | "new dependency required for Tauri release build" | Local `package.json`/`Cargo.toml`; existing `build-windows.yml` | No new dependency; app version bump only, existing NSIS/MSI bundles. | Confirms no R1 dependency review is needed. |
| R3 | "GitHub Actions tag-triggered Windows release pattern" | Local `.github/workflows/build-windows.yml`, `smoke-test-windows.yml` | Existing tag-triggered build + manual smoke workflow are sufficient; no new release architecture. | Confirms reuse of existing workflows; no D-124 architecture decision. |
| R6 | "Tauri app version bump vs framework upgrade" | Local `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, existing workflow | Only the app version changes to `0.1.1`; Tauri/React/Rust toolchains are not upgraded. | Confirms no R6 migration research is needed. |

## Gap Analysis

| # | Gap | Category | Severity | Why it matters | Recommendation | Needs human decision? |
|---|---|---|---|---|---|---|
| 1 | `verify:full` is red from pre-existing god-module/ESLint debt and 6 document-numbering cargo failures | Verification / build | high (pre-existing) | Local full verify cannot be a release gate without exposing unrelated debt. | Use CI build + smoke test as release gates; record the pre-existing failures; do not fix adjacent code in S-173. | no — pre-existing debt |
| 2 | No local Windows build/installed-app run (Linux environment) | Verification / non-functional | medium | The actual Windows installer/launch behavior must be proven by CI/smoke, not local build. | Trigger `build-windows.yml`, then `smoke-test-windows.yml` for `v0.1.1`; inspect logs/assets. | no — CI/smoke |
| 3 | Installer is unsigned; SmartScreen warnings | Security / distribution | medium | Users may see warnings and hesitate. | Keep documented; code signing is a separate release-hardening task. | no — known limitation |
| 4 | Ambiguity: new `v0.1.1` release vs literal replacement/overwrite of `v0.1.0` | Release process | medium | Users may expect the old URL/asset to change. | Publish `v0.1.1` as latest and leave `v0.1.0` for history; document the choice. If literal replacement is required, use a follow-up with explicit approval. | yes — only if literal asset replacement is required |

## 11. Recon self-check

- [x] Baseline commit and push state recorded
- [x] Files inspected listed
- [x] Assumptions stated
- [x] Risks/fragile areas stated
- [x] Proposed blast radius stated
- [x] Open questions stated
- [x] No web research required (no new external API/dependency)
- [x] Gap Analysis block present with required columns
- [x] No `<...>` or `{{...}}` placeholders remaining

## Final status

- S-171/S-172 committed and pushed (`bc2e974` on `origin/main`).
- S-173 version/commit `2f28436`, tag `v0.1.1`, CI build `53176092594` success, smoke run `53177139468` success, release published at https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1.
- Final records commit/push completes the S-173 record.