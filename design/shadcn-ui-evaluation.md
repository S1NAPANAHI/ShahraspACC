# Component Library Evaluation — shadcn/ui (and alternatives)

> Last updated: 2026-12-05 · session S-011
> Owner: ux-ui-engineer. Decision status: DEFERRED — no dependency added this session. Adoption requires DECISIONS.md entry + human approval (D-006/D-008).
> Research sources: ui.shadcn.com/docs, vercel.com/i/shadcn-vs-radix, themes.dev/blog/shadcn-alternatives, github.com/Maxed-OSS/maxed-ui, ui.shadcn.com/llms.txt

---

## 1. Purpose

Evaluate the component-library foundation for the Ledger design system. Compares shadcn/ui against Radix/Base UI, `@maxed-oss/maxed-ui` (accounting-specific), and custom components. The recommendation informs a future gated decision; nothing is adopted yet.

---

## 2. Stack context (from DECISIONS.md D-018)

- Frontend: React 18 + TypeScript (Vite) [D-009, locked]
- Styling: Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss"` in `src/index.css`) [D-018, accepted]
- State: Zustand [D-018]
- Routing: React Router hash router, no basename [D-018]
- No new dependencies without DECISIONS.md + approval [D-006, D-008]

shadcn/ui is **Tailwind-native** — it is a strong stylistic fit for the existing D-018 stack.

---

## 3. Candidates compared

| Candidate              | Distribution                                   | Styling                                          | Accessibility base                                                      | Licence        | Deps added                                                                     | Notes                                                                                                              |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| shadcn/ui              | CLI copies source into repo (`components/ui/`) | Tailwind + CSS vars + `class-variance-authority` | Radix (pre-July 2026) / Base UI (current default, Radix via `-b radix`) | MIT            | `class-variance-authority`, `clsx`, `tailwind-merge`, Radix/Base UI primitives | You own the code; updates manual; Tailwind required                                                                |
| Radix/Base UI (direct) | npm package                                    | bring your own (Tailwind OK)                     | Base UI / Radix Primitives                                              | MIT            | `@mui/base-ui` or `@radix-ui/react-*`                                          | Headless primitives; you style everything; no shadcn styles                                                        |
| `@maxed-oss/maxed-ui`  | npm package                                    | plain CSS / bring your own                       | own primitives                                                          | Apache-2.0     | 1 package (`@maxed-oss/maxed-ui`)                                              | Accounting-specific: LedgerTable, MoneyInput, ReconciliationDiff, StatusPill, PeriodPicker, SummaryCard; React 18+ |
| Custom (in-house)      | own repo files                                 | Tailwind (our tokens)                            | hand-written ARIA/keyboard                                              | n/a (own code) | none                                                                           | Full control; highest build/maintenance cost; accessibility must be built from scratch                             |

### shadcn/ui specifics (from research)

- Not an npm install; `npx shadcn@latest add button` copies component source into the repo.
- Components use Tailwind classes, CSS custom properties for theming tokens, `class-variance-authority` for variants, and a `cn()` utility.
- Interactive components delegate ARIA/keyboard/focus to Radix Primitives (Base UI is the new default since July 2026; Radix still supported).
- Since July 2026, `shadcn init` sets up Base UI by default; React Aria is a third option (`--base aria`). Tailwind v4 + React 19 for new projects; existing Tailwind v3/React 18 apps keep working.
- MIT licence, no paid tier. Upstream bug fixes do NOT auto-propagate to copied files (you own maintenance).

---

## 4. Evaluation against Ledger needs

| Ledger need                 | shadcn/ui                  | Radix/Base UI direct   | maxed-ui                                         | Custom                |
| --------------------------- | -------------------------- | ---------------------- | ------------------------------------------------ | --------------------- |
| Tailwind v4 fit (D-018)     | ✅ native                  | ✅ (bring your own)    | ⚠ plain CSS                                      | ✅ native             |
| Accessible money input      | ✅ via Radix/Base UI Input | ✅ build on primitives | ✅ `MoneyInput` (accounting-specific)            | ❌ build from scratch |
| Ledger/debit-credit table   | ⚠ build on Table           | ⚠ build on primitives  | ✅ `LedgerTable`                                 | ❌ build from scratch |
| Accounting-specific widgets | ❌ none                    | ❌ none                | ✅ ReconciliationDiff, PeriodPicker, SummaryCard | ❌ none               |
| New deps surface            | medium (4+ pkgs)           | low (1-2 pkgs)         | low (1 pkg)                                      | none                  |
| Maintenance model           | you own copied code        | npm updates            | npm updates                                      | you own all code      |
| Licence risk                | MIT (OK)                   | MIT (OK)               | Apache-2.0 (OK)                                  | n/a                   |

**shadcn/ui strengths:** Tailwind-native (matches D-018), accessible primitives (Radix/Base UI), you own the code (easy to customize for accounting needs), MIT.

**shadcn/ui weaknesses:** not accounting-specific — MoneyInput and LedgerTable must be built from primitives; new dependency surface (4+ packages) needs DECISIONS.md + approval; manual update maintenance.

**maxed-ui strengths:** accounting-specific `MoneyInput` + `LedgerTable` directly relevant; single Apache-2.0 dependency; low new-deps surface.

**maxed-ui weaknesses:** smaller ecosystem than shadcn/ui; styling model not strictly Tailwind (may need token alignment).

---

## 5. Recommendation

**Defer adoption.** For this session, produce library-agnostic design specs (`design/` tokens, component specs, accessibility) that work with any foundation.

**For the next gated decision:** shortlist shadcn/ui (if the team wants Tailwind-native owned components) vs `@maxed-oss/maxed-ui` (if accounting-specific widgets are priority). Whichever is chosen requires:

1. A DECISIONS.md entry (D-006/D-008)
2. Human approval to add the dependency
3. Wiring into `src/styles/tokens.css` tokens

---

## 6. Dependency implications if shadcn/ui adopted

New runtime deps: `class-variance-authority`, `clsx`, `tailwind-merge`, plus Radix/Base UI primitives (`@radix-ui/react-dialog`, `@radix-ui/react-popover`, etc. as used, or `@mui/base-ui`). New dev dep: `tailwindcss-animate` (optional, for animations). Each requires a DECISIONS.md entry before `npm install`.

No dependencies are added in this session.
