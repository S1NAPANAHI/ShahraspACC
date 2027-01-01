# GAPS.md — Gap Analysis Protocol

> **Purpose:** Vibe coders (and agents) follow prompts and plans blindly and miss things a
> professional would not. This file makes the agent the safety net: it must actively
> surface missing requirements, risks, and professional concerns, never silently fill them.
>
> **Read by:** the agent in Phase 1 (Recon) and Phase 2 (Plan). Enforced by the
> `gap-analysis` skill. Referenced by `AGENTS.md` §0 and `CONVENTIONS.md` §16/§17.

---

## 1. When it fires

- **Every Recon (Phase 1)** — append a `## Gap Analysis` block to `sessions/RECON.md`.
- **Every Plan (Phase 2)** — echo the gaps and any new ones in the plan posted in chat.
- **High-severity unresolved gaps block the plan gate** until the human decides.

Skipping gap analysis on a session is a session violation (`AGENTS.md` §2, §10).

---

## 2. Gap categories (the checklist)

The agent must actively scan for gaps in these categories. "Not mentioned in the prompt"
is itself a gap — surface it.

### 2.1 Accounting correctness

- Double-entry balance invariant (debits == credits) enforced and tested.
- Money is integer minor units; currency + exponent tracked (`LESSONS.md` L-001).
- Rounding rules defined per currency and per tax computation.
- Posted entries are immutable; corrections are reversing entries.
- Trial balance always balances.

### 2.2 Compliance & legal

- Target tax jurisdiction (VAT/GST/sales tax) named and its rules encoded.
- E-invoicing mandates (if any) for the jurisdiction.
- Record-retention requirements.
- PII handling; data residency (local only here).

### 2.3 Data integrity & recovery

- Backup/restore (single-file copy) tested.
- Corruption recovery (WAL, integrity check).
- Forward-only, versioned migrations; rollback plan.
- Concurrency (single writer) handled.
- File permission / access on shared machines.

### 2.4 Security

- Encryption at rest (open gap unless decided).
- No secrets in repo; `.env.example` if any.
- Parameterized SQL only.
- Capability gating in Tauri.

### 2.5 Non-functional

- Performance budget (max transactions, startup time).
- Accessibility (keyboard, screen reader for money input).
- Localization (currency formatting, decimal separators, date formats).
- Dataset-size limits and pagination.

### 2.6 Scope realism

- "All features in v1" is a smell — propose phasing (`LESSONS.md` L-002).
- Each feature has a measurable acceptance criterion.

### 2.7 Build posture

- Is there an established crate for this? (D-006, Web Research Protocol R1.)

---

## 3. Output format

Append to `RECON.md` (and echo in the Phase-2 plan):

```markdown
## Gap Analysis

| #   | Gap | Category | Severity        | Why it matters | Recommendation | Needs human decision? |
| --- | --- | -------- | --------------- | -------------- | -------------- | --------------------- |
| 1   | …   | …        | high/medium/low | …              | …              | yes/no                |
```

Each gap must be specific and actionable. Vague gaps ("might be a problem") are not
acceptable — name the concrete missing thing.

---

## 4. Rule

- **Do not silently fill a gap with a guess.** Surface it and ask.
- **High-severity unresolved gaps block the plan gate.**
- **A gap that the human waives** is recorded as waived (with the waiver reason) in
  `DECISIONS.md` or `RECON.md`, so it is not re-raised blindly every session.
