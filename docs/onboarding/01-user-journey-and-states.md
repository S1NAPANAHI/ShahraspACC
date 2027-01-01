# 01 — User Journey & States

**Parent:** `00-overview-and-scope.md`
**Status:** Draft v0.1
**Language policy:** Technical content English. All user-facing copy in Farsi (RTL).

---

## 1. Purpose

This document specifies **exactly how a user moves through the product**, from first page-load to an operational workspace. It is the reference for:

- Frontend routing and state
- Backend endpoints triggered at each step
- Which events fire (full taxonomy in File 06)
- What every error state looks like and how the user recovers

If File 02 defines _what is asked_, this file defines _when, in what order, and what happens if it goes wrong_.

---

## 2. Personas & entry paths

There are five real-world entry scenarios. The system must handle all five without confusion.

| ID  | Persona                                | Entry point                         | Has license? | Answers questionnaire?   |
| --- | -------------------------------------- | ----------------------------------- | ------------ | ------------------------ |
| P1  | Cold visitor                           | Landing page                        | No           | Yes, full                |
| P2  | Referred visitor with reseller key     | Landing page or direct `?license=…` | Yes          | Yes, full (recommended)  |
| P3  | Existing customer re-provisioning      | Direct `/app` URL                   | Yes          | Short 3-question variant |
| P4  | Returning visitor mid-questionnaire    | Resumes from session                | No           | Resumes                  |
| P5  | Returning user who abandoned at signup | `/signup` or SMS link               | No           | Skips questionnaire      |

Path P2 uses the **`LICENSE_FIRST`** path. Paths P1, P3, P4, P5 use variants of the **`QUESTIONNAIRE_FIRST`** path.

---

## 3. Primary happy path (`QUESTIONNAIRE_FIRST`)

```
[LANDING] ──► [IN_PROGRESS] ──► [RESULT] ──► [SIGNUP] ──► [OTP] ──► [LICENSE_ENTRY] ──► [PROVISIONING] ──► [APP]
```

### 3.1 Screen-by-screen

#### Screen 1 — `LANDING`

**Purpose:** Explain the value in one sentence; get the user to start.

**Elements:**

- Headline (Farsi)
- Sub-headline (Farsi)
- Primary CTA: «شروع کنید» (Start)
- Secondary link: «قبلاً لایسنس دارید؟ فعالسازی» (Already have a license? Activate)
- Trust line: e.g. «بدون نیاز به دانش حسابداری، در کمتر از ۲ دقیقه»
- Footer links: privacy, contact, «قوانین»

**Backend:** None. Static.

**Events:** `landing_view`.

**Copy (draft):**

> **سرخط:** «نرمافزار حسابداری متناسب با کسبوکار شما»
> **زیرخط:** «چند سؤال کوتاه جواب بدهید؛ نرمافزار را دقیقاً بر اساس نیاز کسبوکارتان تنظیم میکنیم.»
> **CTA:** «شروع»
> **Secondary:** «قبلاً لایسنس دارید؟ فعالسازی»

---

#### Screen 2 — `IN_PROGRESS`

**Purpose:** Collect answers to the branching questionnaire.

**Layout:**

- **Progress indicator** at top: a right-to-left filling bar plus «سؤال ۳ از ۶» (question X of Y). The denominator is _dynamic_ — estimated from the current branch — and must not jump downward visibly. Recalculate with a smooth animation.
- **Single question per screen.** No scrolling to next question.
- **Options as large tappable cards**, not a dropdown.
- **Back button** always visible (`بازگشت`). Back must restore the previous answer as selected.
- **No "Next" button** — selecting an option advances. A 200–300ms transition is required so the selection registers visually.
- **Skip** is permitted only on optional nodes (see File 02, field `optional: true`). Default: no skip.

**Backend:** None per-question. Answers stored in `localStorage` (or IndexedDB) keyed by `session_id` and synced to backend in one batch at `RESULT` via `POST /api/v1/questionnaire/submit`. Batch submission is preferred over per-question calls to keep the landing page fast and resilient.

