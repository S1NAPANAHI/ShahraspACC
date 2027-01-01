# LESSONS.md — Corrections Log

> **Append-only.** Never edit or delete a past entry. If a lesson becomes obsolete,
> append a new entry that supersedes it and mark the old one `superseded by L-NNN`.
>
> **What belongs here:** a mistake a human corrected, or a mistake the agent caught
> itself making, that is _repeatable_ — i.e. the agent could plausibly make it again in
> a different file or a different session.
>
> **What does not belong here:** one-off typos, transient bugs, anything already
> captured by a linter rule or test. If a tool can catch it mechanically, use the tool,
> not this file.
>
> **Read at:** session start, before recon, before any code write.

---

## Entry template (copy this block)

```markdown
## L-<NNN>: <short imperative title>

- **Date:** <YYYY-MM-DD>
- **Session:** <S-NNN>
- **Status:** active | superseded by L-NNN
- **Severity:** low | medium | high
- **Scope:** global | area:<auth|data|api|ui|infra|docs|process>
- **Tags:** <free-form: imports, tests, migrations, docs, commits, …>

**Trigger**
The concrete situation in which this mistake happened. One or two sentences. Be
specific enough that the agent can recognize the pattern from the trigger alone.

**What went wrong**
What the agent actually did, and why it was wrong. Include the corrected version if it
fits in one line.

**Rule**
The forward-looking instruction. Imperative, short, checkable. This is the line the
agent must actually obey.

**How to verify compliance**
A mechanical check — a grep, a command, a test, a review question. If you cannot
name one, the rule is too vague; tighten it until you can.

**References**

- Corrected in: commit `<hash>` or file `<path>`
- Related: <D-NNN, L-NNN or "—">
```

---

## Severity meanings

| Severity | Meaning                                                   | How the agent treats it                                                    |
| -------- | --------------------------------------------------------- | -------------------------------------------------------------------------- |
| `high`   | Caused a regression, a broken environment, or lost work   | Treat as a hard rule. Violating it ends the session.                       |
| `medium` | Caused rework, an unreviewable diff, or a confusing state | Treat as a strong default. Breaking it requires justification in the plan. |
| `low`    | Style, naming, or convention drift                        | Follow by default; no justification needed to break, but say so.           |

> Keep the `high` list short — five or six entries maximum. If everything is high,
> nothing is.

---

## Scope meanings

| Scope         | Applies to                                                              |
| ------------- | ----------------------------------------------------------------------- |
| `global`      | Every file in the repo                                                  |
| `area:<name>` | Only files under that area (`auth`, `data`, `api`, `ui`, `infra`)       |
| `docs`        | Only documentation files                                                |
| `process`     | How the agent runs the workflow itself (commits, recon, audit, handoff) |

> The agent should read `global` and `process` lessons first, then the ones whose area
> matches the current task.

---

## Index

> Keep this list in sync with the entries below. `high` first, then by scope.

| ID    | Title                                                                                                                                  | Severity | Scope             |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------------- |
| L-001 | Store money as integer minor units, never floats                                                                                       | high     | data              |
| L-002 | "Everything in v1" is a scope smell — propose phasing                                                                                  | medium   | process           |
| L-003 | Search for an existing crate before writing custom domain code                                                                         | medium   | global            |
| L-004 | Prefix every commit with `S-NNN:` from the first commit                                                                                | medium   | process           |
| L-005 | Prove a report's arithmetic with a boundary test before coding                                                                         | medium   | process           |
| L-006 | Always run cargo test before committing; seed FK parent rows in test pools                                                             | high     | process           |
| L-007 | Run verify:full end-to-end; ensure barrel exports cover all new types                                                                  | high     | process           |
| L-008 | Verify visual fixes in built CSS, not HTML preview mocks                                                                               | high     | ui                |
| L-009 | Hooks above early returns; split files before the 300-line gate                                                                        | medium   | process           |
| L-010 | Destructure every controlled prop — undestructured `open` resolves to `window.open`                                                    | low      | process           |
| L-019 | Check the highest existing D-NNN before appending — IDs must be unique                                                                 | medium   | docs              |
| L-021 | Under RTL (`dir="rtl"`), flex source order is visually mirrored — use `dir="ltr"` on ordered header clusters                           | medium   | area:ui           |
| L-022 | Do not double-center a width-constrained element — apply `mx-auto` to the constrained element, not a parent flex-center                | medium   | area:ui           |
| L-023 | Under RTL, prev/next arrow nav is icon-only (`←`/`→`) with `direction: 'ltr'` — never localized text labels, which flip visual meaning | medium   | area:ui           |
| L-024 | God-module gate covers every `src/` file (including `src/lib/mock/*`); type modules count exports (≤5)                                 | medium   | area:architecture |
| L-025 | Standardize screens with dedicated `XDataTable`/`XTableRow`, not the generic `DataTable`                                               | medium   | area:ui           |
| L-026 | Record R3 web research when touching docs/MAP.md or AGENTS.md                                                                          | medium   | process           |
| L-027 | Test parent-owned callback patches by asserting the callback; rerender for derived UI                                                  | medium   | area:ui           |
| L-028 | Keep free helpers outside trait impl blocks; assert balanced totals early                                                              | medium   | area:rust         |
| L-029 | Do not split a create that must satisfy NOT NULL/FK constraints across commands (S-141)                                                | medium   | process           |
| L-030 | Journal line date must be read from `journal_entries`, not `journal_lines`                                                             | medium   | area:data         |
| L-031 | Check journal-line/invoice linkage before designing aging reports                                                                  | medium   | area:data         |
| L-032 | Native checkbox in themed RTL UI — use custom toggle switches                                                                      | medium   | area:ui           |
| L-033 | تنهایی vs خاص in Persian copy — use خاص for private/local-only                                                                    | medium   | area:copy         |
| L-034 | Soft danger tint for restore button — no full red borders on borderless cards                                                      | medium   | area:ux           |
| L-035 | Never cast unknown Tauri/IPC errors to `Error` — centralize a tested extractor                                                          | medium   | global            |
| L-037 | Struct-parameter commands need an input/params envelope — audit every invoke wrapper after a schema change | high | global |
| L-036 | Tauri command args are camelCase — use camelCase keys and enforce the contract in the fake backend                                                 | high     | global            |

---

## L-001: Store money as integer minor units, never floats

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** active
- **Severity:** high
- **Scope:** area:data
- **Tags:** money, precision, schema

**Trigger**
Representing an amount (invoice total, journal entry debit/credit, account balance) in
code or in the SQLite schema.

**What went wrong**
A float (`REAL`) column or `f64` was used for an amount. `0.1 + 0.2 != 0.3` in binary
floating point, so totals drifted by cents, trial balances failed to balance, and the
error was unreproducible. Corrected version: store the smallest currency unit (e.g. cents)
as `INTEGER` and track the currency's minor-unit exponent separately.

**Rule**
All monetary values are stored and computed as **integer minor units** (e.g. cents) with an
explicit currency and exponent. Never use floating point for money. Round only at display
edges, using the currency's scale.

**How to verify compliance**
`grep -rniE "f64|f32|REAL|float" src-tauri/ src/` for money fields must show no money
column or variable typed as float. Schema review: every amount column is `INTEGER`.

**References**

- Corrected in: —
- Related: D-003

---

## L-002: "Everything in v1" is a scope smell — propose phasing

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** active
- **Severity:** medium
- **Scope:** process
- **Tags:** scope, planning

**Trigger**
The user lists many features (here: GL, invoicing, bank rec, reports, multi-currency, tax,
payroll, inventory) as all in-scope for the first version.

