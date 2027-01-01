# 02 — Questionnaire Specification

**Parent:** `00-overview-and-scope.md`, `01-user-journey-and-states.md`
**Status:** Draft v0.1
**Language policy:** Technical content English. All user-facing copy in Farsi (RTL).

---

## 1. Purpose

Defines every node in the questionnaire: ID, Farsi copy, answer options, option IDs, branching target, and the **flags** each answer emits. These flags feed the scoring engine (File 03) and the profile builder (File 04).

This document is the **single source of truth for question copy and branching**. If a question appears differently in code or design, this file wins.

---

## 2. Node inventory

Seventeen nodes total. No path visits more than nine.

| Node ID                     | Type               | Reached when                                  | Branches to                               |
| --------------------------- | ------------------ | --------------------------------------------- | ----------------------------------------- |
| `q_activity`                | Entry              | Always                                        | A / B / C / D / E                         |
| `q_retail_stock`            | A                  | `activity_products`, `hybrid_mostly_products` | `q_retail_tracking` or `q_retail_channel` |
| `q_retail_tracking`         | A                  | Only if stock exists                          | `q_retail_channel`                        |
| `q_retail_channel`          | A                  | End of A                                      | `q_payroll`                               |
| `q_service_billing`         | B                  | `activity_services`, `hybrid_mostly_services` | `q_service_costing`                       |
| `q_service_costing`         | B                  | End of B                                      | `q_payroll`                               |
| `q_manufacturing_mode`      | C                  | `activity_manufacturing`                      | `q_manufacturing_channel`                 |
| `q_manufacturing_channel`   | C                  | End of C                                      | `q_payroll`                               |
| `q_contracting_billing`     | D                  | `activity_contracting`                        | `q_contracting_subcontract`               |
| `q_contracting_subcontract` | D                  | End of D                                      | `q_payroll`                               |
| `q_hybrid_mix`              | E                  | `activity_hybrid`                             | `q_retail_stock` or `q_service_billing`   |
| `q_payroll`                 | Tail               | Always                                        | `q_finance_headcount`                     |
| `q_finance_headcount`       | Tail               | Always                                        | `q_locations`                             |
| `q_locations`               | Tail               | Always                                        | `q_payment`                               |
| `q_payment`                 | Tail               | Always                                        | `q_currency` or `q_sana`                  |
| `q_currency`                | Tail (conditional) | Only if `ask_currency = true`                 | `q_sana`                                  |
| `q_sana`                    | Tail               | Always                                        | `RESULT`                                  |

---

## 3. Path lengths & progress indicator

The progress denominator is **computed per branch**, not fixed.

```
denominator(q_activity)                        = 8
denominator(q_retail_stock)                    = 8
denominator(q_retail_tracking)                 = 8
denominator(q_retail_channel)                  = 8
denominator(q_service_billing)                 = 7
denominator(q_service_costing)                 = 7
denominator(q_manufacturing_mode)              = 7
denominator(q_manufacturing_channel)           = 7
denominator(q_contracting_billing)             = 7
denominator(q_contracting_subcontract)         = 7
denominator(q_hybrid_mix)                      = 8  (resolved into A or B)
denominator(q_payroll)                         = 6  (+ 1 if currency)
denominator(q_finance_headcount)               = 5  (+ 1 if currency)
denominator(q_locations)                       = 4  (+ 1 if currency)
denominator(q_payment)                         = 3  (+ 1 if currency)
denominator(q_currency)                        = 2
denominator(q_sana)                            = 1
```

Formula: `position + remaining_nodes_on_path`. If `ask_currency` becomes true mid-flow, the denominator increases by 1 — animate up. If it becomes false, animate down.

**Copy of the counter:** «سؤال {position} از {denominator}»

**Progress bar:** fills from right edge toward left (RTL). Each step increments by `1 / denominator` of total width.

---

## 4. Node specifications

### 4.1 `q_activity` — Business activity

**Label:** «کسب‌وکار شما بیشتر چه چیزی می‌فروشد؟»

**Options:**

| Option ID                | Label (Farsi)                           | Emits                        | Next                    |
| ------------------------ | --------------------------------------- | ---------------------------- | ----------------------- |
| `activity_products`      | «کالای فیزیکی (مغازه، عمده‌فروشی، پخش)» | `vertical = "retail"`        | `q_retail_stock`        |
| `activity_services`      | «خدمات (مشاوره، تعمیر، فنی)»            | `vertical = "service"`       | `q_service_billing`     |
| `activity_manufacturing` | «محصولی که خودتان تولید می‌کنید»        | `vertical = "manufacturing"` | `q_manufacturing_mode`  |
| `activity_contracting`   | «پیمانکاری / پروژه‌ای»                  | `vertical = "contracting"`   | `q_contracting_billing` |
| `activity_hybrid`        | «هم کالا هم خدمات»                      | `vertical = "hybrid"`        | `q_hybrid_mix`          |

