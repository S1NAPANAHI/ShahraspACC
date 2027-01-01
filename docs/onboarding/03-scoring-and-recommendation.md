# 03 — Scoring & Recommendation Engine

**Parent:** `00-overview-and-scope.md`, `02-questionnaire-spec.md`
**Status:** Draft v0.1
**Language policy:** Technical content English. User-facing rationale strings in Farsi (from File 02 §7).

---

## 1. Purpose

This document specifies how the **flags** collected by the questionnaire (File 02) are converted into:

1. A **tier recommendation**: `LIGHT`, `SME`, or `ENTERPRISE`
2. A **confidence score**
3. A **`reporting_level`** (simple vs. full double-entry)
4. A **`tax_group_hint`**
5. The final **`profile`** object handed to the provisioning service

It also defines the **config format** so weights can be tuned without code changes.

---

## 2. Design principles

1. **Deterministic.** The same answers must always produce the same tier. No randomness, no time-of-day effects.
2. **Explainable.** Every point added must be traceable to a specific answer. Store the score breakdown in the profile for debugging and for the “why” panel on the RESULT screen.
3. **Conservative by default.** When scores are close, prefer the **lower** tier. Over-provisioning confuses users and inflates support load. Under-provisioning is visible and correctable via `upgrade_suggested`.
4. **License always wins on entitlements.** The score only decides _defaults_ and _which upgrade message to show_. It never unlocks a module the license does not include (File 01 §6).
5. **Vertical-neutral scoring.** The tier score is computed from **size signals only** (headcount, locations, invoice volume proxies). Vertical affects the profile shape, not the tier score. This prevents a small contractor from being scored as enterprise just because contracting is “complex.”
6. **Volume is inferred, not asked.** Users do not reliably know their annual invoice count. We derive a volume bucket from `finance_headcount` + `locations` + `b2b` + `pos` (see §4.2).

---

## 3. Scoring inputs

Only the following flags contribute to the tier score. Everything else shapes the profile.

| Flag                       | Source node                                | Role                                               |
| -------------------------- | ------------------------------------------ | -------------------------------------------------- |
| `finance_headcount`        | `q_finance_headcount`                      | Primary size signal                                |
| `locations`                | `q_locations`                              | Primary size signal                                |
| `multi_location`           | `q_locations`, `q_retail_stock`            | Secondary size signal                              |
| `b2b`                      | channel nodes, `q_contracting_subcontract` | Complexity signal                                  |
| `payroll`                  | `q_payroll`                                | Complexity signal                                  |
| `cheques`                  | `q_payment`                                | Complexity signal                                  |
| `multi_currency`           | `q_currency`, `q_manufacturing_channel`    | Complexity signal                                  |
| `manufacturing` (full BOM) | `q_manufacturing_mode`                     | Complexity signal                                  |
| `subcontractor_costing`    | `q_contracting_subcontract`                | Complexity signal                                  |
| `export`                   | `q_manufacturing_channel`                  | Complexity signal                                  |
| `pos`                      | `q_retail_channel`                         | **Negative** size signal (micro-retail is simpler) |

> **Note on vertical:** `vertical` is deliberately **excluded** from tier scoring. A one-person consulting firm and a one-person shop are both `LIGHT` for sizing purposes, even though their module sets differ. The market segmentation (Holoo for micro/retail, Sepidar for small companies, Rahkaran for large/medium-to-large) supports this: the tier is a size question first, a vertical question second.[reference:0][reference:1]

---

## 4. Scoring model

### 4.1 Base score

Start at **0**. Apply the contributions below. The output is three raw scores: `light`, `sme`, `enterprise`.

#### A. Finance headcount (highest weight)

| Answer                               | `light` | `sme` | `enterprise` |
| ------------------------------------ | ------- | ----- | ------------ |
| `fin_zero` (0 people, owner does it) | +3      | 0     | 0            |
| `fin_one` (1 person)                 | +2      | +1    | 0            |
| `fin_two_plus` (≥2 people)           | 0       | +3    | +2           |

