# sessions/HANDOFF.md — S-171

## Objective
Redesign LandingScreen into dark frosted-glass card; UI-only; info-only manual restore.

## What was actually done (diff summary)
- S-171 audit commit: `71cf6bf` (audit and verify onboarding landing).
- Copy fix in `src/onboarding/screens/LandingScreen.tsx`: replaced English "deferred" with Persian "در دسترس نیست".
- Updated assertion in `src/onboarding/LandingScreen.test.tsx`: `/deferred/i` → `/در دسترس نیست/`.
- Prettier applied to the two touched TS/TSX files only.
- Docs: SESSION.md, RECON.md, DECISIONS.md (D-119), STATE.md, HANDOFF.md.

## What was verified
- `npx tsc --noEmit` — clean.
- `pnpm build` — succeeds.
- `pnpm vitest run src/onboarding/LandingScreen.test.tsx` — 8/8 pass.
- `node scripts/check-god-modules.mjs` — 24 violations, none in LandingScreen.tsx/test/tokens.css.
- `node scripts/check-layers.mjs` — OK; `check-modules.mjs` — OK; `check-session.mjs` — pre-existing initial-commit failure; `check-research.mjs` — OK.
- `npm run verify:full` — stops at pre-existing god-module/ESLint/cargo debt (not green).
- CSS grep: landing gradients use `background-image`, not `background-color`.

## What was not done / deferred
- In-app file picker / dependency (follow-up: Tauri dialog plugin + restart-aware restore).
- No browser/pixel capture (800x600 reasoned, not observed).
- Pre-existing verify debt (god-modules, ESLint, 6 cargo test failures) untouched; `npm run verify:full` not green.

## New decisions
- D-119 (superseded by D-120); D-120 appended.

## New lessons
None.

## Open questions
- Restore picker follow-up scope; nothing blocking.

## Proposed next-session tasks
- Tauri dialog plugin + restart-aware restore picker.
- S-170 clean-VM validation.
- S-157 pages.

## Files the next agent must read first
- `docs/STATE.md`, `docs/MAP.md`, `docs/DECISIONS.md`, `sessions/SESSION.md`, `sessions/HANDOFF.md`.

## Do-not-touch / fragile areas
- `src/styles/tokens.css` landing tokens; `LandingScreen.tsx` ≤300 lines/≤5 exports.

## ROADMAP / BACKEND_DATA_PIPELINES re-check
No edits needed; UI change does not alter data flow or roadmap scope.