**Notes:**

- This is the only node whose options are mutually exclusive at the vertical level; later nodes refine.
- The parenthetical examples in each option exist because Iranian shopkeepers often do not self-identify with a category name. Keep them.

---

### 4.2 Branch A — Physical products

#### `q_retail_stock`

**Label:** «موجودی کالا را خودتان نگه می‌دارید؟»

**Options:**

| Option ID      | Label                           | Emits                                                               | Next                |
| -------------- | ------------------------------- | ------------------------------------------------------------------- | ------------------- |
| `stock_single` | «بله، یک انبار همان‌جا»         | `inventory = true`, `warehouses = 1`                                | `q_retail_tracking` |
| `stock_multi`  | «بله، بیش از یک انبار یا شعبه»  | `inventory = true`, `warehouses = "multi"`, `multi_location = true` | `q_retail_tracking` |
| `stock_none`   | «نه، فقط سفارش مشتری را می‌دهم» | `inventory = false`, `drop_ship = true`                             | `q_retail_channel`  |

**Notes:** If `stock_none`, skip tracking — nothing to track.

---

#### `q_retail_tracking`

**Label:** «نیاز به ردیابی تاریخ انقضا، شماره دسته یا شماره سریال دارید؟»

**Options:**

| Option ID      | Label                               | Emits                    | Next               |
| -------------- | ----------------------------------- | ------------------------ | ------------------ |
| `track_batch`  | «بله، تاریخ انقضا یا شماره دسته»    | `batch_tracking = true`  | `q_retail_channel` |
| `track_serial` | «بله، شماره سریال (مثل لوازم برقی)» | `serial_tracking = true` | `q_retail_channel` |
| `track_none`   | «نه، نیازی نیست»                    | —                        | `q_retail_channel` |

**Notes:** Single-select for v1. If a user needs both, they pick whichever is more critical and we flag `tracking_deferred = true` for later configuration in the app.

---

#### `q_retail_channel`

**Label:** «بیشتر چطور می‌فروشید؟»

**Options:**

| Option ID           | Label                                 | Emits                                                                               | Next        |
| ------------------- | ------------------------------------- | ----------------------------------------------------------------------------------- | ----------- |
| `channel_pos`       | «حضوری، پشت صندوق»                    | `pos = true`, `receivables = false`, `b2b = false`, `ask_currency = false`          | `q_payroll` |
| `channel_wholesale` | «به کسب‌وکارها، با فاکتور و حساب باز» | `receivables = true`, `b2b = true`, `ask_currency = true`                           | `q_payroll` |
| `channel_online`    | «آنلاین، سفارش از راه دور»            | `online_orders = true`, `receivables = true`, `b2b = false`, `ask_currency = false` | `q_payroll` |
| `channel_mixed`     | «ترکیبی از این‌ها»                    | `pos = true`, `receivables = true`, `b2b = true`, `ask_currency = true`             | `q_payroll` |

**Notes:** `ask_currency` is the switch that conditionally inserts `q_currency` later.

---

### 4.3 Branch B — Services

#### `q_service_billing`

**Label:** «صورت‌حساب مشتری را چطور صادر می‌کنید؟»

**Options:**

| Option ID             | Label                           | Emits                                     | Next                |
| --------------------- | ------------------------------- | ----------------------------------------- | ------------------- |
| `svc_billing_project` | «بر اساس پروژه یا قرارداد مشخص» | `projects = true`                         | `q_service_costing` |
| `svc_billing_time`    | «بر اساس ساعت کار یا نفر-روز»   | `projects = true`, `time_tracking = true` | `q_service_costing` |
| `svc_billing_simple`  | «فاکتور ساده برای هر خدمت»      | `projects = false`                        | `q_service_costing` |

---

#### `q_service_costing`

**Label:** «هزینه‌های هر پروژه (مواد، دستمزد، ایاب‌وذهاب) را جدا نگه می‌دارید؟»

**Options:**

| Option ID      | Label                                            | Emits                     | Next        |
| -------------- | ------------------------------------------------ | ------------------------- | ----------- |
| `svc_cost_yes` | «بله، می‌خواهم بدانم هر پروژه چقدر سود داشت»     | `project_costing = true`  | `q_payroll` |
| `svc_cost_no`  | «نه، همین که درآمد و هزینه کل را ببینم کافی است» | `project_costing = false` | `q_payroll` |

**Notes:** `project_costing = true` implicitly requires `projects = true`. If a user chose `svc_billing_simple` and then `svc_cost_yes`, override `projects = true` silently.

---

### 4.4 Branch C — Manufacturing

#### `q_manufacturing_mode`

**Label:** «برای تولید، دستور ساخت و لیست مواد اولیه لازم دارید؟»

**Helper (optional, small):** «اگر می‌خواهید قیمت تمام‌شدهٔ هر محصول دقیق محاسبه شود، گزینهٔ اول را انتخاب کنید.»