**What went wrong**
Accepting "all features in v1" silently produces a plan too large to finish and a
half-built product. A professional would re-phase into milestones. The agent must not
encode an unrealistic scope as if it were safe.

**Rule**
When scope is "everything at once", raise a re-phasing proposal at the plan gate
(v1.0 = core, later milestones = rest) and record it in the Gap Analysis. Do not treat
breadth as a free requirement.

**How to verify compliance**
Every plan for a broad-scope session contains a phasing proposal in its `## Gap Analysis`
block, or an explicit user waiver.

**References**

- Corrected in: —
- Related: D-004, D-007

---

## L-003: Search for an existing crate before writing custom domain code

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** active
- **Severity:** medium
- **Scope:** global
- **Tags:** dependencies, build-posture

**Trigger**
A non-trivial domain need arises (double-entry engine, ledger, parsing, crypto, date/money
handling) and the agent starts writing it from scratch.

**What went wrong**
Custom ledger/parsing code is where correctness bugs hide and where the most time is wasted.
The user explicitly directed: rely on established libraries. Building from scratch violates
that and increases risk.

**Rule**
Before writing custom domain code: search crates.io/GitHub, record findings in `RECON.md`
§ Web Research Performed, and add a `DECISIONS.md` entry before adding any dependency.
Build custom only for genuine gaps, and say why no existing option fits.

**How to verify compliance**
For any new module doing domain work, `RECON.md` shows a search with ≥3 sources (R1) and a
related `DECISIONS.md` entry exists.

**References**

- Corrected in: —
- Related: D-006

---

## L-004: Prefix every commit with `S-NNN:` from the first commit

- **Date:** 2026-12-04
- **Session:** S-001
- **Status:** active
- **Severity:** medium
- **Scope:** process
- **Tags:** commits, check-session

**Trigger**
The first commit of the project was made as `chore: adopt vibecoding workflow kit` (no
session ID). `scripts/check-session.mjs` requires every commit in the last 10 to match
`^[a-f0-9]+\s+S-\d{3}:`, so `verify:full` failed until the message was rewritten to `S-000`.

**What went wrong**
The setup commit predated the session workflow and was not session-prefixed. Corrected
version: rewrite the message to `S-000: adopt vibecoding workflow kit` (safe: local repo,
no remote).

**Rule**
Every commit message starts with the session ID: `S-NNN: <summary>`. This includes the very
first commit of the repo (use `S-000` for setup).

**How to verify compliance**
`git log --oneline -10` shows every line matching `S-\d{3}:`; `node scripts/check-session.mjs`
prints `✅ Session compliance OK`.

**References**

- Corrected in: commit `12f6a9e` (S-000)
- Related: D-001

---

## L-005: Prove a report's arithmetic with a boundary test before coding

- **Date:** 2026-12-04
- **Session:** S-005
- **Status:** active
- **Severity:** medium
- **Scope:** process
- **Tags:** plan, testing, reports

**Trigger**
An approved plan said "movement = posted lines with `date <= as_of`" and "Closing = Opening +
Net" at the same time. Those two statements double-count pre-date lines (opening + cumulative),
so no implementation could satisfy both.

**What went wrong**
The contradiction was not caught at the plan gate; it surfaced only when the as-of boundary
test failed (`closing 800` vs expected `300`). The human then chose the consistent model
(period = as-of day; D-014).

**Rule**
Before coding a report, write the row arithmetic as equations and prove them with one boundary
test (opening + movement = closing; inclusive/exclusive ends). If the equations conflict, stop
and ask — do not guess.

**How to verify compliance**
Each report session has a boundary test asserting `closing_minor() == opening_minor() +
net_minor()` and the exact date-edge rows; `cargo test` shows it passing.

**References**

- Corrected in: commit `59bd418` (S-005 implement), D-014
- Related: D-013, D-014

---

## Appendix: lessons by area

> Cheap view for the agent. Regenerate this table during audit if entries were added.

### global

- L-003 — Search for existing crate first (medium)

### data

- L-001 — Money is integer minor units (high)
- L-030 — Journal line date must be read from `journal_entries`, not `journal_lines` (medium)
- L-031 — Check journal-line/invoice linkage before designing aging reports (medium)

### docs

- L-019 — Check the highest existing D-NNN before appending (medium)

### process

- L-002 — "Everything in v1" is a scope smell (medium)
- L-004 — Prefix every commit with `S-NNN:` from the first (medium)
- L-005 — Prove a report's arithmetic with a boundary test before coding (medium)
- L-006 — Always run cargo test before committing; seed FK parent rows in test pools (high)
- L-007 — Run verify:full end-to-end; ensure barrel exports cover all new types (high)
- L-009 — Hooks above early returns; split files before the 300-line gate (medium)
- L-010 — Destructure every controlled prop (low)
- L-026 — Record R3 web research when touching docs/MAP.md or AGENTS.md (medium)

### ui

- L-008 — Verify visual fixes in built CSS, not HTML preview mocks (high)
- L-021 — Under RTL (`dir="rtl"`), flex source order is visually mirrored — use `dir="ltr"` on ordered header clusters (medium)
- L-022 — Do not double-center a width-constrained element (medium)
- L-023 — Under RTL, prev/next arrow nav is icon-only with `direction: 'ltr'` (medium)
- L-032 — Native checkbox in themed RTL UI — use custom toggle switches (medium)
- L-034 — Soft danger tint for restore button — no full red borders on borderless cards (medium)

### copy

- L-033 — تنهایی vs خاص in Persian copy — use خاص for private/local-only (medium)

---

## How to add a lesson (for the agent)

A lesson is added in exactly one of these two situations:

1. **The human corrects you.** Before the session ends, append an entry. Do not wait
   for the human to ask. The correction is not "done" until it is written down.
2. **You notice yourself almost repeating a previous mistake.** Stop, append the entry,
   then continue with the correct behavior.

The entry must satisfy all four:

- **Specific trigger.** A future agent must be able to recognize the situation from the
  trigger alone.
- **Forward-looking rule.** Imperative, one line, checkable.
- **Mechanical verification.** A grep, a command, a test, or a concrete review question.
  If you cannot name one, the rule is too vague.
- **Severity and scope.** `high` sparingly; default to `medium` or `low`.

Then update the Index table and the Appendix-by-area table.

**Do not:**

- Add a lesson that a linter or test can catch mechanically — fix the linter or test.
- Add a lesson about a one-off typo or an environment-specific glitch.
- Edit or delete a past entry.

## L-006 — Always run cargo test before committing; seed FK parent rows in test pools

**Trigger:** Agent wrote Rust code with compile errors (borrow-after-move, missing trait import, unused variable) and test failures (FOREIGN KEY constraint on `account_id`) that were only caught when PM ran `cargo test`/`cargo clippy` during merge verification.

**Rule:** Before marking verify complete, run `cargo fmt --check`, `cargo clippy -- -D warnings`, and `cargo test` end-to-end. In test pools, seed any FK parent rows referenced by test fixtures.

**Verification:** `cargo test` passes 100%; `cargo clippy` zero warnings; `cargo fmt --check` clean.

**Severity:** high

**References:** Fixed in S-016 commits (expense.rs borrow fix, FromStr import, unused-mut removal, test_pool account seed)

---

## L-007 — Run verify:full end-to-end; ensure barrel exports cover all new types

**Trigger:** S-015's build was never reached because `check:session` blocked `verify:full` early, masking pre-existing TS errors (missing `expense.ts` barrel export, IPC `Record` casts). S-017 inherited the same latent errors.

