# sessions/RECON.md — S-171: UI-only redesign of first-run profile picker (LandingScreen)

## Session ID and baseline

- Session: S-171
- Baseline commit: `fcb397ad45d9c847b5c19271cc14bb61075ffa61` (S-170 close)
- researchRequired: [R3]

## Files inspected

- sessions/SESSION.md (S-170)
- docs/STATE.md
- docs/DECISIONS.md (index + last entries)
- docs/GAPS.md
- scripts/check-research.mjs
- src/onboarding/screens/LandingScreen.tsx
- src/onboarding/styles/tokens.css
- src/styles/tokens.css
- src/onboarding/App.tsx

## Assumptions

- LandingScreen is the only file in blast radius; onboarding shell/App.tsx already mount it.
- No new dependency needed; reuse existing Tailwind v4 + tokens.
- Info-only restore decision stands (human selected): ghost button toggles explanatory text about manual `ledger.db` replacement; no in-app file picker, no fake restore.

## Risks and fragile areas

- RTL layout at 800x600: ambient blobs and card padding must not overflow.
- `backdrop-filter` may be unsupported in older webview; provide solid fallback via opaque-ish card.
- Reduced-motion: disable blob animations and transitions when `prefers-reduced-motion`.
- Focus rings must remain visible on dark frosted surface.
- File-size/export caps: ≤300 lines, ≤5 exports.

## Proposed blast radius

- Primary: `src/onboarding/screens/LandingScreen.tsx` (rewrite).
- Secondary (read-only): tokens, onboarding App shell.
- No backend, migrations, or config changes. Verification: `npx tsc --noEmit`, visual review, grep for duplicate copy.

## Open questions

- Info-only restore decision: human decided manual `ledger.db` replacement; no in-app picker, no fake restore. Confirmed.
- No browser screenshot tool available in this environment (low/medium): verification relies on code review + tsc, not pixel capture.

## 7. Web Research Performed

| Trigger | Query | Sources | Findings | Decision impact |
|---|---|---|---|---|
| R3 | Apple HIG Materials — glass usage | https://developer.apple.com/design/human-interface-guidelines/materials.md (official, accessed 2027-01-01) | Use glass sparingly; regular variant for text-heavy content; dimming/contrast for clear glass; test accessibility settings | Confirms frosted card as single glass surface over obsidian; keeps body text on solid-ish card; accessibility checks required |

Note: `websearch` returned HTTP 403; `webfetch` was used to retrieve the Apple HIG Materials page.

## Gap Analysis

| # | Gap | Category | Severity | Why it matters | Recommendation | Needs human decision? |
|---|---|---|---|---|---|---|
| 1 | No in-app restore picker; restore is info-only (manual `ledger.db` replacement) | Scope / UX | medium | Users may expect one-click restore; current design only explains manual steps | Keep info-only per human decision; document manual restore steps clearly in toggled panel | yes — human decided info-only |
| 2 | New dependency / restore library not added (none needed) | Build posture | low | Avoids dependency surface; confirms no R1/R6 triggers | Use existing Tailwind + tokens only | no |
| 3 | No browser screenshot tool available in environment | Non-functional / verification | low/medium | Cannot capture pixel-level visual evidence; relies on code review + tsc | Verify via code review, tsc, and manual run on dev machine | no |
| 4 | Pre-existing `verify:full` debt (god-modules 24 files, ESLint, 6 document tests) | Scope realism | high (unrelated) | Full verify cannot go green this session; not caused by this change | Out of scope; do not attempt cleanup here; record in HANDOFF | no |

## 11. Recon self-check

- [x] Baseline commit recorded
- [x] Files inspected listed (paths only)
- [x] Assumptions stated
- [x] Risks/fragile areas stated
- [x] Proposed blast radius stated
- [x] Open questions stated
- [x] Web research performed for applicable triggers (R3)
- [x] Gap Analysis block present with required columns
- [x] No `<...>` or `{{...}}` placeholders remaining


## Final status

- Audit commit: `71cf6bf` (`S-171: audit and verify onboarding landing`).
- Info-only manual restore implemented and documented; D-119 superseded by D-120.
- 800x600: deferred for pixel capture only (layout reasoned; root scrolls, card max 520px/92vw).
- `check-session.mjs` and `check-research.mjs` both OK. `verify:full` not green (pre-existing debt).