Rationale: a business with a dedicated finance function is no longer a “shop.” A team of two or more finance staff implies recurring reconciliation and reporting work — the SME minimum.

#### B. Locations

| Answer          | `light` | `sme` | `enterprise` |
| --------------- | ------- | ----- | ------------ |
| `loc_one`       | +2      | 0     | 0            |
| `loc_two_three` | 0       | +2    | +1           |
| `loc_four_plus` | 0       | +1    | +3           |

#### C. Payment complexity

| Flag                             | `light` | `sme` | `enterprise` |
| -------------------------------- | ------- | ----- | ------------ |
| `cheques = true`                 | 0       | +1    | +1           |
| `pay_credit_simple` (no cheques) | 0       | +1    | 0            |

#### D. Currency

| Flag                    | `sme` | `enterprise` |
| ----------------------- | ----- | ------------ |
| `multi_currency = true` | +1    | +2           |
| `export = true`         | 0     | +1           |

#### E. Operations complexity

| Flag                              | `sme` | `enterprise` |
| --------------------------------- | ----- | ------------ |
| `manufacturing = true` (full BOM) | +1    | +1           |
| `subcontractor_costing = true`    | 0     | +1           |

#### F. Payroll

| Flag              | `light` | `sme` |
| ----------------- | ------- | ----- |
| `payroll = true`  | 0       | +1    |
| `payroll = false` | +1      | 0     |

#### G. Negative weight — micro-retail simplicity

| Flag                                                     | `light` | `sme` |
| -------------------------------------------------------- | ------- | ----- |
| `pos = true` and `b2b = false` and `locations = loc_one` | +2      | 0     |

Rationale: a single-location, non-B2B shop with a POS is the canonical Holoo-light case. Without this, the headcount and location scores alone would not push a one-person shop far enough toward `LIGHT`.[reference:2]

#### H. B2B ceiling lifter

| Flag         | `light` | `sme` |
| ------------ | ------- | ----- |
| `b2b = true` | 0       | +1    |

B2B implies customer accounts, credit terms, and reconciliation — at minimum an SME-shaped workspace.

---

### 4.2 Worked score examples

**Example 1 — small retail shop (P1, File 02 §3.1)**

- `fin_zero`: light +3
- `loc_one`: light +2
- `pos = true`, `b2b = false`, `loc_one`: light +2
- `pay_cash`: 0
- Totals: **light = 7, sme = 0, enterprise = 0** → `LIGHT` with high confidence.

**Example 2 — small consulting firm**

- `fin_one`: light +2, sme +1
- `loc_one`: light +2
- `b2b = true`: sme +1
- `pay_credit_simple`: sme +1
- `payroll = true`: sme +1
- Totals: **light = 4, sme = 4, enterprise = 0** → tie between `LIGHT` and `SME`. Tie-break rule §5.3 → `SME` (higher complexity signals present). Confidence `medium`.

**Example 3 — small manufacturer with export**

- `fin_two_plus`: sme +3, enterprise +2
- `loc_two_three`: sme +2, enterprise +1
- `manufacturing = true`: sme +1, enterprise +1
- `export = true`: enterprise +1
- `multi_currency = true`: sme +1, enterprise +2
- `b2b = true`: sme +1
- `payroll = true`: sme +1
- Totals: **light = 0, sme = 9, enterprise = 7** → `SME` (highest raw), but `enterprise` is close. See §5.4.

---

## 5. Tier selection

### 5.1 Basic rule

```
tier = argmax(light, sme, enterprise)
```

Applied strictly, unless a tie-break or override rule applies.

### 5.2 Hard overrides (before argmax)

These override the score entirely because they reflect structural facts, not heuristics.

