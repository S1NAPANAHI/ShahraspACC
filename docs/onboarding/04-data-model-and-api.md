# 04 — Data Model & API

**Parent:** `00-overview-and-scope.md`, `01-user-journey-and-states.md`, `02-questionnaire-spec.md`, `03-scoring-and-recommendation.md`
**Status:** Draft v0.1
**Language policy:** Technical content English. All user-facing error strings in Farsi.

---

## 1. Purpose

Defines the **persistence model** and **HTTP API contract** that connect the questionnaire, signup, license activation, and provisioning steps described in File 01.

This is the integration document. The frontend (File 05) and the provisioning service both code against this contract. Any change to an endpoint, field, or error code in this file is a **breaking change** and must be versioned.

---

## 2. Architectural overview

```
┌─────────────────┐        ┌──────────────────────┐
│  Browser (SPA)  │◄──────►│  API Gateway / BFF   │
│  React/Vue      │  HTTPS │  (Node or Python)    │
└─────────────────┘        └──────────┬───────────┘
                                      │
              ┌───────────────────────┼───────────────────────┐
              ▼                       ▼                       ▼
     ┌────────────────┐     ┌──────────────────┐     ┌────────────────┐
     │  Primary DB    │     │  Scoring Engine  │     │  SMS Provider  │
     │  Postgres      │     │  (in-process)    │     │  Kavenegar /   │
     └────────────────┘     └──────────────────┘     │  Ghasedak /    │
              │                                     │  SMS.ir        │
              │                                     └────────────────┘
              ▼
     ┌────────────────┐     ┌──────────────────┐     ┌────────────────┐
     │  Session /     │     │  License Service │     │  Provisioning  │
     │  Cache (Redis) │     │  (internal or    │     │  Service       │
     └────────────────┘     │  external)       │     │  (async)       │
                            └──────────────────┘     └────────────────┘
```

### 2.1 Component responsibilities

| Component            | Responsibility                                       | Owned by this project? |
| -------------------- | ---------------------------------------------------- | ---------------------- |
| Browser SPA          | Questionnaire UI, state machine, calls this API      | Yes                    |
| API Gateway / BFF    | Auth, validation, orchestration, all endpoints below | Yes                    |
| Primary DB           | Persistent storage for all entities in §4            | Yes                    |
| Scoring Engine       | Pure function: answers → profile (File 03)           | Yes, in-process        |
| SMS Provider         | OTP delivery, notifications                          | Third-party            |
| License Service      | Validates keys, returns entitlements                 | **Depends on O-01**    |
| Provisioning Service | Creates the user's workspace                         | **Depends on O-07**    |

### 2.2 Proposed stack (non-binding)

Aim for the shortest path to a working system. A recommendation:

- **Backend:** Node.js + TypeScript (Fastify) or Python (FastAPI). Both are fine; pick what the team knows.
- **DB:** PostgreSQL 15+. Use `jsonb` for the `profile` and `answers` blobs; keep queryable fields as real columns.
- **Cache / sessions:** Redis for OTP rate limits and anonymous session lookups.
- **Auth:** JWT access token (15 min) + refresh token (30 days, rotating).
- **SMS:** Abstract behind a `SmsProvider` interface with Kavenegar, Ghasedak, SMS.ir adapters.
- **Async work:** a job queue (BullMQ, Celery, or a DB-backed queue) for provisioning and notifications.
- **Deployment:** single region close to Iran or a regional mirror; Sana and license services are the latency-critical dependencies.

None of this is required by the contract; it is the assumed shape.

---

## 3. Conventions

### 3.1 Base URL and versioning

- Base: `https://api.{domain}/api/v1`
- All breaking changes go to `/api/v2`; `/api/v1` remains live for at least 90 days after `/api/v2` launch.
- Additive changes (new optional field, new enum value) do not require a version bump but must be listed in the changelog.

### 3.2 Content type

`application/json; charset=utf-8` for all requests and responses. `multipart/form-data` only for file uploads (not in v1).

### 3.3 Authentication

Two levels.

| Level         | Mechanism                                            | Used by                         |
| ------------- | ---------------------------------------------------- | ------------------------------- |
| Anonymous     | `qsid` cookie (HttpOnly, SameSite=Lax, 30d)          | Questionnaire endpoints         |
| Authenticated | `Authorization: Bearer <access_token>`               | Signup-completed user endpoints |
| Admin         | `Authorization: Bearer <admin_token>` + IP allowlist | Rules config, lead inspection   |

The `qsid` cookie is not an auth credential. It identifies an anonymous session so answers can be resumed. If the cookie is missing, the server issues one on the first `POST /questionnaire/session`.

### 3.4 Error envelope

Every non-2xx response returns:

```json
{
  "error": {
    "code": "OTP_EXPIRED",
    "message_fa": "زمان کد به پایان رسیده. کد جدید دریافت کنید.",
    "message_en": "OTP expired",
    "trace_id": "0af7651916cd43dd",
    "details": {}
  }
}
```

- `message_fa` is always present and is what the frontend displays.
- `message_en` is for logs and debugging only; never shown to users.
- `details` carries field-level errors when relevant.
- `trace_id` is generated per request and echoed in server logs.

### 3.5 HTTP status usage

| Code | Use                                               |
| ---- | ------------------------------------------------- |
| 200  | Success with body                                 |
| 201  | Resource created                                  |
| 202  | Accepted (async; provisioning queued)             |
| 204  | Success, no body (logout)                         |
| 400  | Validation error (shape, format)                  |
| 401  | Missing or invalid auth                           |
| 403  | Auth present, not permitted                       |
| 404  | Resource not found                                |
| 409  | Conflict (e.g. phone already registered)          |
| 410  | Gone (expired profile_token)                      |
| 422  | Semantically invalid (e.g. node order violation)  |
| 429  | Rate limited                                      |
| 500  | Server error                                      |
| 503  | Dependency unavailable (SMS, license service, DB) |

