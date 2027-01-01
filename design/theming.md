# Theming — Ledger Design System

> Last updated: 2026-12-05 · session S-011
> Owner: ux-ui-engineer. Consumed by: `src/styles/tokens.css`; implemented by frontend-engineer in `src/`.

---

## 1. Purpose

Defines the theming approach for the Ledger app: light theme (default), dark theme support, and how themes are applied via CSS custom properties and a data attribute. Tokens are defined in `design/design-tokens.md` and realized in `src/styles/tokens.css`.

---

## 2. Theme strategy

- **Default theme:** light.
- **Dark theme:** supported via a `data-theme="dark"` attribute on the root element (`<html>` or `#root`). When present, `src/styles/tokens.css` overrides the light values with dark equivalents.
- **No OS preference auto-switch in v1:** theme is a manual user setting persisted in the Zustand view store (to be wired by frontend-engineer). `prefers-color-scheme` is respected only as a fallback if no stored preference exists.
- **Theme toggle:** a future UI control (owned by frontend-engineer) toggles `data-theme` and persists the choice.

---

## 3. Dark theme token overrides

All light tokens from `design/design-tokens.md` have dark counterparts:

| Token                        | Light     | Dark      |
| ---------------------------- | --------- | --------- |
| `--color-background`         | `#f1f5f9` | `#020617` |
| `--color-background-inverse` | `#0f172a` | `#f8fafc` |
| `--color-surface`            | `#ffffff` | `#0f172a` |
| `--color-surface-hover`      | `#f8fafc` | `#1e293b` |
| `--color-border`             | `#e2e8f0` | `#334155` |
| `--color-border-focus`       | `#2563eb` | `#60a5fa` |
| `--color-ink`                | `#0f172a` | `#f8fafc` |
| `--color-ink-soft`           | `#334155` | `#cbd5e1` |
| `--color-muted`              | `#64748b` | `#94a3b8` |
| `--color-text-inverse`       | `#ffffff` | `#0f172a` |

Semantic money tones (`--color-credit`, `--color-debit`, `--color-positive`, `--color-negative`, `--color-warning`, `--color-success`, `--color-error`) remain the same in both themes for consistent accounting meaning; their background tints (`--color-success-bg`, `--color-error-bg`) are darkened in the dark theme.

---

## 4. Application

`src/styles/tokens.css` defines light tokens as root custom properties, then a `[data-theme="dark"]` block with overrides. Components read `var(--*)` and require no theme-specific logic. The frontend-engineer applies `data-theme="dark"` to the root when the dark theme is active.

---

## 5. Accessibility note

Theme contrast targets WCAG AA (4.5:1 for normal text, 3:1 for large text) in both light and dark. Verify dark-theme contrast before shipping (see `design/accessibility.md`).