| Condition                                                                                                    | Forced tier  | Reason                                                          |
| ------------------------------------------------------------------------------------------------------------ | ------------ | --------------------------------------------------------------- |
| `locations = loc_four_plus` **and** `finance_headcount = fin_two_plus`                                       | `ENTERPRISE` | Four+ locations with a finance team is an organizational entity |
| `subcontractor_costing = true` **and** `multi_currency = true` **and** `locations = loc_two_three`           | `ENTERPRISE` | Multi-entity financial consolidation territory                  |
| `finance_headcount = fin_zero` **and** `locations = loc_one` **and** `b2b = false` **and** `payroll = false` | `LIGHT`      | Cannot be anything but a micro-business                         |
| `manufacturing_light = true` **and** `finance_headcount = fin_zero` **and** `locations = loc_one`            | `LIGHT`      | Stock-only production at micro scale                            |

Hard overrides set `confidence = "high"` and skip tie-breaking.

### 5.3 Tie-breaker rules

Applied in order when two or more tiers share the maximum raw score.

| #   | Tie                                    | Winner                                                                                               | Reason                                                                |
| --- | -------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| T1  | `LIGHT` = `SME`                        | `SME` if any of `b2b`, `payroll`, `cheques`, `multi_currency`, `projects` is true; else `LIGHT`      | Complexity signals indicate SME-shaped needs                          |
| T2  | `SME` = `ENTERPRISE`                   | `SME` unless `locations = loc_four_plus` or `finance_headcount = fin_two_plus` with `multi_currency` | Conservative: prefer lower tier unless structural signals are present |
| T3  | All three equal                        | `SME`                                                                                                | Middle ground; safest for support                                     |
| T4  | `LIGHT` = `ENTERPRISE` (SME in middle) | `SME`                                                                                                | Never jump tiers                                                      |

### 5.4 Close-score confidence reduction

If the winning score exceeds the runner-up by **less than 2 points**, downgrade confidence one level (`high` → `medium`, `medium` → `low`) and add to the rationale: «پاسخ‌های شما به هر دو بستهٔ X و Y نزدیک بود؛ پیشنهاد ما با احتیاط ارائه شده است.» The RESULT screen still shows the recommendation, but the “تغییر بسته” link is visually more prominent.

---

## 6. Confidence computation

Confidence is a function of **(a) score margin**, **(b) number of answered nodes**, **(c) whether a hard override fired**, and **(d) whether the user self-selected “not sure” on key nodes**.

### 6.1 Base confidence from margin

| Margin (winner − runner-up) | Base confidence |
| --------------------------- | --------------- |
| ≥ 4                         | `high`          |
| 2–3                         | `medium`        |
| 0–1                         | `low`           |

### 6.2 Modifiers

| Condition                                              | Effect                           |
| ------------------------------------------------------ | -------------------------------- |
| Hard override fired                                    | Set to `high`                    |
| `sana_unknown` on `q_sana`                             | −1 level                         |
| `cur_maybe` on `q_currency`                            | −1 level                         |
| `fin_zero` but `payroll_yes_in_app`                    | −1 level (contradictory signals) |
| User answered fewer than 5 nodes (short questionnaire) | Cap at `low`                     |
| User answered all nodes on the path                    | +0 (no change)                   |

**Clamp** final confidence to `low`, `medium`, or `high`. Never `none` — a recommendation is always shown.

### 6.3 How confidence surfaces in UI

- `high`: recommendation shown prominently, «پیشنهاد ما با اطمینان بالا».
- `medium`: recommendation shown, with a small «بر اساس پاسخ‌های شما» note.
- `low`: recommendation shown, but a visible «ممکن است بستهٔ دیگری مناسب‌تر باشد» note and a primary-secondary swap: «تغییر بسته» becomes as prominent as «ایجاد حساب».

---

## 7. `reporting_level` decision

This is the single most important field in the profile. It controls how much accounting machinery the user sees.

```
reporting_level =
  "simple_income_expense"   if  light is the winning tier
                              AND finance_headcount = fin_zero
                              AND NOT b2b
                              AND NOT cheques
                              AND NOT multi_currency
  "full_double_entry"        if  sme or enterprise is the winning tier
                              OR b2b = true
                              OR cheques = true
                              OR multi_currency = true
                              OR finance_headcount = fin_two_plus
  "simple_income_expense"    (default for LIGHT in all other cases)
```

### 7.1 What each level enables