**Events:** `questionnaire_start`, `question_answered` (one per node, with `node_id`, `option_id`, `elapsed_ms`), `questionnaire_back`.

**Abandonment:** if the user leaves `IN_PROGRESS` with ≥ 1 answer, fire `questionnaire_abandoned` and persist `session_id + answers` server-side (see §8).

---

#### Screen 3 — `RESULT`

This is the highest-value screen in the funnel. Treat it as the sales page.

**Purpose:** Show the recommendation, explain _why_, and drive signup.

**Elements (top to bottom):**

1. **Recommendation headline** — «بستهٔ پیشنهادی برای کسبوکار شما: **بستهٔ فروشگاهی (سبک)**»
2. **Rationale block** — 3 bullets, each tying an answer to a consequence:
   - «چون فروش شما عمدتاً خردهفروشی است → صندوق فروش (POS) فعال شد»
   - «چون یک انبار دارید → انبارداری ساده، بدون انتقال بین انبارها»
   - «چون کارمند ندارید → ماژول حقوق و دستمزد غیرفعال شد»
3. **What-you-get card** — the enabled modules as labeled chips, plus a “what we turned off” collapsed list, so the user sees the _simplification_ as value.
4. **Sana readiness note** — depends on Q7 answer. Either «اتصال سامانه مودیان فعال است» or «اتصال مودیان برای بعد آماده میشود» or «برای وضعیت مودیان با ما تماس بگیرید».
5. **Primary CTA:** «ایجاد حساب و ادامه»
6. **Secondary:** «قبلاً لایسنس دارید؟ فعالسازی» (escape hatch to P2)
7. **Tertiary:** «تغییر بسته» — opens a small selector with the three tiers and a one-line description of each. Choosing a different tier sets `override_tier` on the profile.
8. **Smallest possible link:** «شروع مجدد» (restart)

**Backend:** `POST /api/v1/questionnaire/submit` → returns `{ profile, tier, confidence, rationale[] }`. If an anonymous session cookie exists, response also sets `profile_token` (signed, short-lived).

**Events:** `result_view`, `result_tier_overridden`, `result_restart_clicked`.

**Copy (draft, Light/retail example):**

> **سرخط:** «بستهٔ پیشنهادی برای شما: **فروشگاهی (سبک)**»
> **دلیل:**
> • بیشتر کالای فیزیکی به مصرفکنندهٔ نهایی میفروشید
> • فقط یک مکان دارید
> • حجم فاکتورهای شما در سطح کسبوکارهای خرد است
> **چه چیزی برای شما روشن میشود:** صندوق فروش، فاکتور فروش، انبار ساده، خرید
> **چه چیزی خاموش میماند:** حقوق و دستمزد، چند ارزی، چک
> **CTA:** «ایجاد حساب و ادامه»
> **Secondary:** «قبلاً لایسنس دارید؟ فعالسازی»

---

#### Screen 4 — `SIGNUP`

**Purpose:** Create the account with minimal friction.

**Fields:**

- **Mobile number** (required) — Farsi input mask `۰۹۱۲ ۳۴۵ ۶۷۸۹`, validated against Iranian operator prefixes.
- **Full name** (required) — «نام و نام خانوادگی»
- **Business name** (optional) — «نام کسبوکار»
- **Terms checkbox** (required) — «قوانین و شرایط را میپذیرم»

**No password.** Auth is OTP-based (see A-03 in File 00).

**Button:** «دریافت کد تأیید»

**Behavior on submit:**

- Validate phone format and prefixes.
- Rate-limit: max 3 OTP sends per phone per 10 minutes, max 10 per day.
- `POST /api/v1/auth/otp/request` → returns `{ challenge_id, expires_in }`.
- Advance to `OTP`.

**Errors:**