**Options:**

| Option ID   | Label                                                 | Emits                                                                          | Next                      |
| ----------- | ----------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------- |
| `mfg_full`  | «بله، با دستور ساخت و محاسبهٔ قیمت تمام‌شده»           | `manufacturing = true`, `bom = true`, `work_orders = true`, `inventory = true` | `q_manufacturing_channel` |
| `mfg_light` | «نه، فقط موجودی مواد اولیه و محصول نهایی را می‌خواهم» | `manufacturing = false`, `inventory = true`, `manufacturing_light = true`      | `q_manufacturing_channel` |

---

#### `q_manufacturing_channel`

**Label:** «محصول نهایی را بیشتر چطور می‌فروشید؟»

**Options:**

| Option ID          | Label                                  | Emits                                                                                               | Next        |
| ------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------- |
| `mfg_direct`       | «خودم به مشتری نهایی»                  | `receivables = false`, `b2b = false`, `ask_currency = false`                                        | `q_payroll` |
| `mfg_distributors` | «از طریق توزیع‌کنندگان یا عمده‌فروشان» | `receivables = true`, `b2b = true`, `ask_currency = true`                                           | `q_payroll` |
| `mfg_export`       | «بخشی از فروش صادراتی است»             | `receivables = true`, `b2b = true`, `export = true`, `multi_currency = true`, `ask_currency = true` | `q_payroll` |

**Notes:** `mfg_export` pre-answers `q_currency = yes`; when the user later reaches `q_currency`, pre-select `cur_yes` and let them confirm or change.

---

### 4.5 Branch D — Contracting

#### `q_contracting_billing`

**Label:** «صورت‌حساب کارفرما را چطور صادر می‌کنید؟»

**Options:**

| Option ID            | Label                                          | Emits                                         | Next                        |
| -------------------- | ---------------------------------------------- | --------------------------------------------- | --------------------------- |
| `contract_progress`  | «بر اساس درصد پیشرفت کار»                      | `projects = true`, `progress_billing = true`  | `q_contracting_subcontract` |
| `contract_milestone` | «بر اساس مرحله‌های قرارداد (مثلاً تحویل فاز ۱)» | `projects = true`, `milestone_billing = true` | `q_contracting_subcontract` |
| `contract_fixed`     | «فاکتور ثابت، بدون ریز مراحل»                  | `projects = true`                             | `q_contracting_subcontract` |

**Notes:** Contracting always implies `projects = true` because even a fixed invoice maps to a project entity in the data model.

---

#### `q_contracting_subcontract`

**Label:** «با پیمانکار جزء کار می‌کنید و هزینه‌هایشان را جدا می‌خواهید؟»

**Options:**

| Option ID          | Label | Emits                                                                                     | Next        |
| ------------------ | ----- | ----------------------------------------------------------------------------------------- | ----------- |
| `contract_sub_yes` | «بله» | `subcontractor_costing = true`, `b2b = true`, `receivables = true`, `ask_currency = true` | `q_payroll` |
| `contract_sub_no`  | «نه»  | `b2b = true`, `receivables = true`, `ask_currency = true`                                 | `q_payroll` |

---

### 4.6 Branch E — Hybrid

#### `q_hybrid_mix`

**Label:** «بیشتر درآمد شما از کدام بخش است؟»

**Options:**

| Option ID                | Label                  | Emits                                              | Next                |
| ------------------------ | ---------------------- | -------------------------------------------------- | ------------------- |
| `hybrid_mostly_products` | «بیشتر از فروش کالا»   | `service_invoicing = true`                         | `q_retail_stock`    |
| `hybrid_mostly_services` | «بیشتر از ارائهٔ خدمات» | `service_invoicing = true`, `ask_currency = false` | `q_service_billing` |

**Notes:** The branch then continues through its natural path. A hybrid user who is mostly products still ends up with a service-invoicing module enabled — that's the point of the flag.

---

### 4.7 Common tail

#### `q_payroll`

**Label:** «کارمند دارید؟»

**Options:**

| Option ID               | Label                                              | Emits                                        | Next                  |
| ----------------------- | -------------------------------------------------- | -------------------------------------------- | --------------------- |
| `payroll_yes_in_app`    | «بله، می‌خواهم حقوق و دستمزد هم در نرم‌افزار باشد» | `payroll = true`                             | `q_finance_headcount` |
| `payroll_yes_elsewhere` | «بله، ولی حقوق را جای دیگری انجام می‌دهم»          | `payroll = false`, `external_payroll = true` | `q_finance_headcount` |
| `payroll_no`            | «کارمند ندارم»                                     | `payroll = false`                            | `q_finance_headcount` |

**Rationale strings emitted:** one per option (see §7).

---

#### `q_finance_headcount`

**Label:** «چند نفر در امور مالی و حسابداری کار می‌کنند؟»

**Options:**

