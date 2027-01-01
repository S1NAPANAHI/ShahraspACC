# 07 — Implementation Plan

**Parent:** all preceding files
**Status:** Draft v0.1
**Language policy:** Technical content English. User-facing copy referenced from File 01, File 02, File 05.

---

## 1. Purpose

This document answers "what do we build, in what order, and how do we know it's done?"

It is deliberately **prescriptive about sequence** and **loose about stack**. The order matters more than the technology choice, because the funnel is a chain — a broken link invalidates everything downstream — and because the technology is reversible while a wrong sequence wastes months.

Three things live here that do not appear elsewhere:

1. The **MVP cut line** — exactly what ships before the first real user sees the product, and what is deferred.
2. The **risk register** — the things most likely to make this fail, ranked by expected cost.
3. The **QA acceptance checklist** — the go/no-go criteria that are checked before launch, not after.

---

## 2. Guiding constraints

Before the roadmap, state the constraints it responds to. If any of these change, the roadmap changes.

| #   | Constraint                                                        | Consequence                                                                                                                                                                                                                                            |
| --- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C1  | **No accountant on the team yet** (File 00, O‑04 answer)          | Tax-group hints and `reporting_level` decisions must be reviewed by an external advisor before they affect a real user. Scoring weights can ship with defaults; the mapping from tier to legal reporting is the part that needs professional sign-off. |
| C2  | **Persian-only, RTL-first** (File 00, A‑05)                       | No i18n layer in v1. Every string is authored in Farsi, reviewed against File 05 §10. This removes a whole class of future work but requires the copy to be right the first time.                                                                      |
| C3  | **License keys exist as a concept, format undecided** (O‑01)      | The license validation endpoint can be built against the abstract contract (File 04 §6) with a mocked backend, and swapped for the real one in phase 4.                                                                                                |
| C4  | **Iranian hosting / network reality**                             | Self-hosted fonts, no external CDN dependency for critical assets, SMS provider that has a track record in Iran. Performance budgets in File 05 §11 are tuned for Irancell/MCI, not office fiber.                                                      |
| C5  | **Small team assumed** (2–4 engineers)                            | Phases are scoped to a single sprint each. If the team is larger, phases can run in parallel where dependencies allow, but the _dependency order_ in §4 stays the same.                                                                                |
| C6  | **No existing product to integrate with** (O‑07 answer: not sure) | If a product already exists, phase 4's "provisioning hand-off" becomes an adapter task, not a build task. The rest of the roadmap is unchanged.                                                                                                        |

---

## 3. MVP definition

The MVP is **the smallest end-to-end funnel that can measure activation** (File 06 §6.1). Not "the smallest funnel that works" — a funnel that works but cannot tell you whether the personalization mattered is a waste of the build.

### 3.1 What is in the MVP

| Layer                                                     | In MVP              | Rationale                                             |
| --------------------------------------------------------- | ------------------- | ----------------------------------------------------- |
| Landing page                                              | Yes, single variant | Without it there is no top of funnel                  |
| Questionnaire (full, 8 nodes max on any path)             | Yes                 | The entire product thesis depends on this             |
| Scoring engine with default weights                       | Yes                 | A recommendation must be produced                     |
| Result screen with rationale, tier override, lead capture | Yes                 | This is the sales screen                              |
| Signup (phone + OTP)                                      | Yes                 | Required for account binding                          |
| License entry (against a mock validator)                  | Yes                 | The step exists in the funnel; the backend is stubbed |
| Provisioning stub (returns `ready` after 3s)              | Yes                 | The user must reach a workspace                       |
| First app view with personalized checklist                | Yes                 | Activation metric depends on this                     |
| Analytics events (all **S** events in File 06 §4.4)       | Yes                 | Without these, the MVP cannot be evaluated            |
| Admin rules config endpoint                               | No                  | Edit the JSON file directly, redeploy                 |
| Reprovision path (File 01 §5)                             | No                  | Phase 5                                               |
| SMS templates beyond OTP and welcome                      | No                  | Phase 6                                               |
| Dark mode, illustrations, custom brand                    | No                  | Phase 7                                               |
| Real provisioning service                                 | No                  | Phase 4                                               |
| Real license validator                                    | No                  | Phase 4                                               |

