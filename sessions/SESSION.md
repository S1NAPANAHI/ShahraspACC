# sessions/SESSION.md — S-172: profile creation error UX, full-screen control, and scrollbar cleanup

## Status

Implementation + verification complete. S-172 is committed as `1c839ea`
(`S-172: fix profile error display, add full-screen toggle, remove scrollbars`). Installed-app GUI and Windows rebuild are pending because this
environment is Linux. `npm run verify:full` stops at 24 pre-existing god-module
violations (none in S-172 files); the remaining checks are green. Baseline commit:
`586f83c` (S-171 close).

## Objective

- Stop profile creation from rendering `undefined` when Tauri rejects with a
  non-`Error` payload; surface the real backend message and recover a duplicate
  username/SQLite raw constraint (including a lost IPC response).
- Add a full-screen toggle to the app shell and onboarding landing.
- Remove the two vertical visual scroll bars while keeping wheel/keyboard scrolling.

## Constraints / do-not-touch

- UI/frontend only. No backend, migration, command registration, or new dependency.
- Do not fix unrelated product/e2e/metrics failures or pre-existing god modules.
- Do not reintroduce `(error as Error).message` at an active IPC boundary.
- Keep `useCreateProfile.ts` at ≤5 exports and every new module ≤300 lines/≤5 exports.

## Context files read in order

1. `sessions/SESSION.md` (S-171 record)
2. `docs/STATE.md`
3. `sessions/RECON.md` (S-172)
4. `docs/MAP.md` (targeted L1/L2/L4 rows)
5. `docs/BACKEND_DATA_PIPELINES.md` (targeted onboarding rows)
6. `docs/DECISIONS.md` (index + last entries)
7. `docs/LESSONS.md` (index + relevant entries)
8. `docs/CONVENTIONS.md`
9. `docs/PROJECT.md`
10. `docs/ROADMAP.md` (onboarding row + changelog)
11. `docs/GAPS.md` (output format)
12. `src/onboarding/**`, `src/components/shell/TopBar.tsx`, `src/index.css`,
    `src/components/ui/FullscreenToggle.tsx`, `src-tauri/src/commands/onboarding.rs`,
    `src-tauri/src/error.rs`, `src-tauri/src/lib.rs`, `src-tauri/tauri.conf.json`

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | Profile creation failure never renders `undefined`; shared extractor handles `Error`, `{code,message}`, plain string, JSON string, and unknown | ✅ | `errors.test.ts` 9/9; `CreateProfileScreen.test.tsx` plain-string case shows the real message and not `undefined` |
| 2 | Duplicate username recovered from friendly message and SQLite raw constraint; lost response does not duplicate; unrelated `users.username` reference is not a duplicate | ✅ | `useCreateProfile.test.ts` 9/9; `CreateProfileScreen.test.tsx` lost-response/duplicate cases; false-positive test added |
| 3 | Full-screen toggle in `TopBar` and `LandingScreen`, dynamic Tauri window API, hidden outside Tauri, `aria-pressed`/localized labels | ✅ | `FullscreenToggle.test.tsx` 2/2; build emits a separate `window-*.js` chunk; not Tauri-installed/browser-captured |
| 4 | No visual vertical scroll bars; wheel/keyboard scrolling preserved | ✅ | `src/index.css` global hide rules + internal `main`/onboarding scrollers; built CSS grep confirms `[data-workspace]>div{...min-height:0}`, `overflow-y:auto`, `scrollbar-width:none`; not browser-captured |
| 5 | Shared error helper used by `CreateProfileScreen`, `App`, and both password modals | ✅ | Diffs; `tsc`/build clean; grep finds no remaining active `(error as Error).message` casts |
| 6 | `pnpm build` / `tsc --noEmit` green | ✅ | `pnpm build` succeeds (chunk-size warning only); onboarding suite runs through the build |
| 7 | Onboarding frontend suite green | ✅ | `pnpm vitest run src/onboarding` — 7 files / 37 tests passed |
| 8 | No new frontend failures; full-suite failures proven pre-existing | ✅ | Full suite 14 failed/145 passed in 5 unrelated files; same 5 files at baseline `586f83c` produce the same 14 failures / 13 passed |
| 9 | `npm run verify:full` green | ⚠️ blocked by pre-existing debt | Stops at `check:god-modules`: 24 pre-existing violations (none in S-172 files). Remaining individual checks green: doc freshness, research, session, cargo fmt, cargo clippy, cargo test 478/6 pre-existing document failures, build |
| 10 | Windows rebuild/repack and installed-app retest | ⏭ deferred | Linux environment; source build green; installed GUI/full-screen/scrollbar visual check pending |
| 11 | S-172 RECON/SESSION/STATE/HANDOFF/DECISIONS/MAP/ROADMAP records and commit | ⚠️ records present; final commit pending | This document, `sessions/RECON.md`, `docs/STATE.md`, `sessions/HANDOFF.md`, D-121/D-122, L-035, targeted MAP/ROADMAP updates; `check:doc-freshness`/`check:research`/`check:session` pass |

## Notes

- The actual Tauri rejection object/string behind the original `undefined` was not
  captured. The fix guarantees the real message is now displayed/logged and that a
  duplicate or lost response recovers without duplicating the profile. If the failure
  persists, the full error is now visible; capture it and send it back.
- S-171's restore-panel copy is already Persian (`فعلاً در دسترس نیست`); the
  "English deferred" note in the handoff summary was stale.
- The global `html, body { overflow: hidden }` is safe only because every app surface
  has an internal scroll container (`main` or onboarding root). A future surface that
  relies on body scroll must add its own scroller.
- Full-screen and scrollbar visual verification still needs a Windows/Tauri run or
  browser capture; the built CSS and component tests are the current evidence.
- `pnpm lint` separately fails because `eslint-plugin-react` is not installed (pre-existing
  environment/dependency gap); `npm run verify:full` does not run `pnpm lint`.

## Final status

- S-172 implementation and verification complete; implementation commit `1c839ea`.
- Onboarding suite 37/37; build green; targeted checks green.
- `npm run verify:full` not green due pre-existing god-module debt; not caused by S-172.
- Installed-app GUI and Windows rebuild deferred; actual profile-creation root cause
  still unconfirmed but the user now sees the real error and duplicates recover.