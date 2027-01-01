# CONVENTIONS.md — How We Write Code Here

> Read at session start. Follow by default. Breaking a rule requires justification in
> the plan (Phase 2) — "I did not read it" is not a justification.
>
> Rules marked **[enforced]** are checked by the linter or CI. Rules marked **[review]**
> are checked by a human reviewer. Rules marked **[strict]** are checked by a grep in
> the pre-commit hook.
>
> Rules marked **[inferred]** were inferred at setup from the stack and must be confirmed
> by the human.
>
> Fill every section. If a section does not apply to your stack, write
> "N/A — <reason>" rather than deleting it.

---

## 1. Language and tooling

| Item               | Choice                                          | Config file                 |
| ------------------ | ----------------------------------------------- | --------------------------- |
| Backend language   | Rust (stable, edition 2021) **[inferred]**      | `src-tauri/Cargo.toml`      |
| Frontend language  | TypeScript (strict) **[inferred]**              | `tsconfig.json`             |
| App framework      | Tauri 2                                         | `src-tauri/tauri.conf.json` |
| Frontend framework | TBD in S-001 (React/Svelte/Vue)                 | `package.json`              |
| Package manager    | pnpm                                            | `pnpm-lock.yaml`            |
| Rust formatter     | `rustfmt`                                       | `rustfmt.toml` (optional)   |
| Rust linter        | `clippy` (deny warnings)                        | `src-tauri/Cargo.toml`      |
| JS/TS linter       | ESLint (flat config) **[inferred]**             | `eslint.config.js`          |
| JS/TS formatter    | Prettier **[inferred]**                         | `.prettierrc`               |
| Type-check         | `tsc --noEmit`                                  | `tsconfig.json`             |
| DB                 | SQLite via `sqlx` or `rusqlite` (decided S-001) | `src-tauri/migrations/`     |

**Non-negotiables:**

- `cargo clippy -- -D warnings` passes with zero warnings before commit. **[enforced]**
- `cargo fmt --check` passes. Formatter is authoritative; never hand-format Rust. **[enforced]**
- `strict: true` in `tsconfig.json`. Never `any` unless annotated with a reason. **[inferred]**
- Money is integer minor units, never floats (`LESSONS.md` L-001). **[strict]**

---

## 2. File and folder layout

### Naming

| Kind                | Convention                                   | Example                       |
| ------------------- | -------------------------------------------- | ----------------------------- |
| Rust modules        | `snake_case.rs`                              | `journal_entry.rs`            |
| Rust types          | `PascalCase`                                 | `JournalEntry`, `Money`       |
| Rust functions/vars | `snake_case`                                 | `post_entry`, `trial_balance` |
| Rust constants      | `SCREAMING_SNAKE`                            | `MAX_ENTRY_LINES`             |
| TS components       | `PascalCase.tsx`                             | `JournalGrid.tsx`             |
| TS modules          | `camelCase.ts`, named after primary export   | `postEntry.ts`                |
| Tests (Rust)        | `#[cfg(test)] mod tests` in-file or `tests/` | `money.rs`                    |
| Tests (TS)          | colocated `<name>.test.ts(x)`                | `money.test.ts`               |
| Directories         | `snake_case` (Rust) / `kebab-case` (web)     | `journal/`                    |

**[review]** Files are named after their primary export, not their parent folder.

### Structure

- **One concept per file.** A file exports one primary thing plus close helpers.
- **Barrel imports (`mod.rs` re-exports only) are discouraged** in domain/application
  code; import the concrete module. See `LESSONS.md` L-001 (adapted).
- **Colocation beats abstraction.** Put a helper next to its only caller.
- **`src-tauri/src/domain/`** is pure domain logic — no I/O, no DB, no Tauri.
- **`src-tauri/src/application/`** holds use cases and port interfaces.
- **`src-tauri/src/infrastructure/`** and **`src-tauri/src/db/`** hold adapters (SQLite).
- **`src-tauri/src/commands/`** holds `#[tauri::command]` functions (the API surface).
- **`src/`** is the webview UI; it talks to the backend only via Tauri commands/events.