| Condition                 | Message (Farsi)                                                        |
| ------------------------- | ---------------------------------------------------------------------- |
| Invalid mobile format     | «شماره موبایل معتبر وارد کنید (مثال: ۰۹۱۲۳۴۵۶۷۸۹)»                     |
| Number already registered | «این شماره قبلاً ثبت شده است. وارد شوید؟» + link to `/login`            |
| Rate-limited              | «تعداد درخواستها بیش از حد مجاز. لطفاً چند دقیقه بعد دوباره تلاش کنید.» |
| Network failure           | «ارتباط برقرار نشد. دوباره تلاش کنید.»                                 |

**Events:** `signup_view`, `signup_submitted`, `signup_error`.

---

#### Screen 5 — `OTP`

**Purpose:** Verify the phone.

**Elements:**

- 6-digit OTP input, LTR numeric, Farsi digit display
- Resend link with countdown: «ارسال مجدد تا ۰۰:۵۹»
- Change number link: «تغییر شماره»

**Behavior:**

- `POST /api/v1/auth/otp/verify` with `challenge_id` + `code`.
- On success: issue session token, advance to `LICENSE_ENTRY`.
- 3 failed attempts → invalidate challenge, force resend.
- OTP valid for 120 seconds.

**Errors:**

| Condition         | Message                                                |
| ----------------- | ------------------------------------------------------ |
| Wrong code        | «کد وارد شده صحیح نیست»                                |
| Expired           | «زمان کد به پایان رسیده. کد جدید دریافت کنید.»         |
| Too many attempts | «تعداد تلاشهای ناموفق بیش از حد. کد جدید دریافت کنید.» |

**Events:** `otp_view`, `otp_verified`, `otp_failed`, `otp_resent`.

---

#### Screen 6 — `LICENSE_ENTRY`

**Purpose:** Validate entitlement.

**Elements:**

- Single input, LTR by default (keys are Latin), accepts pasted keys
- Helper text: «کلید لایسنس را از فروشنده یا ایمیل خرید دریافت کردهاید.»
- Primary button: «فعالسازی»
- Secondary link: «کلید ندارم — با ما تماس بگیرید» (opens support)
- **If arriving from P2 with `?license=…`** in the URL: pre-fill the field and auto-submit after 500ms; show a spinner.

**Behavior:**

- `POST /api/v1/license/validate` with key + `profile_token`.
- Response includes `{ tier, entitlements, expires_at, seats }`.
- If tier ≠ profile recommendation → see conflict resolution (§6).
- On success: `POST /api/v1/workspace/provision` → returns `workspace_id`, then redirect to `/app`.

**Errors:**

| Condition                                    | Message                                                     |
| -------------------------------------------- | ----------------------------------------------------------- |
| Key not found                                | «کلید لایسنس معتبر نیست»                                    |
| Key expired                                  | «این کلید منقضی شده است. برای تمدید با ما تماس بگیرید.»     |
| Key already bound to another account         | «این کلید قبلاً روی حساب دیگری فعال شده است.» + support link |
| Key bound to this account, workspace missing | Silent recovery: re-provision                               |
| Network                                      | «ارتباط برقرار نشد. دوباره تلاش کنید.»                      |

**Events:** `license_view`, `license_submitted`, `license_validated`, `license_error`.

---

#### Screen 7 — `PROVISIONING`

**Purpose:** A brief, honest waiting state while the workspace is created.

**Elements:**

- Progress text with named steps that actually happen: «در حال ساخت حسابها…»، «در حال تنظیم انبار…»، «در حال آمادهسازی فاکتورها…»
- Do not fake these — drive them from real backend milestones if possible.
- Timeout: 30s → show «این مرحله کمی طول کشیده. در حال تلاش مجدد…» and retry once, then offer support.

**Events:** `provisioning_started`, `provisioning_completed`, `provisioning_failed`.

---

#### Screen 8 — `APP`

**Purpose:** First authenticated view. Already personalized.

**Elements:**

