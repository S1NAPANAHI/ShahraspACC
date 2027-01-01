# sessions/SESSION.md — S-171: UI-only redesign of first-run profile picker (LandingScreen)

## Status

Recon and plan complete; implementation pending. Baseline commit: `fcb397ad45d9c847b5c19271cc14bb61075ffa61` (S-170 close). No source code modified this session yet. researchRequired: [R3]

## Objective

Redesign `src/onboarding/screens/LandingScreen.tsx` (first-run profile picker) into a macOS-inspired dark frosted-glass card. UI-only: no backend, no migrations, no new dependencies. Info-only manual restore (ghost button explains manual `ledger.db` replacement; no in-app picker; no fake restore). Keep RTL, 800x600 usable, focus rings, reduced motion, ≤300 lines/≤5 exports per file.

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | Obsidian `#080A0F` background with amber top-right + indigo bottom-left ambient blobs | ⏳ pending | visual review |
| 2 | Frosted card: `rgba(20,22,29,0.72)`, 1px `rgba(255,255,255,0.09)` border, 24px radius, 36/32 padding, `backdrop-filter: blur(24px) saturate(160%)`, deep shadow | ⏳ pending | visual review |
| 3 | Brand badge + Latin `SHAHRASP` + `v1.0.0` | ⏳ pending | visual review |
| 4 | H1 `انتخاب پروفایل`; subtitle `برای شروع کار، یک پروفایل را انتخاب کنید یا پروفایل جدیدی بسازید.` | ⏳ pending | visual review |
| 5 | Inset empty panel (`rgba(255,255,255,0.035)`, 16px radius, 20px padding) with icon, `هنوز پروفایلی ثبت نشده است`, `اولین پروفایل خود را برای مدیریت حساب‌ها و اسناد مالی ایجاد کنید.` | ⏳ pending | visual review |
| 6 | Full-width amber CTA `ایجاد پروفایل جدید` with `+` in a form submit; ghost `بازیابی از فایل پشتیبان` toggles manual-restore info | ⏳ pending | visual review |
| 7 | Footer `داده‌ها فقط روی این دستگاه ذخیره می‌شوند • نسخه 1.0.0` | ⏳ pending | visual review |
| 8 | Profile rows with avatar/name/template+currency/left chevron when profiles exist | ⏳ pending | visual review |
| 9 | Old `پروفایل خود را بسازید` heading and all duplicate copy removed | ⏳ pending | grep |
| 10 | RTL, 800x600 usable, focus rings, reduced motion honored | ⏳ pending | visual/a11y review |
| 11 | ≤300 lines and ≤5 exports in `LandingScreen.tsx` | ⏳ pending | wc / grep |
| 12 | `npx tsc --noEmit` green | ⏳ pending | command output |

## Constraints / do-not-touch

- `src/onboarding/screens/LandingScreen.tsx` only (UI). No backend, migrations, dependencies.
- Do not modify other onboarding screens, `src/main.tsx`, or app UI.
- No in-app restore picker; info-only manual restore (manual `ledger.db` replacement).
- No new dependencies (R1/R6 not triggered).

## Context files (read, in order)

1. `docs/STATE.md`, `docs/MAP.md`, `docs/DECISIONS.md`, `docs/CONVENTIONS.md`, `docs/GAPS.md`
2. `src/onboarding/screens/LandingScreen.tsx`, `src/onboarding/styles/tokens.css`
3. `src/styles/tokens.css`, `src/onboarding/App.tsx`

## Notes

- Research trigger R3 (architectural pattern decision) fired: Apple HIG Materials glass guidance.
- `researchRequired: [R3]` recorded per `scripts/check-research.mjs` frontmatter check.
- Pre-existing `verify:full` debt (god-modules, ESLint, 6 document tests) is unrelated and not in scope.