**Rule:** Run `npm run verify:full` end-to-end before declaring verify complete. Ensure `@/types/index.ts` barrel re-exports every new type module. Fix all TS errors, not just the ones in files you touched.

**Verification:** `pnpm run build` passes; `tsc --noEmit` clean; barrel exports match all `src/types/*.ts` files.

**Severity:** high

**References:** Fixed in S-017 commits (expense barrel import, IPC casts, unused vars); root cause in S-015

---

## L-008: Verify visual fixes in built CSS, not HTML preview mocks

- **Date:** 2026-12-11
- **Session:** S-028
- **Status:** active
- **Severity:** high
- **Scope:** area:ui
- **Tags:** css, tokens, tailwind, wallpaper, verification

**Trigger**
A visual fix "looks correct" in an HTML preview mock, but the real Tauri app renders black/transparent (majority-background-black bug after the first landing-polish pass).

**What went wrong**
Wallpaper custom properties were declared at stylesheet top level _outside_ `:root` (browsers drop them), and the gradient was applied via Tailwind `bg-[var(--color-wallpaper-gradient)]` → `background-color`, which cannot hold a gradient and computes to transparent. The HTML mock hand-wrote the same CSS correctly, masking both bugs. Avatar discs lost their fill for the same token reason, leaving white-stroked icons in `ring-white/*` outlines.

**Rule**
For any token/gradient/visual fix: put custom properties inside `:root`, apply gradients via `background-image` (e.g. `.wallpaper-bg`), and mechanically assert the built CSS (`dist/assets/*.css`) before claiming the fix — tokens inside `:root{…}`, no `background-color:var(--…gradient)` anywhere. Treat preview mocks as design intent only, never as verification.

**How to verify compliance**
After `npx vite build`, run a CSS scan asserting: `--color-wallpaper-gradient:` occurs after the last `:root{` opening and before its close; `.wallpaper-bg{background-image:var(--color-wallpaper-gradient)` present; `background-color:var(--color-wallpaper-gradient)` absent.

**References**

- Corrected in: `src/styles/tokens.css` (`:root` wallpaper block + `.wallpaper-bg`/`.wallpaper-scrim`), `src/onboarding/components/WallpaperBackground.tsx`
- Related: D-036, MAP L5 blast-radius row for `tokens.css`

---

## L-009: Hooks above early returns; split files before the 300-line gate

- **Date:** 2026-12-11
- **Session:** S-028
- **Status:** active
- **Severity:** medium
- **Scope:** process
- **Tags:** react, hooks, god-modules, file-size

**Trigger**
Rewriting a gated component that starts with `if (!isOpen) return null` before its `useState` calls, or letting a polished component grow past 300 lines (`check:god-modules` max).

**What went wrong**
`CreateProfileModal` called hooks after an early return (hook count changes when `isOpen` flips). The polished rewrite reached 483 lines and failed `check:god-modules`, forcing a late split into screen + `create-profile/Sections.tsx` + `fields.tsx`.

**Rule**
All hooks go above any early return (reset state in `useEffect` on open instead). When a component approaches ~250 lines, split presentational sections into sibling files in the same commit — run `npm run check:god-modules` right after writing, not at verify time.

**How to verify compliance**
`npm run check:god-modules` passes; grep shows no `useState`/`useEffect` after a component-level `return null`.

**References**

- Corrected in: `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/components/ProfileLoginScreen.tsx`, `src/onboarding/components/create-profile/`
- Related: L-007

---

## L-010: Destructure every controlled prop — undestructured `open` resolves to `window.open`

- **Date:** 2026-12-11
- **Session:** S-029
- **Status:** active
- **Severity:** low
- **Scope:** process
- **Tags:** react, props, typescript, controlled-components

**Trigger**
Making a component "controlled" (e.g. `Sheet open={open}`) when its props interface declares `open` but the function signature never destructures it.

**What went wrong**
`Sidebar` declared `open?: boolean` in `SidebarProps` but omitted it from destructuring, so `open` silently resolved to the DOM global `window.open` (a function). TypeScript caught it only because a `Window`-typed value was passed where `boolean` was expected — at runtime the mobile drawer state would have been nonsense.

**Rule**
When wiring a controlled prop, destructure it in the same edit that uses it, and run scoped `tsc` immediately after the change — do not wait for the build step.

**How to verify compliance**
`npx tsc --noEmit` scoped to the touched component is clean; grep confirms each used prop name appears in the destructuring list.

**References**

- Corrected in: `src/components/shell/Sidebar.tsx` (destructured `open = false`, controlled `Sheet`)
- Related: L-007, L-009

---

## L-011: `hidden md:fixed` never displays — position utilities do not restore `display`

- **Date:** 2026-12-11
- **Session:** S-031
- **Status:** active
- **Severity:** high
- **Scope:** ui
- **Tags:** tailwind, layout, shell

**Trigger**
Any element combining `hidden` with a responsive position utility (`md:fixed`, `lg:absolute`, …) intended to appear at larger widths.

**What went wrong**
The desktop navigation panel wrapper was `hidden lg:fixed lg:inset-y-0 …`. `position:fixed` does not set `display`, so `.hidden{display:none}` applied at every viewport width and the panel never rendered — the owner had no navigation at laptop widths and got stuck between screens. The TypeScript compiler and Vite build both pass; only the built CSS / a real browser reveals it.

**Rule**
Pair responsive position utilities with a responsive display utility (`md:block`, `md:flex`). After changing shell visibility classes, verify the generated rules in `dist/assets/*.css` (display + position inside the same media query), not just the JSX.

**How to verify compliance**
`grep -rn "hidden \(md\|lg\|sm\):\(fixed\|absolute\|sticky\)" src` returns nothing unless the same element also carries the matching `md:block`/`md:flex`; built CSS contains the display rule.

**References**

- Corrected in: `src/components/shell/Sidebar.tsx` (desktop panel wrapper)
- Related: L-007, L-008

## L-012: `vite build --mode development` still folds `import.meta.env.DEV` — verify dev-only code via the dev server

- **Date:** 2026-12-12
- **Status:** active
- **Severity:** medium
- **Scope:** tooling, mock-data

**Trigger**
Verifying that dev-only code (mock layer, D-044) is present in dev and absent in prod.

**What went wrong**
`VITE_MOCK_DATA=1 vite build --mode development` produced a bundle with no mock code either — build mode folds `DEV` to false regardless of `--mode`, so a "dev build" proves neither inclusion nor exclusion correctly.

**Rule**
Verify inclusion by running the dev server (`npm run dev` / `vite`) and fetching transformed modules; verify exclusion by grepping the production `dist/` for fixture markers. Never treat a development-mode _build_ as evidence for either direction.

**How to verify compliance**
Prod: `grep -rl "mock-profile-1" dist/assets/` returns nothing. Dev: `curl localhost:<port>/src/lib/mock/fixtures.ts` returns transformed JS.

**References**

- Corrected in: `src/lib/ipc/invoke.ts`, S-032 Phase 4 checks
- Related: D-044

## L-013: Prove test/tsc failures pre-existing at the baseline commit before attributing them to your diff

- **Date:** 2026-12-12
- **Status:** active
- **Severity:** high
- **Scope:** workflow, verification

**Trigger**
`vitest`/`tsc` show failures in areas your session touched (e.g. NewEntry split, invoke shim).

**What went wrong**
Post-entry/trial-balance E2E failures looked like S-032 regressions (invoke shim, NewEntry split), but the tests use pre-Persian-UI English selectors (`spinbutton`, `/save draft/i`) — stale since S-030. Only a baseline comparison distinguishes regression from inherited rot.