| Feature                    | `simple_income_expense`      | `full_double_entry` |
| -------------------------- | ---------------------------- | ------------------- |
| Journal entries visible    | No                           | Yes                 |
| Chart of accounts editable | Hidden (template only)       | Yes                 |
| Balance sheet              | Hidden                       | Shown               |
| Trial balance              | Hidden                       | Shown               |
| Income/expense report      | Yes                          | Yes                 |
| VAT report                 | Simplified                   | Full                |
| Sana invoice submission    | Yes (auto-generated entries) | Yes                 |
| Fixed assets register      | Hidden                       | Optional            |

### 7.2 Interaction with `tax_group_hint`

`reporting_level` and `tax_group_hint` are computed independently but must not contradict:

| `reporting_level`       | Allowed `tax_group_hint`                   | Correction                                                                     |
| ----------------------- | ------------------------------------------ | ------------------------------------------------------------------------------ |
| `simple_income_expense` | `group_3`, `unknown`                       | If hint is `group_1` or `group_2`, force `reporting_level = full_double_entry` |
| `full_double_entry`     | `group_1`, `group_2`, `group_3`, `unknown` | No correction                                                                  |

---

## 8. `tax_group_hint` computation

Never asked directly (File 02 §12, rule 1). Derived from the same size signals, with wider uncertainty.

| Condition                                                                 | Hint      |
| ------------------------------------------------------------------------- | --------- |
| `light` wins AND `finance_headcount = fin_zero` AND `locations = loc_one` | `group_3` |
| `sme` wins AND `finance_headcount = fin_one`                              | `group_2` |
| `sme` or `enterprise` wins AND `finance_headcount = fin_two_plus`         | `group_1` |
| `enterprise` wins AND `locations = loc_four_plus`                         | `group_1` |
| Any other combination                                                     | `unknown` |

The hint is stored as `tax_group_hint` in the profile and shown to the user **only** as a soft note, never as a legal classification. On the RESULT screen: «بر اساس پاسخ‌های شما، احتمالاً در گروه مالیاتی ۳ قرار می‌گیرید. این موضوع را با حسابدار خود بررسی کنید.»

---

## 9. Rules config format

All weights, thresholds, overrides, and tie-breakers live in a single JSON file. The engine reads it at startup and on each submission (with a 60s cache).

### 9.1 File location

`config/scoring.rules.json`

### 9.2 Schema

