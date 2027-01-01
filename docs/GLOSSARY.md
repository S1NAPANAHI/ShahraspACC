# GLOSSARY.md — Domain Vocabulary

> The vocabulary of this project. The agent uses this file to translate between human
> language, UI labels, code identifiers, and database columns without guessing.
>
> If a term in `SESSION.md` is not defined here, or its meaning differs from the code,
> that is a documentation gap. The agent must ask, not guess.
>
> **Last reviewed:** <YYYY-MM-DD> · session `<S-NNN>`

---

## 1. How to read this file

- **§ 2 Domain terms** — one entry per concept, alphabetical. Each entry has one
  canonical term, one definition, and a list of synonyms we **do not** use.
- **§ 3 Ubiquitous language** — the canonical word for each concept. Use this word in
  code, docs, UI, tickets, and commit messages. Synonyms in § 2 are forbidden in new
  code.
- **§ 4 Field mapping** — one row per concept showing how it appears across the stack:
  human phrase → UI label → code identifier → DB column. This is the translation table
  the agent uses during recon and implementation.
- **§ 5 Acronyms** — expand on first use in any doc. Listed here for reference.
- **§ 6 Deprecated terms** — words that were once used and must not be used again, with
  what to use instead.

---

## 2. Domain terms

> One entry per concept. Alphabetical. Never renumber, never reorder — append and insert
> as needed. Each entry is a self-contained block.

### Entry template

```markdown
### <Canonical term>

- **Definition:** <one sentence, in domain language — what it means to a user>
- **Not to be confused with:** <closest neighboring concept, or "—">
- **Code identifier:** `<identifier>` (see § 4 for full mapping)
- **Status:** active | deprecated | superseded by <term>
- **Used in:** <where it lives in the codebase — modules, tables, routes>
- **Notes:** <edge cases, historical context, or "—">
```

---

### Account

- **Definition:** A named ledger account in the chart of accounts (e.g. "Assets:Cash",
  "Expenses:Rent"). Holds a running balance of posted journal lines.
- **Not to be confused with:** _User_ (none in this app), _Customer_ (non-goal v1).
- **Code identifier:** `Account`
- **Status:** active
- **Used in:** `src-tauri/src/domain/account.rs`, `accounts` table
- **Notes:** Accounts are typed (Asset, Liability, Equity, Income, Expense). Balance
  sign convention follows account type.

### Currency

- **Definition:** A monetary currency with an ISO 4217 code and a minor-unit exponent
  (e.g. EUR has 2 minor units: cents).
- **Not to be confused with:** _Money_ (a specific amount in a currency).
- **Code identifier:** `Currency`
- **Status:** active
- **Used in:** `src-tauri/src/domain/currency.rs`, `currencies` table
- **Notes:** All amounts are stored as integer minor units (`LESSONS.md` L-001).

### Journal entry

- **Definition:** A single dated, balanced transaction: a header plus two or more
  debit/credit lines that sum to zero.
- **Not to be confused with:** _Line_ (one side of an entry).
- **Code identifier:** `JournalEntry`
- **Status:** active
- **Used in:** `src-tauri/src/domain/journal_entry.rs`, `journal_entries` table
- **Notes:** Posted entries are immutable; corrections are reversing entries.

### Line

- **Definition:** One debit or credit line on a journal entry: account, amount, side.
- **Not to be confused with:** _Journal entry_ (the whole transaction).
- **Code identifier:** `JournalLine`
- **Status:** active
- **Used in:** `src-tauri/src/domain/journal_line.rs`, `journal_lines` table
- **Notes:** Sum of debits must equal sum of credits per entry (invariant).

### Money

- **Definition:** An amount expressed in integer minor units plus a currency
  (e.g. 1234 cents EUR). Never a float.
- **Not to be confused with:** _Currency_ (the unit definition).
- **Code identifier:** `Money`
- **Status:** active
- **Used in:** `src-tauri/src/domain/money.rs`
- **Notes:** Newtype over `i64` + `Currency`. `LESSONS.md` L-001.

### Trial balance

- **Definition:** A report listing every account's balance; total debits must equal
  total credits (zero net).
