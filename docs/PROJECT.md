# PROJECT.md — Goals, Non-Goals, and Constraints

> This file defines the project's boundaries. When the agent is unsure whether
> something is in scope, this file is the tiebreaker. It changes rarely and
> deliberately.
>
> Fill every section. If a section does not apply, write "N/A — because …" rather
> than deleting it. An empty section is a gap the agent will fill with a guess.

---

## 1. One-line description

> Ledger is a Windows-native, single-user, local-only desktop application for
> double-entry bookkeeping and accounting that stores all data in an embedded
> SQLite file on the user's own machine.

---

## 2. Mission

- **Problem:** Small businesses, freelancers, and individuals need real double-entry
  accounting without renting a cloud SaaS, exposing their financial data to a third
  party, or depending on an internet connection.
- **Audience:** A single owner-operator (or their bookkeeper) running their own books
  on a Windows PC.
- **Value:** A fast, private, offline-capable native app that owns its data, with
  correct accounting invariants and an audit trail — at zero recurring cost.

---

## 3. Non-goals (this section is mandatory)

Things this project will **never** do, or will not do **in this phase**. Every entry
is a promise to the agent not to build it, and a promise to yourself not to relitigate
it.

- ❌ **Web app / browser-served UI** — this is a native desktop app only — revisit never.
- ❌ **Server / backend service** — no server process, no HTTP API, no daemon — revisit never.
- ❌ **Multi-user / login / permissions** — single user per install, no auth **between profiles**. Multiple local profiles are supported on one machine (profile picker switches workspace context; click-based switching with no authentication between profiles — see D-034, which supersedes D-005). No network auth, no permissions system — revisit when a second persona (e.g. accountant read-only access) is explicitly required.
- ❌ **Cloud sync / multi-device** — data stays on one local SQLite file — revisit when
  users ask for cross-device access.
- ❌ **Native mobile app (iOS/Android)** — Windows desktop only for v1 — revisit never for v1.
- ❌ **Real-time collaboration** — single writer, local — revisit never for v1.

> If the agent proposes something in this list, it must stop and ask. If it is unclear
> whether a proposal falls under a non-goal, it must ask before building.

---

## 4. Users and personas

| Persona                        | Description                                                          | Top job                                                                                 |
| ------------------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Owner-operator (primary)       | A solo business owner or freelancer doing their own books            | Record income/expenses and know the business's financial position without an accountant |
| Bookkeeper (secondary, future) | An external accountant who may need to review or take over the books | Import, review, and correct entries; export for tax filing                              |

There is **one primary persona in v1** (owner-operator). The bookkeeper persona is a
future consideration, not a v1 driver.

---

## 5. Stack

| Layer                      | Choice                                                                                                            | Why                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Language (backend)         | Rust (stable)                                                                                                     | Memory safety, single static binary, strong correctness guarantees |
| Framework                  | Tauri 2                                                                                                           | Native Windows app, small bundle, no Electron, no server           |
| UI                         | Webview (framework chosen in S-001: React/Svelte/Vue — TBD)                                                       | Rich UI without shipping a browser; decided and recorded in S-001  |
| Database                   | SQLite (embedded, single-file)                                                                                    | ACID, zero-admin, portable, ideal for double-entry                 |
| DB access                  | `sqlx` (async + migrations) or `rusqlite` — decided in S-001                                                      | Mature, parameterized queries, migration support                   |
| Accounting core            | Prefer existing crate (`doubleentry`, or `rustledger` if plaintext) — see MAP/DECISIONS                           | Do not build a ledger engine from scratch                          |
| Auth                       | Local profile password only (Argon2, offline security-question recovery — D-035); no network auth, no permissions | See non-goals, D-034/D-035                                         |
| Hosting                    | None (local desktop)                                                                                              | See non-goals                                                      |
| Package manager (frontend) | pnpm                                                                                                              | Fast, disk-efficient                                               |
| Runtime                    | WebView2 (bundled by Tauri on Windows)                                                                            | Native Windows runtime                                             |

