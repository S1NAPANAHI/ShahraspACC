# docs/STATE.md

## Current phase
S-171 audit/docs complete. Implementation commit `50df6be6865b181b1fe5621b9e2cc934abaf4fa2`; audit commit pending.

## Active work
Complete. LandingScreen redesigned (UI-only). Info-only manual restore.

## Blockers
- Pre-existing `verify:full` debt: god-module/ESLint; 6 unrelated cargo test failures.
- No local Windows clean-VM for S-170.

## Last known green
Targeted checks green (tsc, build, 8 landing tests, layers/modules/research). Full verify not green (pre-existing debt).

## Test notes
- 8 new landing tests pass.
- Cargo: 478 passed / 6 pre-existing failures.

## S-171 files
- `src/onboarding/screens/LandingScreen.tsx`
- `src/onboarding/LandingScreen.test.tsx`
- `src/styles/tokens.css`
- docs/session artifacts

## Pending
- Restore picker/dependency (Tauri dialog plugin + restart).
- S-170 clean-VM.
- S-157 pages.

## New decisions
- D-119.

## Palette
Landing obsidian/glass/amber/text tokens added in `src/styles/tokens.css`.
