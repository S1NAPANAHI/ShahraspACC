# 06 — Analytics & Success Metrics

**Parent:** `00-overview-and-scope.md`, `01-user-journey-and-states.md`, `04-data-model-and-api.md`, `05-frontend-design.md`
**Status:** Draft v0.1
**Language policy:** Technical content English. Event names, properties, and metric definitions are English. Farsi appears only where a user-visible label is quoted.

---

## 1. Purpose

This document answers three questions:

1. **What do we measure?** — the event taxonomy and the metric definitions.
2. **What does success look like?** — the North Star, the funnel targets, and the guardrails.
3. **How do we know if a change helped?** — the experimentation plan.

It is written so that a frontend engineer can implement instrumentation without asking follow-up questions, and so that a product manager can build a dashboard without re-deriving definitions.

**This is not a vanity-metrics document.** Every event listed here exists because a specific decision depends on it. If an event is not listed, do not track it.

---

## 2. Measurement principles

1. **Server-side is the source of truth.** Client-side events are for UX diagnostics only. Any metric that appears in a dashboard or is used in a decision is computed from server-side data (the `audit_event` table, File 04 §4.8, plus the transactional tables). Client events are useful for time-on-question and drop-off _within_ a screen, but not for counting users or conversions.
2. **One canonical event per user action.** If `question_answered` fires both client-side and server-side, the server version is canonical and the client version is tagged `source: "client"` and excluded from funnel metrics.
3. **No PII in event payloads.** Events carry `qsid`, `user_id`, `profile_id`, `workspace_id`. Never a phone number, never a name, never a license key. PII lives in the transactional tables and is joined only in controlled reports.
4. **Stable names.** Event names and property keys are treated as a public API. A rename is a breaking change and requires a migration note in this document (see §12).
5. **Backfill is possible.** Because the funnel is deterministic (File 02, File 03), historical answers can be re-scored against a new rules version. This means analytics can answer "what would have happened under the new weights?" without re-asking users. Preserve raw answers forever (File 04 §9).

---

## 3. Analytics architecture

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  Browser     │────►│  Analytics SDK   │────►│  Event Collector │
│  (SPA)       │     │  (client-side)   │     │  (ingest API)    │
└──────────────┘     └──────────────────┘     └────────┬────────┘
                                                       │
┌──────────────┐     ┌──────────────────┐              │
│  API Gateway │────►│  Event Emitter   │──────────────┤
│  (server)    │     │  (server-side)   │              │
└──────────────┘     └──────────────────┘              │
                                                       ▼
                                              ┌─────────────────┐
                                              │  Warehouse /    │
                                              │  Analytics DB   │
                                              │  (ClickHouse,   │
                                              │  BigQuery, or   │
                                              │  Postgres read  │
                                              │  replica)       │
                                              └────────┬────────┘
                                                       │
                                              ┌────────▼────────┐
                                              │  Dashboards     │
                                              │  (Metabase,     │
                                              │  Grafana, or    │
                                              │  custom)        │
                                              └─────────────────┘