- **Not to be confused with:** _Balance sheet_ (a financial statement, not a check).
- **Code identifier:** `TrialBalance`
- **Status:** active
- **Used in:** `src-tauri/src/application/trial_balance.rs`
- **Notes:** The canonical correctness check for the books.

## 3. Ubiquitous language

The **one canonical word** for each concept. Use this word everywhere: code, docs, UI
labels, tickets, commit messages, errors. The list of forbidden synonyms is in § 6.

| Concept                               | The word we use                          | Where                                    |
| ------------------------------------- | ---------------------------------------- | ---------------------------------------- |
| A paying customer                     | **Account**                              | code, docs, UI                           |
| The invoice recipient                 | **Client**                               | code, docs, UI                           |
| A request for payment                 | **Invoice**                              | code, docs, UI                           |
| A row on an invoice                   | **Line** (UI), `InvoiceLine` (code)      | UI label "Line", code type `InvoiceLine` |
| A transfer of money                   | **Payment**                              | code, docs, UI                           |
| The invoice lifecycle state           | **Status** (qualified: _Invoice Status_) | code, docs                               |
| The money amount on a line or invoice | **Amount**                               | code, docs, UI                           |

**Rule:** if the code and this table disagree, fix the code. If you cannot fix the code
this session, log it in `HANDOFF.md` § Deferred and add a note in § 6.

---

## 4. Field mapping — concept across the stack

The translation table. One row per concept, showing how the _same thing_ is named at
each layer. The agent uses this during recon and implementation to avoid the classic
failure: reading `invoice.total_cents` in the DB and writing `total` in the code and
"Total" in the UI, then wondering why the numbers disagree.

| Concept          | Human phrase                  | UI label      | Code identifier  | DB column                    | API field          |
| ---------------- | ----------------------------- | ------------- | ---------------- | ---------------------------- | ------------------ |
| Account          | "the customer's account"      | "Account"     | `Account`        | `accounts.id`                | `account_id`       |
| Client           | "the person being billed"     | "Bill to"     | `Client`         | `clients.id`                 | `client_id`        |
| Invoice amount   | "the total"                   | "Total"       | `total`          | `total_cents` (integer)      | `total_cents`      |
| Invoice number   | "the invoice number"          | "Invoice #"   | `number`         | `number` (text)              | `number`           |
| Invoice date     | "when the invoice was issued" | "Date"        | `issuedAt`       | `issued_at` (timestamptz)    | `issued_at`        |
| Line description | "what the line is for"        | "Description" | `description`    | `description`                | `description`      |
| Line quantity    | "how many"                    | "Qty"         | `quantity`       | `quantity` (integer)         | `quantity`         |
| Line unit price  | "price per unit"              | "Rate"        | `unitPriceCents` | `unit_price_cents` (integer) | `unit_price_cents` |
| Payment amount   | "how much was paid"           | "Paid"        | `amountCents`    | `amount_cents` (integer)     | `amount_cents`     |

**Rules that follow from this table:**

- **Money is always integer cents in code and DB.** Never float. Never `Decimal`.
  Format at the UI boundary only. (See `DECISIONS.md` for the decision reference.)
- **Timestamps are always `timestamptz` in the DB**, ISO-8601 UTC strings in the API,
  `Date` objects in the code. Never send raw timestamps to the UI — format at the
  boundary.
- **Field names in code and DB differ by convention only** (`camelCase` vs `snake_case`).
  Do not introduce new naming conventions. If a field name differs for a _reason_, add
  a `Notes` column and explain it.
- **API field names are `snake_case`** to match the DB and to make migrations obvious.
  If this changes, add a `DECISIONS.md` entry.

If a concept needs a row here and doesn't have one, that is a documentation gap. Add
the row in the same session the concept is introduced.

---

## 5. Acronyms

Expand on first use in any document. Listed here for reference.

| Acronym | Expansion                           | Notes                                       |
| ------- | ----------------------------------- | ------------------------------------------- |
| PDF     | Portable Document Format            | —                                           |
| RSC     | React Server Component              | Framework-level; see `docs/CONVENTIONS.md`  |
| TZ      | Timezone                            | Always UTC internally                       |
| PII     | Personally Identifiable Information | Logging rules in `docs/CONVENTIONS.md` § 12 |