### 3.2 The MVP cut line

Draw a line through the funnel at "the user reaches a workspace that looks custom." Everything above that line is MVP. Everything below is:

- The workspace actually being useful (the app itself, out of scope — File 00 §5)
- The license being real (mock vs production — swapped in phase 4)
- The recommendation being fine-tuned (default weights vs tuned weights — phase 6)
- Growth mechanics (referral, marketing SMS, reseller dashboards — phase 7+)

**A single acceptance criterion defines MVP completion:** _a real person, with no help from the team, can land on the page, answer the questionnaire, create an account, enter a test license key, and arrive at a workspace whose sidebar and checklist match the profile they were shown on the result screen._ If any part of that sentence is false, MVP is not done.

---

## 4. Phased roadmap

Six phases. Each phase ends with a demoable artifact and a short written retrospective. Total: ~10 weeks for a small team. Phases 1 and 2 can overlap; phases 3–5 have hard dependencies.

```
Phase 1 ─► Phase 2 ─► Phase 3 ─► Phase 4 ─► Phase 5 ─► Phase 6
Foundation  Questionnaire  Funnel     Integration  Polish     Launch
 1 week       2 weeks      2 weeks     2 weeks     2 weeks    1 week
```

### Phase 1 — Foundation (1 week)

**Goal:** a repo, a deployed "hello world" on the target infrastructure, and all the shared contracts frozen.

| Task                                                           | Owner    | Definition of done                                                                       |
| -------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------- |
| Repo scaffold (backend + frontend)                             | Eng      | Monorepo or two repos, CI runs on first PR                                               |
| Design tokens implemented as CSS custom properties + TS object | Frontend | `tokens.ts` matches File 05 §3 exactly                                                   |
| Vazirmatn font self-hosted and subset                          | Frontend | File 05 §3.2 exact; total font payload ≤ 80KB                                            |
| `dir="rtl"` and `lang="fa"` on `<html>`                        | Frontend | Every page has it                                                                        |
| Persistent RTL test route `/rtl-debug`                         | Frontend | Renders every UI component with Farsi placeholder content                                |
| Database schema migrated (File 04 §4)                          | Backend  | All 8 tables exist, migrations reversible                                                |
| OpenAPI (or equivalent) stub for all endpoints in File 04 §5   | Backend  | Endpoints return `501 Not Implemented` with a valid error envelope                       |
| Environment variables documented and `.env.example` committed  | Backend  | Matches File 04 §12 exactly                                                              |
| Feature flag scaffold (even a JSON file + env var)             | Backend  | Two flags exist (`enable_lead_capture`, `enable_short_questionnaire`), both default off  |
| Deployed to staging                                            | Both     | Landing page loads with the correct font and RTL direction on a real Irancell connection |

**Exit criteria:** A new engineer can clone the repo, run `make dev`, and see a page in Farsi with the right font. CI is green. Staging URL is live and reachable from Iran.

### Phase 2 — Questionnaire (2 weeks)

**Goal:** a user can complete the questionnaire, see a recommendation, and the answers are persisted.

| Task                                                                        | Owner    | Definition of done                                                                             |
| --------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| Questionnaire state machine (client)                                        | Frontend | Renders one node, advances on selection, back restores, progress bar is correct per File 02 §3 |
| Server-side branch logic (`POST /questionnaire/answer` returns `next_node`) | Backend  | Server is authoritative (File 04 §5.1); client never guesses                                   |
| All 17 nodes from File 02 §4 implemented with correct Farsi copy            | Both     | Copy matches File 02 §4 verbatim; ZWNJ and Persian ی/ک enforced by lint (§10.1–10.2 File 05)   |
| Scoring engine + rules config                                               | Backend  | All fixtures in File 03 §4.2 pass; `score_breakdown` is correct                                |
| `POST /questionnaire/submit` returns a valid profile + `profile_token`      | Backend  | Response matches File 04 §5.1 exactly                                                          |
| Result screen renders rationale, modules, override                          | Frontend | Matches File 05 §7.3; three rationales maximum per File 02 §7 rule                             |
| Tier override updates the profile in place                                  | Both     | `tier_chosen` is set; analytics event `result_tier_overridden` fires                           |
| Golden fixtures from File 04 §14.2 committed as test data                   | Backend  | At least 3 fixtures; CI runs them on every push                                                |