### 3.6 Idempotency

Endpoints that create resources accept an `Idempotency-Key` header (UUID v4). Duplicate requests within 24 hours return the original response with `Idempotency-Replayed: true`.

Required on: `POST /auth/otp/request`, `POST /license/validate`, `POST /workspace/provision`.

### 3.7 Rate limits

Per IP and per `qsid` / per user, whichever is more restrictive.

| Endpoint                      | Limit                                |
| ----------------------------- | ------------------------------------ |
| `POST /questionnaire/session` | 10 / hour / IP                       |
| `POST /questionnaire/submit`  | 10 / hour / qsid                     |
| `POST /auth/otp/request`      | 3 / 10 min / phone, 10 / day / phone |
| `POST /auth/otp/verify`       | 5 / 10 min / challenge               |
| `POST /license/validate`      | 10 / hour / user                     |
| All other endpoints           | 60 / min / user                      |

Exceeding returns `429` with `Retry-After` header.

### 3.8 Timestamps

All timestamps stored and transmitted in **UTC ISO 8601** (`2026-12-05T14:30:00Z`). The frontend converts to Jalali for display. Never store or transmit Jalali dates as strings on the API boundary.

### 3.9 Numbers and identifiers

- All IDs are **UUID v4** unless stated otherwise (`profile_id` and `workspace_id` are human-readable but unique).
- Phone numbers are stored **E.164 without the `+`** (e.g. `989121234567`). Validation accepts Farsi or Latin digits and normalizes.
- Monetary values are integers in the smallest currency unit (Rial), never floats.

---

## 4. Entity model

Eight entities. All tables include `created_at TIMESTAMPTZ NOT NULL DEFAULT now()` and `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()` unless noted.

### 4.1 `anonymous_session`

| Column            | Type                        | Notes                                                             |
| ----------------- | --------------------------- | ----------------------------------------------------------------- |
| `id`              | UUID PK                     | Sent as `qsid` cookie                                             |
| `ip_hash`         | TEXT                        | SHA-256 of IP + pepper; for rate limiting, not for identification |
| `user_agent_hash` | TEXT                        | SHA-256                                                           |
| `answers`         | JSONB                       | `{ "q_activity": "activity_products", ... }`                      |
| `current_node`    | TEXT                        | Last answered node ID                                             |
| `started_at`      | TIMESTAMPTZ                 |                                                                   |
| `last_seen_at`    | TIMESTAMPTZ                 |                                                                   |
| `completed_at`    | TIMESTAMPTZ NULL            | Set on submit                                                     |
| `profile_id`      | UUID NULL FK → `profile.id` | Set on submit                                                     |
| `lead_phone`      | TEXT NULL                   | If user consented to lead capture (File 01 §9)                    |
| `lead_opt_in`     | BOOL DEFAULT false          |                                                                   |
| `deleted_at`      | TIMESTAMPTZ NULL            | Soft delete for retention                                         |

Indexes: `last_seen_at`, `completed_at`, `lead_phone` (partial, where not null).

### 4.2 `profile`

| Column                  | Type                                  | Notes                                               |
| ----------------------- | ------------------------------------- | --------------------------------------------------- |
| `id`                    | UUID PK                               |                                                     |
| `anonymous_session_id`  | UUID FK → `anonymous_session.id` NULL | Null after user binds                               |
| `user_id`               | UUID FK → `user.id` NULL              | Set after signup                                    |
| `profile_id_human`      | TEXT UNIQUE                           | e.g. `retail_light_simple_a3f9c1e2` (File 03 §10.4) |
| `answers`               | JSONB                                 | Frozen copy of answers at submit time               |
| `flags`                 | JSONB                                 | Merged flags (File 02 §6)                           |
| `tier_recommended`      | TEXT                                  | `LIGHT` / `SME` / `ENTERPRISE`                      |
| `tier_chosen`           | TEXT NULL                             | Set if user overrides                               |
| `confidence`            | TEXT                                  | `high` / `medium` / `low`                           |
| `reporting_level`       | TEXT                                  | `simple_income_expense` / `full_double_entry`       |
| `tax_group_hint`        | TEXT                                  | `group_1` / `group_2` / `group_3` / `unknown`       |
| `modules`               | JSONB                                 | Enabled/disabled modules                            |
| `defaults`              | JSONB                                 | Chart template, fiscal year, etc.                   |
| `rationale`             | JSONB                                 | Array of Farsi strings                              |
| `onboarding_tasks`      | JSONB                                 | Array of `{ id, label_fa, category, status }`       |
| `score_breakdown`       | JSONB                                 | From scoring engine (File 03 §9.3)                  |
| `scoring_rules_version` | TEXT                                  | e.g. `"1.0"`                                        |
| `profile_hash`          | TEXT                                  | SHA-256 of sorted modules+defaults                  |
| `provisioned_at`        | TIMESTAMPTZ NULL                      |                                                     |

Indexes: `profile_id_human`, `user_id`, `profile_hash`.

### 4.3 `user`

| Column              | Type             | Notes                              |
| ------------------- | ---------------- | ---------------------------------- |
| `id`                | UUID PK          |                                    |
| `phone_e164`        | TEXT UNIQUE      | Normalized, e.g. `989121234567`    |
| `full_name`         | TEXT             |                                    |
| `business_name`     | TEXT NULL        |                                    |
| `status`            | TEXT             | `active` / `suspended` / `deleted` |
| `terms_accepted_at` | TIMESTAMPTZ      | Required                           |
| `last_login_at`     | TIMESTAMPTZ NULL |                                    |

No password field. Auth is OTP-only (File 00, A‑03).

### 4.4 `otp_challenge`