**[strict]** `src-tauri/src/domain/` must not import `tauri`, `sqlx`, `rusqlite`, or any
other infrastructure crate.

### Test file placement

- Rust unit tests: in-file `#[cfg(test)]` or `src-tauri/tests/`.
- Frontend tests: colocated or `tests/` per chosen framework.

---

## 3. Imports

### Rust

- Group: std → external crates → `crate::` / `super::` — separated by blank lines.
  `rustfmt` with `group_imports = "StdExternalCrate"` enforces this. **[enforced]**
- Prefer `use crate::domain::money::Money;` over deep `super::super::` chains.
- No glob imports (`use foo::*;`) except in tests. **[review]**

### TypeScript

```ts
// 1. Node built-ins
import { readFile } from 'node:fs/promises';

// 2. External packages
import { z } from 'zod';

// 3. Internal aliases (@/)
import { api } from '@/lib/api';

// 4. Relative imports
import { MoneyInput } from './MoneyInput';

// 5. Type-only imports (last, always with `import type`)
import type { JournalEntry } from './types';
```

- **Use `import type` for type-only imports.** **[inferred]**
- **Use the `@/` alias**, not deep relative paths. **[inferred]**

---

## 4. Typing

### Rust

- **No `unwrap()` / `expect()` in non-test code.** Return `Result` with a typed error
  (`thiserror`). **[strict]** `grep -rn "unwrap()" src-tauri/src/` must be empty outside tests.
- **Model money as a newtype** `Money { minor: i64, currency: Currency }` — never raw `f64`.
- **Make illegal states unrepresentable** with enums (e.g. entry status), not booleans.
- **`clippy::pedantic` is advisory**; fix what it flags or justify in the plan.

### TypeScript

- `strict: true`. No `any`; use `unknown` and narrow.
- Discriminated unions over optional fields for multi-shape state.
- Zod at the command boundary (mirror of the Rust validation).

---

## 5. UI (webview) — design convention

> Framework: React + Tailwind v4 + Vite (chosen S-001). The convention below is distilled
> from the inventory (`src/components/product/…`) and contacts (`src/components/contact/…`)
> UI. Every new entity screen (accounts, journal, invoice, …) follows this same anatomy
> and token set.

### 5.1 Design tokens (single source per domain)

Each domain module owns one `*Constants.ts` file (e.g. `productConstants.ts`,
`contactConstants.ts`) exporting:

| Token                       | Value                                | Use                                |
| --------------------------- | ------------------------------------ | ---------------------------------- |
| `BG`                        | `#0B0C0E`                            | page background                    |
| `SURFACE`                   | `#121418`                            | cards, toolbars, input backgrounds |
| `HOVER`                     | `#1A1D23`                            | row hover                          |
| `BORDER`                    | `1px solid rgba(255,255,255,0.07)`   | card/table borders, input borders  |
| `TEXT`                      | `#E4E4E7`                            | primary body text                  |
| `MUTED`                     | `#A1A1AA`                            | labels, secondary text             |
| `AMBER`                     | `#F59E0B`                            | primary actions, accent dot        |
| `EMERALD_BG`/`EMERALD_TEXT` | `rgba(16,185,129,0.12)` / `#34D399`  | active/positive state              |
| `ZINC_BG`/`ZINC_TEXT`       | `rgba(161,161,161,0.12)` / `#A1A1AA` | inactive/neutral state             |

Do **not** inline these hex values in components. Import from the domain constants file.
Adding a new domain color (e.g. category/type badges) goes in the same constants file as a
`*_BG` / `*_TEXT` pair, never as a magic string in JSX.

### 5.2 Page shell

