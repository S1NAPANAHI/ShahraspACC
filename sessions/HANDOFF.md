# sessions/HANDOFF.md — S-176

## Objective

Fix the `set_profile_modules` missing `input` envelope, audit/fix related struct-param IPC commands, harden `ModuleTogglesSection`, verify/commit/push, and update records.

## What was actually done (diff summary)

- Committed/pushed `cdd1f41` (`S-176: fix set_profile_modules input envelope and audit struct-param IPC`): 13 files, 461 insertions/73 deletions; new `src/lib/ipc/invokeStruct.ts`, `src/lib/ipc/structArgs.test.ts`, and `src/components/settings/ModuleTogglesSection.test.tsx`.
- Fixed `src/lib/ipc/profile.ts`, `onboarding-auth.ts`, `fiscalPeriod.ts`, `notifications.ts`, `document_numbering.ts`, `persian.ts`, and `rialToman.ts` to use the Tauri-generated struct envelope (`input` or `params`).
- Rewrote `src/components/settings/ModuleTogglesSection.tsx` with auto-save/coalesce/refresh/rollback, a clean Persian error, raw console logging, and no dead Save button.
- Hardened `src/lib/mock/handlers.ts` so `set_profile_modules` rejects a flat payload.
- Updated `src/lib/ipc/document_numbering.test.ts` for nested `{ input }` payloads; added contract tests for the audited commands.
- Records: `sessions/SESSION.md`, `docs/STATE.md`, `docs/MAP.md` header, `docs/LESSONS.md` (L-037), `docs/DECISIONS.md` (D-126), `docs/ROADMAP.md` (S-176 change-log row), and this handoff.

## What was verified

- Targeted: `structArgs.test.ts` 6/6, `document_numbering.test.ts` 3/3, `ModuleTogglesSection.test.tsx` 3/3 — 12/12.
- Full `pnpm vitest run`: 158 passed / 14 failed (172), same 5 files and same 14 failures as the S-174 baseline; no new failures.
- `pnpm exec tsc --noEmit` clean; `pnpm build` passes (chunk-size warning only).
- `check:layers`, `check:modules`, and `check:session` pass; `check:god-modules` reports 24 pre-existing violations, including `src/lib/mock/handlers.ts` at 323 lines (pre-existing over-limit; no new violation).
- `git diff --check` clean; implementation commit `cdd1f41` pushed to `origin/main`.
- `npm run verify:full` remains red from pre-existing god-module/ESLint/cargo debt; `pnpm lint` remains blocked by missing `eslint-plugin-react`.

## What was not done / deferred

- Manual GUI retest of module toggling in the built app; no local Windows/Tauri GUI.
- Pre-existing debt cleanup: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.
- No release/version bump. If the S-176 fix should ship, a separate `0.1.3` release decision is required.
- Records commit: this S-176 records update (including HANDOFF/STATE/MAP/LESSONS/DECISIONS/ROADMAP).

## New decisions

- D-126: Use a shared struct-envelope IPC helper and audit every struct-param command; strict mock/tests; no backend/migration/dependency/version bump.

## New lessons

- L-037: Struct-parameter commands need an `input`/`params` envelope — audit every invoke wrapper after a schema change.

## Open questions

- Should the S-176 fix be released as `v0.1.3`, or remain a main-only fix until the next release?
- Should the manual GUI retest be done before any release?
- Should the pre-existing god-module/ESLint/full-suite debt be fixed in a separate session?

## Proposed next-session tasks

- Manual GUI retest of module toggling in the built app.
- If shipping, bump to `0.1.3`, commit/push, tag, CI/smoke, and update records; keep `v0.1.2` history.
- Clean up pre-existing debt / god modules only if explicitly assigned.
- Review any future Rust struct command for an invoke wrapper before merging.

## Files the next agent must read first

- `sessions/SESSION.md` (S-176 section), `docs/STATE.md`, `docs/MAP.md` header, `docs/DECISIONS.md` (D-126), `docs/LESSONS.md` (L-037), `docs/ROADMAP.md` (S-176 row).
- `src/lib/ipc/invokeStruct.ts`, `src/lib/ipc/profile.ts`, `src/lib/ipc/onboarding-auth.ts`, `src/lib/ipc/fiscalPeriod.ts`, `src/lib/ipc/notifications.ts`, `src/lib/ipc/document_numbering.ts`, `src/lib/ipc/persian.ts`, `src/lib/ipc/rialToman.ts`, `src/lib/mock/handlers.ts`, `src/components/settings/ModuleTogglesSection.tsx`.

## Do-not-touch / fragile areas

- Do not rewrite `v0.1.1`/`v0.1.2` tags/releases without explicit approval.
- Do not commit build artifacts, `.db`, credentials, or generated installer files.
- Do not add dependencies, backend/migration changes, signing, or auto-updater changes without a separate review.
- Preserve pre-existing `verify:full` debt as out of scope unless explicitly assigned.
- `src/lib/mock/handlers.ts` is a pre-existing god module (323 lines); avoid adding more logic there.

## ROADMAP / BACKEND_DATA_PIPELINES re-check

- `docs/ROADMAP.md`: S-176 change-log row added; no scope/date change.
- `docs/BACKEND_DATA_PIPELINES.md`: no backend/schema/key-flow change; re-checked and no edit needed.