| Column        | Type             | Notes                                                  |
| ------------- | ---------------- | ------------------------------------------------------ |
| `id`          | UUID PK          | Returned as `challenge_id`                             |
| `phone_e164`  | TEXT             |                                                        |
| `code_hash`   | TEXT             | bcrypt or SHA-256 + pepper; never store the plain code |
| `attempts`    | INT DEFAULT 0    |                                                        |
| `expires_at`  | TIMESTAMPTZ      | 120s from creation                                     |
| `consumed_at` | TIMESTAMPTZ NULL |                                                        |
| `purpose`     | TEXT             | `signup` / `login` / `resend`                          |

Index: `(phone_e164, purpose, created_at DESC)` for rate limiting.

### 4.5 `session` (authenticated)

| Column               | Type                | Notes              |
| -------------------- | ------------------- | ------------------ |
| `id`                 | UUID PK             |                    |
| `user_id`            | UUID FK → `user.id` |                    |
| `refresh_token_hash` | TEXT                |                    |
| `refresh_expires_at` | TIMESTAMPTZ         | 30 days            |
| `revoked_at`         | TIMESTAMPTZ NULL    |                    |
| `device_hint`        | TEXT NULL           | User-Agent summary |

Access tokens are **stateless JWTs** (15 min). Only refresh tokens are persisted, as hashes.

### 4.6 `license`

| Column          | Type                     | Notes                                                        |
| --------------- | ------------------------ | ------------------------------------------------------------ |
| `id`            | UUID PK                  |                                                              |
| `key_hash`      | TEXT UNIQUE              | SHA-256 of the normalized key; the plain key is never stored |
| `key_prefix`    | TEXT                     | First 6 chars for support lookup (e.g. `AB12CD`)             |
| `tier`          | TEXT                     | `LIGHT` / `SME` / `ENTERPRISE`                               |
| `entitlements`  | JSONB                    | Modules and limits allowed by this key                       |
| `seats`         | INT                      |                                                              |
| `seats_used`    | INT DEFAULT 0            |                                                              |
| `valid_from`    | TIMESTAMPTZ              |                                                              |
| `expires_at`    | TIMESTAMPTZ NULL         | Null = perpetual                                             |
| `bound_user_id` | UUID FK → `user.id` NULL | Bound on first activation                                    |
| `bound_at`      | TIMESTAMPTZ NULL         |                                                              |
| `status`        | TEXT                     | `issued` / `active` / `expired` / `revoked`                  |
| `issuer`        | TEXT                     | `internal` / `reseller` / `trial`                            |
| `external_ref`  | TEXT NULL                | Reseller invoice/order reference                             |

### 4.7 `workspace`

| Column                   | Type                       | Notes                                           |
| ------------------------ | -------------------------- | ----------------------------------------------- |
| `id`                     | UUID PK                    | Returned as `workspace_id`                      |
| `user_id`                | UUID FK → `user.id` UNIQUE | One workspace per user in v1                    |
| `profile_id`             | UUID FK → `profile.id`     |                                                 |
| `license_id`             | UUID FK → `license.id`     |                                                 |
| `tier_effective`         | TEXT                       | After conflict resolution (File 01 §6)          |
| `status`                 | TEXT                       | `pending` / `provisioning` / `ready` / `failed` |
| `provision_started_at`   | TIMESTAMPTZ NULL           |                                                 |
| `provision_completed_at` | TIMESTAMPTZ NULL           |                                                 |
| `provision_error`        | TEXT NULL                  | For support diagnostics                         |
| `external_workspace_ref` | TEXT NULL                  | ID from provisioning service if external        |

### 4.8 `audit_event`

Append-only. One row per significant action. Used for support, debugging, and analytics backup (the primary analytics sink is separate — File 06).

| Column        | Type        | Notes                                               |
| ------------- | ----------- | --------------------------------------------------- |
| `id`          | UUID PK     |                                                     |
| `occurred_at` | TIMESTAMPTZ |                                                     |
| `actor_type`  | TEXT        | `anonymous` / `user` / `admin` / `system`           |
| `actor_id`    | UUID NULL   | qsid or user id                                     |
| `event_type`  | TEXT        | e.g. `questionnaire_submitted`, `license_validated` |
| `payload`     | JSONB       | Event-specific                                      |
| `trace_id`    | TEXT        | Correlates with request logs                        |

Indexes: `occurred_at`, `(actor_id, occurred_at)`, `event_type`.

### 4.9 Entity relationship diagram

```mermaid
erDiagram
    ANONYMOUS_SESSION ||--o| PROFILE : produces
    PROFILE ||--o| USER : binds_to
    USER ||--o| WORKSPACE : owns
    USER ||--o{ SESSION : has
    OTP_CHALLENGE }o--|| USER : verifies_into
    LICENSE ||--o| WORKSPACE : entitles
    LICENSE }o--o| USER : bound_to
    WORKSPACE }o--|| PROFILE : shaped_by
    AUDIT_EVENT }o--o| USER : about
    AUDIT_EVENT }o--o| ANONYMOUS_SESSION : about
```

---

## 5. API endpoints

All paths are relative to `/api/v1`.

### 5.1 Questionnaire

#### `POST /questionnaire/session`

Create or resume an anonymous session.

**Auth:** none (cookie-based).

**Request:**

```json
{ "resume_if_exists": true }
```

**Response 200:**

```json
{
  "session_id": "9b2c...",
  "current_node": "q_activity",
  "answers": {},
  "started_at": "2026-12-05T14:00:00Z"
}
```

Sets `Set-Cookie: qsid=...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`.

**Errors:** `429` if rate limited.

---

#### `POST /questionnaire/answer`

Record one answer. Called on every node transition (debounced client-side, 2s).

**Auth:** `qsid` cookie required.

**Request:**

```json
{
  "node_id": "q_activity",
  "option_id": "activity_products",
  "elapsed_ms": 3400
}
```

**Response 200:**