- Outermost: `<div className="min-h-screen" dir="rtl" lang="fa" style={{ color: TEXT, minHeight: '100vh', fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif" }}>`.
- Content wrapper: `<div className="max-w-5xl mx-auto px-6 py-8">` (or `max-w-[1520px] mx-auto px-6 py-12` for wide detail views). One `mx-auto` constraint only — do not double-constrain.
- `dir="rtl"` on the page; ordered clusters (header actions, nav arrows, LTR input groups) get `dir="ltr"` on their container. See L-021 / §5.8.

### 5.3 Editor page anatomy

Every add/edit/view page composes exactly three parts, in order:

1. **Header** — title + subtitle + action cluster (back + edit-or-add). `justifyContent: 'space-between'`, `alignItems: 'center'`, `marginBottom: '24px'`.
2. **Body** — metadata bar (optional, view mode) then card grid (`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6` / `gap-8`).
3. **Sticky footer** (add/edit only) — `position: sticky; bottom: 0; borderTop: BORDER; padding: '14px 24px'; backdropFilter: 'blur(12px)'; zIndex: 10;` with cancel + primary buttons centered (`justifyContent: 'center'`, `gap: '10px'`).

Buttons (footer / actions):

- Cancel/secondary: transparent bg, `color: '#A1A1AA'`, border `1px solid rgba(255,255,255,0.10)`, `borderRadius: '8px'`, `padding: '10px 24px'`.
- Primary/save: `background: '#F59E0B'`, `color: '#0B0C0E'`, `borderRadius: '8px'`, `padding: '10px 24px'`, no border.
- Disabled state: `opacity: 0.5` (cancel) / `0.6` (save), `cursor: 'not-allowed'`, `transition: 'all 150ms'` / `'background 150ms'`.

### 5.4 Cards & sections

Card (read-only detail):

- `background: '#121418'`, `border: '1px solid rgba(255,255,255,0.07)'`, `borderRadius: '16px'`–`'20px'`, `padding: '20px'`–`'22px'`.
- Card header: amber dot (`8px`, `borderRadius: '50%'`, `background: '#F59E0B'`) + `h3` (`color: '#F4F4F5'`, `fontSize: '15px'`–`'17px'`, `fontWeight: '700'`, `margin: 0`, `letterSpacing: '-0.01em'`, `display: flex`, `alignItems: center`, `gap: '8px'`).
- Optional subtitle on the right (`color: '#71717A'`, `fontSize: '12px'`, `fontWeight: '500'`, `marginLeft: 'auto'`).

Section (form card): same surface/border/radius/padding, `marginBottom: '16px'`, header dot + title, children below in `flex flex-col gap-10` or a grid.

### 5.5 Field rows & inputs

`fieldRow` (read-only label/value): `display: flex; justifyContent: space-between; gap: 16px; marginBottom: 10px;` — label muted `#71717A` `13px` `fontWeight: 500`, value `TEXT` `14px`.

Form field (`Label` + input):

- Label: `text-sm font-medium`, `color: '#71717A'`, required fields marked ` *`.
- Input: `w-full px-3 py-2 text-sm`, `borderRadius: '8px'`, `border: BORDER`, `background: SURFACE`, `color: TEXT`, `outline: 'none'`, `transition: 'border-color 150ms'`, `minWidth: '280px'`.
- Error state: `borderColor: 'rgba(239,68,68,0.5)'`.
- LTR inputs (SKU, money, barcodes, codes, dates): `dir="ltr"`, `fontVariantNumeric: 'tabular-nums'`, monospace font (`'JetBrains Mono', Consolas, monospace`).

### 5.6 Status pills & type badges

Pill: `display: inline-flex; alignItems: center; gap: '6px'; fontSize: '12px'; fontWeight: '700'; padding: '4px 10px'; borderRadius: '8px';` + 8px dot (`width: '8px'`, `height: '8px'`, `borderRadius: '50%'`).

- Active/positive: `EMERALD_BG` / `EMERALD_TEXT`
- Inactive/neutral: `ZINC_BG` / `ZINC_TEXT`

Type/category badge: same pill shape, domain-specific `*_BG` / `*_TEXT` from constants.

