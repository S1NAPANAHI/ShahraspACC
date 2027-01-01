# Shahrasp — Windows Accounting Software

## Frontend, UI/UX, Desktop Architecture, Dependencies, and Product Gap Analysis

**Document type:** Product + implementation specification for an AI coding agent  
**Product:** Shahrasp (brand spelling: `Shahrasp`; confirm the final Persian wordmark before release)  
**Target platform:** Windows desktop  
**Primary language:** Persian (Farsi), right-to-left (RTL)  
**Primary market:** Iran  
**Visual direction:** Dark, restrained, premium, professional financial software  
**Currency display default:** تومان  
**Calendar display default:** هجری شمسی  
**Specification date:** 5 December 2026

---

# 1. Purpose of this document

This document is the implementation brief for building Shahrasp as a polished Windows accounting application. It describes the product's visual language, desktop shell, navigation, screens, forms, reusable components, interaction rules, Persian localization, technical dependencies, security expectations, and the product requirements that were not visible in the initial screen concepts.

The AI coding agent should use this document as the source of truth for the first implementation. It should not treat the mockup images as complete functional specifications. The mockups establish the intended visual direction; this document defines the actual application behavior.

## 1.1 Product objective

Build an approachable but capable accounting application for Iranian small businesses, shops, freelancers, service companies, and accountants. It should help users understand their financial position and perform routine bookkeeping without requiring them to understand every accounting concept.

The application should feel like a modern, dependable Iranian business tool—not a translated copy of an overseas accounting product and not a decorative finance dashboard.

## 1.2 Core product principles

1. **Clarity before decoration.** Data, amounts, statuses, and actions must be easy to scan.
2. **Persian-first.** All primary workflows, labels, dates, number presentation, documents, and navigation are designed for Persian and RTL from the start.
3. **Iran-aware.** Support تومان display, شمسی dates, local business terminology, configurable tax settings, Iranian invoice workflows, and local operational constraints.
4. **Accounting integrity.** Every posted financial transaction must have a traceable accounting effect. A pretty list of income and expenses is not a sufficient accounting system.
5. **Safe by default.** Avoid accidental deletion, silent edits to posted entries, hidden changes to financial totals, and insecure access to business records.
6. **Practical offline behavior.** The desktop application should remain useful when the internet is unavailable. External services and tax integrations must show their connection state clearly.
7. **Progressive complexity.** A small business owner should be able to complete common tasks quickly, while accountants can access journals, ledgers, filters, and detailed reports.

## 1.3 Intended users

- **Owner / business manager:** needs a quick overview, cash position, outstanding invoices, expenses, and reports.
- **Accountant / bookkeeper:** needs journals, chart of accounts, reconciliation, tax records, ledger details, and controlled corrections.
- **Cashier / sales operator:** needs to create invoices and record receipts with limited access to other financial data.
- **Purchasing / operations user:** needs to record supplier bills and expenses.
- **Read-only reviewer:** needs reports and transaction visibility without editing rights.

The first release may target a single operator and a single company, but the data model and permissions should not make future multi-user use impossible.

---

# 2. Scope and assumptions

## 2.1 First-release scope

The first useful release should include:

- Company setup and first-run onboarding
- Dashboard
- Transactions and transaction entry
- Accounts and chart of accounts
- Sales and purchase invoices
- Expenses and receipt attachments
- Contacts (customers and suppliers)
- Products and services
- Core financial reports
- Search, filters, export, and print
- Settings, backup/restore, and audit history
- Persian RTL interface and Jalali date display
- Windows installer and a stable local data store

## 2.2 Later or separately scoped capabilities

These should be designed for, but need not all be implemented in the first milestone:

- Multiple companies / branches
- Multiple users working concurrently across devices
- Cloud synchronization
- Official tax-platform submission and status tracking
- Bank statement import and reconciliation automation
- Point-of-sale integrations
- OCR extraction from receipts and invoices
- Inventory valuation and warehouse management
- Payroll and employee settlement
- Foreign-currency accounting
- Mobile companion application

## 2.3 Important product assumptions to validate

- The first release is a Windows desktop application, not a browser-only website.
- The first release can be local-first and initially single-device. If several employees must work at once, a backend service and a concurrency strategy are required; a shared SQLite file on a network drive is not an acceptable multi-user architecture.
- تومان is the default amount presentation. The application must preserve the unit and conversion explicitly, because Iranian integrations and legal/tax documents may use ریال or other prescribed units.
- Jalali is the primary display calendar. Stored dates should use an unambiguous canonical representation, not localized Persian strings.
- Tax rates, required invoice fields, legal deadlines, tax submission states, and e-invoice rules are configurable/integration-driven and must not be hardcoded from assumptions in this document.
- The final Persian spelling and wordmark for Shahrasp must be confirmed by the brand owner. Do not copy any garbled Persian text from AI-generated mockup images.

---

# 3. Brand and visual design system

## 3.1 Brand personality

Shahrasp should communicate:

- Trust and financial responsibility
- Competence without intimidation
- Calm, precision, and control
- Contemporary Iranian identity without cliché ornament
- A premium product that remains practical and readable

Avoid gaming aesthetics, neon cyberpunk, busy wallpapers, excessive gradients, glassmorphism, ornamental Persian patterns behind data, and decorative elements that reduce contrast.

## 3.2 Theme and palette

The default theme is dark mode. Use near-black charcoal surfaces rather than pure black, with warm gold as the brand accent.

Suggested starting tokens (the agent may tune them after contrast checks):

| Token               | Suggested value | Usage                                |
| ------------------- | --------------: | ------------------------------------ |
| `--app-bg`          |       `#101216` | Main application background          |
| `--sidebar-bg`      |       `#14171D` | Right navigation rail                |
| `--surface-1`       |       `#191D24` | Main cards and panels                |
| `--surface-2`       |       `#202630` | Elevated panels, menus               |
| `--surface-3`       |       `#29313D` | Hovered/selected surfaces            |
| `--border`          |       `#303844` | Dividers and card borders            |
| `--text-primary`    |       `#F2F1EE` | Main text                            |
| `--text-secondary`  |       `#A9B0BA` | Supporting labels                    |
| `--text-muted`      |       `#7E8793` | Hints and disabled metadata          |
| `--brand-gold`      |       `#D6A552` | Primary brand accent and key actions |
| `--brand-gold-soft` |       `#A77A36` | Secondary gold surfaces              |
| `--success`         |       `#35B982` | Positive/paid/received states        |
| `--danger`          |       `#E46767` | Expense/debt/error states            |
| `--warning`         |       `#E5A64A` | Due soon/pending attention           |
| `--info`            |       `#5D9CE6` | Informational states                 |

Do not use color as the only way to distinguish a status. Every status must also have a Persian text label and, where useful, an icon.

### Usage rules

- Gold is for primary actions, selected navigation, key highlights, and brand details. It should not be used for every icon or every border.
- Green indicates money received, successful completion, or positive outcomes.
- Red indicates money paid out, overdue states, failed actions, or destructive operations.
- Blue indicates neutral/informational activity.
- Amber indicates pending, due soon, or requires attention.
- Charts should use a consistent legend and accessible contrast. Avoid relying on red/green alone.

## 3.3 Typography

- Use a highly legible Persian typeface such as **Vazirmatn** or another properly licensed Persian UI font.
- Package the font locally with the application; do not depend on a remote font CDN.
- Use tabular numerals for money, balances, invoice numbers, and table columns where the font supports them.
- Establish a clear scale: page title, section title, card label, body, table body, helper text.
- Body and data labels should remain readable at common Windows scaling levels (100%, 125%, 150%).
- Avoid overly thin font weights for low-contrast dark surfaces.
- Confirm font licensing before redistribution.

## 3.4 Shape, spacing, and elevation

- Use a consistent 8-point spacing system.
- Cards: generally 10–14 px corner radius; inputs and buttons: 8–10 px.
- Use subtle borders and restrained shadows rather than strong glowing effects.
- Keep dense accounting tables compact but not cramped. Row height should remain comfortable for mouse use.
- Maintain predictable alignment across all screens.
- Avoid placing large illustrations or decorative wallpaper behind business information.

## 3.5 Iconography