```json
{
  "accepted": true,
  "next_node": "q_retail_stock",
  "progress": { "position": 2, "total": 8 }
}
```

**Errors:**

| Code                | When                                                     |
| ------------------- | -------------------------------------------------------- |
| `NODE_INVALID`      | `node_id` not in inventory                               |
| `OPTION_INVALID`    | `option_id` not valid for that node                      |
| `NODE_OUT_OF_ORDER` | Answer given for a node not reachable from current state |
| `SESSION_NOT_FOUND` | Cookie missing or expired                                |

The server recomputes `next_node` from the branch map (File 02 §5) — the client never decides the next question on its own. This keeps the server authoritative and makes replaying a session straightforward.

---

#### `POST /questionnaire/submit`

Finalize the session, run scoring, create a `profile`, and return the result object.

**Auth:** `qsid` cookie required.

**Request:** empty body (answers already recorded).

**Response 200:**

```json
{
  "profile_token": "eyJhbGciOiJIUzI1NiIs...",
  "profile_token_expires_at": "2026-12-06T14:30:00Z",
  "result": {
    "profile_id": "retail_light_simple_a3f9c1e2",
    "tier_recommended": "LIGHT",
    "confidence": "high",
    "reporting_level": "simple_income_expense",
    "tax_group_hint": "group_3",
    "rationale": [
      "فروش عمدتاً حضوری و خرده‌فروشی است؛ صندوق فروش فعال شد.",
      "یک انبار دارید؛ انبارداری ساده تنظیم شد.",
      "بخش حقوق و دستمزد خاموش ماند تا نرم‌افزار ساده‌تر بماند."
    ],
    "modules_enabled": ["invoicing", "inventory", "pos", "vat"],
    "modules_disabled": ["payroll", "cheques", "multi_currency", "projects", "fixed_assets"],
    "onboarding_tasks_count": 5,
    "upgrade_suggested": false,
    "override_allowed": true
  }
}
```

`profile_token` is a signed JWT (HS256, 24h TTL) with payload `{ qsid, profile_id, tier_recommended, issued_at }`. It is **not** an auth token; it only lets the unauthenticated frontend pass the profile forward to signup and license validation.

**Errors:**

| Code                       | When                                                |
| -------------------------- | --------------------------------------------------- |
| `QUESTIONNAIRE_INCOMPLETE` | Required nodes unanswered                           |
| `SCORING_FAILED`           | Internal scoring error (log `trace_id`)             |
| `PROFILE_DUPLICATE`        | Session already submitted (return existing profile) |

On `PROFILE_DUPLICATE`, return 200 with the existing `profile_token` and result. Submission is idempotent.

---

#### `POST /questionnaire/reprovision`

Re-run onboarding for an authenticated user (File 01 §5, persona P3).

**Auth:** Bearer token.

**Request:** same as `/questionnaire/submit` but with a `mode: "short"` flag to use the short questionnaire if applicable.

**Response 200:** same shape as `/submit`, plus:

```json
{ "delta": { "modules_enabling": ["payroll", "multi_currency"], "modules_disabling": ["pos"] } }
```

**Errors:** `PROFILE_LOCKED` if the workspace has active transactions and the user has not acknowledged the reprovision warning. The frontend obtains acknowledgment and resends with `force: true`.

---

### 5.2 Lead capture (optional)

#### `POST /leads`

Attach a phone number to an anonymous session and send the report by SMS.

**Auth:** `qsid` cookie required.

**Request:**

```json
{
  "phone": "09121234567",
  "opt_in_marketing": true
}
```

**Response 200:**

```json
{ "lead_captured": true, "sms_sent": true }
```

**Errors:** `PROFILE_REQUIRED` (no submitted profile on session), `PHONE_INVALID`, `SMS_SEND_FAILED` (returns 200 with `sms_sent: false`, the frontend shows a soft retry).

---

### 5.3 Authentication

#### `POST /auth/otp/request`

**Auth:** none.

**Request:**

```json
{ "phone": "09121234567", "purpose": "signup", "profile_token": "eyJ..." }
```

`profile_token` is optional but recommended — it binds the pending signup to the profile and shortens the `LICENSE_ENTRY` path.

**Response 200:**

```json
{ "challenge_id": "c1f2...", "expires_in": 120, "resend_after": 60 }
```

**Errors:**

| Code                       | Farsi message                                                           |
| -------------------------- | ----------------------------------------------------------------------- |
| `PHONE_INVALID`            | «شماره موبایل معتبر وارد کنید (مثال: ۰۹۱۲۳۴۵۶۷۸۹)»                      |
| `PHONE_ALREADY_REGISTERED` | «این شماره قبلاً ثبت شده است. وارد شوید؟»                                |
| `RATE_LIMITED`             | «تعداد درخواست‌ها بیش از حد مجاز. لطفاً چند دقیقه بعد دوباره تلاش کنید.» |
| `SMS_UNAVAILABLE`          | «ارسال پیامک ممکن نشد. دوباره تلاش کنید.»                               |

`PHONE_ALREADY_REGISTERED` includes `details: { login_url: "/login?phone=0912..." }` for the frontend to link.

---

#### `POST /auth/otp/verify`

**Auth:** none.

**Request:**

```json
{
  "challenge_id": "c1f2...",
  "code": "123456",
  "profile_token": "eyJ...",
  "full_name": "علی رضایی",
  "business_name": "فروشگاه رضایی",
  "terms_accepted": true
}
```

On first verification (signup), `full_name`, `business_name`, and `terms_accepted` are required. On login, they are omitted.

**Response 200:**

```json
{
  "access_token": "eyJ...",
  "access_expires_in": 900,
  "refresh_token": "rft_...",
  "user": { "id": "u_...", "phone_e164": "989121234567", "full_name": "علی رضایی" },
  "has_workspace": false,
  "has_profile": true
}
```