### 5.7 List page anatomy

Header → filter toolbar → KPI strip → data table → pagination.

- **Page header** (`*PageHeader`): title `24px fontWeight 700` + subtitle `14px` muted, add button (`amberBtnStyle`) with icon + label.
- **Filter toolbar** (`*FilterToolbar`): surface card `borderRadius: '12px'` `padding: '16px 20px'`, `flex flex-wrap items-center justify-between gap-8`; search input (magnifier icon, `dir="auto"`, `paddingRight: '40px'`), type/status/sort selects (`dir="rtl"`, `selectStyle`), count pill on the right.
- **KPI strip** (`*KpiStrip`): `grid grid-cols-4 gap-6 mt-6 mb-8`; each card surface `borderRadius: '12px'` `padding: '16px'`, title muted `13px fontWeight 500`, value `20px fontWeight 700 tabular-nums`.
- **Data table** (`*DataTable` + `*TableRow`): overflow-x auto container `borderRadius: '12px'` `border: BORDER`; table `borderCollapse: separate; borderSpacing: 0`; header cells `textAlign: 'right'` `padding: '14px 16px'` `fontSize: '13px'` sort indicator `▲/▼`; rows `borderBottom: BORDER` hover `HOVER` transition `150ms`; action cell with ghost buttons (`32x32`, `borderRadius: '6px'`, inline-flex center, `transition: 'background 150ms, color 150ms'`), view=blue, edit=indigo, delete=zinc.

### 5.8 Money & number formatting

- All money stored as **integer minor units** (L-001). Display via `formatMoneyPlain(minor, 0, 'en-US')` + `toPersianDigits(...)` + ` تومان`.
- Money/number inputs: `fontVariantNumeric: 'tabular-nums'`, monospace, `dir="ltr"`.
- Never mix Persian digits into stored values; convert only at the display edge.

### 5.9 RTL rules (binding, see L-021)

- Page = `dir="rtl"`. Flex source order is visually mirrored under RTL.
- Ordered visual-left→right clusters (header actions, prev/next nav, pagination) → `dir="ltr"` on the container **or** explicit `start`/`end`/`ml`/`mr` logical utilities.
- LTR data fields (SKU, codes, money, barcodes) → `dir="ltr"` on the input.
- Verify in the running dev app / built CSS. `tsc` and Vite pass regardless of mirroring.

### 5.10 Component size & purity

- Presentational components are pure — no DB/Tauri calls inside; data via props/hooks.
- Split any component approaching ~150 lines (god-module gate: max 300 lines, max 5 exports — `check:god-modules`).
- One concept per file; colocate helpers next to their only caller.
- Every interactive element keyboard-reachable; every form field has `<label>` or `aria-label`; color is never the only state signal.

---

## 6. Backend / commands (Tauri)

- **The webview talks to Rust only through `#[tauri::command]` functions** in
  `src-tauri/src/commands/`. No direct DB access from the frontend.
- **Every command validates its input** before use and returns `Result<T, AppError>`.
- **Errors are typed.** Define `AppError` with `thiserror` and a stable `code` string.
  Never return bare strings. See §8.
- **Commands are thin.** They parse input, call an application use case, map the result.
  Business logic lives in `application/`, not in the command.
- **Capabilities are explicit.** Tauri v2 gates commands behind `capabilities/*.json`;
  add a permission when adding a command. **[strict]**

---

## 7. Data / DB

- **All DB access goes through the infrastructure/data layer.** No SQL in commands or UI.
  See `DECISIONS.md` D-003.
- **Every query is a named function.** No inline SQL strings scattered in services.
- **All SQL is parameterized.** Never format user input into SQL. **[strict]**
- **Migrations are forward-only and versioned.** Never edit an applied migration; add a
  new one. Names are `NNN_description`. **[strict]**
- **Transactions for multi-step writes** (e.g. posting a journal entry: insert entry +
  lines atomically).