```json
{
  "version": "1.0",
  "updated_at": "2026-12-05T00:00:00Z",
  "scoring": {
    "finance_headcount": {
      "fin_zero": { "light": 3, "sme": 0, "enterprise": 0 },
      "fin_one": { "light": 2, "sme": 1, "enterprise": 0 },
      "fin_two_plus": { "light": 0, "sme": 3, "enterprise": 2 }
    },
    "locations": {
      "loc_one": { "light": 2, "sme": 0, "enterprise": 0 },
      "loc_two_three": { "light": 0, "sme": 2, "enterprise": 1 },
      "loc_four_plus": { "light": 0, "sme": 1, "enterprise": 3 }
    },
    "payment": {
      "pay_cheques": { "light": 0, "sme": 1, "enterprise": 1 },
      "pay_credit_simple": { "light": 0, "sme": 1, "enterprise": 0 }
    },
    "currency": {
      "multi_currency": { "light": 0, "sme": 1, "enterprise": 2 },
      "export": { "light": 0, "sme": 0, "enterprise": 1 }
    },
    "operations": {
      "manufacturing": { "light": 0, "sme": 1, "enterprise": 1 },
      "subcontractor_costing": { "light": 0, "sme": 0, "enterprise": 1 }
    },
    "payroll": {
      "payroll_true": { "light": 0, "sme": 1 },
      "payroll_false": { "light": 1, "sme": 0 }
    },
    "micro_retail": {
      "pos_true_b2b_false_loc_one": { "light": 2, "sme": 0 }
    },
    "b2b_lifter": {
      "b2b_true": { "light": 0, "sme": 1 }
    }
  },
  "thresholds": {
    "close_score_margin": 2,
    "confidence_margins": {
      "high": 4,
      "medium": 2
    }
  },
  "hard_overrides": [
    {
      "id": "override_enterprise_multi_location_team",
      "all": [
        { "flag": "locations", "eq": "loc_four_plus" },
        { "flag": "finance_headcount", "eq": "fin_two_plus" }
      ],
      "tier": "ENTERPRISE"
    },
    {
      "id": "override_enterprise_complex_multi_entity",
      "all": [
        { "flag": "subcontractor_costing", "eq": true },
        { "flag": "multi_currency", "eq": true },
        { "flag": "locations", "eq": "loc_two_three" }
      ],
      "tier": "ENTERPRISE"
    },
    {
      "id": "override_light_micro_business",
      "all": [
        { "flag": "finance_headcount", "eq": "fin_zero" },
        { "flag": "locations", "eq": "loc_one" },
        { "flag": "b2b", "eq": false },
        { "flag": "payroll", "eq": false }
      ],
      "tier": "LIGHT"
    },
    {
      "id": "override_light_micro_production",
      "all": [
        { "flag": "manufacturing_light", "eq": true },
        { "flag": "finance_headcount", "eq": "fin_zero" },
        { "flag": "locations", "eq": "loc_one" }
      ],
      "tier": "LIGHT"
    }
  ],
  "tie_breakers": [
    {
      "id": "tie_light_sme",
      "between": ["LIGHT", "SME"],
      "winner_if_any_true": ["b2b", "payroll", "cheques", "multi_currency", "projects"],
      "winner": "SME",
      "else_winner": "LIGHT"
    },
    {
      "id": "tie_sme_enterprise",
      "between": ["SME", "ENTERPRISE"],
      "winner": "SME",
      "unless_any_true": ["locations_four_plus", "finance_two_plus_with_currency"]
    },
    {
      "id": "tie_all_three",
      "between": ["LIGHT", "SME", "ENTERPRISE"],
      "winner": "SME"
    }
  ],
  "confidence": {
    "modifiers": {
      "sana_unknown": -1,
      "cur_maybe": -1,
      "fin_zero_with_payroll_in_app": -1,
      "short_questionnaire": "cap_low"
    }
  }
}
```

### 9.3 Engine contract

- Input: `answers` object (node → option) and the rules config.
- Output:

```json
{
  "scores": { "light": 7, "sme": 0, "enterprise": 0 },
  "winner": "LIGHT",
  "margin": 7,
  "confidence": "high",
  "hard_override": "override_light_micro_business",
  "tie_breaker": null,
  "score_breakdown": [
    { "source": "finance_headcount.fin_zero", "light": 3, "sme": 0, "enterprise": 0 },
    { "source": "locations.loc_one", "light": 2, "sme": 0, "enterprise": 0 },
    { "source": "micro_retail.pos_true_b2b_false_loc_one", "light": 2, "sme": 0 }
  ]
}
```

The `score_breakdown` array is stored in the profile for debugging and for building the rationale on the RESULT screen.

---

## 10. Final profile assembly

After tier selection, confidence, `reporting_level`, and `tax_group_hint` are computed, the engine merges them onto the default profile from File 02 §8.

### 10.1 Assembly order

```
1. Start with default_profile (File 02 §8)
2. Apply all flags from answers (File 02 §6)
3. Apply module defaults for the winning tier (§10.2)
4. Apply vertical adjustments (§10.3)
5. Apply reporting_level adjustments (§7.1)
6. Compute tax_group_hint and set
7. Set tier_recommendation and confidence
8. Attach rationale strings (File 02 §7, selection rule)
9. Attach onboarding_tasks (File 02 §9)
10. Compute profile_hash and profile_id
```

### 10.2 Tier module defaults

Applied **after** flags, so an explicit user answer always wins over a tier default.