| Option ID      | Label               | Score        | Next          |
| -------------- | ------------------- | ------------ | ------------- |
| `fin_zero`     | «هیچ‌کس؛ خودم گاهی» | `light += 2` | `q_locations` |
| `fin_one`      | «یک نفر»            | `light += 1` | `q_locations` |
| `fin_two_plus` | «دو نفر یا بیشتر»   | `sme += 2`   | `q_locations` |

---

#### `q_locations`

**Label:** «چند مکان (شعبه، انبار، دفتر) دارید؟»

**Options:**

| Option ID       | Label            | Emits / Score                                                        | Next        |
| --------------- | ---------------- | -------------------------------------------------------------------- | ----------- |
| `loc_one`       | «فقط یک مکان»    | `light += 2`, `multi_location = false`                               | `q_payment` |
| `loc_two_three` | «دو تا سه مکان»  | `sme += 1`, `multi_location = true`                                  | `q_payment` |
| `loc_four_plus` | «بیش از سه مکان» | `enterprise += 2`, `multi_location = true`, `multi_warehouse = true` | `q_payment` |

**Notes:** If `inventory = true` and `loc_one`, force `warehouses = 1`. If `loc_four_plus`, force `warehouses = "multi"`.

---

#### `q_payment`

**Label:** «مشتری‌ها چطور پرداخت می‌کنند؟»

**Options:**

| Option ID           | Label                       | Emits                                    | Next                                         |
| ------------------- | --------------------------- | ---------------------------------------- | -------------------------------------------- |
| `pay_cash`          | «فقط نقدی یا کارت»          | `receivables = false`, `cheques = false` | `q_currency` if `ask_currency` else `q_sana` |
| `pay_credit_simple` | «مهلت پرداخت ساده، بدون چک» | `receivables = true`, `cheques = false`  | same                                         |
| `pay_cheques`       | «چک مدت‌دار هم می‌گیرم»     | `receivables = true`, `cheques = true`   | same                                         |

**Notes:** This node **overrides** earlier `receivables` flags. If `q_retail_channel` set `receivables = true` and this node answers `pay_cash`, the later answer wins — but emit a conflict log entry (see File 06, `answer_conflict` event). In practice this is rare and means the earlier answer was aspirational.

---

#### `q_currency`

**Shown only if** `ask_currency = true`.

**Label:** «معاملهٔ ارزی هم دارید؟»

**Options:**

| Option ID   | Label                          | Emits                                              | Next     |
| ----------- | ------------------------------ | -------------------------------------------------- | -------- |
| `cur_yes`   | «بله، خرید یا فروش ارزی داریم» | `multi_currency = true`                            | `q_sana` |
| `cur_no`    | «نه، همهٔ معاملات ریالی است»    | `multi_currency = false`                           | `q_sana` |
| `cur_maybe` | «الان نه، ولی شاید در آینده»   | `multi_currency = false`, `currency_future = true` | `q_sana` |

**Notes:** `cur_maybe` still creates an onboarding task «افزودن ارز در صورت نیاز» — it is a soft signal, not a hard "no".

---

#### `q_sana`

**Label:** «چه زمانی باید به سامانهٔ مودیان (سانا) وصل شوید؟»

**Helper (optional, small):** «اگر مطمئن نیستید، گزینهٔ آخر را انتخاب کنید.»

**Options:**

| Option ID      | Label                   | Emits                                                               | Next     |
| -------------- | ----------------------- | ------------------------------------------------------------------- | -------- |
| `sana_now`     | «همین حالا، اجباری شده» | `sana = "on"`, `sana_urgency = "now"`                               | `RESULT` |
| `sana_soon`    | «تا چند ماه آینده»      | `sana = "deferred"`, `sana_urgency = "soon"`, `sana_task = true`    | `RESULT` |
| `sana_unknown` | «مطمئن نیستم»           | `sana = "deferred"`, `sana_urgency = "unknown"`, `sana_task = true` | `RESULT` |

---

## 5. Full branch map

Compact representation of the decision tree:

```
q_activity
├── activity_products ──────► q_retail_stock
│                              ├── stock_single ─► q_retail_tracking ─► q_retail_channel ─► q_payroll
│                              ├── stock_multi  ─► q_retail_tracking ─► q_retail_channel ─► q_payroll
│                              └── stock_none   ─────────────────────► q_retail_channel ─► q_payroll
├── activity_services ──────► q_service_billing ─► q_service_costing ─► q_payroll
├── activity_manufacturing ─► q_manufacturing_mode ─► q_manufacturing_channel ─► q_payroll
├── activity_contracting ───► q_contracting_billing ─► q_contracting_subcontract ─► q_payroll
└── activity_hybrid ────────► q_hybrid_mix
                              ├── hybrid_mostly_products ─► q_retail_stock …
                              └── hybrid_mostly_services ─► q_service_billing …

q_payroll
  └─► q_finance_headcount
        └─► q_locations
              └─► q_payment
                    ├── (ask_currency) ─► q_currency ─► q_sana
                    └── (no currency)  ─────────────────► q_sana ─► RESULT
```