- Welcome banner: «خوش آمدید، [نام]. فضای کاری شما آماده است.»
- **Personalized checklist** populated from the profile's `onboarding_tasks[]` (see File 02 §5).
- Modules in the sidebar exactly match the profile — nothing greyed out, nothing irrelevant.
- A single dismissible banner if `override_tier` differs from `recommended_tier`: «شما بستهٔ X را انتخاب کردید. پیشنهاد ما Y بود.»

**Events:** `app_first_view`, `onboarding_task_completed` (per task).

---

## 4. Alternative path: `LICENSE_FIRST` (persona P2)

A user who has a license key should never have to complete the full questionnaire before activating.

**Trigger:** the “قبلاً لایسنس دارید؟” link on `LANDING` or `RESULT`, or `?license=…` in the URL.

**Flow:**

```
[LICENSE_LANDING] ──► [LICENSE_ENTRY]
                        │
                        ├─► (if no account) [SIGNUP] ──► [OTP] ──► back to LICENSE_ENTRY
                        │
                        └─► (valid key + no profile) [SHORT_QUESTIONNAIRE] ──► [PROVISIONING] ──► [APP]
```

**`SHORT_QUESTIONNAIRE`** = 3 nodes only:

1. Activity type (Q1, with reduced options: physical product / service / manufacturing / contracting)
2. Location count (single / multiple)
3. Sana urgency (now / later / not sure)

Everything else is derived from the license tier. This guarantees the workspace is never provisioned with zero personalization.

**Rule:** if the URL `?license=` value is present on first load, route directly to `LICENSE_LANDING`, not the questionnaire. `LICENSE_LANDING` is a slim variant of `LANDING` with a single field and a secondary link «بدون کلید ادامه بدهید» back to the full questionnaire.

---

## 5. Alternative path: `LICENSE_FIRST` with valid session (persona P3)

An existing customer who re-runs onboarding (e.g. after upgrade).

**Trigger:** user authenticated, navigates to `/onboarding` or clicks “تنظیم مجدد” in settings.

**Flow:**

```
[SHORT_QUESTIONNAIRE] ──► [RESULT] ──► [REPROVISION] ──► [APP]
```

- **`RESULT` in reprovision mode** shows the delta explicitly:
  - «موارد جدید که فعال میشوند: حقوق و دستمزد، چند ارزی»
  - «مواردی که غیرفعال میمانند: صندوق فروش»
- **`REPROVISION`** shows a stronger warning: «با تأیید، تنظیمات فعلی فضای کاری شما بهروزرسانی میشود. دادهها حفظ میشوند اما چیدمان منوها تغییر میکند.»
- Requires explicit confirmation checkbox.

---

## 6. Conflict resolution: recommendation vs. license

Full rule table.

| Recommended | Licensed     | Action                                                        | User message                                                                                             |
| ----------- | ------------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| LIGHT       | LIGHT        | Provision LIGHT                                               | None                                                                                                     |
| SME         | SME          | Provision SME                                                 | None                                                                                                     |
| ENTERPRISE  | ENTERPRISE   | Provision ENTERPRISE                                          | None                                                                                                     |
| SME         | LIGHT        | Provision LIGHT, set `upgrade_suggested = true`               | «بر اساس پاسخهای شما بستهٔ SME مناسبتر است. اکنون با بستهٔ سبک شروع میکنید. برای ارتقا با ما تماس بگیرید.» |
| ENTERPRISE  | SME          | Provision SME, `upgrade_suggested = true`                     | Similar, stronger copy                                                                                   |
| LIGHT       | SME          | Provision SME (respect license), `downgrade_available = true` | «لایسنس شما امکان امکانات بیشتر را دارد. میتوانید از آنها استفاده کنید.»                                 |
| any         | unknown tier | Reject key, support link                                      | «این کلید قابل شناسایی نیست. با پشتیبانی تماس بگیرید.»                                                   |

**Rule:** license always wins on entitlements. The questionnaire only decides **defaults inside** the licensed envelope, plus which upgrade suggestion to show.

---

## 7. Error and edge cases

