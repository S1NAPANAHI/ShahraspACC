# 00 — Overview & Scope

**Project:** Persian-language accounting software for Iranian businesses
**Document series:** Product & Technical Documentation
**Status:** Draft v0.1
**Language policy:** Technical content in English. All user-facing copy in Farsi (Persian, RTL).

---

## 1. What we are building

A pre-onboarding **guided questionnaire** that sits in front of the accounting product. A visitor answers a short branching set of plain-language questions about their business. The system maps those answers to a **configuration profile** and a **recommended package tier**. The visitor then creates an account, enters their license key, and lands in a workspace that is already shaped for their business — modules on or off, defaults set, onboarding checklist populated.

The questionnaire does **not** teach accounting and does **not** ask accounting questions. It asks about business reality (what you sell, how you sell, how big you are) and translates that into product configuration.

---

## 2. Confirmed end-to-end funnel

```
Landing page
    │
    ▼
Questionnaire (Q&A, branching, ~7 questions)
    │
    ▼
Result screen  ──►  "Already have a license key?" ──┐
    │                                               │
    ▼                                               │
Sign up (phone + OTP)                               │
    │                                               │
    ▼                                               │
License key entry  ◄────────────────────────────────┘
    │
    ▼
Workspace provisioned with the derived profile
    │
    ▼
Personalized onboarding checklist
```

### State transitions

| #   | State           | Entry condition                   | Exit action                          |
| --- | --------------- | --------------------------------- | ------------------------------------ |
| 1   | `LANDING`       | New visitor                       | Start questionnaire                  |
| 2   | `IN_PROGRESS`   | Answer ≥ 1 question               | Complete all required nodes          |
| 3   | `RESULT`        | All required nodes answered       | Sign up / Activate license / Restart |
| 4   | `SIGNUP`        | Clicked “Create account”          | OTP verified → `LICENSE_ENTRY`       |
| 5   | `LICENSE_ENTRY` | Account exists, no active license | Key validated → `PROVISIONING`       |
| 6   | `PROVISIONING`  | Valid key + profile present       | Workspace ready → `APP`              |
| 7   | `APP`           | Workspace ready                   | —                                    |

### Escape hatch (important)

On `RESULT` and `LICENSE_ENTRY`, always show:

> **«قبلاً لایسنس دارید؟ همینجا فعال کنید»**

If a user enters a valid license key **without** having answered the questionnaire, they go straight to a **shortened 3-question variant** (activity type, size, Sana urgency) so the workspace is never provisioned with zero context. This is the `LICENSE_FIRST` path.

---

## 3. Why license entry belongs here

Answering the implicit question in the brief: **yes, sign-up → license key → workspace is the right order**, for three reasons.

1. **The recommendation is the sales argument.** The user should see “this is what your business needs” _before_ being asked to create an account. Asking for a phone number first kills conversion on the questionnaire.
2. **License keys are the entitlement source of truth.** The questionnaire produces a _recommendation_; the license key produces _permissions_. Never let a self-declared answer unlock a paid module. The profile is applied **only within the limits of the license tier**.
3. **Reseller reality.** Many customers arrive holding a key. Hence the escape hatch above.

### Conflict resolution rule

If the questionnaire recommends **SME** but the license key is **Light**, then:

- Provision at **Light**.
- Show a soft, non-blocking notice: «بر اساس پاسخهای شما، بستهٔ SME مناسبتر است. برای ارتقا با ما تماس بگیرید.»
- Never silently downgrade without telling the user, and never block them.

---

## 4. Design principles

1. **No accounting jargon, ever.** If a question contains a term a shopkeeper would not use in conversation, rewrite it.
2. **Every answer has a visible consequence.** The result screen must say _“because you told us X, we set up Y”_ — not just “your package is SME”.
3. **Recommendation, not verdict.** The user can override the tier at the result screen. Store both the recommended and the chosen profile.
4. **Progressive disclosure.** Landing page exposes ≤ 8 questions. Deeper configuration happens inside the app after sign-up.
5. **Never lose a partial answer.** Persist answers as they are given (anonymous session ID). A user who abandons at question 4 is still a qualified lead.
6. **Rules are config, not code.** Scoring weights and thresholds live in an editable config file, not hardcoded in components.
7. **RTL is the default**, not a theme. Layout, icons, progress indicators and number formatting are designed RTL-first.

---

## 5. Scope

### In scope — v1

- Public questionnaire with branching logic and progress indicator
- Scoring engine and tier recommendation
- Result screen with rationale, profile summary, and override
- Account creation (phone + OTP)
- License key validation and activation
- Profile persistence and provisioning hand-off (API contract)
- Personalized onboarding checklist generation
- Analytics event taxonomy
- Admin-editable rules config (JSON)

### Out of scope — v1

- The accounting application itself
- Invoicing, inventory, payroll logic
- Sana / Moadian integration (referenced as a flag only)
- Online payment gateway
- Email-based accounts (phone is primary)
- Multi-language UI, English UI
- Native mobile apps
- Deep post-signup configuration wizard

---

## 6. Assumptions register