```

### 3.1 Component responsibilities

| Component              | Responsibility                                                                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Analytics SDK (client) | Captures UI interactions, batches, retries with backoff. Excludes internal/test users via a `is_internal` flag.                                                                       |
| Event Collector        | Validates schema, enriches with server-side context (IP region hash, request ID), writes to warehouse. Returns 202 even on schema failure (do not break the user flow for analytics). |
| Event Emitter (server) | Fires canonical events from the API gateway after the corresponding database transaction commits. This is the authoritative stream.                                                   |
| Warehouse              | Stores both streams. Client events are in a separate table/schema so they cannot contaminate funnel metrics.                                                                          |
| Dashboards             | Read-only. No dashboard writes back to production.                                                                                                                                    |

### 3.2 Why both client and server

- **Client-side** answers: _"how long did the user spend on `q_activity`?"_ and _"did they hover over the option before clicking?"_ — diagnostics.
- **Server-side** answers: _"how many users completed the questionnaire?"_ — decisions.

If you only had client-side data, ad blockers and browser privacy features would silently undercount. If you only had server-side data, you would not know where inside a screen friction occurs. You need both, but they must never be conflated.

### 3.3 Batching and delivery

- Client events are batched every 2s or 20 events, whichever comes first, and flushed on `visibilitychange`.
- Server events are emitted synchronously in the request lifecycle for critical events (`questionnaire_submitted`, `license_validated`, `workspace_provisioned`) and asynchronously for non-critical events (`question_viewed`, `question_answered`).
- Delivery is at-least-once. Downstream deduplication is by `event_id` (UUID v4, assigned at emission).
- If the warehouse is unavailable, events are buffered in a local queue (Redis) and replayed. Do not drop events silently.

---

## 4. Event taxonomy

### 4.1 Naming convention

**Format:** `object_action`, snake_case.

- `object` is the noun being acted on: `landing`, `question`, `questionnaire`, `result`, `signup`, `otp`, `license`, `workspace`, `onboarding_task`.
- `action` is a past-tense verb: `viewed`, `started`, `answered`, `submitted`, `failed`, `validated`, `provisioned`.

**Never:**

- `action_object` (`clicked_button` — wrong order).
- Dynamic event names (`answered_q_activity` — use a property instead).
- Abbreviations (`q_answered` — write `question_answered`).
- CamelCase in event names (camelCase is fine for property keys).

This follows the widely used `object_action` convention in product analytics and keeps the taxonomy legible as the product grows[reference:0].

### 4.2 Property naming

| Pattern          | Example                              | Rule                  |
| ---------------- | ------------------------------------ | --------------------- |
| `object_id`      | `node_id`, `option_id`, `profile_id` | Always suffixed `_id` |
| `is_*` / `has_*` | `is_first_visit`, `has_license`      | Boolean               |
| `*_count`        | `option_count`, `attempt_count`      | Integer               |
| `*_ms`           | `elapsed_ms`, `duration_ms`          | Milliseconds, integer |
| `*_at`           | `started_at`, `completed_at`         | UTC ISO 8601          |
| `*_tier`         | `tier_recommended`                   | Enum                  |

Property keys are never renamed without a migration note (§12).

### 4.3 Standard event envelope

Every event, client or server, carries these properties:

```json
{
  "event_id": "uuid",
  "event_name": "question_answered",
  "occurred_at": "2026-12-05T14:03:22.114Z",
  "source": "client" | "server",
  "qsid": "uuid or null",
  "user_id": "uuid or null",
  "session_id": "uuid or null",
  "app_version": "1.0.0",
  "platform": "web" | "ios" | "android",
  "locale": "fa-IR",
  "is_internal": false,
  "properties": { }
}
```

`is_internal` is set server-side by matching the user against an internal-user allowlist. Internal events are excluded from all funnel metrics but retained for debugging.

### 4.4 Canonical event list

Events marked **S** are server-canonical (the client may also fire a copy, tagged `source: "client"`, but the server version is used for metrics). Events marked **C** are client-only diagnostics.

#### Landing

| Event                 | Source | Properties                                                        | Fires when                              |
| --------------------- | ------ | ----------------------------------------------------------------- | --------------------------------------- |
| `landing_viewed`      | S      | `referrer`, `utm_source`, `utm_campaign`, `has_resumable_session` | Landing page server render or SPA mount |
| `landing_cta_clicked` | C      | `cta_id` (`start` / `activate_license` / `login`)                 | Any CTA on the landing page             |

#### Questionnaire

| Event                     | Source | Properties                                                                                        | Fires when                                                                                   |
| ------------------------- | ------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `questionnaire_started`   | S      | `resumed` (bool)                                                                                  | Session created or resumed                                                                   |
| `question_viewed`         | S      | `node_id`, `position`, `denominator`                                                              | Node rendered                                                                                |
| `question_answered`       | S      | `node_id`, `option_id`, `position`, `elapsed_ms`, `denominator`                                   | Answer recorded                                                                              |
| `question_back_clicked`   | C      | `from_node_id`, `to_node_id`                                                                      | Back navigation                                                                              |
| `questionnaire_abandoned` | S      | `last_node_id`, `position`, `denominator`, `answers_count`                                        | 30 minutes of inactivity after ≥1 answer, or explicit tab close via `visibilitychange` + 30s |
| `questionnaire_submitted` | S      | `profile_id`, `tier_recommended`, `confidence`, `reporting_level`, `tax_group_hint`, `node_count` | `POST /questionnaire/submit` success                                                         |

#### Result

| Event                     | Source | Properties                                     | Fires when                               |
| ------------------------- | ------ | ---------------------------------------------- | ---------------------------------------- |
| `result_viewed`           | S      | `profile_id`, `tier_recommended`, `confidence` | Result screen served                     |
| `result_tier_overridden`  | S      | `profile_id`, `from_tier`, `to_tier`           | User selects a different tier            |
| `result_restart_clicked`  | C      | —                                              | «شروع مجدد»                              |
| `result_report_requested` | S      | `profile_id`, `opt_in_marketing`               | Lead-capture form submitted (File 01 §9) |
| `result_cta_clicked`      | C      | `cta_id` (`signup` / `activate_license`)       | —                                        |

#### Signup & OTP

| Event              | Source | Properties                                                                   | Fires when                                                       |
| ------------------ | ------ | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `signup_viewed`    | S      | `has_profile_token`                                                          | Signup screen served                                             |
| `signup_submitted` | S      | `has_business_name`, `terms_accepted`                                        | Valid form submitted                                             |
| `signup_failed`    | S      | `error_code` (`PHONE_INVALID` / `PHONE_ALREADY_REGISTERED` / `RATE_LIMITED`) | Server rejects signup                                            |
| `otp_viewed`       | S      | `challenge_id`                                                               | OTP screen served                                                |
| `otp_verified`     | S      | `challenge_id`, `attempts_used`                                              | OTP accepted                                                     |
| `otp_failed`       | S      | `challenge_id`, `attempts_used`, `error_code`                                | OTP rejected                                                     |
| `otp_resent`       | S      | `challenge_id`, `resend_count`                                               | Resend requested                                                 |
| `otp_abandoned`    | S      | `challenge_id`                                                               | 10 min after `otp_viewed` with no verify, and no `change_number` |

#### License

| Event                       | Source | Properties                                                     | Fires when                  |
| --------------------------- | ------ | -------------------------------------------------------------- | --------------------------- |
| `license_viewed`            | S      | `entry_mode` (`direct` / `url_param` / `post_signup`)          | License screen served       |
| `license_submitted`         | S      | `key_prefix` (first 6 chars only), `entry_mode`                | Validation request received |
| `license_validated`         | S      | `key_prefix`, `tier`, `issuer`, `conflict_type`, `duration_ms` | Validation success          |
| `license_validation_failed` | S      | `key_prefix`, `error_code`                                     | Validation rejected         |
| `license_conflict_shown`    | S      | `conflict_type`, `recommended_tier`, `license_tier`            | Conflict notice rendered    |

#### Provisioning

| Event                    | Source | Properties                                    | Fires when                           |
| ------------------------ | ------ | --------------------------------------------- | ------------------------------------ |
| `provisioning_started`   | S      | `workspace_id`, `tier_effective`              | `POST /workspace/provision` accepted |
| `provisioning_completed` | S      | `workspace_id`, `duration_ms`, `steps_count`  | Status → `ready`                     |
| `provisioning_failed`    | S      | `workspace_id`, `error_code`, `attempt_count` | Status → `failed`                    |
| `provisioning_retried`   | S      | `workspace_id`, `attempt_count`               | User clicks retry                    |

#### App first view

| Event                       | Source | Properties                                                | Fires when                                  |
| --------------------------- | ------ | --------------------------------------------------------- | ------------------------------------------- |
| `app_first_viewed`          | S      | `workspace_id`, `tier_effective`, `modules_enabled_count` | First authenticated load after provisioning |
| `onboarding_task_viewed`    | S      | `task_id`, `category`                                     | Checklist rendered                          |
| `onboarding_task_completed` | S      | `task_id`, `category`, `days_since_provisioning`          | Task checked off                            |
| `upgrade_banner_shown`      | S      | `banner_type` (`upgrade_suggested` / `override_notice`)   | Banner rendered                             |
| `upgrade_banner_clicked`    | C      | `banner_type`                                             | —                                           |

#### Conflict / consistency diagnostics

| Event                | Source | Properties                          | Fires when                                        |
| -------------------- | ------ | ----------------------------------- | ------------------------------------------------- |
| `answer_conflict`    | S      | `rule_id`, `node_ids`, `resolution` | Post-submit consistency check (File 02 §11) fires |
| `scoring_zero_score` | S      | `profile_id`                        | Scoring engine returns all-zero (§File 03 §12)    |

### 4.5 Events explicitly **not** tracked

- Hover events (no product decision depends on them in v1).
- Scroll depth on the landing page (the page is short by design).
- Every keystroke in the license key field (privacy risk, no value).
- Password-equivalent input content (there are no passwords, but the rule stands).
- Any event containing a phone number, full name, business name, or license key in the payload.

---

## 5. Funnel definitions

A funnel in this document is always **ordered, user-scoped, and strictly forward in time**. A user who skips a step (e.g. enters a license directly via `LICENSE_FIRST`) is counted in the funnel variant, not forced into the primary sequence.

### 5.1 Primary funnel (`QUESTIONNAIRE_FIRST`)

```
Step 1  landing_viewed
Step 2  questionnaire_started
Step 3  questionnaire_submitted
Step 4  signup_submitted
Step 5  otp_verified
Step 6  license_validated
Step 7  provisioning_completed
Step 8  app_first_viewed
```

**Denominator** for step _n_ is the number of unique users who reached step _n−1_. Step 1's denominator is unique visitors to the landing page in the period.

### 5.2 Secondary funnel (`LICENSE_FIRST`)

```
Step 1  license_viewed       (entry_mode = "direct" or "url_param")
Step 2  license_validated
Step 3  signup_submitted     (only if account did not exist)
Step 4  otp_verified
Step 5  provisioning_completed
Step 6  app_first_viewed
```

Users who arrive with an existing account skip steps 3–4; the funnel reports the skip explicitly rather than forcing them backward.

### 5.3 Short-questionnaire funnel

```
Step 1  license_validated
Step 2  questionnaire_started   (short variant)
Step 3  questionnaire_submitted
Step 4  provisioning_completed
Step 5  app_first_viewed
```

### 5.4 Micro-funnel: questionnaire node drop-off

For each node in File 02, report:

- **Views:** `question_viewed` count for `node_id`.
- **Answers:** `question_answered` count for `node_id`.
- **Completion rate:** answers ÷ views for that node.
- **Median `elapsed_ms`:** a node with a high completion rate but a long median time is a _confusing_ node; a node with a low completion rate is an _abandonment_ node. They need different fixes.

This micro-funnel is diagnostic, not a target. Do not set a "completion rate target" for a single node — the only target that matters is end-to-end.

---

## 6. Success metrics

### 6.1 North Star

> **Activated workspaces per week.**

**Definition:** a workspace is _activated_ when all of the following are true within 14 days of provisioning:

- `provisioning_completed` occurred.
- `app_first_viewed` occurred.
- At least **3** distinct `onboarding_task_completed` events occurred (from the generated checklist, File 02 §9).
- The user logged in at least once after day 1 (i.e. `last_login_at` > `provisioning_completed_at + 24h`).

This definition is deliberately stricter than "signed up" and looser than "paid". It measures whether the personalized workspace actually became a working tool, not whether the funnel produced an account. The onboarding-checklist completion benchmark sits around 19% across SaaS companies[reference:1], so 3 tasks within 14 days is a demanding but reasonable bar for an activated user.

**Why this is the North Star, and not signups:** signups are a leading indicator of the funnel, not of the product. A signup that never opens the workspace is a cost (support, infrastructure), not a success. Activation is the earliest point at which the personalized configuration has a chance to prove its value.

### 6.2 Primary funnel metrics

| Metric                                    | Definition                                          | v1 target (initial, to be revised after 200 completions) | External reference                                                                                                                                                                              |
| ----------------------------------------- | --------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Landing → questionnaire start             | `questionnaire_started` ÷ unique `landing_viewed`   | ≥ 35%                                                    | SaaS landing page median conversion ~3.8%[reference:2]; but that is to _lead_, not to a low-commitment first question. A questionnaire start is cheaper than a signup, so the target is higher. |
| Questionnaire start → submit              | `questionnaire_submitted` ÷ `questionnaire_started` | ≥ 60%                                                    | No external comparable; this is your baseline to set.                                                                                                                                           |
| Submit → signup submit                    | `signup_submitted` ÷ `questionnaire_submitted`      | ≥ 45%                                                    | —                                                                                                                                                                                               |
| Signup submit → OTP verified              | `otp_verified` ÷ `signup_submitted`                 | ≥ 80%                                                    | OTP delivery in Iran is generally reliable via Kavenegar/SMS.ir[reference:3], but SMS delivery failures and user abandonment are real; 80% is conservative.                                     |
| OTP verified → license validated          | `license_validated` ÷ `otp_verified`                | ≥ 50%                                                    | Depends heavily on reseller key distribution; will vary widely.                                                                                                                                 |
| License validated → provisioning complete | `provisioning_completed` ÷ `license_validated`      | ≥ 95%                                                    | Infrastructure metric; anything below 95% is an engineering bug.                                                                                                                                |
| Provisioning complete → app first view    | `app_first_viewed` ÷ `provisioning_completed`       | ≥ 90%                                                    | —                                                                                                                                                                                               |
| **End-to-end**                            | `app_first_viewed` ÷ `landing_viewed`               | **≥ 8%**                                                 | Signup-to-activation averages ~37%[reference:4]; this end-to-end target assumes a low-friction questionnaire as the top of funnel.                                                              |
| **Activation**                            | activated workspaces ÷ `provisioning_completed`     | **≥ 25%**                                                | Onboarding checklist completion benchmark ~19%[reference:5]; 25% is a modest stretch.                                                                                                           |

**These targets are placeholders.** They exist so that the team has a shared expectation before the first month of data. After 200 questionnaire submissions, replace each target with the observed rate from the best-performing week, and set the target as a 10% improvement on that baseline. Do not tune targets before you have a baseline.

### 6.3 Tier and segment metrics

Break every funnel metric by:

- `tier_recommended` (LIGHT / SME / ENTERPRISE)
- `vertical` (retail / service / manufacturing / contracting / hybrid)
- `confidence` (high / medium / low)
- `entry_mode` (questionnaire-first / license-first / short-questionnaire)
- `referrer` / `utm_source` (grouped: direct, search, social, reseller, other)

The purpose is not to find the "best" segment. It is to find **where the funnel is structurally broken** for a segment. A 5% end-to-end rate for LIGHT/retail and a 40% rate for SME/service is not a "win" for SME; it is a signal that the LIGHT/retail path has a defect that needs fixing before any growth spend.

### 6.4 Diagnostic metrics

These do not have targets. They are read when a funnel metric moves unexpectedly.

| Metric                                              | What it tells you                                                                                                |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Median `elapsed_ms` per `node_id`                   | Which questions are slow (confusing) vs fast (clear)                                                             |
| `question_back_clicked` rate per node               | Which questions users want to revise — often a sign of ambiguous wording                                         |
| `questionnaire_abandoned` position distribution     | Where users give up; a spike at node _n_ is the highest-priority UX bug                                          |
| `result_tier_overridden` rate                       | Whether the scoring is misaligned (§File 03 §13)                                                                 |
| `otp_resent` rate per `challenge_id`                | SMS delivery quality; a rising rate is a provider issue                                                          |
| `license_validation_failed` error-code distribution | Whether reseller keys are malformed, expired, or mis-delivered                                                   |
| `provisioning_completed` p95 `duration_ms`          | Whether the provisioning service is degrading before it fails                                                    |
| `onboarding_task_completed` by `task_id`            | Which checklist items are actually being used; tasks completed by <5% of users in 30 days should be reconsidered |
| `answer_conflict` count by `rule_id`                | Which consistency rules fire in practice; a rule that fires often means the questions themselves are ambiguous   |

### 6.5 Guardrail metrics

Do not optimize the funnel at the expense of these.

| Guardrail                                                      | Threshold                            | Why                                                                                                            |
| -------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `signup_failed` rate with `RATE_LIMITED`                       | < 2% of `signup_submitted`           | A high rate means legitimate users are being blocked by an overly aggressive rate limit                        |
| `otp_failed` rate with `OTP_ATTEMPTS_EXCEEDED`                 | < 3%                                 | High rate indicates either SMS delivery failure or a confusing OTP UX                                          |
| `license_validation_failed` with `LICENSE_SERVICE_UNAVAILABLE` | < 1%                                 | Dependency health                                                                                              |
| `provisioning_failed` rate                                     | < 2%                                 | Engineering quality                                                                                            |
| `questionnaire_abandoned` at node 1                            | < 25% of `questionnaire_started`     | If a quarter of users abandon on the first question, the first question (or the landing page promise) is wrong |
| Support tickets per 100 activated workspaces                   | Stable or declining month-over-month | The funnel should reduce support load, not shift it                                                            |

---

## 7. Dashboard specifications

Three dashboards. No more in v1. Every chart answers a question someone will actually ask in a weekly review.

### 7.1 Dashboard 1 — Funnel Health (weekly review)

**Audience:** product, engineering, growth.
**Refresh:** daily.

| Widget                | Type                                            | Definition                                                           |
| --------------------- | ----------------------------------------------- | -------------------------------------------------------------------- |
| End-to-end conversion | Big number + trend                              | `app_first_viewed` ÷ `landing_viewed`, current week vs prior 4 weeks |
| Activation rate       | Big number + trend                              | Activated workspaces ÷ `provisioning_completed`                      |
| Funnel step-by-step   | Horizontal bar, one row per step (§5.1)         | Counts and step-to-step rates                                        |
| Abandonment by node   | Bar chart                                       | `questionnaire_abandoned` grouped by `last_node_id`                  |
| Tier distribution     | Stacked bar                                     | `questionnaire_submitted` grouped by `tier_recommended`              |
| Override rate         | Line                                            | `result_tier_overridden` ÷ `result_viewed`                           |
| Guardrail panel       | Table of 6 metrics (§6.5) with red/green status | —                                                                    |

### 7.2 Dashboard 2 — Questionnaire Diagnostics (ad hoc)

**Audience:** UX, copywriter, product.
**Refresh:** daily.

| Widget                       | Type                                                            | Definition                                                               |
| ---------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Node completion table        | Table: node_id, views, answers, completion %, median elapsed_ms | One row per node, sortable                                               |
| Back-navigation heatmap      | Bar chart                                                       | `question_back_clicked` grouped by `from_node_id`                        |
| Answer distribution per node | Stacked bar per node                                            | Which options are chosen; a 90/10 split may mean one option is redundant |
| Rationale display frequency  | Table                                                           | How often each rationale string appears on `result_viewed`               |
| Conflict rule frequency      | Table                                                           | `answer_conflict` grouped by `rule_id`                                   |

### 7.3 Dashboard 3 — Acquisition & License (weekly, growth + sales)

**Audience:** growth, sales, reseller management.
**Refresh:** daily.

| Widget                      | Type         | Definition                                                                         |
| --------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| Traffic by source           | Stacked area | `landing_viewed` grouped by `utm_source` / `referrer` bucket                       |
| Conversion by source        | Table        | End-to-end rate per source                                                         |
| License validation outcomes | Pie + table  | `license_validated` vs `license_validation_failed`, grouped by `error_code`        |
| Conflict types              | Bar          | `license_conflict_shown` grouped by `conflict_type`                                |
| Entry mode split            | Donut        | `license_viewed` grouped by `entry_mode`                                           |
| Reseller key health         | Table        | Validation success rate by `key_prefix` prefix group (if prefixes encode reseller) |

---

## 8. Experimentation plan

### 8.1 Principles

1. **No experiment before baseline.** You need at least 200 completed questionnaires (or 4 weeks, whichever is longer) to establish a baseline before you can detect a meaningful lift. Running an A/B test on day 3 produces noise.
2. **One primary metric per experiment.** Secondary metrics are for guardrails, not for claiming victory.
3. **Pre-register the hypothesis and the minimum detectable effect.** Write it down before launching. "We think shortening the rationale to 2 bullets will increase `result_cta_clicked` by at least 3 percentage points" is a test. "We think this will be better" is not.
4. **Do not A/B test the scoring weights.** The scoring engine is deterministic and its output affects legal/tax classification hints; testing weights on live users is unethical. Tune weights offline against historical answers (§8.4).

### 8.2 Candidate experiments (ordered by expected impact)

| #   | Hypothesis                                                                                                                                              | Variant                      | Primary metric                             | Guardrail                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------- |
| E1  | A shorter landing headline (≤ 6 words) increases `questionnaire_started`                                                                                | Headline copy                | `landing_viewed` → `questionnaire_started` | Bounce rate (client-side proxy)                                                    |
| E2  | Showing "سؤال ۱ از ۶" on the first node (vs no counter) reduces first-node abandonment                                                                  | Progress indicator on node 1 | `questionnaire_abandoned` at `q_activity`  | End-to-end completion                                                              |
| E3  | The lead-capture modal (§File 01 §9) placed **after** the rationale (vs before) increases `result_report_requested` without reducing `signup_submitted` | Modal position               | `result_report_requested`                  | `signup_submitted`                                                                 |
| E4  | A shorter signup form (drop business name) increases `signup_submitted` → `otp_verified`                                                                | Form fields                  | `otp_verified` ÷ `signup_submitted`        | `onboarding_task_completed` within 7 days (business name may feed personalization) |
| E5  | Pre-filling the license field from `?license=` and auto-submitting increases `license_validated` for the `LICENSE_FIRST` path                           | Auto-submit on param         | `license_validated` ÷ `license_viewed`     | `license_validation_failed` rate                                                   |

Each experiment runs for a minimum of **2 full weeks** or until **95% confidence with a minimum sample of 1,000 per arm**, whichever is longer. Sequential testing is not permitted; use a fixed-horizon test.

### 8.3 What not to experiment on

- The three-tier structure (LIGHT/SME/ENTERPRISE). Changing it changes the product, not a funnel variant.
- The license-wins-over-recommendation rule (File 01 §6). This is a correctness invariant, not a growth lever.
- The OTP-only auth model. Reintroducing passwords is a product decision, not an experiment.
- Any variant that would expose one user to a materially worse recommendation than another. Recommendations must be consistent for the same answers.

### 8.4 Offline scoring experiments

When you want to change `config/scoring.rules.json` (File 03 §9), you do **not** run an online A/B test. Instead:

1. Export the last 200 `questionnaire_submitted` events with their `answers` and `score_breakdown`.
2. Run the new rules against those answers in a staging environment.
3. Compare: tier distribution, override rate that _would have_ occurred, and any change in `tax_group_hint` or `reporting_level` that would affect legal classification.
4. Review the diff with an accountant or product advisor before deploying.
5. Deploy the new rules, bump `version`, and monitor the next 50 submissions for unexpected overrides.

This is safer than an online test, it is faster, and it does not expose any user to a recommendation that the current rules would not have produced.

---

## 9. Data governance

### 9.1 PII boundary

- The analytics warehouse receives **no** phone numbers, full names, business names, or license keys.
- The `audit_event` table (File 04 §4.8) may contain a `key_prefix` (first 6 characters) for support, but never the full key.
- Any dashboard that needs to join PII (e.g. for a support investigation) uses a separate, access-controlled reporting role and is not exposed to the general product team.

### 9.2 Retention

| Data          | Retention in warehouse | Rule                                                                                                                |
| ------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Client events | 90 days                | Aggregated into daily rollups, then raw rows deleted                                                                |
| Server events | 2 years                | Aligned with `audit_event` retention (File 04 §9)                                                                   |
| Raw `answers` | Indefinite             | Required for offline scoring experiments and for re-provisioning; stored in the transactional DB, not the warehouse |
| Dashboards    | Live                   | Query the warehouse; no separate copy                                                                               |

### 9.3 Internal users

Every event carries `is_internal`. Internal users are identified server-side from a maintained allowlist. Internal events are stored but excluded from all funnel and guardrail calculations. A dashboard that includes internal users by mistake will silently inflate every metric; the exclusion is enforced in the query layer, not in the dashboard configuration, so it cannot be accidentally toggled off.

### 9.4 Consent

The lead-capture modal (File 01 §9) includes an opt-in checkbox for marketing SMS. The analytics events for lead capture (`result_report_requested`) carry `opt_in_marketing` as a boolean. No marketing SMS is sent to a user whose `opt_in_marketing` is false, regardless of any other signal. This is a legal requirement in Iran under the e-commerce and data protection framework, and it is also the right thing to do.

---

## 10. Implementation checklist

Before the funnel goes live, verify:

- [ ] Every **S** event in §4.4 is emitted server-side from the correct endpoint, after the transaction commits.
- [ ] Every **C** event is emitted client-side with `source: "client"`.
- [ ] The standard envelope (§4.3) is populated on every event.
- [ ] `is_internal` is set on every event and enforced in the query layer.
- [ ] No event payload contains PII (automated schema validation rejects any property named `phone`, `name`, `license_key`, or `business_name`).
- [ ] Funnel definitions (§5) are implemented as saved queries, not ad-hoc dashboard filters.
- [ ] The North Star (§6.1) and the activation rule are implemented as a single, reusable query — every dashboard that shows activation uses the same query.
- [ ] Guardrail metrics (§6.5) are wired to alert (email or Slack) when they breach the threshold for two consecutive days.
- [ ] The experiment assignment key is stable per `qsid` (not per session), so a returning user sees the same variant.
- [ ] All event schemas are documented in a schema registry (even a JSON file in the repo is enough for v1) so that a new engineer can see the full list without reading code.

---

## 11. Open questions

| ID   | Question                                                                                                                                                                                                                                                                    | Needed by              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| O-08 | Is the primary success metric **signups**, **license activations**, or **activated workspaces**? This document assumes activated workspaces (§6.1); if the business prioritizes a different metric, the North Star changes and the dashboard set changes with it.           | Before dashboard build |
| —    | What is the baseline traffic volume? If the landing page receives fewer than 500 unique visitors per week, A/B tests (§8) cannot reach significance in a reasonable time, and the experimentation plan should be replaced with qualitative research for the first 3 months. | Before E1 launch       |
| —    | Who owns the analytics warehouse? If it does not exist yet, §3 must specify whether to build it (ClickHouse/BigQuery) or to start with Postgres read replicas and migrate later.                                                                                            | Before instrumentation |

---

## 12. Changelog

| Version | Date | Change                                                                                               |
| ------- | ---- | ---------------------------------------------------------------------------------------------------- |
| 0.1     | —    | Initial event taxonomy, funnel definitions, North Star, dashboards, experimentation plan, governance |
