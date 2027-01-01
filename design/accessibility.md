# Accessibility Guidelines — Ledger Design System

> Last updated: 2026-12-05 · session S-011
> Owner: ux-ui-engineer. Consumed by: frontend-engineer (implements in `src/`).

---

## 1. Purpose

Accessibility contract for the Ledger app. PROJECT §9 target: keyboard-operable, numeric-friendly input; WCAG where feasible. Money input is a core accounting interaction and receives dedicated keyboard + screen-reader treatment.

---

## 2. Keyboard

| Rule                                        | Spec                                                                                                                                      |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| All interactive elements keyboard-reachable | Buttons, inputs, links, dropdowns, dialogs reachable via `Tab` in logical DOM order; no `tabindex` except where needed for custom widgets |
| Visible focus ring                          | `:focus-visible` shows `2px solid var(--color-border-focus)` with `--radius-sm` offset; never `outline: none` without a replacement       |
| No keyboard traps                           | Esc closes modals/dialogs; focus returns to triggering element on close                                                                   |
| Skip to main content                        | Skip link present on the first focusable item of each page                                                                                |
| Activatable via keyboard                    | All clickable actions also activatable via `Enter`/`Space`                                                                                |

---

## 3. Screen reader (money input focus)

Money input is the highest-risk interaction: amounts must be announced correctly and errors must be conveyed in words, never color alone.

| Rule                         | Spec                                                                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every form field has a label | `<label>` associated via `htmlFor`/`id`, or `aria-label`/`aria-labelledby`                                                                                                     |
| Money amounts announced      | Formatted via `formatMoney` (Intl.NumberFormat with currency) so screen readers speak "$1,234.56" not raw minor units; `aria-label` on money cells repeats the formatted value |
| Invalid state announced      | `aria-invalid="true"` on the input; error text associated via `aria-describedby`; screen reader announces error on focus                                                       |
| Never color alone            | Invalid/valid/debit/credit indicated by text + icon + `data-attr`, never by color only                                                                                         |
| Tables labeled               | `<table>` uses `<caption>`; column headers use `<th scope="col">`; money cells use `aria-label`/`aria-labelledby`                                                              |
| Live regions for updates     | Post/balance changes announced via `aria-live="polite"` region; unbalanced-entry warnings are `assertive`                                                                      |

---

## 4. MoneyInput accessibility checklist (binding for implementer)

- [ ] `<label>` associated with the input (`htmlFor` ↔ `id`)
- [ ] `aria-invalid="true"` when invalid; `aria-describedby` points to error message id
- [ ] Error message present in text (not color only)
- [ ] Formatted value announced (currency + grouped digits), not raw minor units
- [ ] `tabindex` not used to reorder focus
- [ ] `Enter`/`Space` does not accidentally submit unless intended
- [ ] Works with screen reader in both light and dark themes (contrast verified)

---

## 5. Contrast targets (WCAG AA)

| Context                                    | Minimum contrast                                |
| ------------------------------------------ | ----------------------------------------------- |
| Normal text on background/surface          | 4.5:1                                           |
| Large text (≥18px or ≥14px bold)           | 3:1                                             |
| UI components / borders / focus indicators | 3:1                                             |
| Money text on surface                      | 4.5:1 (must hold in both light and dark themes) |

Verify dark-theme overrides in `src/styles/tokens.css` meet these targets before shipping dark theme.

---

## 6. Out of scope

- Screen-reader testing with specific assistive software (NVDA/JAWS/VoiceOver) — performed by QA/human, not encoded in code.
- WCAG AAA — not targeted in v1.