**Exit criteria:** The MVP cut-line sentence (§3.2) is satisfied _up to the point of "entered a test license key"_. A teammate can run the questionnaire end-to-end, see a recommendation, and see the profile object in the database. No real user is involved yet.

### Phase 3 — Funnel completion (2 weeks)

**Goal:** signup, OTP, license entry (against a stub validator), and provisioning stub — the full path from landing to workspace.

| Task                                                                                                   | Owner    | Definition of done                                                                                    |
| ------------------------------------------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------- |
| `POST /auth/otp/request` + `POST /auth/otp/verify` against a real SMS provider (Kavenegar recommended) | Backend  | OTP delivered to an Iranian number within 10s; rate limits from File 04 §3.7 enforced                 |
| OTP screen                                                                                             | Frontend | Matches File 05 §7.5; six boxes, LTR tab order, auto-advance, resend countdown                        |
| Signup screen                                                                                          | Frontend | Matches File 05 §7.4; phone validation on Iranian prefixes; `PHONE_ALREADY_REGISTERED` links to login |
| Session + refresh token flow                                                                           | Backend  | Access 15min, refresh 30d rotating (File 04 §10.2)                                                    |
| `POST /license/validate` against a **stub** validator                                                  | Backend  | Reads from a `mock_licenses` table seeded by a script; returns the shape in File 04 §5.4              |
| License entry screen                                                                                   | Frontend | Matches File 05 §7.6; auto-dash every 4 chars; `?license=` pre-fill + auto-submit                     |
| Conflict resolution logic (File 01 §6)                                                                 | Backend  | All rows of the conflict table are covered by integration tests                                       |
| `POST /workspace/provision` + `GET /workspace/status` against a **stub** provisioning service          | Backend  | Stub returns `ready` after 3s; polling backoff matches File 04 §5.5                                   |
| Provisioning screen                                                                                    | Frontend | Matches File 05 §7.7; step list driven by the stub's status                                           |
| App first view (skeleton)                                                                              | Frontend | Sidebar items exactly match `profile.modules`; onboarding checklist from `profile.onboarding_tasks`   |
| All **S** analytics events from File 06 §4.4 wired                                                     | Both     | Every event in the list fires at the right moment with the right payload                              |

**Exit criteria:** The MVP cut-line sentence is fully satisfied, end-to-end, on a staging environment, with a real SMS provider and a mock license. A team member's spouse (non-technical) can complete the funnel without help.

### Phase 4 — Integration (2 weeks)

**Goal:** replace both stubs with the real systems.

| Task                                                             | Owner    | Definition of done                                                                                       |
| ---------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| Decide O‑01 (license format) and O‑07 (provisioning service)     | Product  | Documented decision in this file's changelog                                                             |
| Real license validator (Mode A or Mode B from File 04 §6)        | Backend  | Real keys validate; `key_hash` and `key_prefix` stored; admin issuance endpoint from File 04 §5.7 exists |
| Admin license issuance endpoint (`POST /admin/license`)          | Backend  | Generates a Crockford base32 key, returns it once, stores only the hash                                  |
| Real provisioning service adapter (or full provisioning service) | Backend  | Contract from File 04 §7 implemented; callback signature verified                                        |
| Idempotency keys on the three endpoints in File 04 §3.6          | Backend  | Replaying a request returns the original response with `Idempotency-Replayed: true`                      |
| Lead capture modal (File 05 §7.3)                                | Frontend | `POST /leads` wired; opt-in checkbox respected                                                           |
| `result_report_requested` SMS with PDF link                      | Backend  | PDF generated from the profile; SMS sent via the provider; opt-in enforced                               |
| Full error surface from File 01 §7                               | Both     | Every error in §7.1–§7.5 is reachable and the Farsi copy matches                                         |
| Load test per File 04 §14.5                                      | Both     | 100 submissions/min sustained; P95 latency under 300ms for questionnaire endpoints                       |

