# DECISIONS.md — Locked Decisions

> **Append-only.** Never edit or delete a past entry. To change a decision, append a
> new entry whose `Supersedes:` field points at the old one, and change the old
> entry's **Status** line to `superseded by D-NNN`.
>
> Read this file at the start of every session (see `AGENTS.md` § 1). If you are about
> to propose something that contradicts an entry here, **stop and ask**. Do not
> silently "improve" a settled decision. Do not re-debate a `locked` entry.
>
> **When to add an entry:** any time you choose between two or more real alternatives
> and the choice is not trivially reversible. If it _is_ trivially reversible, do not
> add it — put it in `HANDOFF.md` § Deferred instead.

---

## Entry template (copy this block)

```markdown
## D-<NNN>: <short imperative title>

- **Date:** <YYYY-MM-DD>
- **Session:** <S-NNN>
- **Status:** proposed | accepted | locked | superseded by D-NNN
- **Supersedes:** <D-NNN or "—">
- **Deciders:** <names>
- **Tags:** <area: auth | data | api | ui | infra | architecture | process | …>

**Context**
Why are we deciding this now? What problem or trigger forced the choice?

**Options considered**

1. <Option A> — <pros / cons in one line>
2. <Option B> — <pros / cons in one line>
3. <Option C> — <pros / cons in one line>

**Decision**
The chosen option, in one or two sentences. Be specific about what is in and what is
out.

**Consequences**

- Positive: <what this unlocks or simplifies>
- Negative: <what this costs or blocks>
- Follow-up: <what must now be true elsewhere — schema change, doc update, ticket>

**Do not revisit unless**
<The concrete trigger that would justify reopening this. Be specific. "Performance
degrades past X" or "a customer requires Y". If you cannot name a trigger, the entry
is `locked` and this line is `N/A`.>

**References**

- Files touched: `<path>`, `<path>`
- Related decisions: <D-NNN, D-NNN or "—">
- External: <link or "—">
```

---

## Status meanings

| Status                | Meaning for the agent                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| `proposed`            | Under discussion. Agent may raise counterpoints. Do **not** implement against it yet. |
| `accepted`            | Current direction. Agent follows it.                                                  |
| `locked`              | Non-negotiable. Agent must not propose changes without an explicit human request.     |
| `superseded by D-NNN` | Historical only. Read for context; do not implement.                                  |

> Use `locked` sparingly — only for decisions where re-litigation has already cost real
> time, or where the cost of a wrong change is high (auth model, data model, public API
> shapes, licensing, infra boundaries). `accepted` is the right default for most entries.

---

## Index

> Keep this list in sync with the entries below. Newest first.

| D-127 | Release v0.1.3 with the S-176 struct-envelope fix; keep v0.1.2/v0.1.1 history | accepted | build | github | windows | release |
| D-126 | Use a shared struct-envelope IPC helper and audit every struct-param command | accepted | tauri | api | frontend | ipc | testing |
| D-122 | Full-screen control + hidden scrollbars with a single scroll container | accepted | ui | onboarding | shell |
| D-125 | Release v0.1.2 with the S-174 profile-creation fix; keep v0.1.1 history | accepted | build | github | windows |
| D-124 | Keep `business_name` required; align `onboarding_complete_setup` to Tauri camelCase args | accepted | tauri | frontend | onboarding | errors |
| D-123 | Release v0.1.1 as replacement/latest; keep v0.1.0 as history | accepted | build | github | windows |
| D-121 | Shared IPC error extraction + broad duplicate recovery | accepted | ui | api | onboarding |
| D-120 | Info-only manual restore in onboarding landing; full Tauri dialog plugin + restart-aware restore deferred | accepted | ui, onboarding, ux |
| D-118 | Publish the app repository and Windows releases publicly | accepted | build, github, distribution |
| D-117 | Brand the NSIS Windows installer with standard Tauri pages (A1) | accepted | build, windows, installers |
| D-110 | Password/login security policy — min length 8, lockout 5/15, Argon2-hashed single-use reset token, no pepper/MFA this phase | accepted | security, auth, data, api |
| D-109 | Auth primitives located in `src/onboarding/components/` (auth-scoped, not shared workspace primitives) | accepted | ui, onboarding |
| D-108 | `src/styles/tokens.css` is the canonical design-token source; `src/onboarding/styles/tokens.css` re-exports it | accepted | ui, architecture |
| D-101 | Wire document numbering into document create; persist `documents.number` | accepted | data, api, architecture, migration |
| D-100 | Document numbering — counter table keyed by (document_type, period_key), atomic ON CONFLICT ... RETURNING allocation | accepted | data, api, architecture, migration |
| D-096 | Iranian COA template — migration is schema-only, seeding via onboarding (Option B) | accepted | data, migration, onboarding, schema |
| D-095 | Canonical storage = whole Rials; Toman is display-only ÷10 | accepted | architecture, data, localization, money |
| D-094 | Custom pure-Rust Persian normalizer, zero new dependencies | accepted | architecture, dependencies, localization |
| D-093 | Durable repair-log audit table for opt-in repairs | accepted | data, accounting, repair, audit, migration |
| D-092 | Opt-in historical repair for `Sent` invoices | accepted | data, accounting, repair, diagnostics |
| D-091 | Read-only historical-repair inventory for `Sent` invoices | accepted | data, accounting, repair, diagnostics |
| D-090 | Transactional payment-aware invoice→journal posting (G5) | accepted | data, api, accounting, process |
| D-089 | Invoice line product picker — all products, IRR-only price auto-fill | accepted | ui, data, api |
| D-074 | Register Vazirmatn for PDF export | accepted | ui, pdf |
| D-073 | Backend-computed totals as single source of truth + rounding parity | accepted | data, api, ui |
| D-072 | AR / «مانده قبلی» balance source | accepted | data, ui |
| D-071 | Invoice numbering, lifecycle, and deletion rules | accepted | data, api, process |
| D-062 | /profile settings render flat with hairline dividers (no card nesting) | accepted | ui, ux |
| D-041 | Design tokens single-source — tokens.css wins, theme.css mirrors | accepted | ui, architecture |
| D-064 | Settings scoping — per-profile (FK → users.id) | accepted | data, architecture |
| D-063 | Settings persistence — canonical currency (integer minor units + RIAL) | accepted | data, architecture |
| D-062 | /profile settings render flat with hairline dividers (no card nesting) | accepted | ui, ux |
| D-061 | Avatar persistence via localStorage instead of Tauri command | accepted | ui, data |
| D-060 | /profile navigation is a primary tab rail with identity as a Profile tab | accepted | ui, ux |
| D-059 | S-047 calendar UX fixes — remove density, 24h week/day views, clickable year days | accepted | ui, calendar |
| D-058 | Calendar UI/UX redesign — card-based month, hour-grid week, focused hour-list day, density toggle, color-by-category (S-046) | accepted | ui, calendar |
| D-057 | Calendar UI/UX redesign — year/month/week/day views, summary bar, layer filters | accepted | ui, calendar |
| D-056 | Calendar feature — full calendar with CRUD, Jalali calendar, localStorage store (S-044) | accepted | ui, calendar |
| D-055 | CashFlowChart simplified to single-series AreaChart (S-043) | accepted | ui, charts |
| D-054 | Dashboard layout rebalance — fill empty space, add cash accounts panel, improve chart (S-042) | accepted | ui, dashboard |
| D-053 | Dashboard UI redesign — unified borderless card language, Option C (S-041) | accepted | ui, dashboard |
| D-052 | Sidebar sole navigation surface; TopBar chrome only; Toolbar removed (S-040) | accepted | ui, navigation |
| D-048 | Workspace dark-only charcoal + brass/gold accent, scoped via :root:has([data-workspace]) | accepted | ui, theme |
| D-047 | Home dashboard — money KPIs by ledger rules, Jalali monthly series, Recharts cashflow | accepted | data, ui, dashboard |
| D-046 | Mock data default-on in DEV — opt-out flag, MODE guard for tests | accepted | dev, testing |
| D-045 | Dark mode — tokens-only via [data-theme], no Tailwind dark: dual system | accepted | ui, theme |
| D-044 | Mock data layer — dev-only invoke shim, dynamically imported, fail-closed | accepted | dev, architecture |
| D-043 | Avatar navigates to /profile window; right nav panel visible from md | accepted | ui, navigation |
| D-042 | Dashboard always renders full chrome — skeleton while loading, onboarding card when empty | accepted | ui, dashboard |
| D-039 | Create-profile enters the shell directly; targeted shell polish only | accepted | onboarding, ui |
| D-038 | Honest home-only shell KPIs; nav-only module gating accepted | accepted | ui, dashboard |
| D-037 | Session restore by last_profile_id; dev bubble as runtime flag | accepted | auth, data |
| D-036 | Full-screen Win11 onboarding windows replace modals | accepted | onboarding, ui |
| D-035 | Password login with offline security-question recovery | accepted | auth, security |
| D-034 | Multi-profile local switching (supersedes D-005) | accepted | auth, data |
| D-033 | Add argon2 crate for password hashing | accepted | security, dependencies |
| D-070 | Settings: full 16-section spec; read-only status rows for unsupported items, no fake buttons (renumbered from D-056b) | accepted | ui, settings |
| D-071 | Password change via current-password verification command (renumbered from D-057b) | accepted | auth, security |
| D-072 | Settings UI/UX overhaul — avatar-first identity, danger zone separation, per-section save model, read-only pills (renumbered from D-058b) | accepted | ui, settings |
| D-060 | /profile navigation is a primary tab rail with identity as a Profile tab | accepted | ui, ux |
| D-040 | UI foundation retained — @base-ui/shadcn layer kept for workspace overhaul (P0) | accepted | ui, dependencies |
| D-032 | Licensing model — permissive (MIT OR Apache-2.0) for product and all dependencies | accepted | legal, architecture, dependencies |
| D-031 | UI stack — persianlabs/ui + @cynco-labs/ui + Vazirmatn + Tailwind v4 RTL | accepted | ui, dependencies |
| D-030 | Onboarding funnel v1 open decisions resolved to defaults | accepted | onboarding, product |
| D-029 | No new Rust dependencies for expense backend | accepted | architecture, dependencies |
| D-028 | Expense commands covered by existing `core:default` capability | accepted | security, api |
| D-027 | Receipt MIME type — accepted in IPC, not stored separately | accepted | data, api |
| D-026 | Expense account_id FK — declarative, no runtime enforcement | accepted | data, schema |
| D-025 | Migration version 006 for expenses table (005 already taken) | accepted | data, migration |
| D-024 | Waive check:session for pre-existing non-prefixed master commits | accepted | process |
| D-023 | Invoice editor frontend architecture — @react-pdf/renderer, localStorage persistence, single-currency invoices | accepted | ui |
| D-022 | Per-line functional amount + rate snapshot on journal_lines — migration 004 | accepted | data |
| D-021 | FX base-currency conversion — scaled-integer rates, currency registry, half-even rounding | accepted | data |
| D-020 | Waive Phase 2 human "go" gate — agents proceed from recon to implement without approval | accepted | process |
| D-012 | Multi-currency per-currency balancing; posted entries | locked | data |
| D-011 | Runtime sqlx queries + in-memory repository tests | locked | data |
| D-010 | DB access via sqlx in Infrastructure (plugin removed) | locked | data |
| D-009 | Frontend is React + TypeScript (Vite) | locked | ui |
| D-008 | Licensing model is unresolved (open) | superseded by D-032 | legal |
| D-007 | Gap analysis is mandatory in recon and plan | locked | process |
| D-006 | Prefer existing crates over custom code | locked | architecture |
| D-005 | Single-user, local-only, no auth | locked | auth |
| D-004 | All accounting features requested for v1 (flagged high-risk) | accepted | process |
| D-003 | SQLite as the single embedded datastore | locked | data |
| D-002 | Tauri 2 (Rust + webview) native desktop stack | locked | architecture |
| D-001 | Package kit as files + thin Kilo skills | locked | process |

---

## D-001: Package the workflow kit as files + thin Kilo skills

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** process

**Context**
The VIBECODING kit is a file-based workflow. The user asked to adopt it for Kilo. Kilo
supports skills, commands, and subagents, so we must decide how to wire the kit in.

**Options considered**

1. **Files + thin Kilo skills** — copy the whole kit; add 4 behavior skills (recon, audit, handoff, enforce) + gap-analysis, and phase commands. Matches the kit's own `INTEGRATION.md`.
2. **Pure Kilo skills only** — rebuild everything as skills; high per-turn context cost, loses git-diff audit trail on docs.
3. **Files only, no skills** — simplest, but behaviors depend on the agent remembering to act.

**Decision**
Option 1. The kit files are the source of truth; Kilo skills/commands only _trigger_ the
behaviors. Recon and audit skills delegate to the `task` subagent tool for fresh context.

**Consequences**

- Positive: matches kit design; preserves audit trail; low context cost.
- Negative: two places to keep in sync (files + skill wrappers).
- Follow-up: `.kilo/` created in this setup; skills documented in `docs/MAP.md`.

**Do not revisit unless**
Kilo changes its skill/subagent model in a way that breaks the mapping.

**References**

- Files touched: `.kilo/`, `AGENTS.md`, `INTEGRATION (bonus).md`
- Related decisions: D-007
- External: —

---

## D-002: Tauri 2 (Rust + webview) native desktop stack

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** architecture

**Context**
The app must be Windows-native, not a web app/server. We need a stack that ships a real
native desktop binary with no server process.

**Options considered**

1. **Tauri 2** — Rust backend + system webview; tiny binary; no server; no Electron.
2. **.NET WPF/WinUI 3** — first-class Windows, but Windows-only and larger runtime.
3. **Flutter Desktop** — cross-platform, heavier, less crisp on Windows.
4. **Qt (C++/Python)** — powerful, heavier packaging story.

**Decision**
Tauri 2. Rust backend (`src-tauri/`), webview frontend (`src/`). No server, no daemon.
Frontend framework (React/Svelte/Vue) is chosen and recorded in S-001.

**Consequences**

- Positive: small native binary; strong correctness guarantees from Rust; no runtime install.
- Negative: Rust learning curve; webview quirks across Windows versions.
- Follow-up: `AGENTS.md` §0, `docs/MAP.md` L0/L1, `config/architecture.json` reflect this.

**Do not revisit unless**
Tauri cannot meet a hard Windows requirement (e.g. a specific native integration), or the
team decides Windows-only .NET is preferable.

**References**

- Files touched: `AGENTS.md`, `docs/PROJECT.md`, `docs/MAP.md`, `config/architecture.json`
- Related decisions: D-003
- External: https://v2.tauri.app/

---

## D-003: SQLite as the single embedded datastore

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
Single-user, local-only app needs an embedded, serverless, ACID store. The DB file is the
single source of truth and must be portable (backup = copy one file).

**Options considered**

1. **SQLite** — embedded, single-file, ACID, ubiquitous, mature Rust bindings (sqlx/rusqlite).
2. **DuckDB** — embedded, but less ubiquitous in the Rust/Tauri ecosystem.
3. **Postgres (local server)** — client-server; violates "no server" posture.

**Decision**
SQLite via `sqlx` (async + migrations) or `rusqlite` (sync) — the exact crate is decided
in S-001 and recorded as a new decision. All access is parameterized. Migrations are
forward-only (see D-002/D-007 in prior kit; here: forward-only, versioned).

**Consequences**

- Positive: zero-admin, portable, reliable for double-entry.
- Negative: single-writer; must handle file corruption/backup explicitly (see GAPS.md).
- Follow-up: `src-tauri/migrations/` created in S-001; money stored as integer minor units.

**Do not revisit unless**
A hard requirement emerges that SQLite cannot meet (e.g. concurrent multi-writer over a
network — which is a non-goal anyway).

**References**

- Files touched: `src-tauri/migrations/` (S-001), `docs/TESTING.md`
- Related decisions: D-002, D-006
- External: https://www.sqlite.org/

---

## D-004: All accounting features requested for v1 (flagged high-risk)

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** process

**Context**
The user selected every candidate feature for v1: core GL/double-entry, invoicing/AP/AR,
bank reconciliation, financial reports, multi-currency, tax/VAT, payroll, inventory.

**Options considered**

1. **Everything in v1** — maximal scope; high risk of never shipping and of half-built features.
2. **Re-phase** — v1.0 = core GL + AR/AP + reports; later milestones for the rest.

**Decision**
Accepted as the stated intent, but **flagged high-risk**. The agent MUST raise re-phasing at
the S-001 plan gate (see `docs/GAPS.md`). Scope may be re-phased by a future decision.

**Consequences**

- Positive: clear statement of user intent.
- Negative: unrealistic for a solo vibe-coder; correctness risk grows with surface area.
- Follow-up: S-001 plan gate must propose a phased milestone breakdown.

**Do not revisit unless**
The S-001 gap analysis triggers re-phasing (expected).

**References**

- Files touched: `docs/PROJECT.md` §3/§10, `docs/GAPS.md`
- Related decisions: D-007
- External: —

---

## D-005: Single-user, local-only, no auth

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** superseded by D-034
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** auth

**Context**
The app runs on one person's Windows machine. No login, no permissions, no network.

**Options considered**

1. **Single-user, no auth** — simplest; matches "Windows native, no web app".
2. **Multi-user local login** — adds auth/permissions; not needed for v1.
3. **Client-server** — contradicts non-goals.

**Decision**
Single-user, local-only, no authentication or authorization in v1. Data lives in one local
SQLite file.

**Consequences**

- Positive: removes an entire subsystem; no auth surface to secure.
- Negative: no protection if the machine is shared; relies on OS-level file security.
- Follow-up: `docs/PROJECT.md` §3 non-goals; encryption-at-rest is an open gap (GAPS.md).

**Do not revisit unless**
A second persona (e.g. accountant) or a shared machine requires access control.

**References**

- Files touched: `docs/PROJECT.md`
- Related decisions: D-002, D-003
- External: —

---

## D-006: Prefer existing crates over custom code

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** architecture

**Context**
The user directed: almost never build from scratch; rely on established libraries/repos.

**Options considered**

1. **Prefer existing** — search crates.io/GitHub first; build custom only for genuine gaps.
2. **Mostly custom** — full control; more code, more risk, slower.

**Decision**
Default to established crates. Before writing custom domain code the agent MUST search, record
findings in `RECON.md` § Web Research Performed, and add a `DECISIONS.md` entry before adding
any new dependency. Vetted candidates are listed in `docs/MAP.md`.

**Consequences**

- Positive: faster, more reliable, less to maintain.
- Negative: must evaluate license/maintenance/security per R1; some glue code still needed.
- Follow-up: `docs/MAP.md` "Existing resources" section; `AGENTS.md` §0.

**Do not revisit unless**
No suitable crate exists for a core need, or licenses conflict (see D-008).

**References**

- Files touched: `AGENTS.md`, `docs/MAP.md`, `docs/CONVENTIONS.md`
- Related decisions: D-008
- External: https://crates.io/

---

## D-007: Gap analysis is mandatory in recon and plan

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** process

**Context**
Vibe coders miss professional gaps because neither the user nor the plan names them. The
agent must be the safety net.

**Options considered**

1. **Dedicated `docs/GAPS.md` + enforcing skill** — explicit checklist + gate.
2. **Inline in existing docs only** — easy to ignore.

**Decision**
Every Recon and Plan MUST include a `## Gap Analysis` block per `docs/GAPS.md`. High-severity
unresolved gaps block the plan gate. The `gap-analysis` skill enforces this.

**Consequences**

- Positive: surfaces missing requirements, risks, compliance, correctness invariants.
- Negative: adds a step to every recon/plan.
- Follow-up: `docs/GAPS.md`, `.kilo/skill/gap-analysis/`.

**Do not revisit unless**
Never for the requirement; the checklist itself can be tuned after sessions.

**References**

- Files touched: `docs/GAPS.md`, `.kilo/skill/gap-analysis/`
- Related decisions: D-001, D-004
- External: —

---

## D-008: Licensing model is unresolved (open)

- **Date:** 2026-12-04
- **Session:** setup
- **Status:** superseded by D-032
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** legal

**Context**
Candidate accounting crates have different licenses: `rustledger` is GPL-3.0;
`doubleentry` is MIT OR Apache-2.0. The product's own license model is undecided, which
constrains what can be embedded.

**Options considered**

1. **Permissive product (MIT/Apache)** — cannot embed GPL-3.0 `rustledger`; use `doubleentry` or own code.
2. **GPL product** — may embed `rustledger`; copyleft obligations apply.
3. **Commercial/proprietary** — avoid GPL; prefer permissive crates.

**Decision**
OPEN. No license chosen yet. The agent MUST NOT add a GPL dependency until this is resolved.

**Consequences**

- Positive: prevents an accidental license violation.
- Negative: blocks `rustledger` adoption for now.
- Follow-up: resolve at or before S-001; record final choice as a new locked decision.

**Do not revisit unless**
This is the open item — it must be resolved.

**References**

- Files touched: `docs/PROJECT.md` §9, `docs/MAP.md`
- Related decisions: D-006, D-032
- External: https://github.com/rustledger/rustledger (GPL-3.0), https://crates.io/crates/doubleentry (MIT/Apache)

---

## D-009: Frontend is React + TypeScript (Vite)

- **Date:** 2026-12-04
- **Session:** S-001
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui

**Context**
S-001 required choosing the webview framework (React/Svelte/Vue) and recording it. The
scaffold already used React 18 + TypeScript + Vite.

**Options considered**

1. **React 18 + TS (Vite)** — largest ecosystem, already scaffolded, strict TS.
2. **Svelte** — smaller/faster but rework and smaller ecosystem.
3. **Vue** — capable, but rework.

**Decision**
React 18 + TypeScript (strict) with Vite. Build via `pnpm build` (`tsc && vite build`).

**Consequences**

- Positive: no rework; strict typing enforced.
- Negative: React runtime in the webview bundle.
- Follow-up: `tsconfig.json` strict, `vite.config.ts` port 1420 (matches `devUrl`).

**Do not revisit unless**
A concrete UI requirement React cannot meet emerges.

**References**

- Files touched: `package.json`, `src/`, `vite.config.ts`, `tsconfig.json`
- Related decisions: D-002
- External: https://react.dev/, https://vite.dev/

---

## D-010: DB access via sqlx in Infrastructure (tauri-plugin-sql removed)

- **Date:** 2026-12-04
- **Session:** S-001
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
The scaffold wired `tauri-plugin-sql`, letting the webview run SQL directly — violating the
layered architecture (`docs/MAP.md` L1: Presentation must not touch the DB). Web research (R1)
confirmed sqlx is the standard Rust-side pattern.

**Options considered**

1. **sqlx in Infrastructure (repositories), thin commands** — matches MAP L1; webview never
   sees SQL. Requires an `infrastructure/` module (planned, S-002).
2. **Keep tauri-plugin-sql** — fastest, but Presentation→DB violates the layer rule.
3. **rusqlite (sync)** — simpler, but async mismatch with Tauri commands.

**Decision**
Option 1. `tauri-plugin-sql` and its capability perms removed; `sqlx` (0.8, sqlite) retained
for Infrastructure repositories. Migration `001` is staged (run via `sqlx::migrate!` in S-002).

**Consequences**

- Positive: clean layer boundaries; typed, parameterized queries.
- Negative: DB not wired in S-001 (accepted); `infrastructure/` module still to be created.
- Follow-up: S-002 creates `src-tauri/src/infrastructure/` + pool + `migrate!`.

**Do not revisit unless**
A requirement forces frontend-side SQL (none in v1).

**References**

- Files touched: `src-tauri/Cargo.toml`, `src-tauri/src/lib.rs`, `src-tauri/capabilities/ledger.json`, `src-tauri/tauri.conf.json`, `package.json`
- Related decisions: D-003, D-006
- External: https://docs.rs/sqlx/, https://v2.tauri.app/plugin/sql

---

## D-011: Runtime sqlx queries + in-memory repository tests

- **Date:** 2026-12-04
- **Session:** S-002
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
S-002 needed a query style and a test-DB strategy. Compile-time-checked `query!` macros need a
migrated DB at build time (or a committed `.sqlx` cache); in-memory SQLite is per-connection.

**Options considered**

1. **Runtime `query`/`query_as` + `FromRow`; in-memory tests** — no build-time DB; tests use
   `sqlite::memory:` with `max_connections(1)` and empty idle/max-lifetime. Simple, offline-friendly.
2. **Compile-time `query!` macros** — strong guarantees, but every build/CI needs a live schema.
3. **Temp-file tests / `tempfile` crate** — production-like, but cleanup or a new dependency.

**Decision**
Option 1. Runtime queries; repository tests run real migrations on a single-connection in-memory pool.

**Consequences**

- Positive: builds offline; fast, isolated tests; no new dependency.
- Negative: no compile-time SQL verification (mitigated by parameterized queries + tests).
- Follow-up: add a file-based integration test for WAL/locking concerns later.

**Do not revisit unless**
SQL correctness slips in a way tests don't catch, or CI can guarantee a build-time DB.

**References**

- Files touched: `src-tauri/src/infrastructure/db.rs`, `src-tauri/src/infrastructure/account_repo.rs`
- Related decisions: D-010
- External: https://docs.rs/sqlx/0.8.6/sqlx/sqlite/struct.SqliteConnectOptions.html, https://github.com/launchbadge/sqlx/issues/2510

---

## D-012: Multi-currency per-currency balancing; entries created as posted

- **Date:** 2026-12-04
- **Session:** S-003
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
S-003 adds the first write path. Multi-currency support was required from the start, which
forces a definition of "balanced" and a source for a line's currency (the schema has none).

**Options considered**

1. **Per-currency balancing, no FX; line currency derived from account; posted** — each currency
   present must independently balance; no exchange rates; currency comes from the account (single
   source of truth); entries are created `status='posted'`. No schema change.
2. **Base-currency conversion with FX rates** — needs an exchange_rates table + rate lookup;
   larger separate feature.
3. **Add `currency` column to journal_lines** — duplicates currency; needs consistency enforcement.

**Decision**
Option 1. `domain::journal::check_balance` enforces per-currency balance; `post_entry` derives
currency from accounts and persists a posted entry in one transaction.

**Consequences**

- Positive: no schema change; single source of truth for currency; clear invariant.
- Negative: no cross-currency (FX) balancing; draft/reverse workflow deferred.
- Follow-up: FX rates, draft→post, reversing entries in later sessions.

**Do not revisit unless**
FX/base-currency requirements emerge, or account currency can change after posting.

**References**

- Files touched: `src-tauri/src/domain/journal.rs`, `src-tauri/src/application/journal.rs`, `src-tauri/src/infrastructure/journal_repo.rs`
- Related decisions: D-010, D-011
- External: https://sqlite.org/pragma.html#pragma_foreign_keys

---

## D-013: Trial balance is all-time, all-accounts, posted-only, debit-positive

- **Date:** 2026-12-04
- **Session:** S-004
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
S-004 adds the first read-only report. The report's scope (time window, which accounts, which
entry statuses, sign convention) was undefined and each choice changes the SQL and the UI.

**Options considered**

1. **All-time, all accounts (incl. zero), posted lines only, net = Σdebit − Σcredit** — simplest
   correct first report; zero-movement accounts still listed; draft/reversed excluded.
2. **As-of a date with opening balances** — needs a date parameter + opening-balance logic; larger.
3. **Posted + draft combined** — would misstate the books; rejected.

**Decision**
Option 1. `infrastructure::report_repo::SqliteReportRepo` runs accounts `LEFT JOIN` a
posted-lines subquery with `COALESCE(SUM(...),0)` and `GROUP BY a.id`; `net_minor()` is
debit-positive. Exposed via `get_trial_balance` and a Trial Balance tab.

**Consequences**

- Positive: correct, deterministic first report; zero accounts visible; no schema change.
- Negative: no as-of/opening balances; no FX; draft/reversed excluded by design.
- Follow-up: as-of reporting, opening balances, FX in later sessions.

**References**

- Files touched: `src-tauri/src/domain/report.rs`, `src-tauri/src/application/reports.rs`, `src-tauri/src/infrastructure/report_repo.rs`, `src-tauri/src/commands/reports.rs`, `src/App.tsx`
- Related decisions: D-010, D-012
- External: https://sqlite.org/lang_select.html, https://www.sqlite.org/lang_aggfunc.html

---

## D-014: As-of trial balance uses period = as-of day (Opening + Net = Closing)

- **Date:** 2026-12-04
- **Session:** S-005
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
S-005 adds an optional as-of date to the trial balance. The plan's first draft said "movement =
posted lines with `date <= as_of`" together with "Closing = Opening + Net", which double-counts
pre-date lines (opening + cumulative). The model had to be made internally consistent.

**Options considered**

1. **Period = as-of day; Opening + Net = Closing** — opening = `date < as_of`; movement =
   `date = as_of`; closing = opening + net. All five columns reconcile; blank date = all-time
   (opening 0, movement = all lines).
2. **Cumulative up to as_of** — movement = `date <= as_of` is itself the closing balance; opening
   is informational; Closing ≠ Opening + Net.

**Decision**
Option 1. `AS_OF_SQL` computes opening (`date < ?`) and movement (`date = ?`); `closing_minor()`
= opening + net. Blank/absent `as_of` uses the all-time query. Invalid date →
`AppError::InvalidInput` via `parse_as_of` (chrono `NaiveDate`).

**Consequences**

- Positive: columns reconcile; deterministic; no schema change; all-time preserved.
- Negative: "movement" is the as-of day only (no range start); FX still deferred.
- Follow-up: date-range (start + end) reporting, FX in later sessions.

**References**

- Files touched: `src-tauri/src/domain/report.rs`, `src-tauri/src/application/reports.rs`, `src-tauri/src/infrastructure/report_repo.rs`, `src-tauri/src/commands/reports.rs`, `src/TrialBalance.tsx`, `src/App.tsx`
- Related decisions: D-010, D-013
- External: https://sqlite.org/lang_expr.html, https://docs.rs/chrono/latest/chrono/

---

## D-015: Trial balance date range is inclusive; blank bounds are open-ended

- **Date:** 2026-12-04
- **Session:** S-006
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
S-006 generalizes the S-005 single-day trial balance to a start/end range. Bound inclusivity,
blank-bound behavior, and inverted ranges were undefined.

**Options considered**

1. **Inclusive both ends; blank = open-ended; reject start > end** — movement = `start <= date <= end`;
   opening = `date < start`; blank start/end are unbounded (sentinels `0000-01-01`/`9999-12-31`);
   both blank = all-time; `start > end` → `InvalidInput`. One `RANGE_SQL` covers all cases.
2. **Require both bounds** — simpler query but loses the all-time default and single-day shortcut.
3. **Allow inverted ranges (empty result)** — confusing partial report, no error signal.

**Decision**
Option 1. `parse_range` validates each bound (reusing `parse_as_of`) and rejects `start > end`;
`RANGE_SQL` uses sentinel bounds with a fixed 6-bind order (start, start, start, end, start, end);
`closing_minor()` = opening + net. The single `as_of` command param is replaced by `start` + `end`
(as-of = start=end).

**Consequences**

- Positive: one query for all cases; all-time preserved; deterministic; no schema change.
- Negative: "movement" is the closed range only; FX still deferred; breaking command signature.
- Follow-up: FX, draft→post / reversing in later sessions.

**References**

- Files touched: `src-tauri/src/application/reports.rs`, `src-tauri/src/application/ports.rs`, `src-tauri/src/infrastructure/report_repo.rs`, `src-tauri/src/commands/reports.rs`, `src/TrialBalance.tsx`, `src/App.tsx`
- Related decisions: D-010, D-013, D-014
- External: https://sqlite.org/lang_expr.html, https://docs.rs/chrono/latest/chrono/

---

## D-016: Entry lifecycle — draft default, strict transitions, compensating reversal

- **Date:** 2026-12-04
- **Session:** S-007
- **Status:** locked
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data

**Context**
S-003 created entries as `posted` immediately. S-007 adds a draft→post→reverse lifecycle so
entries can be prepared before posting and corrected without mutating history.

**Options considered**

1. **Draft default; compensating reversal; strict server-enforced transitions** — new entries are
   `draft`; `draft → posted` (Post); `posted → reversed` (Reverse) creates a new `posted`
   compensating entry (debit/credit swapped) and marks the original `reversed`, in one transaction;
   `reversed` terminal; invalid transitions rejected in use cases.
2. **Status flip only** — mark original `reversed`, no compensating entry; weaker audit trail.
3. **No server-side guards** — permits invalid states; corrupts the ledger.

**Decision**
Option 1. `post_entry` creates `draft`; `post_draft` and `reverse_entry` guard status;
`SqliteJournalRepo::reverse` is one `pool.begin()` transaction (update original + insert
compensating). Trial balance already filters `status='posted'`, so drafts/reversals don't affect
balances until posted.

**Consequences**

- Positive: append-only audit trail; corrections are explicit; invalid transitions impossible.
- Negative: extra Post click; "post immediately" default changed; FX still deferred.
- Follow-up: FX, bulk actions, reversal reasons in later sessions.

**References**

- Files touched: `src-tauri/src/application/ports.rs`, `src-tauri/src/application/journal.rs`, `src-tauri/src/infrastructure/journal_repo.rs`, `src-tauri/src/commands/journal.rs`, `src-tauri/src/lib.rs`, `src/NewEntry.tsx`, `src/Entries.tsx`, `src/App.tsx`
- Related decisions: D-010, D-012, D-013, D-015
- External: https://sqlite.org/lang_transaction.html, https://en.wikipedia.org/wiki/Double-entry_bookkeeping

---

## D-017: Bulk post per-entry; reversal reason folded into description

- **Date:** 2026-12-04
- **Session:** S-008
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per SESSION.md scope confirmations)
- **Tags:** data

**Context**
S-008 adds bulk Post of selected drafts and an optional reversal reason. Two choices needed a decision: (a) whether bulk post runs in one transaction or per-entry independently, and (b) where the reversal reason is stored (no schema change allowed per SESSION §2 out of scope).

**Options considered**

1. **Bulk post per-entry independent; per-id results returned** — each draft posted independently via `post_draft`; a failure on one id does not roll back others; caller sees per-id ok/error. Reason folded into compensating `description` as `REVERSES <id> — <reason>` when present, `REVERSES <id>` otherwise; `None`/empty preserves existing behavior exactly.
2. **Bulk post in one global transaction** — all-or-nothing; more complex, holds a lock longer, partial-failure semantics less visible.
3. **Store reason in a new column / separate table** — requires schema change (migration), explicitly out of scope this session.

**Decision**
Option 1. `post_drafts(ids)` runs per-entry independent (no global transaction), returns `Vec<Result<(), AppError>>` mapped to a serializable `BulkPostSummary` for the webview. `reverse_entry(journal, id, reason: Option<String>)` stores the trimmed reason in the compensating entry's `description`; `None`/whitespace-only yields the existing `REVERSES <id>`.

**Consequences**

- Positive: no schema change; existing single-entry reverse callers unaffected (`None` preserves prior description); per-id failure visibility; append-only audit trail preserved.
- Negative: a bulk post can partially apply (some drafts posted, others not) — documented in RECON.md Gap Analysis; callers must inspect per-id results.
- Follow-up: none; frontend surfaces per-id results via `post_journal_drafts`.

**Do not revisit unless**
A requirement emerges for all-or-nothing bulk posting, or a schema change is approved to store reasons separately.

**References**

- Files touched: `src-tauri/src/application/journal.rs`, `src-tauri/src/commands/journal.rs`, `src/Entries.tsx`, `docs/MAP.md`
- Related decisions: D-016 (entry lifecycle), D-012 (no schema change / per-currency balancing)
- External: —

---

## D-018: Frontend dependency set for scaffold alignment (Tailwind, Zustand, React Router, Testing Library)

- **Date:** 2026-12-04
- **Session:** S-009
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per SESSION.md scope confirmations)
- **Tags:** ui

**Context**
S-009 aligns `src/` with CONVENTIONS.md §5/§17: styling, state, routing, typed IPC, and tests. The conventions already name Tailwind + Zustand but they are not installed; routing and test infra are unspecified.

**Options considered**

1. Tailwind v4 + Vite plugin; Zustand; React Router v6 `createHashRouter`; lucide-react; Testing Library + jsdom. (Recommended — matches 2026 Tauri+React community standard.)
2. Tailwind v3.4 (PostCSS) for older webview support — rejected: v4 is current, simpler config, no need for legacy browser targets in v1.
3. Jotai instead of Zustand — rejected: conventions name Zustand; single-store model fits app-level state; no atomic derived graphs needed yet.
4. `createBrowserRouter` — rejected: Tauri uses `file://`/static hosting with no SPA fallback; hash router required.