---

## 6. Flag dictionary

Every flag is defined here. Flags not emitted by any path default to `false` / `null` (see §8 for the full default object).

| Flag                    | Type             | Meaning                                                                    | Emitted by                                                                                          |
| ----------------------- | ---------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `vertical`              | enum             | `retail`, `wholesale`, `service`, `manufacturing`, `contracting`, `hybrid` | `q_activity` (+ branch refinement)                                                                  |
| `inventory`             | bool             | Stock tracking module                                                      | `q_retail_stock`, `q_manufacturing_mode`                                                            |
| `warehouses`            | int or `"multi"` | Warehouse count                                                            | `q_retail_stock`, `q_locations`                                                                     |
| `multi_location`        | bool             | More than one physical location                                            | `q_retail_stock`, `q_locations`                                                                     |
| `multi_warehouse`       | bool             | More than one warehouse                                                    | `q_retail_stock`, `q_locations`                                                                     |
| `drop_ship`             | bool             | No stock held                                                              | `q_retail_stock`                                                                                    |
| `batch_tracking`        | bool             | Expiry / lot tracking                                                      | `q_retail_tracking`                                                                                 |
| `serial_tracking`       | bool             | Serial number tracking                                                     | `q_retail_tracking`                                                                                 |
| `tracking_deferred`     | bool             | Wants both, chose one                                                      | `q_retail_tracking` (system-set)                                                                    |
| `pos`                   | bool             | Point of sale                                                              | `q_retail_channel`                                                                                  |
| `receivables`           | bool             | Customer credit accounts                                                   | `q_retail_channel`, `q_manufacturing_channel`, `q_contracting_subcontract`, `q_payment` (last wins) |
| `b2b`                   | bool             | Sells to businesses                                                        | `q_retail_channel`, `q_manufacturing_channel`, `q_contracting_subcontract`                          |
| `online_orders`         | bool             | Remote / online orders                                                     | `q_retail_channel`                                                                                  |
| `ask_currency`          | bool             | Currency node will be shown                                                | `q_retail_channel`, `q_manufacturing_channel`, `q_contracting_subcontract`                          |
| `multi_currency`        | bool             | Multi-currency enabled                                                     | `q_currency`, `q_manufacturing_channel`                                                             |
| `currency_future`       | bool             | Soft "maybe later"                                                         | `q_currency`                                                                                        |
| `export`                | bool             | Export revenue                                                             | `q_manufacturing_channel`                                                                           |
| `projects`              | bool             | Project / job entities                                                     | `q_service_billing`, `q_contracting_billing`                                                        |
| `time_tracking`         | bool             | Hourly / timesheet billing                                                 | `q_service_billing`                                                                                 |
| `project_costing`       | bool             | Per-project expense tracking                                               | `q_service_costing`                                                                                 |
| `progress_billing`      | bool             | % completion invoicing                                                     | `q_contracting_billing`                                                                             |
| `milestone_billing`     | bool             | Milestone invoicing                                                        | `q_contracting_billing`                                                                             |
| `subcontractor_costing` | bool             | Subcontractor cost tracking                                                | `q_contracting_subcontract`                                                                         |
| `manufacturing`         | bool             | BOM + work orders                                                          | `q_manufacturing_mode`                                                                              |
| `manufacturing_light`   | bool             | Stock only, no BOM                                                         | `q_manufacturing_mode`                                                                              |
| `bom`                   | bool             | Bill of materials                                                          | `q_manufacturing_mode`                                                                              |
| `work_orders`           | bool             | Production orders                                                          | `q_manufacturing_mode`                                                                              |
| `service_invoicing`     | bool             | Services alongside goods                                                   | `q_hybrid_mix`                                                                                      |
| `payroll`               | bool             | Payroll module                                                             | `q_payroll`                                                                                         |
| `external_payroll`      | bool             | Payroll handled elsewhere                                                  | `q_payroll`                                                                                         |
| `cheques`               | bool             | Post-dated cheque management                                               | `q_payment`                                                                                         |
| `sana`                  | enum             | `"on"`, `"deferred"`                                                       | `q_sana`                                                                                            |
| `sana_urgency`          | enum             | `"now"`, `"soon"`, `"unknown"`                                             | `q_sana`                                                                                            |
| `sana_task`             | bool             | Add onboarding task for Sana                                               | `q_sana`                                                                                            |
| `income_expense_only`   | bool             | Simple mode (hides balance sheet)                                          | Derived in File 03                                                                                  |
| `tax_group_hint`        | enum             | `group_1`, `group_2`, `group_3`, `unknown`                                 | Derived in File 03                                                                                  |

---

## 7. Rationale strings

Each option can emit **zero or one** Farsi rationale line. These are shown on the RESULT screen under «چرا این بسته برای شما مناسب است؟». Maximum three are displayed; if more, rank by `priority` (lower number = higher priority).