**Locked stack rules:**

- Do not introduce a new framework, ORM, or state library without an approved
  `DECISIONS.md` entry.
- Do not add a dependency for something the standard library or an existing dependency
  already does. **Search first** (crates.io / GitHub), record in RECON, then decide.
- Prefer the boring, well-documented option over the novel one.
- Prefer an established crate over custom code for any non-trivial domain logic.

---

## 6. Entry points

| Concern                | Path                              | Notes                              |
| ---------------------- | --------------------------------- | ---------------------------------- |
| App entry (Rust)       | `src-tauri/src/lib.rs`            | Tauri builder, plugin registration |
| Frontend entry         | `src/main.*` (TBD in S-001)       | Webview root                       |
| DB schema / migrations | `src-tauri/migrations/` (TBD)     | Forward-only, versioned            |
| Env config             | N/A — local app, no secrets in v1 | Revisit if integrations added      |
| Dev server             | `npm run tauri dev`               |                                    |
| Verify                 | `npm run verify:full`             |                                    |

---

## 7. External integrations

| Service    | Purpose | Auth model | Failure mode |
| ---------- | ------- | ---------- | ------------ |
| None in v1 | —       | —          | —            |

If a service is on this list, the agent may call it. If it is not, the agent must ask
before adding one. (Bank feeds, payment processors, tax APIs are all OUT of v1 scope.)

---

## 8. Environments

| Env     | Purpose                                      | URL | Deploy trigger         |
| ------- | -------------------------------------------- | --- | ---------------------- |
| local   | dev on the developer's Windows machine       | N/A | —                      |
| release | signed installer (.msi / .exe) for end users | N/A | Manual, human-approved |

**Environment rules:**

- Never commit secrets. (No secrets exist in v1; if that changes, document keys in `.env.example`.)
- No agent action may produce or publish a release build without explicit human approval.

---

## 9. Constraints

### Technical

- OS target: Windows 10/11 (x64) primary; cross-platform is a bonus, not a v1 requirement.
- Performance budget: N/A until measured — set in S-001 after first build.
- Accessibility target: keyboard-operable, numeric-friendly input; WCAG where feasible.
- Data residency: local disk only; the SQLite file is the single source of truth.
- Money representation: **integer minor units only** (never floating point).

### Business

- Launch date / phase: pre-MVP (setup).
- Budget for third-party services: none in v1.
- Support commitments: N/A (self-hosted, single user).

### Legal / compliance

- Licensing: **MIT OR Apache-2.0 (permissive) — decided D-032.** GPL-3.0 (`rustledger`) prohibited; `doubleentry` (MIT OR Apache-2.0) is the approved accounting crate.
- Data handling: user owns their data; app must not transmit it anywhere.
- PII / GDPR / tax: jurisdiction **TBD** — VAT/GST/sales-tax rules depend on target country (open question).

### Team

- Who owns this? The repo owner (solo).
- Review policy: the human approves every plan gate and every release.

---

## 10. Success criteria

- [ ] v1 installs and launches on Windows with no runtime setup.
- [ ] A user can record a balanced double-entry transaction and see it in the general ledger.
- [ ] A trial balance always balances (debits == credits) — invariant enforced and tested.
- [ ] All data persists in a single local SQLite file; app works fully offline.
- [ ] The books can be backed up and restored by copying one file.

These are **project-level** success criteria. They are not the same as a session's
acceptance criteria in `SESSION.md`; a session's criteria are one step toward these.

---

## 11. Current phase

**Phase:** pre-MVP (workflow setup)

---

## 12. Repository layout (short)

```
src-tauri/   Rust backend (Tauri app, DB, domain logic)
src/         Webview frontend (UI)
docs/        durable documentation (this kit)
sessions/    per-session artifacts
scripts/     tooling (architecture checks)
.kilo/       Kilo skills + commands (behaviors)
```

---

## 13. Change log

| Date       | Change                     | Reason         |
| ---------- | -------------------------- | -------------- |
| 2026-12-04 | Initial project definition | Workflow setup |
