# docs/BACKEND_DATA_PIPELINES.md — Backend / Data Pipelines Mind Map

> **Last updated:** 2026-12-27 · session S-141 · commit `bb45e76`
>
> Single source of truth for what backend modules exist vs. are missing, the SQLite
> schema and foreign-key relationships, and how data flows between modules. Loaded at
> every session start via `AGENTS.md` §1 (read order: MAP.md → this file → DECISIONS.md).
> Complements `docs/MAP.md` (code-structure view) with a data-flow view.

## Purpose

Show, in one place: (1) which backend modules exist vs. are missing, (2) the database
schema and FK relationships, (3) each module's inputs → process → outputs, (4) how
invoice data flows to contacts, journal entries, accounts, and products, and (5) the
gap register. Distinguishes **MOCK mode (works)** from **REAL mode (missing/broken)**.

## Scope

**In scope:** all frontend + backend modules, all 25 migrations, the six key data
pipelines, the gap register, the load-every-session mechanism.

**Out of scope:** source code changes, new dependencies, Rust/TS implementation details
beyond command names and migration numbers, UI/UX design, reports beyond trial balance.

## Cross-references

- `docs/MAP.md` §L1 (module registry), §L3 (data model)
- `docs/ROADMAP.md` (phase statuses, gap tracking, next slices)
- `docs/DECISIONS.md` D-071 (invoice numbering/lifecycle), D-072 (AR balance source),
  D-073 (backend-computed totals), D-081–D-084 (this session's decisions)
- `src/lib/mock/fixtures.ts` (the static dataset, dev only)
- `src-tauri/src/commands/mod.rs` (command modules)
- `src-tauri/migrations/001..025` (schema)

## Change log

| Date       | Session | Sections changed                                                                           | Why                                                                                                                                                                                                                                                                            |
| ---------- | ------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-23 | S-095   | All (new file)                                                                             | Backend/data-pipelines mind map per plan `.kilo/plans/1798048959849-backend-data-pipelines-mindmap.md`                                                                                                                                                                         |
| 2026-12-25 | S-119   | Header, schema map (L3), gap register                                                      | Added `fiscal_periods` table to schema map; marked G-FISCAL gap resolved (S-119 implemented period state machine + posting guard); journal entry generation deferred                                                                                                           |
| 2026-12-25 | S-122   | Header, schema map (L3)                                                                    | Added `document_number_sequences` table to schema map; S-122 document numbering backend complete                                                                                                                                                                               |
| 2026-12-25 | S-123   | Header, scope, cross-references, module inventory (Documents), schema map (L3), change log | Wired `document_number_sequences` allocation into `create_document` (document_type "document", current UTC date); migration 023 adds nullable `documents.number` + unique index; repo insert binds number, update leaves it unchanged, update carries `existing.number`; D-101 |
| 2026-12-25 | S-126   | Header, change log                                                                         | NumberingSection extended with digits/prefix/manual-override inputs; decision: no date column, keep UTC date; D-104                                                                                                                                                            |
| 2026-12-26 | S-127   | Header, change log                                                                         | NumberingSection extended with reset-policy selector (never/yearly/monthly) + preview row; reset policies selectable in settings UI; no schema change, no backend change; manual override on document create still deferred                                                    |
| 2026-12-26 | S-128   | Header, change log                                                                         | Manual override on document create wired (DocumentsPage + application/document.rs + mock handlers + types); no schema change; document numbering feature now complete                                                                                                          |
| 2026-12-26 | S-129   | Header, §A accounts row, change log                                                        | Accounts write commands + COA tree UI shipped; accounts row corrected to reflect create/update/delete now exist (previously only list)                                                                                                                                         |
| 2026-12-27 | S-142   | Header, change log                                                                         | Duplicate-profile recovery + login coverage: stable username per form attempt, duplicate recovery via `listProfiles`, `verify_login_inner` extraction + login test; no new migration/command/dependency |
| 2026-12-27 | S-145   | §A cheques row, §B cheques table, change log                                               | Cheques module added (migration 024, domain/application/infrastructure/commands/ports, frontend CRUD + mock) |
| 2026-12-27 | S-146   | Header, change log                                                                         | AR/AP Aging wired end-to-end (GL-based FIFO v1) under `get_ar_ap_aging(as_of)`; route `/ar-ap-aging`, sidebar/palette/dev mock; invoice-level due-date aging deferred per D-113 |
| 2026-12-27 | S-147   | Header, change log                                                                         | Account pages merged (list/detail/editor), dead `viewStore` removed, aging bugs fixed — close |
| 2026-12-28 | S-151   | Header, change log                                                                         | Financial Periods RTL layout/Bidi/styling fix — close |
| 2026-12-30 | S-152   | Header, change log                                                                         | Settings page title removal + RTL/visual polish + single-scroll fixes — close |
| 2026-12-31 | S-153   | Header, change log                                                                         | Data and System tab redesign (About, Backup/Restore, Notifications, Sync, UsersSection); close commit pending |

---

## A. Module inventory

Every module, whether backend/frontend exists, IPC command status, migration status,
and whether data is static-mock or real-DB. **MOCK = works in dev only; REAL =
server-backed SQLite.**

| Module          | Frontend                                           | Backend (Rust)              | IPC commands                                                      | Migration            | Data source                      | Mode                  |
| --------------- | -------------------------------------------------- | --------------------------- | ----------------------------------------------------------------- | -------------------- | -------------------------------- | --------------------- |
| Accounts        | ✅ `ChartOfAccountsPage` + shell (tree UI)         | ✅ `commands/accounts.rs`   | list/create/update/delete accounts                                | 001 (initial schema) | SQLite                           | REAL                  |
| Journal Entries | ✅ `Entries.tsx`, `NewEntry`                       | ✅ `commands/journal.rs`    | post entry, post draft, reverse                                   | 001 (lines)          | SQLite                           | REAL                  |
| Invoices        | ✅ invoice list + editor                           | ✅ `commands/invoice.rs`    | create/list/get/update/delete, allocate payment                   | 012                  | SQLite (+mock)                   | REAL (+mock)          |
| Expenses        | ✅ expense list + editor                           | ✅ `commands/expense.rs`    | CRUD + attach_receipt                                             | 006                  | SQLite                           | REAL                  |
| Cheques         | ✅ ChequeListPage + ChequeEditorPage + Sidebar nav | ✅ commands/cheque.rs       | list_cheques/get_cheque/create_cheque/update_cheque/delete_cheque | 024                  | SQLite                           | REAL                  |
| FX              | —                                                  | ✅ `commands/fx.rs`         | upsert/get/convert rates                                          | 002, 003, 004        | SQLite                           | REAL                  |
| Documents       | ✅ `DocumentsPage`                                 | ✅ `commands/document.rs`   | CRUD + auto-number on create + download/delete                    | 013, 023             | SQLite (base64)                  | REAL                  |
| Settings        | ✅ `/profile` settings                             | ✅ `commands/settings.rs`   | get/set setting                                                   | 011                  | SQLite                           | REAL                  |
| Onboarding      | ✅ onboarding screens                              | ✅ `commands/onboarding.rs` | login/create/profile/password                                     | 007–010, 025         | SQLite                           | REAL                  |
| Contacts        | ✅ contact list/editor/detail                      | ✅ `domain/contact.rs`, `application/contact.rs`, `infrastructure/contact_repo.rs`, `commands/contact.rs` | `src/lib/ipc/contact.ts` (real)                           | 014, 015             | SQLite (server-backed) | REAL |
| Products        | ✅ product list/editor                             | ✅ `domain/product.rs`, `application/product.rs`, `infrastructure/product_repo.rs`, `commands/product.rs` | `src/lib/ipc/product.ts` (real)                           | 016, 017             | SQLite (server-backed) | REAL |

**Command modules that exist** (`src-tauri/src/commands/`, incl. the `mod.rs` registry — 19 files):
`accounts`, `cheque`, `contact`, `document`, `expense`, `fiscal_period`, `fx`, `invoice`,
`journal`, `onboarding`, `payment_method`, `product`, `profile`, `reports`, `settings`,
`document_numbering`, `persian_normalization`, `rial_toman`, plus `mod.rs` (the registry).
No command modules are missing.

## B. Database schema map (L3)

Twenty-five forward-only migrations (`001`–`025`); never edit an applied migration.

| Table                                                                          | Owning module      | Migration    | Key columns                                                                                                                                                          | PK / FK                                                                                                    |
| ------------------------------------------------------------------------------ | ------------------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `accounts`                                                                     | accounts           | 001          | id, code, name, account_type, currency, minor_unit_exponent, parent_id                                                                                               | PK id                                                                                                      |
| `journal_entries`                                                              | journal            | 001          | id, date, description, reference, status, created_at, updated_at                                                                                                     | PK id                                                                                                      |
| `journal_lines`                                                                | journal            | 001, 004     | id, entry_id, account_id, currency, debit_minor, credit_minor, functional_amount_minor, functional_currency, functional_rate_micro                                   | PK id; FK entry_id                                                                                         |
| `currencies`                                                                   | fx                 | 003          | code, exponent, name                                                                                                                                                 | PK code                                                                                                    |
| `exchange_rates`                                                               | fx                 | 002          | from_currency, to_currency, rate_micro                                                                                                                               | —                                                                                                          |
| `expenses`                                                                     | expense            | 006          | id, date, category, description, amount_minor, currency, tax_minor, account_id, status, receipt_url                                                                  | PK id; FK account_id (declarative, not runtime-enforced, D-026)                                            |
| `documents`                                                                    | document           | 013, 023     | id, title, description, data_url, mime, size, number (nullable TEXT, unique index; S-123)                                                                            | PK id                                                                                                      |
| `invoices`                                                                     | invoice            | 012, 015     | id, number, buyer_id (TEXT, **FK → contacts(id)**, declarative per D-026, nullable), status, subtotal/discount/tax/net/total/paid/due, created_at                    | PK id; index on buyer_id                                                                                   |
| `invoice_lines`                                                                | invoice            | 012, 017     | id, invoice_id, description, quantity, unit_price_minor, tax_rate, discount_rate, line_total_minor, currency, product_id (nullable FK → products(id), indexed)       | PK id; FK invoice_id (ON DELETE CASCADE); FK product_id (declarative)                                      |
| `invoice_counters`                                                             | invoice            | 012          | id, last_value                                                                                                                                                       | PK id (check id=1)                                                                                         |
| `onboarding_sessions`, `users`, `workspaces`, `licenses`, `onboarding_profile` | onboarding         | 007–010, 025 | profile/password/security-answers; 025 adds `users.failed_login_count`/`users.lockout_until` and a `password_reset_tokens` table (Argon2-hashed, single-use, 15-min) | —                                                                                                          |
| `settings`                                                                     | settings           | 011          | key, value, profile_id (FK users(id))                                                                                                                                | PK (key, profile_id)                                                                                       |
| `repair_log`                                                                   | invoice (repair)   | 018          | id, invoice_id, invoice_number, action, reason, entry_id, backup_path, created_at                                                                                    | PK id; index on (invoice_id, created_at); no FK on invoice_id                                              |
| `fiscal_periods`                                                               | fiscal periods     | 020          | id, profile_id, start_date, end_date, status (open/closed/locked), is_current, closed_at, closed_reason, created_at, updated_at                                      | PK id; indexes on (profile_id, status) and (start_date, end_date)                                          |
| `payment_methods`                                                              | payment methods    | 021          | id, profile_id, name, method_type, is_active, is_default, created_at, updated_at | PK id; indexes on (profile_id, method_type) and (profile_id, is_default); profile_id scopes the row to the active profile (declarative — there is no `profiles` table; profiles are `users`/`workspaces`) |
| `cheques`                                                                      | cheques            | 024          | id, cheque_number, direction, party, bank, account_number, amount_minor INTEGER, currency, issue_date, due_date, status, description, created_at/updated_at          | PK id; CHECK direction/status; indexes on status/issue_date/direction                                      |
| `document_number_sequences`                                                    | document numbering | 022          | id, document_type, period_key, pattern, last_value, prefix, digits, reset_policy, is_active, manual_override_allowed, created_at, updated_at                         | PK id; unique index on (document_type, period_key); CHECK reset_policy IN never/yearly/monthly, digits > 0 |

**Present:** `products` in migration 016 (S-098); `contacts` in migration 014 (S-096); `invoice.buyer_id` FK → `contacts(id)` via migration 015 (S-097, declarative, D-026); `invoice_lines.product_id` FK → `products(id)` via migration 017 (S-107); `document_number_sequences` from 022 (S-122); `documents.number` from 023 (S-123). Gap G2 closed.

Money is stored as INTEGER minor units + currency + exponent (L-001); never floating
point. Journal entries enforce per-currency debit==credit (D-012).

## C. Data pipeline map (the mind map core)

For each module: inputs → process → outputs.

### 1. Contacts → Invoices

- **Inputs:** buyer selected from contact list; contact's `receivable_balance_minor` /
  `payable_balance_minor` (stored per contact; D-072 treats the receivable balance as
  an editable previous-balance source, not a true AR ledger).
- **Process:** invoice created with `buyer_id` + buyer fields; posting creates the
  journal entry (see pipeline 2). Contact balances are not automatically adjusted.
- **Outputs:** invoice row; journal entry (partial per pipeline 2); no automatic
  contact balance update (D-072).
- **Status:** Contacts backend landed (S-096: `contacts` table 014 + contact
  domain/repo/commands); `invoice.buyer_id` now FK → `contacts(id)` (S-097, migration
  015). Frontend repointed to real commands (S-098/S-099); the dev mock remains
  default-on in DEV only.

### 2. Invoices → Journal Entries

- **Inputs:** a draft invoice (status `draft`), its lines and totals, products,
  accounts, and FX rates.
- **Process:** totals are server-computed from lines (D-073, rounding parity). G5
  (`application/posting.rs` + `infrastructure/posting_repo.rs`) posts in one SQLite
  transaction: a conditional `draft → sent` invoice update plus one posted journal
  entry. Revenue follows each line's product `income_account_id` (fallback 4110/4120)
  for `line_total_minor` (tax included); freight is added to the first revenue account.
  Goods lines also debit COGS (product `expense_account_id` or 5110) and credit 1310
  inventory for `round(quantity × purchase_price_minor)`; services have no COGS.
  AR 1210 is debited for `net_invoice_minor` (prior balance excluded); cash 1110 is
  debited / AR credited for `amount_paid_minor` (which includes the advance per D-073).
  The entry is balanced per currency, posted, and committed with the invoice update;
  any failure rolls back both. Non-IRR accounts/invoices are rejected unless every
  used account matches the invoice currency; `build_entry` handles IRR as rate 1.0 and
  converts non-IRR lines with the FX resolver to IRR functional amounts (D-090).
- **Outputs:** invoice row (status `sent`, server-authoritative totals); one posted
  journal entry with per-line functional amounts; no partial writes.
- **Status:** REAL and atomic (`commands/invoice.rs::post_invoice` now calls the G5
  use case; migrations 012/017; D-071/D-073/D-088; 6 SQL integration tests for
  success/rollback/double-post/missing accounts/FX). S-107's partial behavior is
  replaced. Existing `Sent`/`Paid` invoices with orphan draft entries are a G4
  repair item (not auto-reposted); S-113/D-091 added a read-only repair inventory
  command `invoice_repair_inventory` that classifies them without writing, and
  S-114/D-092 opt-in repair writes cover `Sent` and `Paid` invoices
  (backup-first, idempotent, missing/exact-draft only; mismatches/multiple entries/
  unreconstructable skipped for manual review).

### 3. Products → Invoices

- **Inputs:** product selected on an invoice line; product's `income_account_id`
  (revenue) and `expense_account_id` (COGS).
- **Process:** line carries `product_id`; invoice totals are computed server-side.
  On G5 posting, each line uses that product's `income_account_id` for revenue
  (fallback 4110/4120) and, for goods, `expense_account_id` for COGS (fallback 5110)
  with a 1310 inventory credit; services produce no COGS. Missing/dangling products
  or accounts abort the atomic transaction without posting.
- **Outputs:** invoice line referencing the product; AR/revenue/COGS/inventory journal
  lines committed atomically with the invoice status change. Full per-line revenue/COGS
  and payment-aware mapping is implemented by S-112/G5; only the historical-repair
  path (G4) and mixed-currency postings remain deferred.
- **Status:** Products backend REAL since S-098 (migration 016 + domain/application/
  infrastructure/commands, wired in `lib.rs`). `invoice_lines.product_id` was added
  in migration 017 (S-107) and is persisted/returned; the S-111 picker maps it.
  S-112/G5 uses it for per-line accounts and COGS; `post_invoice` no longer uses only
  the first product.

### 4. Expenses → Accounts

- **Inputs:** expense record (date, category, amount, currency, account_id, receipt).
- **Process:** posted expense debits the expense account and credits cash/bank; creates
  journal entry; receipt stored as base64 data URL.
- **Outputs:** expense row; journal entry; account balance movement.
- **Status:** REAL (`commands/expense.rs`, migration 006, `account_id` FK declarative
  D-026).

### 5. Journal Entries → Accounts

- **Inputs:** every journal line references an account (`account_id`).
- **Process:** entry must balance per currency (debits == credits); account balance
  derived from the sum of its lines (posted only).
- **Outputs:** posted journal entry; per-account balances feeding trial balance.
- **Status:** REAL (`commands/journal.rs`, migration 001 + 004 functional amount).

### 6. FX → All multi-currency modules

- **Inputs:** exchange rates (`rate_micro`, scaled integer), currency registry
  (code → exponent).
- **Process:** per-line `functional_amount_minor` snapshot; base-currency conversion for
  reports; half-even rounding, round once.
- **Outputs:** converted amounts on journal lines; base-currency report rows.
- **Status:** REAL (`commands/fx.rs`, migrations 002/003/004, D-021/D-022).

## D. Gap register

| #   | Gap                                                                                                                                                                                                                                                                   | Module             | Severity | Impact                                                                                     | Recommendation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | -------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G1  | **Resolved** — Contacts now have a backend table, domain/application/infrastructure/commands, and migrations 014/015; `src/lib/ipc/contact.ts` is wired to real commands; the dev mock remains DEV-only                                                                                                                     | contacts           | high     | Contacts↔invoices↔journal pipeline cannot be server-backed                                 | **Resolved S-096:** migration 014 + contact domain/application/infrastructure/commands/`ContactRepository` port; wired into `lib.rs`; frontend repointed to real commands (S-098/S-099).                                                                                                                                                                                                                                                                                                                                                       |
| G2  | **Resolved** — `invoice.buyer_id` now has a declarative FK → `contacts(id)` via migration 015 (S-097, D-026)                                                                                                                                                                           | invoices           | high     | Referential-integrity lie: buyer column references a non-existent contacts table           | **Resolved S-097:** migration 015 recreates `invoices` with `buyer_id TEXT REFERENCES contacts(id)` (declarative, D-026)                                                                                                                                                                                                                                                                                                                                                                                                                       |
| G3  | **Resolved** — Products now have frontend IPC + types, backend commands/migration, and real SQLite wiring (migrations 016/017, S-098/S-107); mock-only DEV fallback removed                                                                                                                                                                                | products           | medium   | Product→invoice (`income_account_id`/`expense_account_id`) mapping cannot be server-backed | **Resolved S-098:** migration 016 + product backend module (domain/application/infrastructure/commands); wired into lib.rs. **Resolved S-112:** G5 uses per-line product revenue/COGS accounts; see G5.                                                                                                                                                                                                                                                                                                                                        |
| G4  | **Resolved** — Contacts/products are server-backed REAL; the mock registry remains DEV-only with no production dependency                                                                                                                                                                                                         | contacts, products | medium   | Dev works; real mode fails for these two modules                                           | **Resolved S-098/S-099:** contacts and products use real commands/SQLite; the dev mock registry remains default-on in DEV only. Keep mock dev-only; no prod dependency.                                                                                                                                                                                                                                                                                                                                                                        |
| G5  | `post_invoice` was partial: posted only `net_invoice_minor`, used the first product's income account/4110, hardcoded AR 1210, had no COGS/expense mapping, ignored prior balance/advance/payments, and updated status before inserting the journal entry (not atomic) | invoices/journal   | high     | Partial revenue/AR recognition; full product→journal and payment-aware posting missing     | **Resolved S-112:** `application/posting.rs` + `infrastructure/posting_repo.rs` + `InvoicePostingRepository` port; one transaction (conditional draft→sent + posted entry insert); per-line revenue/COGS, 1310 inventory, 1110 cash/1210 AR, tax/freight in revenue, prior balance excluded, advance/payment offset via `amount_paid_minor`, 4110/4120/5110 fallbacks, services no COGS, single-currency with IRR rate 1.0 and non-IRR FX; 6 SQL integration tests (success/rollback/double-post/missing account/COGS fallback/GBP→IRR); D-090 |

| G-FISCAL | Fiscal year / period closing not implemented: no `fiscal_periods` table, no period state machine, no posting lock; `fiscal:year_start` setting exists but unused | fiscal periods | P0 | Users cannot open/close fiscal periods or guard posting by period state | **Resolved S-119:** migration 020 (`fiscal_periods` table, open/closed/locked state machine, half-open date ranges); `FiscalPeriod` domain + validation; open/close/reopen/get_current/get_all/is_date_allowed use cases; `FiscalPeriodRepository` port + `SqliteFiscalPeriodRepo`; six Tauri commands; `is_date_allowed` **wired into `post_journal_entry`/`post_journal_draft`/`post_journal_drafts`** — posting into a closed period is rejected server-side with `InvalidInput` (S-135); `profile_id` threaded from frontend (`useProfileStore`) into all three commands; mock `journalHandlers.ts` mirrors the guard; reverse journal-entry guard deferred; journal entry generation deferred per mission scope; onboarding auto-creates fiscal period on workspace creation (S-131) |

### Deferred follow-ups after G5

- **G4 repair:** existing `Sent`/`Paid` invoices with missing/draft entries now have an
  explicit opt-in repair path with backup; G5 does not auto-repost or delete historical
  rows. S-113/D-091 added the read-only repair inventory command
  (`invoice_repair_inventory`); S-114/D-092 added opt-in repair writes
  (`invoice_repair`) covering `Sent` and `Paid` — missing entries get a posted entry,
  exact drafts are marked posted, mismatches/multiple entries/unreconstructable are
  skipped for manual review. S-115/D-093 added a durable `repair_log` audit table
  (migration 018) recording every repair action (created/marked/no_op/skipped) for
  accountability. Still deferred: correcting/reversing entries for mismatches, scope
  beyond `Sent`/`Paid` (orphan/reversed entries not linked to a Sent/Paid invoice),
  repair-log read command/UI.
- **G7/G9:** output VAT account split and true multi-currency postings. G5 posts only
  when every used account matches the invoice currency; non-IRR invoices/accounts use
  the FX resolver for IRR functional amounts (tested GBP→IRR) but mixed-account
  currency is rejected rather than silently misposted.
- **G10 costing:** COGS is `round(quantity × purchase_price_minor)` per line; unit
  conversion, freight allocation, and purchase-price vs invoice-line costing remain
  explicit assumptions (no rounding/invoice-total changes).
- **Mixed-account currency:** rejected with a clear error; do not "fix" by dropping
  the check without a multi-currency posting design.

- **Persian normalization (S-116):** pure library-only backend service
  (`domain/persian_normalizer.rs`, `application/persian_normalization.rs`); no
  database schema, no pipeline input/output — **N/A** for backend data pipelines; Tauri command normalize_persian + IPC wrapper src/lib/ipc/persian.ts added (S-131).
- **Rial/Toman canonical storage (S-117):** pure library-only conversion service
  (`domain/rial_toman.rs`, `application/rial_toman.rs`); no database schema, no
  pipeline input/output — **N/A** for backend data pipelines; Tauri commands rial_to_toman/toman_to_rial + IPC wrapper src/lib/ipc/rialToman.ts added (S-131).

## E. Load-every-session mechanism

This file is added to the mandatory session read order in `AGENTS.md` §1, **after**
`docs/MAP.md` and **before** `docs/DECISIONS.md`. It is the companion to `MAP.md`:
MAP.md maps code structure; this file maps backend data and pipelines.

## Decisions made this session

- D-081: Mind map placed after MAP.md (before DECISIONS.md) in AGENTS.md §1 read order.
- D-082: Markdown tables (+ optional Mermaid pipeline flow) for visualization.
- D-083: Contacts/products backend work placed under Phase 2 (Core Accounting
  Completeness) — they block invoice→contact→journal integration.
- D-084: Add a new `contacts` migration (`014`) — contacts currently have no backend
  table at all. See `docs/DECISIONS.md`.