**Rule**
Run the same suite at the session baseline commit (git worktree + node_modules symlink) and compare counts (S-032: baseline and HEAD identical — 16 failed/39 passed vitest, 57 tsc errors, all in legacy/frozen files). Report inherited failures as deferred work, never silently fix adjacent tests/code in-session.

**How to verify compliance**
Baseline worktree run output pasted/attached in HANDOFF verification section; diff-scoped `tsc` grep shows zero errors in session-touched files.

**References**

- Corrected in: S-032 Phase 4 (baseline `a6f41c2` comparison)
- Related: L-007

## L-014: Session-ID commit prefix is `S-NNN:` with colon — from the first milestone commit

- **Date:** 2026-12-12
- **Status:** active
- **Severity:** medium
- **Scope:** workflow, git

**Trigger**
Milestone commits written as `S-033 M1: …` / `S-033 M2: …` (space, then milestone) pass unnoticed until Phase 4.

**What went wrong**
`npm run check:session` (embedded in `check:architecture`) requires subjects matching `S-NNN: `. S-033's M1/M2 commits failed it, dragging the architecture score to 40/100 at M4 — fixed by rewriting both subjects (local, unpushed history) in `S-033: M1 …` / `S-033: M2 …` form. The gate runs in seconds; the failure was only discovered because it wasn't run until M4.

**Rule**
Write every session commit as `S-NNN: <summary>` (colon immediately after the ID; milestone tags go after the colon: `S-033: M1 …`) starting with the first milestone commit. Run `check:session` (or `check:architecture`) after each milestone commit, not just at Phase 4. If a bad subject is already committed and the branch is unpushed, reword via interactive rebase before continuing — do not accumulate.

**How to verify compliance**
`npm run check:session` green after every milestone commit; `git log --oneline -5` shows colon form throughout the session range.

**References**

- Corrected in: S-033 Phase 4 (M1 `049d0b4`, M2 `23eb76c` reworded; architecture back to 100/100)
- Related: L-007

## L-015: A token bridge that isn't defined renders transparent — prove utilities exist in built CSS

- **Date:** 2026-12-12
- **Status:** active
- **Severity:** medium
- **Scope:** styling, Tailwind v4 `@theme inline`

**Trigger**
Owner (S-036): «most of the cards are glass» after S-034/S-035 verifications passed.

**What went wrong**
`src/styles/theme.css` bridges shadcn semantic tokens (`--color-border`, `--color-surface`, …) but never defined `--color-popover`, `--color-popover-foreground`, `--color-card`, or `--color-card-foreground`. Tailwind therefore generates no `.bg-popover`/`.bg-card` rules at all (built-CSS grep count 0), so every Dialog/Sheet/Popover/Select/Card primitive paints a transparent background over its blur scrim — literal glass. Dashboard cards use inline styles, so greps looked clean; the bug lived in the generated CSS nobody inspected.

**Rule**
When a primitive class (`bg-*`, `text-*`, `border-*`) looks transparent or unstyled, grep the **built** CSS for the generated utility before theorizing. New shadcn primitives must land with their bridge tokens in the same change, verified by a built-CSS grep.

**How to verify compliance**
`grep -o "bg-popover[^{]*{[^}]*}" dist/assets/*.css` returns a rule; dialog/select/sheet surfaces computed background = `--color-surface`.

**References**

- Corrected in: S-036 (owner verdict on S-035)
- Related: L-008 (verify tokens in built CSS), D-041

## L-016: Collapse toggle only visible in expanded state breaks expand-back

- **Date:** 2026-12-18
- **Status:** active
- **Severity:** medium
- **Scope:** shell components, responsive behavior

**Trigger**
Owner (S-036): "right sidebar can be collapsed but not extended" — the collapse button was only rendered when `!collapsed`, so once collapsed there was no way to expand.

**What went wrong**
`Sidebar.tsx` had `{!collapsed && onToggleCollapsed && (...)}` — the toggle button only rendered in expanded state. This is a common pattern for "hamburger" menus but fails for a persistent sidebar that needs to be expandable from collapsed state. The same pattern was copied to `Toolbar.tsx` initially.

**Rule**
Collapse/expand toggles for persistent panels (sidebar, toolbar, rail) must render in **both** states. Use a rotating chevron/icon and swap `aria-label`/`aria-expanded` instead of conditional render. Screen-reader-only text can clarify the action in collapsed state.

**How to verify compliance**

- Collapse sidebar → button still visible (icon only) → click → sidebar expands
- `aria-label` matches action: "باز کردن منو" when collapsed, "بستن منو" when expanded
- `aria-expanded` reflects actual state

**References**

- Corrected in: `src/components/shell/Sidebar.tsx` (S-036)
- Related: L-014 (destructuring omission), D-050

## L-017: Conflicting CSS utilities cause silent layout breakage

- **Date:** 2026-12-18
- **Status:** active
- **Severity:** high
- **Scope:** CSS, responsive layout, Tailwind

**Trigger**
Owner (S-037): "everything still overlaps" after S-036 positioned TopBar between sidebar and toolbar.

**What went wrong**
`TopBar.tsx` had both `md:end-0 md:w-auto` (pin right edge to 0, auto width) AND conditional `md:end-16|64` (offset from right). In Tailwind, later utilities don't always override earlier ones when they target different properties — `end-0` sets `right: 0`, while `end-16` sets `right: 4rem`. Both applied, causing the header to stretch full-width AND try to offset from right simultaneously, creating overlap with toolbar.

**Rule**
Never combine absolute positioning utilities (`start-*`/`end-*`/`top-*`/`bottom-*`) with `w-auto`/`w-full` on the same element for responsive layouts. Use ONLY conditional positioning (`md:start-*`, `md:end-*`) and let width be auto-calculated from the constrained edges. One set of positioning utilities per element per breakpoint.

**How to verify compliance**

- `grep -n "md:end-0\|md:start-0" src/components/shell/TopBar.tsx` returns only conditional offsets
- Visual check: header spans exactly between sidebar (start) and toolbar (end) at all collapse states

**References**

- Corrected in: `src/components/shell/TopBar.tsx` (S-037)
- Related: L-016 (collapse toggle), D-051

## L-018: `check:research` requires specific RECON.md/SESSION.md format

- **Date:** 2026-12-19
- **Session:** S-045
- **Status:** active
- **Severity:** medium
- **Scope:** process
- **Tags:** recon, research, verify

**Trigger**
`npm run verify:full` failed at `check:research` because SESSION.md had `researchRequired: [none]` but RECON.md didn't contain "none", and the RECON.md web research section header was `## Web Research Performed` instead of `## 7. Web Research Performed`.

**What went wrong**
The `check:research` script (scripts/check-research.mjs) has two checks:

1. If git diff triggers R1–R7, RECON.md must have `## 7. Web Research Performed` section with a table row containing `| R` markers.
2. If SESSION.md has `researchRequired: [...]`, each listed trigger must appear in RECON.md.

RECON.md used unnumbered header `## Web Research Performed` (missing `7.` prefix) and no `| R` table rows. SESSION.md frontmatter `researchRequired: [none]` referenced "none" which wasn't in RECON.md.

**Rule**
When writing RECON.md:

- Use `## 7. Web Research Performed` (numbered, matching the script's regex `/## 7\. Web Research Performed/`)
- If no research triggers fire, include a table row like `| R1 | none | ... |` or explicitly state "none"
- Ensure SESSION.md frontmatter `researchRequired: []` (empty) or `researchRequired: [none]` matches what's in RECON.md

**How to verify compliance**

- `pnpm run check:research` must print ✅ Web research traceability OK
- Check that `## 7. Web Research Performed` exists in sessions/RECON.md
- Check that `researchRequired:` in sessions/SESSION.md matches RECON.md content

**References**

- scripts/check-research.mjs lines 33-61
- sessions/RECON.md §7 (fixed in S-045)
- sessions/SESSION.md frontmatter (fixed in S-045)

---

## L-019: Check the highest existing D-NNN before appending — IDs must be unique

- **Date:** 2026-12-21
- **Session:** S-057
- **Status:** active
- **Severity:** medium
- **Scope:** docs
- **Tags:** decisions, documentation, ids

**Trigger**
Appending a `## D-NNN:` entry to `docs/DECISIONS.md` without first checking the file for the highest existing ID.

**What went wrong**
The new /profile tab-rail decision was appended as `D-059`, but S-047 had already used `D-059` (calendar UX fixes). `DECISIONS.md` ended up with two `D-059` entries and the index row pointed at the new one. Corrected by renaming the new entry + index row to `D-060`; the past S-047 `D-059` was left untouched.

**Rule**
Before appending any `## D-NNN:` entry, grep `docs/DECISIONS.md` for the highest existing `D-NNN` and use the next free number. After appending, grep for duplicate IDs and fix immediately in a follow-up commit.

**How to verify compliance**
Extracting all `^## D-\d+` headings and all index IDs and checking for duplicates returns nothing; index rows match entry IDs.

**References**

- Corrected in: commit `S-057: fix D-059 ID collision — new tab-rail entry is D-060`
- Related: D-059 (S-047), D-060 (S-057 tab rail).

---

## L-020: Do not import non-exported helpers across modules; respect god-module limits up front

- **Date:** 2026-12-21
- **Session:** S-058
- **Status:** active
- **Severity:** medium
- **Scope:** code
- **Tags:** modules, imports, god-modules

**Trigger**
The mock settings handler file (`src/lib/mock/settingsHandlers.ts`) initially imported `clone` and `NOW` from `./handlers`, but those are module-private (not exported). `tsc` reported `TS2459` for both. Separately, `check:god-modules` flagged `src/lib/ipc/settings.ts` (10 exports > 5 max) and `src/lib/mock/handlers.ts` (345 lines > 300 max).

**What went wrong**
Assumed internal helpers (`clone`, `NOW`) were importable from a sibling module without checking `export`. Also packed all settings IPC wrappers into one file and all mock handlers into one file, exceeding the god-module thresholds (`check:god-modules`): max 5 exports per module, max 300 lines per file.

**Rule**
Before importing a helper from a module, confirm it is exported (`grep "^export" <file>`). If not, either re-implement locally or add an explicit export — do not reach into module-private state. Plan module boundaries before writing so no file exceeds 5 exports or 300 lines; split early (e.g. `settings.ts` → `settings.ts` + `setting.ts`; `handlers.ts` → `handlers.ts` + `settingsHandlers.ts`).

**How to verify compliance**
`pnpm run check:god-modules` passes; `npx tsc --noEmit` reports no `TS2459`/`TS2305` for modules touched this session; each module has ≤5 named exports and ≤300 lines.

**References**

- Fixed in: commit `S-058: make all settings functional — backend persistence + 14 section forms with save bars`
- Related: `src/lib/mock/settingsHandlers.ts`, `src/lib/ipc/setting.ts`, `src/lib/ipc/settings.ts`, `src/lib/mock/handlers.ts`

## L-021: Under RTL (`dir="rtl"`), flex source order is visually mirrored — use `dir="ltr"` on ordered header clusters

- **Date:** 2026-12-22
- **Session:** S-062
- **Status:** active
- **Severity:** medium
- **Scope:** area:ui
- **Tags:** rtl, direction, flex, layout, shell

**Trigger**
Laying out ordered header clusters (e.g. "leftmost: logout → bell → calendar; center: name; right: avatar") inside a page that is `dir="rtl"`, assuming source order equals visual order.

**What went wrong**
`TopBar` used `flex justify-between` with source order `[logout][bell][calendar] | [name] | [avatar]` inside an RTL page. In `dir="rtl"`, flexbox reverses the main axis, so the clusters rendered visually mirrored: logout appeared on the visual right and the avatar on the visual left — the opposite of the requested order.

**Rule**
When a specific visual left-to-right cluster order matters under RTL, set `dir="ltr"` on the container (or use explicit `start`/`end`/`ml`/`mr` logical utilities) so source order matches visual order. Verify in the running app / built CSS, not just JSX — `tsc` and Vite pass regardless of visual mirroring.

**How to verify compliance**

- `grep -rn 'dir="rtl"' src/components/shell/` — any container holding an ordered left→right cluster must carry an overriding `dir="ltr"` (or explicit start/end positioning).
- Confirm cluster order visually in the dev app under RTL.

**References**

- Corrected in: `src/components/shell/TopBar.tsx` (header `dir="ltr"`)
- Related: L-011 (hidden+fixed), L-017 (conflicting CSS utilities)

---

## L-022: Do not double-center a width-constrained element — apply `mx-auto` to the constrained element, not a parent flex-center

- **Date:** 2026-12-22
- **Session:** S-077
- **Status:** active
- **Severity:** medium
- **Scope:** area:ui
- **Tags:** centering, layout, flex, mx-auto, rtl

**Trigger**
Building an add/edit page where a width-constrained element (e.g. a form with `max-w-3xl`) must sit centered on the page, under `dir="rtl"`.

**What went wrong**
`ContactEditorPage` wrapped everything in `<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>` and put `max-w-3xl` (no `mx-auto`) on the form inside it. Under RTL the flex-center did not actually center the constrained-width form — it sat edge-aligned. Corrected version: remove the parent flex-center and add `mx-auto` to the width-constrained element itself (`max-w-3xl mx-auto`).

**Rule**
Apply horizontal centering via `mx-auto` on the width-constrained element, not via a parent `flex justify-center` container. A page gets one `mx-auto` constraint only — do not double-constrain. Verify visually in the running dev app, not just JSX.

**How to verify compliance**

- `grep -rn "justifyContent: 'center'" src/pages/ src/components/` — any page shell centering a constrained-width element must pair it with `mx-auto` on that element, or use `mx-auto` alone.
- Confirm the element is visually centered in the dev app under RTL.

**References**

- Corrected in: `src/components/contact/ContactEditorForm.tsx` (`max-w-3xl mx-auto`, S-077)
- Related: L-021 (RTL direction)

---

## L-023: Under RTL, prev/next arrow nav is icon-only (`←`/`→`) with `direction: 'ltr'` — never localized text labels, which flip visual meaning

- **Date:** 2026-12-22
- **Session:** S-078
- **Status:** active
- **Severity:** medium
- **Scope:** area:ui
- **Tags:** rtl, navigation, arrows, direction

**Trigger**
Adding a prev/next contact navigator to the contact detail view (`مشاهده جزئیات مخاطب`) so users can move between contacts without returning to the list.

**What went wrong**
Initial design used localized text labels ("قبلی" / "بعدی") inside the nav strip. Under `dir="rtl"`, flex reverses the main axis, so the visual placement of previous/next relative to the arrows becomes ambiguous, and the word order itself reads right-to-left — a user could tap the wrong arrow.

**Rule**
Prev/next navigation under RTL is icon-only: `←` on the left (previous), `→` on the right (next), wrapped in a container with `direction: 'ltr'` (or `dir="ltr"`) so the arrows keep their universal left=previous / right=next meaning. Add a position counter (`مخاطب X از Y`) in the center. Disabled states at list boundaries.

**How to verify compliance**

- `grep -rn "قبلی\|بعدی" src/components/contact/` — no prev/next text labels in contact detail nav.
- Confirm `direction: 'ltr'` (or `dir="ltr"`) on the nav strip container; `←` visually left, `→` visually right in the dev app under RTL.

**References**

- Corrected in: `src/components/contact/ContactEditorView.tsx` (icon-only arrows + `direction: 'ltr'`, S-078); `src/pages/ContactEditorPage.tsx` (neighbor id computation)
- Related: L-021 (RTL direction)

---

## L-024: God-module gate covers every `src/` file (including `src/lib/mock/*`); type modules count exports (≤5)

- **Date:** 2026-12-23
- **Session:** S-083
- **Status:** active
- **Severity:** medium
- **Scope:** area:architecture
- **Tags:** architecture, god-modules, mock, types, exports

**Trigger**
Adding invoice IPC dispatch and a complete invoice type module while keeping `check:god-modules` green.

**What went wrong**
The first pass added a dispatch block to `src/lib/mock/handlers.ts` (299 → 301 lines) and kept
six exports in `src/types/invoice.ts` (limit 5). Both failed the gate. Fixed by compacting the
dispatch to one `Set`/early-return line and moving `InvoiceLineInput` into its own module
(`types/invoiceLineInput.ts`), re-exported through the barrel.

**Rule**
`check:god-modules` applies to every file under `src/` (≤300 lines, ≤5 named exports), including
mock/helpers/type modules. When adding a command handler or a new type surface, budget lines and
exports before editing; compact dispatch (single `Set` + early return) or extract a helper module
when a file approaches the cap. Re-run `check:god-modules` after every frontend edit.

**How to verify compliance**
`node scripts/check-god-modules.mjs` must print no violations for touched files.

**References**

- Corrected in: `src/lib/mock/handlers.ts` (compact dispatch), `src/types/invoice.ts` (5 exports),
  new `src/types/invoiceLineInput.ts`
- Related: L-009 (god modules), D-024 (waiver scope is `check:session`, not god-modules)

---

## L-025: Standardize screens with dedicated `XDataTable`/`XTableRow`, not the generic `DataTable`

- **Date:** 2026-12-23
- **Session:** S-084
- **Status:** active
- **Severity:** medium
- **Scope:** area:ui
- **Tags:** ui, table, conventions, consistency

**Trigger**
A first pass at the Trial Balance screen used the generic `DataTable` with custom column renderers
and a bare wrapper; the result did not match the established product/invoice table style (header
helper, row hover, badges, mono code chip, tabular-nums).

**What went wrong**
`DataTable` is a generic primitive styled with CSS variables and plain cells; reusing it for a
styled business list diverges from the `ProductDataTable`/`InvoiceDataTable` + `…TableRow` pattern
that the codebase treats as canonical. The mismatch was caught by user review, not by a gate.

**Rule**
When standardizing a list/data screen, split it into a dedicated `XDataTable` (shared `headerCell`
helper, sort props, amber active state) and `XTableRow` (px-4 py-4 cells, hover background, badges,
mono/technical chips, tabular-nums, right-aligned money). Use the generic `DataTable` only for
truly generic/quick lists, not as the styling target for standardized screens. Reuse the established
tokens/helpers rather than re-declaring colors.

**How to verify compliance**
Diff the new table against `ProductDataTable`/`InvoiceDataTable` and `…TableRow` for header, cell,
hover, badge, and money conventions; run `check:god-modules` and scoped `tsc`; build.

**References**

- Corrected in: `src/components/trialBalance/TrialBalanceDataTable.tsx`,
  `src/components/trialBalance/TrialBalanceTableRow.tsx`, `src/pages/TrialBalancePage.tsx`
- Related: L-009 (god modules), L-024 (mock/type module budget)

---

## L-026: Record R3 web research when touching docs/MAP.md or AGENTS.md

- **Date:** 2026-12-23
- **Session:** S-095
- **Status:** active
- **Severity:** medium
- **Scope:** process
- **Tags:** recon, research, verify

**Trigger**
`npm run check:research` fires trigger R3 whenever the working-tree diff includes `docs/MAP.md` or `AGENTS.md`. The RECON.md "Web Research Performed" section must contain a `| R3 |` table row (not just "none").

**What went wrong**
Initial RECON.md §7 said "no external triggers fired ... Result: none." `check:research` failed because R3 was triggered by the `docs/MAP.md` + `AGENTS.md` edits and §7 had no `| R3 |` row.

**Rule**
Whenever `docs/MAP.md` or `AGENTS.md` is edited in a session, record R3 in RECON.md §7 with a `| R3 |` table row (trigger, query, sources, date, findings, decision impact) — even if the decision is an internal convention with no external dependency.

**How to verify compliance**
`pnpm run check:research` prints ✅ Web research traceability OK.

**References**

- Corrected in: `sessions/RECON.md` §7
- Related: check-research.mjs, R3 trigger

---

## L-027: Test parent-owned callback patches by asserting the callback; rerender for derived UI

- **Date:** 2026-12-24
- **Session:** S-111
- **Status:** active
- **Severity:** medium
- **Scope:** area:ui
- **Tags:** tests, react, forms

**Trigger**
Adding the invoice line product picker: the table calls `onLineChange` with a patch, but the test treated the mock callback as if it updated the component. After selecting a non-IRR product, the rendered note (derived from `line.productId`) did not appear, and the first test failed on a missing text. A second failure came from `Partial<typeof baseLine>` inferring `productId: null`, rejecting a string override.

**What went wrong**
The test asserted UI that depends on state the parent owns without rerendering with the patched props, and used an inferred constant type too narrowly for override fixtures.

**Rule**
When a child reports a patch to parent-owned state, assert the callback arguments for the patch behavior. To test derived UI (notes, totals, fallback options), rerender the child with the patched props or lift the derived logic into a pure function. Type override fixtures explicitly (`productId: null as string | null` or a dedicated line type) so optional strings are accepted.

**How to verify compliance**
For each child-reported patch test, check whether the assertion targets the callback or rendered state; if rendered, confirm a `rerender` with the updated props exists. Run `npx tsc --noEmit` and the focused vitest file.

**References**

- Corrected in: `src/components/invoice/InvoiceLineTable.test.tsx` (added a rendered-note test with patched props; typed `baseLine.productId` as `string | null`)
- Related: D-089, L-024

---

## L-028: Keep free helpers outside trait impl blocks; assert balanced totals early

- **Date:** 2026-12-24
- **Session:** S-112
- **Status:** active
- **Severity:** medium
- **Scope:** area:rust
- **Tags:** rust, architecture, tests

**Trigger**
Adding the G5 posting path: free helpers (`replace_invoice_lines_tx`,
`update_invoice_draft_tx`) were inserted inside `impl InvoiceRepository for
SqliteInvoiceRepo`, which made them invalid trait members (`E0449: method ... is
public`, `no method named replace...`/implicit `Self` errors) until the impl was
closed and the helpers moved to module scope.

**What went wrong**
The helper text was inserted before `impl InvoiceRepository`'s closing brace while
still inside the trait impl. The compiler rejected `pub(crate)` on a trait method and
the helper's `Self::` call. A second pass added the AR debit for `net_invoice_minor`
only after test balance assertions caught `debits 0 != credits <net+inventory+cash>`.

**Rule**
When adding helper functions to a repository impl, close the `impl` block before
module-scope helpers and call them unqualified (or `<Type>::helper` only for genuine
inherent impl methods). Prefer `cargo fmt --check` + `cargo clippy -- -D warnings`

- targeted `cargo test` immediately after adding helpers. Assert debit/credit totals
  and per-account sides in integration tests, not just "an entry exists"; a missing
  balancing line passes a shallow insert test but fails the per-currency invariant.

**How to verify compliance**
`cargo fmt --check`, `cargo clippy -- -D warnings`, and `cargo test` green; an
integration test asserts total debits == total credits and the expected AR/revenue/
COGS/cash sides for the posting case.

**References**

- Corrected in: `src-tauri/src/infrastructure/invoice_repo.rs` (helpers moved out of
  the trait impl), `src-tauri/src/application/posting.rs` (AR debit line), and
  `src-tauri/src/infrastructure/posting_repo.rs` (balance assertions)
- Related: D-090, L-006 (test fixtures/FK), L-027

## L-029: Do not split a create that must satisfy NOT NULL/FK constraints across commands (S-141)

- **Trigger:** `onboarding_create_user` inserted a workspace row without `user_id`/`profile_json`, violating migration 007's NOT NULL constraints at runtime; partial workspace/COA state could persist on failure.
- **Rule:** When a schema requires a parent row (user) before a child (workspace) and NOT NULL columns, perform creation in a single transaction that inserts the parent first, then the child with FK + payload, then dependents; retire the split command rather than patching columns ad hoc.

---

## L-030: Journal line date must be read from `journal_entries`, not `journal_lines`

- **Date:** 2026-12-27
- **Session:** S-144
- **Status:** active
- **Severity:** medium
- **Scope:** area:data
- **Tags:** rust, sql, reports, tests

**Trigger**
Writing report SQL that filters journal lines by date.

**What went wrong**
The `general_ledger` repo SQL filtered on `l.date` (journal_lines), but `journal_lines` has no
`date` column — the date lives on `journal_entries` (`e.date`). P&L and balance_sheet happened to
work because they project `e.date` into a subquery aliased `l`. The defect only surfaced via a test
that actually executed the query against a real (in-memory) schema.

**Rule**
When filtering journal lines by date, always join `journal_entries` and filter on `e.date`;
never reference `journal_lines.date` (it does not exist). Prove report SQL with an executing test
against a migrated in-memory schema, not by inspection.

**How to verify compliance**
`grep -rn "l\.date" src-tauri/` must return nothing for report SQL; `cargo test` report repo tests
pass against a real migrated schema.

**References**

- Corrected in: commit `07b7fbc` (`src-tauri/src/infrastructure/report_repo.rs`)
- Related: L-005 (prove report arithmetic with boundary test)

## L-031: Check journal-line/invoice linkage before designing aging reports

- **Date:** 2026-12-27
- **Session:** S-145
- **Status:** active
- **Severity:** medium
- **Scope:** area:data
- **Tags:** reports, data-model, aging, gap-analysis

**Trigger**
Designing an AR/AP Aging report (or any aging/subsidiary-ledger report) before confirming whether `journal_lines` carries invoice references and whether the invoice entities the report depends on exist.

**What went wrong**
Roadmap spec §5.10 calls for AR/AP Aging by invoice due dates + payment allocations. The first-pass design assumed invoice-level aging, but `journal_lines` has no `invoice_id` column and there is no AP invoice entity; migrations 001–025 are frozen and no new migration is allowed, so that design is unimplementable in v1. Corrected scope: GL-based FIFO aging of trade AR/AP accounts (1210/1220/2110/2120) under the existing `get_ar_ap_aging(as_of) -> Vec<AgingRow>` contract (D-113).

**Rule**
Before designing any aging report, verify the journal-line/invoice linkage (`journal_lines.invoice_id`) and the existence of the invoice/payment-entity tables the report needs. If absent, fall back to GL-based aging of trade accounts under the existing row contract, and record the data-model constraint as a decision.

**How to verify compliance**
`grep -n "invoice_id" src-tauri/migrations/*.sql` returns no match on `journal_lines`; no `ap_invoices`/`invoice` aging entity exists in migrations 001–025; the report compiles and tests pass against `get_ar_ap_aging(as_of)` with no schema, signature, or migration change (`cargo test` green).

**References**

- Corrected in: D-113; `src-tauri/src/infrastructure/report_repo.rs` `get_ar_ap_aging` (GL-based FIFO, S-145)
- Related: D-113, L-030

## New lessons appended in S-001

### L-031
- **Severity:** low
- **Scope:** ui, copy, persian-numerals
- **Tags:** copy, localisation, visual-consistency

**Trigger:** Mixed English `v1` in SyncSection label alongside Persian text; also `تنهایی` → `خاص` copy fix in AboutSection

**What went wrong**
The SyncSection label read `همگام‌سازی ابری (غیرفعال در v1 — صرف locale)` with raw English `v1`, and the AboutSection footer had `تنهایی` (lonely) instead of `خاص` (private). Both are Persian localisation oversights.

**Rule**
Always format version labels with Persian numerals when the UI is Persian-first/RTL. Run `grep -n "v1\|v2" src/components/settings/` and ensure all version tokens use Persian-Indic digits (۰۱۲۳۴۵۶۷۸۹) or consistent `نسخه ۱` format. For copy descriptors referring to privacy/aloneness, verify the correct Persian adjective: `خاص` (private) not `تنهایی` (lonely) or `تهاجمی` (aggressive).

**How to verify compliance**
`grep -n "v1\|v2" src/components/settings/SyncSection.tsx` should show Persian numeral `۱` not raw `v1`. Copy descriptors for privacy status should use `خاص` not `تنهایی` or `تهاجمی`.

### L-032
- **Severity:** medium
- **Scope:** ui, toggle, rtl
- **Tags:** toggle, theming, rtl

**Trigger:** Native white/grey checkbox in NotificationsSection didn't match the amber theme

**What went wrong**
The NotificationsSection used a native `<input type="checkbox">` which appeared as a disconnected white/grey square with no visual connection to the app's amber-primary theme. In RTL layout, native checkboxes also have inconsistent rendering across Windows vs other platforms.

**Rule**
Never use native `<input type="checkbox">` for primary controls in themed RTL React UIs. Always implement custom toggle switches using styled `<span>` elements for the track and thumb, with proper `transform` animations for checked state. Ensure the custom control's colors match the design system (primary: `#F59E0B` track, appropriate thumb contrast).

**How to verify compliance**
Custom toggle should use `bg-primary` (or appropriate theme color) for the track, with a thumb that translates `translateX(6px)` when checked. Native checkboxes should be replaced across all settings sections. Visual inspection confirms no white/grey squares appear in themed areas.

### L-033
- **Severity:** medium
- **Scope:** copy, translation, persian
- **Tags:** translation, copy-editing

**Trigger:** `تنهایی` (lonely) used in AboutSection footer philosophy text

**What went wrong**
The footer text read `لجر یک برنامه حسابداری دسکتاپ، locale و تنهایی است` using `تنهایی` (lonely/solitary) to describe a local-only desktop accounting app. This is incorrect Persian — the correct adjective for "private/local-only" is `خاص` (private).

**Rule**
When describing a local-only/private desktop application in Persian, use `خاص` (private, personal) not `تنهایی` (lonely/solitary) or `تهاجمی` (aggressive). These three adjectives are not interchangeable:
- `خاص` = private/personal (correct for "local-only app")
- `تنهایی` = lonely/solitary (emotional state, not appropriate)
- `تهاجمی` = aggressive (completely wrong context)

**How to verify compliance**
Footer copy should read `خاص` not `تنهایی` or `تهاجمی`. `grep` the AboutSection footer for these three terms and confirm only `خاص` is present.

### L-034
- **Severity:** medium
- **Scope:** ux, danger-tint, css
- **Tags:** design, css, ux

**Trigger:** Restore button in BackupRestoreSection had harsh full-red border

**What went wrong**
TheRestore button used `variant="destructive"` with a full solid red border (`borderColor: var(--color-danger-500)`) around the entire card section. This violates the borderless card design language (`#1A1E27` cards with `border: none`) and increases perceived risk severity beyond what's warranted for a data operation.

**Rule**
Destructive action buttons should use soft danger tint styling rather than full borders: `background: rgba(239,68,68,0.16); color: #FCA5A5; border: 1px solid rgba(239,68,68,0.4); border-radius: 8; height: 34px; font-weight: 600; padding: 0 16px`. This maintains warning semantics while respecting the card design language and providing better contrast readability.

**How to verify compliance**
BackupRestoreSection Restore button should use the soft danger tint style above, not `variant="destructive"` with full red border. Visual inspection confirms no full-solid-red borders on borderless cards.

**How to verify compliance**
Run `npm run build` and confirm no new TypeScript errors. Visual inspection of the Restore card shows `border border-danger/20` (soft tint) not a full red border.

### L-035: Never cast unknown Tauri/IPC errors to `Error` — centralize a tested extractor

- **Date:** 2027-01-01
- **Session:** S-172
- **Status:** active
- **Severity:** medium
- **Scope:** global
- **Tags:** tauri, errors, onboarding, tests

**Trigger**
Profile creation displayed the literal text `"undefined"` after a Tauri rejection. The code cast every rejection to `Error` and read `.message`, but the runtime value can be an `AppError` object, a plain string, an `Error`, or a JSON-serialized string. Several onboarding call sites each made their own assumption.

**What went wrong**
The cast silently produced `undefined` for non-`Error` rejections, so users saw no real cause. The fix centralizes extraction in `getErrorMessage` and duplicate detection in `isDuplicateUsernameError`, and uses them at `CreateProfileScreen`, `App`, and the password modals.

**Rule**
Never cast an unknown Tauri/IPC error to `Error`. Use one tested shared extractor that handles `null`/`undefined`, `Error`, `{ code, message }`/object keys `message`, `error`, `detail`, `reason`, plain strings, and JSON-string payloads. Add a test per shape plus a false-positive duplicate test (`no such column: users.username`). Apply it at every onboarding IPC boundary and log the full original rejection before showing the localized message.

**How to verify compliance**
`pnpm vitest run src/onboarding/utils/errors.test.ts` passes 9/9, including JSON-string/plain-string/unknown-object cases and the false-positive column test. `pnpm vitest run src/onboarding` passes 37/37. `grep -R "(error as Error).message" src/onboarding` returns no active call-site matches; only the shared helper/comment patterns remain. `pnpm build` passes.

**References**

- Corrected in: `src/onboarding/utils/errors.ts`, `src/onboarding/utils/errors.test.ts`, `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/hooks/useCreateProfile.ts`
- Related: D-121, L-013, L-007

### L-036: Tauri command args are camelCase — use camelCase keys and enforce the contract in the fake backend

- **Date:** 2027-01-01
- **Session:** S-174
- **Status:** active
- **Severity:** high
- **Scope:** global
- **Tags:** tauri, typescript, onboarding, errors, tests

**Trigger**
Profile creation failed with `missing required key businessName` because the frontend sent `business_name` (and other snake_case keys) for Rust parameters `business_name`/`fiscal_year_start`/`coa_template`/`security_answers`. The mock/fake backend accepted both key styles, so the contract mismatch was not caught in tests.

**What went wrong**
The code assumed the invoke key equals the Rust parameter name. Tauri v2 exposes snake_case Rust parameters as camelCase command args. A permissive fake backend masked the defect until a real Tauri invocation.

**Rule**
Use camelCase keys in `invoke` for snake_case Rust command parameters. Make the fake backend Tauri-like: enforce required camelCase keys and throw a `missing required key` error when absent. Add a hook test asserting the exact camelCase payload and a UI test for the clean missing-key error. Do not rely on a mock that accepts both key styles.

**How to verify compliance**
`pnpm vitest run src/onboarding` passes 41/41, including the camelCase hook expectation, the fake backend's missing-key enforcement, the empty-Business-Name validation test, and the clean Persian missing-key error test. `pnpm build` passes. `grep -R "business_name:" src/onboarding/hooks/useCreateProfile.ts` returns no active snake_case key; the Rust-side parameter remains `business_name` and the data model keeps it required.

**References**

- Corrected in: `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/CreateProfileScreen.test.tsx`, `src/onboarding/utils/errors.ts`
- Related: D-124, L-035

## L-037: Struct-parameter commands need an `input`/`params` envelope — audit every invoke wrapper

- **Date:** 2027-01-01
- **Session:** S-176
- **Status:** active
- **Severity:** high
- **Scope:** global
- **Tags:** tauri, typescript, ipc, serialization, tests

**Trigger**
Enabling modules from a profile failed with `invalid args `input` for command `set_profile_modules`: command set_profile_modules missing required key input`. The frontend sent flat `{ profile_id, modules }`, but the Rust command takes `input: SetProfileModulesInput`; Tauri exposes a top-level struct argument under `input`, while the struct's fields stay snake_case (`profile_id`, `modules`). The mock accepted both shapes, so tests missed it.

**What went wrong**
The code assumed the invoke key equals the Rust parameter name for every command and that a struct payload could be flattened. The same latent bug affected `onboarding_change_password` (`params`), the six fiscal-period commands, five notifications, three document-numbering calls, `normalize_persian`, and `rial_to_toman`/`toman_to_rial`. The module-toggle UI also had a Save button that was not wired to the IPC change and did not refresh/rollback.

**Rule**
When a Rust command takes a struct/object parameter, send it under the Tauri-generated key (`input` for `input: T`, `params` for `params: T`) and preserve serde field names (snake_case unless `rename_all`). Prefer a shared `invokeStruct` helper for struct params; add a contract test whose fake backend enforces the exact envelope and rejects flat payloads. Audit every invoke wrapper after a struct-param command change; do not rely on a permissive mock. If a UI change adds or changes a save path, include the IPC call, refresh, and rollback behavior; remove dead save controls.

**How to verify compliance**
`pnpm vitest run src/lib/ipc/structArgs.test.ts src/lib/ipc/document_numbering.test.ts src/components/settings/ModuleTogglesSection.test.tsx` passes 12/12; full `pnpm vitest run` is 158/172 with the same 14 pre-existing failures; `pnpm exec tsc --noEmit` is clean; `pnpm build` passes; `check:layers`, `check:modules`, and `check:session` pass. `grep -R "set_profile_modules" src/lib/ipc` shows the `invokeStruct` call with `{ input: { profile_id, modules } }`; the fake backend rejects a flat payload.

**References**

- Corrected in: `src/lib/ipc/invokeStruct.ts`, `src/lib/ipc/profile.ts`, `src/lib/ipc/onboarding-auth.ts`, `src/lib/ipc/fiscalPeriod.ts`, `src/lib/ipc/notifications.ts`, `src/lib/ipc/document_numbering.ts`, `src/lib/ipc/persian.ts`, `src/lib/ipc/rialToman.ts`, `src/lib/mock/handlers.ts`, `src/components/settings/ModuleTogglesSection.tsx`
- Related: D-126, L-036