`has_workspace` and `has_profile` drive the frontend's next screen: if `has_workspace`, go to `/app`; else if `has_profile`, go to `LICENSE_ENTRY`; else go to `SHORT_QUESTIONNAIRE`.

**Errors:**

| Code                    | Farsi message                                           |
| ----------------------- | ------------------------------------------------------- |
| `OTP_INVALID`           | «کد وارد شده صحیح نیست»                                 |
| `OTP_EXPIRED`           | «زمان کد به پایان رسیده. کد جدید دریافت کنید.»          |
| `OTP_ATTEMPTS_EXCEEDED` | «تعداد تلاش‌های ناموفق بیش از حد. کد جدید دریافت کنید.» |
| `TERMS_REQUIRED`        | «پذیرش قوانین الزامی است.»                              |

---

#### `POST /auth/refresh`

**Auth:** none (refresh token in body).

**Request:** `{ "refresh_token": "rft_..." }`

**Response 200:** new `access_token` and a rotated `refresh_token`. Old refresh token is revoked immediately.

**Errors:** `REFRESH_INVALID`, `REFRESH_EXPIRED`, `SESSION_REVOKED`.

---

#### `POST /auth/logout`

**Auth:** Bearer token.

**Response 204.** Revokes the current refresh token.

---

#### `GET /me`

**Auth:** Bearer token.

**Response 200:**

```json
{
  "user": {
    "id": "u_...",
    "phone_e164": "989121234567",
    "full_name": "علی رضایی",
    "business_name": "فروشگاه رضایی"
  },
  "workspace": {
    "id": "w_...",
    "status": "ready",
    "tier_effective": "LIGHT",
    "profile_id": "retail_light_simple_a3f9c1e2"
  }
}
```

`workspace` is `null` if not yet provisioned.

---

### 5.4 License

#### `POST /license/validate`

Validate a key, bind it to the authenticated user if not bound, and return entitlements.

**Auth:** Bearer token.

**Request:**

```json
{
  "key": "AB12-CD34-EF56-GH78",
  "profile_token": "eyJ..."
}
```

`profile_token` is optional. If present, the server compares `tier_recommended` with the license tier and computes the conflict outcome (File 01 §6).

**Response 200:**

```json
{
  "valid": true,
  "license": {
    "tier": "SME",
    "seats": 3,
    "seats_used": 1,
    "valid_from": "2026-11-01T00:00:00Z",
    "expires_at": "2027-11-01T00:00:00Z",
    "issuer": "reseller",
    "entitlements": {
      "modules": ["invoicing", "inventory", "receivables", "payroll", "projects", "vat", "sana"],
      "max_users": 3,
      "max_warehouses": 5,
      "support_level": "standard"
    }
  },
  "conflict": {
    "type": "upgrade_suggested",
    "recommended_tier": "ENTERPRISE",
    "message_fa": "بر اساس پاسخ‌های شما بستهٔ سازمانی مناسب‌تر است. اکنون با بستهٔ SME شروع می‌کنید. برای ارتقا با ما تماس بگیرید."
  },
  "next_step": "provision"
}
```

`conflict.type` is one of `none`, `upgrade_suggested`, `downgrade_available`, `tier_match`.

**Errors:**

| Code                          | Farsi message                                             |
| ----------------------------- | --------------------------------------------------------- |
| `LICENSE_NOT_FOUND`           | «کلید لایسنس معتبر نیست»                                  |
| `LICENSE_EXPIRED`             | «این کلید منقضی شده است. برای تمدید با ما تماس بگیرید.»   |
| `LICENSE_REVOKED`             | «این کلید غیرفعال شده است. با پشتیبانی تماس بگیرید.»      |
| `LICENSE_BOUND_OTHER`         | «این کلید قبلاً روی حساب دیگری فعال شده است.»              |
| `LICENSE_SEATS_EXHAUSTED`     | «ظرفیت کاربران این کلید تکمیل شده است.»                   |
| `LICENSE_NOT_YET_VALID`       | «این کلید از تاریخ … فعال می‌شود.»                        |
| `LICENSE_WRONG_PRODUCT`       | «این کلید برای محصول دیگری است.»                          |
| `LICENSE_SERVICE_UNAVAILABLE` | «سرویس تأیید لایسنس موقتاً در دسترس نیست. بعداً تلاش کنید.» |

Key format accepted: case-insensitive, dashes and spaces optional. The server normalizes to uppercase, strips separators, hashes, and looks up `key_hash`.

---

### 5.5 Provisioning

#### `POST /workspace/provision`

Queue workspace creation for the authenticated user.

**Auth:** Bearer token.

**Request:** empty body (all inputs are on the server: profile + license).

**Response 202:**

```json
{ "workspace_id": "w_...", "status": "pending", "poll_after_ms": 800 }
```

**Errors:** `LICENSE_NOT_ACTIVE`, `PROFILE_MISSING`, `WORKSPACE_EXISTS` (returns 409 with the existing workspace).

**Behavior:** idempotent. If a `pending` or `provisioning` workspace already exists, returns it with 200.

---

#### `GET /workspace/status`

**Auth:** Bearer token.

**Response 200:**

```json
{
  "workspace_id": "w_...",
  "status": "ready",
  "steps": [
    { "id": "accounts", "label_fa": "ساخت حساب‌ها", "status": "done" },
    { "id": "inventory", "label_fa": "تنظیم انبار", "status": "done" },
    { "id": "catalog", "label_fa": "آماده‌سازی فاکتورها", "status": "done" }
  ],
  "ready_at": "2026-12-05T14:31:22Z"
}
```

`status` is `pending`, `provisioning`, `ready`, or `failed`. If `failed`, include `error.message_fa`.

Frontend polls at 800ms → 1500ms → 2500ms → 4000ms, then every 5s up to 60s, then surfaces the failure state.

---

### 5.6 Onboarding

#### `GET /onboarding/tasks`