---

## 6. Deprecated and forbidden terms

Words that were once used in the codebase and must not be used again. If the agent sees
one of these in a file it is about to edit, it should rename it during the change (or
log it in `HANDOFF.md` if the rename is out of scope for the current session).

| Forbidden term                 | Use instead                                         | Reason                                                                    | Since |
| ------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------- | ----- |
| `Customer`                     | `Client`                                            | "Customer" is ambiguous (Account vs Client)                               | S-006 |
| `Item`                         | `Line` (or `InvoiceLine` in code)                   | "Item" collides with cart-style concepts                                  | S-004 |
| `Charge`                       | `Payment`                                           | `Charge` is Stripe-specific; we use it only inside `integrations/stripe/` | S-002 |
| `Total` (as a code identifier) | `total` with `_cents` suffix in DB, `total` in code | Money units must be explicit                                              | S-001 |
| `Date` (as a code identifier)  | `issuedAt`, `createdAt`, etc.                       | "Date" is ambiguous about which date                                      | S-001 |
| `User.customerId`              | `User.accountId`                                    | Legacy field; removed in migration 004                                    | S-006 |

**Rule:** introducing a new forbidden term is not allowed. If you need a new word,
add it to § 2 with a definition and to § 4 with its field mapping. Do not silently use
a synonym.

---

## 7. Cross-language mapping (when applicable)

If the project is multi-language (e.g. code is English, UI is French), the canonical
domain terms stay English in code and docs; UI translations map to them here.

> Skip this section if the project is single-language.

| Canonical term | UI (French) | UI (Spanish) | Notes                                              |
| -------------- | ----------- | ------------ | -------------------------------------------------- |
| Account        | Compte      | Cuenta       | —                                                  |
| Client         | Client      | Cliente      | Same word in both; beware confusion with "account" |
| Invoice        | Facture     | Factura      | —                                                  |
| Line           | Ligne       | Línea        | —                                                  |
| Payment        | Paiement    | Pago         | —                                                  |

---

## 8. How to add or change a term

### Adding a term

1. Add an entry to § 2 in alphabetical order (do not renumber).
2. Add a row to § 3 (canonical word) and § 4 (field mapping).
3. If the term is a replacement for a deprecated one, add the deprecated term to § 6
   with the "Since" column naming this session.
4. Update `docs/MAP.md` § L1 if a module was added with this term.
5. Commit with the session ID.

### Changing a term's meaning

A term's meaning is a contract. Changing it means all callers need to change. This is a
decision, not an edit.

1. Add a `DECISIONS.md` entry explaining the change and the migration path.
2. Add a **superseded** entry: keep the old entry with `Status: superseded by <new
term>`, and add the new entry pointing back.
3. Update § 3 and § 4.
4. Update every file that used the old term in the same session — do not leave a half
   rename for the next agent.

### Deprecating a term

1. Move the entry to § 6 with a "Since" date and session.
2. Mark the § 2 entry `Status: deprecated`.
3. Update § 3 and § 4 to remove the term from the active list.
4. The deprecated term stays visible so future agents recognize it in old code and
   know what to use instead.

---

## 9. Relationship to other files

| If you are…                | This file helps by…                                       |
| -------------------------- | --------------------------------------------------------- |
| Writing recon (`RECON.md`) | Knowing what the words in `SESSION.md` actually mean      |
| Writing code               | Knowing the canonical identifier for a concept            |
| Writing a DB migration     | Knowing the canonical column name                         |
| Writing UI labels          | Knowing what the label should say                         |
| Writing a commit message   | Knowing which word to use in the description              |
| Reviewing a diff           | Catching synonyms and drift from the canonical vocabulary |
| Reading an old file        | Recognizing deprecated terms and knowing what they became |

If the code and this glossary disagree, **that is a bug**. Either fix the code or add a
`DECISIONS.md` entry and update this file. Do not leave them out of sync — the next
agent will follow whichever one it reads first, and that is a coin flip.