**Exit criteria:** A real license key from your reseller (or a key you issue yourself) works. The workspace is real. No mock remains in the funnel. Load test passes.

### Phase 5 — Polish (2 weeks)

**Goal:** the experience is not embarrassing, and the numbers can be trusted.

| Task                                                                                | Owner    | Definition of done                                                                                 |
| ----------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| Full accessibility pass (File 05 §9)                                                | Both     | axe-core ≥ 95 on every route; NVDA test on the full funnel recorded; keyboard-only run is possible |
| Reduced-motion pass                                                                 | Frontend | Full funnel works with `prefers-reduced-motion: reduce`                                            |
| Performance budget (File 05 §11)                                                    | Frontend | Lighthouse mobile: FCP ≤ 1.8s, LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 200ms                                  |
| All three dashboards from File 06 §7                                                | Data     | Live, using the funnel definitions as saved queries                                                |
| Guardrail alerts from File 06 §6.5                                                  | Data     | Email/Slack fires when a guardrail breaches for 2 consecutive days                                 |
| Copy review by a native Persian reviewer                                            | Product  | File 05 §10.5 checklist signed off                                                                 |
| Review of scoring weights + `reporting_level` mapping by an **external accountant** | Product  | Written sign-off filed alongside the config                                                        |
| Support runbook                                                                     | Product  | Documented answers to the top 10 likely support questions; license-unbinding flow documented       |
| Rollback plan                                                                       | Eng      | Documented; tested by rolling back staging to the previous release                                 |

**Exit criteria:** An external reviewer (not the team) can complete the funnel on a real phone, on real Iranian mobile data, with the network throttled, and it does not break. Every guardrail is live. An accountant has signed off on the tax-group and reporting-level logic.

### Phase 6 — Launch (1 week)

**Goal:** real users, controlled volume.

| Task                                                                 | Owner   | Definition of done                                                                 |
| -------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------- |
| Soft launch: 20–50 invited users (reseller partner or mailing list)  | Product | All of them complete the funnel; feedback collected on the result screen's clarity |
| Fix anything the soft launch surfaces that breaks the MVP cut line   | Both    | —                                                                                  |
| Switch `enable_lead_capture` on                                      | Product | —                                                                                  |
| Public launch                                                        | Product | Landing page is publicly reachable; the funnel is the front door                   |
| Day-7 review of the funnel metrics vs. the §6.2 targets from File 06 | Product | Written decision: keep, revise, or kill the funnel based on data                   |

**Exit criteria:** Day-7 review complete. The team has a real baseline. File 06 §6.2 targets are either confirmed or revised with data.

---

## 5. Tech stack options

The documents so far assume a shape (File 04 §2.2) without mandating it. Three viable configurations, in order of recommendation for a small team shipping this funnel.

### Option A — TypeScript end-to-end (recommended)

| Layer            | Choice                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Frontend         | React 18 + Vite + Tailwind CSS + TypeScript                                                                             |
| Backend          | Node.js 20 + Fastify + TypeScript                                                                                       |
| Database         | PostgreSQL 15                                                                                                           |
| Cache / sessions | Redis                                                                                                                   |
| Queue            | BullMQ (Redis-backed)                                                                                                   |
| ORM              | Prisma                                                                                                                  |
| Deploy           | Single container per service, behind an Nginx reverse proxy, on an Iranian cloud (Arvan, Parspack) or a self-hosted VPS |