- **Money columns are `INTEGER`** (minor units) plus a currency code; never `REAL`. **[strict]**
- **Timestamps are UTC** (`TEXT` ISO-8601 or integer epoch; be consistent).
- **Every foreign key has an index.** **[review]**

---

## 8. Error handling

- **One error type (Rust):** `AppError` via `thiserror`, with `code: &'static str`,
  `message: String`, and a variant per failure class.
- **Errors propagate** from domain → application → command; only the command maps to a
  user-facing message + code.
- **Never swallow errors.** No empty `catch {}` (TS) or `let _ =` on a `Result` (Rust). **[strict]**
- **Never log PII or financial identifiers in plaintext.**
- **User-facing messages are keyed by `code`**, not raw internal text.

---

## 9. Testing

The full test map is in `docs/TESTING.md`. Rules here are about _how_, not _what_.

- **Test names read as sentences:** `#[test] fn rejects_entry_with_unbalanced_debits()`.
- **No test touches the real network or a real user DB.** Use temp SQLite files.
- **No test depends on another test.** Each sets up its own data.
- **Invariants get property-style tests** where practical (e.g. random entries always balance).
- **Every bug fix gets a regression test** referencing the issue or lesson ID. **[review]**

---

## 10. Comments

- **Code should be self-explanatory.** Fix the code before adding a comment.
- **Explain _why_, never _what_.** `// increment i` is noise.
- **Every non-obvious workaround gets a comment with a link** to the issue or decision.
- **`TODO`/`FIXME` must include an owner and a reason:** `// TODO(alice): remove when D-012 lands`.
- **Do not commit commented-out code.** Delete it; git remembers. **[review]**

---

## 11. Commits and branches

### Branch names

- `feat/<short-name>`, `fix/<short-name>`, `chore/<short-name>`, `docs/<short-name>`

### Commit messages

Every commit starts with the session ID:

```
S-007: post balanced journal entries

- add Money newtype and balance invariant in domain
- add post_entry use case + SQLite repo
- audit: MAP.md § L1/L3 updated
```

Rules:

- **Subject ≤ 72 chars, imperative mood.**
- **Body is a bullet list of what changed.**
- **Reference the session ID in every commit.** **[strict]** See `LESSONS.md` L-008.
- **Do not commit secrets, `.env`, or generated artifacts.** **[enforced]**

### Minimum commits per session

Three: end of recon (if it produced files), end of implement, end of audit.

---

## 12. Security

- **Never commit secrets.** (No secrets in v1; revisit if integrations are added.)
- **All SQL is parameterized.** **[strict]**
- **All user input is validated at the command boundary.**
- **Encryption at rest is an OPEN gap** (see `docs/GAPS.md`) — do not assume the SQLite
  file is encrypted.
- **Dependencies are pinned** (Cargo.lock + pnpm-lock committed). Adding a dependency
  requires approval and a `DECISIONS.md` entry (`LESSONS.md` L-007, D-006).

---

## 13. Performance

- **Measure before optimizing.** No optimization without a number.
- **N+1 queries are bugs.** Review loops that hit the DB. **[review]**
- **Do not import an entire crate for one function** where a smaller alternative exists.
- **Bundle/binary size is checked in CI.** Regressions above an agreed threshold block merge.

---

## 14. Documentation

- **Every module has a top-of-file comment** naming its responsibility in one sentence.
- **Every non-trivial function has a doc comment** explaining the _why_.
- **`README.md` stays current** for setup. If setup changes, update it in the same commit.
- **`MAP.md` is updated in targeted sections during audit** — not appended to.
  See `LESSONS.md` L-006.

---

## 15. Definition of Done (per change)

A change is done when **all** of these are true:

- [ ] `npm run verify:full` is green locally
- [ ] New behavior has a test; changed behavior has an updated test
- [ ] No new clippy/rustfmt/lint warnings
- [ ] No new dependency without approval + `DECISIONS.md` entry
- [ ] Relevant `MAP.md` section updated (if architecture or a flow changed)
- [ ] Relevant `DECISIONS.md` entry added (if a choice was made)
- [ ] Relevant `LESSONS.md` entry added (if you were corrected)
- [ ] Gap Analysis present (if recon/plan) per `docs/GAPS.md`