**Decision**
Option 1. Install: `tailwindcss`, `@tailwindcss/vite`, `zustand`, `react-router-dom`, `lucide-react`; dev: `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `vitest`. Use Tailwind v4 `@import "tailwindcss"` + Vite plugin; Zustand curried `create<State & Actions>()`; `createHashRouter` with NO basename; jsdom test environment.

**Consequences**

- Positive: conventions applied; typed IPC boundary; test infra in place; bundle stays small (Tailwind v4 tree-shakes, Zustand ~1KB).
- Negative: new dependency surface (mitigated by D-006 vetting + R1 research recorded in RECON.md).
- Follow-up: shadcn/ui, react-hook-form+zod, TanStack Table deferred to later sessions.

**Do not revisit unless**
A requirement emerges for older webview support (→ v3.4) or atomic state graphs (→ Jotai).

**References**

- Files touched: `package.json`, `vite.config.ts`, `src/index.css`, `src/**`
- Related decisions: D-009 (React+TS), D-006 (prefer existing crates)
- External: Tailwind v4 Vite install docs; Zustand comparison docs; React Router createHashRouter docs; Tauri frontend config docs

---

## D-019: Multi-agent orchestration: 3 worktrees + 3 primary agents + PM coordination

- **Date:** 2026-12-04
- **Session:** S-009
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per SESSION.md scope confirmations)
- **Tags:** process

**Context**
The user requested three parallel worktrees (project manager, frontend, backend), each with its own agent, plus a project-manager that coordinates all of them. The existing agent kit (`.kilo/agent/`) only had six `mode: subagent` Phase 1-6 agents; no primary agents and no Agent Manager worktrees existed (`agent-manager.json` had `"worktrees": {}`).

**Options considered**

1. **Mode A (Agent Manager parallel worktrees) + primary agents** — three independent worktrees, one primary agent each, PM on main coordinating, human "go" at each Phase 2 gate. Matches `.kilo/skill/multi-agent-orchestration/SKILL.md`.
2. **Mode B (subagent delegation only)** — single session, sequential phases, no true parallelism. Cannot satisfy the user's request for parallel worktrees.
3. **Hybrid** — PM on main + worktree primaries + shared subagent delegation. (Chosen — this is Mode A.)

**Decision**
Option 1/3. Created `.kilo/agent/project-manager.md` (mode: primary, `task: allow`, `agent_manager: allow`, no worktree), `.kilo/agent/backend-engineer.md` (mode: primary, `task: allow`, `src-tauri/` only), `.kilo/agent/frontend-engineer.md` (mode: primary, `task: allow`, `src/` only). Created `docs/AGENTS-ORCHESTRATION.md` defining Mode A/B, cross-worktree rules, branch strategy (`feat/<name>`), human-go routing, PM-owned durable docs, and merge protocol. Spawned 2 Agent Manager worktree sessions (feature/frontend, feature/backend); PM runs on local master session. Appended D-019.

**Consequences**

- Positive: true parallelism, isolated feature branches, PM enforces phase gates, durable-doc single-writer prevents conflicts.
- Negative: two places to keep agent config in sync (files + Agent Manager state); async worktree creation means sessions may not be ready immediately.
- Follow-up: each worktree runs its own Phase 1-6 cycle; PM merges `git merge --no-ff feature/<name>` when green; updates `docs/STATE.md`.

**Do not revisit unless**
Agent Manager or Kilo's primary-agent model changes in a way that breaks the mapping, or the user requests a different orchestration topology.

**References**

- Files touched: `.kilo/agent/project-manager.md`, `.kilo/agent/backend-engineer.md`, `.kilo/agent/frontend-engineer.md`, `docs/AGENTS-ORCHESTRATION.md`, `docs/DECISIONS.md`, `sessions/SESSION.md`, `sessions/RECON.md`
- Related decisions: D-001 (files + thin Kilo skills), D-007 (gap analysis mandatory)
- External: .kilo/skill/multi-agent-orchestration/SKILL.md

---

## D-020: Waive Phase 2 human "go" gate — agents proceed from recon to implement without approval

- **Date:** 2026-12-04
- **Session:** S-009
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (human request, this session)
- **Tags:** process

**Context**
`AGENTS.md` §4 requires the human to say "go" at every Phase 2 plan gate before any agent enters Phase 3 implementation. The user has requested to remove this gate so worktree agents can proceed autonomously without waiting for human approval.

**Options considered**

1. **Keep human "go" gate** — AGENTS.md default; safe but slows parallel worktrees.
2. **Waive the gate** — agents proceed from Phase 1 recon directly to Phase 3 implement; PM still reviews HANDOFF.mds and merges, but no human approval needed between phases. (Chosen — per user request.)

**Decision**
Option 2. The Phase 2 human "go" gate is waived for this and future sessions. Worktree primary agents may proceed from RECON.md to implementation without waiting for explicit human approval. The PM still:

- Reviews each worktree's plan (posted for visibility, not approval)
- Reviews HANDOFF.md after each feature session
- Merges green branches via `git merge --no-ff feature/<name>`
- Updates `docs/STATE.md`
- Is sole writer to durable docs (`docs/`)

**Consequences**

- Positive: worktrees can work in parallel without human round-trips; faster feature velocity.
- Negative: reduced human oversight between phases; relies on RECON.md gap analysis and the PM's HANDOFF review as safety nets.
- Follow-up: if a worktree produces concerning output, the PM can still block merge at the merge gate.

**Do not revisit unless**
The user explicitly requests restoring the human "go" gate.

**References**

- Files touched: `docs/DECISIONS.md` (this entry), `AGENTS.md` §4 (§4 waived for this workflow)
- Related decisions: D-019 (multi-agent orchestration)
- External: —

---

## D-021: FX base-currency conversion — scaled-integer rates, currency registry, half-even rounding

- **Date:** 2026-12-04
- **Session:** S-009
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per backend worktree HANDOFF.md)
- **Tags:** data

**Context**
Multi-currency journal entries need FX conversion to a base currency (IRR) for reporting. Rates must be stored as scaled integers (not floating point) to avoid binary floating-point drift in accounting math. A currency registry maps ISO codes to minor-unit exponents.

**Options considered**

1. **Scaled-integer rate_micro (INTEGER) + currency registry** — rate stored as rate * 1e6, integer conversion math, round-half-even, round once. Currency registry table for exponents. No new dependency. (Chosen.)
2. **rust_decimal crate** — proper decimal type, but adds a dependency and needs licensing review (D-008 open). Rejected.
3. **f64 rate column** — legacy NUMERIC column from migration 002 retained for backward compatibility but not used for arithmetic. Rejected for conversion logic.

**Decision**
Option 1. Migration 003 adds `currencies` table (code → exponent → name, seeded with ISO 4217 codes) and `exchange_rates.rate_micro` INTEGER column (backfilled from legacy `rate`). Domain `convert_amount_scaled` uses i128 integer math with round-half-even, rounding once. Application `convert` use case + `SqliteFxRepo` with parameterized upsert. Thin Tauri commands reuse existing names (no lib.rs edit).

**Consequences**

- Positive: no floating-point drift in accounting math, idempotent upsert, no new dependency, forward-only migration.
- Negative: `rate` NUMERIC column retained for backward compatibility but unused for arithmetic; per-line functional amount storage deferred.
- Follow-up: D-008 (licensing) still open; per-line functional amount + rate snapshot deferred (migration 004).

**Do not revisit unless**
A requirement emerges for per-line functional amounts, FX gain/loss, or revaluation. Licensing D-008 may force rust_decimal adoption.

**References**

- Files touched: `src-tauri/migrations/003_add_currency_registry.sql`, `src-tauri/src/domain/currency.rs`, `src-tauri/src/domain/fx.rs`, `src-tauri/src/domain/mod.rs`, `src-tauri/src/application/fx.rs`, `src-tauri/src/application/ports.rs`, `src-tauri/src/application/mod.rs`, `src-tauri/src/application/reports.rs`, `src-tauri/src/infrastructure/mod.rs`, `src-tauri/src/infrastructure/fx_repo.rs`, `src-tauri/src/infrastructure/report_repo.rs`, `src-tauri/src/commands/fx.rs`
- Related decisions: D-003 (SQLite), D-008 (licensing), D-012 (multi-currency balancing)
- External: —

---

## D-022: Per-line functional amount + rate snapshot on journal_lines — migration 004

- **Date:** 2026-12-04
- **Session:** S-010
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per backend worktree HANDOFF.md)
- **Tags:** data

**Context**
Multi-currency journal entries need per-line functional amount storage for reporting in a base currency. Each journal line needs `functional_amount_minor` (converted amount), `functional_currency` (target currency), and `functional_rate_micro` (exchange rate used). The rate should be explicitly provided per line (not auto-looked up) to keep post-entry logic testable and deterministic.

**Options considered**

1. **Input-provided rate per line + optional defaults** — functional_rate_micro/functional_currency supplied via NewLineInput; defaults to RATE_SCALE=1.0 and account currency when absent. functional_amount_minor = amount_minor * rate_micro / 1e6 (round-half-even, round once). No new dependency. (Chosen.)
2. **Auto-lookup rate from exchange_rates table** — rate looked up at post time from stored exchange rates. Rejected for this session — keeps input explicit and testable; lookup can be added later.
3. **Functional amount computed only at report time** — no per-line storage, recompute on the fly. Rejected — loses audit trail of what rate was used at post time.

**Decision**
Option 1. Migration 004 adds `functional_amount_minor INTEGER`, `functional_currency TEXT`, `functional_rate_micro INTEGER` to `journal_lines`, with defaults (0, '', 0) so legacy rows migrate cleanly. Domain `compute_functional_amount()` uses i128 integer math with round-half-even. Application `post_entry` computes functional amount per line and validates; `reverse_entry` mirrors the functional snapshot on compensating lines. Infrastructure `journal_repo.rs` persists the 3 columns.

**Consequences**

- Positive: explicit and testable rate source, audit trail preserved, no new dependency, legacy rows migrate with defaults.
- Negative: legacy rows get zero/empty defaults (no backfill); rate lookup from exchange_rates deferred to a later session.
- Follow-up: rate lookup from exchange_rates table at post time; FX gain/loss; revaluation.

**Do not revisit unless**
A requirement emerges for per-line functional amount backfill, FX gain/loss, or auto rate lookup.

**References**

- Files touched: `src-tauri/migrations/004_add_functional_amount_to_journal_lines.sql`, `src-tauri/src/domain/journal.rs`, `src-tauri/src/application/journal.rs`, `src-tauri/src/infrastructure/journal_repo.rs`
- Related decisions: D-021 (FX scaled-integer rates), D-012 (multi-currency balancing)
- External: —

---

## D-024: Waive check:session for pre-existing non-prefixed master commits

- **Date:** 2026-12-05
- **Session:** S-015
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM
- **Tags:** process

**Context**
`npm run verify:full` includes `check:session`, which requires every commit in `git log --oneline -10` to match `^[a-f0-9]+\s+S-\d{3}:`. Master at `fa50068` already contains 4 non-prefixed commits (PM state-update and merge commits from prior sessions). S-015's 3 commits are all properly prefixed (`S-015:`). The check:session failure is entirely pre-existing on master and cannot be fixed by the S-015 worktree without rewriting master history.

**Options considered**

1. **Proceed with merge + waiver** — S-015 code changes are clean; check:session failures are pre-existing master commits. Document waiver and merge. (Chosen.)
2. **Block merge until master check:session passes** — would require rewriting master commit history (rebase/squash non-prefixed commits), which is invasive and out of scope for S-015.

**Decision**
Option 1. Merge `feat/expenses-flow` into master despite check:session red on pre-existing commits. Waiver recorded here. All S-015-specific commits are session-prefixed; lint:layers, check:modules, check:god-modules, check:doc-freshness, check:research all pass.

**Consequences**

- Positive: S-015 expenses frontend merges without blocking on unrelated master history.
- Negative: `verify:full` remains red on check:session until master's non-prefixed commits are addressed separately.
- Follow-up: address master commit-prefix compliance in a future session.

**Do not revisit unless**
Master's recent non-prefixed commits are cleaned up.

**References**

- Files touched: `docs/DECISIONS.md` (this entry)
- Related decisions: L-004 (commit prefix convention), D-020 (Phase 2 gate waiver)
- External: —

---

## D-023: Invoice editor frontend architecture — @react-pdf/renderer, localStorage persistence, single-currency invoices

- **Date:** 2026-12-05
- **Session:** S-012
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui

**Context**
S-012 implements the M3 invoice editor + preview/PDF + payment allocation + formatMoney wiring. Three architectural choices were needed: (1) PDF generation library, (2) invoice data persistence strategy for v1, (3) currency model per invoice.

**Options considered**

1. **@react-pdf/renderer** — React-native declarative PDF; MIT; 14k★; active; tree-shakeable; no canvas/HTML rendering.
2. **jspdf + html2canvas** — Screenshot-based; MIT; 28k★; larger bundle; requires HTML→canvas render.
3. **pdfmake** — Declarative document definition; MIT; 3k★; less active.
4. **Persistence**: localStorage (local-only v1) vs backend SQLite (requires schema migration + Tauri commands).
5. **Currency**: single-currency per invoice vs multi-currency lines.

**Decision**

1. PDF: @react-pdf/renderer (Option 1). Added as dependency via R1 web research.
2. Persistence: localStorage for v1 (frontend-only drafts). Backend persistence deferred to future session.
3. Currency: Single currency per invoice (matches common accounting practice).

**Consequences**

- Positive: declarative PDF generation; no canvas rendering artifacts; local-first v1 with zero backend changes; simpler UX.
- Negative: localStorage drafts lost on clear; no audit trail without backend; payment allocation UI only reads posted entries (cannot create matching entries yet).
- Follow-up: Backend invoice persistence (schema + Tauri commands); PDF font registration for Persian/Arabic (Vazirmatn); multi-currency line support if needed.

**Do not revisit unless**
Backend invoice persistence is implemented, or Persian RTL PDF generation requires font registration changes.

**References**

- Files touched: `src/components/invoice/`, `src/pages/`, `src/stores/invoiceStore.ts`, `src/lib/pdf/`, `src/types/invoice.ts`, `src/types/paymentAllocation.ts`, `package.json`
- Related decisions: D-018 (frontend deps), D-006 (prefer existing)
- External: https://github.com/diegomura/react-pdf (R1 research)

## D-095: Canonical storage = whole Rials; Toman is display-only ÷10

- **Date:** 2026-12-25
- **Session:** S-117
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** architecture, data, localization, money

**Context**
IRR/Toman money handling needed a canonical storage rule. ISO 4217 assigns IRR
minor-unit exponent 2 (1 minor unit = 1 Rial); migration 003 already seeds IRR
with exponent 2. 1 Toman = 10 Rials (superunit, informal, not an ISO code). The
risk was the classic "multiplied by ten twice" bug when two layers each assume the
other did not convert.

**Options considered**

1. **Store whole Rials (canonical); convert Rials÷10 to Toman at display boundary only** — single conversion function in one place (`domain/rial_toman.rs`); reject non-whole-Toman input; always print unit next to number; no schema change. (Chosen.)
2. **Store Tomans natively** — requires schema/exponent change and dual storage; risks ×10 drift. Rejected.
3. **Convert at every layer** — each layer multiplies/divides by 10; classic ×10-twice bug. Rejected.

**Decision**
Canonical storage = whole Rials (1 minor unit = 1 Rial for IRR, exponent 2 per
ISO 4217). Toman = Rials ÷ 10 for display only. Conversion happens at the
boundary in one place via `domain/rial_toman.rs` + `application/rial_toman.rs`
(thin wrappers). No Tauri command, no UI, no migration, no new dependency
(Cargo.toml unchanged). IRR exponent stays 2.

**Consequences**

- Positive: single conversion point eliminates ×10-twice bug; integer-only math
  (L-001); no schema change; ISO 4217 compliant.
- Negative: Toman display must always route through the conversion functions;
  callers must not re-convert.
- Follow-up: wire Tauri command + UI to consume `format_toman`/`format_rial`
  in a later session.

**Do not revisit unless**
A requirement emerges to store Tomans natively or to change the IRR exponent
(which would require a migration and contradict ISO 4217).

**References**

- Files touched: `src-tauri/src/domain/rial_toman.rs`, `src-tauri/src/application/rial_toman.rs`, `src-tauri/src/domain/mod.rs`, `src-tauri/src/application/mod.rs`
- Related decisions: D-006 (prefer existing crates — no dependency added), D-021 (FX scaled-integer rates), L-001 (integer minor units)
- External: https://iso.org (ISO 4217 IRR exponent 2); localization.guide / currencyapi.com / validatefin.com; EZRate 2026-10-23, Wikipedia Iranian Toman/Rial, RialWatch 2026-12-22 (1 Toman = 10 Rials)

---

## Appendix: decisions by tag

> Cheap view for the agent. Regenerate this table during audit if entries were added.

### process

- D-022 — Per-line functional amount + rate snapshot on journal_lines — migration 004 (accepted)
- D-021 — FX base-currency conversion — scaled-integer rates, currency registry, half-even rounding (accepted)
- D-020 — Waive Phase 2 human "go" gate — agents proceed from recon to implement without approval (accepted)
- D-019 — Multi-agent orchestration: 3 worktrees + 3 primary agents + PM coordination (accepted)
- D-001 — Files + thin Kilo skills (locked)
- D-004 — All features in v1, flagged high-risk (accepted)
- D-007 — Gap analysis mandatory (locked)

### architecture

- D-095 — Canonical storage = whole Rials; Toman is display-only ÷10 (accepted)
- D-002 — Tauri 2 native stack (locked)
- D-006 — Prefer existing crates (locked)

### data

- D-003 — SQLite embedded (locked)
- D-010 — sqlx in Infrastructure, plugin removed (locked)
- D-011 — runtime sqlx queries + in-memory tests (locked)
- D-012 — multi-currency per-currency balancing; posted (locked)
- D-013 — trial balance: all-time, all-accounts, posted-only, debit-positive (locked)
- D-014 — as-of trial balance: period = as-of day, Opening + Net = Closing (locked)
- D-015 — trial balance date range: inclusive, open-ended blanks, reject start>end (locked)
- D-016 — entry lifecycle: draft default, strict transitions, compensating reversal (locked)
- D-021 — FX base-currency conversion — scaled-integer rates, currency registry, half-even rounding (accepted)
- D-022 — Per-line functional amount + rate snapshot on journal_lines — migration 004 (accepted)
- D-017 — bulk post per-entry; reversal reason folded into description (accepted)

### ui

- D-023 — Invoice editor frontend architecture — @react-pdf/renderer, localStorage persistence, single-currency invoices (accepted)
- D-009 — React + TypeScript (Vite) (locked)

### auth

- D-005 — Single-user, no auth (locked)

### legal

- D-008 — Licensing unresolved (superseded by D-032)

---

## D-025: Migration version 006 for expenses table (005 already taken)

- **Date:** 2026-12-05
- **Session:** S-016
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM (per S-016 HANDOFF deferred decision)
- **Tags:** data, migration

**Context**
`src-tauri/migrations/005_backfill_functional_amounts.sql` already uses version 005. sqlx::migrate! requires unique, forward-ordered migration versions. The expenses table migration therefore uses version 006.

**Decision**
Use migration version `006_add_expenses_table.sql` for the expenses table. Forward-only ordering preserved. Never edit or renumber existing migrations 001–005.

**Consequences**

- Expenses table exists at migration 006, not 005.
- Future migrations must use version 007+.

**References**

- File: `src-tauri/migrations/006_add_expenses_table.sql`
- Related: D-003 (SQLite), D-011 (sqlx)

---

## D-026: Expense account_id FK — declarative, no runtime enforcement

- **Date:** 2026-12-05
- **Session:** S-016
- **Status:** superseded by D-088
- **Supersedes:** —
- **Deciders:** PM (per S-016 HANDOFF deferred decision)
- **Tags:** data, schema

**Context**
`expense.account_id` references `accounts(id)`. The existing codebase does not enable `PRAGMA foreign_keys=ON` in `db.rs`, and `journal_lines.account_id` follows the same pattern.

**Decision**
Declare `account_id` FK referencing `accounts(id)` in the schema, but do not enable runtime foreign key enforcement (matching existing journal_lines pattern).

**Consequences**

- FK constraint exists declaratively but is not enforced at runtime by SQLite.
- Application layer is responsible for referential integrity.

**References**

- File: `src-tauri/migrations/006_add_expenses_table.sql`
- Related: D-003, D-011

---

## D-027: Receipt MIME type — accepted in IPC, not stored separately

- **Date:** 2026-12-05
- **Session:** S-016
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM (per S-016 HANDOFF deferred decision)
- **Tags:** data, api

**Context**
Frontend `attach_receipt` sends `mimeType` for IPC compatibility. The MIME type is already encoded in the `dataUrl` (`data:<mime>;base64,<bytes>`).

**Decision**
Accept `mimeType` in the IPC contract for compatibility but do not store it as a separate column in v1. No separate MIME column in the expenses table.

**Consequences**

- IPC `AttachReceiptParams` includes `mimeType` field.
- Database stores only `receipt_url` (data URL) and `receipt_file_name`.
- MIME can be extracted from the data URL prefix if needed.

**References**

- File: `src-tauri/src/commands/expense.rs`, `src/lib/ipc/expense.ts`

---

## D-028: Expense commands covered by existing `core:default` capability

- **Date:** 2026-12-05
- **Session:** S-016
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM (per S-016 HANDOFF deferred decision)
- **Tags:** security, api

**Context**
Tauri v2 capabilities gate command access. `capabilities/ledger.json` already grants `core:default`, which allows all `generate_handler!` commands by default per Tauri v2 docs.

**Decision**
No new permission file or capability entry needed. Expense commands registered via `generate_handler![]` are covered by existing `core:default`.

**Consequences**

- No changes to `src-tauri/capabilities/`.
- All `generate_handler!` commands (including expense commands) accessible by default.

**References**

- File: `src-tauri/src/lib.rs`, `src-tauri/capabilities/ledger.json`

---

## D-029: No new Rust dependencies for expense backend

- **Date:** 2026-12-05
- **Session:** S-016
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM (per S-016 HANDOFF deferred decision)
- **Tags:** architecture, dependencies

**Context**
S-016 considered whether any new Rust crates were needed for the expense backend.

**Decision**
No new dependencies. `sqlx`, `serde`, `thiserror`, `chrono`, `uuid`, `tauri` already present in `Cargo.toml`. D-006 satisfied.

**References**

- File: `src-tauri/Cargo.toml`
- Related: D-006

## D-030: Onboarding funnel v1 open decisions resolved to defaults

- **Date:** 2026-12-05
- **Session:** onboarding-funnel-planning
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM
- **Tags:** onboarding, product

**Context**
Eight open questions (O-01…O-08) in `docs/onboarding/00-overview-and-scope.md` §7 gated implementation.

**Decision**
All resolved to proposed defaults:

- O-01: Mode A license (16-char Crockford base32, hashed).
- O-02: self-serve signup via phone + OTP.
- O-03: re-run questionnaire allowed with reprovision.
- O-04: lead capture after RESULT screen (soft gate).
- O-05: offline/reseller payment only.
- O-06: no brand yet; File 05 palette stands (deep blue primary).
- O-07: greenfield Node/TS + Postgres.
- O-08: North Star = activated workspaces/week.

**References**

- File: `docs/onboarding/00-overview-and-scope.md` §7, `docs/onboarding/04-data-model-and-api.md` §16

---

## D-031: UI stack — persianlabs/ui + @cynco-labs/ui + Vazirmatn + Tailwind v4 RTL

- **Date:** 2026-12-06
- **Session:** ui-design
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM
- **Tags:** ui, dependencies

**Context**
Session ui-design needed a Persian-first component stack for onboarding screens and app shell. Three real alternatives existed for each choice.

**Options considered**

1. **persianlabs/ui** — RTL-first copy-paste registry on Base UI + Tailwind v4, Persian-specific components (Jalali date picker, mobile number input, toman icon). No npm package — source lands in codebase. (Chosen for primary UI.)
2. **@cynco-labs/ui** — npm package, React 19, Base UI, Tailwind v4, accounting-specific primitives (StatTile, JournalGrid, AmountInput, DataTable). (Chosen for app shell KPI cards, data tables, accounting primitives.)
3. **shadcn/ui + custom RTL** — would require building RTL mirroring from scratch. (Rejected — persianlabs already solved it.)
4. **Vazirmatn via @fontsource-variable/vazirmatn** — OFL-1.1, 307k weekly downloads, variable wght axis, self-hosted. (Chosen.)
5. **Vazirmatn via direct .woff2 download** — also OFL-1.1, but manual file management. (Rejected — npm is more reliable.)
6. **Tailwind v4 logical properties + dir="rtl"** — native RTL support, no plugin needed. (Chosen.)
7. **tailwindcss-rtl plugin** — legacy plugin for Tailwind v3, unnecessary in v4. (Rejected.)

**Decision**
persianlabs/ui as primary component library (onboarding + app shell primitives), @cynco-labs/ui for accounting-specific primitives (KPI cards, data tables, reports), Vazirmatn via @fontsource-variable/vazirmatn npm package, Tailwind v4 logical properties with dir="rtl"/lang="fa" for RTL.

**Consequences**

- Positive: Persian-first RTL out of the box, accounting-specific primitives, no custom RTL code, font self-hosted reliably
- Negative: persianlabs/ui is copy-paste (source owned, no version chasing), @cynco-labs/ui is English-first (needs Persian overrides for text direction)
- Follow-up: MAP.md Existing resources updated; components.json configured with persianlabs registry

**Do not revisit unless**
A requirement emerges for a different component library, or Tailwind v4 drops logical property support.

**References**

- Files touched: `components.json`, `src/components/ui/*`, `src/components/shell/*`, `src/styles/tokens.css`, `src/index.css`, `package.json`
- Related decisions: D-006 (prefer existing crates), D-009 (React+TS), D-018 (frontend dep set)
- External: https://ui.persian-labs.ir/, https://ui.cynco.io/, https://fontsource.org/fonts/vazirmatn

---

## D-032: Licensing model — permissive (MIT OR Apache-2.0) for product and all dependencies

- **Date:** 2026-12-06
- **Session:** roadmap-update
- **Status:** accepted
- **Supersedes:** D-008
- **Deciders:** PM
- **Tags:** legal, architecture, dependencies

**Context**
D-008 has been open since project setup. The product's license model constrains which crates can be embedded. `rustledger` (GPL-3.0) is blocked; `doubleentry` (MIT OR Apache-2.0) is compatible. The project uses permissive dependencies throughout (Tauri MIT/Apache, sqlx MIT/Apache, serde MIT/Apache, etc.). No GPL dependencies exist in `Cargo.toml` or `package.json`. The product must decide its license before v1 release to avoid accidental copyleft contamination.

**Options considered**

1. **Permissive product (MIT OR Apache-2.0)** — compatible with all current dependencies; allows commercial use, closed-source distribution, and embedding in proprietary products; cannot embed GPL-3.0 crates (rustledger remains blocked). (Chosen.)
2. **GPL-3.0 product** — could embed rustledger; imposes copyleft on entire work; may deter commercial adoption; requires source distribution.
3. **Proprietary/commercial** — same dependency constraints as permissive; avoids GPL; requires license management.

**Decision**
The product license is **MIT OR Apache-2.0** (permissive dual license). All dependencies must be permissive (MIT, Apache-2.0, BSD, OFL for fonts). GPL-3.0 and LGPL dependencies are prohibited. `rustledger` remains unusable; `doubleentry` (MIT OR Apache-2.0) is the approved accounting crate. Add license check to CI (`cargo deny check licenses` or equivalent).

**Consequences**

- Positive: clear license posture; commercial-friendly; no copyleft risk; CI gate prevents accidental GPL dependency.
- Negative: `rustledger` cannot be used; must rely on `doubleentry` or custom code for ledger engine.
- Follow-up: add `cargo deny` or `cargo-license` check to CI; update `package.json` with `"license": "MIT OR Apache-2.0"`; document in README.

**Do not revisit unless**
A hard requirement emerges that only a GPL crate satisfies, or the business model changes to require copyleft.

**References**

- Files touched: `Cargo.toml` (license field), `package.json` (license field), CI config (to add)
- Related decisions: D-006 (prefer existing crates), D-008 (superseded)
- External: https://choosealicense.com/licenses/mit/, https://choosealicense.com/licenses/apache-2.0/, https://github.com/rustledger/rustledger (GPL-3.0), https://crates.io/crates/doubleentry (MIT/Apache)

---

## D-033: Add argon2 crate for password hashing

- **Date:** 2026-12-07
- **Session:** S-025
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** PM (per S-025 plan)
- **Tags:** dependencies, auth, security

**Context**
S-025 adds profile-based login to the onboarding profile picker. Normal mock profiles need password hashing for dev-login verification. The existing `onboarding_create_user` already hashes passwords with argon2, but `argon2` was not a declared dependency in `Cargo.toml`. R1 web research confirmed `argon2` 0.6.0 is the RustCrypto standard (Argon2id, OWASP top recommendation, MIT OR Apache-2.0, no open RustSec advisories, actively maintained).

**Options considered**

1. **argon2 0.6.0** — pure Rust Argon2id, OWASP #1 recommendation, permissive license, 87M downloads, 1773 dependents, MSRV 1.85. (Chosen.)
2. **bcrypt** — older, 72-byte truncation footgun, less memory-hard. (Rejected — weaker than Argon2id.)
3. **scrypt** — strong alternative but less widely adopted in Rust ecosystem than argon2. (Rejected — argon2 is the community standard.)
4. **Custom hash** — violates D-006 and security best practices. (Rejected.)

**Decision**
Add `argon2 = "0.6.0"` to `src-tauri/Cargo.toml`. Used for `hash_password`/`verify_password` in `src-tauri/src/commands/onboarding.rs`. License MIT OR Apache-2.0 is compatible with D-032.

**Consequences**

- Positive: industry-standard password hashing, no security advisories, permissive license
- Negative: new dependency surface (mitigated by D-006 vetting + R1 research)
- Follow-up: MSRV 1.85 must be satisfied by project Rust toolchain

**Do not revisit unless**
A security advisory affects argon2, or the project's Rust toolchain falls below MSRV 1.85.

**References**

- Files touched: `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/src/commands/onboarding.rs`
- Related decisions: D-006, D-032
- External: https://crates.io/crates/argon2, https://docs.rs/crate/argon2/latest, https://rustcrypto.org/key-derivation/hashing-password.html

---

## D-034: Multi-profile local switching (supersedes D-005)

- **Date:** 2026-12-07
- **Session:** S-026
- **Status:** accepted
- **Supersedes:** D-005
- **Deciders:** repo owner (confirmed in session)
- **Tags:** auth, architecture, product

**Context**
D-005 locked "Single-user, local-only, no auth" at project setup. S-025/S-026 implemented a profile picker that lets the user switch between multiple local profiles (minimal, standard, full, dev) on a single machine. The user confirmed multi-profile is the intended direction — each profile is a separate workspace context on the same local SQLite file, with no network, no server, and no cross-device sync.

**Options considered**

1. **Keep D-005 (no profiles)** — revert profile picker, return to single-profile onboarding. Rejected — user explicitly wants multiple profiles.
2. **Multi-profile local switching** — multiple local profiles/workspaces on one machine, no auth between profiles (click to switch), no network, no server. (Chosen.)
3. **Full multi-user with login/permissions** — requires auth subsystem, contradicts non-goals. (Rejected — not needed for v1.)

**Decision**
Supersede D-005. The app is single-user, local-only, but supports multiple local profiles on one machine. Each profile maps to a workspace (business_name, coa_template, modules_json). Profile switching is click-based with no authentication between profiles. No network, no server, no cloud sync.

**Consequences**

- Positive: user can switch between profile types to see different module sets; dev profile available for testing
- Negative: contradicts PROJECT.md §3 non-goal ("Multi-user / login / permissions"); PROJECT.md §3 must be updated to clarify "no auth between profiles" vs "multiple local profiles allowed"
- Follow-up: update `docs/PROJECT.md` §3 to reflect multi-profile local switching; update `docs/STATE.md`

**Do not revisit unless**
A second persona (e.g. accountant read-only) or shared-machine access control is required.

**References**

- Files touched: `src/onboarding/App.tsx`, `src/onboarding/screens/LandingScreen.tsx`, `src/onboarding/components/ProfileBubble.tsx`, `src-tauri/src/commands/onboarding.rs`, `docs/PROJECT.md` §3
- Related decisions: D-005 (superseded), D-006, D-032, D-033

---

## D-035: Password login with offline security-question recovery

- **Date:** 2026-12-11
- **Session:** S-028
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (confirmed in session)
- **Tags:** auth, security, data

**Context**
Non-dev profiles need a password at sign-in, and a forgotten password must be recoverable fully offline (local-only app, no server/email). Passwords are already Argon2-hashed (D-033). Security answers need storage that supports verification without storing plaintext.

**Options considered**

1. **Password + 3 standard security questions, Argon2-hashed answers in `users.security_questions_json`** (migration 010) — offline recovery, no new infra. (Chosen.)
2. **External reset (email/link)** — impossible in local-only v1. (Rejected.)
3. **No recovery (wipe profile)** — losing access loses the workspace. (Rejected.)

**Decision**
Profile passwords are Argon2id-hashed. Create-profile collects 3 standard security questions (`mother_maiden`, `first_pet`, `birth_city`); answers are Argon2-hashed into `security_questions_json` (migration `010_add_security_questions.sql`). `onboarding_verify_security_answers` → `onboarding_reset_password` completes recovery offline. Current reset-token validation is simplified (`updated_at` timestamp window); hardening to stored hashed single-use tokens is deferred (see HANDOFF).

**Consequences**

- Positive: offline recovery works with no server; no plaintext secrets at rest.
- Negative: security questions are only as strong as answers users pick; simplified token check must be hardened before any shared-machine use.
- Follow-up: password-attempt rate limiting; stored hashed reset tokens; consider separate-key encryption of answers.

**Do not revisit unless**
A stronger recovery channel becomes available (e.g. passphrase-based encrypted backup) or shared-machine threat model appears.

**References**

- Files touched: `src-tauri/src/commands/onboarding.rs`, `src-tauri/migrations/010_add_security_questions.sql`, `src/lib/ipc/onboarding-auth.ts`, `src/onboarding/components/ForgotPasswordModal.tsx`, `src/onboarding/components/ResetPasswordModal.tsx`
- Related decisions: D-033, D-034, D-036
- External: RECON.md § Web Research (R7, schema/security-question storage)

---

## D-036: Full-screen Win11 onboarding windows replace modals

- **Date:** 2026-12-11
- **Session:** S-028
- **Status:** accepted
- **Supersedes:** S-028 first-pass modal approach (`PasswordModal`, modal `CreateProfileModal`, both deleted)
- **Deciders:** repo owner (confirmed in session: "not a full screen window and it is not windows 11 inspired")
- **Tags:** ui, architecture

**Context**
The first S-028 pass put password entry and create-profile in centered modal cards over a dark backdrop. In the real app this read as a black screen with outlined icons — the wallpaper disappeared, sign-in floated transparently over picker bubbles, and the create form was a black `#121212` card. The owner direction is Windows 11: wallpaper fills the window, foreground floats on acrylic.

**Options considered**

1. **Modals over picker** — first pass; rejected by owner after live check. (Rejected.)
2. **Full-screen windows** — picker unmounts; sign-in and create-profile are full windows over the blurred wallpaper with acrylic panels (create) / bare column (sign-in). (Chosen.)
3. **Keep modal, fix colors only** — still not Win11, bubbles behind blur. (Rejected.)

**Decision**
Sign-in (`ProfileLoginScreen`) and create-profile (`CreateProfileScreen` + `components/create-profile/`) are full-screen windows. `App.tsx` unmounts `LandingScreen` while either is open. Template avatar discs are solid token-colored with no white outline rings (focus/selected rings on buttons are separate). Wallpaper tokens live inside `:root` in `tokens.css` and are applied via `background-image` classes (`.wallpaper-bg`/`.wallpaper-scrim`) — see L-008.

**Consequences**

- Positive: one consistent Win11 language across picker → login → create; wallpaper always visible; no content showing through.
- Negative: create form is long — full-screen needs internal scroll (`overflow-y-auto`) on short windows.
- Follow-up: apply same full-screen/acrylic language to Forgot/Reset modals when next touched; keep every `src/` file ≤300 lines (god-module gate).

**Do not revisit unless**
The owner chooses a different visual direction for onboarding.

**References**

- Files touched: `src/onboarding/App.tsx`, `src/onboarding/components/ProfileLoginScreen.tsx`, `src/onboarding/components/ProfileAvatar.tsx`, `src/onboarding/components/WallpaperBackground.tsx`, `src/onboarding/components/create-profile/`, `src/onboarding/screens/CreateProfileScreen.tsx`, `src/styles/tokens.css`
- Related decisions: D-034, D-035, L-008

---

## D-037: Session restore by `last_profile_id`; dev bubble as runtime flag

- **Date:** 2026-12-11
- **Session:** S-028
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner + agent (owner mocked option B: runtime flag)
- **Tags:** auth, architecture, dev

**Context**
With multiple local profiles (D-034), restart must restore the last used profile, not `LIMIT 1`. The dev bubble was compiled in under `#[cfg(debug_assertions)]`, which also shipped oddly in release builds and could not be toggled without recompiling.

**Options considered**

1. **Restore first profile (`LIMIT 1`)** — wrong profile after switching. (Rejected.)
2. **`onboarding_get_profile(profile_id?)` + `localStorage.last_profile_id`, defaulting to first profile when omitted** — explicit, backward compatible. (Chosen.)
3. **Dev bubble compile-time only** — no runtime control. (Rejected.)

**Decision**
`onboarding_get_profile` accepts an optional `profile_id`; `src/main.tsx` restores `last_profile_id` from localStorage (set on every successful sign-in/create/dev-login). `onboarding_list_profiles(show_dev_bubble)` filters the dev profile at runtime from `localStorage.show_dev_bubble === 'true'` (agent-selected mechanism for owner option B).

**Consequences**

- Positive: correct multi-profile restore; dev bubble toggleable without rebuild.
- Negative: localStorage is the flag store — a plain-web fallback has no Tauri IPC; acceptable for local-only app.
- Follow-up: manual verification of switch + restart restore in S-029 recon smoke test.

**Do not revisit unless**
Profile storage moves out of SQLite/localStorage or release builds need a hard no-dev guarantee enforced in Rust.

**References**

- Files touched: `src-tauri/src/commands/onboarding.rs`, `src/main.tsx`, `src/onboarding/App.tsx`, `src/onboarding/screens/LandingScreen.tsx`, `src/lib/ipc/onboarding.ts`
- Related decisions: D-034, D-035

---

## D-038: Honest home-only shell KPIs; nav-only module gating accepted

- **Date:** 2026-12-11
- **Session:** S-029
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (`go` on the S-029 plan with recommended defaults)
- **Tags:** ui, product, data-honesty

**Context**
Recon found the shell rendered hardcoded fabricated KPI values (money totals and counts) above the outlet on every post-login page, and the first screen was an English LTR accounts table. Module gating hides nav items per COA template but does not guard routes.

**Options considered**

1. **Wire real counts from already-loaded stores, home-only** — accounts total, open invoices (`draft`/`sent`), all invoices; fabricated money/entry KPIs removed. (Chosen.)
2. **Hide KPI grid until a dashboard slice** — honest but leaves first screen bare. (Rejected — counts were already available at zero extra fetch cost.)
3. **Keep placeholders** — fabricated financial numbers presented as real. (Rejected.)

**Decision**
`Layout` (`src/router.tsx`) passes KPI cards only on route `/`, computed from `accountsStore`/`invoiceStore` data it already loads. No fabricated values may be displayed as real data anywhere in the shell. Module gating remains **nav-visibility only** (G4 waived/accepted): templates shape the workspace (D-034), they are not a permission boundary in the single-user local app.

**Consequences**

- Positive: first screen numbers are trustworthy; zero new backend/IPC work.
- Negative: KPI set is count-only until a real dashboard slice (ROADMAP slice 4) wires entries/balances.
- Follow-up: dashboard slice may add balance KPIs wired to real reports — never constants.

**Do not revisit unless**
A route-level gating need appears (second persona/shared machine, per D-034 revisit clause).

**References**

- Files touched: `src/router.tsx`, `src/components/shell/AppShell.tsx`, `src/pages/AccountsPage.tsx`
- Related decisions: D-034, D-036; RECON S-029 gaps G1/G3/G4 (G4 waived here)

---

## D-039: Create-profile enters the shell directly; targeted shell polish only

- **Date:** 2026-12-11
- **Session:** S-029
- **Status:** accepted
- **Supersedes:** S-028 create→picker return behaviour
- **Deciders:** repo owner (`go` on the S-029 plan with recommended defaults)
- **Tags:** ui, auth, architecture

**Context**
The create-profile submit button read «ایجاد و ورود» but success only closed the form, returning the user to the picker to log in again — even though `onboarding_create_user` already returns the full created profile. Separately, the shell needed identity/mechanics fixes (template avatar, correct username label, single branding, controlled mobile toggle, content offset, Persian first screen) without a wholesale visual restyle.

**Options considered**

1. **Direct entry after create** — `createProfile()` returns the backend profile; `App.tsx` stores `last_profile_id` and `setProfile`s it. (Chosen.)
2. **Keep create→picker→login, relabel button** — extra step, contradicts the Win11 setup flow. (Rejected.)
3. **Wholesale Win11 acrylic shell restyle** — disproportionate this session; shell stays persianlabs-based with targeted polish (template-colour identity chip only). (Rejected/deferred.)

**Decision**
Successful create-profile enters the shell directly with the profile returned by `onboarding_create_user`. Shell visual direction stays the existing persianlabs shell; S-029 adds only targeted polish: Persian RTL `AccountsPage` first screen, template `ProfileAvatar` + business name + username/template meta in TopBar (username no longer mislabelled as email), single branding, one controlled mobile toggle, sidebar-width content offset, dead `viewStore` writes removed, Persian `document.title`.

**Consequences**

- Positive: one-step setup→app flow matching the button label; shell identity now matches the picker identity (same avatar disc).
- Negative: shell and onboarding still differ visually (persianlabs surface vs Win11 wallpaper) — accepted, single adaptive shell (D-034).
- Follow-up: live smoke (RECON §10) still owed by owner; dashboard route remains its own future slice.

**Do not revisit unless**
Owner chooses a unified visual direction across onboarding + shell, or create flow gains a confirmation step.

**References**

- Files touched: `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/App.tsx`, `src/router.tsx`, `src/components/shell/TopBar.tsx`, `src/components/shell/Sidebar.tsx`, `src/components/shell/AppShell.tsx`, `src/pages/AccountsPage.tsx`
- Related decisions: D-034, D-036, D-038; RECON S-029 gaps G2/G7/G11

---

## D-040: UI foundation retained — incumbent @base-ui/shadcn layer funds the workspace overhaul

- **Date:** 2026-12-11
- **Session:** S-030
- **Status:** accepted
- **Supersedes:** D-U3 planning intent (new-library pick) — see Context
- **Deciders:** agent under owner-approved plan §10/P0 exit clause (owner may override)
- **Tags:** ui, dependencies

**Context**
Owner decision D-U3 (UI overhaul plan) called for a new UI library picked by research (D-U4: RTL/Persian, React 19 + Tailwind v4, dense data-table, bundle, MIT/Apache). P0 research (RECON S-030 §7, R1/R3) scored Mantine (excellent documented RTL via DirectionProvider; CSS-modules styling, separate DataTable package, Gregorian date pickers), HeroUI v3 (React 19 + Tailwind v4 native; component-level RTL still an open upstream feature request #6061 and fast API churn), and Fluent UI v9 (React 19 support only landed late 2025; Griffel CSS-in-JS runtime). The incumbent — `@base-ui/react` primitives + in-tree shadcn-style wrappers + `tokens.css`/`theme.css` bridge + custom JalaliDatePicker + Persian DataTable/KpiCard/Empty/Error primitives — already satisfies the criteria; the audited defect was page non-adoption (English hand-rolled tables), not library capability. Plan §10/P0 exit: "If no candidate beats incumbent on RTL+table+bundle, evidence goes back to owner — the pick is not forced."

**Options considered**

1. **Retain incumbent; spend the session on adoption/rebuild (P1–P8)** — zero new dependencies, frozen entry consumers untouched, token single-source preserved. (Chosen.)
2. **Migrate workspace to Mantine** — best RTL story, but second styling system vs Tailwind v4 tokens + Gregorian pickers to work around (Jalali stays custom anyway).
3. **Migrate to HeroUI v3** — Tailwind-native, but RTL component behaviour gaps upstream + churn risk in a pre-MVP app.

**Decision**
Retain the incumbent foundation (`@base-ui/react` + `src/components/ui/*` wrappers) for the S-030 workspace overhaul. No new UI dependency is added. The overhaul's P1–P8 work (tokens audit, shell/dashboard rebuild, Persian page adoption, toast mounting) proceeds on this layer.

**Consequences**

- Positive: no bundle regression, no entry-compat risk, Jalali/token cohesion kept, session budget goes to user-visible pages.
- Negative: D-U3's "new library" letter is not fulfilled this session; persianlabs-derived wrappers remain custom-maintained.
- Follow-up: revisit trigger below.

**Do not revisit unless**
Base UI v1 release introduces breaking issues in our prims, bundle/maintenance evidence flips, or the owner names a library for a dedicated spike+migration session.

**References**

- Files touched: `sessions/RECON.md` (§7 research), `docs/MAP.md` (Existing resources)
- Related decisions: D-006, D-031, D-032, D-U3/D-U4 (plan §0)
- External: https://mantine.dev/styles/rtl/ ; https://github.com/heroui-inc/heroui/discussions/6061 ; https://github.com/microsoft/fluentui (React 19 changelogs)

---

## D-041: Design tokens single-source — tokens.css wins, theme.css mirrors

- **Date:** 2026-12-11
- **Session:** S-030
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** agent (P1 audit under owner-approved plan §3)
- **Tags:** ui, architecture

**Context**
Plan §3 requires one token source: library theme tokens map to or from `tokens.css` roles, never both defined independently. P1 audit found this already true: `src/styles/tokens.css` declares all workspace roles inside `:root` (bg/surface/border/text/primary/status/focus-ring/spacing/radius/shadow scales; wallpaper tokens frozen per D-U1), and `src/styles/theme.css` only bridges shadcn names onto them via `@theme inline` (no independent values).

**Options considered**

1. **Confirm tokens.css as sole source; theme.css stays a pure mirror** — no CSS change, L-008 risk avoided. (Chosen.)
2. **Move values into theme.css/Tailwind @theme** — churn, risks entry wallpaper tokens (frozen) and built-CSS regressions for zero gain.

**Decision**
`src/styles/tokens.css` is the single source for all design tokens. `src/styles/theme.css` must only reference `var(--…)` tokens from it. New workspace roles are added to tokens.css inside `:root` only (gradients via `background-image`, L-008).

**Consequences**

- Positive: one place to change palette/spacing/density; library wrappers inherit automatically.
- Negative: none material.
- Follow-up: P2–P6 pages consume roles (`--color-ink`, `--color-surface`, …) not ad-hoc hex/neutral classes where tokens exist.

**Do not revisit unless**
A token cannot be expressed as a CSS custom property (e.g. requires Tailwind plugin values), recorded here first.

**References**

- Files touched: `src/styles/tokens.css`, `src/styles/theme.css`
- Related decisions: D-036 (wallpaper tokens), D-040
- External: —

---

## D-042: Dashboard always renders full chrome — skeleton while loading, onboarding card when empty

- **Date:** 2026-12-11
- **Session:** S-031
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** agent (owner-approved plan `.kilo/plans/1796854461751-dashboard-shell-repair-plan.md` §3)
- **Tags:** ui, dashboard

**Context**
`DashboardPage` replaced the whole page with a welcome `EmptyState` whenever accounts/invoices/entries were empty, and could not distinguish "loading" from "empty" (stores start `[]`). Owner saw only the welcome message and no usable dashboard.

**Options considered**

1. **Always render header/KPIs/quick actions/recent/trend; skeleton until loads settle; onboarding checklist card only when loaded-empty** — full UI at every state. (Chosen.)
2. Keep whole-page empty state but fix loading flag only — still hides the product's home screen on fresh profiles.

**Decision**
The dashboard chrome always renders after loads settle. Unsettled loads show skeletons. Loaded-empty (zero accounts) adds an onboarding checklist card inside the chrome. KPI counts remain honest store-derived values (D-038 unchanged); zero is a displayed value, not a blank page.

**Consequences**

- Positive: home screen is always a real dashboard; fresh-profile guidance lives in one card.
- Negative: page must await three store loads locally to know "settled".
- Follow-up: S-030 P5/P6 pages inherit the same loading/empty discipline.

**Do not revisit unless**
The dashboard gains server-driven first-run state (backend flag), recorded here first.

**References**

- Files touched: `src/pages/DashboardPage.tsx`, `src/pages/dashboard/*`
- Related decisions: D-038, D-U5
- External: dashboard hierarchy research in S-031 RECON §10

---

## D-043: Avatar navigates to /profile window; right nav panel visible from md

- **Date:** 2026-12-11
- **Session:** S-031
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** owner (answered avatar-destination question; requested right-side navigation panel)
- **Tags:** ui, shell, navigation

**Context**
The avatar opened a dropdown containing only identity text + logout (a settings item existed but no handler/page did). The desktop navigation panel also never rendered: its wrapper combined `hidden` with `md:fixed`/`lg:fixed`, and Tailwind position utilities never restore `display`, so `display:none` won at every width — the owner had no visible navigation and got stuck between screens.

**Options considered**

1. **Avatar → dedicated `/profile` page; dropdown deleted; panel display restored with `md:block` from the md breakpoint** (chosen — direct navigation, no popup).
2. Dropdown with a profile item — keeps a popup class of bugs (one already shipped: `MenuGroupContext` crash).

**Decision**
Avatar (header below md, utility rail at md+) navigates straight to `/profile` (business, username, template, modules, dev badge, logout). `UserMenu` and `ui/dropdown-menu.tsx` are deleted. The labeled navigation panel sits at inline-start (right in RTL) from `md` up (`hidden md:block md:fixed …`), with the Sheet drawer below md. The left rail carries profile + logout only; settings remains deferred until a settings page exists.

**Consequences**

- Positive: persistent visible navigation at laptop widths (incl. 125% display scaling); one fewer popup primitive to maintain.
- Negative: logout is one click less direct from the header (rail button + profile page cover it).
- Follow-up: a future settings page should hang off `/profile`, not revive the dropdown.

**Do not revisit unless**
A second avatar action appears that genuinely needs a menu (recorded here first).

**References**

- Files touched: `src/pages/ProfilePage.tsx`, `src/components/shell/{TopBar,AppShell,Sidebar,UtilityRail}.tsx`, `src/router.tsx`, `index.html`
- Related decisions: D-038, D-039
- External: —

## D-044: Mock data layer — dev-only invoke shim, dynamically imported, fail-closed

- **Date:** 2026-12-12
- **Session:** S-032
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** owner (S-032 reorder: mock layer first, G3/G5 gap defaults)
- **Tags:** dev-tooling, ipc, testing

**Context**
Workspace screens could only be exercised against a real Tauri backend/profiles. UI work needed deterministic Persian data (balanced entries, invoices, contacts) without touching the real SQLite DB or localStorage where user profiles exist.

**Options considered**

1. **Single `invoke` shim** (`src/lib/ipc/invoke.ts`) swapped into every real IPC wrapper; mock handlers/fixtures in `src/lib/mock/` loaded via dynamic `import()` behind `import.meta.env.DEV && VITE_MOCK_DATA`; production builds fold the branch away (verified: no fixture markers in `dist/`). Unknown commands throw (fail-closed). Contacts/invoices seed through the same localStorage keys the real stores use (D-023), seeded before first render from `main.tsx`.
2. Per-store fixture injection — spreads mock logic across stores; rejected (pollutes real data paths, G3).

**Decision**
Adopt option 1. `VITE_MOCK_DATA=1` → populated fixtures; `=empty` → empty datasets (profile still returned so the shell renders empty states). Mock trial balance: drafts excluded, reversed excluded, compensating posted included (documented simplification — backend semantics unverified). Mock code must never ship: dynamic import + DEV gate + dist grep in Phase 4.

**Consequences**

- Positive: every workspace screen is exercisable in `npm run dev` with realistic balanced data; fixtures enforce invariants at init (per-currency balance D-012, tax-consistent invoices).
- Negative: a second, simplified semantics for trial balance exists in dev only; handlers must be kept in sync when IPC commands change (unknown commands fail loudly).

**Do not revisit unless**
A real backend mock/seeding mechanism replaces the shim wholesale.

**References**

- Files touched: `src/lib/ipc/invoke.ts`, `src/lib/mock/{fixtures,handlers,seed}.ts`, `src/main.tsx`, `.env.example`
- Related decisions: D-012, D-023, D-038
- External: —

## D-045: Dark mode — tokens-only via [data-theme], no Tailwind dark: dual system

- **Date:** 2026-12-12
- **Session:** S-032
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** agent per S-032 Gap G10 default (owner approved reorder incl. dark mode milestone)
- **Tags:** ui, theming, tokens

**Context**
The `[data-theme="dark"]` block in tokens.css was a stub overriding a few legacy aliases; semantic tokens (`--color-bg`, surfaces, texts) never flipped, and ui primitives carried Tailwind `dark:` variants keyed to the OS media query — two competing dark systems.

**Options considered**

1. **Tokens-only**: expand `[data-theme="dark"]` to redefine semantic tokens (bg/surface/border/texts/status backgrounds/shadows/legacy aliases) + `color-scheme: dark`; point Tailwind's `dark:` variant at `[data-theme]` via `@custom-variant` in index.css so primitive `dark:` utilities follow the single toggle; migrate shell literal neutral/white classes to token utilities (`bg-surface`, `border-border`, `text-text-secondary`, selected tokens).
2. Per-component `dark:` classes everywhere — rejected (dual system, G10).

**Decision**
Adopt option 1. Theme state in `src/stores/themeStore.ts`, persisted to `ledger_theme`, applied to `<html data-theme>` in `main.tsx` bootstrap (pre-render, no flash); toggle button in TopBar (Sun/Moon). shadcn primitives inherit via the existing theme.css `@theme inline` bridge.

**Consequences**

- Positive: one switch flips shell, pages, and primitives; verified in built CSS (`[data-theme=dark]` block, `.bg-surface`, rescoped `dark:` variants).
- Negative: any new literal color (`bg-white`, `*-neutral-*`, `*-gray-*`) silently stays light in dark mode — census grep is the guard (now clean on all workspace screens).

**Do not revisit unless**
OS-level `prefers-color-scheme` default is explicitly wanted (would set initial theme from media query instead of light).

**References**

- Files touched: `src/styles/tokens.css`, `src/styles/theme.css`, `src/index.css`, `src/stores/themeStore.ts`, `src/components/shell/{TopBar,Sidebar,AppShell}.tsx`, `src/pages/dashboard/QuickActions.tsx`, `src/main.tsx`
- Related decisions: D-041
- External: —

## D-046: Mock data default-on in DEV — opt-out flag, MODE guard for tests

- **Date:** 2026-12-12
- **Session:** S-033
- **Status:** accepted
- **Supersedes:** the S-032 gate (`DEV && !!VITE_MOCK_DATA`, opt-in)
- **Deciders:** agent per approved S-033 plan (`.kilo/plans/1796854461751-home-dashboard-redesign-plan.md`)
- **Tags:** dev, mock, ipc

**Context**
S-032's mock layer was invisible under plain `pnpm tauri dev`: Vite never loads `.env.example`, and `beforeDevCommand` sets no flag, so the opt-in gate stayed off and the shell rendered empty real-backend data. Owner saw "no mock data" and asked for the fixture workspace to be the default dev experience with an explicit off-switch.

**Options considered**

1. **Default-on in DEV**: gate = `DEV && MODE !== 'test' && VITE_MOCK_DATA ∉ {'off','0','false'}` (unset/`1` populated, `empty` empty via `MOCK_EMPTY` seed mode); single source `MOCK_ENABLED` exported from `src/lib/ipc/invoke.ts`, imported by `main.tsx` bootstrap; shell badge («داده نمایشی», `MockBadge.tsx` in TopBar) makes the mode visible. MODE guard prevents vitest (where `DEV=true`) from engaging fixtures.
2. Set the flag in `tauri.conf.json` `beforeDevCommand` — rejected: couples mock visibility to Tauri config, invisible under plain `pnpm dev`, and offers no empty/off variants.
3. Keep opt-in only — rejected: root cause of the S-033 bug report.

**Decision**
Adopt option 1. Production builds still exclude the mock layer (verified: no `mock-profile-1` / badge strings in `dist/assets`); unknown IPC commands fail closed (D-044).

**Consequences**

- Positive: `pnpm tauri dev` / `pnpm dev` show the full fixture workspace immediately; `VITE_MOCK_DATA=off|empty` gives the two other useful states; badge prevents mistaking demo data for real data.
- Negative: dev Tx/Rx data is fictional by default — the badge + this decision are the mitigation; anyone needing the real empty backend in dev sets `off`.

**Do not revisit unless**
Backend seed/demo-data command lands (then mock fixtures retire and real DB seeds dev instead).

**References**

- Files touched: `src/lib/ipc/invoke.ts`, `src/main.tsx`, `src/components/shell/MockBadge.tsx`, `src/components/shell/TopBar.tsx`, `src/lib/mock/fixtures.ts`, `.env.example`
- Related decisions: D-038, D-044
- External: —

## D-047: Home dashboard — money KPIs by ledger rules, Jalali monthly series, Recharts cashflow

- **Date:** 2026-12-12
- **Session:** S-033
- **Status:** accepted
- **Supersedes:** D-042's count-only trend (`ChartCard` + `trend.ts`, deleted)
- **Deciders:** owner ("choose the best options not the easiest"); agent per approved plan + RECON web research
- **Tags:** dashboard, metrics, charting

**Context**
Home showed entity counts (accounts/invoices/entries) — honest (D-038) but not money. Owner wanted a real money dashboard. Best-option rules had to be defensible against the seeded COA (`create_default_coa` in `src-tauri/src/commands/onboarding.rs`), D-012 (never sum currencies), D-015 (trial-balance signs), and L-001 (integer minor units + Jalali dates).

**Options considered**

- Cash definition:
  1. **Asset accounts with code `startsWith('11')` except `'1140'`** (bank 1120, petty cash 1130, foreign-currency cash 1150) — aligns to the backend-seeded COA structure; internal to `metrics.ts` (`isCashAccount`), no new account flag.
  2. Name-based matching ("بانک"/"صندوق") — rejected: fragile to renames/locales.
  3. New `is_cash` account flag (backend + migration) — rejected for S-033 scope: backend change for a derivable rule; revisit if COA templates change.
- Payables: **negated liability nets** from journal lines (2110 trade payables + 2210 short-term loans etc.), per currency. Rejected: deriving from contacts (no currency/exponent on contact balances, Gap G8; would-polish-wrong-data).
- Period/series: **last 6 Jalali months, primary currency only**, posted entries only; current-vs-previous Jalali month deltas on income/expense KPIs; expenses-by-category = current Jalali month, posted, primary currency, top 6. Rejected: Gregorian buckets (violates L-001 reporting convention), all-currency sums (D-012).
- Chart library:
  1. **Recharts 3.9.2** (MIT, React 19, actively maintained, powers shadcn/Tremor charts; lazy chunk via `React.lazy` — 407kB / 116kB gzip separate chunk, main bundle unchanged).
  2. Tremor — rejected: quiet, no npm release since Jan 2025.
  3. ECharts — rejected: heavy, canvas-based (worse a11y/print).
  4. Custom SVG (keep `ChartCard`) — rejected: owner asked for best option; count-trend superseded anyway.

**Decision**
Dashboard (`src/pages/dashboard/metrics.ts`, single `computeDashboardMetrics` export) computes: cash by currency (11xx rule), receivables open/overdue per currency + overdue/due-soon (7-day) counts driving `TasksStrip`, payables (negated liability nets), monthly income/expense series (6 Jalali months, primary currency), current/previous month P&L, expenses by category. UI: 5 money KPIs on the untouched `KpiCard` (delta/sub text composed into `hint`), `TasksStrip` (Xero pattern, renders nothing when clear), lazy `CashFlowChart` (recharts ComposedChart, token colors, data-table toggle), overdue flag in `RecentPanels`, `ExpensesByCategory` bars. `QuickActions.tsx`/`trend.ts` deleted.

**Consequences**

- Positive: home answers "how much cash, who owes me, whom do I owe, this month vs last" at a glance; every number traceable to posted journal lines; chart library is the maintained React standard.
- Negative: +407kB lazy chunk (gzip 116kB) loaded only on home; cash rule is code-prefix based — if seeded COA codes change, update `isCashAccount` + `metrics.test.ts` expectations together.
- Deferred (unchanged): contact currency balances (G8), backend accounts CRUD (G2), settings page.

**Do not revisit unless**
Seeded COA structure changes (then re-derive the cash rule), or Recharts maintenance stalls (ECharts/custom SVG re-evaluation).

**References**

- Files touched: `src/pages/dashboard/metrics.ts`, `metrics.test.ts`, `CashFlowChart.tsx`, `TasksStrip.tsx`, `ExpensesByCategory.tsx`, `RecentPanels.tsx`, `DashboardSkeleton.tsx`, `src/pages/DashboardPage.tsx`, `package.json` (recharts 3.9.2)
- Related decisions: D-012, D-015, D-038, D-040, D-042 (trend superseded), D-046
- External: RECON §7 (Xero/Akaunting dashboard patterns; Recharts/Tremor/ECharts maintenance check, 2026-12-12)

## D-048: Workspace dark-only charcoal + brass/gold accent, scoped via :root:has([data-workspace])

- **Date:** 2026-12-12
- **Session:** S-034
- **Status:** accepted
- **Supersedes:** D-045 (dual light/dark workspace + toggle) for the workspace; `:root` light tokens retained for frozen entry
- **Deciders:** owner (plan gate: dark-only, no switch; charcoal+grain over blue; workspace-only scope; entry frozen D-U1)
- **Tags:** ui, theming, tokens, shell

**Context**
Owner found the S-032 dark mode too blue and wanted a premium charcoal look with grain; also disliked blue as brand and ruled light mode unnecessary in the workspace. Constraint: frozen entry windows (D-U1) consume `:root` tokens (26× `--color-primary-500` in `src/onboarding/`), and Base UI portals render to `<body>` — a plain subtree scope would miss dialogs/selects/popovers/toasts.

**Options considered**

1. **`:root:has([data-workspace])` scope**: charcoal surfaces (bg `#101114`, surface `#17181D`, alpha borders), gold primary ramp redefining `--color-primary-*` in-scope only (zero component edits — buttons/selected/focus/chart line all flip), static SVG grain token on AppShell layer, `@custom-variant dark` remapped to the same scope (deleting it would fall back to `prefers-color-scheme`). Entry routes never mount AppShell → no `[data-workspace]` in DOM → `:root` stays light blue. Verified: built CSS has `:root:has([data-workspace])` + grain, `:root` still `#1A56DB`, zero `data-theme`; `git diff` on `src/onboarding/` empty.
2. Flip `:root` itself to charcoal — rejected: restyles frozen entry (breaks D-U1).
3. Per-component dark classes — rejected (dual system, same reason as D-045).
4. Lime-green accent (ChatGPT prompt) — rejected: `docs/design.md` §3 locks green as never-primary/brand (Persian cultural context); gold avoids the conflict entirely. Green remains success-only.

**Decision**
Adopt option 1. Theme toggle, `themeStore`, `ledger_theme`, and the `[data-theme="dark"]` block are deleted — the workspace has exactly one appearance. Sidebar is always charcoal; TopBar is translucent charcoal + blur with real `GlobalSearch` (lazy-loaded stores, grouped results — notifications deferred, no fake controls per D-038).

**Consequences**

- Positive: entry freeze structurally guaranteed by routing (no `[data-workspace]` mounted), not by discipline; portals inherit via `:root:has`; whole-app rebrand cost = one token block.
- Negative: `:has()` dependency (WebView2/Chromium ≥105 — fine for Tauri); any future top-level surface mounted outside AppShell while workspace is alive inherits charcoal (desired for portals, surprising for anything entry-like — keep entry routes shell-free).
- Deferred: notifications, collapsible-sidebar behavior (existing collapsed prop untouched).

**Do not revisit unless**
Owner wants light workspace back (then restore a scope toggle on `[data-workspace]` themes) or entry freeze is lifted (then `:root` itself can flip).

**References**

- Files touched: `src/styles/tokens.css`, `src/styles/theme.css` (unchanged bridge), `src/index.css`, `src/main.tsx`, `src/stores/themeStore.ts` (deleted), `src/components/shell/{AppShell,TopBar,Sidebar,UtilityRail,GlobalSearch,globalSearchResults}.*`
- Related decisions: D-U1 (entry freeze), D-038, D-040, D-041, D-045 (superseded for workspace), D-047
- External: MDN `:has()` selector reference (forgiving `:is()` list, anchor-performance caveats — RECON S-034 §7)

### D-049 — Bold visual identity: solid copper + deep teal, brand in sidebar, solid title bar, hero cash card (S-035)

**Date:** 2026-12-12 · **Supersedes:** D-048 (workspace identity portion; scope mechanics unchanged)

**Context:** After S-034 the owner judged the result «IT'S IS NOT MUCH BETTER TO BE HONEST»: repaint without layout change, grain/blur invisible, gold overused. S-035 was approved as a full identity revision while keeping the frozen entry (D-U1) and the workspace token scope (D-048 mechanics).

**Options considered**

1. **Copper + deep teal, brand in sidebar, solid title bar, hero cash card** — owner-selected from three mock variants.
2. Copper + ivory — rejected (owner pick).
3. Disciplined gold + slate (keep D-048 hue, fix hierarchy) — rejected (owner pick); gold identity fully retired.

**Decision**

- Workspace primary = solid copper `#C27A3A` (ramp in `tokens.css` workspace scope); secondary = deep teal `#2F6F6A` (`--color-secondary`, teal ramp, chart series 2, category bars). `--color-text-inverse: #201409` so text on copper is warm-black.
- Sidebar is full-height with a brand block (solid copper logo square + لجر + business name from `profile.business_name` via `router.tsx` `brandName`); active nav is a solid copper pill.
- TopBar is a slim solid title bar: page title (derived in `AppShell` from `EXTRA_TITLES` + nav prefix match), wide centered `GlobalSearch`, Jalali date chip. No blur/glass. AppShell glow/grain layers removed; grain token/class deleted.
- Dashboard: asymmetric `xl:grid-cols-4` — solid-copper `CashHeroCard` (نقد و بانک, charcoal text, oversized numeral, top-3 primary-currency cash accounts, wide net sparkline) spanning 2, receivables/payables solid charcoal cards with MoM delta pills, income/expense compact pair with thick sparklines, full-width solid copper/teal chart (gradient Area removed). `CashAccountsPanel` merged into the hero and deleted; `deltaOf` extracted to `src/pages/dashboard/delta.ts` (god gate).

**Consequences**

- Positive: identity is legible at a glance (copper = money/action, teal = secondary); zero glass/glow in workspace chrome; entry unchanged by construction (scope).
- Negative: shared `Dialog`/`Sheet` overlay blurs remain (entry uses `ui/dialog` — frozen-adjacent, conscious exception); hero contrast must be eyeballed by owner (agent cannot see webview).
- Deferred: owner GUI smoke at 800/1280/1440/1920px; any per-page (non-dashboard) card treatment beyond token flips.

**Do not revisit unless**
Owner rejects copper/teal on sight (then D-048 gold is the fallback identity) or entry freeze is lifted.

**References**

- Files touched: `src/styles/tokens.css`, `src/components/shell/{Sidebar,TopBar,GlobalSearch,AppShell}.*`, `src/router.tsx`, `src/components/ui/KpiCard.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/dashboard/{CashHeroCard,delta,RecentPanels,OnboardingCard,DashboardSkeleton,CashFlowChart,ExpensesByCategory,TasksStrip}.*`
- Related decisions: D-U1, D-041, D-047, D-048 (superseded identity), `docs/design.md` §3 + S-035 addendum

### D-050: Separate sidebar/toolbar collapse states; replace UtilityRail with tabbed Toolbar; TopBar polish (S-036)

**Date:** 2026-12-18 · **Supersedes:** none

- **Status:** superseded by D-052

**Context:** S-036 header polish + redundancy elimination. Owner feedback: "header is much worse — everything overlapping", "right sidebar can be collapsed but not extended", "left toolbar cannot be collapsed". Root cause: single `sidebarCollapsed` state coupled both rails; UtilityRail had no collapse; TopBar had page-title H1, date pill, centered search, shadow — all adding visual noise.

**Options considered**

1. **Independent collapse + tabbed Toolbar + TopBar simplification** — sidebar and toolbar each get their own `collapsed` prop + toggle; UtilityRail → tabbed Toolbar (4 tabs: transactions/reports/data/settings) with 19 actions (removed 5 redundant nav duplicates); TopBar removes H1, date pill→plain text, search start-anchored, no shadow, no mobile profile link.
2. Keep single collapse, add toolbar collapse as derivative — rejected: coupling defeats purpose, toolbar needs independent width for accountant tools.
3. Merge toolbar into sidebar — rejected: sidebar is navigation (routes), toolbar is creation/tools (actions); mixing IA harms discoverability.

**Decision**

- `AppShellProps` adds `toolbarCollapsed`, `onToggleToolbarCollapsed`, `toolbarTabs`, `toolbarFooter`
- `router.tsx` Layout owns both `sidebarCollapsed` / `toolbarCollapsed` state + handlers
- `TopBar` receives both collapse props, positions independently (`md:start-16|64`, `md:end-16|64`)
- `Sidebar` shows collapse toggle in both states (rotating chevron, proper ARIA)
- `Toolbar` replaces `UtilityRail` — tabbed, searchable, collapsible, profile/logout at bottom
- `defaultToolbarTabs`: removed `new-entry` (`/new` in sidebar), `trial` (`/trial` in sidebar), `coa` (`/accounts` in sidebar), `contacts` (`/contacts` in sidebar), `products` (no direct sidebar route, low utility) — kept creation (`new-invoice`, `new-expense`) + unique flows (`bank-reconcile`, `post-drafts`, `import`, `backup`, `categories`, `settings`)

**Consequences**

- Positive: independent collapse = proper responsive behavior; toolbar actions focused on creation/workflows not navigation; TopBar cleaner (no H1, plain date, start-anchored search); CommandPalette + NotificationCenter portals via `ShellContext`
- Negative: god-module violation DashboardPage.tsx 319 lines (pre-existing); pre-existing toast TS errors unchanged
- Deferred: UI polish research (owner: "amateurish")

**Do not revisit unless**
Owner requests merged collapse again or toolbar tab structure changes significantly.

**References**

- Files touched: `src/components/shell/{AppShell,TopBar,Sidebar,Toolbar,ToolbarTabs,ToolbarSearch}.tsx`, `src/router.tsx`
- Related decisions: D-049 (identity), D-048 (scope)
- External: none

### D-051: TopBar overhaul — remove GlobalSearch; ⌘K CommandPalette as sole search; fix positioning overlap (S-037)

**Date:** 2026-12-18 · **Supersedes:** none

- **Status:** superseded by D-052

**Context:** S-037 header overhaul. Owner feedback: "everything still overlaps" after S-036; "don't need a search bar in the header"; "elements not arranged well". Root cause: TopBar had conflicting CSS (`md:end-0 md:w-auto` + conditional positioning), GlobalSearch took 320px fixed width, date/badge/actions cramped in end cluster.

**Options considered**

1. **Remove GlobalSearch from header; ⌘K CommandPalette as sole search; fix TopBar positioning** — GlobalSearch entity search (invoices/accounts/contacts) moved to CommandPalette; TopBar uses only conditional positioning between sidebar/toolbar; cleaner visual hierarchy
2. Keep GlobalSearch but make it responsive — rejected: duplicate search paradigms confusing; CommandPalette already has search + actions
3. Move GlobalSearch to toolbar — rejected: toolbar is for creation workflows, not entity search

**Decision**

- TopBar: removed GlobalSearch import + render; removed `SearchIcon` import; date now muted plain text (md+); MockBadge uses copper accent; CommandPalette (⌘K) + NotificationCenter (bell) + Sidebar toggle (md:hidden) as only actions
- TopBar positioning: removed conflicting `md:end-0 md:w-auto`; only conditional `md:start-16|64` + `md:end-16|64` + `md:w-auto`
- GlobalSearch: removed own Ctrl+K listener (TopBar owns ⌘K); tokenized inline styles; h-10 input; 24rem dropdown; `--color-focus-ring` focus
- MockBadge: warning tokens → copper accent (`--color-primary-100/500/700`) for visibility on charcoal
- ToolbarSearch: tokenized styles; h-10 height consistency

**Consequences**

- Positive: single search paradigm (⌘K); no header overlap; cleaner visual hierarchy; tokens only (no ad-hoc inline styles for colors)
- Negative: entity search now requires ⌘K (vs always-visible header search) — acceptable per modern app patterns (Linear, VS Code, Raycast)
- Deferred: full UI/UX polish audit

**Do not revisit unless**
Owner requests always-visible entity search back in header.

**References**

- Files touched: `src/components/shell/{TopBar,GlobalSearch,MockBadge,ToolbarSearch}.tsx`
- Related decisions: D-050 (independent collapse), D-049 (identity)
- External: NN/g application header patterns, Linear/VS Code/Raycast ⌘K pattern

## D-052: Sidebar sole navigation surface; TopBar chrome only; Toolbar removed (S-040)

- **Date:** 2026-12-18
- **Session:** S-040
- **Status:** accepted
- **Supersedes:** D-050, D-051
- **Deciders:** repo owner (session direction: debloat, remove redundancies)
- **Tags:** ui, shell, navigation

**Context**
D-050 introduced an independent-collapse tabbed Toolbar replacing UtilityRail; D-051 kept Toolbar but removed GlobalSearch, leaving ⌘K CommandPalette as sole search. Both left two vertical navigation surfaces (Sidebar + Toolbar) flanking content, plus a visible TopBar search input that duplicated the ⌘K CommandPalette trigger. Owner direction: debloat, remove redundancies, do not pile up features.

**Options considered**

1. **Keep Sidebar + Toolbar + slim TopBar** — two nav surfaces duplicate each other; Toolbar links to non-existent routes (/reports/_, /settings/_, /import, /backup). (Rejected — redundancy.)
2. **Sidebar sole nav surface; TopBar chrome only (brand + ⌘K + notifications + profile); delete Toolbar + ToolbarTabs + GlobalSearch** — one primary navigation surface, one visible ⌘K trigger per command-palette pattern. (Chosen.)
3. **Remove header entirely** — CommandPalette still needs one visible trigger for discoverability per research (joineryui, uxbyexample); notifications + profile need triggers. (Rejected — keep slim TopBar.)

**Decision**
Option 2. Sidebar is the sole navigation surface (home, accounts, new entry, entries, trial, invoices, contacts, expenses, products). TopBar is slim chrome: brand (mobile), muted date, MockBadge, ⌘K CommandPalette button, NotificationCenter bell, profile avatar link to /profile, mobile hamburger. Deleted Toolbar.tsx, ToolbarTabs.tsx, GlobalSearch.tsx. Removed toolbarCollapsed state from AppShell/router; TopBar spans md:start-64 → md:end-0 (no toolbar offset). Removed TopBar visible search input. Removed card outlines/borders. Applied charcoal palette: bg #222222, surface/nav #181818, cards #2B2B2B, cards borderless/non-glass.

**Consequences**

- Positive: single navigation surface; no dead routes in chrome; one visible search trigger; cleaner visual hierarchy; no glass/card outlines per palette spec.
- Negative: toolbar destinations (reports, data, settings) reachable only via CommandPalette ⌘K or sidebar; no always-visible entity search in header (acceptable per ⌘K pattern).
- Follow-up: MAP.md L1 Shell row updated; MAP.md freshness header + change log appended.

**Do not revisit unless**
Owner requests a second nav surface or always-visible header search back.

**References**

- Files touched: `src/components/shell/{TopBar,AppShell,Sidebar}.tsx`, `src/router.tsx`, `src/styles/tokens.css`, `src/components/ui/KpiCard.tsx`, `src/pages/dashboard/QuickStats.tsx`
- Deleted: `src/components/shell/{Toolbar,ToolbarTabs,GlobalSearch}.tsx`
- Related decisions: D-050 (superseded), D-051 (superseded), D-049, D-048
- External: https://joineryui.com/patterns/command-palette; https://uxbyexample.co.uk/entries/command-palette; https://m3.material.io/components/toolbars/guidelines

## D-053: Dashboard UI redesign — unified borderless card language, Option C (S-041)

- **Date:** 2026-12-18
- **Session:** S-041
- **Status:** superseded by D-054
- **Supersedes:** D-050, D-051, D-052 (shell layer only; dashboard layer new)
- **Deciders:** repo owner (chose Option C: "best solution regardless of effort, never the fast or easy one")
- **Tags:** ui, dashboard, design-system

**Context**
S-040 debloated the shell (removed Toolbar/ToolbarTabs/GlobalSearch, charcoal palette, borderless KpiCard). The dashboard (`DashboardPage.tsx`, 315 lines — god-module) had 10 design problems: inconsistent card styling (KpiCard borderless vs. bordered panels), missing sparklines on KPI cards, QuickStats duplicating KPI metrics, unbalanced layout, warning colors clashing with charcoal, inline styles instead of tokens, duplicate calendar, no data freshness indicator, keyboard shortcuts in prime real estate, RTL inconsistency.

**Options considered**

1. **Option A: Incremental polish** — add borders to KpiCard, fix colors one panel at a time. (Rejected — keeps two competing visual languages, doesn't fix root causes, is the "fast/easy" path the owner rejected.)
2. **Option B: Adopt Tremor dashboard primitives** — pre-built KPI cards, charts, layouts. (Rejected — new UI dependency, contradicts D-040 incumbent foundation retained.)
3. **Option C: Custom Recharts rebuild with full design control** — unified borderless card language, sparklines on KPI cards, token-only styling, no new deps. (Chosen — most work, best result, respects D-040/D-041.)

**Decision**
Option C. Dashboard rebuilt with:

**Unified card system**: All panels borderless (`bg-surface-alt rounded-xl|rounded-lg`, no `border` class). KpiCard rebuilt with token classes (zero inline styles). Sparkline on every KPI card using `metrics.monthly` series. Delta pills with tone-based colors.

**Layout hierarchy** (per Microsoft Power BI, f9finance, AccountingWEB research):

- Top: KPI row full width (cash, receivables, payables, net income) with sparklines + delta pills
- Below KPIs: Tasks strip (overdue/due-soon/drafts) — dark-theme `bg-surface-alt` with `border-l-4 border-warning-500` left accent
- Middle: Cash Flow Chart (hero, `lg:col-span-7`) + Recent Panels (`lg:col-span-7` below chart)
- Right: Expenses by Category (`lg:col-span-5`)
- No QuickStats (removed — duplicated KPI metrics). No CashHeroCard (deleted — dead code). No keyboard shortcuts footer (moved to collapsible help pattern). No duplicate calendar (TopBar already has one).

**Data freshness**: `آخرین به‌روزرسانی: {Jalali date} — {time}` in page header.

**Empty states**: Ingot UI pattern — why empty + what to do + primary CTA, subtle stroke-based icons, no over-illustration. OnboardingCard as checklist panel (once-ui pattern).

**Charts**: Recharts (already in bundle, confirmed right choice by research). No new dependencies.

**Token audit**: Zero inline `style={{...}}` objects in dashboard components except 2 intentional exceptions in ExpensesByCategory (dynamic bar width %, and link color pending `--color-text-link` bridge in theme.css).

**Consequences**

- Positive: Unified visual language, KPI cards with trend visibility, no duplicate metrics, dark-theme appropriate colors, dashboard under god-module 300-line limit (286 lines), no new dependencies
- Negative: DashboardPage still imports `useShell` from AppShell (coupling), `metrics.ts` remains a god-module (228 lines, deferred), `--color-text-link` token bridge needed in theme.css

**Follow-up**: Add `--color-text-link` to `theme.css` `@theme inline` block; replace remaining inline style in ExpensesByCategory.tsx.

**References**

- Files touched: `src/pages/dashboard/{DashboardPage,DashboardConfig,CashFlowChart,RecentPanels,ExpensesByCategory,TasksStrip,EmptyState,OnboardingCard,DashboardSkeleton,DashboardKeyboardShortcuts}.tsx`, `src/components/ui/KpiCard.tsx`, `src/styles/theme.css`
- Deleted: `src/pages/dashboard/{QuickStats,CashHeroCard}.tsx` (dead code)
- Related decisions: D-050, D-051, D-052 (shell layer)
- External: https://learn.microsoft.com/power-bi/create-reports/service-dashboards-design-tips; https://fanruan.com/en/blog/how-to-design-an-accounting-software-dashboard; https://ingotui.com/blog/empty-state-design; https://handbook.once-ui.com/common-patterns/onboarding-and-first-run

## D-054: Dashboard layout rebalance — fill empty space, add cash accounts panel, improve chart (S-042)

- **Date:** 2026-12-18
- **Session:** S-042
- **Status:** superseded by D-055
- **Supersedes:** D-053 (dashboard layout layer)
- **Deciders:** repo owner (specified exact KPI row placement; agent chose rest)
- **Tags:** ui, dashboard, layout

**Context**
S-041 rebuilt the dashboard with unified borderless card language but left empty space: KPI row used only 6 of 12 columns (2 wide + 2 small), TasksStrip was a full-width row below KPIs instead of using the empty space, lower half had a large gap (chart+panels left col-span-7 vs single expenses panel col-span-5). User directed exact top-row placement: Receivables+Payables (small, side by side) left; Cash/Bank (wide) right on row 1; Needs Attention (wide) left; Net Income (wide) right on row 2. Agent chose the rest: lower half rebalanced to col-span-8 (chart+recent) / col-span-4 (expenses+cash accounts), new CashAccountsMiniList panel, CashFlowChart visual improvements.

**Decision**
Dashboard layout restructured:

**Top grid (xl:grid-cols-4):**

- Row 1: Receivables (col-span-1) | Payables (col-span-1) | Cash/Bank (col-span-2)
- Row 2: TasksStrip — "نیازمند توجه" (col-span-2, gated on hasTasks) | Net Income (col-span-2)
- KpiCard order: Receivables, Payables, Cash/Bank, Net Income
- TasksStrip injected into grid cell (not standalone full-width row)
- Cash/Bank sparkWide=true (wider card); all others spark default

**Lower half (lg:grid-cols-12):**

- Left col-span-8: CashFlowChart + RecentPanels
- Right col-span-4: ExpensesByCategory + CashAccountsMiniList (stacked)
- CashAccountsMiniList: new component, top 3 primary-currency cash account balances, borderless panel

**Chart improvements (CashFlowChart.tsx):**

- Added `<Area dataKey="net" fill="var(--color-primary-100)" stroke="var(--color-primary-500)" strokeWidth={2} opacity={0.6} />` before Line — filled area under net line
- Recharts Legend: `verticalAlign="bottom" align="center"` — bottom-center legend
- Container height `h-64` (was `h-56`) — more prominent hero chart
- Tooltip cursor `{{ strokeDasharray: '3 3' }}`; bars `opacity={0.9}`
- `dir="ltr"` removed from chart (S-041); RTL consistency retained

**Files touched:**

- `src/pages/dashboard/DashboardConfig.tsx` — KPI span rebalance + reorder
- `src/pages/dashboard/CashAccountsMiniList.tsx` — NEW component
- `src/pages/DashboardPage.tsx` — grid restructure (315→286→~260 lines)
- `src/pages/dashboard/CashFlowChart.tsx` — area fill, colors, legend, height
- `src/pages/dashboard/DashboardSkeleton.tsx` — matches new grid exactly
- `docs/MAP.md` — L1 Invoice Pages row updated
- `docs/DECISIONS.md` — D-054 appended (this entry)
- `docs/STATE.md` — overwritten for S-042

**Consequences**

- Positive: No empty columns in KPI row; TasksStrip uses empty space; lower half fully utilized; new cash accounts feature; improved chart visuals; dashboard still under 300-line god-module limit
- Negative: DashboardPage imports `useShell` from AppShell (coupling, pre-existing); `metrics.ts` remains god-module (228 lines, deferred); `--color-text-link` token bridge needed in theme.css (pre-existing)

**References**

- External: https://learn.microsoft.com/power-bi/create-reports/service-dashboards-design-tips; https://fanruan.com/en/blog/how-to-design-an-accounting-software-dashboard; https://m3.material.io/components/toolbars/guidelines (chart legend placement)
- Related decisions: D-053 (superseded for layout layer), D-052, D-051, D-050

## D-055: CashFlowChart simplified to single-series AreaChart (S-043)

- **Date:** 2026-12-18
- **Session:** S-043
- **Status:** accepted
- **Supersedes:** D-054 (chart visual layer only)
- **Deciders:** repo owner ("I just want a different type of chart, designed in a way that looks visually better, not adding more and more elements to it")
- **Tags:** ui, dashboard, chart

**Context**
S-042 added an Area fill under the net line, bottom-center legend, and h-64 height to CashFlowChart, but kept the ComposedChart with grouped bars (income/expense) + net line + legend. Owner felt the chart had too many elements and wanted a different, simpler chart type that looks visually better without adding more elements.

**Options considered**

1. **Keep ComposedChart with grouped bars + net line + area + legend** — too many visual elements, violates "don't add more elements" directive. (Rejected.)
2. **Replace with single-series AreaChart showing net trend only** — clean, minimal, one color, reads as "cash flow trend" at a glance. Data table toggle kept. (Chosen.)
3. **Replace with BarChart only** — loses the trend continuity that area/line provides. (Rejected.)

**Decision**
Option 2. CashFlowChart now uses Recharts `AreaChart` with a single `Area` (dataKey="net", type="monotone", primary token color, dot markers). Removed `Bar`, `Line`, `Legend`, and `SERIES_LABELS` (single series needs no legend). Data table toggle preserved unchanged. `compactTick` Y-axis formatting retained. No new dependencies (AreaChart is built into Recharts, already in bundle).

**Files touched:**

- `src/pages/dashboard/CashFlowChart.tsx` — ComposedChart → AreaChart, removed Bar/Line/Legend/SERIES_LABELS

**References**

- Related decisions: D-054 (superseded for chart visual layer), D-053, D-052, D-050, D-051

---

## D-056: Calendar feature — full calendar with CRUD, Jalali calendar, localStorage store (S-044)

- **Date:** 2026-12-18
- **Session:** S-044
- **Status:** accepted
- **Supersedes:** none (new feature area)
- **Deciders:** repo owner (Option B: full calendar with CRUD)
- **Tags:** ui, calendar, feature

**Context**
Owner requested a full calendar screen to "visually see the data all throughout the year and month" — similar to Google Calendar but fed by the accounting software's own data. Pre-existing Jalali calendar infrastructure was found in the codebase (`useJalaliDatePicker` hook, `JalaliCalendarHeader/Grid/Footer` components, `toGregorian`/`toJalaali` conversion, `getJalaliDaysInMonth`/`getJalaliFirstDayOfWeek`), significantly reducing implementation effort.

**Options considered**

1. **Calendar events derived from accounting data only (read-only)** — entries/invoices/expenses shown on calendar, no user-created events. (Rejected — owner wants full CRUD including cheques, tax deadlines, custom events.)
2. **Calendar events stored in backend (Tauri IPC + SQLite)** — proper persistence but requires new backend work. (Rejected for v1 — slower, no calendar backend exists yet.)
3. **Calendar events in Zustand + localStorage** (like invoiceStore pattern) — fast to build, persists across sessions, migrates to backend later. (Chosen.)

**Decision**
Full calendar feature (Option B) with:

**Architecture:**

- `src/stores/calendarStore.ts` — Zustand store + localStorage, `CalendarEvent` type with `id`, `title`, `description`, `date`, `startTime`, `endTime`, `type` (entry/invoice/expense/cheque/tax/custom), `linkedId`, `recurring` (none/daily/weekly/monthly/yearly), `color`, timestamps
- `getEventsForDay(dateISO)` — exact-date match + recurring event expansion (daily/weekly/monthly/yearly on Jalali dates)

**Components:**

- `CalendarPage.tsx` — main page, month grid + day detail panel, all state lifted
- `CalendarMonthGrid.tsx` — JalaliCalendarHeader + JalaliCalendarGrid with event badges
- `CalendarDayPanel.tsx` — day detail panel with event list
- `CalendarEvent.tsx` — event badge on day cells
- `CalendarEventDialog.tsx` + `CalendarEventForm.tsx` — create/edit/delete dialog

**Data pipeline:**

- JournalEntry `date` → type 'entry'
- Invoice `date` → type 'invoice' (issued), `due_date` → type 'invoice' (due)
- Expense `date` → type 'expense'
- CalendarStore events → user-created (cheque, tax, custom, recurring)

**Router:** `/calendar` route, added to `MODULE_GATES` (always visible), `labelByPath` ('تقویم'), `defaultNavItems` with `CalendarIcon`

**Files touched:**

- New: `src/stores/calendarStore.ts`, `src/components/ui/{CalendarEvent,CalendarEventDialog,CalendarEventForm,CalendarMonthGrid,CalendarDayPanel}.tsx`, `src/pages/CalendarPage.tsx`
- Modified: `src/router.tsx`, `src/components/shell/Sidebar.tsx`
- Docs: `docs/DECISIONS.md` (D-056), `docs/MAP.md` (freshness), `docs/STATE.md` (overwritten), `sessions/SESSION.md`, `sessions/HANDOFF.md`

**Consequences:**

- Positive: Full calendar CRUD, Jalali calendar, event aggregation from all accounting data sources, recurring events, no new dependencies
- Negative: Calendar events separate from accounting entries (no automatic entry creation), no backend persistence (localStorage only), no week/day views in v1

**References:**

- Related decisions: none (new feature area)
- External: none (used existing codebase infrastructure)

---

## D-057: Calendar UI/UX redesign — year/month/week/day views, summary bar, layer filters

- **Date:** 2026-12-19
- **Session:** S-045
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** human (approved via "GO" on Phase 2 plan)
- **Tags:** area: ui | calendar

**Context**
The S-044 calendar was rudimentary (month grid only, basic event badges). User requested a well-developed calendar UI with year view, month view, week/day views, data pipeline visibility, and visual distinction by event type. Web research confirmed patterns from Teamup, ChartPad, Arcus ERP, TrackMyRupee, Pumpynotes, Skwad.

**Decision**
Build calendar views with no new dependencies (existing Jalali infrastructure):

1. Year view: 12 mini-months (4×3 grid) with colored dots for event days + spending intensity shading; click month → month view, click day → day view
2. Week view: simple day columns (7 days) with event list per day (v1); hour-ruler time-grid deferred to v2
3. Day view: transaction list with category icons and amounts, drill-down to edit
4. Event layer filters: toggle entries/invoices/expenses/cheque/tax/custom on/off; all start on
5. Monthly summary bar: income/expense/net at top of calendar page
6. Heatmap dots on month grid day cells; "+N more" overflow cap on busy days
7. Keyboard navigation deferred (low severity, waivable)

**Consequences**

- Positive: Well-developed calendar UI with drill-down hierarchy (year → month → day → detail), color-coded events by type, spending intensity heatmap, layer filters, monthly totals
- Negative: No time-grid week/day views yet; no keyboard navigation; no backend persistence beyond localStorage

**Files touched:**

- New: src/components/ui/{CalendarViewToggle,CalendarLayerFilters,CalendarSummaryBar,CalendarYearView,CalendarWeekView,CalendarDayView}.tsx
- Modified: src/stores/calendarStore.ts (aggregation helpers), src/components/ui/CalendarMonthGrid.tsx (dots/heatmap/+N more), src/components/ui/CalendarDayPanel.tsx (enhanced), src/pages/CalendarPage.tsx (view switching)

**Web research:** 12 queries covering calendar UI patterns, Teamup views, ChartPad navigation, finance calendars, Persian calendar libraries, data flow aggregation (see RECON.md §7)

---

## D-058: Calendar UI/UX redesign — card-based month, hour-grid week, focused hour-list day, density toggle, color-by-category (S-046)

- **Date:** 2026-12-19
- **Session:** S-046
- **Status:** accepted
- **Supersedes:** — (extends D-057 / S-045 calendar redesign)
- **Deciders:** human (approved via RECON §11 verdict; D-020 waives Phase 2 gate)
- **Tags:** area: ui | calendar

**Context**
S-045 built a functional but rudimentary calendar (flat grid cells, tiny uniform badges, count-based intensity, no hour grid, no card separation). User requested a Google Calendar-inspired redesign: card-based month view (Material 3 Expressive "chocolate bar"), hour-grid week view (7am-7pm focused range), focused hour-list day view (8am-8pm), density toggle, type-based color mapping, amount-based spending intensity, "+N more" overflow in all views.

**Options considered**

1. **Redesign all four views per Google Calendar patterns** — card-based month with rounded day cards, hour-grid week with all-day strip + time blocks, focused hour-list day, 12 mini-months year with dots/intensity, density toggle, type-based colors (entry blue, invoice green, expense red, cheque/tax/custom purple), amount-based intensity, "+N more" everywhere. (Chosen — matches user direction and web research.)
2. **Incremental polish of S-045** — keep flat grid, add minor spacing tweaks. (Rejected — does not address the core design problems.)
3. **Add a calendar library** (e.g. react-calendar, @seydanloo/persian-calendar) — rejected per D-006 / no-new-dependencies constraint; existing Jalali infrastructure is sufficient.

**Decision**
Option 1. Replace all S-045 calendar components with Google Calendar-inspired views:

**New components:**

- `CalendarDensityToggle.tsx` — Comfortable / Compact density preference
- `CalendarMonthCard.tsx` — individual rounded day card with padding, event chips, intensity bar
- `CalendarMonthView.tsx` — card-based month grid (replaces CalendarMonthGrid usage)
- `calendarUtils.ts` — shared `calendarFns` (resolveEventColor, classifyEventType, computeDaySpending, computeDaySpendingIntensity, computeMaxDaySpending) + `ColoredEvent` type + `CATEGORY_COLOR` map

**Rewritten components:**

- `CalendarWeekView.tsx` — 7am-7pm hour grid, all-day strip, time-block events, "+N more"
- `CalendarDayView.tsx` — focused hour list (8am-8pm), daily income/expense/net totals
- `CalendarYearView.tsx` — 12 mini-months, per-day dots colored by category, amount-based intensity opacity
- `CalendarPage.tsx` — density state, view switching, composes all views

**Color mapping (calendar color = automatic by category):**

- entry → blue (#3b82f6), invoice → green (#22c55e), expense → red (#ef4444), cheque/tax/custom → purple (#a855f7)
- CalendarEvent.color field = personal override (takes precedence)

**Constraints:**

- No new dependencies; builds on existing Jalali infrastructure (jalali.ts, jalaliHelpers.ts, useJalaliDatePicker)
- All components ≤300 lines (god-module gate); RTL + Persian/Jalali date display
- Charcoal palette (bg #222222, surface #181818, cards #2B2B2B) locked per D-049/D-052

**Consequences**

- Positive: card-based month with chocolate-bar styling, hour-grid week, focused hour-list day, density toggle, amount-based spending intensity, type-based colors, "+N more" overflow in all views
- Negative: No time-grid multi-day span rendering (v2); keyboard navigation deferred; no backend persistence beyond localStorage (S-044 limitation)

**Files touched:**

- New: `src/components/ui/{CalendarDensityToggle,CalendarMonthCard,CalendarMonthView,calendarUtils}.tsx|ts`
- Modified: `src/components/ui/{CalendarWeekView,CalendarDayView,CalendarYearView,CalendarPage}.tsx`, `sessions/RECON.md` (S-046)

**Web research:** 12 queries (R2, R3 triggers) recorded in sessions/RECON.md §7 (Android Police, 9to5Google, hora Calendar, Android Authority, completefrontend.com, Google Help, caltimale.com, akiflow.com, version1.io, Google Workspace Updates)

---

## D-059: S-047 calendar UX fixes — remove density, 24h week/day views, clickable year days

- **Date:** 2026-12-19
- **Session:** S-047
- **Status:** accepted
- **Supersedes:** — (modifies D-058 / S-046 calendar design per user feedback)
- **Deciders:** human (rejected S-046 density toggle, side day panel, limited hour ranges)
- **Tags:** area: ui | calendar

**Context**
User rejected three S-046 design decisions: (1) the density toggle (Comfortable/Compact) was deemed unnecessary ("We don't need them" for راحت/فشرده); (2) the side CalendarDayView panel in month view should be removed — month view should be a full-width grid only; (3) week view (7am-7pm) and day view (8am-8pm) hour ranges are too narrow — should show full 00:00-24:00 range even when empty. Additionally, year view days should be clickable regardless of whether they have events, and month headers should navigate to month view.

**Options considered**

1. **Remove density entirely, full-width month grid, 24-hour week/day views, clickable year days** — matches user feedback; month clicks navigate to dedicated day view screen. (Chosen.)
2. **Keep density toggle with fixed comfortable** — rejected; user wants density removed entirely.
3. **Keep side day panel in month view** — rejected; user wants month view as grid only, day events on dedicated screen.

**Decision**
Option 1. Delete `CalendarDensityToggle.tsx`; hardcode `density="comfortable"` in `CalendarPage` → `CalendarMonthView` → `CalendarMonthCard` (CalendarMonthCard is frozen and requires `density` prop); month view renders full-width grid only (no side panel); clicking a day in month view switches `view` to `'day'`; `CalendarWeekView` shows all 24 hours (0-23) with fixed hour height; `CalendarDayView` shows all 24 hours (0-23) even when empty; `CalendarYearView` days are clickable regardless of events (removed `disabled` attr and opacity fade); month header remains clickable → `onMonthSelect`.

**Consequences**

- Positive: cleaner month grid, dedicated day view screen, full 24-hour time range, all year-view days selectable
- Negative: `CalendarMonthCard` still carries unused `density` prop (frozen file, cannot remove); 24-hour grid increases vertical height; `CalendarDensityToggle.tsx` deleted (type `CalendarDensity` no longer exported from that file — still defined locally in CalendarMonthView/CalendarMonthCard/CalendarWeekView)
- Follow-up: none

**Files touched:**

- Deleted: `src/components/ui/CalendarDensityToggle.tsx`
- Modified: `src/pages/CalendarPage.tsx`, `src/components/ui/CalendarWeekView.tsx`, `src/components/ui/CalendarDayView.tsx`, `src/components/ui/CalendarYearView.tsx`

**References**

- Related decisions: D-058 (S-046 calendar redesign, now partially superseded)
- External: —

---

## D-061: Avatar persistence via localStorage instead of Tauri command

- **Date:** 2026-12-19
- **Session:** S-052
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** agent (per S-052 plan, no conflicting locked decision)
- **Tags:** ui, data, architecture

**Context**
S-052 adds avatar selection to the Profile screen. The avatar choice must persist across app restarts. Options: (a) new Tauri command `update_profile` + backend schema/column, (b) localStorage keyed by profile id, (c) extend Zustand profileStore only (lost on refresh).

**Options considered**

1. **Tauri `update_profile` command + `avatar_url` column** — durable, server-side, but requires migration, command, capability, and backend work; overkill for a single-user local app.
2. **localStorage keyed `ledger_avatar_${profileId}`** — zero backend changes, persists across refreshes/restarts, survives profile switch via namespaced key; cleared on logout. (Chosen.)
3. **Zustand store only** — simplest but lost on page refresh; rejected.

**Decision**
Option 2. Avatar URL persisted to localStorage under `ledger_avatar_${profileId}` via `avatarStorage` (set/get/clear) in `src/lib/ipc/onboarding-auth.ts`. `avatar_url?: string` added to `OnboardingProfile` as an in-memory mirror read on mount. No Tauri command, no migration, no schema change.

**Consequences**

- Positive: no backend work, instant persistence, namespaced per profile, cleared on logout.
- Negative: avatar lost if user clears browser/site data; not synced across devices (non-goal, single-user local).
- Follow-up: none; if backend profile sync is added later, `avatar_url` field is already on the type.

**Do not revisit unless**
A backend profile sync or multi-device requirement emerges.

**References**

- Files touched: `src/lib/ipc/onboarding-auth.ts`, `src/lib/ipc/onboarding.ts`, `src/pages/ProfilePage.tsx`
- Related decisions: D-006 (prefer existing crates — no new dependency, CDN used), D-005 (single-user local-only)
- External: —

## D-070: Settings: full 16-section spec; read-only status rows for unsupported items, no fake buttons (renumbered from D-056b to avoid collision with D-056 calendar feature)

- **Date:** 2026-12-19
- **Session:** S-056
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (session scope)
- **Tags:** ui, product, settings

**Context**
The `/profile` page needed to expose the full 16-section settings spec from `docs/CHATGPT FRONT END SUGGESTIONS.md` §10. Unsupported items (e.g. Toman toggle, tax rates, notifications, cloud sync) must not ship as fake disabled buttons ("در نسخه آینده"); they render as explicit read-only status rows (current value + status pill as plain text). Functional controls only where safe and existing: backup/restore, password change, database navigation, about copy.

**Options considered**

1. **Read-only status rows for everything unsupported + functional controls for existing commands** — honest UI, matches D-038 (no fabricated values as real data). (Chosen.)
2. **Disabled buttons with "در نسخه آینده" labels** — rejected by spec: fake controls mislead users.
3. **Partial sections only** — rejected: spec requires full 16-section visibility.

**Decision**
Option 1. Right card renders all 15 sections (identity stays on the left card): business info, users, fiscal year, currency/display, calendar, numbering, tax, payment methods, categories, accounts, invoice/printing, notifications, backup/restore, sync, about. Sections 13 (backup/restore) and 14 (password change) are functional; the rest are read-only status rows with notes. Section 16 (about) adds a functional "کپی دیاگراستیک" copy button.

**Consequences**

- Positive: spec-complete visibility; no fake controls; honest status communication.
- Negative: most settings sections are read-only in v1 (functional wiring deferred to later roadmap phases).
- Follow-up: roadmap Phase 3/4 items (tax engine, notifications, sync) when implemented.
- Files touched: `src/pages/ProfilePage.tsx`, `src/components/settings/*.tsx`
- Related decisions: D-038, ROADMAP § backup/restore UX
- External: —

---

## D-071: Password change via current-password verification command (renumbered from D-057b to avoid collision with D-057 calendar redesign S-045)

- **Date:** 2026-12-19
- **Session:** S-056
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (session scope)
- **Tags:** auth, api, security

**Context**
Section 14 (امنیت و قفل برنامه) needs a functional password change. The app is single-user, local-only with profile passwords (D-035, Argon2id hashing, D-033). Changing a password without verifying the current one would let anyone with physical access to an unlocked session take over the profile.

**Options considered**

1. **New command `onboarding_change_password({user_id, current_password, new_password})`: verify current via `verify_password`, hash new via `hash_password`, update `users.password_hash` + `updated_at`** — reuses existing helpers, no schema change. (Chosen.)
2. **Passwordless reset via security questions** — already exists (`onboarding_reset_password`); wrong flow for a known-current-password change.
3. **Allow change without current password** — rejected: weak security for shared physical access.

**Decision**
Option 1. Command registered in `src-tauri/src/lib.rs` invoke handler (covered by existing `core:default` capability, D-028). IPC wrapper `changePassword` in `src/lib/ipc/onboarding-auth.ts`. Unit tests in `onboarding.rs` (`#[cfg(test)]`) cover wrong-current rejection and correct-update verification.

**Consequences**

- Positive: current-password verification; reuses Argon2 helpers; no new dependency; no schema change.
- Negative: none material.
- Follow-up: password-attempt rate limiting deferred (D-035 follow-up).
- Files touched: `src-tauri/src/commands/onboarding.rs`, `src-tauri/src/lib.rs`, `src/lib/ipc/onboarding-auth.ts`
- Related decisions: D-033, D-035, D-028
- External: —

---

## D-072: Settings UI/UX overhaul — avatar-first identity, danger zone separation, per-section save model, read-only pills (renumbered from D-058b to avoid collision with D-058 calendar redesign S-046)

- **Date:** 2026-12-21
- **Session:** S-057
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui, ux

**Context**
S-056 built the 16-section settings spec for `/profile`, but the layout piled everything up and the right column was underutilized. The settings page needed a visual/UX overhaul rather than leaving sections stacked and disconnected.

**Options considered**

1. **Keep current layout** — identity card left + stacked 15-section settings card right with sub-nav groups and read-only status rows. Rejected: user explicitly wants the overhaul; layout does not meet the desired hierarchy.
2. **Avatar-first identity card + danger zone separation + per-section save bars** — chosen. Profile picture via file upload on an avatar-first left card; danger zone separated from normal settings; each section gets an explicit save bar; read-only pills mark unsupported items; SettingsNav carries descriptions with a mobile accordion; two-column grids within sections.
3. **Full redesign to a different architecture** — rejected: scope creep for v1; changes beyond settings layout.

**Decision**
Adopt option 2: avatar-first identity card, danger zone separation, per-section save model (explicit save bars), read-only pills for unsupported items, SettingsNav descriptions + mobile accordion, two-column grids within sections.

**Consequences**

- Positive: clearer visual hierarchy, better settings UX, honest read-only state for unsupported items, dangerous actions isolated.
- Negative: more code in settings components.
- Follow-up: update MAP.md L1 Settings UI row.

**Do not revisit unless**
The settings layout fundamentally needs to change again.

**References**

- Files touched: `src/pages/ProfilePage.tsx`, `src/components/settings/*.tsx`, `src/components/ui/AvatarSelector.tsx`
- Related decisions: D-057 (password change), D-056 (settings 16-section spec)
- External: —

## D-060: /profile navigation is a primary tab rail with identity as a Profile tab

- **Date:** 2026-12-21
- **Session:** S-057
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (approved the round-1 plan)
- **Tags:** ui, ux

**Context**
Round-1 left identity column was mostly vacant and the old SettingsNav was a scroll anchor, not a filter (all sections rendered at once; dead key mismatch `currency` vs `currency-display`; `fiscal` unreachable).

**Options considered**

1. **Compact identity rail + settings filter** — rejected, identity content is sparse so the rail would still be mostly empty.
2. **Left column = primary tab rail for all 17 sections, identity becomes a Profile tab, hidden-but-mounted tabbing, active tab persisted via URL hash + localStorage** — CHOSEN.
3. **Full-page routes per section** — rejected, larger routing surface for a single-user local app.

**Decision**
Option 2; SettingsNav is the left rail with 17 sections (identity first), ProfilePage renders all sections mounted and hides inactive ones, activeKey defaults `profile` and resolves hash → localStorage (`ledger_settings_tab`) → `profile`, selects write localStorage + `history.replaceState` hash, scroll-anchor machinery removed, `currency`→`currency-display` rename and `fiscal` addition.

**Consequences**

- Positive: left column fully used, tabs actually filter, deep-linkable/persistent active tab, no layout jump, form state preserved.
- Negative: all sections mount at once (more initial DOM/effects, hidden sections still run effects).
- Follow-up: none blocking; avatar blob-URL persistence remains a separate deferred caveat.

**Do not revisit unless**
Per-section URL routes or lazy mounting of heavy sections become required.

**References**

- Files touched: `src/components/settings/SettingsNav.tsx`, `src/pages/ProfilePage.tsx`
- Related decisions: D-031, D-041
- External: —

## D-062: /profile settings render flat with hairline dividers (no card nesting)

- **Date:** 2026-12-21
- **Session:** S-057
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (directed the flattening)
- **Tags:** ui, ux

**Context**
The round-2 layout stacked each setting in its own rounded card inside a rounded panel (cards-within-cards), which read visually heavy on the `/profile` right column.

**Options considered**

1. **Keep per-section cards** — rejected; user rejected the nested cards as visually heavy.
2. **Flat sections with hairline dividers, one flat column, ProfileCard kept as the single identity card** — CHOSEN.
3. **Full-page routes per section** — rejected; unrelated to this change, larger routing surface for a single-user local app.

**Decision**
Option 2. Per-section card wrappers removed in favor of a top hairline border (`border-t border-white/5`) + consistent padding (`px-6 py-6 lg:px-8 lg:py-8`) on a flat right column (`min-h-full flex flex-col`); duplicate dl top-borders removed to avoid doubled rules; component trailing margins (`mb-10`/`mb-4`) and dead `scroll-mt` removed so spacing is uniform; internal separators (save bars, danger zones, `divide-y` rows) preserved. Tab logic (`activeKey`, hash → localStorage `ledger_settings_tab` → `profile`, hidden-but-mounted, dynamic header) unchanged. `ProfileCard` remains the ONLY card on the page (profile tab).

**Consequences**

- Positive: removes card nesting; cleaner flat settings column matching the flat left rail; ProfileCard stays the single identity card.
- Negative: sections rely on hairline dividers for grouping (needs a visual check at breakpoints).
- Follow-up: none; do not revisit unless a card per section is specifically required.

**References**

- Files touched: `src/pages/ProfilePage.tsx`, `src/components/settings/ReadOnlySection.tsx`, `src/components/settings/DatabaseSection.tsx`, `src/components/settings/AboutSection.tsx`, `src/components/settings/SecuritySection.tsx`, `src/components/settings/BackupRestoreSection.tsx`, `docs/MAP.md`
- Related decisions: D-058, D-059, D-060, D-061
- External: —

---

## D-063: Settings persistence — canonical currency (integer minor units + RIAL)

- **Date:** 2026-12-21
- **Session:** S-058
- **Status:** accepted
- **Supersedes:** D-056 (settings sections read-only; now functional via persistence)
- **Deciders:** repo owner (session scope)
- **Tags:** settings, data, currency

**Context**
All settings sections are now functional and persist durably. `settings.value` is `TEXT`, so a canonical representation must be agreed for money/currency settings to avoid float units or Toman-vs-Rial ambiguity.

**Options considered**

1. **Store integer minor units in canonical currency (RIAL) + currency code/exponent metadata** — matches L-001 (no floating point) and D-021/D-029; display currency (Toman vs Rial) is a presentation concern. (Chosen.)
2. **Store decimal strings** — rejected; violates L-001.
3. **Store Toman as the storage currency** — rejected; storage currency is RIAL per migration 009 workspaces default.

**Decision**
Option 1. `settings.value` stores integer minor units in canonical currency (RIAL) as text; `STORAGE_CURRENCY = "RIAL"`. Currency display (Toman vs Rial) is a per-section UI concern (`currency-display` section). Money is never floating point anywhere in the settings layer.

**Consequences**

- Positive: consistent with the rest of the codebase (expenses, journal lines); no float math.
- Negative: currency settings must always carry the currency context alongside the value; UI converts for display.
- Files touched: `src-tauri/src/domain/settings.rs` (`STORAGE_CURRENCY`), `src/components/settings/CurrencyDisplaySection.tsx`
- Related decisions: L-001, D-021, D-029
- External: —

---

## D-064: Settings scoping — per-profile (FK → users.id)

- **Date:** 2026-12-21
- **Session:** S-058
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (session scope)
- **Tags:** settings, schema, multi-profile

**Context**
The `settings` table (migration 011) must decide its scoping key: a single global row per key vs per-profile rows keyed by `profile_id` FK → `users(id)`. The codebase is multi-profile (D-034); workspaces reference `users(id)`.

**Options considered**

1. **Per-profile rows: `(key, profile_id)` PK with `profile_id` FK → `users(id)`** — settings follow the active profile; different profiles can have different currency/fiscal settings. (Chosen.)
2. **Single global row per key** — simpler but conflicts with multi-profile; a profile switch would clobber settings.

**Decision**
Option 1. `settings(key TEXT, value TEXT, profile_id TEXT REFERENCES users(id), updated_at TEXT, PRIMARY KEY(key, profile_id))`. Every settings command takes `profile_id`. Reads are scoped to the active profile from `profileStore`.

**Consequences**

- Positive: settings travel with the profile; consistent with onboarding/multi-profile model.
- Negative: each command needs `profile_id`; new profiles start with no rows until first write (defaults seeded on first `get_setting` read, G9).
- Files touched: `src-tauri/migrations/011_add_settings_table.sql`, `src-tauri/src/infrastructure/settings_repo.rs`
- Related decisions: D-034
- External: —

---

## D-065: Settings source of truth — SQLite table (drop localStorage `settingsStorage`)

- **Date:** 2026-12-21
- **Session:** S-058
- **Status:** accepted
- **Supersedes:** `src/lib/ipc/onboarding-auth.ts` `settingsStorage` (client-side only)
- **Deciders:** repo owner (session scope)
- **Tags:** settings, data, durability

**Context**
Settings previously persisted only in `localStorage` via `settingsStorage` (`onboarding-auth.ts:73`), which is not durable, not part of DB backup/restore, and lost on data reset. The new SQLite `settings` table is durable and backed up/restored with the database.

**Options considered**

1. **SQLite `settings` table is source of truth; remove `settingsStorage`** — durable, included in backup/restore, single source. (Chosen.)
2. **Keep `settingsStorage` as read-through cache over SQLite** — adds complexity and risk of stale reads; localStorage already shadows real persistence.
3. **Keep both in parallel** — rejected; dual source of truth invites inconsistency.

**Decision**
Option 1. `settings` SQLite table is the source of truth. `settingsStorage` localStorage helper remains only for avatar storage (`avatarStorage`), which is unrelated to settings. Settings reads/writes go through Tauri commands (`get_setting`/`set_setting`).

**Consequences**

- Positive: durable settings; included in `backup_database`/`restore_database`; no stale localStorage shadow.
- Negative: `onboarding-auth.ts` `settingsStorage` exports are now unused for settings (dead code flagged for removal in a later cleanup, not this session).
- Files touched: `src/lib/ipc/settings.ts`, `src/lib/ipc/setting.ts`, `src/components/settings/useSetting.ts`
- Related decisions: D-063, D-064
- External: —

---

## D-066: Implementation phasing — backend-first, frontend in waves

- **Date:** 2026-12-21
- **Session:** S-058
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (session scope)
- **Tags:** settings, scope, phasing

**Context**
17 sections needed functional wiring. Doing all frontend forms plus backend in one pass risks not reaching `verify:full` green (LESSONS L-002 "everything in v1" smell; G16).

**Options considered**

1. **Backend first (migration → domain/application/infrastructure → Tauri commands → IPC wrappers + mock), then frontend forms wave-by-wave** — each increment verified green before the next. (Chosen.)
2. **Frontend-first with stubbed backend** — rejected; forms would have nowhere to persist.

**Decision**
Option 1. Phase 1: migration 011 + settings domain/application/infrastructure layer + Tauri commands + lib.rs registration (committed `fc9dfe6`). Phase 2: IPC wrappers + dev mock handlers + frontend forms for all 15 settings sections + ProfilePage wiring (committed `df3591c`). Each phase verified with `cargo test`, `tsc`, `check:god-modules`, `lint:layers`, `check:architecture` before proceeding.

**Consequences**

- Positive: every intermediate commit is green; rollback points available.
- Negative: frontend forms delivered after backend; user sees functional sections only after Phase 2.
- Files touched: all settings files across this session.
- Related decisions: L-002
- External: —

---

## D-067: Tax rate engine — deferred to Phase 3; v1 ships configurable % placeholder

- **Date:** 2026-12-21
- **Session:** S-058
- **Status:** accepted
- **Supersedes:** D-056 (tax as read-only); now functional placeholder
- **Deciders:** repo owner (session scope)
- **Tags:** settings, tax, compliance

**Context**
The `tax` section needed to be functional. A full tax/VAT jurisdiction engine (rules, thresholds, per-region rates) is out of scope for v1 (G17).

**Options considered**

1. **Functional `tax` section storing a configurable percentage (`tax:rate`) + inclusive flag** — honest, usable placeholder without jurisdiction logic. (Chosen.)
2. **Full tax engine in v1** — rejected; requires jurisdiction research (R7), not in roadmap.
3. **Keep tax read-only** — rejected by user goal ("make all settings functional").

**Decision**
Option 1. `tax` section stores `tax:rate` (0–100 %) and `tax:inclusive` (bool) durably; per-line override and jurisdiction rules deferred to Phase 3. Numeric input validated 0–100.

**Consequences**

- Positive: tax section is functional and durable; no fake disabled button.
- Negative: no jurisdiction-aware calculation; per-line tax override not wired in v1.
- Files touched: `src/components/settings/TaxSection.tsx`
- Related decisions: G17, ROADMAP Phase 3
- External: —

---

## D-068: Settings validation — domain-level format rules, no new Rust dependency

- **Date:** 2026-12-21
- **Session:** S-059
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (session scope)
- **Tags:** settings, validation, domain

**Context**
Settings values needed application/domain validation (currency enum, tax rate bounds, fiscal MM-DD format, calendar system enum, non-empty numbering template). The codebase avoids adding Rust dependencies where a minimal implementation suffices (L-006 style constraint; `regex` crate not currently a dependency).

**Options considered**

1. **Domain-level validation function `validate_setting_value(key, value)` in `domain/settings.rs`** — pure, testable, no new crate, called from `UpsertSettingInput.validate()`. Format-oriented (not full semantic validation; e.g. Jalali calendar validity is frontend `jalaliHelpers.ts`). (Chosen.)
2. **Add the `regex` crate** — rejected; avoids a new dependency for a single MM-DD check.
3. **Validate only in Tauri commands / application layer** — rejected; domain is the right home for pure validation (expense layer pattern keeps validation close to the model).
4. **No validation** — rejected; invalid values (tax 150%, bad currency) would persist.

**Decision**
Option 1. `validate_setting_value` in `domain/settings.rs` handles: `currency-display:canonical` (RIAL/TOMAN), `tax:rate` (0–100 number), `tax:inclusive` (true/false), `fiscal:year_start` (MM-DD format), `calendar:system` (jalali/gregorian), `numbering:template` (non-empty). `UpsertSettingInput.validate()` calls it. Covered by 10 new domain unit tests.

**Consequences**

- Positive: invalid settings values rejected before persistence; pure and unit-testable; no new dependency; consistent with `STORAGE_CURRENCY="RIAL"` (D-063).
- Negative: Jalali calendar semantic validity (e.g. month 13) is frontend-only; backend does format-only MM-DD check. Semantic Jalali validation deferred.
- Files touched: `src-tauri/src/domain/settings.rs`
- Related decisions: D-063, D-067, G5, G7
- External: —

---

---

## D-069: Group 17 settings tabs into 5 family tabs

- **Date:** 2026-12-22
- **Session:** S-060
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui, ux

**Context**
The `/profile` settings page rendered 17 individual section tabs flat, which was cognitively overwhelming. The product spec calls for grouping related settings into family tabs for better scannability.

**Options considered**

1. **5 family tabs with per-section save bars (chosen)** — group into account-business, financial, accounting, users-security, data-system; each section keeps its own SectionSaveBar so existing section tests (CurrencyDisplaySection.test.tsx) keep passing.
2. **5 family tabs with ONE SectionSaveBar per tab** — deviates from the independently-tested section widget pattern; deferred to a follow-up.
3. **Keep 17 flat tabs** — rejected; too many top-level tabs.

**Decision**
Option 1. New `src/components/settings/grouped/{AccountBusiness,Financial,Accounting,UsersSecurity,DataSystem}Tab.tsx` compose the existing section components. `SettingsNav.tsx` renders 5 group items (desktop) / 5 accordions (mobile), one icon each, with subSections listed under each label. `ProfilePage.tsx` renders 5 grouped tab containers keyed by group key; URL hash + localStorage `ledger_settings_tab` use group keys; `profile` fallback becomes `account-business`. `DatabaseSection.tsx` is no longer imported by ProfilePage (duplicate of `AccountsSection` title `id="settings-accounts"` resolved).

**Consequences**

- Positive: 17 tabs → 5 family tabs; clearer information architecture; no backend/DB changes; existing section tests unaffected.
- Negative: multiple SectionSaveBars per tab (one per section) rather than one consolidated bar; decision #2 deferred.
- Follow-up: consider ONE SectionSaveBar per tab; decide whether to delete orphaned `DatabaseSection.tsx`.

**References**

- Files touched: `src/components/settings/SettingsNav.tsx`, `src/pages/ProfilePage.tsx`, `src/components/settings/grouped/*.tsx` (NEW)
- Related decisions: D-062, D-060
- External: —

---

## D-070: Shared UI design system for entity screens (inventory + contacts pattern)

- **Date:** 2026-12-22
- **Session:** S-078
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner + agent
- **Tags:** ui, design-system, conventions

**Context**
Inventory (محصولات و خدمات) and contacts (طرف حساب‌ها) share the same editor/list anatomy but were diverging: contacts had inline-styled sections instead of shared `EditorCard/Header/Footer`, no KPI strip/filter toolbar parity, and no prev/next navigator on detail views. Every future entity screen (accounts, journal, invoice, …) should follow one convention.

**Options considered**

1. **Adopt a single documented design system** (chosen) — codify tokens, page shell, editor anatomy, cards, field rows, status pills, list anatomy, money formatting, RTL rules in `CONVENTIONS.md` §5; each domain owns one `*Constants.ts`; enforce via grep/lessons (L-022, L-023).
2. **Keep per-domain inline styles** — rejected; drift between inventory and contacts would grow with every new screen.
3. **Introduce a component library (shadcn/headless)** — rejected for v1; adds bundle size and a dependency decision; the existing hand-rolled system is sufficient and consistent.

**Decision**
Option 1. All new entity screens follow `CONVENTIONS.md` §5: tokens from domain `*Constants.ts`, page shell `max-w-5xl mx-auto px-6 py-8` on `dir="rtl"`, header → body → sticky footer anatomy, `mx-auto` for centering (not parent flex-center), icon-only RTL nav arrows with `direction: 'ltr'`, money as integer minor units displayed via `formatMoneyPlain` + `toPersianDigits` + ` تومان`.

**Consequences**

- Positive: inventory and contacts (and future screens) are visually consistent; one place to change tokens; RTL/centering pitfalls are documented and checkable.
- Negative: existing screens that predate the convention (legacy forms) are not retrofitted in this session — deferred to separate sessions.
- Follow-up: audit legacy screens against §5; add a lint/grep check for magic hex values.

**References**

- Files touched: `docs/CONVENTIONS.md` (§5 UI design convention), `docs/LESSONS.md` (L-022, L-023)
- Related decisions: —
- External: —

---

## D-071: Invoice numbering, lifecycle, and deletion rules

- **Date:** 2026-12-23
- **Session:** S-083
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (plan approved with "go")
- **Tags:** data, api, process

**Context**
The invoice module had no numbering, status, or deletion rules: the localStorage store
generated `INV-001`-style numbers from a counter, created everything as `draft`, and
hard-deleted anything. A backend needs deterministic, collision-free numbering and a
strict lifecycle so paid/cancelled invoices are not silently mutated.

**Options considered**

1. **Client-side numbering from a counter** — simple, but two devices/creates can race
   and the number is not authoritative. (Rejected.)
2. **DB sequence in a `invoice_counters` row, transactional increment** — atomic,
   monotonic, survives restarts. (Chosen.)
3. **UUID-only, human-readable number at print time** — loses stable invoice numbers.
   (Rejected.)

**Decision**

- Numbering: DB-backed counter (`invoice_counters`, last_value), incremented in the same
  transaction as the insert; format `INV-{seq:06}` (e.g. `INV-000001`). Never reuse a
  number; deletes are hard deletes of drafts only, so the counter never regresses.
- Lifecycle: created `draft`; allowed transitions `draft→sent`, `draft→cancelled`,
  `sent→paid`, `sent→cancelled`, `paid→cancelled`. `cancelled` is terminal; editing is
  blocked on `paid`/`cancelled` and allowed on `draft`/`sent`.
- Deletion: hard delete only when `status='draft'`; any non-draft invoice must be
  cancelled first (and remains in the audit trail). Lines are deleted with the parent
  (explicit delete in the repository transaction; no reliance on runtime FK enforcement).
- Payment allocation is allowed on `sent`/`paid` only and cannot exceed `amount_due_minor`.

**Consequences**

- Positive: stable invoice numbers, no duplicate numbers, audit-safe terminal states,
  no accidental destruction of issued invoices.
- Negative: a draft that is never issued still burns a number (acceptable; numbers are
  never reused). Paid→cancelled is allowed per the approved plan (financial reversal is
  a separate future flow).
- Follow-up: S-083b wires the UI lifecycle buttons and the cancel flow; `allocate_payment`
  is exposed for the payment-allocation panel.

**References**

- Files touched: `src-tauri/migrations/012_add_invoices_table.sql`, `src-tauri/src/domain/invoice.rs`,
  `src-tauri/src/application/invoice.rs`, `src-tauri/src/infrastructure/invoice_repo.rs`,
  `src-tauri/src/commands/invoice.rs`
- Related decisions: D-016 (lifecycle precedent), D-011 (in-memory repo tests)
- External: —

---

## D-072: AR / "مانده قبلی" balance source

- **Date:** 2026-12-23
- **Session:** S-083
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (plan approved with "go")
- **Tags:** data, ui

**Context**
`مانده قبلی` (previous balance) must come from a real customer ledger, not a UI stub.
The app has no contacts backend and no invoice→journal AR entries, so the only persisted
per-customer balance is `Contact.receivable_balance_minor` in the contacts store
(localStorage fixtures/contacts). A separate AR ledger (payments table or journal
entries tied to invoices) is a larger scope item.

**Options considered**

1. **New payments/AR table + customer-ledger query** — the "real" ledger, but requires a
   schema, a contacts/parties backend path, and payment entry flows; out of scope for
   S-083a and not yet designed.
2. **Use the persisted contact balance (`receivable_balance_minor`) as the previous
   balance** — already stored per contact, auto-fills on buyer selection, no schema
   change. (Chosen for S-083a, with the limitation recorded.)
3. **Compute AR from invoices only** — ignores payments/advance and existing balances;
   would disagree with the contacts ledger. (Rejected.)

**Decision**
Use the contact's persisted `receivable_balance_minor` as `مانده قبلی` when a buyer is
selected; the field remains editable in the invoice editor. Derive a true ledger balance
(from AR journal lines or a payments table) in a later session when the Parties/customer
ledger backend exists. This is a documented gap, not a fabricated value: the source is a
stored customer balance, not a zero constant.

**Consequences**

- Positive: the field is populated from real stored customer data; no fake zero.
- Negative: the balance is not recomputed from invoice/payment activity until the ledger
  backend lands; editing a contact's balance is the only way to change it today.
- Follow-up: AR/payments backend + ledger-derived balance (roadmap Parties/customer
  ledger); then switch `InvoiceBuyerCard` to that command.

**References**

- Files touched: `src/components/invoice/InvoiceBuyerCard.tsx`, `src/stores/contactStore.ts`,
  `src/types/contact.ts`
- Related decisions: D-023 (localStorage invoice persistence, superseded by D-071 for
  persistence), D-034 (multi-profile contacts)
- External: —

---

## D-073: Backend-computed totals as the single source of truth + rounding parity

- **Date:** 2026-12-23
- **Session:** S-083
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (plan approved with "go")
- **Tags:** data, api, ui

**Context**
The frontend computed invoice totals in the store and ignored line discounts
(`calculateLineTotal` applied tax to the gross, not the discounted base), while the print
sheet applied discounts. Persistence and display could diverge, and the editor dropped
fields when issuing.

**Options considered**

1. **Client computes and sends totals; server trusts them** — drift, no audit trail,
   and the known discount bug would persist. (Rejected.)
2. **Backend recomputes totals from lines + freight + previous balance + paid advance;
   client computes only for live editing; persist backend values** — single source of
   truth for stored data, parity via the same formula. (Chosen.)
3. **Store totals as editable inputs** — invites tampering/drift. (Rejected.)

**Decision**
The Rust domain computes every row and invoice total:
`gross = round(quantity × unit_price_minor)`;
`discount = round(gross × discount_rate / 100)`;
`taxable = gross − discount`;
`tax = round(taxable × tax_rate / 100)`;
`line_total = taxable + tax`;
`subtotal = Σ gross`; `discount_total = Σ discount`; `tax_total = Σ tax`;
`net_invoice = subtotal − discount_total + tax_total + freight_charges_minor`;
`total_payable = previous_balance_minor + net_invoice − paid_advance_minor`;
`amount_due = previous_balance_minor + net_invoice − amount_paid_minor`.
The frontend uses the same formula for live editing only (fixed `calculateLineTotal` to
apply discount before tax) and never persists client-computed totals. The editor now
sends every field (including `cartons`, `unit`, `discount_rate`, buyer details, freight,
paid advance, previous balance) and the backend returns the canonical invoice. Rounding
is half-away-from-zero (`round()`) in both Rust `f64::round` and TS `Math.round`, applied
once per component; money remains integer minor units (L-001).

**Consequences**

- Positive: persisted totals always equal the formula; print/PDF parity for discounts;
  no dropped fields; single source of truth.
- Negative: editing is optimistic (client totals) until save; a save recalculates and
  the returned invoice is authoritative. Payment allocation adjusts
  `amount_paid_minor`/`amount_due_minor` without changing `total_payable_minor`.
- Follow-up: S-083b uses the same totals for print/PDF and adds a parity test.

**References**

- Files touched: `src-tauri/src/domain/invoice.rs`, `src/stores/invoiceStore.ts`,
  `src/components/invoice/InvoiceEditor.tsx`, `src/lib/mock/invoiceHandlers.ts`
- Related decisions: L-001, D-021 (scaled-integer/FX rounding precedent)
- External: —

---

## D-074: Register Vazirmatn for PDF export

- **Date:** 2026-12-23
- **Session:** S-083
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (plan approved with "go")
- **Tags:** ui, pdf

**Context**
`@react-pdf/renderer` PDFs use built-in Helvetica, which cannot render Persian/Vazirmatn
script; the print sheet is fine (browser fonts) but the PDF download is not. The app
already ships Vazirmatn via `@fontsource-variable/vazirmatn` (D-031).

**Options considered**

1. **Register the Vazirmatn `.ttf`/`.woff2` with `Font.register` in `InvoicePDF.tsx`**
   — correct script shaping, no new dependency (font already installed). (Chosen.)
2. **Switch PDF generation to browser print** — no downloadable PDF file. (Rejected.)
3. **Add a PDF library with embedded fonts** — new dependency, contradicted by
   D-006/D-029 posture for this gap. (Rejected.)

**Decision**
Register the local Vazirmatn font file (variable TTF/WOFF2 resolved from the fontsource
package) in `src/components/invoice/InvoicePDF.tsx` via `Font.register`, and use it for
all Persian text in `generateInvoicePDF.tsx`. Verify by generating a PDF and checking the
output contains Persian text (not blank/tofu) in the dev environment. S-083b owns the
wiring/verification; the decision is recorded now.

**Consequences**

- Positive: downloadable PDFs render Persian correctly; no new dependency.
- Negative: font file resolution/path must be verified in the Tauri webview; variable
  font axes may need a static instance for pdfkit.
- Follow-up: S-083b implementation + verification; note font licensing (OFL-1.1,
  compatible with D-032).

**References**

- Files touched: `src/components/invoice/InvoicePDF.tsx`, `src/lib/pdf/generateInvoicePDF.tsx`,
  `package.json` (existing `@fontsource-variable/vazirmatn`)
- Related decisions: D-031, D-032, D-023
- External: https://fontsource.org/fonts/vazirmatn (OFL-1.1)

---

## D-075: Standardize the Trial Balance screen (S-084)

- **Date:** 2026-12-23
- **Session:** S-084
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (plan approved with "go"; user approved rename, export/print, base-currency selector; assistant chose the rest)
- **Tags:** ui, reports, rtl

**Context**
`src/TrialBalance.tsx` was a single 208-line screen with an inline `TrialBalanceRow` type, no
design-token constants, no print/export, and a table that diverged from the established
`ProductDataTable`/`InvoiceDataTable` + `…TableRow` pattern (generic `DataTable` styling).

**Options considered**

1. **Extract a page + dedicated components** (`TrialBalancePage`, `TrialBalanceHeader`,
   `TrialBalanceFilterBar`, `TrialBalanceKpiStrip`, `TrialBalanceDataTable`, `TrialBalanceTableRow`,
   `trialBalanceConstants`) following the product/invoice convention. (Chosen.)
2. **Keep the monolithic screen and restyle in place.** (Rejected: fails the god-module/line gate
   and does not follow the established per-screen structure.)
3. **Add pagination.** (Deferred: out of scope; the list is small and the request was standardization.)

**Decision**
Split into a page + ≤5-export/≤300-line components; single `TrialBalanceRow` in `src/types/index.ts`
(extended with `minor_unit_exponent` and optional `base_currency`/`converted_*`); pass
`base_currency` to `get_trial_balance` (backend-ready; mock returns raw values because it has no FX
data); add CSV export and `window.print` with an A4 print stylesheet (toolbar/KPI hidden via
`.ipp-no-print`); table uses the established `headerCell`/row pattern (amber active sort, mono code
chip, currency badge, tabular-nums, right-aligned money). Rename "تراز آزمایش" → "تراز آزمایشی"
in sidebar/dashboard/router/onboarding.

**Consequences**

- Positive: consistent UI/UX, smaller cohesive files, print/export, base-currency readiness.
- Negative: mock cannot exercise FX conversion (no exchange-rate data); print/visual states need
  manual verification.
- Follow-up: manual dev verification of `/trial` (table, KPI, filters, export, print); optional
  pagination if lists grow.

**References**

- Files touched: `src/pages/TrialBalancePage.tsx`, `src/components/trialBalance/*`,
  `src/router.tsx`, `src/stores/trialBalanceStore.ts`, `src/lib/ipc/reports.ts`,
  `src/lib/mock/handlers.ts`, `src/types/index.ts`, deleted `src/TrialBalance.tsx`,
  `src/Sidebar.tsx`, `src/pages/dashboard/DashboardConfig.tsx`,
  `src/pages/dashboard/DashboardPaletteAndNotifications.tsx`,
  `src/onboarding/screens/FinancialSettingsScreen.tsx` (typo fix)
- Related decisions: D-029 (no new deps), D-073 (backend totals authoritative), D-046 (mock gating)
- External: —

---

## D-076: Elevate the dev mock profile to the full template (S-083b, mock-only)

- **Date:** 2026-12-23
- **Session:** S-083b (recorded at S-084 close)
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (requested full software feature testing in dev)
- **Tags:** mock, fixtures, onboarding

**Context**
The dev mock profile `فروشگاه نمونه پارسیان` used `coa_template: 'standard'` and 10 modules, so
dev could not exercise full-template modules (purchase, checks, cost_accounting, budgeting,
multi_branch, api). The profile exists only in `src/lib/mock/fixtures.ts`; real IPC is unaffected.

**Options considered**

1. **Change the mock profile to `coa_template: 'full'` with the full backend module list.** (Chosen.)
2. **Add a separate full-profile mock fixture.** (Rejected: duplicates profile logic and risks drift.)
3. **Change the backend default/template.** (Rejected: out of scope and affects real users.)

**Decision**
Set the mock profile to `coa_template: 'full'` and the full 12-module list in `fixtures.ts`.
Mock-only; requires re-login/restart in dev. No real backend/onboarding change.

**Consequences**

- Positive: dev can render/gate all full-template modules for testing.
- Negative: mock-only; real IPC with `VITE_MOCK_DATA=off` will not apply it; onboarding defaults
  still use backend templates.
- Follow-up: if real full-profile onboarding is needed, that is a separate backend/onboarding task.

**References**

- Files touched: `src/lib/mock/fixtures.ts`
- Related decisions: D-046 (mock gating), D-029 (no new deps)
- External: —

---

## D-077: S-085 scope — standalone Documents module (SQLite, base64, mock-first)

- **Date:** 2026-12-23
- **Session:** S-085
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner ("proceed", adopting the recon recommendations)
- **Tags:** data, api, ui, documents

**Context**
Recon found no documents/attachments module, table, command, store, type, or route. The only file
precedent is the expense receipt stored as a base64 data URL in `expenses.receipt_url`
(`006_add_expenses_table.sql:24`, `ReceiptUpload.tsx:26`). `numbering:template` exists but is
unwired; invoice numbering is hardcoded (`application/invoice.rs:44`). OCR is roadmap P2 and
document numbering P1. High recon gaps #1 (scope) and #2 (storage) blocked the plan gate; the owner
proceeded with the recommended defaults.

**Options considered**

1. **Standalone document register in SQLite** (metadata + base64 data URL), CRUD + download/delete,
   mock-first, no OCR, numbering deferred. (Chosen.)
2. **Attachments only to existing entities** (expenses/invoices/journal). (Deferred: needs relational
   scope and UI changes beyond the smallest slice.)
3. **Files on disk + paths.** (Rejected for this slice: complicates the single-file backup/restore
   success criterion `PROJECT.md:163` and needs external backup UX.)
4. **OCR and/or numbering in S-085.** (Rejected: scope creep; P2/P1 and dependency/legal risk.)

**Decision**
Implement a standalone Documents module: migration `013_add_documents_table.sql`; domain/application/
infrastructure/commands following the expense/invoice patterns; TypeScript types/store/IPC/mock; a
page with upload (base64 data URL), list, view/download, and delete. Storage is in-SQLite base64
(data URL) to preserve single-file backup and match the receipt precedent. Limits: max 5 MiB per
document; allowed MIME `application/pdf`, `image/png`, `image/jpeg`, `image/webp`, `text/plain`.
Documents are user files (editable metadata not required in this slice; delete allowed), not immutable
ledger records, so no audit-trail requirement is imposed here. OCR is out of scope; numbering changes
are out of scope (leave `numbering:template` and the hardcoded invoice counter untouched). Mock-first
default-on (`D-046`) with parity to the backend DTO.

**Consequences**

- Positive: useful document register; single-file backup preserved; no new dependency; consistent
  with existing receipt/file handling.
- Negative: base64 inflates stored size (~33%); size/MIME are capped and validated but the content
  is not decoded/scanned (no malware scanning); numbering remains hardcoded/unwired; documents are
  not audited ledger records.
- Follow-up: attachments to existing entities, OCR (P2), numbering wiring (P1), malware scanning,
  external-file/hybrid storage if volumes demand it.

**References**

- Files touched (planned): `src-tauri/migrations/013_add_documents_table.sql`,
  `src-tauri/src/domain/document.rs`, `application/document.rs`, `infrastructure/document_repo.rs`,
  `commands/document.rs`, `application/ports.rs`, module exports, `lib.rs`,
  `src/types/document.ts`, `src/lib/ipc/document.ts`, `src/stores/documentStore.ts`,
  `src/lib/mock/documentHandlers.ts` + `handlers.ts` delegation, `src/components/documents/*`,
  `src/pages/DocumentsPage.tsx`, `src/router.tsx`, `src/components/shell/Sidebar.tsx`, `MAP.md` L1.
- Related decisions: D-029 (no new deps), D-046 (mock gating), D-073 (backend authoritative),
  D-074 (fonts, not used here)
- External: —

---

## D-078: S-086 scope — edit metadata / file replacement (empty-string description clearing)

- **Date:** 2026-12-23
- **Session:** S-086
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner ("go", choosing the best option for gap #1)
- **Tags:** ui, documents, data-integrity, api

**Context**
S-085 shipped create/list/view/download/delete only; `update_document` already supported metadata-only
and full replacement but had no UI. Recon found the backend input is `description: Option<String>`,
so JSON `null` deserializes to `None` and cannot distinguish "clear" from "leave unchanged";
`description: ""` is accepted and stores an empty string. Full-replacement and partial-file-field
paths had thin application coverage; the mock update is permissive. The page used the store's global
`error` for load errors and action failures could replace the list with `ErrorState`.

**Options considered**

1. **Empty-string clearing; metadata-only or all four file fields; client + backend validation; no
   schema/dependency change; fix store action-error separation.** (Chosen.)
2. **Extend the backend input to distinguish null/clear (e.g. `Option<Option<String>>` or a flag) and
   store null.** (Deferred: larger API/serde/test change for a representation preference.)
3. **Do not allow clearing descriptions.** (Rejected: an edit UI that cannot clear a field is
   incomplete.)

**Decision**
Add a dialog-driven edit path that reuses the existing `update_document` IPC/store. Metadata-only saves
send `id/title/description`; a file replacement sends all four file fields together. An empty
description is sent as `""` and stores `""` (documented; null clearing remains a deferred API change).
The dialog validates title and file size/MIME, blocks submit on an invalid file selection, and shows
server errors locally. Mock stays permissive; the real backend remains authoritative. The store no
longer writes action failures to global `error`; page-local errors handle create/update/delete, leaving
`error` for load failures. No schema/migration/command/dependency change.

**Consequences**

- Positive: users can correct metadata and replace files without deleting/recreating; clearing works;
  failures stay contextual; backend tests now cover replacement/partial/empty-description behavior.
- Negative: description is `""` rather than null after clearing; the API does not express null-clearing
  (D-077's "editable metadata" is now enabled; OCR/numbering/attachments remain deferred); mock remains
  permissive for invalid payloads; full-project `tsc`/pre-existing god violations and the old
  `S-083b` commit still affect `check:session`/`check:architecture` (waived/inherited).
- Follow-up: null-based description clearing if the API contract requires it; optional mock parity
  validation; manual runtime/backup checks; attachments/OCR/numbering.

**References**

- Files touched: `src-tauri/src/application/document.rs` (tests), `src-tauri/src/infrastructure/document_repo.rs`
  (fixture/assertion), `src/types/document.ts`, `src/stores/documentStore.ts`,
  `src/pages/DocumentsPage.tsx`, `src/components/documents/DocumentsEditDialog.tsx` (new),
  `DocumentsDataTable.tsx`, `DocumentsTableRow.tsx`, `DocumentsEditDialog.test.tsx` (new)
- Related decisions: D-029 (no new deps), D-046 (mock gating), D-073 (backend authoritative),
  D-077 (Documents boundaries)
- External: —

---

## D-079: [ID reserved — skipped in sequence]

- **Date:** —
- **Session:** —
- **Status:** unused — ID skipped in sequence (D-078 → D-080)
- **Supersedes:** —
- **Deciders:** —
- **Tags:** process

**Context**
No decision was recorded under D-079; the ID jumps from D-078 (S-086 documents edit metadata) to D-080 (S-088 sidebar polish). Placeholder reserved to keep the sequence contiguous.

**Decision**
None — placeholder only.

**References**

- Files touched: none
- Related decisions: D-078, D-080
- External: —

---

## D-080: S-088: remove `/new` from default sidebar, polish Entries page

**Context**
S-087 null-clearing is paused/deferred. The owner chose option A: remove `/new` “ثبت سند” from the
default sidebar and use the اسناد page CTA/empty state as the primary entry point. `/new` remains
for direct links, dashboard shortcuts, command palette, onboarding, and empty states. No
backend/DB/ledger/schema changes; no new dependencies (D-029).

**Decision**

- Remove the `{ to: '/new', label: 'ثبت سند', ... }` item from `defaultNavItems` in
  `src/components/shell/Sidebar.tsx` and drop the `FilePlus2Icon` import.
- Keep `/entries` “اسناد” in the sidebar.
- Replace the Entries page's inline header/filter with `EntriesHeader` (title, counts, primary CTA)
  and `EntriesToolbar` (status filter with counts). Add focused `Sidebar.test.tsx` and
  `Entries.test.tsx`.
- Keep `/new` reachable via the Entries CTA (`Link to="/new"` as an anchor), dashboard shortcuts,
  palette/onboarding paths, and empty-state copy.

**Consequences**

- Positive: single canonical entry point (`/entries`); `/new` preserved where intentionally linked;
  focused tests + baseline comparison show no new failures.
- Negative: users must discover `/entries` CTA instead of sidebar `/new`; mitigated by empty-state
  copy and retained secondary paths.
- Full-project `tsc` still has 101 pre-existing errors (L-013); touched S-088 files have zero new
  errors. `check:god-modules` remains red on only the 3 pre-existing violations
  (`ContactEditorForm` 475, `InvoicePrintSheet` 382, `ProductEditorForm` 488).

**References**

- Files touched: `src/components/shell/Sidebar.tsx`, `src/Entries.tsx` (modified), new
  `src/components/entries/EntriesHeader.tsx`, `src/components/entries/EntriesToolbar.tsx`,
  `src/Entries.test.tsx`, `src/components/shell/Sidebar.test.tsx`
- Related decisions: D-029 (no new deps), D-046 (mock gating), D-073 (backend authoritative)
- External: —

---

## D-081: Backend data-pipelines mind map read-order placement

- **Date:** 2026-12-23
- **Session:** S-095
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per plan `.kilo/plans/1798048959849-backend-data-pipelines-mindmap.md`)
- **Tags:** docs, process

**Context**
S-095 creates `docs/BACKEND_DATA_PIPELINES.md` as a backend/data-pipelines mind map that must load every session. It must be inserted into `AGENTS.md` §1 mandatory read order without displacing MAP.md (code structure) or DECISIONS.md (locked decisions).

**Options considered**

1. **After MAP.md, before DECISIONS.md** — sits between code structure and locked decisions; complements MAP.md with a data-flow view. (Chosen — matches plan recommendation.)
2. **After DECISIONS.md** — farther from the structural maps it complements; less visible at session start. (Rejected.)
3. **Own section between LESSONS.md and CONVENTIONS.md** — breaks the existing MAP/DECISIONS/LESSONS/CONVENTIONS grouping. (Rejected.)

**Decision**
Insert `docs/BACKEND_DATA_PIPELINES.md` into `AGENTS.md` §1 read order at position 4, after `docs/MAP.md` (position 3) and before `docs/DECISIONS.md` (position 5). All subsequent entries renumbered by one.

**Consequences**

- Positive: mind map loads every session; agents orient on backend data flows before code structure.
- Negative: one additional file to read at session start (low cost, docs only).
- Follow-up: none; read order is stable unless a new durable doc is added.

**References**

- Files touched: `AGENTS.md` §1
- Related decisions: D-082 (Markdown format), ROADMAP.md Phase 2
- External: —

---

## D-082: Mind map format — Markdown tables (+ optional Mermaid)

- **Date:** 2026-12-23
- **Session:** S-095
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per plan recommendation)
- **Tags:** docs, architecture

**Context**
`docs/BACKEND_DATA_PIPELINES.md` needs a visualization format for modules, schema, and pipelines. Markdown tables are easier to maintain and diff; Mermaid is more visual but harder to keep in sync and not diff-friendly.

**Options considered**

1. **Markdown tables** — easy to maintain, diff-friendly, CI-friendly (check:doc-freshness), no new tooling. (Chosen — matches plan recommendation.)
2. **Mermaid diagrams** — more visual, but diagrams drift from code and are not diff-reviewable; would require a Mermaid render step. (Rejected.)
3. **Markdown + optional Mermaid** — hybrid; Mermaid adds maintenance burden with little incremental value for a text-first mind map. (Rejected for now; Mermaid can be added later if needed.)

**Decision**
Use Markdown tables throughout `docs/BACKEND_DATA_PIPELINES.md` (module inventory, schema map L3, pipelines, gap register). No Mermaid in v1; revisit if a visual pipeline diagram is explicitly requested.

**Consequences**

- Positive: diff-friendly, reviewable, no new dependencies or tooling.
- Negative: less visual than a diagram; mitigated by clear table structure and section headings.
- Follow-up: none.

**References**

- Files touched: `docs/BACKEND_DATA_PIPELINES.md`
- Related decisions: D-081 (read-order placement)
- External: —

---

## D-083: Contacts/products backend placed under Phase 2 (Core Accounting Completeness)

- **Date:** 2026-12-23
- **Session:** S-095
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per plan recommendation)
- **Tags:** data, roadmap, process

**Context**
Contacts and products have frontend + types but no backend commands, migrations, or domain/repo layer. Both block the invoice→contact→journal integration pipeline (contacts receivable/payable balances; products income_account_id/expense_account_id mapping). ROADMAP.md Phase 2 (Core Accounting Completeness) is the phase for completing core accounting modules.

**Options considered**

1. **Phase 2 (Core Accounting Completeness)** — contacts/products backend block invoice→contact→journal integration, which is core accounting completeness. (Chosen — matches plan recommendation.)
2. **Phase 3 (Reports & Controls)** — too late; contacts/products are inputs to invoices/journal, which precede reports. (Rejected.)
3. **Phase 1 (Iran-Specific Foundations)** — contacts/products are not Iran-specific; they're core accounting. (Rejected.)

**Decision**
Place contacts backend + products backend commands/migrations under Phase 2 (M2/M3, Core Accounting Completeness) in `docs/ROADMAP.md`. Already reflected: Contacts backend P0 Not started; Products backend commands + migration P1 Pending.

**Consequences**

- Positive: aligns roadmap with actual code state; integration pipeline unblocked after Phase 2.
- Negative: adds two backend modules to an already broad Phase 2; scope realism gap (L-002) noted.
- Follow-up: track via ROADMAP.md gap register.

**References**

- Files touched: `docs/ROADMAP.md` (Phase 2 table, gap register, current phase)
- Related decisions: D-084 (contacts migration)
- External: —

---

## D-084: New `contacts` migration (version 014)

- **Date:** 2026-12-23
- **Session:** S-095
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per plan recommendation)
- **Tags:** data, migration, schema

**Context**
Contacts have no backend table at all: no migration, no domain/repo/commands, `src/lib/ipc/contact.ts` is a throwing stub, and data lives only in `localStorage` (`ledger_contacts`). `invoice.buyer_id` (migration 012) is a nullable TEXT with an index but no FK and no contacts table to reference — a real schema inconsistency. The next unused migration version is `014` (013 is the highest); migrations 001–013 are forward-only and must never be edited.

**Options considered**

1. **New migration `014_add_contacts_table.sql`** — creates a `contacts` table; enables FK from `invoice.buyer_id`; backend contact module can follow. (Chosen — matches plan recommendation.)
2. **Fold contacts into an existing table** — no existing table fits contacts; would corrupt invoice/accounts semantics. (Rejected.)
3. **Keep contacts localStorage-only** — leaves G1/G2 gaps unresolved; pipeline cannot be server-backed. (Rejected.)

**Decision**
Add a new `contacts` migration at version `014` (forward-only; never edit 001–013). Recorded as a gap to implement in a future backend session; not implemented in S-095 (docs-only session).

**Consequences**

- Positive: resolves G1/G2 (contacts table + buyer_id FK target); unblocks contacts→invoice→journal pipeline.
- Negative: requires a separate backend session to implement the migration + contact commands; `invoice.buyer_id` remains a non-FK string until then.
- Follow-up: implement `014_add_contacts_table.sql` + contact domain/repo/commands in a later session; then add FK from invoices.buyer_id.

**References**

- Files touched: `docs/ROADMAP.md` (gap register G1/G2), `docs/BACKEND_DATA_PIPELINES.md` (gap register)
- Related decisions: D-083 (contacts backend Phase 2)
- External: —

## D-085: invoice.buyer_id FK via migration 015 table recreation (declarative, D-026 precedent)

- **Date:** 2026-12-24
- **Session:** S-097
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per plan recommendation)
- **Tags:** data, migration, schema, fk

**Context**
Migration 012 created `invoices.buyer_id TEXT` with an index but no FK and no contacts-table target (gap G2). Migration 014 (S-096) added the `contacts` table, so the FK target now exists. SQLite does not support `ALTER TABLE ADD FOREIGN KEY`, so the FK must be added via table recreation (per SQLite docs: rename → create-with-FK → copy → drop old → recreate indexes → foreign_key_check).

**Options considered**

1. **Migration 015 recreating `invoices` with `buyer_id TEXT REFERENCES contacts(id)`** — declarative FK only (D-026 precedent: expense `account_id` is declarative, no runtime enforcement). (Chosen.)
2. **Enable `PRAGMA foreign_keys` runtime enforcement globally** — would turn `invoice_lines` and the new buyer FK into runtime checks, breaking existing flows and dev mock data; contradicts D-026. (Rejected.)
3. **Edit migration 012** — forbidden by forward-only rule (CONVENTIONS.md §7). (Rejected.)

**Decision**
Add migration `015_add_invoice_buyer_fk.sql` recreating `invoices` with `buyer_id TEXT REFERENCES contacts(id)` (nullable, declarative per D-026). FK is not runtime-enforced: `PRAGMA foreign_keys` stays off by default (sqlx default is ON in this version, but no explicit enable is added; the migration sets `foreign_keys=OFF` at start and does NOT re-enable at end). Invoice-repo tests seed a contact `c1` FK parent (L-006).

**Consequences**

- Positive: resolves gap G2 — `invoice.buyer_id` now has a real FK target; referential-integrity lie closed.
- Negative: migration 015 recreates the `invoices` table (full data copy + index rebuild); existing `invoice_lines` FK re-targets by table name; `PRAGMA foreign_keys` must remain OFF during the migration (set before BEGIN).
- Follow-up: frontend wiring (repoint `ipc/contact.ts` + `contactStore.ts` to real commands); products backend (Phase 2); consider enabling runtime FK enforcement in a later session if data-integrity enforcement is desired.

**References**

- Files touched: `src-tauri/migrations/015_add_invoice_buyer_fk.sql`, `src-tauri/src/infrastructure/invoice_repo.rs` (test_pool seed), `docs/MAP.md`, `docs/BACKEND_DATA_PIPELINES.md`
- Related decisions: D-026 (declarative FK precedent), D-084 (contacts migration 014), D-020 (Phase 2 go-gate waived)
- External: sqlite.org/foreignkeys.html, sqlite.org/lang_altertable.html#otheralter

## D-086: Waive inherited `verify:full` red (god-modules ×3 + frontend build TS errors)

- **Date:** 2026-12-24
- **Session:** S-098
- **Status:** superseded by D-087
- **Supersedes:** —
- **Deciders:** repo owner (per "all of them" scope decision)
- **Tags:** process, verify, waiver

**Context**
`npm run verify:full` is red due to pre-existing violations unrelated to S-096/S-097/S-098 work:

- `check:god-modules`: 3 violations — `ContactEditorForm.tsx` (475 lines), `InvoicePrintSheet.tsx` (382), `ProductEditorForm.tsx` (488) — all >300-line gate.
- `pnpm run build`: pre-existing TS errors in `src/components/ui/toast.tsx` (`@base-ui/react/toast` missing exports), `src/lib/mock/fixtures.ts` (incomplete `Contact` fixtures), `src/pages/ProductEditorPage.tsx`.

None of these files were touched in S-096/S-097/S-098. The Rust side and the node checks that S-098 touched are all green.

**Decision**
Waive the inherited `check:god-modules` and frontend `build` red for the purpose of reporting S-098 (and prior sessions) as Rust-green. These are tracked as deferred work, not fixed in-session (per L-013: prove failures pre-existing; L-007: run verify:full end-to-end).

**Consequences**

- Positive: unblocks session close; keeps scope focused on the chosen slices.
- Negative: `verify:full` remains red globally until the god-module and TS errors are resolved in a dedicated cleanup session.
- Follow-up: dedicated cleanup session to split the 3 god modules and complete the TS errors (toast, fixtures, ProductEditorPage).

**References**

- Related decisions: L-013 (prove pre-existing), L-007 (verify:full end-to-end), L-009 (god modules)
- External: —

## D-087: Resolve inherited `verify:full` red (supersedes D-086)

- **Date:** 2026-12-24
- **Session:** S-099
- **Status:** accepted
- **Supersedes:** D-086 (D-086 left unmodified per append-only rule)
- **Deciders:** repo owner (per "both" scope: fix all remaining tsc errors + scoped handoff)
- **Tags:** process, verify, waiver, cleanup

**Context**
D-086 waived inherited `check:god-modules` (3 violations) and frontend `build` TS errors. S-099 dedicated cleanup session resolved all of them:

- `check:god-modules`: 0 violations — split `ContactEditorForm.tsx` → `ContactEditorFormSections.tsx` (S-098/early S-099), `InvoicePrintSheet.tsx` → `InvoicePrintSheet.tsx` + `InvoicePrintPaper.tsx`, `ProductEditorForm.tsx` → `ProductEditorForm.tsx` + `ProductEditorFormSections.tsx` + `ProductEditorMetaSections.tsx`.
- `pnpm run build` (tsc + vite): 0 TS errors — fixed toast module exports (`@base-ui/react/toast` re-export), added missing `src/components/PasswordField.tsx`, fixed `ProductEditorPage.tsx` unused imports/vars, completed `Contact` fixtures (16 fields × 10), fixed `invoiceConstants.ts` exports (`inputStyle`, `amberBtnStyle` aliases + new constants), unified toast types across `toast-types.ts`/`toast-models.ts`/`toast-styles.ts`/`toast-utils.ts`, removed dead code and implicit `any`s in product forms, wired `ProductForm`→`ProductPricingSection` props (`type`, `onCurrencyChange`, optional VAT block).

**Decision**
Resolve (supersede) D-086: `verify:full`'s node checks are now green for the frontend cleanup scope. `check:god-modules` = 0 violations; `tsc` = 0 errors; `vite build` succeeds. The Rust side (`cargo fmt --check`, `cargo clippy`, `cargo test`) is untouched by this frontend-only session and remains as-left.

**Consequences**

- Positive: `verify:full` node portion green; god-module and TS-error backlog cleared.
- Negative: `cargo` portion of `verify:full` not executed in-session (no Rust toolchain available / frontend-only scope); eslint (`eslint-plugin-react`) not installed in this environment, so the `lint` script cannot run — `lint:layers` (the check used by `verify:full`) passes.
- Follow-up: none for D-086/D-087 scope; product-area wiring gaps noted in HANDOFF.md deferred.

**References**

- Files touched: `src/components/invoice/InvoicePrintSheet.tsx`, `src/components/invoice/InvoicePrintPaper.tsx` (new), `src/components/product/ProductEditorForm.tsx`, `src/components/product/ProductEditorFormSections.tsx` (new), `src/components/product/ProductEditorMetaSections.tsx` (new), `src/components/product/ProductEditorHeader.tsx`, `src/components/product/ProductForm.tsx`, `src/components/product/ProductPricingSection.tsx`, `src/components/invoice/invoiceConstants.ts`, `src/components/ui/toast-types.ts`, `src/components/ui/toast-models.ts` (new), `src/components/ui/toast-styles.ts` (new), `src/components/ui/toast-utils.ts`, `src/components/ui/toast.tsx` + 7 toast files, `src/components/PasswordField.tsx` (new), `src/components/contact/ContactEditorForm.tsx`, `src/components/contact/ContactEditorFormSections.tsx` (new), `src/lib/mock/fixtures.ts`, `src/pages/ProductEditorPage.tsx`, `src/onboarding/screens/CreateUserScreen.tsx`
- Related decisions: D-086 (superseded), L-013, L-007, L-009
- External: —

## D-088: Enable runtime FK enforcement (`PRAGMA foreign_keys = ON`)

- **Date:** 2026-12-24
- **Session:** S-104
- **Status:** accepted
- **Supersedes:** D-026 (declarative FKs only — runtime enforcement now enabled)
- **Deciders:** repo owner (S-104 session scope)
- **Tags:** data-integrity, sqlite, fk

**Context**
D-026 established declarative FK constraints without runtime enforcement (`PRAGMA foreign_keys` defaults to OFF in SQLite). S-104 evaluated enabling runtime enforcement. All 219 Rust tests pass with `PRAGMA foreign_keys = ON` in both the production pool (`db.rs`) and all 10 test pools. No orphaned-data violations surfaced.

**Decision**
Enable `PRAGMA foreign_keys = ON` on every connection open via `SqliteConnectOptions::foreign_keys(true)` in `src-tauri/src/infrastructure/db.rs`. Update all 10 test pools to use `SqliteConnectOptions::new().filename(":memory:").foreign_keys(true)` so tests exercise the same enforcement as production.

**Consequences**

- Positive: Runtime FK integrity enforced; orphaned child rows (journal_lines, invoice_lines, expenses, etc.) now rejected at the DB level.
- Negative: Future schema/test changes must seed FK parent rows (L-006); operations that previously silently created orphaned rows will now fail.
- Follow-up: none — all tests green.

**References**

- Files touched: `src-tauri/src/infrastructure/db.rs`, `src-tauri/src/infrastructure/*_repo.rs` (10 test pools)
- Related decisions: D-026 (superseded), L-006
- External: SQLite PRAGMA foreign_keys documentation

## D-089: Invoice line product picker — all products, IRR-only price auto-fill

- **Date:** 2026-12-24
- **Session:** S-111
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (S-111 plan approval)
- **Tags:** ui, data, api, products

**Context**
The invoice line editor had a hidden `productId` and a free-text description. `invoice_lines.product_id` already existed (migration 017, S-107) and was persisted/returned by the backend, but the TS `InvoiceLine` type and initial mapping dropped it, and mock `buildLine` omitted it. The picker needs a population and auto-fill policy that preserves existing links and avoids corrupting IRR totals with foreign-currency prices.

**Options considered**

1. List only active IRR products and overwrite description/price on selection — simple, but hides inactive/non-IRR existing products and changes prices unpredictably. (Rejected.)
2. List all products; auto-fill description always; auto-fill price only when the product currency equals the invoice currency; non-IRR leaves the price and shows why; manual edits are not overwritten; clearing the product keeps description/price. (Chosen.)
3. Add a searchable combobox now — better for large catalogs, but not needed for v1 and adds dependency/complexity. (Deferred.)

**Decision**
Add a native product `<select>` beside the invoice line description. Include all products (inactive labeled, non-IRR currency shown), plus a fallback option for a current `product_id` missing from the catalog. On selection, set `product_id`, set description to the product name, and set `unit_price_minor` to `sale_price_minor` only when the product currency equals the invoice currency (`IRR` for new invoices; the existing invoice currency when editing). Otherwise leave the price and show a note. Clearing sets `product_id` to null but leaves description/price. Add `product_id` to the TS `InvoiceLine` type, map it in the initial invoice load, and include it in mock `buildLine`; add component and mock round-trip tests. `post_invoice` remains partial and is tracked as G5.

**Consequences**

- Positive: existing product links survive edit; mock dev data persists `product_id`; non-IRR prices cannot silently overwrite IRR totals.
- Negative: the picker shows inactive/non-IRR products and may display a note; `post_invoice` still uses only the first linked product's income account.
- Follow-up: a dedicated invoice→journal posting pipeline (G5) and, if catalogs grow, a searchable combobox.

**Do not revisit unless**
A requirement for per-line foreign-currency pricing or a searchable catalog at scale appears; then revisit with FX handling and a combobox.

**References**

- Files touched: `src/types/invoice.ts`, `src/components/invoice/InvoiceEditor.tsx`, `src/components/invoice/InvoiceLineTable.tsx`, `src/lib/mock/invoiceHandlers.ts`, `src/lib/ipc/product.ts`, `src/components/invoice/InvoiceLineTable.test.tsx`, `src/lib/mock/invoiceHandlers.test.ts`
- Related decisions: D-088, L-027; gap G5 in `docs/BACKEND_DATA_PIPELINES.md`
- External: —

## D-090: Transactional payment-aware invoice→journal posting (G5)

- **Date:** 2026-12-24
- **Session:** S-112
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (S-112 plan approval)
- **Tags:** data, api, accounting, process

**Context**
S-107's `post_invoice` was partial: it updated the invoice to `sent` and inserted a
draft entry in separate operations, posted only `net_invoice_minor`, used the first
linked product's income account or 4110, hardcoded AR 1210, had no COGS/expense
mapping, and ignored prior balance, advance, payments, freight, and tax. G5 requires a
transactional, payment-aware pipeline that still respects D-071 lifecycle, D-073
server totals/rounding, and D-088 FK enforcement, without new migrations or invoice-total changes.

**Options considered**

1. Extend `journal_repo::post_entry` / `invoice_repo::update` with a combined SQL
   transaction in the command layer — fewer files, but couples the use case to
   infrastructure and loses a testable atomic boundary. (Rejected.)
2. New `InvoicePostingRepository` port + SQLite implementation with one transaction,
   conditional `draft → sent` update, posted entry insert, and rollback on failure;
   `build_entry` shared by draft/posted paths. (Chosen.)
3. Repost existing `Sent` invoices/orphan draft entries automatically in the same
   change — risky historical mutation without a backup/admin path; defer repair (G4)
   and keep new postings correct. (Deferred.)

**Decision**
Add `application/posting.rs::post_invoice` and `infrastructure/posting_repo.rs::SqlitePostingRepo`
implementing `InvoicePostingRepository::post_invoice_atomic`. The repo opens one
`pool.begin()`, conditionally updates the invoice `WHERE id=? AND status='draft'`
(via `invoice_repo::update_invoice_draft_tx`, which also replaces lines), inserts the
posted entry via `journal_repo::insert_entry`, and commits; any error or zero-row
guard rolls back both. `application/journal.rs` extracts `build_entry(..., status)` so
draft and posted entries share account/currency/FX resolution, per-currency balance
validation, and IRR rate-1.0 handling. The use case loads the invoice only when
`Draft`, rejects empty/zero-net invoices, resolves AR 1210 / cash 1110 / inventory
1310 / revenue 4110 (or 4120) / COGS 5110, and builds:

- one revenue line per invoice line at `line_total_minor` (tax and discount included)
  using the product's `income_account_id`, fallback 4110/4120; freight added to the
  first revenue account;
- for goods only, COGS debit `round(quantity × purchase_price_minor)` using the
  product's `expense_account_id`, fallback 5110, and an equal 1310 inventory credit;
  services have no COGS;
- AR 1210 debit for `net_invoice_minor` (prior balance excluded), and cash 1110
  debit / AR 1210 credit for `amount_paid_minor`.
  `amount_paid_minor` already includes the paid advance (D-073/create path), so it is
  the cash received; adding `paid_advance_minor` separately would double-count it.
  All used accounts must match the invoice currency; otherwise the use case rejects
  clearly. IRR uses rate 1.0; non-IRR invoices/accounts use the FX resolver and IRR
  functional amounts (tested GBP→IRR). No migration, new dependency, invoice-total
  change, UI change, or automatic historical repair. Six SQL integration tests cover
  multi-line/multi-product posting with tax/freight/COGS/services/prior/advance,
  rollback when entry insertion fails, double-post rejection, missing product account
  and missing 5110 fallback, and GBP→IRR functional amounts.

**Consequences**

- Positive: posting is atomic and payment-aware; per-line product accounts/COGS work;
  prior balance is not silently double-counted; existing draft entries are not touched.
- Negative: mixed-account/mixed-currency postings are rejected; existing `Sent`
  invoices with orphan draft entries still need an explicit G4 repair; output VAT
  account split and unit/freight costing refinements are not implemented.
- Follow-up: G4 repair design/admin path; if multi-currency or output VAT is required,
  extend the port/entry design (possibly a migration) before changing totals.

**Do not revisit unless**
A requirement appears for output VAT, true multi-currency/mixed-account postings, or
automatic repair of historical draft entries; then design those with a migration/backup
and a decision, not a silent change to this pipeline.

**References**

- Files touched: `src-tauri/src/application/posting.rs` (new),
  `src-tauri/src/application/journal.rs` (`build_entry` extraction),
  `src-tauri/src/application/ports.rs` (`InvoicePostingRepository`),
  `src-tauri/src/infrastructure/posting_repo.rs` (new),
  `src-tauri/src/infrastructure/invoice_repo.rs` (`update_invoice_draft_tx`,
  line replacement helper), `src-tauri/src/infrastructure/journal_repo.rs`
  (`insert_entry` visibility), `src-tauri/src/commands/invoice.rs` (thin command),
  `src-tauri/src/commands/onboarding.rs` (COA seed ID fix), new integration tests
  in `posting_repo.rs`
- Related decisions: D-071, D-073, D-088, D-089; gaps G3/G4/G7/G9/G10 in
  `docs/BACKEND_DATA_PIPELINES.md`; R3 in `sessions/RECON.md`
- External: —

## D-091: Read-only historical-repair inventory for `Sent` invoices (S-113)

- **Date:** 2026-12-24
- **Session:** S-113
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (S-113 plan approval, inventory-first)
- **Tags:** data, accounting, repair, diagnostics

**Context**
Existing `Sent` invoices may lack posted journal entries or carry stale/draft entries from the pre-S-112 path. Repairing them is deferred to a separate explicit opt-in path (backup, per-invoice transaction, idempotent, no deletes/auto-repost without a decision). S-113 scope is a read-only diagnostic inventory only: reconstruct the current G5 posting for every `Sent` invoice and classify its linked journal entries (via `reference = invoice.number`) as missing, exact draft, exact posted, draft mismatch, posted mismatch, multiple entries, or unreconstructable; report orphan/unlinked entries separately. No writes, no migration, no new dependency, no UI, no invoice-total change.

**Options considered**

1. Implement read-only inventory now and defer repair writes to a separate plan/approval. (Chosen — matches S-113 scope and the "no automatic repair" principle in D-090.)
2. Implement read-only inventory and opt-in repair in one session. (Rejected — repair semantics Q1–Q8 were not resolved; repair requires separate human approval.)
3. Add a repair-log/actor table migration now. (Rejected — no migration without a decision; report-only findings suffice for the diagnostic.)

**Decision**
Add `application/repair_inventory.rs` with `invoice_repair_inventory(...)` and serializable report types (`RepairInventoryReport`, `InvoiceJournalFinding`, `OrphanEntryFinding`, `JournalLinkClassification`, `OrphanReason`). Reuse the G5 reconstruction via a shared `build_invoice_entry` helper extracted from `application/posting.rs::post_invoice` so classification cannot drift from actual posting. Add Tauri command `invoice_repair_inventory` (read-only, no write transaction) registered in `src-tauri/src/lib.rs` and documented in `src/lib/ipc/invoice.ts` contract comment. Add SQL integration tests covering missing, exact draft, exact posted, draft mismatch, posted mismatch, multiple entries, orphan reasons, read-only behavior, and unreconstructable input. No repair command, no status changes, no inserts/updates/deletes, no backup step, no migration, no new dependency, no UI, no invoice-total or rounding change.

**Consequences**

- Positive: operators can see exactly which `Sent` invoices need attention before any repair; classification reuses the authoritative G5 builder; no risk of accidental historical mutation.
- Negative: no repair is performed; mismatches/multiple entries/orphans are report-only and await manual adjudication plus a separate repair decision; `posted_at` semantics remain unresolved for the repair phase.
- Follow-up: separate repair plan and explicit human approval before any repair writes; resolve Q1–Q8 (mismatch handling, backup, audit/`posted_at`, scope incl. `paid`, delivery surface, missing-entry repost).

**Do not revisit unless**
A repair write path is approved; then design it with backup, per-invoice transaction, idempotent no-op/double-run guards, conditional status/insert, and (if void/reversing entries are needed) a migration/decision, per D-090's deferral.

**References**

- Files touched: `src-tauri/src/application/repair_inventory.rs` (new),
  `src-tauri/src/application/posting.rs` (`build_invoice_entry` extracted from `post_invoice`),
  `src-tauri/src/application/mod.rs` (module declaration),
  `src-tauri/src/commands/invoice.rs` (`invoice_repair_inventory` command),
  `src-tauri/src/lib.rs` (command registration),
  `src/lib/ipc/invoice.ts` (contract comment),
  new integration tests in `repair_inventory.rs`
- Related decisions: D-071, D-073, D-088, D-090; gap G4 repair in
  `docs/BACKEND_DATA_PIPELINES.md`; R3 in `sessions/RECON.md`
- External: —

## D-092: Opt-in historical repair for `Sent` invoices (S-113 repair phase)

- **Date:** 2026-12-24
- **Session:** S-113
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (defaults confirmed: Q1 manual review, Q2 automatic backup,
  Q4 invoice date, Q5 Sent-only, Q6 command-only, Q3 report audit, Q7 create entry)
- **Tags:** data, accounting, repair, diagnostics

**Context**
S-113/D-091 delivered a read-only repair inventory that classifies each `Sent`
invoice's linked journal entries as missing, exact draft, exact posted, draft
mismatch, posted mismatch, multiple entries, or unreconstructable, plus orphan
entries. Repair writes were deferred pending a separate plan and explicit human
approval. The user approved proceeding with the repair phase using the documented
default answers.

**Options considered**

1. Implement opt-in repair now with the agreed defaults. (Chosen.)
2. Keep repair as report-only indefinitely. (Rejected — user approved repair now.)
3. Auto-correct mismatches and auto-create missing entries without manual review.
   (Rejected — Q1 default is manual review for mismatches; only Missing and
   ExactDraft are repaired automatically.)

**Decision**
Add `application/repair.rs` with `repair_invoice(...)` and `repair_all_sent(...)`
plus serializable `RepairResponse`/`InvoiceRepairOutcome`/`RepairSummary`/`RepairAction`.
Repair semantics per the approved defaults:

- Q1 mismatch handling: manual review only. Draft/posted mismatches, multiple
  non-reversed entries, and unreconstructable invoices are `Skipped` with a reason;
  no correcting/reversing entries are created automatically.
- Q2 backup: automatic timestamped backup (using existing `backup_database_inner`)
  before any write, in the Tauri command.
- Q3 audit: report/output plus entry descriptions; no repair-log table migration.
- Q4 posted_at: entry `date` is the invoice date (G5 behavior via
  `build_invoice_entry`); `posted_at` follows existing repo behavior (`now` on
  insert, untouched when marking a draft posted).
- Q5 scope: `Sent` invoices only.
- Q6 delivery: Tauri command `invoice_repair` (optional `invoice_id`; no UI).
- Q7 missing entries: create the correct G5 posted entry.
  Repair writes only `Missing` (insert posted entry) and `ExactDraft` (conditional
  `status='posted'` where status='draft'); `ExactPosted` is a no-op; everything else
  is skipped. Each invoice's write is a single atomic operation; the repair is
  idempotent (a second run is a clean no-op). No deletes, no auto-repost, no new
  migration, no new dependency, no UI, no invoice-total/rounding change.
  Tauri command `invoice_repair` registered in `lib.rs`.

**Consequences**

- Positive: operators can repair the clearly-correct cases (missing entries,
  matching drafts) safely with a backup first and idempotent guards; genuinely
  ambiguous cases are surfaced for manual review rather than silently mutated.
- Negative: mismatches remain unrepaired until manually adjudicated; a future
  correcting/reversing-entry or repair-log-table feature needs its own migration
  and decision.

**Do not revisit unless**
A correcting/reversing-entry path, a repair-log table, `paid`-scope expansion, or
a UI surface is requested; then design with a migration/decision.

**References**

- Files touched: `src-tauri/src/application/repair.rs` (new),
  `src-tauri/src/commands/invoice.rs` (`invoice_repair` command),
  `src-tauri/src/lib.rs` (command registration),
  new integration tests in `repair.rs`
- Related decisions: D-071, D-073, D-088, D-090, D-091; gap G4 repair in
  `docs/BACKEND_DATA_PIPELINES.md`
- External: —

## D-093: Durable repair-log audit table for opt-in repairs (S-115)

- **Date:** 2026-12-24
- **Session:** S-115
- **Status:** accepted
- **Supersedes:** D-092 Q3 (`audit: report/output plus entry descriptions; no repair-log table migration`)
- **Deciders:** repo owner (defaults confirmed: Q1 all outcomes logged, Q2 two-transaction trade-off,
  Q3 no FK on invoice_id, Q4 read command/UI deferred)
- **Tags:** data, accounting, repair, audit, migration

**Context**
S-114 extended opt-in repair to `Sent` and `Paid` invoices. Repair actions were audited
only via the ephemeral inventory report plus `journal_entries` entry descriptions — no
durable record of _what was repaired, when, and with what outcome_ persisted in SQLite.
D-092 Q3 had deferred a repair-log table; S-115 implements it because an audit trail is
required for accountability over historical-repair writes.

**Options considered**

1. Add a `repair_log` table populated by `repair_invoice`/`repair_all` for all outcomes.
   (Chosen — complete audit trail of created/marked/no_op/skipped.)
2. Keep audit as report + entry descriptions only (D-092 Q3). (Rejected — no durable
   record of repair actions.)
3. Log only `created`/`marked` (write-only actions). (Rejected — skipped mismatches and
   no-op re-runs are also auditable events worth recording.)

**Decision**
Add migration `018_add_repair_log_table.sql` creating an append-only `repair_log` table:

- `id INTEGER PRIMARY KEY AUTOINCREMENT`, `invoice_id TEXT NOT NULL`,
  `invoice_number TEXT NOT NULL`, `action TEXT NOT NULL CHECK (action IN
('created','marked','no_op','skipped'))`, `reason TEXT`, `entry_id TEXT`,
  `backup_path TEXT NOT NULL`,
  `created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))`
- Index `(invoice_id, created_at)` for per-invoice history
- No FK on `invoice_id` (audit rows outlive their subjects; references enforced in
  application code)

Add domain type `domain/repair_log.rs::RepairLogEntry`, port
`ports.rs::RepairLogRepository` (`insert`, `list_all`), and infrastructure
`infrastructure/repair_log_repo.rs::SqliteRepairLogRepo`. Wire `repair_log` into
`repair_invoice`/`repair_all`: one log row per outcome inserted after the journal write
commits (second transaction). Accounting correctness takes priority: if the log insert
fails after a successful journal write, the repair stands but the action is unlogged; a
retry is safe and idempotent.

**Consequences**

- Positive: every repair action is durably audited in SQLite, including skipped
  mismatches surfaced for manual review; audit rows survive subject deletion.
- Negative: two-transaction trade-off means a log-insert failure after journal commit
  leaves an unlogged repair; no read command/UI for the log in this session (deferred).

**Do not revisit unless**
A repair-log read command/UI, a retention/prune policy, or a cross-session audit report
is requested; then design with its own migration/decision.

**References**

- Files touched: `src-tauri/migrations/018_add_repair_log_table.sql` (new),
  `src-tauri/src/domain/repair_log.rs` (new),
  `src-tauri/src/domain/mod.rs` (module registration),
  `src-tauri/src/application/ports.rs` (`RepairLogRepository` trait),
  `src-tauri/src/application/repair.rs` (log insert wiring),
  `src-tauri/src/infrastructure/repair_log_repo.rs` (new),
  `src-tauri/src/infrastructure/mod.rs` (module registration),
  `src-tauri/src/commands/invoice.rs` (backup_path threading)
- Related decisions: D-071, D-073, D-088, D-090, D-091, D-092; gap G4 repair in
  `docs/BACKEND_DATA_PIPELINES.md`
- External: Fowler "Audit Log" pattern (append-only, record actual + record date);
  OpenStatus `audit_log` (no FKs, entity+id index); prglog SQLite audit-log guidance
  (autoincrement PK, limited indexes, composite index)

---

## D-094: Custom pure-Rust Persian normalizer, zero new dependencies

- **Date:** 2026-12-25
- **Session:** S-116
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** architecture, dependencies, localization

**Context**
S-116 adds a Persian text normalization backend service (letter unification,
digit unification across Persian/Arabic-Indic/Latin scripts, format-char
stripping preserving ZWNJ). D-006 requires preferring existing crates; the
candidate `persian-normalizer` crate was considered.

**Options considered**

1. `persian-normalizer` crate — established, but adds a new dependency for a
   narrow scope; requires licensing/maintenance/security review (R1).
2. Custom pure-Rust implementation (std only, char-range matching) — zero new
   deps, minimal dependency surface for v1, easy to replace later. (Chosen.)

**Decision**
Option 2. Custom pure-Rust implementation in `domain/persian_normalizer.rs`
(plus `application/persian_normalization.rs` wrappers), Cargo.toml unchanged.
Revisit the crate if the scope grows or a dependency becomes justified.

**Consequences**

- Positive: no new dependency surface, Cargo.toml unchanged, fast to ship,
  trivial to swap for a crate later.
- Negative: custom code to maintain; full Unicode NFKC not available (std lacks
  it; all domain code points are NFKC-stable).
- Follow-up: evaluate `persian-normalizer` crate later if scope grows.

**Do not revisit unless**
Scope grows beyond letter/digit unification + format stripping, or a maintained
Persian-normalization crate is clearly preferable.

**References**

- Files touched: `src-tauri/src/domain/persian_normalizer.rs`,
  `src-tauri/src/application/persian_normalization.rs`,
  `src-tauri/src/domain/mod.rs`, `src-tauri/src/application/mod.rs`,
  `sessions/RECON.md` §7 (R1 research)
- Related decisions: D-006
- External: —

---

## D-096: Iranian COA template — migration is schema-only, seeding via onboarding (Option B)

- **Date:** 2026-12-25
- **Session:** S-118
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (human-confirmed)
- **Tags:** data, migration, onboarding, schema

**Context**
S-118 adds `is_postable` column and `idx_accounts_parent` index to `accounts` (migration 019), and seeds
the Iranian COA hierarchy (group → kol → moein) via `onboarding::create_default_coa`. Two options were
considered for where to seed the COA template data: in the migration or in onboarding.

**Options considered**

1. **Option A: Migration 019 seeds base Iranian COA with INSERT OR IGNORE** — single migration handles
   schema + data; simpler for new DBs. Rejected: causes UNIQUE code collisions with 22+ existing tests
   that call `create_default_coa` after `sqlx::migrate!` (migration would pre-seed codes that tests
   then try to insert, and plain INSERT would fail; INSERT OR IGNORE in onboarding would silently skip,
   masking test intent).
2. **Option B: Migration 019 is schema only (ALTER + index, no INSERT); onboarding seeds via
   INSERT OR IGNORE** — migration handles schema, onboarding handles data. Chosen: no code collisions;
   idempotent on re-run; tests remain green without modification.

**Decision**
Option B. Migration 019 adds `is_postable BOOLEAN NOT NULL DEFAULT 1` and
`CREATE INDEX IF NOT EXISTS idx_accounts_parent ON accounts(parent_id)`. No INSERT statements.
`onboarding::create_default_coa` seeds the full group→kol→moein hierarchy idempotently via
`INSERT OR IGNORE` with deterministic IDs. All group/kol: `is_postable=0`; all moein: `is_postable=1`.

**Consequences**

- Positive: `cargo test` stays green (300 passed, 0 failed); no UNIQUE code collisions; idempotent
  re-runs; migration is pure schema change.
- Negative: seeding logic is split between migration (none) and onboarding (all); docs must clearly
  state that migration 019 does not seed accounts.
- Follow-up: D-096 deviation from recon's original assumption (migration-seeded → onboarding-seeded)
  recorded here; MAP.md/STATE.md updated.

**Do not revisit unless**
A requirement emerges to seed accounts in migrations, or test collisions make onboarding seeding
untenable.

**References**

- Files touched: `src-tauri/migrations/019_add_is_postable_and_seed_iranian_coa.sql`,
  `src-tauri/src/commands/onboarding.rs`
- Related decisions: —
- External: —

---

## D-097: Fiscal periods — state machine + posting lock, journal entry generation deferred

- **Date:** 2026-12-25
- **Session:** S-119
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data, api, accounting, process, migration

**Context**
S-119 adds fiscal year start config + period closing workflow. The app needs a per-profile fiscal
period state machine (open/closed/locked) with half-open date ranges, plus a posting-guard helper
(`is_date_allowed`) that returns true only when a date falls within an open period. The `fiscal:year_start`
MM-DD setting already exists (validated in `domain/settings.rs` lines 93-98) and must be reused, not
duplicated. The Iranian fiscal year boundary (1 Farvardin / Nowruz) must not be hardcoded to March 21.

**Options considered**

1. **`fiscal_periods` table with status open/closed/locked + `is_date_allowed` posting guard; journal
   entry generation deferred** — period closing manages state + posting lock only; no auto-generation
   of opening/closing journal entries. Chosen: matches mission scope (period state + lock only);
   `fiscal:year_start` MM-DD used as Gregorian proxy for fiscal year derivation; no new dependency.
2. **Auto-generate opening/closing journal entries on period close** — requires posting engine changes,
   retained earnings account mapping, and opening balance logic. Rejected: out of scope for S-119;
   deferred to a later session.
3. **Hardcode Iranian fiscal year to March 21** — simplest but wrong for leap years and equinox shifts.
   Rejected per D-097: `fiscal:year_start` MM-DD drives derivation; boundary not hardcoded.

**Decision**
Option 1. Migration 020 creates `fiscal_periods` (id PK, profile_id, start_date, end_date, status
open/closed/locked, is_current, closed_at, closed_reason, created_at/updated_at; CHECK status and
start_date <= end_date; indexes on (profile_id, status) and (start_date, end_date)). Domain:
`PeriodStatus`, `FiscalPeriod`, `PeriodInput`, `validate_period_input`, `can_close(status)`,
`can_reopen(status)`, `is_date_in_period(date, period)`. Application: open/close/reopen/get_current/
get_all/is_date_allowed use cases with fake in-memory repo tests. Port: `FiscalPeriodRepository`.
Infrastructure: `SqliteFiscalPeriodRepo` with parameterized sqlx queries (insert = upsert on id).
Commands: `open_fiscal_period`, `close_fiscal_period`, `reopen_fiscal_period`, `get_fiscal_periods`,
`get_current_fiscal_period`, `is_date_in_open_period` (registered in `lib.rs` invoke_handler).
`close_period` auto-opens the next period starting the day after the closed period's end (364-day
approximation; exact Jalali 1 Farvardin derivation deferred).

**Consequences**

- Positive: period state machine + posting lock in place; `is_date_allowed` exposed as posting guard
  (wiring into posting commands deferred); single current period per profile enforced; no new
  dependencies; 26 new tests; verify:full green.
- Negative: journal entry generation (opening/closing entries) deferred; `fiscal:year_start` MM-DD is
  a Gregorian proxy, not a true Jalali equinox computation; no frontend/UI for fiscal periods.
- Follow-up: wire `is_date_allowed` into `post_journal_entry`/posting commands; add opening-balance
  journal entry generation on close; proper Jalali calendar derivation.

**Do not revisit unless**
A requirement emerges to auto-generate journal entries on period close, or a true Jalali calendar
crate is added as a dependency.

**References**

- Files touched: `src-tauri/migrations/020_add_fiscal_periods_table.sql`,
  `src-tauri/src/domain/fiscal_period.rs`, `src-tauri/src/application/fiscal_period.rs`,
  `src-tauri/src/application/ports.rs`, `src-tauri/src/infrastructure/fiscal_period_repo.rs`,
  `src-tauri/src/commands/fiscal_period.rs`, `src-tauri/src/lib.rs`
- Related decisions: —
- External: —

---

## D-098: SettingsMoneyText wrapper for Persian digits setting (Option A)

- **Date:** 2026-12-25
- **Session:** S-120
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui, localization, architecture

**Context**
The `currency-display:persian_digits` setting exists and is saved via `useSetting`, but `MoneyText` does not read it — toggling the setting in `/profile` → Currency Display changes no money display. A settings-aware money display was needed without breaking `MoneyText`'s presentational purity.

**Options considered**

1. **Option A — `SettingsMoneyText` wrapper** — thin component reads the setting via `useSetting` and passes `digits` to inner presentational `MoneyText`; MoneyText unchanged; callers opt in. (Chosen.)
2. **Option B — React context `DigitsPreferenceContext`** — reads setting on mount at app level; MoneyText reads context when `digits` prop absent. Adds indirection for a single boolean; global re-render on toggle.
3. **Option C — MoneyText calls Tauri `get_setting` directly** — simplest but breaks presentational purity and testability; MoneyText would no longer be props-in/markup-out.

**Decision**
Option A. New `src/components/ui/SettingsMoneyText.tsx` reads `currency-display:persian_digits` (default 'true') via `useSetting`, maps `true`→`digits='fa'`, `false`→`digits='en'`, and passes to pure `MoneyText`. `MoneyText` remains presentational with no settings/Tauri calls. `SettingsMoneyText` is opt-in; existing callers (KpiCard, CalendarDayView, CalendarSummaryBar, CalendarDayPanel) keep explicit `digits` props. Re-exports `MoneyTextProps`/`MoneyTone`.

**Consequences**

- Positive: matches container/presentational and headless-component patterns; MoneyText testable in isolation; no existing caller behavior changed; no new dependency.
- Negative: toggle does not re-render existing money displays without remount (pre-existing `useSetting` loads once per key+profileId); callers must opt in to `SettingsMoneyText` for the setting to take effect.
- Follow-up: wire existing callers to `SettingsMoneyText` in a later session so the /profile toggle takes effect globally.

**Do not revisit unless**
A requirement emerges for global reactive digit toggling without remount, or a context-based approach is needed for multiple settings.

**References**

- Files touched: `src/components/ui/SettingsMoneyText.tsx`, `src/components/ui/SettingsMoneyText.test.tsx`
- Related decisions: —
- External: https://martinfowler.com/articles/headless-component.html ; https://www.devcraftly.com/react/container-presentational

## D-099: Payment methods configuration (per-profile settings table)

- **Date:** 2026-12-25
- **Session:** S-121
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** backend, payments, settings, architecture

**Context**
The Ledger app needs per-profile payment methods (cash, POS, bank transfer, cheque, gateway)
usable in transaction and invoice forms. Previously no backend concept existed for payment
methods; they were not represented in the domain or schema. A settings section with CRUD was
required so users can configure their available payment instruments.

**Options considered**

1. **New `payment_methods` table + domain module** — per-profile payment methods with name,
   type, is_active, is_default; one default per type enforced in domain/application. (Chosen.)
2. **Reuse generic `settings` key-value table** — store each method as a JSON setting value.
   Loses structured querying, type safety, and the one-default-per-type invariant is harder to
   enforce; not chosen.
3. **Hardcode payment methods in frontend only** — no backend persistence, not usable across
   sessions or in forms server-side. Not chosen.

**Decision**
Add migration 021 (`payment_methods` table) and a Payment Methods backend module:
`domain/payment_method.rs` (PaymentMethodType enum, PaymentMethod, create/update inputs,
validation), `application/payment_method.rs` (create/get/list/update/delete/set_default use
cases + fake-repo tests), `application/ports.rs` (`PaymentMethodRepository` port including
`unset_defaults_of_type`), `infrastructure/payment_method_repo.rs` (Sqlite impl + tests),
`commands/payment_method.rs` (six Tauri commands + inner testable fns), registered in
`lib.rs` invoke_handler and all four `mod.rs` files. Only one `is_default` per
(profile_id, method_type); setting a default unsets siblings of the same type.

**Consequences**

- Positive: structured, queryable payment methods; one-default-per-type invariant enforced at
  domain + SQL layers; thin commands; no new dependencies (uuid, chrono, serde, sqlx already
  present); 29 new tests; verify:full green.
- Negative: frontend settings UI / transaction/invoice form integration deferred to a later
  session; commands are backend-only until wired to the /profile settings page.
- Follow-up: wire payment methods into transaction/invoice forms and the /profile settings
  section.

**Do not revisit unless**
A requirement emerges to change the method type set, add a frontend settings section, or
enforce cross-type default constraints.

**References**

- Files touched: `src-tauri/migrations/021_add_payment_methods_table.sql`,
  `src-tauri/src/domain/payment_method.rs`, `src-tauri/src/domain/mod.rs`,
  `src-tauri/src/application/payment_method.rs`, `src-tauri/src/application/mod.rs`,
  `src-tauri/src/application/ports.rs`,
  `src-tauri/src/infrastructure/payment_method_repo.rs`,
  `src-tauri/src/infrastructure/mod.rs`,
  `src-tauri/src/commands/payment_method.rs`, `src-tauri/src/commands/mod.rs`,
  `src-tauri/src/lib.rs`, `docs/MAP.md`, `docs/STATE.md`, `docs/SESSION.md`, `docs/ROADMAP.md`,
  `docs/BACKEND_DATA_PIPELINES.md`
- Related decisions: —
- External: https://www.howtocodeit.com/guides/master-hexagonal-architecture-in-rust ;
  https://ilukes.com/blog/2026/sqlite-schema-migration-release-contract-en/

---

## D-100: Document numbering — counter table with atomic allocation

- **Date:** 2026-12-25
- **Session:** S-122
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data, api, architecture, migration

**Context**
Documents need configurable, gap-free, auditable numbering. No numbering infrastructure existed (gap R-P1-DOCNUM P0). The choice was how to allocate sequence numbers atomically without duplicates, support reset policies, and allow gated manual override — all with no new dependencies and no schema changes to migrations 001-021.

**Options considered**

1. **Counter table `document_number_sequences` keyed by `(document_type, period_key)` with `INSERT ... ON CONFLICT DO UPDATE ... RETURNING last_value`** — atomic single-statement allocation; SQLite 3.35+ for RETURNING; unique index on `(document_type, period_key)` as last line of defense. (Chosen.)
2. **`invoice_counters`-style single row (migration 012)** — only one global counter; no per-type/period support; cannot express reset policies or multiple document types. Rejected.
3. **Application-side `last_value + 1` read-then-write** — race-prone under concurrent saves; not atomic. Rejected.

**Decision**
Option 1. A `document_number_sequences` table keyed by `(document_type, period_key)` stores pattern, prefix, digits, reset policy, last_value, and active/manual-override flags. Allocation runs `INSERT ... ON CONFLICT(document_type, period_key) DO UPDATE SET last_value = last_value + 1 ... RETURNING last_value` inside the save transaction, so a failed save rolls back the allocation. Pattern tokens `{YYYY}`, `{YY}`, `{MM}`, `{DD}`, `{seq}` and `{seq:N}` render the number; reset policies never/yearly/monthly derive the period key from the document date (not the save date). Drafts keep number = NULL; the number is allocated inside the save transaction. Manual override is gated by the `manual_override_allowed` flag and moves the series forward. Uniqueness is validated against the sequence state (a true `documents.number` column is a deferred follow-up).

**Consequences**

- Positive: gap-free atomic allocation, no new dependency (sqlx/chrono/uuid already in Cargo.toml), configurable patterns and resets, unique index prevents duplicate sequence slots.
- Negative: `RETURNING` requires SQLite 3.35+; uniqueness is only enforced within the sequence state until the `documents`/`invoices` save flow is wired (deferred); manual override gating is a config flag (single-user app, no authz per D-005).
- Follow-up: wire number allocation into the document/invoice save transaction; add `documents.number` column and persist allocated numbers.

**Do not revisit unless**
A concurrent-duplicate or wrong-reset bug appears in production, or a multi-user authz model requires replacing the flag-based manual-override gate.

**References**

- Files touched: `src-tauri/migrations/022_add_document_numbering_table.sql`, `src-tauri/src/domain/document_numbering.rs`, `src-tauri/src/application/document_numbering.rs`, `src-tauri/src/application/ports.rs`, `src-tauri/src/infrastructure/document_numbering_repo.rs`, `src-tauri/src/commands/document_numbering.rs`, `src-tauri/src/commands/mod.rs`, `src-tauri/src/domain/mod.rs`, `src-tauri/src/application/mod.rs`, `src-tauri/src/infrastructure/mod.rs`, `src-tauri/src/lib.rs`, `docs/MAP.md`, `docs/STATE.md`, `docs/SESSION.md`, `docs/ROADMAP.md`, `docs/BACKEND_DATA_PIPELINES.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`
- Related decisions: D-003 (SQLite), D-006 (prefer existing crates), D-005 (single-user/no authz)
- External: https://www.sqlite.org/lang_insert.html, https://www.sqlite.org/lang_conflict.html, https://www.sqlite.org/releaselog/3_35_0.html

---

## D-101: Wire document numbering into document create (persist `documents.number`)

- **Date:** 2026-12-25
- **Session:** S-123
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data, api, architecture, migration

**Context**
S-122 built numbering allocation and Tauri commands but did not persist the allocated number on `documents`; its recorded follow-up was to wire allocation into the document save transaction. This closes that follow-up. There is no manual override on document create and no update-time number change in this session; `document_type = "document"` and the allocation date is the current UTC date (`%Y-%m-%d`) because `documents` has no date column. `create_document` requires an active sequence for that type/period; with none configured it returns `AppError::InvalidInput` (known prerequisite — see deferred).

**Options considered**

1. **Application use case injects `DocumentNumberingRepository`, allocates before `repo.insert()`, persists `Some(number)`; the command constructs both repos** — keeps business rules in application, adds no layer/module, and preserves existing transaction boundaries. (Chosen.)
2. **Allocate in the Tauri command (presentation)** — would put sequence logic in the adapter and duplicate the port call; rejected.
3. **SQL trigger/default or DB-side numbering** — would duplicate pattern/reset logic in SQL, violate layering, and cannot use the existing `allocate_number`/manual-override rules; rejected.
4. **Allocate after insert or in a separate transaction** — risks orphan numbers and gaps on insert failure; rejected (sequence gap accepted as a v1 limitation).

**Decision**
Option 1. Migration 023 adds `documents.number TEXT` + unique index (nullable; multiple NULLs allowed). `Document.number: Option<String>`; the infrastructure row mapping and insert SQL include `number`, while the update SQL leaves it unchanged. `create_document` calls `allocate_number(numbering_repo, "document", today, None)`, sets `number: Some(number)`, and inserts; `update_document` copies `existing.number` into the updated struct. The command constructs `SqliteDocumentNumberingRepo` alongside `SqliteDocumentRepo` and passes both. No manual override, no update-time number changes, no frontend changes. There is no document draft status, so any successful create carries a number; the "drafts keep NULL" line in D-100 is historical. Eight application tests are updated with a fake numbering repo returning fixed seq 1; they exercise the wiring, validation, and update-preserve paths but do not assert the allocated string.

**Consequences**

- Positive: numbers are persisted on documents; allocation uses the S-122 atomic counter and reset/pattern rules; no new dependency and no edits to migrations 001-022; update preserves the number.
- Negative: document creation fails with a clear error until an active `document` sequence exists for the current period (S-122 did not seed a default; the settings sequence editor is deferred); a sequence gap is possible if insert fails after allocation; update-time number changes/manual override on create remain deferred.
- Follow-up: seed/default a `document` sequence or wire the settings sequence editor to `upsert_document_numbering_sequence` before first document creation; expose `number` in the frontend `Document`/`CreateDocumentInput` types and UI if display/edit is required; decide update-time number changes.

**Do not revisit unless**
A product requirement for manual override on create, update-time number changes, a default sequence seed policy, or a different `document_type`/date source emerges.

**References**

- Files touched: `src-tauri/migrations/023_add_document_number_to_documents.sql`, `src-tauri/src/domain/document.rs`, `src-tauri/src/application/document.rs`, `src-tauri/src/infrastructure/document_repo.rs`, `src-tauri/src/commands/document.rs`, `docs/MAP.md`, `docs/BACKEND_DATA_PIPELINES.md`, `docs/ROADMAP.md`, `docs/STATE.md`, `sessions/SESSION.md`
- Related decisions: D-100 (counter table/atomic allocation; follow-up resolved here), D-071 (invoice numbering remains separate), D-003 (SQLite)
- External: https://www.sqlite.org/lang_altertable.html (ADD COLUMN nullable), https://www.sqlite.org/lang_createindex.html (unique index allows multiple NULLs)

## D-102: Seed default `document` numbering sequence on profile creation

- **Date:** 2026-12-25
- **Session:** S-124
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data, onboarding, document-numbering

**Context**
`create_document` requires an active `document_number_sequences` row for `document_type="document"` and the current period; without one it returns `AppError::InvalidInput` with the documented message. D-101 deferred seeding a default sequence. Fresh profiles therefore could not create documents. Options: seed a default sequence during onboarding, or require explicit configuration before first document creation.

**Options considered**

1. **Seed a default `document`/`never` sequence in `onboarding_complete_setup` via `INSERT OR IGNORE`** — makes first document creation work out of the box while still allowing the settings editor to overwrite (upsert) later. (Chosen.)
2. **Require explicit configuration first** — keeps no implicit defaults but blocks document creation until settings are configured; rejected for v1 UX.
3. **Seed via migration** — migration runs once globally, not per profile; rejected (sequence is per-profile).

**Decision**
Option 1. `onboarding_complete_setup` now seeds a default `document_number_sequences` row (document_type="document", period_key="never", reset_policy="never", pattern="DOC-{seq:06}", prefix="DOC-", digits=6, last_value=0, is_active=true) via `INSERT OR IGNORE` after `create_default_coa`. No new migration; no new dependency. Three integration tests added in `document_repo.rs` (no-sequence error, create-with-sequence persists number, update preserves number) using a real DB pool.

**Consequences**

- Positive: fresh profiles can create documents immediately; default is overridable via upsert; no schema change.
- Negative: `INSERT OR IGNORE` silently no-ops on conflict; profiles created before S-124 still need an explicit sequence (or re-onboarding).
- Follow-up: settings UI wiring to `upsert_document_numbering_sequence`; manual override; update-time number changes; frontend `number` display.

**Do not revisit unless**
A different default pattern/policy is required, or onboarding seeding is removed in favor of explicit configuration.

**References**

- Files touched: `src-tauri/src/commands/onboarding.rs`, `src-tauri/src/infrastructure/document_repo.rs`, `docs/MAP.md`, `docs/ROADMAP.md`, `docs/BACKEND_DATA_PIPELINES.md`, `docs/STATE.md`, `sessions/HANDOFF.md`
- Related decisions: D-100 (counter table), D-101 (wiring)
- External: —

---

## D-103: Wire settings numbering stub to `upsert_document_numbering_sequence` (frontend)

- **Date:** 2026-12-25
- **Session:** S-125
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui, data, api

**Context**
`NumberingSection.tsx` persisted the numbering template via the generic
`set_setting`/`upsert_setting` (settings table), which never reached the
`document_number_sequences` table that `create_document` reads. Users could not
configure numbering through the UI.

**Options considered**

1. Keep settings-based storage and add a backend bridge — extra round-trip, drift risk.
2. Wire the section directly to `upsert_document_numbering_sequence`, preserving the
   existing counter on pattern edits via pass-through of `last_value`/`prefix`/
   `digits`/`is_active`/`manual_override_allowed` — chosen.
3. Add backend "patch pattern only" endpoint — backend change, out of S-125 scope.

**Decision**
`NumberingSection` calls `upsertDocumentNumberingSequence` with the template input
mapped to `pattern`, hardcoded `document_type="document"`, `period_key="never"`,
`reset_policy="never"`, and pass-through of the loaded sequence's counter fields so
editing the pattern never resets the series. Mock handler mirrors the SQLite
`ON CONFLICT(document_type, period_key)` upsert by key.

**Consequences**

- Positive: template changes now take effect on the next `create_document`.
- Negative: digits/prefix/manual-override still use backend defaults; UI inputs deferred.
- Follow-up: S-126 should add those inputs.

**Do not revisit unless**
The numbering configuration model changes (e.g., multi-series or period resets exposed).

**References**

- Files touched: `src/lib/ipc/document_numbering.ts`, `src/lib/mock/documentNumberingHandlers.ts`,
  `src/lib/mock/handlers.ts`, `src/components/settings/NumberingSection.tsx`,
  `src/lib/ipc/document_numbering.test.ts`, `src/lib/mock/documentNumberingHandlers.test.ts`
- Related decisions: D-100 (counter table), D-101 (wiring into create_document), D-102 (seed)
- External: —

---

## D-104: Numbering UI exposes digits/prefix/manual-override; no date column added

- **Date:** 2026-12-25
- **Session:** S-126
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** ui, data, api

**Context**
S-126 extends `NumberingSection` with digits/prefix/manual-override inputs and
resolves two open questions from S-124/S-125: the `document_type` literal and
whether `documents` needs a date column for period derivation.

**Options considered**

1. Derive digits/prefix/manual-override from the pattern only — simpler UI but
   loses explicit control over counter width and manual override.
2. Expose them as separate inputs persisted through `upsert_document_numbering_sequence`
   (chosen).
3. Add a `date` column to `documents` for period derivation — backend migration;
   rejected because `create_document` already uses the current UTC date and
   `documents.created_at` records it.

**Decision**
`NumberingSection` exposes pattern, digits (min 1), prefix, and a manual-override
toggle, all loaded from and saved to the `document`/`never` sequence, preserving
`last_value`. `document_type` stays the literal `"document"`. No new migration:
period derivation keeps using the current UTC date at create time
(`documents.created_at` is the audit record). Yearly/monthly reset sequences remain
deferred to S-127.

**Consequences**

- Positive: users can tune counter width, prefix, and manual override.
- Negative: yearly/monthly reset not configurable from the UI yet.
- Follow-up: S-127 should expose period-reset sequences and a read-only preview.

**Do not revisit unless**
A customer requires per-document dates or period resets in the UI.

**References**

- Files touched: `src/components/settings/NumberingSection.tsx`,
  `src/lib/mock/documentNumberingHandlers.test.ts`
- Related decisions: D-100, D-101, D-102, D-103
- External: —

## D-105: Cheque module schema and validation approach

- **Date:** 2026-12-26
- **Session:** S-130
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data, api, architecture, migration

**Context**
S-130 implements the cheque CRUD module (flagged "Critical gap — major Iranian feature" in ROADMAP.md). Needed to decide schema constraints, status/direction types, date storage, and field normalization for v1.

**Options considered**

1. **DB CHECK constraints on status/direction** — SQLite TEXT CHECK; strict at DB level but less flexible for adding statuses later. Rejected to match existing Expense pattern (application-level validation only).
2. **Application-level validation only** — status/direction validated in domain CreateChequeInput.validate(); stored as TEXT. No DB CHECK. Matches Expense module precedent. (Chosen.)
3. **DB ENUM type** — SQLite has no native ENUM. Rejected.

**Decision**
Application-level validation for status (issued/deposited/cleared/bounced/returned/voided), direction (receivable/payable), due_date >= issue_date, amount_minor > 0. amount_minor stored as INTEGER minor units (L-001). Dates as ISO-8601 strings (Jalali at UI layer). party/bank/account_number as denormalized strings (no FK in v1). Sayad number, bank-account FK, endorsement chain, calendar linking deferred to v2. Follows Expense module pattern exactly.

**Consequences**

- Positive: consistent with existing Expense/Contact/Product patterns; no schema rigidity; matches ROADMAP.md v1 scope
- Negative: status/direction typos possible at DB level if bypassing application layer (mitigated by Rust type system + tests)
- Follow-up: D-XXX for Sayad number/bank-account FK/endorsement chain (v2)

**Do not revisit unless**
Iranian banking regulation requires Sayad number uniqueness or bank-account FK at schema level.

**References**

- Files touched: `src-tauri/src/domain/cheque.rs`, `src-tauri/migrations/024_add_cheques_table.sql`, `src-tauri/src/application/ports.rs`, `src-tauri/src/lib.rs`, `src/types/cheque.ts`, `src/lib/ipc/cheque.ts`, `src/stores/chequeStore.ts`, `src/pages/ChequeListPage.tsx`, `src/pages/ChequeEditorPage.tsx`, `src/lib/mock/handlers.ts`, `src/lib/mock/fixtures.ts`, `src/router.tsx`, `src/components/shell/Sidebar.tsx`
- Related decisions: D-026 (declarative FK), L-001 (money minor units)
- External: https://freeamir.ir/accounting/cheque-management/cheques.en.html, https://anama.ir/help/a/accounting/cheques

## D-106: Frontend onboarding invoke args use snake_case to match Rust command signature

- **Date:** 2026-12-26
- **Session:** S-132
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** S-132 agent (per RECON.md Gap #2 recommendation)
- **Tags:** api, onboarding, mock

**Context**
`src/onboarding/hooks/useCreateProfile.ts` invoked `onboarding_complete_setup` and `onboarding_create_user` with camelCase keys (`businessName`, `fiscalYearStart`, `coaTemplate`), but the Rust `onboarding_complete_setup` command expects snake_case params (`business_name`, `fiscal_year_start`, `coa_template`). Tauri command args are keyed by name, so camelCase keys would fail to bind (InvalidInput or silent field drops). Dev-mode onboarding also had no mock handler for these two commands.

**Options considered**

1. **Frontend uses snake_case keys** (`business_name`, `fiscal_year_start`, `coa_template`) to match the Rust command signature — frontend conforms to backend-as-source-of-truth. (Chosen.)
2. **Rust accepts camelCase params** — requires changing the backend command signature, contradicting backend-as-source-of-truth and the established snake_case convention in Rust command handlers. (Rejected.)

**Decision**
Option 1. `useCreateProfile.ts` passes snake_case keys for both `onboarding_complete_setup` and `onboarding_create_user`. Mock side: `src/lib/mock/handlers.ts` added `ONBOARDING_COMMANDS` set (`onboarding_complete_setup`, `onboarding_create_user`) routing to new `src/lib/mock/onboardingHandlers.ts`, which accepts both snake_case and camelCase inputs defensively. Fixture `profile.fiscal_year_start` aligned to `'03-21'` (MM-DD) to match the Rust fiscal-period date parser.

**Consequences**

- Positive: onboarding_complete_setup/create_user bind correctly to Rust params; dev-mode onboarding no longer throws "unhandled IPC command"; fixture format consistent with backend parser.
- Negative: mock handler accepts both casings (defensive) — frontend should standardize on snake_case to avoid drift.
- Follow-up: none; dashboard wiring deferred to future session.

**Do not revisit unless**
The Rust `onboarding_complete_setup`/`onboarding_create_user` command signatures change.

**References**

- Files touched: `src/onboarding/hooks/useCreateProfile.ts`, `src/lib/mock/handlers.ts`, `src/lib/mock/onboardingHandlers.ts` (new), `src/lib/mock/fixtures.ts`
- Related decisions: D-044 (mock data layer), D-036 (full-screen onboarding), D-039 (create-profile enters shell directly)
- External: —

## D-107: Server-side posting guard on journal commands with `profile_id` input

- **Date:** 2026-12-26
- **Session:** S-135
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** S-135 agent (per SESSION.md objective ROADMAP #211)
- **Tags:** data, api, accounting, process

**Context**
S-119/D-097 exposed `is_date_allowed` as a posting guard but explicitly deferred wiring it into the posting commands ("wiring into posting commands deferred"). S-134 shipped the fiscal periods UI (list page; reopen control deferred). S-135's objective (ROADMAP #211) required completing period closing: reopen button + server-side posting guard wiring. Two real alternatives existed: (1) frontend-only guard — the UI refuses to post into a closed period, commands trust the caller; (2) server-side guard — `post_journal_entry`/`post_journal_draft`/`post_journal_drafts` all call `is_date_allowed(profile_id, date)` before posting and reject with `InvalidInput`. Frontend-only was rejected: a guard that lives only in the UI can be bypassed and does not protect data integrity; the backend is the single trust boundary.

**Decision**
Option 2 (server-side guard). `application::journal::{post_entry, post_draft, post_drafts}` each take `fp: &P` where `P: FiscalPeriodRepository` and call `fp.is_date_allowed(&profile_id, &date)` before any write, returning `AppError::InvalidInput("date {date} is outside the open fiscal period for profile {profile_id}")` on rejection. `NewEntryInput` gains `profile_id: String`; `post_journal_entry` takes `input: NewEntryInput` (carrying `profile_id`) and wires `SqliteFiscalPeriodRepo`; `post_journal_draft`/`post_journal_drafts` take an explicit `profile_id: String` param and wire `SqliteFiscalPeriodRepo` (`post_journal_draft` additionally calls `application::fiscal_period::is_date_allowed` inline at the command layer). Frontend threads `profile_id` from `useProfileStore` into `postJournalEntry`/`postJournalDraft`/`postJournalDrafts` and surfaces guard errors via `entriesStore.setError`. Dev mock `journalHandlers.ts` mirrors the guard (rejects dates outside the open period; `post_journal_drafts` reports per-id results). Reverse journal-entry guard deferred; invoice/expense posting paths (G5/expense pipelines that insert journal entries outside journal commands) remain unguarded and are deferred to a future session.

**Consequences**

- Positive: posting into a closed/locked period is rejected at the server trust boundary, not just the UI; per-profile guard; cannot be bypassed from the webview; mock parity in DEV.
- Negative: every posting caller must send a valid `profile_id` or posting fails; reverse guard not applied; invoice/expense pipelines (G5 `post_invoice`, expense posting) insert journal entries outside journal commands and remain outside the guard scope (tracked in `BACKEND_DATA_PIPELINES.md` gap register G-FISCAL follow-up).
- Follow-up: wire reverse guard when reverse is re-scoped; extend guard to G5/expense posting paths when those are implemented.

**Do not revisit unless**
A requirement emerges to allow posting into closed periods (override path), or the G5/expense posting paths are wired into journal commands.

**References**

- Files touched: `src-tauri/src/application/journal.rs`, `src-tauri/src/commands/journal.rs`, `src/lib/ipc/entries.ts`, `src/stores/entriesStore.ts`, `src/NewEntry.tsx`, `src/Entries.tsx`, `src/pages/OpeningBalancesPage.tsx`, `src/lib/mock/journalHandlers.ts`, `src/lib/mock/fiscalPeriodHandlers.ts`, `src/lib/mock/handlers.ts`, `src/components/fiscal-periods/FiscalPeriodList.tsx`, `src/components/entry/entryLines.ts`
- Related decisions: D-097 (fiscal periods — guard wiring follow-up), D-016 (entry lifecycle), D-090 (G5 posting — deferred paths stay outside journal commands)
- External: —

## D-108: `src/styles/tokens.css` is the canonical design-token source

- **Date:** 2026-12-26
- **Session:** S-136
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** S-136 agent (per SESSION.md objective)
- **Tags:** ui, architecture

**Context**
S-136 reconciles four design-token files (`src/styles/tokens.css`, `src/styles/theme.css`, `src/theme/tokens.ts`, `src/onboarding/styles/tokens.css`) into a single onboarding token source. Alternatives: (1) keep four parallel token sources with drift risk, or (2) make `src/styles/tokens.css` canonical and have `src/onboarding/styles/tokens.css` re-export it.

**Decision**
Option 2. `src/styles/tokens.css` is the canonical source; `src/styles/theme.css` bridges its vars into shadcn semantic tokens; `src/theme/tokens.ts` mirrors values for JS consumers; `src/onboarding/styles/tokens.css` now re-exports `../../styles/tokens.css` instead of defining its own tokens. Auth primitive tokens (`--auth-input-height`, `--auth-input-radius`, `--auth-focus-ring`, `--auth-avatar-tile`) live in `src/styles/tokens.css` and are mirrored in `theme.css`/`tokens.ts`.

**Consequences**

- Positive: single token source of truth; no drift between onboarding and app tokens; onboarding import keeps working via re-export.
- Negative: `src/theme/tokens.ts` must be manually kept in sync with CSS (noted in its doc comment); any new auth token must be added in all three places.
- Follow-up: none; Wave 3 migrates legacy alias consumers.

**Do not revisit unless**
A new token source is proposed, or `src/theme/tokens.ts` drifts from `src/styles/tokens.css` and breaks a JS consumer.

**References**

- Files touched: `src/styles/tokens.css`, `src/styles/theme.css`, `src/theme/tokens.ts`, `src/onboarding/styles/tokens.css`
- Related decisions: D-041 (design tokens single-source)
- External: —

## D-109: Auth primitives located in `src/onboarding/components/` (auth-scoped)

- **Date:** 2026-12-26
- **Session:** S-136
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** S-136 agent (per SESSION.md objective)
- **Tags:** ui, onboarding

**Context**
S-136 builds unified auth primitives: dark filled input (h-44 / 10px radius / amber focus ring), select, segmented control, button (primary amber + secondary + ghost), 48px avatar tile. Alternatives: (1) place them in shared `src/components/ui/` with the workspace primitives, or (2) place them in `src/onboarding/components/` as auth-scoped primitives. SESSION.md forbids screen changes and scopes this session to onboarding/auth styling; the primitives are consumed by onboarding windows, not workspace screens.

**Decision**
Option 2. Auth primitives live in `src/onboarding/components/` (`AuthInput.tsx`, `AuthSelect.tsx`, `AuthSegmented.tsx`, `AuthButton.tsx`, `AuthAvatarTile.tsx`), keyed to the `--auth-*` tokens in `src/styles/tokens.css`. They are deliberately not added to `src/components/ui/` (shared workspace primitives) to keep auth styling scoped and avoid coupling workspace screens to auth-specific look.

**Consequences**

- Positive: auth styling stays scoped to onboarding windows; no screen changes; workspace primitives unaffected.
- Negative: primitives are not reused by workspace screens yet (applying them to existing screens is deferred to a future session per SESSION.md Deferred).
- Follow-up: a future session may promote shared primitives to `src/components/ui/` if workspace screens adopt them.

**Do not revisit unless**
Workspace screens need to consume the auth primitives, in which case relocation/promotion to `src/components/ui/` is reconsidered.

**References**

- Files touched: `src/onboarding/components/AuthInput.tsx`, `src/onboarding/components/AuthSelect.tsx`, `src/onboarding/components/AuthSegmented.tsx`, `src/onboarding/components/AuthButton.tsx`, `src/onboarding/components/AuthAvatarTile.tsx`, `src/styles/tokens.css`
- Related decisions: D-108 (token canonical source), D-041 (design tokens single-source)
- External: —

## D-110: Password/login security policy — min length 8, lockout 5/15, Argon2-hashed single-use reset token, no pepper/MFA this phase

- **Date:** 2026-12-26
- **Session:** S-139
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner (per SESSION.md objective)
- **Tags:** security, auth, data, api

**Context**
S-139 hardened onboarding password and security-answer handling: min length 4 → 8,
client strength meter, per-account failed-login lockout, and a reset flow that previously
accepted any token string (the token was generated but never stored/verified). Security
answers already used Argon2id. The decision covers the auth policy and the deferred
exclusions (pepper, MFA, server-side revocation/email).

**Options considered**

1. **Min length:** 4 (status quo) vs 8 (chosen) vs 12 — 8 is the OWASP/NIST floor and
   matches the existing password-change path; 12 over-blocks legacy users.
2. **Lockout:** none vs 3 attempts vs 5 (chosen) vs 10; duration 5 vs 15 min (chosen) vs
   30 min — 5/15 is the OWASP-style range and self-service recoverable.
3. **Reset token storage:** SHA-256 vs Argon2id (chosen) vs HMAC — the token is a 122-bit
   CSPRNG UUID, so SHA-256 would suffice, but reusing the existing Argon2id
   `hash_password` keeps one verification path and is stronger if the DB leaks. (The
   SESSION/plan wording said SHA-256; the implementation uses Argon2id — no code change.)
4. **Pepper/MFA/server-side revocation:** deferred (out of scope per SESSION.md); no
   email infrastructure exists for delivery.

**Decision**
Option: min length 8 on profile creation and password change; per-account
`failed_login_count` with a 15-minute lockout after the 5th failed attempt (lockout
checked before the password, counter reset on success and on lockout expiry); reset
token is a CSPRNG UUID v4 stored only as an Argon2id hash via `hash_password`, expires
after 15 minutes, is single-use (`consumed_at` set in the same transaction as the
password update), and prior unconsumed tokens are deleted when a new one is issued.
No pepper, no MFA, and no server-side token revocation/email delivery in this phase.

**Consequences**

- Positive: online brute force is throttled (5/15); a reset token cannot be guessed or
  any string accepted; reset is single-use and short-lived; reset clears lockout/counter.
- Negative: the reset path (`onboarding_reset_password` + `ResetPasswordModal`) still
  enforces 4 characters, not 8 — a follow-up must align it; Argon2id token hashing is
  slower than SHA-256 (~tens of ms per verify); lockout is a time-bounded DoS vector
  (attacker can lock the single user out for 15 min; self-service wait).
- Follow-up: enforce min length 8 in the reset path; make token consumption conditional
  (`WHERE id = ? AND consumed_at IS NULL` + `rows_affected`) to close the TOCTOU window;
  consider pepper/MFA/revocation in a later security session.

**Do not revisit unless**
A compliance standard mandates SHA-256 specifically (Argon2id is stronger, so downgrade is
not justified), a shared/multi-user deployment requires server-side revocation or MFA, or
product explicitly requires shorter passwords (not accepted for v1).

**References**

- Files touched: `src-tauri/migrations/025_add_password_lockout_reset.sql`,
  `src-tauri/src/commands/onboarding.rs`,
  `src/onboarding/screens/CreateProfileScreen.tsx`,
  `src/onboarding/components/create-profile/PasswordField.tsx`,
  `src/onboarding/components/create-profile/SecurityField.tsx`,
  `src/onboarding/components/ProfileLoginScreen.tsx`,
  `src/onboarding/components/ResetPasswordModal.tsx` (gap), `docs/MAP.md`,
  `docs/BACKEND_DATA_PIPELINES.md`
- Related decisions: D-109 (auth primitives), D-005/D-034 (profile auth model)
- External: OWASP Password Storage Cheat Sheet; OWASP Forgot Password Cheat Sheet;
  NIST SP 800-63B (recorded in `sessions/RECON.md` §7)

## D-111: Atomic offline onboarding via combined `onboarding_complete_setup` (S-141)

- **Decision:** Replace the separate `onboarding_create_user` step with a single `onboarding_complete_setup` that creates the user first, then the workspace with `user_id` + non-null `profile_json`, then COA/document-number sequence/fiscal period in one SQLite transaction. `onboarding_create_user` is retired (returns `AppError::InvalidInput`) but kept registered to avoid a `lib.rs` change.
- **Rationale:** Migration 007 makes `workspaces.user_id` and `profile_json` NOT NULL; the old separate-path insert omitted both and failed at runtime. Combining steps avoids a schema migration while satisfying the FK and NOT NULL constraints and guaranteeing atomicity/rollback on partial failure.
- **References > External:** SQLite transaction semantics via sqlx; no new dependency.

## D-112 — S-142: stable username + duplicate-profile recovery via existing list_profiles

- **Date:** 2026-12-27
- **Status:** Accepted
- **Context:** A lost IPC response after a successful `onboarding_complete_setup` commit caused a retry with a freshly generated username to create a second profile/workspace/COA/sequence/period; the backend correctly rejected the duplicate inside the transaction but the client had no recovery path.
- **Decision:** Generate one username per form attempt (held in `CreateProfileScreen`) and pass it to `createProfile`; on a duplicate-username error, call the existing `onboarding_list_profiles(false)` and return the exact matching `OnboardingProfile` (or rethrow if no match). No new backend command, migration, `lib.rs` registration, or dependency. Login testability achieved by extracting `verify_login_inner(pool, username, password)` from the existing registered command (name/signature unchanged).
- **Consequences:** Recovery is frontend-only and exercised by Vitest; manual lost-response E2E remains pending. The dev mock still does not enforce duplicates or persist profiles (deferred, documented).
- **References:** S-142 SESSION.md/RECON.md; `src/onboarding/hooks/useCreateProfile.ts`; `src-tauri/src/commands/onboarding.rs`.

## D-113: Use GL-based FIFO AR/AP aging as the implementable v1 scope

- **Date:** 2026-12-27
- **Session:** S-145
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** repo owner
- **Tags:** data, api, architecture, accounting

**Context**
Roadmap spec §5.10 defines AR/AP Aging by invoice due dates + payment allocations, but `journal_lines` has no `invoice_id` column and there is no AP invoice entity; migrations 001–025 are frozen and no new migration is allowed (D-003: forward-only). Invoice-level due-date aging is therefore unimplementable in v1.

**Options considered**

1. **(A) Invoice-level due-date aging** — ages open invoices by due date and allocates payments. Blocked: `journal_lines.invoice_id` does not exist and no AP invoice entity/migration exists; adding either requires a new migration, which is out of scope.
2. **(B) Contacts payable balance roll-up** — ages contact balances only. Rejected: contact balances carry no dates, so no aging buckets can be produced.
3. **(C) GL-based FIFO aging of trade AR/AP accounts (1210/1220 asset, 2110/2120 liability) under the existing `AgingRow` contract** — age posted `journal_lines` on/before `as_of` per trade account, FIFO-allocate payments to oldest open lots per account. Implementable with zero schema, signature, or migration change.

**Decision**
Option C. In scope: buckets current / 1-30 / 31-60 / 61-90 / 90+; FIFO payment allocation to oldest open lots per account; nonzero-total rows only; sign-normalized — AR debit-positive, AP credit-positive; existing `get_ar_ap_aging(as_of) -> Vec<AgingRow>` contract; no migration, no new dependency, no public command signature change.
Out of scope: invoice-level due-date aging, AP invoice entity, new migration, contact-balance-only AP. The invoice-level limitation is documented in D-113, `docs/ROADMAP.md` § Phase 3, and `sessions/SESSION.md` criterion 6 (pending/manual).

**Consequences**

- Positive: AR/AP Aging v1 ships within the existing report contract; backend + frontend wired (route `/ar-ap-aging`, sidebar, palette, dev mock); `cargo test` 465/0; `npm run verify:full` GREEN.
- Negative: not invoice due-date aging; the gap vs spec §5.10 is known and deferred; manual real-browser print/navigation sign-off remains pending (no GUI in this Linux env).
- Follow-up: `docs/ROADMAP.md` AR/AP Aging row + gap row + S-145 change-log row; `docs/STATE.md` overwrite; `sessions/HANDOFF.md`; optional `docs/LESSONS.md` L-031.

**Do not revisit unless**
A migration is approved to add `invoice_id` to `journal_lines` or an AP invoice entity is added, enabling spec §5.10 invoice-level due-date aging.

**References**

- Files touched: `src-tauri/src/infrastructure/report_repo.rs`, `src-tauri/src/application/reports.rs`, `src-tauri/src/commands/reports.rs`, `src-tauri/src/lib.rs`, `src/types/report.ts`, `src/types/index.ts`, `src/lib/ipc/reports.ts`, `src/lib/ipc/reportsAging.ts`, `src/stores/arApAgingStore.ts`, `src/stores/arApAgingStore.test.ts`, `src/pages/ArApAgingPage.tsx`, `src/components/arApAging/arApAgingConstants.ts`, `src/router.tsx`, `src/components/shell/Sidebar.tsx`, `src/pages/dashboard/DashboardPaletteAndNotifications.tsx`, `src/lib/mock/reportHandlers.ts`, `src/lib/mock/handlers.ts`
- Related decisions: D-012 (multi-currency per-currency balancing), D-003 (migrations forward-only), L-030 (journal line date read from `journal_entries`)
- External: —

## D-114: Cash Flow account-code classification — Operating/Investing/Financing

- **Date:** 2026-12-27
- **Session:** S-146
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** agent (human approved scope via "go" on S-146)
- **Tags:** area:api | area:ui | reports

**Context**
S-146 Cash Flow report needed account-code classification into the three cash-flow statement categories.

**Options considered**

1. Type-based classification using `account.account_type` (asset / liability / equity / revenue / expense) mapped to Investing / Financing / Operating — chosen; follows standard cash-flow statement presentation, needs no code-table maintenance, and matches the existing account model.
2. Per-account hard-coded code ranges — rejected; brittle against COA changes and duplicates account-type semantics already present on `accounts`.

**Decision**
Operating = revenue/expense account movements; Investing = asset account movements; Financing = liability/equity account movements. Cash flow sign = debit−credit for assets, credit−debit for liability/equity/revenue/expense. inflow=max(cash_flow,0), outflow=max(−cash_flow,0), net=cash_flow.

**Consequences**
`CashFlowRow.category` field; repo SQL groups by account type; frontend groups rows by category with subtotals.

**Do not revisit unless**
A reporting spec requires account-code-range classification instead of account_type, or the account model's `account_type` semantics change.

**References**

- Files touched: `src-tauri/src/domain/report.rs`, `src-tauri/src/application/ports.rs`, `src-tauri/src/application/reports.rs`, `src-tauri/src/infrastructure/report_repo.rs`, `src-tauri/src/commands/reports.rs`, `src-tauri/src/lib.rs`, `src/types/cashFlow.ts`, `src/lib/ipc/reportsCashFlow.ts`, `src/stores/cashFlowStore.ts`, `src/pages/CashFlowPage.tsx`, `src/router.tsx`, `src/components/shell/Sidebar.tsx`
- Related decisions: D-113 (S-145 AR/AP Aging v1 scope, same reports area)
- External: none (follows standard cash-flow statement presentation; no external spec consulted).

## New decisions appended in S-001

### D-001
- **Trigger:** Copy mistranslation in AboutSection footer
- **Decision:** Changed `تنهایی` (lonely) → `خاص` (private) in the philosophy text: `لجر یک programme حسابداری دسکتاپ، locale و_private_ است؛ هیچ داده‌ای خارج از دستگاه شما ارسال نمی‌شود.`
- **Rationale:** `تهاجمی` (aggressive) / `تنهایی` (lonely) are incorrect words; `خاص` (private) correctly describes a local-only desktop accounting app
- **Reference:** AboutSection.tsx footer copy

### D-002
- **Trigger:** Mixed English `v1` in SyncSection label
- **Decision:** Changed `همگام‌سازی ابری (غیرفعال در v1 — صرفاً locale)` → `همگام‌سازی ابری (غیرفعال در نسخه ۱ — صرفاً locale)` — updated `v1` to Persian numeral `۱`
- **Rationale:** Consistent Persian numeral formatting across all UI components; mixed English/Persian numerals cause visual fragmentation in RTL layout
- **Reference:** SyncSection.tsx label

### D-003
- **Trigger:** Primary button color/Style inconsistency across settings tabs
- **Decision:** Unified all primary buttons to `background: #F59E0B; color: #111317; font-weight: 700; border-radius: 8; height: 34px; border: none; padding: 0 16px; font-size: 13px` — used in AboutSection, BackupRestoreSection, NotificationsSection, SyncSection
- **Rationale:** Consistent primary action visual language; previously buttons had muddy olive `#9A7421`, varying heights, and inconsistent borders
- **Reference:** Multiple component files

### D-004
- **Trigger:** Restore button harsh red border in BackupRestoreSection
- **Decision:** Changed restore button from `variant="destructive"` with full red border to custom style: `background: rgba(239,68,68,0.16); color: #FCA5A5; border: 1px solid rgba(239,68,68,0.4); border-radius: 8; height: 34px; font-weight: 600; padding: 0 16px` — soft danger tint with readable contrast
- **Rationale:** Harsh full-red border increases perceived risk and violates the borderless card design language; soft tint maintains warning semantics while being less aggressive
- **Reference:** BackupRestoreSection.tsx Restore button

### D-005
- **Trigger:** Native checkbox in NotificationsSection doesn't match theme
- **Decision:** Replaced native white/grey checkbox with custom RTL toggle switch using styled `<span>` elements for track (bg-primary rounded-full) + thumb (w-1.5 h-1.5 bg-primary, translates 6px when checked) + label text
- **Rationale:** Native checkboxes appear as disconnected white/grey squares inconsistent with the amber theme; custom toggle provides visual continuity and proper RTL animation
- **Reference:** NotificationsSection.tsx toggle implementation

## D-115: Neutral dark-gray above-the-table layout standard for list screens

- **Date:** 2026-12-31
- **Session:** S-156
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user (design spec)
- **Tags:** area:ui | list-screens

**Context**
All 8 list screens (حساب‌ها، اسناد، فاکتورها، طرف حساب‌ها، هزینه‌ها، چک‌ها، محصولات و خدمات، تراز آزمایشی) had inconsistent above-the-table layouts: orphan KPI grids, padded floating filter boxes, native OS selects with orange highlights, and mixed surface tones.

**Options considered**
1. Keep existing `CommonFilterToolbar`/`CommonKpiStrip`/`CommonPageHeader` — rejected; inconsistent padding, orphan grids, native selects.
2. Adopt strict neutral dark-gray standard — chosen; single `max-w-[1280px]` container, unboxed header, vertical KPI row (never touching table card), docked custom-filter toolbar inside each table card, custom dropdowns replacing native `<select>`, palette #1B1B1B/#222222/#282828/#2B2B2B/#1A1A1A with #E0A030 amber accent, zero blue tints.

**Decision**
- Page background #1B1B1B; table card #222222 border #333333 radius 12; toolbar strip #282828 border-b #363636; KPI mini-cards #2B2B2B border #3C3C3C radius 10; inputs #1A1A1A border #3A3A3A radius 8.
- Text #F2F2F2, muted #9A9A9A, amber accent #E0A030.
- Semantic KPI colors: green #34D399 (active/paid/موجود/دارایی), amber #E0A030 (پیش‌نویس/هم‌ارزی/هزینه), red #F87171 (negative/ناموجود). Monetary totals text-[15px] amber/semantic whitespace-nowrap.
- KPI row omitted on screens with no metrics (چک‌ها).
- CustomDropdown replaces every native `<select>` in toolbars (dark menu #262626, selected #2E281A text #E0A030, no OS orange highlight).
- Trial Balance: 4 mini-cards + slim debtor/creditor strip with green "متوازن" badge; print CSS preserved verbatim.

**Consequences**
New components: `PageHeader`, `KpiStrip`, `CustomDropdown`, `TableToolbar`, `TableCard`. `CommonDataTable` gains `borderless` prop. `CommonFilterToolbar`/`CommonKpiStrip` no longer used by list screens (retained for backward compatibility). `commonConstants` tokens added additively only; no existing token values changed.

**References**
- Files touched: `src/components/shell/{PageHeader,KpiStrip,CustomDropdown,TableToolbar,TableCard,CommonDataTable,commonConstants}.ts(x)`, `src/pages/{ChartOfAccountsPage,Entries,InvoiceListPage,ContactListPage,ExpenseListPage,ChequeListPage,ProductListPage,TrialBalancePage}.ts(x)`, `src/components/trialBalance/{TrialBalanceFilterRow,TrialBalanceCurrencyStrip}.tsx`

## D-116: Extend neutral dark-gray above-the-table standard to report screens

- **Date:** 2026-12-31
- **Session:** S-157
- **Status:** accepted
- **Supersedes:** D-115 (extends scope to report screens)
- **Deciders:** user (design spec)
- **Tags:** area:ui | report-screens

**Context**
Seven report screens (دوره‌های مالی، سود و زیان، ترازنامه کلی، دفتر کل، ساختار بدهی/دریافتنی، جریان نقدی، مدارک) did not follow the neutral dark-gray standard established on `حساب‌ها` (D-115). They used flat black slabs (`#141414`/`#181818`), floating misaligned filters, amber CTA buttons for print/CSV actions, unlocalized dates, and missing card wrappers.

**Options considered**
1. Keep existing per-screen custom styles — rejected; inconsistent surfaces, floating filters, wrong button hierarchy.
2. Extend D-115 standard to report screens — chosen; single `max-w-[1280px]` container, unboxed PageHeader, compact KPI row (KpiStrip), docked toolbar inside table card (TableCard/TableToolbar), custom dropdowns (CustomDropdown), palette #1B1B1B/#222222/#282828/#2B2B2B/#1A1A1A with #E0A030 amber accent, zero blue tints.

**Decision**
- Page background #1B1B1B; main card #222222 border #333333 radius 12; toolbar strip #282828 border-b #363636; inputs #1A1A1A border #3A3A3A radius 8; text #F2F2F2, muted #9A9A9A, amber accent #E0A030 (primary creation buttons only).
- Print/CSV buttons: neutral secondary (bg #282828, border #3A3A3A, text #F2F2F2, h-40 px-4 rounded-lg). Never amber unless creating a record.
- KPI row: compact mini-cards (min-h-[64px], px-3.5 py-3, label muted top, value tabular-nums below), gap-4 above table card.
- Filter toolbar: docked h-56 row inside table card top; right cluster = dark inputs/date pickers + single-value custom dropdowns; left = muted count text.
- JalaliDatePicker for date inputs instead of native `<input type="date">` where calendar UI is needed.
- Tables: every table inside #222222 rounded-xl card with #333333 border; no floating unboxed tables.
- DocumentsPage: wrapped in CommonPageShell with max-w-[1280px] container.

**Consequences**
Restructured: `src/pages/{FiscalPeriodsPage,ProfitLossPage,BalanceSheetPage,GeneralLedgerPage,ArApAgingPage,CashFlowPage,DocumentsPage}.tsx`. No new components created — reuse S-156 components. `commonConstants` unchanged (additive only).

**References**
- Files touched: `src/pages/{FiscalPeriodsPage,ProfitLossPage,BalanceSheetPage,GeneralLedgerPage,ArApAgingPage,CashFlowPage,DocumentsPage}.tsx`

## D-117: Brand the NSIS Windows installer with standard Tauri pages (A1)

- **Date:** 2027-01-01
- **Session:** S-170
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** area:build | windows | installers

**Context**
S-170 originally considered a full custom NSIS template and a separate in-app setup wizard. The in-app onboarding already exists and is gated by `src/main.tsx`; the remaining user-facing gap is a branded Windows installer. Tauri 2.13 exposes NSIS header/sidebar images, installer icon, license file, languages, install mode, and hooks, but no welcome/finish text setting. A custom template (A2) is the only way to change page wording; it adds maintenance and upgrade risk.

**Options considered**
1. A1 — keep Tauri’s standard NSIS pages and brand them with header/sidebar BMPs, installer icon, English-only language, current-user install, and existing hooks. Chosen.
2. A2 — replace the NSIS template with a custom `.nsi` for custom welcome/finish text and page flow. Higher risk; deferred.
3. C — replace NSIS with a custom installer application. Overkill for v1; rejected.

**Decision**
Adopt A1: add `installer/windows/nsis/header.bmp` (150×57) and `sidebar.bmp` (164×314), point `tauri.conf.json` at them plus `icons/icon.ico`, use `installMode: currentUser`, `languages: ["English"]`, no language selector, and keep the existing hook that removes the finish-page Run action. Keep MSI as a secondary target. Omit the license page (no approved text), do not add code signing, and do not change app/backend/UI code. Fix the Windows workflow to use pnpm and avoid branch-named manual releases.

**Consequences**
- Positive: branded, installable NSIS `.exe` with low template-maintenance risk; existing onboarding remains first-run experience.
- Negative: standard page text remains; unsigned installer may trigger SmartScreen; no license page; `verify:full` still has pre-existing god-module/ESLint failures.
- Follow-up: build/accept on Windows runner or VM; do not claim local Linux NSIS build; record pre-existing `verify:full` failures separately.

**Do not revisit unless**
The product explicitly requires custom NSIS page wording/license page, per-machine install, code signing, or a non-NSIS installer.

**References**
- Files touched: `src-tauri/installer/windows/nsis/{header.bmp,sidebar.bmp,hooks.nsi}`, `src-tauri/tauri.conf.json`, `.github/workflows/build-windows.yml`
- Related decisions: D-002, D-032
- External: https://tauri.app/distribute/windows-installer/ ; https://tauri.app/reference/config/

## D-118: Publish the app repository and Windows releases publicly

- **Date:** 2027-01-01
- **Session:** S-170
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** area:build | github | distribution

**Context**
The objective requires direct Windows `.exe` downloads from a simple GitHub Releases page for everyday users. `v0.1.0` was built and published, but the repository was `PRIVATE`, so anonymous `/releases/latest` and asset URLs returned 404. The user chose to make the repository public.

**Options considered**
1. Keep private — rejected: direct downloads require GitHub authentication and do not satisfy the objective.
2. Make the repository public — chosen: anonymous Release page and direct `.exe`/`.msi` asset URLs work; source becomes public.
3. Publish installers to a separate public host — deferred: adds a distribution dependency and is unnecessary for the GitHub Releases objective.

**Decision**
Change `S1NAPANAHI/ShahraspACC` visibility to public. Keep `v0.1.0` as the published release with the NSIS `.exe` and MSI assets; do not rebuild or move the release. This exposes the source code and release artifacts to everyone.

**Consequences**
- Positive: `/releases/latest` and direct download URLs return 200 anonymously; `SHAHRASP_0.1.0_x64-setup.exe` downloads with matching sha256 `fd6263b5a4622179799a4a21f1d021ab3c82dafb9abe94b3e8aa4a9034d3d980`.
- Negative: application source, workflow, and build assets are public; no confidential data should be added to the repo. The installer remains unsigned, so SmartScreen warnings remain possible.
- Follow-up: clean-VM install/upgrade/uninstall acceptance still requires a Windows VM; public visibility does not replace that test.

**References**
- Release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.0
- Files touched: none (repository visibility change)
- Related decisions: D-117



## D-119 — Info-only manual restore in onboarding landing
- Status: superseded by D-120
- Session: S-171
- Tags: ui, onboarding, ux
- Decision: LandingScreen restore is info-only: ghost button toggles manual `ledger.db` replacement instructions. No in-app file picker, no new dependency, no backend change this session. Follow-up requires a Tauri dialog plugin plus restart-aware restore.
- Files touched: `src/onboarding/screens/LandingScreen.tsx`, `src/onboarding/LandingScreen.test.tsx`, `src/styles/tokens.css`, docs.

---

## D-120: Info-only manual restore; Tauri dialog plugin + restart-aware restore deferred

- **Date:** 2027-01-01
- **Session:** S-171
- **Status:** accepted
- **Supersedes:** D-119
- **Deciders:** user
- **Tags:** ui | onboarding | ux

**Context**
S-171 redesigned the first-run onboarding landing. The old restore affordance needed a real path for manual `ledger.db` replacement without a backend change. D-119 accepted the info-only approach: a ghost button explains manual file replacement, with no in-app picker. That is adequate for the current release, but a future restore requires file access and reload-aware handling because replacing the active database cannot be done without restarting the app.

**Options considered**

1. **Info-only manual guidance** — ghost button explains replacing `ledger.db`; no picker, no backend, no dependency. Chosen: smallest change, zero risk to the running app, matches the current UI-only scope.
2. **Defer the button entirely** — remove the restore affordance. Rejected: it leaves first-run users with no recovery path and adds dead UI.
3. **Add Tauri dialog plugin + restart-aware restore** — native file picker, copy the backup into `ledger.db`, then restart the app. Better UX but requires a new dependency, capability/permission work, backend or plugin plumbing, and a reload/restart strategy; explicitly out of scope for S-171.

**Decision**
Keep the info-only manual guidance: the ghost button opens instructions for manually replacing `ledger.db`. No in-app file picker, no fake restore, no backend change this session. A future implementation may add a Tauri dialog plugin plus restart-aware restore as a separate decision.

**Consequences**

- Positive: no new dependency, no backend/migration changes, no risk of a half-working restore; first-run users still get recovery guidance.
- Negative: no one-click restore; users must manually locate/replace `ledger.db` and restart; the button remains a placeholder for the deferred full implementation.
- Follow-up: defer a Tauri dialog plugin + restart-aware restore to a future session (requires new dependency review and restart/reload design); keep the current guidance accurate.

**Do not revisit unless**
A release user explicitly needs one-click restore, or the deferred Tauri dialog plugin + restart-aware restore becomes a planned feature with scope approval.

**References**

- Files touched: `src/onboarding/screens/LandingScreen.tsx`, `src/onboarding/LandingScreen.test.tsx`, `src/styles/tokens.css`, `docs/DECISIONS.md`, `sessions/SESSION.md`
- Related decisions: D-117, D-118
- External: https://v2.tauri.app/plugin/dialog/ (Tauri dialog plugin: file selector, capabilities, permissions)



## D-121: Shared IPC error extraction and broad duplicate recovery

- **Date:** 2027-01-01
- **Session:** S-172
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** ui | api | onboarding | ux

**Context**
S-171 reproduced profile creation failing with the literal text `"undefined"`. The offending code cast every Tauri rejection to `Error` and read `.message`, but the runtime rejection can be an `AppError` object (`{ code, message }`), a plain string, an `Error`, or a JSON-serialized string. Several call sites also matched only a friendly duplicate message and missed the raw SQLite `UNIQUE constraint failed: users.username` text or a lost IPC response after the profile had committed.

**Options considered**

1. **Per-call-site casts and ad-hoc extraction** — patch each screen. Rejected: repeats the same assumption at every boundary and leaves plain strings/JSON unhandled.
2. **Shared tested extractor plus precise duplicate recovery** — one `getErrorMessage`/`isDuplicateUsernameError` utility, used by `CreateProfileScreen`, `App`, and the password modals; recovery accepts friendly messages, the exact SQLite constraint text, and false-positive-safe patterns. Chosen: one boundary contract, no backend change, and tests for every error shape.
3. **Change the backend to always reject with a plain `Error`** — rejected: Tauri rejects with its own `AppError` serialization; this is a backend/behavior change and does not solve plain-string or JSON payloads at the client.

**Decision**
Add `src/onboarding/utils/errors.ts` with `getErrorMessage` and `isDuplicateUsernameError`. `getErrorMessage` handles `null`/`undefined`, `Error`, `{ code, message }`/object keys `message`, `error`, `detail`, `reason`, plain strings, and JSON-string payloads, never returning a bare `"undefined"`. `isDuplicateUsernameError` uses `username already exists`, `duplicate username`, and the exact `UNIQUE constraint failed: users.username` text. Use the helpers at the onboarding profile/password boundaries and log the full original rejection from `CreateProfileScreen` before showing the localized message. Recover duplicate usernames from friendly or raw SQLite text; do not create a new username as a silent workaround.

**Consequences**

- Positive: users see a real message instead of `"undefined"`; duplicate/lost-response retries recover; one shared contract for future onboarding errors; no backend/migration/dependency changes.
- Negative: the exact original rejection is still not captured; recovery is pattern-based, so a new rejection shape must extend the helper and its tests.
- Follow-up: if a new failure appears, capture the full Tauri rejection and update `errors.test.ts`; do not reintroduce `(error as Error).message` at active boundaries.

**Do not revisit unless**
A future change deliberately standardizes Tauri rejections as plain `Error` objects, or a false positive appears in `isDuplicateUsernameError` and the precise patterns need tightening.

**References**

- Files touched: `src/onboarding/utils/errors.ts`, `src/onboarding/utils/errors.test.ts`, `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/hooks/useCreateProfile.test.ts`, `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/screens/CreateProfileScreen.test.tsx`, `src/onboarding/App.tsx`, `src/onboarding/components/ForgotPasswordModal.tsx`, `src/onboarding/components/ResetPasswordModal.tsx`, `docs/DECISIONS.md`, `sessions/SESSION.md`
- Related decisions: D-036, D-120
- External: none; Tauri error serialization observed in `src-tauri/src/error.rs` and the S-171 reproduction.



## D-122: Full-screen control plus hidden visual scrollbars with a single scroll container

- **Date:** 2027-01-01
- **Session:** S-172
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** ui | css | onboarding | shell | ux

**Context**
The user asked for a full-screen control and for the two vertical scroll bars on the onboarding/workspace surfaces to disappear. The shell and onboarding roots could overflow at viewport height; a second visible bar appeared even when content was not visibly scrollable. Native scrollbar styling was considered but would still show bars and inconsistent scroll behavior.

**Options considered**

1. **Custom styled scrollbars or narrow native bars** — visual-only, keeps bars, adds component/CSS work. Rejected: still violates the "no vertical scroll bars" request and can look inconsistent across WebView2/Windows.
2. **Hide scrollbars globally and use one internal scroll container** — `scrollbar-width:none`, hidden WebKit pseudo-elements, workspace root `100dvh` with `overflow:hidden`, workspace inner `main`/onboarding roots `overflow-y:auto` with `min-height:0`, and `h-[100dvh]` screen roots. Chosen: removes the bars while preserving wheel/keyboard scrolling through the internal container; smallest CSS surface with clear invariants.
3. **No change or app-specific per-page fixes** — rejected: the duplicate bars persist and the full-screen request remains unmet.

**Decision**
Add a `FullscreenToggle` component that dynamically imports `@tauri-apps/api/window`, calls `isFullscreen`/`setFullscreen`, hides outside Tauri, and exposes localized labels/ARIA. Wire it into `TopBar` and `LandingScreen`. Apply global scrollbar hiding plus workspace/onboarding scroll invariants: `html, body { height:100%; overflow:hidden; scrollbar-width:none }`, hidden WebKit scrollbars, `[data-workspace] { height:100dvh; overflow:hidden }`, `[data-workspace]>div { height:calc(100dvh - var(--topbar-height)); min-height:0 }`, `[data-workspace] main { min-height:0; overflow-y:auto }`, and `h-[100dvh] overflow-y-auto` roots on `LandingScreen`, `CreateProfileScreen`, and `ProfileLoginScreen`. Keep the existing `--topbar-height:64px` token.

**Consequences**

- Positive: no visible vertical scroll bars on the affected surfaces; one internal scroller per surface; wheel/keyboard scrolling retained; full-screen available in Tauri with an accessible toggle; dynamic import keeps the Tauri window API out of the initial bundle.
- Negative: hiding bars globally relies on the internal-scroller invariant; a future surface that relies on body scroll must add its own scroller. Full-screen behavior is unverified in the Windows WebView2/installed app. Scrollbar hiding is visual-only and must not be confused with disabling scrolling.
- Follow-up: retest full-screen and scrollbars in the installed Windows build; add a future body-scroll surface with an explicit `overflow-y:auto` container.

**Do not revisit unless**
A surface needs body-level scrolling, users require visible scrollbars for accessibility, or Tauri full-screen behavior needs a different window API/path.

**References**

- Files touched: `src/components/ui/FullscreenToggle.tsx`, `src/components/ui/FullscreenToggle.test.tsx`, `src/components/shell/TopBar.tsx`, `src/onboarding/screens/LandingScreen.tsx`, `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/components/ProfileLoginScreen.tsx`, `src/index.css`, `src/styles/tokens.css`, `docs/DECISIONS.md`, `sessions/SESSION.md`
- Related decisions: D-036, D-120
- External: MDN `scrollbar-width` and `overflow` documentation recorded in `sessions/RECON.md` §7 for R3.



## D-123: Release v0.1.1 as the replacement/latest Windows build

- **Date:** 2027-01-01
- **Session:** S-173
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** build | github | windows | release

**Context**
`v0.1.0` was published at 2027-01-01T14:20Z from commit `1b031e47` (S-170), before the S-171 onboarding redesign and S-172 error/full-screen/scrollbar work. The user asked for a fresh installer to replace the one shipped about three hours later. A literal overwrite of `v0.1.0` would rewrite a public release and leave a stale version/source mapping; a new `v0.1.1` release is the clean replacement.

**Options considered**

1. **Overwrite the `v0.1.0` assets in place** — same URL/version, but rewrites release history and leaves the tag/source at the old commit unless the tag is also moved; users cannot distinguish the hotfix. Rejected for this release.
2. **Bump to `0.1.1`, commit, tag, and let the existing Windows workflow publish a new release** — chosen: preserves history, gives users a distinct fixed build, and `/releases/latest` resolves to it. `v0.1.0` remains as prior history.
3. **Do not release** — rejected: the user explicitly requested a replacement build and the S-171/S-172 fixes are ready.

**Decision**
Bump `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` to `0.1.1`; commit the version/record updates, push `main`, create and push tag `v0.1.1`, and use the existing `build-windows.yml` to build NSIS + MSI and publish `SHAHRASP v0.1.1`. Run `smoke-test-windows.yml` for `v0.1.1`, verify asset URLs/digests, and update the release body/records. Leave `v0.1.0` in place. No code signing, auto-updater, or workflow changes.

**Consequences**

- Positive: `/releases/latest` and the README link resolve to the fixed build; release history is intact; the existing CI/smoke workflows are reused.
- Negative: users of `v0.1.0` must manually download/install `v0.1.1` (no auto-updater); the old asset remains downloadable; the installer remains unsigned. Local `verify:full` is still red from pre-existing debt, so the release gate is CI build + smoke test.
- Follow-up: if the user specifically requires literal replacement/overwrite of the `v0.1.0` asset, do that as a separate approved release operation; do not silently rewrite the tag.

**Do not revisit unless**
The user explicitly requires overwriting `v0.1.0`, code signing/auto-updating becomes in scope, or CI/smoke reveals a build defect that requires a new patch.

**References**

- Files touched: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `docs/DECISIONS.md`, `docs/ROADMAP.md`, `docs/STATE.md`, `sessions/SESSION.md`, `sessions/RECON.md`
- Related decisions: D-117, D-118
- Release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1
- Build/tag: commit `2f28436`, tag `v0.1.1`
- CI/smoke: `build-windows.yml` run `53176092594` (success); `smoke-test-windows.yml` run `53177139468` (success)
- Assets: `SHAHRASP_0.1.1_x64-setup.exe` SHA-256 `ea03809ddb3da4404a5da7bbe22ac1c73033224e54879e947b18cb5703cbd0c7`; `SHAHRASP_0.1.1_x64_en-US.msi` SHA-256 `1f85f712486641d52e72f6e0257a1f5aa66cc89bb9c064fe491d6c484cf6a6c7`
- External: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.1



## D-124: Keep Business Name required; align `onboarding_complete_setup` to Tauri camelCase args

- **Date:** 2027-01-01
- **Session:** S-174
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** tauri | frontend | onboarding | errors

**Context**
Runtime profile creation failed with:
`invalid args "businessName" for command onboarding_complete_setup: command onboarding_complete_setup missing required key businessName`.
The Rust command takes `business_name: String` plus several snake_case args. The frontend hook sent `business_name`, `fiscal_year_start`, `coa_template`, and `security_answers`; Tauri exposes those params as camelCase command arguments. The form already collects, trims, and validates Business Name, and the data model requires it on users/workspaces, so the defect was the invoke key contract, not a missing UI field or an optional backend field.

**Options considered**

1. **Make backend `businessName` optional / supply a safe default** — rejected: the data model requires `business_name`; the form explicitly asks for it; defaulting would create misleading profiles and weaken the contract.
2. **Align the frontend payload to Tauri camelCase while keeping the backend required** — chosen: fixes the reported error, preserves the data model and UX, and is a minimal frontend contract change.
3. **Change the command to an args object/struct with explicit camelCase renames** — rejected as unnecessary: positional args already map to camelCase; a struct would be a larger backend/API change for the same result.

**Decision**
Update `createProfile` to send `businessName`, `fiscalYearStart`, `coaTemplate`, `securityAnswers`, plus `currency`, `username`, and `password`. Add a comment documenting the Tauri camelCase mapping. Keep Business Name required with trimming/validation. Add `isTauriContractError`/`getOnboardingErrorMessage` so Tauri missing-key/serialization text is logged raw but shown as a clean Persian message. Update the hook test and the screen fake backend to enforce camelCase and Tauri-style missing-key errors; add empty-Business-Name and clean-error UI tests.

**Consequences**

- Positive: the reported `missing required key businessName` error is fixed; all command args match the contract; duplicate/lost-response recovery remains; real backend/duplicate errors still use `getErrorMessage`; the form/UI is unchanged functionally.
- Negative: the fake backend is now stricter; any future camelCase rename must update both the hook and tests. The original bug was masked by a permissive mock that accepted snake_case.
- Follow-up: add a contract assertion for every future `onboarding_complete_setup` arg change; do not reintroduce snake_case keys.

**Do not revisit unless**
The backend intentionally makes `businessName` optional/defaulted, Tauri changes argument naming, or a new command needs a different serialization contract.

**References**

- Files touched: `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/hooks/useCreateProfile.test.ts`, `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/CreateProfileScreen.test.tsx`, `src/onboarding/utils/errors.ts`, `src/onboarding/utils/errors.test.ts`, `docs/DECISIONS.md`, `sessions/SESSION.md`, `sessions/RECON.md`
- Related decisions: D-121
- External: none; the Tauri error text and Rust signature are local evidence.



## D-125: Release v0.1.2 with the S-174 profile-creation fix

- **Date:** 2027-01-01
- **Session:** S-175
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** build | github | windows | release

**Context**
S-174 fixed the `missing required key businessName` runtime error by aligning `onboarding_complete_setup` with Tauri camelCase arguments and adding contract tests. The user asked for another release version. `v0.1.1` was built before the S-174 fix, so a new `v0.1.2` is needed to ship it.

**Options considered**

1. **Overwrite `v0.1.1` assets** — rejected: rewrites the prior release and leaves a stale version/source mapping; the S-174 fix is a distinct fix worth a new version.
2. **Bump to `0.1.2`, tag, and use the existing Windows workflow** — chosen: ships the S-174 fix with a distinct version, preserves `v0.1.1` history, and reuses the verified CI/smoke process.
3. **Do not release** — rejected: the user explicitly asked for another release and the S-174 fix is verified.

**Decision**
Bump `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` to `0.1.2`; commit/push; create/push annotated tag `v0.1.2`; let `build-windows.yml` build NSIS + MSI and publish `SHAHRASP v0.1.2`; run `smoke-test-windows.yml`; verify asset URLs/SHA-256; update release notes and records. Keep `v0.1.1` as history. No signing/auto-updater/workflow changes.

**Consequences**

- Positive: `/releases/latest` and README links resolve to the build containing the profile-creation fix; release history is intact; CI/smoke gates are reused.
- Negative: users must manually download/install `v0.1.2`; `v0.1.1` remains downloadable; installer remains unsigned; local `verify:full` remains red from pre-existing debt.
- Follow-up: manual GUI onboarding/full-screen/scrollbar retest in installed `v0.1.2`; if the user requires literal `v0.1.1` replacement, do that separately.

**Do not revisit unless**
The user requires overwriting `v0.1.1`, code signing/auto-updating becomes in scope, or CI/smoke reveals a build defect requiring a patch.

**References**

- Files touched: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `docs/DECISIONS.md`, `docs/ROADMAP.md`, `docs/STATE.md`, `sessions/SESSION.md`, `sessions/RECON.md`
- Related decisions: D-118, D-124
- Release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.2
- Build/tag: commit `1d47f56`, tag `v0.1.2`
- CI/smoke: `build-windows.yml` run `53180258240` (success); `smoke-test-windows.yml` run `53181484379` (success in 15s)
- Assets: `SHAHRASP_0.1.2_x64-setup.exe` 7,242,910 bytes, SHA-256 `ee337e0751b202686f4d7e31d223470f74bf1c0e26d558fd2d30153e77b73b86`; `SHAHRASP_0.1.2_x64_en-US.msi` 8,925,184 bytes, SHA-256 `d3e00748c50a75fcf5d773ec07fdbec165c1c06d831b7a4a42c8b1e036845daa`
- External: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.2

## D-126: Use a shared struct-envelope IPC helper and audit every struct-param command

- **Date:** 2027-01-01
- **Session:** S-176
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** tauri | api | frontend | ipc | testing | errors

**Context**
S-176 fixed the profile-module runtime error: `set_profile_modules` expected its `SetProfileModulesInput` struct under `input`, but the frontend sent `{ profile_id, modules }`. An audit found the same flattening in `onboarding_change_password` (`params`), six fiscal-period commands, five notification commands, three document-numbering calls, `normalize_persian`, and `rial_to_toman`/`toman_to_rial`. The mock accepted both key styles, which hid the defect.

**Options considered**

1. **Fix only `set_profile_modules`** — rejected: the same runtime failure remains for every other struct-param command; the audit is the real defect.
2. **Add a shared `invokeStruct` helper and convert all struct-param wrappers, with strict mock/tests** — chosen: one enforced convention, minimal frontend-only change, no backend/migration/dependency changes, and testable at each boundary.
3. **Change Rust commands to take flattened args or rename structs** — rejected: larger backend/API change, unnecessary for a stable Tauri envelope, and would expand the release surface.

**Decision**
Add `src/lib/ipc/invokeStruct.ts` and use it for every struct-param command: `setProfileModules`, `changePassword`, all fiscal-period functions, all notifications, document-numbering upsert/get/preview, `normalizePersian`, and Rial/Toman conversion. Update the mock to reject flat `set_profile_modules` payloads, add `structArgs.test.ts` contract coverage, and rewrite `ModuleTogglesSection` to auto-save/coalesce rapid toggles, refresh via `getProfile`, update the profile store, and roll back on failure with a clean Persian message. No backend, migration, dependency, signing, or auto-updater changes.

**Consequences**

- Positive: all audited struct-param commands use the Tauri envelope; the fake backend catches regressions; the module-toggle flow is integrated with persistence and has a clean failure path; `tsc`, build, targeted tests, and project checks pass.
- Negative: future struct-param commands must use the helper and a contract test; `src/lib/mock/handlers.ts` was already a pre-existing god module and grew to 323 lines (no new violation, but still debt).
- Follow-up: manual GUI retest of module toggling in the built app; review any future Rust struct command for an invoke wrapper before merging.

**Do not revisit unless**
The backend intentionally changes the struct parameter name/shape, Tauri changes the argument envelope, or a command intentionally takes a flat struct that must be tested separately.

**References**

- Files touched: `src/lib/ipc/invokeStruct.ts`, `src/lib/ipc/profile.ts`, `src/lib/ipc/onboarding-auth.ts`, `src/lib/ipc/fiscalPeriod.ts`, `src/lib/ipc/notifications.ts`, `src/lib/ipc/document_numbering.ts`, `src/lib/ipc/persian.ts`, `src/lib/ipc/rialToman.ts`, `src/lib/mock/handlers.ts`, `src/components/settings/ModuleTogglesSection.tsx`, `src/lib/ipc/structArgs.test.ts`, `src/components/settings/ModuleTogglesSection.test.tsx`, `src/lib/ipc/document_numbering.test.ts`
- Related decisions: D-124
- Related lessons: L-037
- Implementation commit: `cdd1f41`
- External: none; Tauri error text and Rust signatures are local evidence.

## D-127: Release v0.1.3 with the S-176 struct-envelope fix; keep v0.1.2/v0.1.1 history

- **Date:** 2027-01-01
- **Session:** S-177
- **Status:** accepted
- **Supersedes:** —
- **Deciders:** user
- **Tags:** build | github | windows | release | tauri | frontend

**Context**
S-176 fixed the `set_profile_modules` missing `input` envelope and audited/fixed the related struct-param commands. `v0.1.2` predates that fix, and the user explicitly asked for another release version. `v0.1.3` is the next sequential version.

**Options considered**

1. **Do not release until the pre-existing verification debt is fixed** — rejected: the user explicitly requested a release, and the S-176 fix passed targeted/full-suite comparison, CI build, and smoke; fixing unrelated debt is a separate session.
2. **Bump to `0.1.3`, tag, build/smoke via the existing workflows, and publish** — chosen: ships the fix with a distinct version, preserves `v0.1.2`/`v0.1.1` history, and reuses the verified release process.
3. **Overwrite `v0.1.2` assets/tag** — rejected: rewrites a public release and leaves a stale version/source mapping; `v0.1.3` is the clean replacement/latest.

**Decision**
Bump `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` to `0.1.3`; commit `c6f8c20`; push `main`; create/push annotated tag `v0.1.3`; run the existing Windows build/smoke workflows; publish a non-draft release; verify asset URLs/SHA-256; update release notes and records. Keep `v0.1.2`/`v0.1.1` as history. No signing/auto-updater/workflow/dependency/backend/migration changes.

**Consequences**

- Positive: the S-176 fix ships in `v0.1.3`; `/releases/latest` and README links resolve to it; release history is intact; CI/smoke gates are reused.
- Negative: users must manually download/install `v0.1.3` (no auto-updater); `v0.1.2`/`v0.1.1` remain downloadable; installer remains unsigned; local `verify:full` remains red from pre-existing debt.
- Follow-up: manual GUI retest of module toggling in installed `v0.1.3`; if a new defect is found, a patch release is a separate decision.

**Do not revisit unless**
The user requires overwriting/deleting `v0.1.2`/`v0.1.1`, code signing/auto-updating becomes in scope, or CI/smoke reveals a build defect requiring a patch release.

**References**

- Files touched: `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md`
- Related decisions: D-126
- Build/tag: commit `c6f8c20`, tag `v0.1.3`
- CI/smoke: `build-windows.yml` run `53185298812` (success); `smoke-test-windows.yml` run `53186506659` (success)
- Release: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.3
- Assets: `SHAHRASP_0.1.3_x64-setup.exe` 7,245,649 bytes, SHA-256 `10fe46d952bc0d2ab7ac0dc1d1deed82f24676ad3984db6e75de7db2efea7385`; `SHAHRASP_0.1.3_x64_en-US.msi` 8,925,184 bytes, SHA-256 `69639c387a37b2d0d9b27af8d8bba9635fcb48549a577d5aa052ce54c2318e90`
- External: https://github.com/S1NAPANAHI/ShahraspACC/releases/tag/v0.1.3