**Pros:** One language across both sides. Prisma's migrations are reliable. Fastify's schema validation makes the OpenAPI stub in Phase 1 a real contract, not a suggestion. BullMQ handles the provisioning queue without adding a separate system.

**Cons:** Node is fine for the funnel's throughput (100 req/min is trivial) but not the right tool if the accounting app itself grows into the same backend. Plan for the funnel API to be separable from the app API from day one.

**Team fit:** Best for a JS/TS-proficient team. Smallest cognitive load across the two halves of the project.

### Option B — Python + React

| Layer            | Choice                                      |
| ---------------- | ------------------------------------------- |
| Frontend         | React 18 + Vite + Tailwind CSS + TypeScript |
| Backend          | Python 3.11 + FastAPI                       |
| Database         | PostgreSQL 15                               |
| Cache / sessions | Redis                                       |
| Queue            | Celery + Redis                              |
| ORM              | SQLAlchemy 2.0 + Alembic                    |
| Deploy           | Same as Option A                            |

**Pros:** If the accounting application itself will be Python (a natural fit for accounting logic and reporting), one backend language across the product is a real long-term win. FastAPI's Pydantic models mirror the OpenAPI stub cleanly.

**Cons:** Two languages on the funnel team, slightly heavier queue setup (Celery vs BullMQ), no shared types between frontend and backend without codegen.

**Team fit:** Best if the app team is or will be Python.

### Option C — Django monolith

| Layer            | Choice                                                              |
| ---------------- | ------------------------------------------------------------------- |
| Frontend         | Django templates + HTMX + Alpine.js, or Django REST + React (mixed) |
| Backend          | Django 5                                                            |
| Database         | PostgreSQL 15                                                       |
| Cache / sessions | Redis                                                               |
| Queue            | Celery + Redis                                                      |
| Deploy           | Same as Option A                                                    |

**Pros:** If the accounting application is Django (a very common choice for Iranian enterprise software), building the funnel as a Django app inside the same project removes an entire integration surface. Django's admin gives you the admin endpoints from File 04 §5.7 for free.

**Cons:** HTMX/Alpine is a different frontend mental model from React; the File 05 component specs are React-shaped. If the team is React-fluent, this option fights them.

**Team fit:** Best if the app team is already on Django and the funnel is intended to live inside the same repo.

### Decision rule

- If the app team is **not yet chosen**: Option A.
- If the app is/will be **Python or Django**: Option B (API) or Option C (monolith), decided by whether the funnel and the app share a frontend.
- **Do not mix**: React frontend + Django templates backend + a Node microservice. That is three languages for one funnel.

None of the three options changes the API contract (File 04 §5) or the analytics contract (File 06 §4). Those are stack-independent by design.

---

## 6. Risk register

Ranked by expected cost (likelihood × impact). Reviewed at the end of every phase; new risks added, closed risks archived.