---

## 16. Documentation Standards

> This section defines how we write, structure, and maintain documentation so that agents
> and humans can orient quickly without reading source code. Documentation is a
> first-class artifact — not an afterthought.

### 16.1 Documentation Philosophy

- **Agent-first:** Docs are written so a fresh agent can understand the system from docs
  alone. Code is for verification, not orientation.
- **Single source of truth:** Each fact lives in exactly one place. Cross-references
  point to the canonical location.
- **Durable over ephemeral:** Prefer updating `docs/` over `sessions/`. If it matters in
  two sessions, it belongs in `docs/`.
- **Freshness is mandatory:** Every doc has a `Last updated` header with date, session
  ID, and commit. Stale docs are worse than no docs.

### 16.2 Document Types and Required Structure

| Type                 | Location                    | Purpose                                           |
| -------------------- | --------------------------- | ------------------------------------------------- |
| **Project Charter**  | `docs/PROJECT.md`           | Goals, non-goals, constraints, stack              |
| **Architecture Map** | `docs/MAP.md`               | Codebase mind map (L0–L5)                         |
| **Decisions Log**    | `docs/DECISIONS.md`         | Locked architectural/technical choices            |
| **Lessons Log**      | `docs/LESSONS.md`           | Corrections, repeatable mistakes                  |
| **State Snapshot**   | `docs/STATE.md`             | Current project health, focus, blockers           |
| **Conventions**      | `docs/CONVENTIONS.md`       | How we write code (this file)                     |
| **Testing Guide**    | `docs/TESTING.md`           | Test map, commands, verification                  |
| **Glossary**         | `docs/GLOSSARY.md`          | Domain vocabulary + field mapping                 |
| **Gap Analysis**     | `docs/GAPS.md`              | Protocol for surfacing missing requirements/risks |
| **Deep-Dive Guide**  | `docs/deep-dives/<name>.md` | Detailed walkthrough of a module/flow             |

**Rule:** Create a new deep-dive when a module exceeds ~300 lines or has non-obvious
behavior.

### 16.3 Required Sections Per Document

Every document (except templates) must contain:

1. **Header** — Title, `Last updated: <YYYY-MM-DD> · session <S-NNN> · commit <hash>`
2. **Purpose** — One sentence.
3. **Scope** — Covered and explicitly out of scope.
4. **Body** — Structured content per the type.
5. **Cross-references** — Links to related docs, files, decisions, lessons.
6. **Change log** — Append-only table.

### 16.4 Update Triggers

| Trigger                       | Docs to Update                                | Phase     |
| ----------------------------- | --------------------------------------------- | --------- |
| New module added              | `MAP.md` L1; deep-dive if complex             | Audit     |
| Module responsibility changed | `MAP.md` L1                                   | Audit     |
| New architectural decision    | `DECISIONS.md`; `MAP.md` if structure changed | Audit     |
| New domain term               | `GLOSSARY.md` §2–§4                           | Implement |
| Coverage gap opened/closed    | `TESTING.md` §8                               | Audit     |
| Incident occurred             | `LESSONS.md`; `STATE.md`                      | Handoff   |
| Session closes                | `STATE.md` (overwrite); `HANDOFF.md`          | Close     |

### 16.5 Cross-Reference Rules

- **Verifiable:** Every cross-reference uses a file path and section anchor.
- **Decision → Code:** Every `DECISIONS.md` entry lists touched files.

### 16.6 Freshness Signals

- **Header date** must match the last session that modified the doc's substance.
- **Stale threshold** — `Last updated` > 30 days on an active area → flagged Yellow in `STATE.md` §2.

### 16.7 Agent Documentation Protocol