| Source                                    | Rationale (Farsi)                                                      | Priority |
| ----------------------------------------- | ---------------------------------------------------------------------- | -------- |
| `activity_products` + `channel_pos`       | «فروش عمدتاً حضوری و خرده‌فروشی است؛ صندوق فروش فعال شد.»               | 1        |
| `activity_products` + `channel_wholesale` | «فروش به کسب‌وکارها با فاکتور و حساب باز؛ مدیریت دریافتنی‌ها فعال شد.» | 1        |
| `activity_products` + `channel_online`    | «فروش از راه دور؛ ثبت سفارش و فاکتور آنلاین فعال شد.»                  | 1        |
| `activity_services`                       | «کسب‌وکار شما خدماتی است؛ بخش پروژه‌ها و فاکتور خدمات فعال شد.»        | 1        |
| `activity_manufacturing`                  | «تولید می‌کنید؛ محاسبهٔ قیمت تمام‌شده و دستور ساخت فعال شد.»            | 1        |
| `activity_contracting`                    | «کسب‌وکار پیمانکاری است؛ صورت‌وضعیت و کنترل پروژه فعال شد.»            | 1        |
| `activity_hybrid`                         | «هم کالا و هم خدمات دارید؛ بخش خدمات در کنار فروش کالا فعال شد.»       | 1        |
| `stock_single`                            | «یک انبار دارید؛ انبارداری ساده تنظیم شد.»                             | 2        |
| `stock_multi`                             | «چند انبار/شعبه دارید؛ انتقال بین انبارها فعال شد.»                    | 2        |
| `stock_none`                              | «موجودی نگه نمی‌دارید؛ بخش انبارداری خاموش ماند.»                      | 2        |
| `track_batch`                             | «ردیابی تاریخ انقضا/دسته فعال شد.»                                     | 3        |
| `track_serial`                            | «ردیابی شماره سریال فعال شد.»                                          | 3        |
| `track_none`                              | «ردیابی دسته و سریال غیرفعال ماند.»                                    | 3        |
| `payroll_yes_in_app`                      | «حقوق و دستمزد در نرم‌افزار محاسبه می‌شود.»                            | 2        |
| `payroll_no` / `payroll_yes_elsewhere`    | «بخش حقوق و دستمزد خاموش ماند تا نرم‌افزار ساده‌تر بماند.»             | 2        |
| `fin_zero`                                | «امور مالی را خودتان انجام می‌دهید؛ گزارش‌ها ساده تنظیم شد.»           | 3        |
| `loc_four_plus`                           | «چند شعبه دارید؛ مدیریت چندشعبه فعال شد.»                              | 3        |
| `pay_cheques`                             | «چک مدت‌دار می‌گیرید؛ مدیریت چک فعال شد.»                              | 2        |
| `pay_cash`                                | «پرداخت نقدی است؛ بخش چک خاموش ماند.»                                  | 3        |
| `cur_yes`                                 | «معاملات ارزی دارید؛ چند ارزی فعال شد.»                                | 2        |
| `cur_no`                                  | «همهٔ معاملات ریالی است؛ چند ارزی خاموش ماند.»                          | 3        |
| `sana_now`                                | «اتصال به سامانهٔ مودیان از ابتدا فعال است.»                            | 1        |
| `sana_soon` / `sana_unknown`              | «اتصال مودیان برای بعد آماده می‌شود؛ یک یادآور تنظیم شد.»              | 2        |

**Selection rule for RESULT screen:**

1. Pick the rationale from the activity/branch node (priority 1). Always shown.
2. Pick up to two more by lowest priority number, breaking ties by node order.
3. Never show two rationales that describe the same fact (e.g. `stock_single` + `loc_one`).

---

## 8. Default profile object

The flags from §6 are merged onto this default object. Fields not mentioned in §6 are computed by File 03 or set by the profile builder (File 04).

```json
{
  "profile_version": "1.0",
  "vertical": null,
  "tier_recommendation": null,
  "modules": {
    "invoicing": true,
    "purchasing": false,
    "inventory": false,
    "pos": false,
    "receivables": false,
    "cheques": false,
    "multi_currency": false,
    "payroll": false,
    "fixed_assets": false,
    "manufacturing": false,
    "manufacturing_light": false,
    "bom": false,
    "work_orders": false,
    "projects": false,
    "time_tracking": false,
    "project_costing": false,
    "progress_billing": false,
    "milestone_billing": false,
    "subcontractor_costing": false,
    "online_orders": false,
    "service_invoicing": false,
    "vat": true,
    "sana": "deferred"
  },
  "defaults": {
    "chart_of_accounts_template": null,
    "inventory_costing": "weighted_average",
    "warehouses": 1,
    "batch_tracking": false,
    "serial_tracking": false,
    "calendar": "jalali",
    "fiscal_year_end": "esfand_29",
    "number_format": "fa_IR",
    "reporting_level": null
  },
  "flags": {
    "b2b": false,
    "export": false,
    "multi_location": false,
    "multi_warehouse": false,
    "drop_ship": false,
    "external_payroll": false,
    "currency_future": false,
    "sana_task": false
  },
  "tax_group_hint": "unknown",
  "confidence": null,
  "rationale": []
}
```