Use one coherent line-icon system, preferably `lucide-react`. Icons should be familiar and paired with text in the sidebar. Do not invent multiple icon styles or use emoji as interface icons.

## 3.6 Layout direction and RTL rules

The entire application is Persian-first and RTL:

- Sidebar on the **right**.
- Page headings, form labels, breadcrumb trails, and primary actions follow RTL flow.
- Table column order should be designed for RTL. The most useful identifying columns, such as date and description, should be easy to locate from the right edge.
- Use CSS logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-end`) instead of hardcoded left/right styles wherever possible.
- Set document direction and language explicitly: `dir="rtl"` and `lang="fa"`.
- Use `dir="ltr"` only for data that must remain LTR, such as email addresses, URLs, certain identifiers, serial numbers, and technical codes.
- Mixed Persian/Latin content must be tested for punctuation and digit-order problems.
- Do not reverse logos, charts, QR codes, or icons whose meaning is direction-independent.
- Be deliberate with arrows: navigation direction should match RTL reading flow, but icons representing transfer direction or mathematical increase/decrease should retain their meaning.

## 3.7 Responsive behavior inside a desktop window

This is a Windows desktop product, but users may resize the window or use small displays:

- Recommended minimum window size: 1180 × 720 logical pixels.
- Target comfortable working size: 1440 × 900 or larger.
- At narrower widths, collapse the right sidebar to an icon rail and allow tables to scroll horizontally or switch to condensed row details.
- Do not shrink every column until values become unreadable.
- Dialogs should fit within the current work area and support scrolling.
- Respect Windows display scaling and high-DPI screens.

---

# 4. Desktop application shell

## 4.1 Main window structure

The application shell consists of:

1. **Right sidebar:** brand, main navigation, selected state, support link, and user/company footer.
2. **Top bar:** global search, notification center, current date, company selector (when multi-company exists), user menu, and optional sync/connection indicator.
3. **Main workspace:** page title, contextual description, page actions, filters, content, and optional detail drawer.
4. **Global overlays:** command palette, modal dialogs, toast notifications, confirmation prompts, and keyboard-shortcut help.

## 4.2 Sidebar navigation

Recommended menu order:

1. داشبورد — Dashboard
2. تراکنش‌ها — Transactions
3. فاکتورها — Invoices
4. هزینه‌ها — Expenses
5. مخاطبین — Contacts
6. کالا و خدمات — Products & Services
7. حساب‌ها — Accounts
8. سرفصل‌های حسابداری — Chart of Accounts
9. گزارش‌ها — Reports
10. تنظیمات — Settings

The user should not see every advanced menu item if their role does not permit access. Do not hide access errors behind blank screens; explain why a section is unavailable.

### Sidebar interaction

- Selected section has a subtle gold background and a slim gold indicator on the outer edge.
- Each menu item has an icon and Persian label.
- Sidebar can collapse to icon-only mode.
- Hover states must be subtle and consistent.
- The footer contains the current user, role, active company, and support entry.
- If the account is offline or unsynchronized, show a clear, non-alarming status indicator.

## 4.3 Top bar

Include:

- Global search input with shortcut hint (`Ctrl+K` or `Ctrl+F`, choose one consistently).
- Notification bell with unread count.
- Current date in Jalali format.
- User menu with profile, lock screen, and sign out/exit options.
- Company/workspace selector if multiple companies are supported.
- Sync state (for later cloud sync): همگام‌سازی شد / در انتظار همگام‌سازی / بدون اتصال.

## 4.4 Global search and command palette

Search should be able to find:

- Invoice number
- Contact name and phone number
- Transaction description and reference
- Product/service name or SKU
- Expense title
- Account name/code

Results should be grouped by entity type, show a useful subtitle, and open the relevant detail view. Provide keyboard navigation and a clear empty state.

A command palette may expose quick tasks such as «ثبت تراکنش جدید», «صدور فاکتور», «ثبت هزینه», and «افزودن مخاطب».

## 4.5 Notification center

Notifications may include:

- Invoice approaching due date
- Overdue receivable/payable
- Expense awaiting approval
- Failed or pending tax submission (only if integration exists)
- Backup reminder or failed backup
- Sync conflict or unresolved synchronization

Every notification must link to the relevant record. Support mark-as-read and clear-all actions. Avoid generating duplicate notifications for the same event.

---

# 5. Screen-by-screen specification

## 5.1 First launch and company setup

This screen was not part of the initial mockup sequence, but it is essential.

### Purpose

Create the company workspace and establish the settings required before financial records are entered.

### Steps

1. Welcome screen and brand identity.
2. Create company/workspace.
3. Enter business name, legal name (if applicable), business type, contact details, and address.
4. Enter tax identifiers only where relevant and securely store them.
5. Choose the default display currency (تومان) and canonical currency/unit handling.
6. Choose Jalali as the primary display calendar.
7. Set the financial year start date and first accounting period.
8. Choose a starter chart of accounts template appropriate to the business type.
9. Add opening balances, or skip and complete later with a guided checklist.
10. Create the first user and assign an owner/admin role.
11. Show a setup-complete checklist and take the user to the dashboard.

### UX requirements

- Explain accounting terms in plain Persian.
- Never force a user to enter advanced tax details before they can explore the product, unless those fields are necessary for the chosen workflow.
- Make optional steps visibly optional.
- Provide save-and-resume behavior.
- Validate required fields inline and show exactly what needs correction.
- Do not create sample financial totals that could be mistaken for real records. Demo data must be explicitly labelled.

## 5.2 Dashboard — داشبورد

### Purpose

Give the owner a trustworthy overview of business performance and shortcuts to frequent actions.

### Layout

- Page heading: «داشبورد» or a short welcome heading.
- Date-range selector with common presets: امروز، این هفته، این ماه، سه ماه اخیر، سال مالی، بازه دلخواه.
- Four KPI cards:
  - مانده حساب‌ها / Cash and bank balance
  - درآمد / Total income
  - هزینه‌ها / Total expenses
  - سود خالص / Net profit (with a definition/tooltip)
- Main chart: income and expense comparison over time.
- Recent transactions list.
- Outstanding invoices / receivables summary.
- Upcoming due items and reminders.
- Expense category breakdown.
- Quick actions panel.

### Quick actions

- ثبت تراکنش
- صدور فاکتور
- ثبت هزینه
- افزودن مخاطب
- مشاهده گزارش‌ها

### KPI behavior

- Each KPI shows its date range and comparison baseline.
- Clicking a KPI opens a filtered view or corresponding report.
- Trends should use explicit labels such as «۱۲٪ بیشتر از دوره قبل»; do not rely on arrow color alone.
- Net profit must be calculated from posted accounting records, not simply from all records in a draft state.

### Dashboard chart

- Selectable daily/weekly/monthly grouping where appropriate.
- Legend for درآمد and هزینه.
- Tooltips with exact date and amount.
- Clear empty state when no posted transactions exist.
- No misleading trend line if the selected period has too few data points.

### Recent activity

Show date, description, linked contact/account, amount, and transaction state. Clicking a row opens the transaction detail drawer.

### Empty state

If a new company has no data, show a helpful setup state and clear actions, not zeroed-out decorative charts.

## 5.3 Transactions — تراکنش‌ها

### Purpose

Provide a searchable register of money movements and a fast way to enter, inspect, correct, and link them to accounting records.

### Screen layout

- Page title and description.
- Primary action: «ثبت تراکنش جدید».
- Summary cards: total received, total paid, net movement, number of transactions (all scoped to selected period).
- Tabs or filters: همه، دریافتی‌ها، پرداختی‌ها، انتقال بین حساب‌ها.
- Filters: date range, account, category, type, status, contact, amount range.
- Search within transaction records.
- Transaction table with pagination, sort, column visibility, and export.

### Table columns

- تاریخ
- شرح
- طرف حساب
- حساب مبدأ/مقصد (or account)
- نوع تراکنش
- مبلغ
- وضعیت
- عملیات

### Transaction types

- Receipt / دریافت
- Payment / پرداخت
- Transfer / انتقال بین حساب‌ها
- Opening balance / مانده افتتاحیه
- Adjustment / اصلاحیه (restricted to authorized roles)

### Create/edit transaction form

Fields:

- Transaction type
- Transaction date (Jalali picker)
- Amount with unit explicitly visible
- From/to account (conditional on transaction type)
- Contact (optional or required based on transaction type)
- Category/accounting classification
- Description / memo
- Reference number
- Payment method: نقدی، کارت‌خوان، انتقال بانکی، چک، سایر
- Attachment(s): receipt, bank slip, supporting file
- Status: draft, posted, voided (labels may be translated for user clarity)

### Form behavior

- Amount is formatted while typing but stored canonically.
- A transfer requires different source and destination accounts.
- The form shows the accounting effect before posting when appropriate.
- Draft entries can be edited. Posted entries should not be silently overwritten; use reversal/correction flows with an audit trail.
- Prevent duplicate submission on double-click.
- Warn when a transaction appears to duplicate an existing date/amount/reference.

### Detail drawer

Show full transaction metadata, linked invoice/expense, journal impact, attachments, activity history, and available actions according to permissions.

## 5.4 Invoices — فاکتورها

### Purpose

Create and manage sales and purchase documents, track their settlement, and retain a printable record.

### Invoice list

- Summary cards: total issued, paid, unpaid, overdue.
- Tabs/filters: فروش، خرید، پیش‌فاکتور، همه.
- Filters: date, contact, status, invoice type, tax state, amount.
- Actions: create, duplicate, export, print, archive (where allowed).

### Invoice statuses

- پیش‌نویس
- صادرشده
- در انتظار پرداخت
- پرداخت‌شده
- پرداخت جزئی
- سررسید گذشته
- لغوشده / ابطال‌شده (with appropriate accounting reversal)
- وضعیت ارسال مالیاتی (separate status if integration exists)

### Create invoice flow

Use a structured editor, not a cramped modal. It may be a full page or a large side-by-side workspace.

Sections:

1. Invoice type (sales/purchase; standard/proforma/credit note if supported).
2. Invoice number (generated from configurable numbering rule; manual override permission-gated).
3. Issue date and due date.
4. Customer/supplier selector with create-new shortcut.
5. Seller/company details.
6. Line items grid:
   - Product/service
   - Description
   - Quantity
   - Unit
   - Unit price
   - Discount
   - Tax category/rate (configurable)
   - Line total
7. Document-level discount or adjustments.
8. Tax summary.
9. Shipping/other fees if supported.
10. Final amount in toman (with explicit currency/unit label).
11. Notes and payment terms.
12. Attachments.

### Invoice preview

- Professional printable document, not a screenshot of the editor.
- Persian labels and RTL layout.
- Clearly separated seller and buyer information.
- Invoice number, dates, item rows, quantities, unit prices, discounts, tax summary, total in words if required, payment information, notes, and signatures/stamps area where configured.
- Support A4 and printer-safe margins.
- Preview must use the same authoritative invoice data as the saved record.
- PDF export and print should preserve Persian font shaping and table layout.

### Invoice detail page

Show:

- Invoice summary and status timeline
- Customer/supplier details
- Items and calculations
- Payment allocations and remaining balance
- Related receipts/payments
- Attachments
- Print/export/share actions
- Tax submission details if the integration is enabled
- Audit/activity history

### Payment allocation

A receipt may be allocated to one invoice or split across several invoices. Partial payments must update the remaining balance without rewriting the original invoice amount.

### Critical distinction

An invoice being printed or exported does not automatically mean it has been submitted to the official Iranian tax system. Keep document status and tax-submission status separate.

## 5.5 Expenses — هزینه‌ها

### Purpose

Record operating expenses and supplier-related outflows, classify them, attach evidence, and track payment status.

### Summary cards

- Total expenses in selected period
- Operating expenses
- Tax/fees (where applicable)
- Unpaid/awaiting expenses

### Expense categories

Starter categories can include:

- اجاره
- حقوق و دستمزد
- قبوض و خدمات
- خرید کالا و مواد اولیه
- حمل‌ونقل
- بازاریابی و تبلیغات
- تجهیزات و تعمیرات
- نرم‌افزار و اشتراک‌ها
- مالیات و عوارض
- سایر

Categories must be editable and mapped to chart-of-account codes. Do not hardcode the category list as the accounting chart.

### Expense form

- Expense date
- Title/description
- Category/account
- Payee/vendor
- Amount and currency unit
- Payment account/method
- Paid/unpaid state
- Due date if unpaid
- Reference number
- Receipt attachment
- Notes
- Recurrence settings (optional)

### Receipt attachment experience

- Add via file picker, drag/drop, or scan/camera only if a supported capture device exists.
- Preview attachment before saving.
- Allow multiple attachments.
- OCR may suggest vendor, date, and amount in a later milestone, but the user must confirm extracted values before posting.
- Original image/PDF must be preserved; extracted text must not replace the source.

### Recurring expenses

Support weekly/monthly/yearly schedules, next run date, end date, and pause/resume. A generated recurring item should begin as a draft or follow a clearly configured auto-post rule; it should not silently post money without user consent.

## 5.6 Contacts — مخاطبین

### Purpose

Maintain customers, suppliers, service providers, and other counterparties in one place.

### Contact list

- Search by name, phone, company, national/economic identifier where applicable, or contact code.
- Filters: customer, supplier, both, active/archived, balance state.
- Columns: name, type, phone, open balance, last activity, status.
- Bulk import via a validated CSV/Excel template.

### Contact form

- Contact type: customer, supplier, both, other.
- Person/company name.
- Contact person.
- Phone/mobile.
- Email (LTR input).
- Address.
- Postal code.
- Business/national identifiers when required.
- Opening balance and whether receivable/payable.
- Notes and tags.

### Contact detail

Tabs:

- Overview
- Invoices
- Transactions
- Statement of account
- Attachments
- Notes/activity

Show amount due and amount owed separately. Do not combine receivables and payables into one ambiguous balance.

## 5.7 Products and services — کالا و خدمات

### Purpose

Maintain the items used on invoices and optionally track stock.

### Product/service list

- Name
- SKU/code
- Type: کالا or خدمت
- Unit
- Sale price
- Purchase/cost price (permission-restricted if necessary)
- Tax category
- Stock quantity (only when inventory is enabled)
- Active/inactive state

### Product/service form

- Name and internal code
- Type and unit
- Description
- Default sale price
- Default purchase price/cost
- Tax category/rate mapping
- Category
- Barcode (optional)
- Inventory tracking toggle
- Reorder threshold (if inventory enabled)

### Inventory gap

If inventory tracking is included, define stock locations, stock movements, purchase receipts, sales issues, returns, adjustments, costing method, negative-stock policy, and inventory valuation reports. Do not display a stock number without a consistent movement ledger.

## 5.8 Accounts — حساب‌ها

This screen was missing from the original visual sequence and is essential.

### Purpose

Manage cash, bank, card, and other financial accounts used by transactions.

### Account types

- صندوق نقدی
- حساب بانکی
- کارت‌خوان / درگاه (where supported)
- تنخواه
- سایر حساب‌های مالی

### Screen content

- Account cards/list with current balance.
- Account number/IBAN masked appropriately.
- Opening balance.
- Transaction history.
- Reconciliation status.
- Transfer between accounts.

### Account detail

Show opening balance, current posted balance, pending/draft amount if applicable, period movement, linked transactions, and audit history.

### Bank reconciliation (later milestone)

Allow importing statements, matching transactions, marking matched/unmatched entries, creating missing transactions, and retaining reconciliation history. Never auto-match uncertain records without review.

## 5.9 Chart of accounts — سرفصل‌های حسابداری

This is a core accounting feature, not an optional decorative settings page.

### Purpose

Provide the account structure that supports journal entries and financial statements.

### Features

- Hierarchical account tree.
- Account code and account name.
- Account class: assets, liabilities, equity, revenue, expenses.
- Parent account.
- Active/inactive state.
- Opening balance.
- System/locked accounts where applicable.
- Search and account-code filtering.

### UX

- Basic users should not need to understand the full tree to record a normal transaction.
- Accountants must be able to inspect the full hierarchy and ledger.
- Prevent deleting accounts that have posted entries; allow deactivation or controlled migration.
- Account type and normal balance rules must be enforced by the accounting domain layer.

## 5.10 Reports — گزارش‌ها

### Purpose

Provide trustworthy financial statements and operational summaries.

### Report navigation

- صورت سود و زیان
- ترازنامه
- جریان وجوه نقد
- تراز آزمایشی
- دفتر کل
- دفتر روزنامه
- گردش حساب
- گزارش فروش
- گزارش هزینه‌ها
- حساب‌های دریافتنی و پرداختنی
- گزارش سررسید مطالبات و بدهی‌ها
- گزارش مالیاتی (only according to configured rules/data)
- گزارش موجودی کالا (if inventory is enabled)

### Shared report controls

- Date range (Jalali)
- Comparison period
- Account/contact/category filters
- Cash vs accrual basis where relevant and supported
- Grouping (day/week/month/quarter/year)
- Export PDF/Excel
- Print
- Drill-down from totals to source transactions/journal entries

### Report UX rules

- Every report must state the period and basis used.
- Include «آخرین به‌روزرسانی» or generated-at metadata.
- Totals must reconcile with ledger data.
- If data is incomplete or a report is not supported, explain this explicitly; do not display fabricated totals.
- For a financial statement, provide a plain-language explanation or tooltip for unfamiliar terms.

### Key reports

**Profit and Loss:** revenue, cost of sales (if configured), gross profit, operating expenses, other income/expenses, net profit.  
**Balance Sheet:** assets, liabilities, equity, with balanced total.  
**Cash Flow:** operating, investing, and financing cash movements if the accounting model supports them.  
**Trial Balance:** debit and credit totals, with difference warning if unbalanced.  
**Accounts Receivable/Payable Aging:** outstanding balances grouped by days overdue.  
**General Ledger:** journal lines for a selected account with opening and closing balance.

## 5.11 Settings — تنظیمات

Settings should use a left sub-navigation within the content area (not a second permanent global sidebar).

### Sections

1. اطلاعات کسب‌وکار
2. کاربران و دسترسی‌ها
3. سال مالی و دوره‌ها
4. واحد پول و نمایش اعداد
5. تقویم و منطقه زمانی
6. قالب شماره‌گذاری اسناد
7. مالیات و عوارض
8. روش‌های پرداخت
9. دسته‌بندی‌ها
10. سرفصل‌های حسابداری
11. قالب فاکتور و چاپ
12. اعلان‌ها
13. پشتیبان‌گیری و بازیابی
14. امنیت و قفل برنامه
15. همگام‌سازی و اتصال‌ها (when available)
16. درباره شاهراسپ و به‌روزرسانی‌ها

### Settings UX

- Clearly indicate which changes affect existing records and which affect future records only.
- Require confirmation for high-impact changes.
- Do not allow the user to change historical posted amounts by merely changing a display setting.
- Keep secrets and credentials out of ordinary text fields and application logs.

## 5.12 Users and roles — کاربران و دسترسی‌ها

This may be hidden in a single-user MVP, but should be anticipated.

Suggested roles:

- مالک / مدیر کل
- حسابدار
- فروشنده
- مسئول خرید
- مشاهده‌گر

Permissions should be granular by capability: view, create, edit draft, post, reverse, export, delete attachment, manage settings, manage users, view cost data, view sensitive identifiers.

A user must not gain access to sensitive functions simply because a button is hidden in the UI. Enforce permissions in the domain/service layer too.

## 5.13 Audit history — تاریخچه فعالیت

Record who did what, when, and to which record. Important events include create, edit, post, reverse, void, export, permission change, backup restore, and tax submission attempt.

- Posted financial records should have immutable history.
- Show old and new values for material edits where appropriate.
- Do not expose secrets or full sensitive identifiers in the audit screen.
- Audit records should not be editable by normal users.

## 5.14 Backup and restore — پشتیبان‌گیری و بازیابی

### Backup screen

- Last successful backup date/time.
- Backup location.
- Manual backup action.
- Automatic backup schedule.
- Backup history and file size.
- Export a portable encrypted backup.

### Restore flow

- Explain that restore replaces or imports data.
- Require explicit confirmation and a pre-restore backup.
- Validate backup integrity/version before restore.
- Show success/failure clearly.

A desktop accounting application without a reliable restore path is not production-ready.

## 5.15 Help and support — راهنما و پشتیبانی

- Searchable Persian help content.
- Short explanations of accounting terms.
- Contact/support details configured by the business/operator.
- Version number and diagnostic export (with personal data redacted by default).
- In-app keyboard shortcut list.

---

# 6. Shared components and behavior

Build reusable components before duplicating screen markup.

## 6.1 Navigation and layout components

- `AppShell`
- `Sidebar`
- `SidebarItem`
- `TopBar`
- `PageHeader`
- `Breadcrumbs`
- `ContentContainer`
- `SettingsSubnav`
- `DetailDrawer`
- `ModalDialog`
- `CommandPalette`
- `NotificationPopover`

## 6.2 Data display components

- `KpiCard`
- `MoneyText`
- `DateText`
- `StatusBadge`
- `DataTable`
- `TableToolbar`
- `FilterBar`
- `Pagination`
- `EmptyState`
- `LoadingSkeleton`
- `ErrorState`
- `ChartCard`
- `Legend`
- `Timeline`
- `AttachmentList`
- `AuditTrail`

## 6.3 Form components

- `PersianTextInput`
- `MoneyInput`
- `JalaliDatePicker`
- `AccountSelect`
- `ContactSelect`
- `ProductSelect`
- `CategorySelect`
- `StatusSelect`
- `PhoneInput`
- `FileUpload`
- `FormSection`
- `FormActions`
- `InlineValidationMessage`

All inputs should have clear labels, helpful examples where needed, inline validation, keyboard focus, and consistent disabled/loading states.

## 6.4 Money input and display

- Show the unit next to the amount: تومان or ریال.
- Group digits for readability.
- Accept Persian and Latin digits, and normalize them internally.
- Do not accept ambiguous separators or silently change the amount.
- Provide a clear display preference for Persian versus Latin digits.
- Keep monetary values right-aligned in RTL tables, with tabular numerals.
- Distinguish debit/credit or inflow/outflow with both label and sign/color.
- Never use JavaScript floating-point arithmetic for authoritative financial calculations.

## 6.5 Date input and display

- Jalali date picker and readable Persian date presentation by default.
- Persist dates in canonical ISO format or a clearly defined date-only representation.
- Distinguish date-only values from timestamps.
- Store timestamps consistently (UTC) and display them in the configured business timezone.
- Default Iran timezone should be configurable as `Asia/Tehran`; do not assume the computer's timezone is always the business timezone.
- Handle leap years and month boundaries correctly.

## 6.6 Tables

Every major list screen should support:

- Search
- Column sorting
- Filters
- Pagination
- Row selection where bulk actions are safe
- Export of filtered results
- Clear filter state
- Useful empty state
- Loading and error states
- Keyboard navigation where practical

For high-volume tables, use server/main-process pagination and filtering rather than loading every record into the renderer.

## 6.7 Dialogs and destructive actions

- Use dialogs for short confirmations and focused tasks, not enormous multi-step forms.
- Use full pages or large drawers for invoices and complex records.
- Destructive actions must identify the record and consequence.
- Prefer archive, void, reverse, or deactivate over permanent deletion for posted financial records.
- Require confirmation for permanent attachment deletion and restore operations.

## 6.8 Toasts and feedback

Use concise Persian messages:

- موفقانه ذخیره شد
- تراکنش ثبت شد
- اطلاعات با خطا مواجه شد
- اتصال برقرار نیست
- پشتیبان‌گیری انجام شد

A toast is not enough for important errors. Field validation and persistent error states should explain how to recover.

---

# 7. Persian and Iran-specific behavior

## 7.1 Language

- Persian is the default and complete interface language.
- Use consistent modern terminology, not a mixture of formal, colloquial, and machine-translated text.
- Keep technical codes, IBANs, emails, URLs, and tax identifiers LTR where necessary.
- Provide a centralized translation dictionary rather than hardcoding labels in components.
- English can be added later as a second language; do not mix it into the default experience without need.

## 7.2 Currency model

This is a critical design decision.

- The default user-facing display should be تومان.
- The data model must store the currency code and unit explicitly; never store an amount whose unit can only be inferred from a label or user setting.
- Avoid floating-point storage for money. Use integer minor units or decimal strings with an exact decimal arithmetic library.
- Define one canonical internal policy for IRR/Rial and toman conversion. If storing rial as the canonical integer amount, perform the 10:1 rial-to-toman conversion in one centralized currency service and show the unit explicitly in forms and documents.
- Keep external integration payload units separate from display units.
- Support future multi-currency records only after exchange-rate, revaluation, and realized/unrealized gain/loss rules are specified.

## 7.3 Calendar and time

- Default display: Persian Jalali calendar.
- Backend/database storage: canonical Gregorian/ISO date or timestamp.
- Build one shared date adapter and test it thoroughly; do not allow each screen to implement its own conversion.
- Add fiscal-year start configuration. Do not assume the accounting year always begins on the first day of Farvardin for every organization.
- Display timezone and date range context in reports.

## 7.4 Tax and electronic invoices

The app should be designed to support Iranian tax workflows, but legal compliance must not be claimed until the actual integration and current requirements are validated.

- Keep ordinary invoice creation separate from official electronic invoice submission.
- Store required identifiers and submission metadata only when applicable.
- Model submission lifecycle separately: not submitted, queued, submitted, accepted, rejected, needs correction, unknown/timeout.
- Preserve the original invoice, the submitted payload, response identifiers, timestamps, and error messages.
- Do not show “submitted” merely because a PDF was generated or the invoice was saved locally.
- Tax rates, exemption categories, mandatory fields, invoice types, and identifiers must be versioned/configurable based on current authoritative specifications.
- Any integration with سامانه مؤدیان must be validated against current National Tax Administration rules and approved integration/provider documentation before release. The legal framework for the taxpayer system and electronic invoices is described in the [Law on the Store Terminals and Taxpayer System](https://law-ir.ir/law/cat/1769/); this is a starting point for legal research, not a substitute for checking current amendments, technical specifications, circulars, and operational rules.

## 7.5 Local payment methods

Allow the user to configure payment methods such as:

- نقدی
- کارت‌خوان
- انتقال بانکی
- چک
- درگاه پرداخت
- سایر

Do not imply direct bank or payment-gateway connectivity until a real supported integration is implemented.

## 7.6 Local data constraints

Assume some users may have unstable internet access. Core local record creation, viewing, and reporting should work offline. Features requiring a remote tax service, cloud backup, or external provider should clearly show connectivity and retry states.

---

# 8. Accounting correctness requirements that affect the UI

Although this document focuses on front-end and UX, accounting correctness shapes the screens and cannot be left to visual implementation alone.

## 8.1 Double-entry ledger

A real accounting system must ultimately represent posted financial events as balanced journal entries.

- Each posted journal entry must balance: total debit equals total credit.
- Each journal line references an account.
- Each posted record has a source document/transaction and an audit trail.
- Drafts do not affect posted financial statements unless the report explicitly includes drafts.
- Corrections to posted entries should use reversal/correction entries rather than silent mutation.

The UI should hide accounting complexity from routine users while allowing accountants to inspect the journal impact.

## 8.2 Posting states

Use clear states in the domain model and UI:

- Draft
- Pending approval (if approvals are enabled)
- Posted
- Reversed/voided

Do not treat “paid” and “posted” as synonyms. An invoice may be posted but unpaid; a payment may be recorded and posted while partially settling an invoice.

## 8.3 Invoice and payment separation

- Invoice total is not the same as amount received.
- Payments can be partial.
- One payment can be allocated across several invoices.
- One invoice can be paid by several payments.
- Remaining balance must be derived from invoice total and valid allocations.
- Refunds and credit notes require their own traceable records.

## 8.4 Period closing

Include a future workflow for closing accounting periods:

- Review unposted drafts
- Review unreconciled accounts
- Review overdue and unusual transactions
- Run trial balance
- Close/lock period
- Restrict changes to closed periods to authorized users and controlled adjustment processes

---

# 9. Recommended technology stack and dependencies

This is the recommended stack for a Windows-first desktop product. It is intentionally conventional and well-supported. The agent should verify current stable versions at implementation time and commit a lockfile.

## 9.1 Desktop runtime

| Dependency        | Role                                  |           Required? | Notes                                                                           |
| ----------------- | ------------------------------------- | ------------------: | ------------------------------------------------------------------------------- |
| Electron          | Windows desktop shell and native APIs |                 Yes | Good fit for a React/TypeScript desktop product. Use a current stable release.  |
| Vite              | Renderer development/build tooling    |                 Yes | Fast React development and production bundling.                                 |
| electron-builder  | Windows installer packaging           |                 Yes | Use NSIS `.exe` installer for initial distribution.                             |
| electron-updater  | Desktop update delivery               | Later / recommended | Add signed, versioned update releases after distribution infrastructure exists. |
| TypeScript        | Type safety across app layers         |                 Yes | Use strict mode.                                                                |
| React + React DOM | UI framework                          |                 Yes | Component-based screen architecture.                                            |

### Electron security configuration

The Electron app must:

- Set `contextIsolation: true`.
- Set `nodeIntegration: false` in renderer windows.
- Enable renderer sandboxing where compatible with the chosen architecture.
- Expose only narrowly scoped APIs through a preload script and `contextBridge`.
- Validate every IPC request and the sender before accessing data or native functionality.
- Use a restrictive Content Security Policy.
- Restrict navigation and new-window creation.
- Never expose arbitrary filesystem or shell execution to the renderer.
- Keep database credentials/secrets and file-system access out of renderer code.

Follow the [official Electron security checklist](https://www.electronjs.org/docs/latest/tutorial/security) and [context isolation guide](https://www.electronjs.org/docs/latest/tutorial/context-isolation/).

## 9.2 UI and styling

| Dependency                      | Role                              |   Required? | Notes                                                              |
| ------------------------------- | --------------------------------- | ----------: | ------------------------------------------------------------------ |
| Tailwind CSS                    | Utility styling and design tokens | Recommended | Use a consistent token system; do not scatter arbitrary colors.    |
| shadcn/ui + Radix UI primitives | Accessible base components        | Recommended | Use as a starting point, then create Shahrasp-specific components. |
| lucide-react                    | Icons                             | Recommended | Keep one icon language.                                            |
| clsx                            | Conditional class composition     | Recommended | Small utility.                                                     |
| tailwind-merge                  | Merge Tailwind classes safely     | Recommended | Often used with `clsx`.                                            |
| class-variance-authority        | Component variants                |    Optional | Useful for buttons, badges, and inputs.                            |
| Vazirmatn font files            | Persian typography                |    Required | Package locally; verify license and rendering.                     |

Do not install multiple competing component libraries (for example, Material UI plus shadcn plus Ant Design) without a strong reason. Pick one visual foundation and build a coherent design system.

## 9.3 Routing and state

| Dependency            | Role                                   |   Required? | Notes                                                                                |
| --------------------- | -------------------------------------- | ----------: | ------------------------------------------------------------------------------------ |
| react-router-dom      | Client-side screen routing             | Recommended | Use nested routes for the app shell and detail pages.                                |
| Zustand               | Lightweight UI state                   | Recommended | Use for sidebar state, filters, selected company, and temporary UI state.            |
| @tanstack/react-query | Async data cache and request lifecycle | Recommended | Useful even for IPC-backed data services; manage loading, error, cache invalidation. |
| @tanstack/react-table | Complex tables                         | Recommended | Headless table engine; implement RTL styles and toolbar yourself.                    |

Do not keep authoritative accounting records only in React state or local storage. The database/service layer is the source of truth.

## 9.4 Forms and validation

| Dependency          | Role                                               |   Required? | Notes                                                    |
| ------------------- | -------------------------------------------------- | ----------: | -------------------------------------------------------- |
| react-hook-form     | Form state and performance                         | Recommended | Suitable for large invoice forms and dynamic line items. |
| zod                 | Runtime schema validation and TypeScript inference | Recommended | Validate both UI input and IPC payloads.                 |
| @hookform/resolvers | Connect React Hook Form to Zod                     | Recommended | Use `zodResolver`.                                       |

Official React Hook Form documentation describes resolver-based schema validation and Zod integration: [React Hook Form](https://react-hook-form.com/docs/useform) and [integrations](https://react-hook-form.com/integrations).

## 9.5 Persian date, number, and currency handling

| Dependency              | Role                               |   Required? | Notes                                                                                                                     |
| ----------------------- | ---------------------------------- | ----------: | ------------------------------------------------------------------------------------------------------------------------- |
| dayjs                   | Date utilities                     | Recommended | Keep date logic behind a shared adapter.                                                                                  |
| jalaliday               | Jalali calendar support for Day.js | Recommended | Use for Jalali/Gregorian calendar operations and formatting; verify behavior around leap years.                           |
| react-multi-date-picker | Persian/Jalali date-picker UI      |    Optional | Can be used for calendar UI if it passes RTL and keyboard tests; otherwise build a picker around the shared date adapter. |
| react-number-format     | Formatted numeric input            | Recommended | Useful for amounts; wrap it in a Shahrasp `MoneyInput`.                                                                   |
| decimal.js              | Exact decimal arithmetic           | Recommended | Use where decimal precision is required; never use floating point for authoritative money calculations.                   |

Jalaliday describes itself as a Persian Jalali-calendar plugin for Day.js: [Jalaliday project](https://github.com/alibaba-aero/jalaliday). The agent must create centralized date and currency services and avoid date conversions scattered across components.

## 9.6 Charts, documents, and files

| Dependency                        | Role                        |   Required? | Notes                                                                |
| --------------------------------- | --------------------------- | ----------: | -------------------------------------------------------------------- |
| Recharts                          | Dashboard and report charts | Recommended | Use accessible labels, tooltips, and responsive containers.          |
| ExcelJS                           | Excel import/export         | Recommended | Use for formatted `.xlsx` exports and templates.                     |
| Papa Parse                        | CSV import/export           |    Optional | Useful for simpler CSV workflows.                                    |
| qrcode                            | QR code generation          |    Optional | Only if a real invoice identifier/payment/share use case is defined. |
| Electron `webContents.printToPDF` | PDF generation              | Recommended | Render a dedicated print template and verify Persian font shaping.   |
| native file dialogs via Electron  | File open/save              |    Required | Access only through narrow preload/IPC methods.                      |

Do not render PDFs by taking screenshots of the UI. Invoice print templates should use print-specific HTML/CSS and be tested with Persian text, long item descriptions, multiple pages, and A4 margins.

## 9.7 Local database and data layer

| Dependency     | Role                      |                       Required? | Notes                                                                   |
| -------------- | ------------------------- | ------------------------------: | ----------------------------------------------------------------------- |
| SQLite         | Local relational database | Recommended for local-first MVP | Suitable for a single-device first release.                             |
| better-sqlite3 | SQLite driver             |              Recommended option | Native module; rebuild against the Electron version and test packaging. |
| Drizzle ORM    | Typed schema and queries  |                     Recommended | Keep migrations under version control.                                  |
| drizzle-kit    | Schema migration tooling  |                     Recommended | Use a migration process, not ad-hoc schema changes.                     |

Drizzle documents SQLite support for `better-sqlite3`, `node:sqlite`, and libSQL: [Drizzle SQLite setup](https://orm.drizzle.team/docs/get-started/sqlite-new). Choose one driver and verify Windows/Electron packaging early.

### Database architecture rule

Renderer components must not query SQLite directly. Use:

`React UI → typed frontend service → preload API → validated IPC → main-process service/domain layer → repository/Drizzle → SQLite`

For a future multi-user/cloud product, add a real backend and PostgreSQL. Do not place a SQLite database file on a shared network folder and call it multi-user synchronization.

## 9.8 Testing and code quality

| Dependency                  | Role                             |   Required? | Notes                                                      |
| --------------------------- | -------------------------------- | ----------: | ---------------------------------------------------------- |
| Vitest                      | Unit/component test runner       | Recommended | Test domain utilities and components.                      |
| React Testing Library       | Component behavior tests         | Recommended | Test what users see and do.                                |
| @testing-library/user-event | Realistic interaction simulation | Recommended | Use for keyboard and form tests.                           |
| Playwright                  | End-to-end tests                 | Recommended | Test the packaged-like Electron workflow.                  |
| axe-core                    | Accessibility checks             | Recommended | Run automated checks, then perform manual keyboard review. |
| ESLint                      | Static linting                   |    Required | Use React/TypeScript rules.                                |
| Prettier                    | Consistent formatting            | Recommended | Use one repository-wide configuration.                     |
| MSW                         | Mock service layer for tests     |    Optional | Useful if the app later uses remote APIs.                  |

## 9.9 Optional later dependencies

- `tesseract.js` or a trusted OCR service for receipt extraction (do not include in the first MVP unless there is a tested need).
- Sentry or a comparable crash/error reporting service, with careful redaction of financial data.
- `electron-log` for local diagnostics; never write credentials or complete sensitive records to logs.
- `electron-updater` once the app has a signed release and update hosting process.
- A backend framework and PostgreSQL once multi-user/cloud sync is part of the approved scope.

## 9.10 Avoid these implementation choices

- Do not use `localStorage` as the accounting database.
- Do not use floating-point numbers for money.
- Do not place database access directly in the renderer.
- Do not use a remote Google font CDN for the core Persian UI font.
- Do not mix several UI component libraries.
- Do not hardcode tax rates or legal status logic.
- Do not use fake static chart values in production screens.
- Do not copy text directly from generated mockup images; generated Farsi text can be inaccurate.
- Do not use unmaintained Electron starter templates without checking their Electron version and security model.

---

# 10. Suggested project structure

A clear structure will help an AI agent avoid mixing UI, domain rules, persistence, and native desktop APIs.

```text
shahrasp/
├─ electron/
│  ├─ main/
│  │  ├─ index.ts
│  │  ├─ windows/
│  │  ├─ ipc/
│  │  ├─ services/
│  │  └─ security/
│  ├─ preload/
│  │  └─ index.ts
│  └─ database/
│     ├─ schema/
│     ├─ migrations/
│     ├─ repositories/
│     └─ connection.ts
├─ src/
│  ├─ app/
│  │  ├─ router/
│  │  ├─ providers/
│  │  └─ layout/
│  ├─ components/
│  │  ├─ ui/
│  │  ├─ forms/
│  │  ├─ tables/
│  │  └─ finance/
│  ├─ features/
│  │  ├─ onboarding/
│  │  ├─ dashboard/
│  │  ├─ transactions/
│  │  ├─ invoices/
│  │  ├─ expenses/
│  │  ├─ contacts/
│  │  ├─ products/
│  │  ├─ accounts/
│  │  ├─ chart-of-accounts/
│  │  ├─ reports/
│  │  ├─ settings/
│  │  ├─ audit/
│  │  └─ backups/
│  ├─ domain/
│  │  ├─ money/
│  │  ├─ dates/
│  │  ├─ accounting/
│  │  └─ validation/
│  ├─ services/
│  │  ├─ ipc-client/
│  │  └─ queries/
│  ├─ i18n/
│  ├─ styles/
│  └─ assets/
├─ shared/
│  ├─ contracts/
│  ├─ schemas/
│  └─ types/
├─ tests/
│  ├─ unit/
│  ├─ component/
│  └─ e2e/
├─ scripts/
├─ build/
├─ package.json
└─ README.md
```

The exact file layout may change, but maintain the architectural boundaries.

---

# 11. Data concepts the frontend must accommodate

The frontend should be built against typed domain models, not arbitrary objects. At minimum, the UI needs to represent:

- Company / workspace
- User and role
- Fiscal year and accounting period
- Account and account hierarchy
- Journal entry and journal line
- Transaction / money movement
- Contact
- Invoice and invoice line
- Payment and payment allocation
- Expense and expense category
- Product/service and unit
- Attachment
- Tax profile and tax submission record
- Notification
- Audit event
- Backup metadata

## 11.1 Important data rules

- Every monetary record has a currency and explicit unit policy.
- Every financial record has a creation timestamp and update timestamp.
- Posted records carry a posting timestamp and posting user where applicable.
- Financial records have stable IDs; never use array indexes as record identifiers.
- Dates and timestamps are separate fields with explicit semantics.
- A displayed balance is derived from the ledger, not manually edited in the UI.
- Deletion of posted records is restricted; reversals and voids preserve history.
- Attachments are stored outside the database as files or blobs with metadata, integrity checks, and backup coverage.

---

# 12. UX interaction standards

## 12.1 Keyboard support

At minimum:

- `Ctrl+K` or chosen global shortcut: open command palette/search.
- `Ctrl+N`: contextual create action where safe.
- `Esc`: close topmost dialog/drawer/popover.
- `Enter`: activate focused action or submit valid form where expected.
- `Tab` / `Shift+Tab`: predictable focus order.
- Arrow keys: navigate menus, tabs, and table controls when appropriate.

Document the shortcuts in the help screen. Do not override common Windows shortcuts without a clear reason.

## 12.2 Focus and accessibility

- Visible focus indicator on every interactive control.
- Labels programmatically associated with inputs.
- Meaningful accessible names for icon-only buttons.
- Dialogs trap focus and return focus when closed.
- Color contrast should be checked against WCAG AA as a target.
- Avoid tiny text and low-contrast muted labels.
- Charts need a text summary or accessible data table alternative.

## 12.3 Loading, empty, error, and success states

Every data-driven screen must implement:

- Initial loading state
- Empty state
- Filtered-empty state
- Error state with retry
- Success feedback
- Offline/unavailable state when relevant

Never leave a blank panel or a spinner running indefinitely.

## 12.4 Confirmation and recoverability

- Warn before leaving a form with unsaved changes.
- Offer discard or continue editing.
- Use undo only where it is safe and the operation is reversible.
- Show a clear confirmation when a record is posted, reversed, archived, or restored.
- Avoid destructive bulk actions without a preview of selected records.

## 12.5 User language

Use plain, consistent Persian. Explain specialist accounting terms with a tooltip or short helper sentence. Prefer actionable error messages over technical errors. Technical details can be shown under an expandable «جزئیات بیشتر» section for support/debugging.

---

# 13. Windows-specific requirements

- Build a proper Windows installer (`.exe`) with an NSIS target.
- Set application name, publisher, version, application icon, and install/uninstall metadata.
- Test clean install, upgrade, uninstall, and data preservation.
- Use code signing for public distribution where possible; unsigned installers may trigger Windows SmartScreen warnings.
- Store user data in the correct application data directory, not beside the executable or inside the installation directory.
- Do not lose the local database when the app is upgraded.
- Handle app close while writes are in progress.
- Support high-DPI displays and Windows scaling.
- Test Windows 10 and Windows 11 versions that the product officially supports.
- If auto-update is introduced, use signed releases and test failed update/restart/recovery paths. Electron Builder documents NSIS as a Windows target and its update behavior; see [electron-builder auto-update](https://www.electron.build/docs/features/auto-update/) and [NSIS](https://www.electron.build/docs/nsis/).

---

# 14. Security, privacy, and reliability

Financial software must be treated as sensitive software even if the first release is local-only.

## 14.1 Security basics

- Use secure Electron defaults and the official security checklist.
- Keep renderer permissions narrow.
- Validate all data at UI boundaries and IPC boundaries.
- Use parameterized database queries through the ORM.
- Protect stored credentials and tokens using OS-backed secure storage where possible.
- Do not log full bank account numbers, tax identifiers, passwords, tokens, or complete invoice details unnecessarily.
- Provide an application lock screen / inactivity timeout as a configurable option.
- Restrict export and data deletion permissions.

## 14.2 Local data protection

- Define a backup strategy before production release.
- Consider encryption at rest for sensitive data and backups. Choose a database/encryption option only after testing Windows packaging and recovery.
- Encrypt exported backups if they contain sensitive business data.
- Keep backup files clearly identifiable by date/version.
- Validate a backup by actually restoring it in automated tests.

## 14.3 Error handling

- A failed save must never show a success message.
- Do not optimistically show a posted transaction until the domain service confirms posting.
- Handle database locked/corrupt, disk full, missing attachment, file permission, and interrupted update cases.
- Provide a support diagnostic package with sensitive data redacted by default.

## 14.4 Offline behavior

- Local CRUD, search, and reports should work offline for local data.
- Tax submission, remote backup, and cloud sync must show online/offline state.
- Queue remote operations only when their semantics are safe and idempotent.
- Show retry status and avoid duplicate submissions after a timeout.

---

# 15. Gap analysis — what the initial prompt and mockups did not cover

The initial request focused on the appearance of a handful of screens. The following product requirements were either absent or only implied. They should be tracked explicitly.

| Gap                             | Why it matters                                                        |                     Priority | Recommendation                                                                  |
| ------------------------------- | --------------------------------------------------------------------- | ---------------------------: | ------------------------------------------------------------------------------- |
| Chart of accounts               | Required for proper accounting structure and statements               |                           P0 | Include in the first functional release                                         |
| Double-entry journal            | Prevents totals from being a loose collection of one-sided records    |                           P0 | Implement in domain layer before financial reports                              |
| Payment allocation              | Supports partial payments and invoices paid by multiple receipts      |                           P0 | Include with invoice/payment workflows                                          |
| Accounts and opening balances   | Dashboard balances need a real source of truth                        |                           P0 | Include cash/bank accounts and opening balances                                 |
| Reversal/void workflow          | Posted financial records must not be silently rewritten               |                           P0 | Implement audit-safe corrections                                                |
| Backup and restore              | Users can lose critical business records otherwise                    |                           P0 | Implement and test before production                                            |
| Audit trail                     | Businesses need to know who changed what                              |                           P0 | Record important events from the beginning                                      |
| Tax-system integration          | Iranian invoice obligations may require an external official workflow |                           P1 | Research current rules and approved integration route; separate from PDF export |
| Fiscal periods and period close | Needed for reliable year-end and locked reporting                     |                           P1 | Add financial year setup and period controls                                    |
| Bank reconciliation             | Helps verify actual bank movements against bookkeeping                |                           P1 | Add statement import and matching workflow                                      |
| Import from Excel               | Essential for onboarding from existing records                        |                           P1 | Provide templates, validation, and error report                                 |
| Data export / portability       | Users need access to their own records                                |                           P1 | Provide PDF/Excel/CSV plus full backup export                                   |
| User roles and permissions      | Important when owner, cashier, and accountant share a company         |                           P1 | Design permission model early; enable multi-user later                          |
| Multiple companies/branches     | Common requirement for accountants and business groups                |                           P2 | Keep company ID in data model from the start                                    |
| Inventory costing               | Stock quantity alone is not enough for cost of sales                  |                           P2 | Scope valuation method and stock ledger separately                              |
| Payroll                         | Complex local rules and recurring obligations                         |                           P2 | Separate module; do not imply payroll from a simple expense category            |
| Foreign currency                | Requires rate source, revaluation, and gain/loss rules                |                           P2 | Add only after monetary core is stable                                          |
| Cloud sync                      | Multi-device use needs conflict resolution and backend                |                           P2 | Do not simulate with shared SQLite                                              |
| OCR receipts                    | Saves time but needs human confirmation and error handling            |                           P2 | Add after reliable attachment storage exists                                    |
| Notifications/reminders         | Helps users act on due invoices and backups                           |                           P1 | Add notification center and preferences                                         |
| Print templates                 | Real businesses need professional printable documents                 |                           P0 | Create dedicated A4 print layouts and test Persian shaping                      |
| Accessibility/keyboard          | Improves daily usability and reduces operator friction                |                           P1 | Include in shared components and QA                                             |
| Installer/update lifecycle      | Windows users expect safe install and updates                         |                           P0 | Test installer, data migration, and recovery                                    |
| Onboarding/demo data            | New users need a safe start without confusing sample data             |                           P1 | Label demo data and make it removable                                           |
| Data migration                  | Updates must preserve old financial records                           |                           P0 | Version database schema and test migrations                                     |
| Legal/compliance validation     | Incorrect tax claims can harm users                                   | P0 before tax-feature launch | Obtain current expert/legal validation                                          |

## 15.1 Important risks

### Risk: a beautiful front end with no accounting engine

A UI that adds income and expenses and draws charts may look complete, but it is not enough for reliable accounting. Build the account/journal model before treating reports as real.

### Risk: hardcoded tax behavior

Tax rates, required fields, invoice categories, and official submission rules can change. Keep them versioned/configurable and validate against current authoritative requirements.

### Risk: incorrect toman/rial conversion

A unit ambiguity can multiply or divide an amount by ten. Every record and integration boundary must carry an explicit currency/unit policy.

### Risk: incorrect Jalali date conversion

Date errors around year boundaries and leap years can corrupt due dates and reports. Centralize conversions and test them.

### Risk: multi-user expectations without a backend

A local desktop database is not a shared concurrent company database. Be transparent about the first release's device/user limitations.

### Risk: AI-generated Persian labels

Image generators frequently create inaccurate Farsi. Use the images for layout and color only; all UI text must come from reviewed localization strings.

---

# 16. Delivery phases and suggested implementation order

## Phase 0 — Foundation

- Create Electron + React + TypeScript + Vite project.
- Implement secure Electron main/preload/renderer separation.
- Establish design tokens, Vazirmatn typography, dark theme, RTL shell.
- Add routing and reusable primitives.
- Set up linting, formatting, unit tests, and CI build.

**Exit criteria:** Windows development build launches; navigation works; no renderer access to Node or database.

## Phase 1 — Core accounting foundation

- Define company, user, account, journal, transaction, invoice, payment, contact, expense, and attachment models.
- Create SQLite schema and migration flow.
- Implement money/date/currency services.
- Implement balanced journal posting and reversal primitives.
- Create chart of accounts and cash/bank accounts screens.

**Exit criteria:** a test transaction produces a balanced journal entry and correct account balance.

## Phase 2 — Everyday workflows

- Onboarding
- Dashboard
- Transactions
- Contacts
- Expenses
- Invoices and payment allocations
- Products/services

**Exit criteria:** user can create a company, add contacts, create an invoice, record partial payment, enter an expense, and see correct balances.

## Phase 3 — Reports and controls

- Profit and loss
- Balance sheet
- Trial balance
- General ledger
- Receivables/payables aging
- Audit history
- Backup/restore
- Import/export

**Exit criteria:** reports reconcile to journal data and backups can be restored.

## Phase 4 — Iran-specific integrations and operational polish

- Review current tax requirements with a qualified domain expert.
- Implement approved electronic invoice submission integration if available and authorized.
- Add bank statement import/reconciliation.
- Add print templates and official document details.
- Add update infrastructure and signed Windows installer.

**Exit criteria:** integration status is real and verifiable; app installation/update does not damage data.

## Phase 5 — Expansion

- Multi-user backend and permissions
- Cloud synchronization
- Multi-company/branch support
- Inventory valuation
- OCR and automation
- Payroll or other specialized modules after scope validation

---

# 17. Acceptance criteria for the AI coding agent

The agent's output should be judged against the following. A screenshot-only prototype is not sufficient.

## 17.1 Visual acceptance

- App is dark by default and visually consistent with the direction in the Shahrasp dashboard and subsequent screen mockups.
- Interface is Persian-first and RTL throughout.
- Right sidebar, top bar, page titles, cards, tables, dialogs, and forms share consistent spacing and typography.
- No wallpaper, game-like background, unnecessary glow, or ornamental clutter.
- Persian text is real localization text, not generated image text.
- Number alignment and mixed RTL/LTR content are correct.

## 17.2 Functional acceptance

- Sidebar navigation opens working screens.
- Search and filters change visible results.
- Forms validate fields and show useful errors.
- Create/edit/detail flows work against persistent storage.
- Pagination, sorting, and export work on tables where included.
- Invoice totals update from line items and configured tax/discount rules.
- Partial payments update invoice balances correctly.
- Posted transactions affect accounts and reports through the ledger.
- Posted records cannot be silently edited or deleted.
- Empty, loading, success, and error states exist.

## 17.3 Technical acceptance

- TypeScript strict mode enabled; avoid broad `any` types.
- All dependencies are listed and locked.
- Main process, preload, and renderer are separated.
- IPC contracts are typed and validated.
- Database schema has migrations.
- Financial calculations use exact arithmetic.
- Date/currency logic is centralized.
- Core domain rules have unit tests.
- Critical user journeys have end-to-end tests.
- Windows production build and installer succeed.

## 17.4 Data acceptance

- Closing balances match posted ledger movements.
- Trial balance debit and credit totals balance.
- Invoice total, payments, and remaining amount reconcile.
- Jalali date display round-trips correctly to stored dates.
- Toman/rial conversion tests cover 10:1 conversion and boundary values.
- Backup restore reproduces the database and attachments.

---

# 18. Recommended demo data for the first prototype

Use realistic but obviously fictional demo data, and mark the workspace as «نمونه آزمایشی».

Suggested demo records:

- A fictional small Iranian trading/service company.
- 5–8 contacts split between customers and suppliers.
- 8–12 transactions covering receipt, payment, transfer, and expense.
- 4–6 invoices including paid, partially paid, overdue, and draft states.
- 6–10 expenses across different categories.
- 5–8 products/services.
- A small chart of accounts with cash, bank, receivables, payables, revenue, and expense accounts.

All demo values must flow from the same data model and accounting engine as real values. Do not hardcode summary cards separately from transaction records.

---

# 19. What the agent should build first

Do not implement every screen as one large monolithic component. Work in this sequence:

1. Establish Electron security, React app, RTL shell, theme tokens, routing, and typography.
2. Build reusable components: sidebar, header, buttons, inputs, money/date controls, status badges, data table, cards, dialogs, toasts, empty states.
3. Create typed domain models and the local database/migrations.
4. Implement account and journal logic before making reports appear authoritative.
5. Build onboarding, accounts, chart of accounts, transactions, invoices, payment allocation, and expenses.
6. Connect dashboard cards and charts to real persisted records.
7. Build contacts, products/services, reports, settings, audit, backup/restore.
8. Add automated tests and package the Windows application.

For the first UI milestone, use seeded demo records if necessary, but label them clearly and keep the data behind service interfaces so they can be replaced by real persistence without rewriting the screens.

---

# 20. Final instruction to the AI coding agent

Build **Shahrasp as a real Windows desktop accounting application with a coherent Persian RTL dark-mode interface**, not merely as a static dashboard mockup.

Prioritize the following in order:

1. Correct architecture and safe data handling.
2. Accurate accounting domain behavior.
3. Complete and usable workflows.
4. Excellent Persian RTL interaction and typography.
5. Visual polish consistent with the supplied direction.

When a requirement depends on current Iranian law, an external service, a tax platform, or a banking provider, do not invent compliance or integration behavior. Create a clearly marked integration boundary, document the assumption, and request/verify authoritative specifications before implementing it.

When a UI control is visible, it must do something meaningful. When data is shown, it must come from a consistent data source. When an operation fails, the user must understand what failed and how to recover. When a financial record is posted, the system must preserve its history.

The result should feel like a dependable product that an Iranian business could use every day—not a collection of attractive screens.

---

# 21. Reference documentation

These references support the recommended technical direction. Re-check the current stable versions and documentation when implementation begins.

- [Electron — Security](https://www.electronjs.org/docs/latest/tutorial/security)
- [Electron — Context Isolation](https://www.electronjs.org/docs/latest/tutorial/context-isolation/)
- [electron-builder — Auto Update](https://www.electron.build/docs/features/auto-update/)
- [electron-builder — NSIS](https://www.electron.build/docs/nsis/)
- [Drizzle ORM — SQLite](https://orm.drizzle.team/docs/get-started/sqlite-new)
- [TanStack Table](https://tanstack.com/table/latest/docs/overview)
- [React Hook Form — useForm](https://react-hook-form.com/docs/useform)
- [React Hook Form — Integrations](https://react-hook-form.com/integrations)
- [Jalaliday — Jalali calendar plugin for Day.js](https://github.com/alibaba-aero/jalaliday)
- [Law on Store Terminals and Taxpayer System (Iran)](https://law-ir.ir/law/cat/1769/)

**End of specification.**
