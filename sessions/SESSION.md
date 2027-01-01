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