`invoicing` defaults to `true` on every path — there is no business that never issues an invoice. `vat` defaults to `true` (Iranian businesses above a small threshold are VAT-registered), and File 03 may downgrade it for `fin_zero` + `group_3` cases.

---

## 9. Onboarding task generation

Tasks are attached to the profile by **module**, not by user answer. The builder adds a task when a module becomes active. File 04 stores these as `onboarding_tasks[]`.

| Trigger                 | Task ID                 | Task label (Farsi)                        | Category      |
| ----------------------- | ----------------------- | ----------------------------------------- | ------------- |
| Always                  | `task_business_info`    | «اطلاعات کسب‌وکار را تکمیل کنید»          | setup         |
| `invoicing`             | `task_invoice_items`    | «خدمات و کالاهای خود را اضافه کنید»       | catalog       |
| `inventory`             | `task_opening_stock`    | «موجودی اولیهٔ انبار را وارد کنید»         | inventory     |
| `pos`                   | `task_pos_setup`        | «صندوق فروش را تنظیم کنید»                | pos           |
| `receivables`           | `task_customers`        | «مشتریان خود را وارد کنید»                | customers     |
| `cheques`               | `task_cheque_setup`     | «تنظیمات چک و سررسید»                     | finance       |
| `payroll`               | `task_employees`        | «اطلاعات کارمندان را وارد کنید»           | hr            |
| `payroll`               | `task_payroll_rules`    | «تنظیمات بیمه و مالیات حقوق»              | hr            |
| `multi_currency`        | `task_currencies`       | «ارزها و نرخ تبدیل را تنظیم کنید»         | finance       |
| `projects`              | `task_project_template` | «یک پروژهٔ نمونه بسازید»                   | projects      |
| `project_costing`       | `task_cost_centers`     | «مراکز هزینه را تعریف کنید»               | projects      |
| `manufacturing`         | `task_bom`              | «دستور ساخت اولین محصول را تعریف کنید»    | manufacturing |
| `manufacturing_light`   | `task_raw_materials`    | «مواد اولیه را در انبار ثبت کنید»         | inventory     |
| `subcontractor_costing` | `task_subcontractors`   | «پیمانکاران جزء را ثبت کنید»              | projects      |
| `b2b`                   | `task_sales_terms`      | «شرایط اعتباری مشتریان را تنظیم کنید»     | customers     |
| `sana_task`             | `task_sana_ready`       | «آماده‌سازی اتصال به سامانهٔ مودیان»       | compliance    |
| `sana = "on"`           | `task_sana_connect`     | «اتصال به سامانهٔ مودیان»                  | compliance    |
| `currency_future`       | `task_currency_later`   | «افزودن ارز در صورت نیاز»                 | finance       |
| `vat`                   | `task_vat_rate`         | «نرخ مالیات بر ارزش افزوده را بررسی کنید» | compliance    |

Ordering on the APP first screen: `setup` → `compliance` → `catalog` → `inventory`/`pos`/`customers`/`hr`/`projects`/`manufacturing`/`finance`. Within a category, by the table order above.

---

## 10. Short questionnaire (`SHORT_QUESTIONNAIRE`)

Used on the `LICENSE_FIRST` path (File 01 §4). Three nodes only.

### `q_short_activity`

**Label:** «کسب‌وکار شما بیشتر چه چیزی می‌فروشد؟»

**Options:**

| Option ID             | Label          | Emits                        |
| --------------------- | -------------- | ---------------------------- |
| `short_products`      | «کالای فیزیکی» | `vertical = "retail"`        |
| `short_services`      | «خدمات»        | `vertical = "service"`       |
| `short_manufacturing` | «تولید»        | `vertical = "manufacturing"` |
| `short_contracting`   | «پیمانکاری»    | `vertical = "contracting"`   |

### `q_short_locations`

**Label:** «چند مکان (شعبه، انبار، دفتر) دارید؟»

**Options:** same as `q_locations` (`loc_one`, `loc_two_three`, `loc_four_plus`).

### `q_short_sana`

**Label:** «چه زمانی باید به سامانهٔ مودیان (سانا) وصل شوید؟»

**Options:** same as `q_sana` (`sana_now`, `sana_soon`, `sana_unknown`).

Everything else is **derived from the license tier**:

| Tier         | Pre-filled flags                                                                                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LIGHT`      | `inventory = true`, `pos = vertical=="retail"`, `receivables = true`, `payroll = false`, `multi_currency = false`, `reporting_level = "simple_income_expense"`                                                |
| `SME`        | `inventory = true`, `pos = vertical=="retail"`, `receivables = true`, `payroll = true`, `multi_currency = false`, `projects = vertical in ["service","contracting"]`, `reporting_level = "full_double_entry"` |
| `ENTERPRISE` | All modules on except those excluded by vertical, `multi_currency = true`, `payroll = true`, `reporting_level = "full_double_entry"`                                                                          |

The short questionnaire produces a `confidence: "low"` profile (File 03 §5) and the result screen notes «این پیشنهاد بر اساس بستهٔ خریداری‌شده شما تنظیم شده است».

---

## 11. Validation rules

### Pre-submit validation

- Every node on the active path must have exactly one selected option.
- A node is only "active" if it was reached by the current branch. Never validate an unreached node.
- `q_currency` is not validated when `ask_currency = false`.

### Post-submit consistency checks

Run after all answers are collected; each failure is logged (File 06, `answer_conflict` event) but **does not block the user**.

| Check                                                         | If violated                       |
| ------------------------------------------------------------- | --------------------------------- |
| `project_costing` requires `projects`                         | Force `projects = true`           |
| `progress_billing` or `milestone_billing` requires `projects` | Force `projects = true`           |
| `bom` or `work_orders` requires `manufacturing`               | Force `manufacturing = true`      |
| `subcontractor_costing` requires `projects`                   | Force `projects = true`           |
| `cheques` requires `receivables`                              | Force `receivables = true`        |
| `inventory = false` but `warehouses > 1`                      | Set `warehouses = 0`              |
| `drop_ship = true` but `batch_tracking = true`                | Set `batch_tracking = false`      |
| `manufacturing_light = true` and `manufacturing = true`       | Set `manufacturing_light = false` |

### Rate / sanity limits

- A single `session_id` may not submit the questionnaire more than 10 times per hour. Beyond that, return `429` with the Farsi message «درخواست‌های بیش از حد. لطفاً بعداً تلاش کنید.»
- Server truncates all string fields to 200 chars before storage.

---

## 12. Copy rules & translation notes

### Rules

1. **No accounting terms.** Forbidden words in question copy: «سند حسابداری»، «دفتر روزنامه»، «دفتر کل»، «بدهکار»، «بستانکار»، «ترازنامه»، «گروه مالیاتی». These appear nowhere in the questionnaire.
2. **One idea per option.** Do not write «بله، با امکان X و Y» — split if there are two ideas.
3. **Parenthetical examples are allowed only when disambiguating an industry term** — e.g. «(مغازه، عمده‌فروشی، پخش)». Not when explaining a feature.
4. **Question length:** ≤ 12 words. Option length: ≤ 8 words.
5. **Second-person plural** (`شما`), polite but not archaic. Avoid `شما عزیزان` or `کاربر گرامی`.
6. **Numbers:** Farsi digits in display text and options. Latin digits only in typed input fields.
7. **Punctuation:** Persian question mark `؟`, Persian comma `،`. Never Latin `?` or `,` in Farsi copy.
8. **"BOM"** — never appear in question copy. The closest user-friendly term is «دستور ساخت» or «لیست مواد اولیه».
9. **"Sana"** — always write «سامانهٔ مودیان (سانا)» on first mention within a screen; subsequent mentions may use «مودیان».
10. **"Receivables"** — never appear. Use «حساب باز» or «طلب از مشتری».

### Known translation pitfalls

| English concept | Wrong Farsi           | Right Farsi      |
| --------------- | --------------------- | ---------------- |
| Inventory       | «اینونتوری»           | «موجودی»         |
| Point of sale   | «پوینت آف سیل»        | «صندوق فروش»     |
| Cheque          | «چک» in Latin script  | «چک» (Persian چ) |
| Fixed assets    | «دارایی ثابت» is fine | «دارایی ثابت»    |
| Multi-currency  | «چند ارزی»            | «چند ارزی»       |
| Subcontractor   | «ساب‌کانتراکتور»      | «پیمانکار جزء»   |

---

## 13. RTL rendering notes for frontend

Detail lives in File 05; these are the questionnaire-specific requirements.

- Question labels render `dir="rtl"`, `text-align: right`.
- Option cards render `dir="rtl"`, content right-aligned. The selection radio sits on the **right** edge of the card.
- Progress bar fills **right → left**.
- Back arrow points **right** (→ `بازگشت`). Forward arrow points **left** (←).
- Numeric input (phone, OTP, license key) overrides to `dir="ltr"` for typing but displays Farsi digits.
- Transitions slide **out to the left, in from the right** when advancing (forward-in-RTL means new screen enters from the right).
- Back transitions reverse the direction.

---

## 14. Changelog

| Version | Date | Change                                                                         |
| ------- | ---- | ------------------------------------------------------------------------------ |
| 0.1     | —    | Initial node set, flags, rationale table, default profile, short questionnaire |
