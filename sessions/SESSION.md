# sessions/SESSION.md — S-173: release v0.1.1 Windows installer

## Status

Released. S-171/S-172 are committed and pushed; S-173 bumped the app to `0.1.1`, committed as `2f28436`, tagged `v0.1.1`, and published the GitHub Release. Windows CI build `53176092594` and smoke test `53177139468` both succeeded. Release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1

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
| 2 | Version `0.1.1` in `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml`; committed | ✅ | Commit `2f28436` (`S-173: bump to v0.1.1 and prepare Windows release`) |
| 3 | `v0.1.1` tag pushed; Windows CI builds NSIS + MSI and publishes a non-draft release | ✅ | `build-windows.yml` run `53176092594` success; `gh release view v0.1.1` non-draft, published 2027-01-01T17:59:14Z |
| 4 | Published `SHAHRASP_0.1.1_x64-setup.exe` (and MSI) download URLs return 200; SHA-256 recorded | ✅ | Downloaded exe SHA-256 `ea03809d…cbd0c7` matches API; MSI SHA-256 `1f85f712…4cf6a6c7`; sizes 7,236,282 / 8,925,184 bytes |
| 5 | Smoke test installs, launches, verifies the window, and uninstalls `v0.1.1` | ✅ | `smoke-test-windows.yml` run `53177139468` success in 21s |
| 6 | `sessions/SESSION.md`, `docs/STATE.md`, `docs/HANDOFF`/records updated with tag/commit/asset digest/smoke result; committed/pushed | ✅ | This record + final records commit; `git status` clean after push |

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
- Release evidence: build run `53176092594` success; smoke run `53177139468` success;
  release https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1 ;
  exe SHA-256 `ea03809ddb3da4404a5da7bbe22ac1c73033224e54879e947b18cb5703cbd0c7`;
  MSI SHA-256 `1f85f712486641d52e72f6e0257a1f5aa66cc89bb9c064fe491d6c484cf6a6c7`.

## Final status

Released. `v0.1.1` is published as latest and smoke-tested. S-173 implementation/commit/tag/CI/smoke/records are complete; this is the final records commit and its push completes the release record. Manual GUI onboarding/full-screen/scrollbar visual verification is still recommended beyond the install/launch/uninstall smoke test; the installer is unsigned and `verify:full` remains red from pre-existing debt.