| ID   | Risk                                                                                                                                                                                                                                   | Likelihood | Impact    | Mitigation                                                                                                                                                                                                                                                                                             | Owner              | Phase to address |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ---------------- |
| R-01 | **The scoring recommendation is wrong for a meaningful share of users.** The weights are guesses (File 03 §13), and a wrong recommendation erodes trust on the result screen and produces a workspace that "feels wrong" from day one. | High       | High      | (a) Ship with conservative defaults (File 03 §2.3); (b) make override prominent on the result screen (File 05 §7.3); (c) instrument `result_tier_overridden` from day one; (d) tune weights against the first 200 real answers in Phase 5.                                                             | Product            | Phase 5          |
| R-02 | **Tax-group hint or `reporting_level` is legally wrong**, exposing the user to a compliance issue.                                                                                                                                     | Medium     | Very high | External accountant review before Phase 6 launch (C1). Show as a soft note, never as a classification (File 03 §8). Add a disclaimer line on the result screen.                                                                                                                                        | Product + advisor  | Phase 5          |
| R-03 | **The license key format is decided late**, blocking Phase 4 integration and forcing a rework of the license endpoint.                                                                                                                 | Medium     | Medium    | Decide O‑01 by end of Phase 3. The stub in Phase 3 is built against the abstract contract, not a specific format.                                                                                                                                                                                      | Product            | Phase 3          |
| R-04 | **SMS delivery via Kavenegar/Ghasedak/SMS.ir is unreliable in practice**, driving OTP abandonment and breaking the funnel.                                                                                                             | Medium     | High      | (a) Have 2 providers configured with failover (File 04 §8.1); (b) measure `otp_failed` and `otp_resent` from day one; (c) offer a "call me instead" fallback if SMS fails twice; (d) test with a real Iranian SIM during Phase 3, not an emulator.                                                     | Backend            | Phase 3          |
| R-05 | **Provisioning service does not exist and is out of scope for the funnel team.** The funnel hands off to a `ready` workspace that does not actually exist.                                                                             | Medium     | High      | (a) Phase 3 stub returns a real workspace shell that the app team fills in; (b) the funnel's contract with the app is exactly File 04 §7; (c) if the app is delayed, launch with a "your workspace is being prepared" end state — but this fails the MVP cut line and must be resolved before Phase 6. | Product + app team | Phase 4          |
| R-06 | **Performance on Iranian mobile networks fails the File 05 §11 budgets.** Fonts load slowly, the page feels broken.                                                                                                                    | Medium     | Medium    | (a) Self-host the subset font (File 05 §3.2); (b) no external CDN; (c) test on a real Irancell SIM during every phase, not only Phase 5; (d) treat font payload as a hard budget (≤ 80KB).                                                                                                             | Frontend           | Phases 1–5       |
| R-07 | **Persian copy is awkward or contains Arabic characters**, making the product feel foreign or unprofessional.                                                                                                                          | Medium     | Medium    | (a) Lint rules for Persian ی/ک and ZWNJ (File 05 §10.1–10.2); (b) native reviewer sign-off in Phase 5; (c) copy is in `i18n/fa` from day one, never hardcoded in JSX (File 05 §12.5).                                                                                                                  | Product            | Phases 2 and 5   |
| R-08 | **The funnel converts but activation is low** — users reach the workspace but do not complete 3 onboarding tasks in 14 days (File 06 §6.1).                                                                                            | Medium     | High      | (a) Instrument `onboarding_task_completed` per task from day one; (b) if a task is completed by < 5% of users in 30 days, reconsider it (File 06 §6.4); (c) the day-7 review in Phase 6 decides whether to iterate or pivot the onboarding experience.                                                 | Product            | Phase 6+         |
| R-09 | **Analytics data cannot be trusted** because client and server streams are conflated, or `is_internal` is not enforced.                                                                                                                | Low        | High      | Enforce `is_internal` in the query layer (File 06 §9.3); client events go to a separate table (File 06 §3.1); funnel metrics are computed only from **S** events (File 06 §2.1).                                                                                                                       | Data               | Phase 5          |
| R-10 | **Rate limiting blocks legitimate users** because the thresholds are too tight.                                                                                                                                                        | Medium     | Medium    | Guardrail metric from File 06 §6.5: `signup_failed` with `RATE_LIMITED` must stay < 2%. If it breaches, loosen the thresholds, do not blame the users.                                                                                                                                                 | Backend            | Phase 3+         |
| R-11 | **The team builds the funnel but cannot decide to launch it** because success criteria are vague.                                                                                                                                      | Low        | High      | The MVP cut line (§3.2) and the exit criteria for each phase are explicit. The launch decision is a checklist, not a debate.                                                                                                                                                                           | Product            | Phase 6          |
| R-12 | **Iranian network restrictions or payment-processor issues** block a dependency (SMS provider, hosting, license service).                                                                                                              | Low        | High      | Have a documented fallback for each external dependency (second SMS provider, alternate hosting, offline license validation via signed files). Review at Phase 4.                                                                                                                                      | Backend            | Phase 4          |

---

## 7. QA acceptance checklist