### 7.1 Global error surface

- **Network errors:** inline red alert under the field or button, with a retry action. Never a modal.
- **Server 5xx:** a generic message «خطایی رخ داد. لطفاً دوباره تلاش کنید» plus a trace ID in small type: «کد پیگیری: …».
- **Session expired mid-flow:** redirect to the state at the point of expiry with answers preserved. A toast: «نشست شما منقضی شد. لطفاً دوباره وارد شوید.»

### 7.2 Questionnaire edge cases

| Case                             | Behavior                                                                                                                   |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| User hits browser Back           | Same as in-app back: restore previous answer                                                                               |
| User refreshes mid-question      | Resume from last answered node using `session_id`                                                                          |
| User clears storage / new device | Start fresh; **do not** attempt cross-device recovery pre-signup                                                           |
| User answers all then closes tab | Answers persisted; re-opening `LANDING` shows banner «ادامهٔ پرسشنامه؟» if `session_id` cookie is present and answers exist |
| Dynamic denominator changes      | Animate up, never animate down; if the branch is shorter, complete the bar and adjust label in the same frame              |
| Slow network on submit           | Show spinner on CTA, disable it, timeout at 15s → error with retry                                                         |

### 7.3 Signup / OTP edge cases

| Case                                                                   | Behavior                                                                                |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Phone already has account                                              | Redirect to `/login` with prefilled phone                                               |
| OTP SMS not received                                                   | After 60s show «پیامک را دریافت نکردید؟ راههای دیگر» → support link with WhatsApp/phone |
| User changes phone at OTP                                              | Return to `SIGNUP` with field editable, new challenge requested                         |
| User has an account but is not logged in when reaching `LICENSE_ENTRY` | Intercept at `LICENSE_ENTRY`; require login first                                       |

### 7.4 License edge cases

| Case                                             | Behavior                                                             |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| Valid key, but `profile_token` missing (expired) | Re-run `SHORT_QUESTIONNAIRE` silently or with a 3-step wizard        |
| Key is for a different product line              | Error: «این کلید برای محصول دیگری است.»                              |
| Trial key                                        | Allowed; provision as LIGHT; banner «دورهٔ آزمایشی — X روز باقیمانده» |
| Multi-seat key, seats exhausted                  | Error with seat count and support link                               |
| Key with future `valid_from`                     | Error: «این کلید از تاریخ … فعال میشود.»                             |

### 7.5 Provisioning failures

| Case                                                     | Behavior                                                              |
| -------------------------------------------------------- | --------------------------------------------------------------------- |
| Timeout after 30s                                        | Retry once automatically                                              |
| Second timeout                                           | Show «موقتاً اختلال داریم» + support link; keep workspace in `PENDING` |
| Partial failure (e.g. modules created, checklist failed) | Idempotent retry on `/app` load; log `provisioning_partial` event     |

---

## 8. Session & persistence model

- **Anonymous session:** `qsid` cookie, `HttpOnly`, `SameSite=Lax`, 30-day expiry, opaque random.
- **Answers:** stored in `localStorage` **and** flushed to backend on each node transition (debounced 2s) to survive refresh and tab close.
- **`profile_token`:** signed JWT, 24h TTL, contains only `{ qsid, profile_id, tier, issued_at }`. Not an auth token. Used only to bind the profile to the signup that follows.
- **Post-signup:** profile is bound to `user_id`; `qsid` remains for analytics stitching.
- **Anonymous lead retention:** 90 days for `qsid` sessions with at least one answer and a phone number captured (see §9). No phone → 30 days.

---

## 9. Lead capture decision (O-04)

Recommended: **capture phone number before the result screen is a separate micro-step**, not inside the questionnaire.

Reasoning: capturing before the result hurts completion; capturing after but before signup is a natural lead-capture point. Proposal:

- On `RESULT`, after the user sees their recommendation, add a **soft gate** for the “جزئیات کامل” (full details / PDF summary) download:
  - Modal: «برای دریافت گزارش کامل و پیشنهاد بسته، شماره موبایل خود را وارد کنید.»
  - Accepts phone; sends the report as SMS link + on-screen.
  - **Does not** create an account. Does not trigger OTP.
- This yields a qualified lead with consent (add a small checkbox «مایلم از پیشنهادها مطلع شوم»).
- Users who decline continue to `SIGNUP` unaffected.

This is a decision — flag it in the answer to O-04.

---

## 10. Notifications (SMS)

- **OTP SMS** — transactional, immediate.
- **Welcome SMS** — after first workspace load, includes a link to `/app`.
- **License activated SMS** — after `LICENSE_VALIDATED` success.
- **Abandoned questionnaire SMS** (optional, requires explicit opt-in from §9) — 24h after abandonment with a resume link.
- **Nudge SMS** if user reached `RESULT` but did not sign up within 48h — again only if opted in.

Provider: any Iranian SMS gateway (Kavenegar, Ghasedak, SMS.ir). Rate limits and templates live in File 04.

---

## 11. State diagram (Mermaid)

```mermaid
stateDiagram-v2
    [*] --> LANDING
    LANDING --> IN_PROGRESS: Start
    LANDING --> LICENSE_LANDING: Has license
    IN_PROGRESS --> RESULT: All answered
    IN_PROGRESS --> IN_PROGRESS: Refresh (resume)
    RESULT --> SIGNUP: Create account
    RESULT --> LICENSE_LANDING: Activate license
    RESULT --> IN_PROGRESS: Restart
    SIGNUP --> OTP
    OTP --> LICENSE_ENTRY: Verified
    OTP --> OTP: Resend
    OTP --> SIGNUP: Change number
    LICENSE_ENTRY --> PROVISIONING: Valid key
    LICENSE_ENTRY --> LICENSE_ENTRY: Invalid key
    LICENSE_LANDING --> LICENSE_ENTRY
    LICENSE_ENTRY --> SIGNUP: No account yet
    LICENSE_ENTRY --> SHORT_QUESTIONNAIRE: No profile
    SHORT_QUESTIONNAIRE --> PROVISIONING
    PROVISIONING --> APP: Success
    PROVISIONING --> LICENSE_ENTRY: Retry / fail
    APP --> SHORT_QUESTIONNAIRE: Re-onboard
```

---

## 12. Cross-cutting UX rules

1. **The user is never asked the same thing twice.** If a field was captured at signup (business name), it is pre-filled anywhere else needed.
2. **The back button never discards data.** Every step is resumable.
3. **Every spinner has a timeout.** No infinite loading states.
4. **Every error has a next step.** “Retry”, “Contact support”, or “Go back” — never a dead end.
5. **Every success has a visible confirmation.** Toasts or banners, in Farsi.
6. **Farsi digits everywhere except typed input.** Display converts, storage stores Latin.
7. **RTL by default.** Back arrows point right (→), forward arrows point left (←). Not a single left-pointing back arrow anywhere.
8. **The recommendation screen is honest.** If the user overrides the recommendation, do not silently comply — note the delta and let them proceed.

---

## 13. Analytics touchpoints referenced here

Full taxonomy in File 06. Events fired on this funnel:

`landing_view`, `questionnaire_start`, `question_answered`, `questionnaire_back`, `questionnaire_abandoned`, `result_view`, `result_tier_overridden`, `result_restart_clicked`, `signup_view`, `signup_submitted`, `signup_error`, `otp_view`, `otp_verified`, `otp_failed`, `otp_resent`, `license_view`, `license_submitted`, `license_validated`, `license_error`, `provisioning_started`, `provisioning_completed`, `provisioning_failed`, `app_first_view`, `onboarding_task_completed`.

---

## 14. Changelog

| Version | Date | Change                                                                 |
| ------- | ---- | ---------------------------------------------------------------------- |
| 0.1     | —    | Initial funnel, states, edge cases, LICENSE_FIRST path, conflict rules |
