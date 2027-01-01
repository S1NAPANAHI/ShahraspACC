# sessions/SESSION.md — S-171: audit and verify onboarding landing

## Status

Implementation + audit complete. Baseline commit: `fcb397ad45d9c847b5c19271cc14bb61075ffa61`. Recon commit: `c224eb2`. Implementation commit: `50df6be`. Audit commit: `71cf6bf`.

## Objective

Redesign `src/onboarding/screens/LandingScreen.tsx` (first-run profile picker) into a macOS-inspired dark frosted-glass card. UI-only: no backend, no migrations, no new dependencies. Info-only manual restore (ghost button explains manual `ledger.db` replacement; no in-app picker; no fake restore). Keep RTL, 800x600 usable, focus rings, reduced motion, ≤300 lines/≤5 exports per file.

## Constraints / do-not-touch

- UI-only; no backend/migrations/dependencies/other onboarding screens/installer.
- Restore is info-only manual guidance; no fake restore.

## Context files read in order

1. `sessions/SESSION.md`
2. `docs/STATE.md`
3. `docs/MAP.md`
4. `docs/BACKEND_DATA_PIPELINES.md`
5. `docs/DECISIONS.md`
6. `docs/LESSONS.md`
7. `docs/CONVENTIONS.md`
8. `docs/PROJECT.md`
9. `docs/ROADMAP.md`

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | Obsidian `#080A0F` background with amber top-right + indigo bottom-left ambient blobs | ✅ | `tokens.css` landing vars + CSS grep `background-image` |
| 2 | Frosted card: `rgba(20,22,29,0.72)`, 1px `rgba(255,255,255,0.09)` border, 24px radius, 36/32 padding, `backdrop-filter: blur(24px) saturate(160%)`, deep shadow | ✅ | tokens + visual code review |
| 3 | Brand badge + Latin `SHAHRASP` + `v1.0.0` | ✅ | LandingScreen.tsx |
| 4 | H1 `انتخاب پروفایل`; subtitle `برای شروع کار، یک پروفایل را انتخاب کنید یا پروفایل جدیدی بسازید.` | ✅ | LandingScreen.tsx / tests |
| 5 | Inset empty panel with icon, `هنوز پروفایلی ثبت نشده است`, `اولین پروفایل خود را برای مدیریت حساب‌ها و اسناد مالی ایجاد کنید.` | ✅ | LandingScreen.tsx / tests |
| 6 | Full-width amber CTA `ایجاد پروفایل جدید` with `+` in a form submit; ghost `بازیابی از فایل پشتیبان` toggles manual-restore info | ✅ | tests (8 pass) |
| 7 | Footer `داده‌ها فقط روی این دستگاه ذخیره می‌شوند • نسخه 1.0.0` | ✅ | LandingScreen.tsx |
| 8 | Profile rows with avatar/name/template+currency/left chevron when profiles exist | ✅ | LandingScreen.tsx |
| 9 | Old `پروفایل خود را بسازید` heading and all duplicate copy removed | ✅ | grep |
| 10 | RTL, focus rings, reduced motion honored | ✅ | reasoned, not browser-captured (no browser tool) |
| 11 | ≤300 lines and ≤5 exports in `LandingScreen.tsx` | ✅ | wc (249 lines, 1 export) |
| 12 | `npx tsc --noEmit` green | ✅ | command output clean |
| 13 | 8 landing tests pass after copy fix | ✅ | vitest 8/8 |
| 14 | `npm run verify:full` not green due to pre-existing god-module/ESLint debt and 6 unrelated cargo test failures — not caused by S-171 | ❌ | pre-existing debt |
| 15 | D-119 appended (superseded by D-120) and SESSION/RECON/STATE/HANDOFF updated | ✅ | docs |

## Notes

- Copy fix: English "deferred" → Persian "در دسترس نیست"; test assertion updated accordingly.
- No browser/pixel tool was available; RTL/focus/reduced-motion/layout reasoned from code.
- Pre-existing verify debt: god-module/ESLint + 6 unrelated cargo test failures (not caused by S-171).
- 800x600 layout: ⏭ deferred for pixel capture only (layout reasoned; root scrolls, card max 520px/92vw).