Checked **before** Phase 6 launch, not after. Every item is a binary pass/fail. A single fail blocks launch.

### 7.1 Functional — end to end

- [ ] A new visitor can complete the full funnel on a clean browser (no cookies) without help
- [ ] A returning visitor with an incomplete questionnaire resumes at the last answered node
- [ ] A returning visitor with a complete questionnaire but no account sees the "ادامه بدهید" banner on the landing page
- [ ] The `LICENSE_FIRST` path works: `?license=KEY` pre-fills and auto-submits
- [ ] The short questionnaire (3 nodes) fires when a user has a valid license but no profile
- [ ] Overriding the tier on the result screen updates the modules shown and persists after signup
- [ ] Every conflict case in File 01 §6 produces the correct `conflict.type` and user message
- [ ] Every error in File 01 §7.1–§7.5 is reachable by a manual tester and shows the correct Farsi copy
- [ ] Provisioning completes in under 30s for 95% of requests (load test)
- [ ] The first app view's sidebar and checklist match the profile exactly (no extra items, no missing items)

### 7.2 Data integrity

- [ ] No PII (phone, name, license key) appears in any analytics event payload — verified by schema validation in CI
- [ ] `profile_id_human`, `profile_hash`, and `score_breakdown` are stored for every submission
- [ ] The `audit_event` table captures every action listed in File 04 §4.8 with a valid `trace_id`
- [ ] Every submitted profile can be re-scored offline against a different rules version without re-asking the user (File 06 §8.4)
- [ ] Anonymous sessions with no phone are hard-deleted after 30 days (dry-run verified on staging with backdated data)
- [ ] Anonymous sessions with a phone and `lead_opt_in = true` are retained for 2 years; with `lead_opt_in = false`, 6 months (File 04 §9)

### 7.3 Security

- [ ] Every endpoint in File 04 §5 enforces the auth level stated in the same document
- [ ] License keys are never logged in plaintext — verified by grepping staging logs for a test key
- [ ] OTP codes are never returned in API responses — verified by inspecting the `POST /auth/otp/request` response
- [ ] Rate limits from File 04 §3.7 are enforced and return `429` with `Retry-After`
- [ ] Idempotency keys are required on `POST /auth/otp/request`, `POST /license/validate`, `POST /workspace/provision`
- [ ] Refresh tokens rotate on every use; old tokens are revoked
- [ ] `qsid` cookie is `HttpOnly`, `Secure`, `SameSite=Lax`, `Max-Age=2592000`
- [ ] Phone numbers are encrypted at rest (File 04 §10.1) — verified by inspecting a raw DB row
- [ ] CORS rejects requests from any origin other than the production frontend

### 7.4 Accessibility

- [ ] axe-core ≥ 95 on every route (landing, questionnaire node, result, signup, OTP, license entry, provisioning, app first view)
- [ ] Full funnel navigable by keyboard only
- [ ] Focus visible on every interactive element in every state
- [ ] NVDA on Firefox reads the questionnaire, result, and error messages intelligibly
- [ ] Every screen works with `prefers-reduced-motion: reduce`
- [ ] Every screen works at 200% zoom without horizontal scroll

### 7.5 RTL and Persian

- [ ] `lang="fa"` and `dir="rtl"` on `<html>` on every page
- [ ] No `letter-spacing` anywhere except the license input (File 05 §3.2)
- [ ] Back arrows point right; forward arrows point left; icons that should not flip (checkmark, phone, calendar) do not flip
- [ ] Progress bar fills right-to-left
- [ ] Screen transition on advance slides right-to-left; on back, left-to-right
- [ ] Numbers in display text are Persian digits; numbers in typed inputs are Latin (or accepted as either)
- [ ] No Arabic ی or ک in any Farsi string — verified by lint
- [ ] ZWNJ applied correctly in every compound word — verified by native reviewer
- [ ] No Latin punctuation (`, ? ;`) in Farsi strings — verified by lint
- [ ] No forbidden accounting terms from File 02 §12 appear in any user-facing string