**At session start (Recon):** read `docs/` in `AGENTS.md` §1 order; verify freshness headers; flag stale in `RECON.md`.
**During implementation:** new module → draft deep-dive or flag for audit; new domain term → `GLOSSARY.md` same commit.
**At audit:** update `MAP.md`/`DECISIONS.md`/`LESSONS.md` in targeted sections only.

---

## 17. Architectural Rules

> **Layered Architecture + Module Registry.** The governing model for code structure.

### 17.1 Layer Definitions

| Layer              | Purpose                             | Paths (Rust)                                         | Imports From                |
| ------------------ | ----------------------------------- | ---------------------------------------------------- | --------------------------- |
| **Domain**         | Entities, value objects, invariants | `src-tauri/src/domain/`                              | — (no internal imports)     |
| **Application**    | Use cases, ports                    | `src-tauri/src/application/`                         | Domain                      |
| **Infrastructure** | SQLite adapters, repos, migrations  | `src-tauri/src/infrastructure/`, `src-tauri/src/db/` | Domain, Application         |
| **Presentation**   | Tauri commands + webview UI         | `src-tauri/src/commands/`, `src/`                    | Application, Infrastructure |

**Dependency Direction Rule (enforced by `npm run lint:layers`):**

- Domain never imports any other layer.
- Application imports only Domain.
- Infrastructure implements Application ports.
- Presentation imports Application + Infrastructure; never Domain directly.

### 17.2 Module Registry (MAP.md L1)

Every module must have an entry in `MAP.md` § L1. A module not in the registry does not
exist. Add the registry row in the same commit that creates the module.

### 17.3 Forbidden Patterns

| Pattern                                   | Why                            | Enforcement                 |
| ----------------------------------------- | ------------------------------ | --------------------------- |
| **God module** — >300 lines OR >5 exports | Hard to understand/test/change | `check:god-modules`         |
| **Layer skip** (Presentation → Domain)    | Violates dependency direction  | `lint:layers`               |
| **Barrel imports in domain/app code**     | Hides dependencies             | review / `LESSONS.md` L-001 |
| **Float money**                           | Silent cent drift              | `LESSONS.md` L-001, review  |

### 17.4 Existing-Resources Rule (binding)

Before writing custom domain/infrastructure code:

1. **Search** crates.io / GitHub for an existing, maintained crate.
2. **Record** findings in `RECON.md` § Web Research Performed (≥3 sources per R1).
3. **Decide** via a `DECISIONS.md` entry before adding the dependency.
4. **Prefer** the established crate; build custom only for a genuine, stated gap.

Vetted candidates live in `docs/MAP.md` § Existing resources.

### 17.5 Adding a New Module (Agent Checklist)

1. Choose layer (Domain/Application/Infrastructure/Presentation).
2. Add row to `MAP.md` L1 — same commit.
3. Create deep-dive if >100 lines or non-obvious.
4. Update `TESTING.md` §3 with test locations.
5. Run `npm run lint:layers`.
6. Commit with session ID.

---

## How to extend this file

Add a rule only if **all three** are true:

1. You have a concrete example of the rule being broken in this codebase.
2. The rule is checkable — by the linter, a grep, or a reviewer in under 10 seconds.
3. The rule is stable — you expect it to still be true three months from now.

If any is false, it is a preference, not a convention. Put it in `DECISIONS.md` as a
one-off choice, or leave it out.

## Spawn Prompt Template (PM)

Every worktree spawn prompt must include:

- Objective
- Acceptance criteria (numbered, observable)
- Files to change (paths)
- Context files to read (in order)
- Out of scope
- Phase instructions: Phase 1 recon -> RECON.md; Phase 2 plan in chat, wait for "go"; Phase 3 implement small increments; Phase 4 verify against acceptance criteria + npm run verify:full; Phase 5 audit diff-scoped; Phase 6 HANDOFF.md + STATE.md fold; Phase 7 close with commit `S-NNN: <summary>`.
- Commit message format
- Do-not-touch / fragile areas
- Environment prerequisites (node_modules, rustfmt, clippy)
