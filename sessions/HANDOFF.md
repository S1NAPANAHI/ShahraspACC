# sessions/HANDOFF.md — S-172

## Objective
Stop profile creation from rendering `undefined` when Tauri rejects with a non-`Error` payload; surface the real backend message and recover a duplicate username/SQLite raw constraint (including a lost IPC response). Add a full-screen toggle to the shell/onboarding landing. Remove the two vertical visual scroll bars while keeping wheel/keyboard scrolling.

Implementation commit: `1c839ea` (`S-172: fix profile error display, add full-screen toggle, remove scrollbars`).

## What was actually done (diff summary)
- Added `src/onboarding/utils/errors.ts`: `getErrorMessage` handles `null`/`undefined`, `Error`, `{ code, message }`/object `message`/`error`/`detail`/`reason`, plain strings, and JSON strings; `isDuplicateUsernameError` uses precise friendly + exact SQLite `UNIQUE constraint failed: users.username` patterns.
- Updated `useCreateProfile.ts` to re-export/use the helpers and recover duplicates from friendly or raw SQLite text; lost IPC responses resolve via `listProfiles(false)` without creating a new profile.
- Updated `CreateProfileScreen.tsx` to log the full original rejection and show `خطا در ایجاد پروفایل: ` plus `getErrorMessage(error)`; updated `App.tsx`, `ForgotPasswordModal.tsx`, `ResetPasswordModal.tsx` to the shared helper.
- Added `FullscreenToggle.tsx` (dynamic `@tauri-apps/api/window`, hidden outside Tauri, localized labels, `aria-pressed`) and wired it into `TopBar.tsx` and `LandingScreen.tsx`.
- Changed `LandingScreen.tsx`, `CreateProfileScreen.tsx`, and `ProfileLoginScreen.tsx` roots to `h-[100dvh]` with internal `overflow-y-auto`.
- Updated `src/index.css`: hidden WebKit/native scrollbars; `html,body { overflow:hidden }`; `[data-workspace]`/`>div` `100dvh`, `min-height:0`; `main`/onboarding roots `overflow-y:auto`; onboarding root scrollbar hiding.
- Tests: `errors.test.ts` 9/9, `FullscreenToggle.test.tsx` 2/2, `useCreateProfile.test.ts` 9/9, `CreateProfileScreen.test.tsx` 4/4, `LandingScreen.test.tsx` 8/8.
- Docs: S-172 SESSION/RECON/STATE/HANDOFF, D-121/D-122, L-035, targeted MAP/ROADMAP updates.
- S-171 copy fact: `LandingScreen.tsx:240` already says `فعلاً در دسترس نیست`; the prior “English `deferred`” note was stale.

## What was verified
- `pnpm vitest run src/onboarding` — 7 files / 37 tests passed.
- `pnpm build` — passes; chunk-size warning only; built CSS grep confirms `[data-workspace]>div{...min-height:0}`, `overflow-y:auto`, `scrollbar-width:none`; fullscreen `window-*.js` chunk emitted.
- `pnpm vitest run` — 14 failed / 145 passed (159) across 5 unrelated files; baseline `586f83c` same 5 files: 14 failed / 13 passed (27), identical failures.
- `npm run verify:full` — stops at `check:god-modules`: 24 pre-existing violations, none in S-172 files.
- Individual checks green: `check:doc-freshness`, `check:research`, `check:session`.
- `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test` — 478 passed / 6 pre-existing document-numbering failures; fmt/clippy exit 0 with pre-existing test warnings.
- No Windows/installed-app GUI capture; no browser/Tauri visual capture.

## What was not done / deferred
- Windows rebuild/repack and installed-app retest (profile creation, full-screen, scrollbars) — Linux environment.
- Actual Tauri rejection object/string behind the original `undefined`; root cause unconfirmed.
- Pre-existing `verify:full` debt (god-modules/ESLint), 6 cargo document failures, 14 full-suite failures; S-170 clean-VM; S-157 pages; deferred Tauri dialog restore picker.
- No new backend/migration/command/dependency changes.

## New decisions
- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.

## New lessons
- L-035: never cast unknown Tauri/IPC errors to `Error`; centralize a tested extractor.

## Open questions
- If profile creation still fails, provide the full Tauri rejection object/string and whether a profile row was committed.
- Should the Windows rebuild/repack happen on a Windows machine or CI, and who signs the installer?
- Should the pre-existing god-module/ESLint and full-suite failures be fixed in a separate session?

## Proposed next-session tasks
- S-172 final commit/record update with hashes.
- Windows rebuild/repack and installed-app retest (profile creation, full-screen, scrollbars).
- Capture/confirm the original profile-creation rejection if it recurs.
- S-170 clean-VM; S-157 pages; restore picker; pre-existing verify debt fixes.

## Files the next agent must read first
- `sessions/SESSION.md`, `sessions/RECON.md`, `docs/STATE.md`, `docs/MAP.md`, `docs/DECISIONS.md`, `docs/LESSONS.md`, `docs/ROADMAP.md`.

## Do-not-touch / fragile areas
- Global scrollbar hiding relies on every app surface having an internal `overflow-y:auto` container; a future body-scroll surface must add one.
- `useCreateProfile.ts` must stay ≤5 exports; new modules ≤300 lines/≤5 exports.
- Do not reintroduce `(error as Error).message` at active onboarding IPC boundaries; `isDuplicateUsernameError` stays precise to avoid false positives.
- `FullscreenToggle` is Tauri-only and dynamically imports the window API; do not make it a static dependency of the initial bundle.

## ROADMAP / BACKEND_DATA_PIPELINES re-check
- `docs/ROADMAP.md`: S-172 note added to the Phase 2 onboarding row and a changelog row; no scope/date change.
- `docs/BACKEND_DATA_PIPELINES.md`: no backend/data-model/key-flow change; re-checked the onboarding flow rows and they remain accurate. No edit needed.