### 7.6 Performance

- [ ] Lighthouse mobile (throttled 4G): FCP ≤ 1.8s, LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 200ms on every route
- [ ] Landing page total cold-cache weight ≤ 400KB
- [ ] Font subset ≤ 80KB woff2
- [ ] Questionnaire route JS bundle ≤ 180KB gzipped
- [ ] Full funnel completes on a real Irancell connection without visible jank
- [ ] `POST /questionnaire/submit` P95 ≤ 300ms
- [ ] `POST /license/validate` P95 ≤ 800ms

### 7.7 Analytics

- [ ] Every **S** event in File 06 §4.4 fires at the right moment with the right payload, verified by inspecting the warehouse
- [ ] Client events are tagged `source: "client"` and are in a separate table
- [ ] `is_internal` is populated and excluded from funnel queries
- [ ] All three dashboards from File 06 §7 load and show plausible data
- [ ] Guardrail alerts fire when a threshold is breached (verified by manually breaching a threshold on staging)
- [ ] The North Star query (File 06 §6.1) returns the same number whether run from the dashboard or from a direct SQL query

### 7.8 Operational

- [ ] Rollback procedure tested on staging (previous release restored in < 15 min)
- [ ] Support runbook covers: invalid license, expired license, key bound to another account, OTP not received, provisioning stuck, workspace not matching profile
- [ ] On-call rotation defined
- [ ] Health endpoints (`/health/live`, `/health/ready`) return the correct status when a dependency is down
- [ ] Secrets are loaded from the environment, not committed — verified by scanning the repo
- [ ] Backup and restore of the production database tested (restore to a fresh instance succeeds)

---

## 8. Go/no-go criteria for launch

Launch is a checklist decision, not a debate. The launch happens when:

1. **All of §7 passes.** No exceptions. A failing item is fixed or the launch is delayed.
2. **The MVP cut line (§3.2) is satisfied** by a non-technical tester in a live demo, without prompting.
3. **External accountant sign-off (R-02)** is on file.
4. **The day-0 baseline metrics** from File 06 §6.2 are defined and being collected. If you cannot measure activation from day one, the launch is premature.
5. **A rollback plan is written and tested.** If launch goes wrong, the team can be back to the previous state in under 15 minutes.
6. **The soft launch (§Phase 6) surfaced no issue that breaks the MVP cut line.** If it did, the issue is fixed and the soft launch is repeated.

If any of these is false, the launch moves to the next week. There is no "launch anyway and fix later" option for a funnel that gates account creation and license activation.

---

## 9. Post-launch iteration plan (first 90 days)

Not part of the MVP, but worth writing down so the team does not rebuild the plan after launch.

| Week  | Focus                                                             | Decision                                                                                                                                                       |
| ----- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Soft launch monitoring                                            | Are the guardrails holding? Are the SM events landing in the warehouse correctly?                                                                              |
| 2–3   | Day-7 review (Phase 6)                                            | Keep, revise, or kill. If keep: which funnel step to attack first?                                                                                             |
| 4–6   | First A/B experiment (E1 or E2 from File 06 §8.2)                 | Whichever has the highest expected lift given the baseline                                                                                                     |
| 7–9   | Scoring weight tuning (§File 03 §13)                              | Run offline against the first 200 real answers; deploy new rules; monitor override rate for 2 weeks                                                            |
| 10–12 | Second experiment + `onboarding_task_completed` per-task analysis | Which tasks are actually being done? Which can be removed?                                                                                                     |
| 13    | 90-day retrospective                                              | Written decision on whether the funnel is working, and if so, what the next investment is (deeper personalization, real-time provisioning, reseller dashboard) |

---

## 10. Changelog

| Version | Date | Change                                                                                                   |
| ------- | ---- | -------------------------------------------------------------------------------------------------------- |
| 0.1     | —    | Initial MVP definition, phased roadmap, tech stack options, risk register, QA checklist, launch criteria |