| ID   | Assumption                                                                                   | Impact if wrong                                              |
| ---- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| A-01 | Three tiers (Light/Shop, SME, Enterprise) adequately cover the Iranian SME market            | Scoring thresholds and question set need rework              |
| A-02 | License keys are issued by resellers and/or direct sales, in a machine-verifiable format     | License validation must be manual/admin-entered              |
| A-03 | Mobile phone number is the primary identity in Iran; email is optional                       | Signup flow and OTP design change                            |
| A-04 | Jalali calendar is used everywhere in the UI                                                 | Date components, fiscal year defaults                        |
| A-05 | v1 UI is Persian-only; code, docs and config keys are English                                | i18n layer deferred                                          |
| A-06 | The questionnaire produces a recommendation only, never entitlements                         | Provisioning logic breaks separation of concerns             |
| A-07 | Volume metrics (invoices/year, locations, finance headcount) are reasonable proxies for tier | Users may not know their own numbers; add “not sure” options |
| A-08 | Users may complete the questionnaire before or after obtaining a license                     | Need both `QUESTIONNAIRE_FIRST` and `LICENSE_FIRST` paths    |

---

## 7. Open questions — need your decision

These are blocking for later documents, but not for File 01.

| ID   | Question                                                                                          | Needed by |
| ---- | ------------------------------------------------------------------------------------------------- | --------- |
| O-01 | Do you already issue license keys? What format (opaque string, signed JWT, dongle, offline file)? | File 04   |
| O-02 | Is signup self-serve, or does a salesperson create accounts?                                      | File 01   |
| O-03 | Should users be able to re-run the questionnaire after signup and re-provision?                   | File 03   |
| O-04 | Do you want to capture a phone number _before_ the result screen (lead capture) or after?         | File 01   |
| O-05 | Is there an online payment step, or is payment handled by reseller/offline?                       | File 04   |
| O-06 | Do you have brand name, logo, and color palette, or should File 05 propose one?                   | File 05   |
| O-07 | Is there an existing backend/auth service, or is this greenfield?                                 | File 04   |
| O-08 | What is the primary success metric — signups, license activations, or sales-qualified leads?      | File 06   |

You can answer these as we go; I will fold them in and note the revision.

---

## 8. Glossary

| Term               | Meaning                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| **Questionnaire**  | The public branching Q&A on the landing page                                                        |
| **Node**           | One question in the decision tree                                                                   |
| **Edge**           | A branch from a question to the next node                                                           |
| **Profile**        | The structured output object derived from answers (modules + defaults + checklist)                  |
| **Tier**           | Commercial package level: `LIGHT`, `SME`, `ENTERPRISE`                                              |
| **Vertical**       | Business activity label: `retail`, `wholesale`, `service`, `manufacturing`, `contracting`, `hybrid` |
| **Segment**        | Tier + Vertical combination, e.g. `LIGHT/retail`                                                    |
| **Recommendation** | The system's suggested tier + profile, overridable by the user                                      |
| **Provisioning**   | Creating the user's workspace from a profile, constrained by license entitlements                   |
| **License key**    | Entitlement token issued on purchase                                                                |
| **Sana / Moadian** | Iran's mandatory e-invoicing system (سامانه مودیان / سانا)                                          |
| **Tax group**      | Iran's taxpayer classification (گروه ۱/۲/۳) — inferred, never asked directly                        |
| **Jalali**         | Persian solar calendar                                                                              |

---

## 9. Language policy

- **Code, config, API, database fields, documentation:** English, `snake_case`.
- **All strings rendered to the user:** Farsi. No English leaks into the UI, including validation errors, loading states and empty states.
- **Numbers:** Farsi digits in display text; Latin digits permitted inside input fields where users type (phone, license key) — but validate both.
- **Question copy rules:**
  - Conversational, second-person plural/polite (`شما`), not formal legalese.
  - No parentheses full of synonyms — one idea per option.
  - Maximum ~12 words per question, ~8 words per option.
  - Every option must be answerable by a non-accountant in under 3 seconds.
- **Technical identifiers stay English** even when the label is Farsi, e.g. `{ id: "q1_activity", label_fa: "کسبوکار شما بیشتر چه چیزی میفروشد؟" }`.

---

## 10. Document series index

| File                               | Title                           | Contents                                                                                      |
| ---------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `00-overview-and-scope.md`         | Overview & Scope                | This document                                                                                 |
| `01-user-journey-and-states.md`    | User Journey & States           | Full funnel, state machine, edge cases, error states, returning users                         |
| `02-questionnaire-spec.md`         | Questionnaire Specification     | Every node: ID, Farsi copy, options, branching targets, flags                                 |
| `03-scoring-and-recommendation.md` | Scoring & Recommendation Engine | Weights, thresholds, tie-breakers, confidence, output JSON schema, config format              |
| `04-data-model-and-api.md`         | Data Model & API                | Entities, fields, endpoints, license validation, provisioning hand-off                        |
| `05-frontend-design.md`            | Frontend Design                 | Design tokens, RTL rules, typography, component specs, screen-by-screen wireframes, microcopy |
| `06-analytics-and-metrics.md`      | Analytics & Success Metrics     | Event taxonomy, funnel definitions, dashboards, A/B plan                                      |
| `07-implementation-plan.md`        | Implementation Plan             | Phased roadmap, MVP cut line, tech stack options, risks, QA checklist                         |

---

## 11. Changelog

| Version | Date | Change                                                         |
| ------- | ---- | -------------------------------------------------------------- |
| 0.1     | —    | Initial scope, funnel, principles, assumptions, open questions |
