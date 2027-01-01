# Component Specifications — Ledger Design System

> Last updated: 2026-12-05 · session S-011
> Owner: ux-ui-engineer. Consumed by: frontend-engineer (implements in `src/`). Realized via `src/styles/tokens.css` design tokens.

---

## 1. Purpose

Specifies the shared UI components for the Ledger app: what each component does, its required states, its design-token consumption, and its accessibility obligations. Frontend-engineer implements these in `src/`; this spec is the contract.

---

## 2. Component inventory

### Button

| Aspect        | Spec                                                                                                                                                                  |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose       | Primary/secondary actions across the app                                                                                                                              |
| Variants      | `primary` (surface on inverse bg), `secondary` (surface on light bg), `ghost` (text-only), `danger` (error tone)                                                      |
| Sizes         | `sm`, `md`, `lg`                                                                                                                                                      |
| States        | default, hover, focus-visible, disabled, loading                                                                                                                      |
| Tokens        | `--color-surface`, `--color-border`, `--color-border-focus`, `--color-text-inverse`, `--radius-md`, `--space-2`–`--space-4`, `--text-sm`/`--text-base`, `--shadow-sm` |
| Accessibility | keyboard-reachable, visible focus ring, `disabled` attr when disabled, never color-only for state                                                                     |

### Card

| Aspect        | Spec                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------ |
| Purpose       | Container for grouped content (summary cards, form sections)                               |
| Variants      | `default`, `elevated`                                                                      |
| Tokens        | `--color-surface`, `--color-border`, `--radius-lg`, `--shadow-md`, `--space-4`–`--space-6` |
| Accessibility | no interactive role by default; if focusable, visible focus ring                           |

### MoneyInput

| Aspect        | Spec                                                                                                                                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose       | Forgiving money/number input: shows formatted currency at rest, accepts currency symbols, thousands separators, accounting parens `(100)` = negative                                                           |
| Props         | `value` (minor units), `currency`, `exponent`, `onChange`, `label`, `error`, `disabled`, `readOnly`                                                                                                            |
| Display       | formatted via `formatMoney` (Intl.NumberFormat, `tabular-nums`, monospace, right-aligned)                                                                                                                      |
| Tokens        | `--color-money-text`, `--color-error`, `--color-error-bg`, `--font-mono`, `--radius-md`, `--space-2`–`--space-4`, `--color-border`, `--color-border-focus`                                                     |
| Accessibility | `<label>` associated via `htmlFor`/`id`, `aria-invalid` when error, `aria-describedby` pointing to error text, keyboard-reachable, screen-reader announces formatted value, never color-only for invalid state |

### LedgerTable / Entry rows

| Aspect        | Spec                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose       | Journal entry / ledger rows with aligned debit/credit money columns and running balance                                                           |
| Columns       | date, description, account, debit (money), credit (money), balance (money)                                                                        |
| Tokens        | `--color-border`, `--color-ink`, `--color-ink-soft`, `--font-mono` (money cols), `--money-min-width`, `--text-sm`, `--space-3`                    |
| Accessibility | `<table>` with `<caption>`, `<th scope="col">` for headers, `aria-label`/`aria-labelledby` on money cells, row zebra striping via class not color |

### StatusPill

| Aspect        | Spec                                                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose       | Row status (posted, draft, reversed, unreviewed)                                                                                              |
| Variants      | `posted` (success), `draft` (warning), `reversed` (muted), `unreviewed` (info)                                                                |
| Tokens        | `--color-success`, `--color-warning`, `--color-muted`, `--color-info`, `--color-success-bg`, `--color-error-bg`, `--radius-full`, `--text-xs` |
| Accessibility | text label present (never color-only), `aria-label` if icon-only                                                                              |

### Input (generic text/number)

| Aspect        | Spec                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Purpose       | Standard form field                                                                                                |
| Tokens        | `--color-border`, `--color-border-focus`, `--color-surface`, `--color-ink`, `--radius-md`, `--space-2`–`--space-4` |
| Accessibility | `<label>`, `aria-invalid`, `aria-describedby` for errors/helper text, visible focus ring                           |

### NavLink / navigation

| Aspect        | Spec                                                                                      |
| ------------- | ----------------------------------------------------------------------------------------- |
| Purpose       | App shell navigation (Accounts, New Entry, Entries, Trial Balance)                        |
| Tokens        | `--color-background-inverse`, `--color-text-inverse`, `--color-border-focus`, `--space-4` |
| Accessibility | keyboard-reachable, `aria-current="page"` on active link, visible focus ring              |

---

## 3. State & variant rules (binding)

- **Focus-visible:** every interactive component shows a visible focus ring (`--color-border-focus`, `2px` solid, `--radius-sm` offset) on `:focus-visible`. Never remove focus outlines.
- **Disabled:** `disabled` HTML attribute on buttons/inputs; visually muted via `--color-muted`; not keyboard-focusable.
- **Loading:** spinner or skeleton; `aria-busy="true"`; pointer events disabled.
- **Error:** `aria-invalid="true"`, error text via `aria-describedby`, border `--color-error`, background tint `--color-error-bg` (optional). Never color alone.
- **Success:** border/tint `--color-success`/`--color-success-bg`; text label confirms state.

---

## 4. Token consumption rules for implementers

- Read tokens via `var(--*)` only; do not hard-code colors, spacing, radii, or font sizes.
- Money amounts always: `font-family: var(--font-mono); font-variant-numeric: tabular-nums; text-align: right; color: var(--color-money-text);`
- Debit/credit direction indicated by `--color-debit`/`--color-credit` PLUS a non-color indicator (icon, label, or `data-dir="debit|credit"` attribute).
- Respect `data-theme="dark"` overrides automatically (no theme-specific component logic).

---

## 5. Out of scope for this spec

- Backend/Rust domain logic (`src-tauri/`) — owned by backend-engineer.
- Component implementation (React/TS in `src/`) — owned by frontend-engineer.
- Form validation library (react-hook-form/zod) — deferred per D-018.
