# Design Tokens — Ledger Design System

> Last updated: 2026-12-05 · session S-011
> Owner: ux-ui-engineer. Consumed by: `src/styles/tokens.css`; implemented by frontend-engineer in `src/`.

---

## 1. Purpose

A single source of truth for the Ledger design tokens: color, typography, spacing, border radius, shadow, and money-specific tokens. These are expressed as CSS custom properties in `src/styles/tokens.css` and consumed by components built by the frontend-engineer. Tokens are library-agnostic (work with shadcn/ui, Radix, or custom components).

---

## 2. Color palette

Accounting interface: restrained, high-legibility, neutral chrome with semantic money tones. Color is never the only signal for state (see `design/accessibility.md`).

### Neutral (UI chrome)

| Token                        | Value     | Usage                              |
| ---------------------------- | --------- | ---------------------------------- |
| `--color-ink`                | `#0f172a` | Primary text (headings, labels)    |
| `--color-ink-soft`           | `#334155` | Secondary text, captions           |
| `--color-muted`              | `#64748b` | Disabled text, placeholders, hints |
| `--color-surface`            | `#ffffff` | Card / panel background            |
| `--color-surface-hover`      | `#f8fafc` | Hovered surface                    |
| `--color-border`             | `#e2e8f0` | Borders, dividers                  |
| `--color-border-focus`       | `#2563eb` | Focus ring / active border         |
| `--color-background`         | `#f1f5f9` | Page background                    |
| `--color-background-inverse` | `#0f172a` | Header / dark surface background   |
| `--color-text-inverse`       | `#ffffff` | Text on dark surfaces              |

### Semantic money tones

Debits and credits are not inherently "good/bad"; these tones indicate direction and favorability by account type.

| Token                | Value     | Usage                                                                |
| -------------------- | --------- | -------------------------------------------------------------------- |
| `--color-credit`     | `#15803d` | Credit direction (green); favorable for revenue / liability / equity |
| `--color-debit`      | `#b91c1c` | Debit direction (red); unfavorable variance                          |
| `--color-positive`   | `#15803d` | Positive amount / favorable variance                                 |
| `--color-negative`   | `#b91c1c` | Negative amount / unfavorable variance                               |
| `--color-warning`    | `#d97706` | Amber — draft, unreviewed, attention needed                          |
| `--color-info`       | `#2563eb` | Blue — neutral informational emphasis                                |
| `--color-money-text` | `#0f172a` | Money amounts (monospace, tabular figures)                           |

### State colors

| Token                | Value     | Usage                         |
| -------------------- | --------- | ----------------------------- |
| `--color-success`    | `#15803d` | Success / posted / reconciled |
| `--color-error`      | `#b91c1c` | Error / invalid / unbalanced  |
| `--color-success-bg` | `#ecfdf5` | Success surface tint          |
| `--color-error-bg`   | `#fef2f2` | Error surface tint            |

---

## 3. Typography

| Token                    | Value                                                                                         | Usage                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `--font-sans`            | `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` | Body, headings, labels                                |
| `--font-mono`            | `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace`         | Money amounts, account codes, dates (tabular figures) |
| `--font-sans-heading`    | same as `--font-sans`                                                                         | Headings                                              |
| `--text-xs`              | `0.75rem` / `1rem` line-height                                                                | Captions, helpers                                     |
| `--text-sm`              | `0.875rem` / `1.25rem` line-height                                                            | Small text, table cells                               |
| `--text-base`            | `1rem` / `1.5rem` line-height                                                                 | Body                                                  |
| `--text-lg`              | `1.125rem` / `1.75rem` line-height                                                            | Labels, form fields                                   |
| `--text-xl`              | `1.25rem` / `1.75rem` line-height                                                             | Section headings                                      |
| `--text-2xl`             | `1.5rem` / `2rem` line-height                                                                 | Page headings                                         |
| `--font-weight-normal`   | `400`                                                                                         | Body                                                  |
| `--font-weight-medium`   | `500`                                                                                         | Labels, emphasis                                      |
| `--font-weight-semibold` | `600`                                                                                         | Headings, strong                                      |
| `--font-weight-bold`     | `700`                                                                                         | Page titles, money totals                             |
| `--line-height-tight`    | `1.25`                                                                                        | Headings                                              |
| `--line-height-normal`   | `1.5`                                                                                         | Body                                                  |

Money amounts **must** use `--font-mono` with `font-variant-numeric: tabular-nums` so digits align in columns.

---

## 4. Spacing

Tailwind-compatible scale (px → rem at 16px root).

| Token        | Value            | Usage               |
| ------------ | ---------------- | ------------------- |
| `--space-0`  | `0`              | —                   |
| `--space-1`  | `0.25rem` (4px)  | Tight inset         |
| `--space-2`  | `0.5rem` (8px)   | Compact padding/gap |
| `--space-3`  | `0.75rem` (12px) | Standard gap        |
| `--space-4`  | `1rem` (16px)    | Default padding     |
| `--space-5`  | `1.25rem` (20px) | Loose padding       |
| `--space-6`  | `1.5rem` (24px)  | Section gap         |
| `--space-8`  | `2rem` (32px)    | Page padding        |
| `--space-10` | `2.5rem` (40px)  | Major section       |

---

## 5. Border radius & shadows

| Token           | Value                                                                | Usage                  |
| --------------- | -------------------------------------------------------------------- | ---------------------- |
| `--radius-sm`   | `0.25rem` (4px)                                                      | Small inputs, badges   |
| `--radius-md`   | `0.375rem` (6px)                                                     | Buttons, cards, tables |
| `--radius-lg`   | `0.5rem` (8px)                                                       | Modals, large cards    |
| `--radius-full` | `9999px`                                                             | Pills, tags            |
| `--shadow-sm`   | `0 1px 2px 0 rgb(0 0 0 / 0.05)`                                      | Subtle elevation       |
| `--shadow-md`   | `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.06)`  | Cards, dropdowns       |
| `--shadow-lg`   | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` | Modals, overlays       |

---

## 6. Money-specific tokens

| Token               | Value   | Usage                                                                       |
| ------------------- | ------- | --------------------------------------------------------------------------- |
| `--money-decimals`  | `2`     | Default minor-unit exponent for display (currency-aware; see `formatMoney`) |
| `--money-align`     | `right` | Numeric column alignment                                                    |
| `--money-min-width` | `6rem`  | Minimum width for money columns                                             |

---

## 7. Consumption notes for frontend-engineer

- Use CSS custom properties (`var(--color-ink)`, etc.) rather than hard-coded values.
- Money amounts: `font-family: var(--font-mono); font-variant-numeric: tabular-nums; text-align: right; color: var(--color-money-text);`
- Debit/credit direction: apply `var(--color-debit)` or `var(--color-credit)` with a non-color indicator (icon, label, or `data-dir` attribute) — never color alone.
- These tokens are consumed by `src/styles/tokens.css`; do not redefine them in components.