**Auth:** Bearer token.

**Response 200:**

```json
{
  "tasks": [
    {
      "id": "task_business_info",
      "label_fa": "اطلاعات کسب‌وکار را تکمیل کنید",
      "category": "setup",
      "status": "done",
      "order": 1
    },
    {
      "id": "task_vat_rate",
      "label_fa": "نرخ مالیات بر ارزش افزوده را بررسی کنید",
      "category": "compliance",
      "status": "pending",
      "order": 2
    }
  ]
}
```

#### `POST /onboarding/tasks/:task_id/complete`

**Auth:** Bearer token. Returns 204.

---

### 5.7 Admin

Admin endpoints require a separate `admin_token` and IP allowlist. They are not exposed on the public gateway.

| Endpoint                                | Purpose                                                        |
| --------------------------------------- | -------------------------------------------------------------- |
| `GET /admin/scoring-rules`              | Current rules config (File 03 §9)                              |
| `PUT /admin/scoring-rules`              | Replace rules; bumps `version`; audited                        |
| `POST /admin/license`                   | Issue a license key (generates and returns the plain key once) |
| `POST /admin/license/:id/revoke`        | Revoke                                                         |
| `GET /admin/leads`                      | Paginated lead list with filters                               |
| `GET /admin/profiles/:profile_id_human` | Inspect a profile, including score breakdown                   |

All admin actions write to `audit_event` with `actor_type: admin`.

---

## 6. License key format and validation

This section depends on **O‑01**. Two modes are supported; the API contract is the same in both.

### 6.1 Mode A — Internal issuance (proposed default)

- Keys are generated server-side as **Crockford base32**, 16 characters grouped in fours: `AB12-CD34-EF56-GH78`.
- Entropy: 80 bits. Stored as `key_hash` = SHA-256(normalized_key + server_pepper).
- No checksum in v1; lookup is by hash and is cheap.
- Plain text is shown **once** at issuance and in the reseller email; it is never retrievable afterward.

### 6.2 Mode B — External/license-service validation

- The API calls an external license service (`LICENSE_SERVICE_URL`) with the normalized key.
- Response is mapped to the `license` entity fields and cached for 24 hours.
- Cache misses and failures surface as `LICENSE_SERVICE_UNAVAILABLE`.

### 6.3 Normalization algorithm

```
input:   "ab12 cd34-ef56 gh78"
step 1:  strip whitespace and dashes   → "AB12CD34EF56GH78"
step 2:  uppercase                      → "AB12CD34EF56GH78"
step 3:  reject if len not in {16} or charset not [A-Z0-9]
step 4:  SHA-256(normalized + pepper)   → key_hash
```

Return `LICENSE_NOT_FOUND` uniformly for malformed keys and unknown keys. Never distinguish them in the response.

### 6.4 Binding rules

- First successful validation binds `bound_user_id`. Subsequent validations by the **same** user are idempotent.
- Subsequent validations by a **different** user return `LICENSE_BOUND_OTHER`.
- Admin can unbind via `POST /admin/license/:id/unbind` (audited).

---

## 7. Provisioning contract

The API gateway calls a **provisioning service** (internal module or external system, per O‑07). The contract is:

### 7.1 Input

A single JSON payload, sent to `PROVISIONING_SERVICE_URL`:

```json
{
  "request_id": "uuid (same as workspace.id)",
  "user": { "id": "u_...", "phone_e164": "...", "full_name": "...", "business_name": "..." },
  "profile": {
    "profile_id": "retail_light_simple_a3f9c1e2",
    "tier": "LIGHT",
    "reporting_level": "simple_income_expense",
    "modules": { "invoicing": true, "inventory": true, "pos": true, "vat": true, "...": false },
    "defaults": {
      "chart_of_accounts_template": "retail_small",
      "fiscal_year_end": "esfand_29",
      "calendar": "jalali"
    },
    "onboarding_tasks": ["task_business_info", "task_invoice_items", "..."]
  },
  "license": { "tier": "LIGHT", "expires_at": "...", "entitlements": { "...": "..." } }
}
```

### 7.2 Output

- **202 Accepted** with `{ "external_workspace_ref": "..." }` — provisioning is asynchronous. The service calls back to `POST /internal/provisioning/callback` when done.
- **200 OK** with `{ "status": "ready", "external_workspace_ref": "..." }` — synchronous completion (small deployments).

### 7.3 Callback

`POST /internal/provisioning/callback`

```json
{
  "request_id": "uuid",
  "status": "ready" | "failed",
  "external_workspace_ref": "...",
  "error": { "code": "...", "message": "..." }
}
```

Authenticated with an HMAC signature header `X-Provisioning-Signature` over the raw body.

### 7.4 Idempotency and retry

- `request_id` = `workspace.id`. Duplicate calls return the existing status.
- The gateway retries on 5xx three times with exponential backoff (2s, 8s, 30s).
- On timeout (30s), the workspace remains `provisioning`; `GET /workspace/status` continues to poll the provisioning service via the callback or a status endpoint.

### 7.5 Failure handling

- `failed` status is terminal for the attempt. The frontend offers a retry button that calls `POST /workspace/provision` again; the gateway resets `status` to `pending` and re-dispatches.
- After 3 failed attempts, `workspace.status = failed` is frozen and support is surfaced.

---

## 8. SMS integration

### 8.1 Provider abstraction

```ts
interface SmsProvider {
  send(to: string, template: string, params: Record<string, string>): Promise<{ id: string }>;
}
```

Adapters: `KavenegarAdapter`, `GhasedakAdapter`, `SmsirAdapter`. Selected by `SMS_PROVIDER` env var. Failover to the next provider on 5xx from the primary (configurable).

### 8.2 Templates