| Module           | `LIGHT`   | `SME`        | `ENTERPRISE` |
| ---------------- | --------- | ------------ | ------------ |
| `invoicing`      | true      | true         | true         |
| `purchasing`     | false     | true         | true         |
| `inventory`      | per flags | true         | true         |
| `receivables`    | per flags | true         | true         |
| `payroll`        | false     | per flags    | true         |
| `cheques`        | false     | per flags    | true         |
| `multi_currency` | false     | per flags    | true         |
| `projects`       | false     | per vertical | true         |
| `fixed_assets`   | false     | false        | true         |
| `vat`            | true      | true         | true         |

### 10.3 Vertical adjustments

| `vertical`      | Forces                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `retail`        | `invoicing = true`, `pos` per flags, `service_invoicing = false` unless hybrid                                         |
| `service`       | `inventory = false` unless hybrid, `projects` per flags, `pos = false`                                                 |
| `manufacturing` | `inventory = true`, `manufacturing` per mode, `pos = false`                                                            |
| `contracting`   | `projects = true`, `progress_billing` or `milestone_billing` per flags, `inventory = false` unless flags say otherwise |
| `hybrid`        | Both `inventory` and `service_invoicing = true`                                                                        |

### 10.4 `profile_id` generation

`profile_id` is a stable, human-readable identifier:

```
{vertical}_{tier_lowercase}_{reporting_level_abbrev}_{hash8}

Examples:
  retail_light_simple_a3f9c1e2
  service_sme_full_7b2d4a01
  manufacturing_sme_full_c9e8b311
```

`hash8` is the first 8 hex chars of SHA-256 over the sorted module flags + defaults. This allows caching and analytics grouping without exposing user data.

---

## 11. RESULT screen recommendation object

The API returns this object to the frontend (File 04 for the full endpoint).

```json
{
  "profile_id": "retail_light_simple_a3f9c1e2",
  "tier_recommended": "LIGHT",
  "tier_chosen": null,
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
```

`override_allowed` is always `true` in v1. If the user overrides, `tier_chosen` is set and the profile is re-assembled with the chosen tier as the module-default source. `tier_recommended` is preserved for analytics and for the in-app notice (File 01 §3.1, Screen 8).

---

## 12. Edge cases

| Case                                                                         | Behavior                                                                                                                                                    |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All scores are 0                                                             | Impossible in practice (every path hits `finance_headcount` and `locations`), but guard: return `SME` with `confidence: "low"` and log `scoring_zero_score` |
| User answers contradictory flags (e.g. `pay_cash` after `channel_wholesale`) | Post-submit consistency checks (File 02 §11) run **before** scoring; the later answer wins                                                                  |
| User overrides to a tier below the license minimum                           | License wins (File 01 §6); re-assemble at license tier; show notice                                                                                         |
| Short questionnaire produces a score that conflicts with the license tier    | License wins; `confidence = "low"`; the profile is tier-shaped by the license, not by the score                                                             |
| Rules config fails to load                                                   | Return HTTP 503 with Farsi message «موقتاً در دسترس نیست»; log `scoring_config_error`                                                                        |

---

## 13. Tuning guidance

The weights in §4 are **v1 guesses**. Expect to revise them after the first 100–200 completions. Signals to watch:

- **Override rate.** If more than 30% of users override the recommendation, the scoring is misaligned — likely too aggressive on `LIGHT`.
- **Upgrade rate.** If `upgrade_suggested = true` users convert at a much higher rate than recommended-tier users, the scoring is too conservative on `SME`.
- **Support tickets per tier.** If `LIGHT` users file tickets about missing features, the `micro_retail` negative weight is too strong.
- **Confidence calibration.** If `high`-confidence recommendations are overridden as often as `low`-confidence ones, the confidence formula is not predictive — revisit §6.

Change process: edit `config/scoring.rules.json`, bump `version`, deploy, and compare the new distribution against the old on the same answer set before going live. The `score_breakdown` stored in each profile makes this comparison possible without re-asking users.

---

## 14. Changelog

| Version | Date | Change                                                                              |
| ------- | ---- | ----------------------------------------------------------------------------------- |
| 0.1     | —    | Initial scoring model, confidence, reporting level, config format, profile assembly |
