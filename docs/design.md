Title: Ledger Front-End Design System
Last updated: 2026-12-06 · session ui-design · commit b548bf5

## Purpose

Single source of truth for the Ledger front end: the complete visual language, token system, component contract, RTL/Persian rules, and layout patterns that every front-end agent must follow in every session.

## Scope

**Covered:** design principles, three-tier token hierarchy, color system, typography, spacing, radius/shadow/motion, RTL rules, Persian typography rules, forms and inputs, component specifications, layout patterns, accessibility, performance budgets, update process.

**Out of scope:** brand identity (logo, illustration), pixel-perfect mockups, back-end domain/model decisions, desktop app packaging (Tauri config), content/copy beyond typography rules.

## 1. Design Principles

- **The numbers are the interface** — chrome exists to frame figures, not compete with them. Data surfaces are neutral; accent is reserved for interaction state.
- **Restraint is the aesthetic** — one accent color per view (#1A56DB blue), no gradients, no glow, no decorative motion on data surfaces.
- **Motion must justify itself** — every animation answers "why does this move?": spatial consistency, state indication, explanation, feedback, or avoiding jarring change. Nothing moves for delight alone.
- **The layout is a grid, not a vibe** — 8px base grid, deliberate spacing layers (gutter → container → component → token).
- **Two typefaces, three sizes, three weights** — hierarchy from contrast within a small, fixed set (Vazirmatn variable + mono fallback; body-lg/body/body-sm; regular/medium/semibold/bold).
- **Density is a first-class responsive dimension** — re-rank content, don't just reflow. Mobile shows fewer columns and shorter rationale; desktop adds density where the accounting model demands it.
- **Own the code** — copy-paste component source (shadcn model), no black-box dependencies. Every component lives in `src/components/ui/` or `src/components/shell/` with source agents can read and edit.
- **Accounting model wins** — when design and accounting model conflict, the model wins: double-entry integrity, immutability, reversal not deletion, integer minor-unit money.

## 2. Token Hierarchy (Three Tiers)

**Tier 1 — Primitive tokens** (raw values): colors (`--color-primary-500`, `--color-neutral-600`), spacing (`--space-4`), typography (`--text-body`, `--leading-normal`), radius (`--radius-md`), shadow (`--shadow-2`), motion (`--ease-standard`, `--duration-normal`). Defined once in `src/styles/tokens.css`. Never referenced directly by components.

**Tier 2 — Semantic tokens** (usage-mapped): `--color-bg`, `--color-surface`, `--color-surface-alt`, `--color-border`, `--color-border-strong`, `--color-text-primary`, `--color-text-secondary`, `--color-text-muted`, `--color-text-inverse`, `--color-text-link`, `--color-focus-ring`, `--color-hover-tint`, `--color-selected-bg`, `--color-selected-border`. Components reference these only.

**Tier 3 — Component tokens** (component-specific): `--color-button-bg`, `--radius-button`, `--height-input`, etc. Derived from tier 2; scoped to a component file.

Rule: primitives → semantic → component. A component may not reference a primitive token directly.

## 3. Color System

Persian-first. Primary is blue (#1A56DB). **Green is never a primary or brand color** (Persian cultural context — green carries religious/political associations). Green is reserved for success states only.

> **Workspace addendum (S-034, D-048):** the post-login workspace is dark-only charcoal and redefines the primary scale to a brass/gold ramp **inside the workspace scope only** (`:root:has([data-workspace])` in `tokens.css`). The table below remains the `:root` (entry-window) truth; workspace components see gold primaries automatically through the same token names. The green rule is unchanged — gold, not green, is the workspace accent.

> **Workspace addendum (S-035, D-049):** full visual revision after owner review («IT'S IS NOT MUCH BETTER TO BE HONEST» — repaint without layout change, grain/blur invisible, gold overused). Primary is now **solid copper #C27A3A** (buttons, active nav, hero cash card, focus, chart line) with **deep teal #2F6F6A** as the secondary accent (secondary buttons/charts); surface hierarchy is charcoal + neutral grey, **no glow, no grain, no glass** in workspace chrome. Brand lives in the full-height sidebar; TopBar is a slim solid title bar. Dashboard leads with a solid-copper hero cash card. Copper + teal chosen over copper+ivory and disciplined-gold+slate. D-048's gold identity is superseded; its scope mechanics (colon-scope, entry freeze) stand.

| Tier          | Token                                      | Value                              | Usage                                                             |
| ------------- | ------------------------------------------ | ---------------------------------- | ----------------------------------------------------------------- |
| Primary       | `--color-primary-500`                      | #1A56DB                            | Buttons (primary), focus ring base, selected state, progress fill |
| Primary scale | `--color-primary-50`…`--color-primary-900` | #EEF3FF … #061538                  | Hover tints, selected backgrounds, emphasis                       |
| Neutral       | `--color-neutral-0`…`--color-neutral-900`  | #FFFFFF … #0F172A                  | Surfaces, borders, text hierarchy                                 |
| Success       | `--color-success-500`                      | #0E9F6E                            | Success states, credit amounts                                    |
| Warning       | `--color-warning-500`                      | #F59E0B                            | Warning states                                                    |
| Danger        | `--color-danger-500`                       | #E02424                            | Danger states, debit amounts, destructive actions                 |
| Info          | `--color-info-500`                         | #3B82F6                            | Informational states                                              |
| Surface       | `--color-bg`                               | var(--color-neutral-50) (#F8FAFC)  | Page background                                                   |
| Surface       | `--color-surface`                          | var(--color-neutral-0) (#FFFFFF)   | Cards, sheets, dialogs                                            |
| Surface       | `--color-surface-alt`                      | var(--color-neutral-100) (#F1F5F9) | Subtle section backgrounds                                        |
| Border        | `--color-border`                           | var(--color-neutral-200) (#E2E8F0) | Input borders, dividers, card borders                             |
| Border        | `--color-border-strong`                    | var(--color-neutral-300) (#CBD5E1) | Section separators, strong input borders                          |
| Text          | `--color-text-primary`                     | var(--color-neutral-900) (#0F172A) | Headlines, body, labels                                           |
| Text          | `--color-text-secondary`                   | var(--color-neutral-600) (#475569) | Helper text, captions, secondary labels                           |
| Text          | `--color-text-muted`                       | var(--color-neutral-500) (#64748B) | Captions ≥ 14px only, metadata                                    |
| Text          | `--color-text-inverse`                     | var(--color-neutral-0) (#FFFFFF)   | Text on primary/dark backgrounds                                  |
| Text          | `--color-text-link`                        | var(--color-primary-500) (#1A56DB) | Links, tertiary actions                                           |
| Interactive   | `--color-focus-ring`                       | var(--color-primary-400) (#4A77F5) | Focus ring, selected border                                       |
| Interactive   | `--color-hover-tint`                       | var(--color-primary-50) (#EEF3FF)  | Hover backgrounds                                                 |
| Interactive   | `--color-selected-bg`                      | var(--color-primary-50) (#EEF3FF)  | Selected option card background                                   |
| Interactive   | `--color-selected-border`                  | var(--color-primary-500) (#1A56DB) | Selected option card border                                       |

**Contrast commitments (WCAG AA minimum, AAA where feasible):**

| Pair                                            | Ratio  | Pass |
| ----------------------------------------------- | ------ | ---- |
| `--color-text-primary` on `--color-surface`     | 16.1:1 | AAA  |
| `--color-text-secondary` on `--color-surface`   | 6.4:1  | AA   |
| `--color-text-inverse` on `--color-primary-500` | 5.9:1  | AA   |
| `--color-danger-700` on `--color-danger-50`     | 6.1:1  | AA   |
| `--color-success-700` on `--color-success-50`   | 7.2:1  | AAA  |

Never place `--color-text-muted` on `--color-surface-alt` (4.3:1, fails AA for body text). Muted text is for captions ≥ 14px only.

Credit amounts render with `--color-success-700`; debit amounts with `--color-danger-700`. Color is never the only indicator of debit/credit state (use `بدهکار`/`بستانکار` labels or signs).

## 4. Typography

**Font:** Vazirmatn variable (wght 100–900), self-hosted via `@fontsource-variable/vazirmatn`.

**Stack:** `'Vazirmatn Variable', 'Vazirmatn', 'IRANSansX', 'Tahoma', 'Segoe UI', system-ui, sans-serif`

**Mono stack:** `'Vazirmatn Variable', 'Vazirmatn', 'JetBrains Mono', 'Consolas', monospace` (license key input only).

**Scale:**

| Token            | Size | Usage                                     |
| ---------------- | ---- | ----------------------------------------- |
| `--text-display` | 32px | Landing headline, result headline         |
| `--text-h1`      | 26px | Page headings                             |
| `--text-h2`      | 22px | Section headings, questionnaire questions |
| `--text-h3`      | 18px | Card headings                             |
| `--text-body-lg` | 16px | Body (large)                              |
| `--text-body`    | 15px | Base body                                 |
| `--text-body-sm` | 14px | Helper text, captions                     |
| `--text-caption` | 13px | Metadata, footnotes                       |
| `--text-micro`   | 12px | Fine print                                |

Responsive: at ≥ 768px, `--text-display` → 40px, `--text-h1` → 32px. No scale change below 375px.

**Line height:** tight 1.35 (display/headings), normal 1.75 (body), loose 1.9 (dense reading). Body line-height must be ≥ 1.75.

**Weights:** regular 400, medium 500, semibold 600, bold 700.

**Persian rules (absolute):**

- No `letter-spacing` on Persian text (breaks cursive joining).
- No `text-transform: uppercase` (Persian has no case).
- `word-spacing: 0.03em` on Persian body text.
- `font-variant-numeric: tabular-nums` for money, quantities, dates, statistics (mono or proportional font with tabular figures).
- Persian digits `۰۱۲۳۴۵۶۷۸۹` in display text; Latin digits in typed inputs. Never mix in one visual string.

## 5. Spacing (8px Base Grid)

| Token        | Value |
| ------------ | ----- |
| `--space-1`  | 4px   |
| `--space-2`  | 8px   |
| `--space-3`  | 12px  |
| `--space-4`  | 16px  |
| `--space-5`  | 20px  |
| `--space-6`  | 24px  |
| `--space-8`  | 32px  |
| `--space-10` | 40px  |
| `--space-12` | 48px  |
| `--space-16` | 64px  |
| `--space-20` | 80px  |

Gutters: `--gutter-mobile: 16px`, `--gutter-tablet: 24px`, `--gutter-desktop: 32px`.

Content max-width: `--content-max-width: 560px` (questionnaire, forms); `--content-max-width-wide: 960px` (result screen, app shell).

Questionnaire content is constrained to `--content-max-width` and centered; do not stretch across a 1440px screen.

## 6. Radius, Shadows, Motion

**Radius:**

| Token           | Value  | Usage                |
| --------------- | ------ | -------------------- |
| `--radius-xs`   | 4px    | Inputs, chips        |
| `--radius-sm`   | 8px    | Buttons, cards       |
| `--radius-md`   | 12px   | Option cards, modals |
| `--radius-lg`   | 16px   | Hero cards           |
| `--radius-full` | 9999px | Pills, avatars       |

Cards and option cards use `--radius-md`. Buttons use `--radius-sm`. Never `0` — sharp corners read as cheap.

**Shadows** (symmetric vertical offsets only — no directional shadows):

| Token        | Value                                                               |
| ------------ | ------------------------------------------------------------------- |
| `--shadow-0` | none                                                                |
| `--shadow-1` | 0 1px 2px rgba(15, 23, 42, 0.05)                                    |
| `--shadow-2` | 0 2px 8px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)  |
| `--shadow-3` | 0 8px 24px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.06) |
| `--shadow-4` | 0 16px 40px rgba(15, 23, 42, 0.14)                                  |

**Motion:**

| Token                | Value                      |
| -------------------- | -------------------------- |
| `--ease-standard`    | cubic-bezier(0.2, 0, 0, 1) |
| `--ease-decelerate`  | cubic-bezier(0, 0, 0, 1)   |
| `--ease-accelerate`  | cubic-bezier(0.3, 0, 1, 1) |
| `--duration-instant` | 100ms                      |
| `--duration-fast`    | 180ms                      |
| `--duration-normal`  | 260ms                      |
| `--duration-slow`    | 400ms                      |

`prefers-reduced-motion: reduce` is a first-class state: all animations/transitions collapse to 0.01ms, scroll-behavior auto. Not an afterthought.

## 7. RTL Rules (Critical — Non-Negotiable)

- `&lt;html lang="fa" dir="rtl"&gt;` on every page.
- **Logical CSS properties only:** `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `inset-s-*`/`inset-e-*`, `text-start`/`text-end`, `border-s`/`border-e`, `rounded-s*`/`rounded-e*`, `gap-*` instead of `space-x-*`.
- **No physical properties:** `ml-*`/`mr-*`, `pl-*`/`pr-*`, `left-*`/`right-*`, `text-left`/`text-right`, `border-l`/`border-r`, `float-left`/`float-right`.
- No `flex-row-reverse` to compensate for RTL.
- Directional icons mirror in RTL: back arrow points right (→), next points left (←). Non-directional icons (phone, calendar, checkmark, search) do not flip.
- **Temporal axes exempt from RTL mirroring:** time flows left-to-right in Jalali charts. Charts: time axis LTR, labels in Farsi. Logos never mirrored; emoji not mirrored.
- Phone numbers, OTP, license keys, IBAN, URLs: `dir="ltr"` inputs.
- Focus order follows DOM order (right-to-left in RTL); do not use `tabindex` to reorder.

## 8. Persian Typography Rules

- Persian `ی`/`ک` (U+06CC/U+06A9), **not** Arabic `ي`/`ك` (U+064A/U+0643).
- ZWNJ (U+200C) in grammatical compounds: می‌شود, نمی‌خواهد, کتاب‌ها.
- Persian punctuation: `،` (comma), `؟` (question mark), `؛` (semicolon), `«»` (quotes), `…` (ellipsis). No Latin punctuation inside Farsi strings.
- Second-person plural `شما` throughout.
- No exclamation marks in business UI.
- No emoji in error messages, CTA labels, system notifications.
- Persian digits in display text (`۱۲٬۴۵۰٬۰۰۰ تومان`); Latin digits in typed inputs.
- Jalali dates via `Intl.DateTimeFormat('fa-IR-u-ca-persian', {...})`. Never hand-roll conversion.
- Money: Rial default; Toman optional labeled toggle; unit after number: `۱۲٬۴۵۰٬۰۰۰ تومان`.
- Thin space `٬` for thousands, `٫` for decimals, `٪` for percentages.
- Digit conversion (`toFaDigits`/`toEnDigits`) happens at the view layer only; storage, requests, and logs use Latin digits.

## 9. Forms &amp; Inputs

- Every input has a visible label; placeholder is not a label.
- Validation errors inline next to the field — never top-of-form or toast for form errors. `aria-invalid="true"` + `aria-describedby` on error fields.
- Phone input: `dir="ltr"`, `inputmode="numeric"`, `autocomplete="tel"`, Farsi digit placeholder (`۰۹۱۲۳۴۵۶۷۸۹`).
- OTP: 6 boxes, auto-advance, paste support, `autocomplete="one-time-code"`, `dir="ltr"` boxes, LTR tab order inside the group (the only LTR tab order exception).
- License key: `dir="ltr"`, monospace, `letter-spacing: 0.05em` (Latin-only exception), auto-dash every 4 chars, `autocapitalize="off"`, `spellcheck="false"`.
- `inputmode="numeric"` triggers numeric keyboard; `autocapitalize="off"`, `spellcheck="false"` where appropriate.
- Height 52px, `--radius-sm`, `--color-border` border, `--color-surface` background. Focus: border `--color-primary-500`, `outline: 2px solid var(--color-focus-ring); outline-offset: 0`. Error: border `--color-danger-500`, error text `--color-danger-700`.

## 10. Component Specifications

### Button

Three variants (primary: filled `#1A56DB`/white text; secondary: outlined `--color-border-strong`/text-primary; tertiary: no border/--color-text-link with hover tint), three sizes:

| Size | Height | Padding inline | Font             |
| ---- | ------ | -------------- | ---------------- |
| sm   | 36px   | `--space-3`    | `--text-body-sm` |
| md   | 44px   | `--space-4`    | `--text-body`    |
| lg   | 52px   | `--space-5`    | `--text-body-lg` |

- Min touch target 48×48px (expand `sm` tap area with transparent pseudo-element, not visual size).
- Primary CTA on mobile is always `lg` and full width.
- Radius `--radius-sm`.
- Loading state: label replaced with centered spinner + «در حال ارسال…».
- Disabled: `opacity: 0.5`, `cursor: not-allowed`, `pointer-events: none`.
- Focus: `outline: 2px solid var(--color-focus-ring); outline-offset: 2px`.

### Option Card (radiogroup)

- Min height 56px, padding `--space-4` vertical/inline, full container width, radius `--radius-md`.
- Radio at inline-start edge (right in RTL); label text right-aligned, `--text-body`, weight `--weight-medium`.
- Selected: border `--color-selected-border`, bg `--color-selected-bg`.
- Hover: `--shadow-2`, bg `--color-hover-tint`, transition `--duration-fast`.
- Focus-visible: `outline: 2px solid var(--color-focus-ring); outline-offset: 2px`.
- Helper text (optional): indented to align with label, `--text-caption`, muted.
- Behavior: selection registers immediately; advance after 220ms so selection is visible. Arrow keys move between options (native `role="radiogroup"`), Enter/Space selects. Back to answered node: pre-selected, 400ms highlight on mount.
- `aria-checked` reflects state; helper text via `aria-describedby`.

### Input

As §9: visible label, height 52px, `--radius-sm`, focus/error states, `text-align: start` for Farsi, `dir="ltr"` + `text-align: left` for numeric inputs.

### Label

Persistent (not floating-only), `--text-body` or `--text-body-sm`, weight `--weight-medium`, `text-align: start`, margin-bottom `--space-2`.

### Card

`--color-surface` background, `--color-border` border, `--radius-md`, `--shadow-1` resting, `--shadow-2` hover. Never directional shadows.

### Dialog / Sheet

Dialog: centered desktop, `--shadow-4`, max-width 480px, backdrop `rgba(15, 23, 42, 0.5)` + `backdrop-filter: blur(2px)`. Sheet: slide from right (RTL entry). Focus trap: focus moves to first focusable element on open, Tab cycles within, Escape closes, return focus to trigger on close.

### Popover

Trigger-aligned in RTL (opens toward inline-start), `--shadow-3`, `--radius-sm`, `--color-surface` bg, `--color-border` border.

### Progress

Label `--text-body-sm`/`--color-text-secondary`, `text-align: start`. Bar height 6px, `--radius-full`, track `--color-neutral-200`, fill `--color-primary-500`, transition width `--duration-normal --ease-standard`. Fill grows from the right edge toward the left (RTL). Never show a denominator that jumps mid-flow.

### Skeleton

Background `--color-neutral-100`, shimmer `--color-neutral-200` sweeping right-to-left every 1400ms (RTL reading direction). Shapes must match loaded content footprint.

### Separator

1px `--color-border`, full container width; optional center label (e.g. «یا») `--text-body-sm` muted, `--space-4` inline padding.

### Toast

Non-blocking system messages only (never validation errors). Position top-right on desktop; enter slide-in + fade `--duration-fast`; auto-dismiss 5s (pause on hover); max one visible, queue rest.

### Badge / Chip

Height 32px, `--radius-full`, padding `--space-3` inline. Default: `--color-surface-alt` bg, `--color-text-secondary` text. Active: `--color-primary-50` bg, `--color-primary-700` text, subtle `--color-primary-200` border. Display only in v1.

### Table / DataTable

`--color-surface` rows, `--color-border` horizontal dividers, `--color-text-primary` headers (`--text-body-sm`, weight `--weight-semibold`, uppercase not allowed — use normal case), `--color-text-muted` body secondary. Money columns right-aligned in LTR sub-contexts (`dir="ltr"`), tabular numbers. Sticky header on scroll.

### KPI Card

`--color-surface`, `--radius-md`, `--shadow-1`, value `--text-h2`/`--weight-bold` tabular numbers, label `--text-body-sm`/`--color-text-secondary`. Delta (if any) with icon + `--color-success-700`/`--color-danger-700`, never color alone.

### Sidebar

Persistent, `--color-surface`, `--color-border` on inline-end edge (right in RTL), width 240px collapsed 64px. Navigation items `--text-body`, `--color-text-secondary`, active: `--color-primary-50` bg + `--color-selected-border` inline-start border. Icons flip directionally.

### TopBar

Height 64px (mobile) / 72px (desktop), `--color-surface`, `--shadow-1` on scroll, logo at `inset-inline-start`, actions at `inset-inline-end`.

### JalaliDatePicker

`dir="rtl"` label, `dir="ltr"` input for typed Jalali dates, `Intl.DateTimeFormat('fa-IR-u-ca-persian')` for display, calendar grid with Jalali month names, time axis LTR where applicable.

## 11. Layout Patterns

- **Global shell:** persistent TopBar + Sidebar (`src/components/shell/AppShell.tsx`, `Sidebar.tsx`, `TopBar.tsx`).
- **Module secondary sidebar:** Octopus ERP pattern — module-level navigation inside the shell for data-entry modules.
- **List/detail:** Windows LOB pattern — master list right-aligned, detail panel on inline-start side.
- **Wizard:** guided multi-step flows (onboarding funnel: `LANDING` → `IN_PROGRESS` → `RESULT` → `SIGNUP` → `OTP` → `LICENSE_ENTRY` → `PROVISIONING`).
- **Checklist:** multi-screen cycles (month-end close) with step list (`✓`/`◐`/`○` states).
- **Triage:** queues of overdue items, sorted by date, actions in a row at inline-start.

## 12. Accessibility (WCAG 2.1 AA Minimum)

- Visible focus state on every interactive element: 2px ring (`--color-focus-ring`) with 2px offset.
- Focus order follows DOM order; no `tabindex` reordering.
- Icon-only buttons have meaningful Persian `aria-label`.
- Color is never the only indicator of state.
- Keyboard-only operation for all features.
- 44×48px min touch targets.
- Works at 200% zoom without horizontal scroll.
- `lang="fa"` for screen-reader Persian phoneme rules.
- `&lt;bdi&gt;` or `dir="ltr"` for Latin values inside Persian text.

## 13. Performance Budgets

| Metric                                       | Budget  |
| -------------------------------------------- | ------- |
| FCP (mobile 4G)                              | ≤ 1.8s  |
| LCP (mobile 4G)                              | ≤ 2.5s  |
| CLS                                          | ≤ 0.1   |
| TBT                                          | ≤ 200ms |
| JS bundle (gzipped, landing + questionnaire) | ≤ 180KB |
| Font (woff2)                                 | ≤ 80KB  |
| Total page weight (cold cache)               | ≤ 400KB |

## 14. Update Process

- Any agent may propose changes to this document; proposals must be documented here first.
- A change requires updating this file **and** every affected component; token changes propagate to all consumers.
- This document is versioned via git; the `Last updated` header (date, session ID, commit) must match the last session that modified its substance.
- Cross-references must use file paths and section anchors and point to canonical locations.

## Cross-References

- `docs/CONVENTIONS.md` §16 — Documentation standards this file follows.
- `docs/CONVENTIONS.md` §5 — UI (webview) rules: presentational components pure, components small, accessibility minimums.
- `docs/MAP.md` L0/L1 — `src/components/ui/` (shadcn/persianlabs primitives), `src/components/shell/` (app shell), `src/` (webview UI).
- `src/styles/tokens.css` — Canonical token definitions consumed by this document; legacy alias block at bottom kept for Wave 1–2 consumers.
- `docs/onboarding/05-frontend-design.md` — Existing onboarding design spec; this document supersedes it for the full app, onboarding funnel remains in scope there.
- `package.json` / `tailwind.config.js` — Tailwind v4 stack; `@theme` token layer must mirror `src/styles/tokens.css`.
- `src/main.tsx` — Frontend entry; RTL base styles applied globally.

## Change Log

| Date       | Session   | Commit  | Change                                                             |
| ---------- | --------- | ------- | ------------------------------------------------------------------ |
| 2026-12-06 | ui-design | b548bf5 | Initial version — front-end design system (single source of truth) |
