# sessions/HANDOFF.md — S-173

## Objective
Commit/push all S-171/S-172 work, bump the app to `0.1.1`, publish a replacement/latest Windows installer via the existing CI, verify the release assets, and run the Windows install/launch/uninstall smoke test.

## What was actually done (diff summary)
- Pushed S-171/S-172: `77cf279..bc2e974` to `origin/main`.
- Bumped `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` to `0.1.1`; committed as `2f28436` (`S-173: bump to v0.1.1 and prepare Windows release`) and pushed.
- Created/pushed annotated tag `v0.1.1`; CI `build-windows.yml` run `53176092594` succeeded and published non-draft release `v0.1.1` at 2027-01-01T17:59:14Z.
- Added D-123, updated SESSION/RECON/STATE/ROADMAP, and added release evidence to D-123.
- Verified the NSIS download: SHA-256 `ea03809ddb3da4404a5da7bbe22ac1c73033224e54879e947b18cb5703cbd0c7`, 7,236,282 bytes. MSI SHA-256 `1f85f712486641d52e72f6e0257a1f5aa66cc89bb9c064fe491d6c484cf6a6c7`, 8,925,184 bytes.
- Smoke test `53177139468` succeeded in 21s: silent install, launch, window verification, uninstall.
- Release notes added with build commit, asset digests, unsigned/SmartScreen warning, smoke result, and `v0.1.0` history note.

## What was verified
- GitHub Release `v0.1.1` is non-draft and non-prerelease; assets are the 0.1.1 NSIS/MSI.
- `gh run watch 53176092594` → success; `gh run watch 53177139468` → success.
- Download URL 200 and SHA-256 matches the published asset digest.
- `pnpm build` passes at 0.1.1; onboarding suite 37/37; project checks pass.
- `verify:full` remains red from pre-existing god-module/ESLint/cargo debt; it is not the release gate.

## What was not done / deferred
- Manual GUI onboarding/full-screen/scrollbar visual verification in the installed `v0.1.1` app; smoke test covers install/launch/uninstall only.
- Literal overwrite/deletion of `v0.1.0`; it remains as prior history. `v0.1.1` is the replacement/latest.
- Code signing, auto-updater, and pre-existing debt fixes (god-modules/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker).
- Final S-173 records commit/push with the final commit hash.

## New decisions
- D-123: release `v0.1.1` as replacement/latest; keep `v0.1.0` as history; no signing/auto-updater.

## New lessons
None for this release task.

## Open questions
- Does the user require literal replacement/overwrite of the `v0.1.0` asset, or is `v0.1.1` as `/releases/latest` sufficient? Current choice: `v0.1.1` latest, `v0.1.0` retained.
- Should the installer be code-signed/auto-updated in a future release-hardening session?
- Should the pre-existing verify debt be fixed in a separate session?

## Proposed next-session tasks
- Manual GUI retest of profile creation, full-screen, and scrollbars in installed `v0.1.1`.
- Final S-173 records commit/push with the final commit hash.
- If required, literal `v0.1.0` asset replacement or deprecation.
- Code signing/auto-updater and pre-existing debt cleanup as separate work.

## Files the next agent must read first
- `sessions/SESSION.md`, `sessions/RECON.md`, `docs/STATE.md`, `docs/DECISIONS.md` (D-123), `docs/ROADMAP.md`, `docs/MAP.md`.

## Do-not-touch / fragile areas
- Do not move/delete `v0.1.0` or rewrite the `v0.1.1` tag without explicit approval.
- Do not commit build artifacts, `.db`, credentials, or generated installer files.
- Do not add signing/auto-updater dependencies without a separate dependency/security review.
- Preserve the pre-existing `verify:full` debt as out of scope unless explicitly assigned.

## ROADMAP / BACKEND_DATA_PIPELINES re-check
- `docs/ROADMAP.md`: S-173 changelog row added; no scope/date change.
- `docs/BACKEND_DATA_PIPELINES.md`: no backend/data-model/key-flow change; re-checked and no edit needed.