| Template ID         | Farsi content (pattern)                         | Trigger                                               |
| ------------------- | ----------------------------------------------- | ----------------------------------------------------- |
| `otp_signup`        | «کد تأیید شما: {code}\nاعتبار: ۲ دقیقه»         | `POST /auth/otp/request`                              |
| `welcome`           | «{name} عزیز، حساب شما ساخته شد. ادامه: {link}» | After first provisioning success                      |
| `license_activated` | «لایسنس شما فعال شد. اعتبار تا {date}»          | After `license.validate`                              |
| `result_report`     | «گزارش پیشنهاد بستهٔ شما: {link}»                | After `POST /leads`                                   |
| `abandoned_resume`  | «پرسشنامهٔ شما نیمه‌کاره ماند. ادامه: {link}»    | 24h after abandonment, **only if opted in**           |
| `result_nudge`      | «پیشنهاد بستهٔ شما آماده است: {link}»            | 48h after RESULT without signup, **only if opted in** |

Templates live in `config/sms.templates.fa.json` (not hardcoded) so copy can be revised without a deploy. All template IDs are stable strings.

### 8.3 Delivery rules

- OTP SMS is sent immediately, synchronously within the request. If the provider fails, return `SMS_UNAVAILABLE`; do not silently swallow.
- Non-OTP SMS are queued and sent asynchronously with retry (3 attempts, 1min → 5min → 30min).
- All sends are logged in `audit_event` with `event_type: sms_sent`.

### 8.4 Local number normalization

The frontend may send Farsi digits, spaces, and prefixes like `+98`, `0098`, `98`, or `0`. The server normalizes to E.164 without `+` (`98912...`). Reject numbers that do not match Iranian mobile prefixes (`91`, `90`, `93`, `99`, `92`, `35`, `38`, `21` are landline variants; the mobile validator is strict on `9x` mobile prefixes with 10 digits after the country code).

---

## 9. Persistence and retention

| Entity                                          | Retention                                          | Rule                                    |
| ----------------------------------------------- | -------------------------------------------------- | --------------------------------------- |
| `anonymous_session` (no phone, incomplete)      | 30 days                                            | Hard delete on expiry                   |
| `anonymous_session` (no phone, completed)       | 90 days                                            | Hard delete on expiry; profile persists |
| `anonymous_session` (phone captured, opted in)  | 2 years from last activity                         | Deletion on request                     |
| `anonymous_session` (phone captured, opted out) | 6 months                                           | Hard delete on expiry                   |
| `profile` (unbound)                             | 90 days after `anonymous_session` expiry           | Hard delete                             |
| `profile` (bound to user)                       | Life of workspace + 1 year                         |                                         |
| `otp_challenge`                                 | 7 days after `expires_at`                          | Hard delete                             |
| `session` (refresh tokens)                      | 30 days after `refresh_expires_at` or `revoked_at` | Hard delete                             |
| `license`                                       | Indefinite                                         | Soft delete via `status`                |
| `workspace`                                     | Life of user + 1 year                              |                                         |
| `audit_event`                                   | 2 years                                            | Archive to cold storage; then delete    |

Deletion requests (user-initiated) cascade within 30 days. A `POST /me/delete` endpoint schedules deletion and disables the account immediately.

---

## 10. Security

### 10.1 PII handling

- Phone numbers are **encrypted at rest** (AES-256-GCM, key in KMS or env-secret). A separate `phone_search_hash` (HMAC-SHA-256 with a distinct pepper) enables lookup without decryption.
- Full names and business names are stored as plain text but access-logged on read.
- IP addresses are never stored raw; only `ip_hash` for rate limiting.
- All PII is excluded from analytics events (File 06). Events carry IDs, not phone numbers.

### 10.2 Token rules

- Access JWT: 15 min, HS256 with a rotating secret (kid header), audience `app`, issuer `api`.
- Refresh token: opaque 256-bit random, stored as SHA-256 hash; rotation on every use; revoked on password-equivalent events (logout, phone change).
- `profile_token`: HS256, 24h TTL, separate secret from auth tokens, audience `profile`. Never accepted by authenticated endpoints.

### 10.3 Transport and headers

- HTTPS only. HSTS `max-age=31536000; includeSubDomains`.
- `Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'` (frontend may need adjustments; see File 05).
- CORS: allow only the production frontend origin; `credentials: true`; no wildcards.
- Cookies: `Secure; HttpOnly; SameSite=Lax`.

### 10.4 Rate limiting and abuse

- Per-IP rate limits on all anonymous endpoints (§3.7).
- Per-phone limits on OTP issuance.
- Duplicate `POST /auth/otp/request` within 60s returns the existing challenge rather than issuing a new SMS (prevents SMS-bombing cost amplification).
- Any 429 response increments a counter; a sustained rise alerts on-call.

### 10.5 License key handling

- Plain keys are never logged. Log lines that would contain a key replace it with `key_prefix + "****"`.
- Keys are hashed immediately on receipt, before any branching.
- The `POST /admin/license` response is the **only** time the plain key is returned. It is not retrievable.

---

## 11. Observability

### 11.1 Request logging

Every request logs: `trace_id`, `method`, `path`, `status`, `duration_ms`, `qsid` (hashed), `user_id` (if authed). Never: phone, license key, OTP code, access token.

### 11.2 Key metrics (emitted to the metrics backend)

| Metric                       | Type      | Labels               |
| ---------------------------- | --------- | -------------------- |
| `api_requests_total`         | counter   | `endpoint`, `status` |
| `api_request_duration_ms`    | histogram | `endpoint`           |
| `questionnaire_submit_total` | counter   | `tier`, `confidence` |
| `license_validate_total`     | counter   | `result`, `tier`     |
| `provisioning_duration_ms`   | histogram | `status`             |
| `otp_send_total`             | counter   | `provider`, `status` |

### 11.3 Health endpoints

- `GET /health/live` — returns 200 if the process is up.
- `GET /health/ready` — returns 200 only if DB, Redis, and SMS provider are reachable.

