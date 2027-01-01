# sessions/SESSION.md — S-173: release v0.1.1 Windows installer

## Status

Planned/in progress. The S-171/S-172 work is committed and pushed to `origin/main`
(`bc2e974` was the local head before this release commit). This session will bump the
app to `0.1.1`, trigger the Windows CI build, publish the GitHub Release, and run the
installer smoke test.

## Objective

- Commit and push all remaining S-171/S-172 work.
- Replace the v0.1.0 installer with a fresh build that includes the onboarding fixes
  by publishing `v0.1.1` as the new latest release.
- Build NSIS + MSI on `windows-latest` via the existing workflow.
- Verify the published assets and run the Windows install/launch/uninstall smoke test.
- Update release records with the tag, commit, asset digests, and smoke result.

## Constraints / do-not-touch

- No new dependencies, backend changes, migrations, or installer signing.
- Do not delete or rewrite `v0.1.0`; it remains as prior-release history. `v0.1.1` is
  the replacement/latest build.
- Do not commit build artifacts, `.db`, credentials, or generated installer files.
- `npm run verify:full` is not green (pre-existing god-module/ESLint debt and 6
  document-numbering cargo failures); record the release build/smoke evidence separately.
- Do not publish without the human release approval already given in this request.

## Context files read in order

1. `sessions/SESSION.md` (S-172 record)
2. `docs/STATE.md`
3. `sessions/RECON.md` (S-172)
4. `docs/MAP.md` (L1/L4 onboarding rows + header)
5. `docs/ROADMAP.md` (onboarding row + changelog)
6. `docs/DECISIONS.md` (D-118 and index)
7. `docs/LESSONS.md` (index)
8. `docs/PROJECT.md` (release policy)
9. `.github/workflows/build-windows.yml`
10. `.github/workflows/smoke-test-windows.yml`
11. `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `package.json`
12. `README.md` (build/installer section)
13. GitHub release metadata for `v0.1.0` via `gh`/API

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | All S-171/S-172 work committed and `main` pushed to `origin/main` | ✅ | `git push origin main` → `77cf279..bc2e974`; clean tree |
| 2 | Version `0.1.1` in `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`; committed | ⏭ pending | version edits + commit |
| 3 | `v0.1.1` tag pushed; Windows CI builds NSIS + MSI and publishes a non-draft release | ⏭ pending | `build-windows.yml` run + `gh release view v0.1.1` |
| 4 | Published `SHAHRASP_0.1.1_x64-setup.exe` (and MSI) download URLs return 200; SHA-256 recorded | ⏭ pending | GitHub API asset metadata + download HEAD |
| 5 | Smoke test installs, launches, verifies the window, and uninstalls `v0.1.1` | ⏭ pending | `smoke-test-windows.yml` success |
| 6 | `sessions/SESSION.md`, `docs/STATE.md`, `docs/HANDOFF`/records updated with tag/commit/asset digest/smoke result; committed/pushed | ⏭ pending | final commit + `git status` clean |

## Notes

- The old `v0.1.0` release (published 2027-01-01T14:20Z) was built from `1b031e47`
  (S-170), before S-171/S-172. Its NSIS SHA-256 was
  `fd6263b5a4622179799a4a21f1d021ab3c82dafb9abe94b3e8aa4a9034d3d980`.
- The installer is unsigned; SmartScreen warnings remain possible. No code signing
  key/process exists in this environment.
- `verify:full` stops at 24 pre-existing god-module violations; it does not gate the
  release build. The release build/smoke test are the practical gates.
- Release will use the existing tag-triggered workflow (`v*`), which builds
  `--target x86_64-pc-windows-msvc --bundles nsis,msi`.

## Final status

Pending CI/smoke verification. Do not mark ✅ without observing the workflow run and
asset metadata.