---

## 12. Environment variables

| Variable                   | Purpose                            | Example                     |
| -------------------------- | ---------------------------------- | --------------------------- |
| `DATABASE_URL`             | Postgres connection                | `postgres://...`            |
| `REDIS_URL`                | Session/rate-limit cache           | `redis://...`               |
| `JWT_AUTH_SECRET`          | Access token signing               | (32+ bytes)                 |
| `JWT_PROFILE_SECRET`       | Profile token signing              | distinct from above         |
| `PII_ENCRYPTION_KEY`       | AES key for phone numbers          | (32 bytes)                  |
| `PII_SEARCH_PEPPER`        | HMAC pepper for phone search       | (32 bytes)                  |
| `LICENSE_PEPPER`           | Key hashing pepper                 | (32 bytes)                  |
| `SMS_PROVIDER`             | `kavenegar` / `ghasedak` / `smsir` | `kavenegar`                 |
| `SMS_API_KEY`              | Provider credential                |                             |
| `LICENSE_SERVICE_URL`      | Only if Mode B                     |                             |
| `PROVISIONING_SERVICE_URL` | Provisioning endpoint              |                             |
| `PROVISIONING_HMAC_SECRET` | Callback signature                 |                             |
| `SCORING_RULES_PATH`       | Path to rules JSON                 | `config/scoring.rules.json` |
| `CORS_ORIGIN`              | Allowed frontend origin            | `https://app.example.ir`    |
| `ENVIRONMENT`              | `dev` / `staging` / `prod`         | `prod`                      |

Secrets are loaded from the environment or a secret manager; never committed.

---

## 13. API versioning and migration policy

- All endpoints under `/api/v1` as of this document.
- Breaking changes ship as `/api/v2`; `/api/v1` continues for **90 days** after the `/api/v2` launch, then returns `410 Gone` with `message_fa: "این نسخه از سرویس دیگر پشتیبانی نمی‌شود."`.
- Additive changes (new optional field, new enum value) do not break clients and are announced in the changelog with a date.
- Deprecations are announced at least 30 days in advance via a `Deprecation` response header on affected endpoints.

---

## 14. Testing strategy

### 14.1 Contract tests

Every endpoint in §5 has a contract test that asserts:

- Request schema validation
- Response schema for each documented status code
- Error codes and `message_fa` presence
- Idempotency behavior for the endpoints listed in §3.6

### 14.2 Golden fixtures

For the questionnaire → profile pipeline, keep at least three golden fixtures covering:

- Micro retail shop (LIGHT, high confidence)
- Small consulting firm (SME, medium confidence)
- Manufacturer with export (SME/ENTERPRISE near tie)

Each fixture is a `.json` file with `answers`, `expected_scores`, `expected_tier`, `expected_confidence`, `expected_modules`. The scoring engine test iterates all fixtures on every CI run. **This is the primary safeguard against accidental regressions in weight tuning.**

### 14.3 License tests

- Malformed keys, wrong-product keys, expired, revoked, bound-to-other-user, seats-exhausted
- Idempotent re-validation by same user
- Conflict resolution paths (all rows of File 01 §6)

### 14.4 Integration tests

- Full funnel from `POST /questionnaire/session` to `GET /workspace/status = ready`, with SMS provider mocked.
- `LICENSE_FIRST` path (File 01 §4).
- Reprovision path (File 01 §5).

### 14.5 Load tests

Baseline: 100 questionnaire submissions per minute sustained for 10 minutes, P95 latency under 300ms for all questionnaire endpoints, under 800ms for `license.validate` (Mode A).

---

## 15. Frontend contract notes

These are reminders for the frontend team (File 05 covers the design itself):

1. **Never trust client-side branching.** The frontend renders `next_node` from the server response to `POST /questionnaire/answer`. The client does not maintain the branch map.
2. **Progress denominator comes from the server** (`progress.position` / `progress.total` in the answer response). Do not compute it client-side.
3. **`profile_token` is not a session cookie.** It is passed explicitly in JSON bodies to `otp/request` and `license/validate`.
4. **Error display uses `message_fa` from the error envelope.** Do not hardcode Farsi error strings in the client; only fallback copy for network failures.
5. **Idempotency-Key required** on the endpoints listed in §3.6. Generate a UUID per user action; do not reuse across retries.
6. **Polling `/workspace/status`** uses the backoff schedule in §5.5; do not poll faster.
7. **Cookies** are set by the server; the client does not manage `qsid` directly. Set `withCredentials: true` on the HTTP client.

---

## 16. Open decisions

These must be confirmed before implementation. The proposed defaults are what the rest of this document assumes.

| ID   | Decision                                    | Proposed default                                    | Impact if different                                                                       |
| ---- | ------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| O-01 | License key source and format               | Mode A: internal issuance, 16-char Crockford base32 | Mode B changes §6.2 and needs a service adapter                                           |
| O-07 | Backend greenfield vs existing              | Greenfield, Node/TS + Postgres                      | If existing, the endpoint paths and auth may need remapping; the entities remain the same |
| O-02 | Self-serve signup vs sales-created accounts | Self-serve (OTP)                                    | If sales-created, `POST /auth/otp/request` needs an invite-code variant                   |
| O-05 | Payment step                                | Offline / reseller                                  | If online, add `POST /payment/init` and extend the license entity with `payment_ref`      |
| —    | SMS provider                                | Kavenegar                                           | Swappable via `SMS_PROVIDER`; adapters are thin                                           |
| —    | PII encryption at rest                      | Required                                            | If not feasible in v1, document the exception and restrict DB access                      |

---

## 17. Changelog

| Version | Date | Change                                                                                                          |
| ------- | ---- | --------------------------------------------------------------------------------------------------------------- |
| 0.1     | —    | Initial entities, endpoints, license validation, provisioning contract, SMS abstraction, security and retention |
