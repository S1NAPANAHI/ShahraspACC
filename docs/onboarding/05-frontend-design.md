# 05 — Frontend Design

**Parent:** `00-overview-and-scope.md`, `01-user-journey-and-states.md`, `02-questionnaire-spec.md`, `04-data-model-and-api.md`
**Status:** Draft v0.1
**Language policy:** Technical content English. All user-facing copy in Farsi (RTL).

---

## 1. Purpose

Defines the **visual language, layout rules, component behavior, and screen structure** for the public funnel and the first authenticated view. This is a working reference for designers and frontend engineers.

What this file is **not**:

- A brand identity document (no logo, no illustration, no final palette sign-off)
- A pixel-perfect mockup (wireframes are structural, not visual)
- A replacement for an accessibility audit (the baseline rules here must still be tested with real assistive tech)

What this file **is**:

- A token set that can be dropped into code today
- RTL rules that prevent the most common Persian frontend bugs
- Screen-by-screen specs mapped directly to File 01's state machine
- A micro-interaction and motion contract
- An accessibility baseline for Persian text and RTL flows

---

## 2. Design principles

1. **RTL is the source of truth, not a mirror.** Layout, icons, animation, and keyboard order are designed right-to-left first. LTR is a hypothetical that does not exist in v1.
2. **Mobile-first, thumbs-first.** The Iranian audience is predominantly mobile. Every screen is designed at 375px first, then expanded. Tap targets are ≥ 48px. Primary actions sit in the bottom third of the viewport.
3. **One decision per screen.** Each questionnaire node shows one question, one set of options, one way forward. No sidebars, no secondary CTAs competing for attention.
4. **Calm over clever.** Accounting software attracts anxiety. No confetti, no aggressive reds, no gamified language. Quiet confidence.
5. **The recommendation earns its space.** The RESULT screen is the only screen allowed to be dense, because density _there_ is the proof of personalization.
6. **No English leaks.** Not in buttons, not in placeholders, not in error messages, not in number formatting.
7. **Progressive disclosure over overload.** The full system has hundreds of settings; the funnel shows a handful.

---

## 3. Design tokens

Tokens are defined as CSS custom properties. The same names are mirrored into a JS theme object for any component library that needs them.

### 3.1 Color

The palette is cool-leaning and restrained. Green is reserved for success states only (in the Iranian cultural context, green carries strong religious and political associations; using it as a primary UI color for a business product reads as either reverent or partisan, not neutral). Primary is a deep, confident blue.

```css
:root {
  /* ─── Brand / primary ─── */
  --color-primary-50: #eef3ff;
  --color-primary-100: #d6e2ff;
  --color-primary-200: #adc4ff;
  --color-primary-300: #7a9eff;
  --color-primary-400: #4a77f5;
  --color-primary-500: #1a56db; /* primary */
  --color-primary-600: #1444b3;
  --color-primary-700: #0f3489;
  --color-primary-800: #0a245f;
  --color-primary-900: #061538;

  /* ─── Neutral ─── */
  --color-neutral-0: #ffffff;
  --color-neutral-50: #f8fafc;
  --color-neutral-100: #f1f5f9;
  --color-neutral-200: #e2e8f0;
  --color-neutral-300: #cbd5e1;
  --color-neutral-400: #94a3b8;
  --color-neutral-500: #64748b;
  --color-neutral-600: #475569;
  --color-neutral-700: #334155;
  --color-neutral-800: #1e293b;
  --color-neutral-900: #0f172a;

  /* ─── Semantic ─── */
  --color-success-50: #ecfdf5;
  --color-success-500: #0e9f6e;
  --color-success-700: #047857;

  --color-warning-50: #fffbeb;
  --color-warning-500: #f59e0b;
  --color-warning-700: #b45309;

  --color-danger-50: #fef2f2;
  --color-danger-500: #e02424;
  --color-danger-700: #b91c1c;

  --color-info-50: #eff6ff;
  --color-info-500: #3b82f6;
  --color-info-700: #1d4ed8;

  /* ─── Surfaces (semantic aliases) ─── */
  --color-bg: var(--color-neutral-50);
  --color-surface: var(--color-neutral-0);
  --color-surface-alt: var(--color-neutral-100);
  --color-border: var(--color-neutral-200);
  --color-border-strong: var(--color-neutral-300);

  /* ─── Text ─── */
  --color-text-primary: var(--color-neutral-900);
  --color-text-secondary: var(--color-neutral-600);
  --color-text-muted: var(--color-neutral-500);
  --color-text-inverse: var(--color-neutral-0);
  --color-text-link: var(--color-primary-500);

  /* ─── Interactive states ─── */
  --color-focus-ring: var(--color-primary-400);
  --color-hover-tint: var(--color-primary-50);
  --color-selected-bg: var(--color-primary-50);
  --color-selected-border: var(--color-primary-500);
}
```

**Contrast commitments (WCAG AA):**

| Pair                                            | Ratio  | Pass |
| ----------------------------------------------- | ------ | ---- |
| `--color-text-primary` on `--color-surface`     | 16.1:1 | AAA  |
| `--color-text-secondary` on `--color-surface`   | 6.4:1  | AA   |
| `--color-text-inverse` on `--color-primary-500` | 5.9:1  | AA   |
| `--color-danger-700` on `--color-danger-50`     | 6.1:1  | AA   |
| `--color-success-700` on `--color-success-50`   | 7.2:1  | AAA  |

Never place `--color-text-muted` on `--color-surface-alt` — ratio drops to 4.3:1, failing AA for body text. Muted text is for captions ≥ 14px only.

### 3.2 Typography — Persian font stack

**Self-hosted, variable, subset.**

```css
@font-face {
  font-family: 'Vazirmatn';
  src: url('/fonts/Vazirmatn[wght].woff2') format('woff2-variations');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0600-06FF, U+FB50-FDFF, U+FE70-FEFF, U+0000-007F, U+200C;
}
```

Font stack:

```css
--font-family-base: 'Vazirmatn', 'IRANSansX', 'Tahoma', 'Segoe UI', system-ui, sans-serif;
--font-family-mono: 'Vazirmatn', 'JetBrains Mono', 'Consolas', monospace;
```

**Why Vazirmatn:**

- Open source (OFL), safe to self-host and subset
- Variable font — one file, all weights
- Excellent Persian and Latin coverage with consistent metrics
- Actively maintained

**Alternatives if brand requires:** `IRANSansX` (commercial, mature, widely used in Iranian enterprise), `Estedad` (open source, alternative aesthetic), `Sahel`. All three must be self-hosted; CDN loading of Persian fonts from outside Iran is unreliable and violates most Iranian enterprise security baselines.

**Do not use** `Tahoma` as the primary — it is a fallback only. Its Persian glyphs are dated and its metrics do not align with modern Latin faces, producing an unprofessional mixed-script look.

#### Persian typography rules — non-negotiable

| Rule                                       | Why                                                                                       | CSS                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **No letter-spacing anywhere**             | Breaks cursive joining between Persian letters — text becomes unreadable                  | `letter-spacing: 0 !important;` on every text class     |
| **No `text-transform: uppercase`**         | Persian has no case; uppercasing Latin strings inside Persian text creates mixed register | Never use it                                            |
| **Line-height ≥ 1.7 for body**             | Persian ascenders and descenders are taller and need more room than Latin                 | `line-height: 1.75` for body, `1.35` for display        |
| **Word-spacing slightly wider**            | Persian words read better with more air                                                   | `word-spacing: 0.03em`                                  |
| **`font-variant-numeric` off by default**  | Do not let the browser substitute Latin digits                                            | Display numbers via the digit-conversion utility (§3.4) |
| **`text-align: right`** on all text blocks | Default in RTL container, but be explicit on cards and alerts                             | `text-align: start`                                     |

#### Type scale

```css
:root {
  --text-display: 32px; /* Landing headline, RESULT headline */
  --text-h1: 26px;
  --text-h2: 22px;
  --text-h3: 18px;
  --text-body-lg: 16px;
  --text-body: 15px; /* base */
  --text-body-sm: 14px;
  --text-caption: 13px;
  --text-micro: 12px;

  --leading-tight: 1.35;
  --leading-normal: 1.75;
  --leading-loose: 1.9;

  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;
}
```

Responsive scaling: at ≥ 768px, `--text-display` becomes `40px`, `--text-h1` becomes `32px`. No scale change below 375px (already tight).

### 3.3 Spacing

4px base grid. Named by intent, not by size, so intent survives redesigns.

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;

  --gutter-mobile: 16px;
  --gutter-tablet: 24px;
  --gutter-desktop: 32px;
  --content-max-width: 560px; /* questionnaire, forms */
  --content-max-width-wide: 960px; /* result screen, app shell */
}
```

Questionnaire content is constrained to `--content-max-width` and **centered**. On desktop, this means generous whitespace on both sides — do not stretch the question across a 1440px screen.

### 3.4 Number and date display

A JS utility is required. The rule:

- **Persian digits in display text** → `۰۱۲۳۴۵۶۷۸۹`
- **Latin digits in typed inputs** → user types `09121234567`, the input accepts both, display inside the input can show Latin (recommended — matches keyboard) but validate both.
- **Never mix** Persian and Latin digits in the same visual string.

```ts
const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFaDigits(input: string | number): string {
  return String(input).replace(/\d/g, d => FA_DIGITS[Number(d)]);
}

export function toEnDigits(input: string): string {
  return input.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}
```

Apply `toFaDigits` at the **view layer only**. Data in storage, requests, and logs uses Latin digits. If you convert in the data layer, debugging becomes a nightmare.

Jalali dates: use `Intl.DateTimeFormat('fa-IR-u-ca-persian', {...})`. Do not hand-roll the conversion.

### 3.5 Border radius

```css
:root {
  --radius-xs: 4px; /* inputs, chips */
  --radius-sm: 8px; /* buttons, cards */
  --radius-md: 12px; /* option cards, modals */
  --radius-lg: 16px; /* hero cards */
  --radius-full: 9999px; /* pills, avatars */
}
```

Cards and option cards use `--radius-md`. Buttons use `--radius-sm`. Never `0` — sharp corners read as cheap in modern Persian digital products.

### 3.6 Elevation

```css
:root {
  --shadow-0: none;
  --shadow-1: 0 1px 2px rgba(15, 23, 42, 0.05); /* resting card */
  --shadow-2: 0 2px 8px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04); /* hover */
  --shadow-3:
    0 8px 24px rgba(15, 23, 42, 0.1), 0 2px 6px rgba(15, 23, 42, 0.06); /* modal, dropdown */
  --shadow-4: 0 16px 40px rgba(15, 23, 42, 0.14); /* elevated modal */
}
```

**No directional shadows.** A `box-shadow` offset on the right or left implies a light source; in RTL, a shadow offset leftwards implies the light comes from the right, which conflicts with every other element. Use only symmetric vertical offsets.

### 3.7 Motion tokens

```css
:root {
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-decelerate: cubic-bezier(0, 0, 0, 1);
  --ease-accelerate: cubic-bezier(0.3, 0, 1, 1);

  --duration-instant: 100ms;
  --duration-fast: 180ms;
  --duration-normal: 260ms;
  --duration-slow: 400ms;
}
```

Full motion specification in §8.

---

## 4. RTL rules

The single biggest source of Persian frontend bugs is using physical properties (`left`, `right`, `margin-left`) instead of logical properties. Enforce these mechanically.

### 4.1 Logical properties — mandatory

| ❌ Physical         | ✅ Logical              | Notes                          |
| ------------------- | ----------------------- | ------------------------------ |
| `margin-left`       | `margin-inline-start`   | In RTL, `inline-start` = right |
| `margin-right`      | `margin-inline-end`     |                                |
| `padding-left`      | `padding-inline-start`  |                                |
| `padding-right`     | `padding-inline-end`    |                                |
| `border-left`       | `border-inline-start`   |                                |
| `left: 0`           | `inset-inline-start: 0` |                                |
| `right: 0`          | `inset-inline-end: 0`   |                                |
| `text-align: left`  | `text-align: start`     |                                |
| `text-align: right` | `text-align: end`       |                                |
| `float: left`       | `float: inline-start`   |                                |

**Exception:** genuinely physical positioning (e.g. centering an absolutely-positioned modal overlay) uses `top/bottom/left/right`. Use sparingly.

### 4.2 Direction-aware icons

Icons that encode direction must flip in RTL. Icons that encode a fixed thing (a phone icon, a calendar icon) do not.

| Icon                       | Flips?  | Why                                          |
| -------------------------- | ------- | -------------------------------------------- |
| Back arrow                 | **Yes** | Points right in RTL                          |
| Forward arrow              | **Yes** | Points left in RTL                           |
| Chevron right/left         | **Yes** |                                              |
| Caret down                 | No      | Vertical                                     |
| Search magnifier           | No      | Not directional                              |
| Phone, calendar, checkmark | No      | Symbolic                                     |
| Play/pause                 | **Yes** | Forward in RTL media is still forward-left   |
| Undo/redo                  | **Yes** |                                              |
| Text alignment icons       | **Yes** | Align-right is the "align start" icon in RTL |

Implementation: use a `<Icon>` component with `flipOnRTL` prop. Never CSS `transform: scaleX(-1)` on an icon that has text inside it — the text flips too.

### 4.3 Animations and transitions

- **Screen-advance animation:** new content enters from the **right**, old content exits to the **left**. Reverse for back navigation.
- **Progress bar fill:** grows from the **right edge** toward the left.
- **Slide-in panels:** enter from the **right**.
- **Toast notifications:** enter from the **top-right**, slide in toward the center.
- **Loading spinners:** spin clockwise (no RTL preference; clockwise is universal).

### 4.4 Layout mirroring — what not to mirror

Some layouts look mirrored but should not be:

- **Logos** — never mirror.
- **Charts** — time axes stay left-to-right (dates flow L→R even in RTL contexts because Persian charts historically followed the LTR time axis for international alignment). Do not mirror line charts or bar charts. Label the axes in Farsi, keep the direction LTR.
- **Numbers with units** — `۱۲۳ ریال` reads as "one hundred twenty-three Rial", direction is preserved.
- **Emoji** — don't mirror emoji; only directional emoji (→) flip.

### 4.5 Keyboard and focus order

Tab order follows **reading order**, which in RTL is **right to left, top to bottom**. This means:

- In a horizontal group (e.g. a row of tabs), tabbing moves from rightmost to leftmost.
- In a form, the first field is the top-right field.
- Focus rings render correctly by using `:focus-visible` with `outline-offset`, which is direction-agnostic.

Do not use `tabindex` to "fix" tab order — get the DOM order right and the browser handles it.

### 4.6 Testing RTL

Every PR that touches layout must be verified with:

1. `dir="rtl"` set on `<html>` — mandatory, no exceptions.
2. A screen with a right-to-left flow and no Latin characters.
3. A screen with mixed content (Farsi + a Latin number or an English brand name).
4. A screen with an icon that flips and one that doesn't.

Any element that renders with `[dir="rtl"]` still showing a leftward text-align is a bug.

---

## 5. Layout system

### 5.1 Containers

```
┌──────────────────────────────────────┐
│             Viewport                 │
│  ┌────────────────────────────────┐  │
│  │  --gutter-mobile on each side  │  │
│  │  ┌──────────────────────────┐  │  │
│  │  │  Content (max-width)     │  │  │
│  │  │  560px (questionnaire)   │  │  │
│  │  │  960px (result, app)     │  │  │
│  │  └──────────────────────────┘  │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
```

Content is centered horizontally. On mobile, content fills the viewport minus gutters.

### 5.2 Breakpoints

```css
--bp-sm: 375px; /* mobile portrait (design baseline) */
--bp-md: 768px; /* tablet portrait / mobile landscape */
--bp-lg: 1024px; /* tablet landscape, small laptop */
--bp-xl: 1280px; /* desktop */
--bp-2xl: 1536px; /* large desktop */
```

Design at 375px. Expand gracefully. Do not design at 1280px and shrink — that produces a desktop-shaped mobile experience.

### 5.3 Vertical rhythm

- Screen title (question or headline) is separated from the first option by `--space-8`.
- Options are separated by `--space-3`.
- Bottom action bar (where applicable) is `--space-6` above the viewport bottom, with safe-area inset for iOS.
- On mobile, the primary CTA sits within the bottom 25% of the viewport height so it is reachable by thumb.

### 5.4 Safe areas

For iOS notched devices, apply `padding-bottom: env(safe-area-inset-bottom)` to fixed bottom bars. For all devices, apply `padding-top: env(safe-area-inset-top)` to top-fixed headers.

---

## 6. Component library

Only the components used in this funnel. A full library is out of scope; these are the twelve that matter.

### 6.1 Button

Three variants, three sizes.

```
Primary:    filled --color-primary-500, white text, --radius-sm
Secondary:  outlined --color-border-strong border, --color-text-primary text
Tertiary:   no border, --color-text-link text, hover tint
```

| Size | Height | Padding (inline) | Font             |
| ---- | ------ | ---------------- | ---------------- |
| `sm` | 36px   | `--space-3`      | `--text-body-sm` |
| `md` | 44px   | `--space-4`      | `--text-body`    |
| `lg` | 52px   | `--space-5`      | `--text-body-lg` |

Rules:

- **Minimum touch target: 48×48px.** For `sm` buttons inside dense UI, expand the tap area with a transparent pseudo-element, not by enlarging the visual button.
- **Primary CTA on mobile is always `lg` and full width.**
- Loading state: label replaced with a centered spinner + «در حال ارسال…» — never just a spinner.
- Disabled state: `opacity: 0.5`, `cursor: not-allowed`, `pointer-events: none`.
- Focus: `outline: 2px solid var(--color-focus-ring); outline-offset: 2px;`

### 6.2 Option card (the central component)

Used on every questionnaire node. This is the component to get right.

**Default state:**

```
┌────────────────────────────────────────────┐
│  ○                          [Label]         │
└────────────────────────────────────────────┘
   ↑ radio                     ↑ text right-aligned
   at the inline-start edge (= right in RTL)
```

**Selected state:**

```
┌────────────────────────────────────────────┐
│  ●                          [Label]         │  ← border --color-primary-500, bg --color-selected-bg
└────────────────────────────────────────────┘
```

**Hover state:** `--shadow-2`, background `--color-hover-tint`, transition `--duration-fast`.

**Focus-visible state:** `outline: 2px solid --color-focus-ring; outline-offset: 2px;`

**Sizing:**

- Min height 56px, padding `--space-4` vertical, `--space-4` inline.
- Full width of the content container.
- Text label is `--text-body` weight `--weight-medium`.

**With helper text (used on `q_manufacturing_mode`):**

```
┌────────────────────────────────────────────┐
│  ○                                          │
│     [Label]                                │
│     [Helper text — --text-caption, muted]  │
└────────────────────────────────────────────┘
```

Helper text is indented to align with the label, not the radio.

**Behavior:**

- On click/tap, the option is selected **and** advances after a 220ms delay (so the user sees the selection register before the screen changes).
- On keyboard: arrow keys move between options (native `role="radiogroup"` behavior), Enter/Space selects.
- When going back to a previously answered node, the saved option is pre-selected.

**Accessibility:**

- `role="radiogroup"` on the container, `role="radio"` on each card, `aria-checked` reflects state.
- The label is the accessible name (no separate `aria-label` needed).
- Helper text is linked via `aria-describedby`.

### 6.3 Text input

```
┌─────────────────────────────────────────────┐
│  [Floating or persistent label]             │
│  ┌───────────────────────────────────────┐  │
│  │  [Value]                              │  │
│  └───────────────────────────────────────┘  │
│  [Helper text or error — --text-caption]    │
└─────────────────────────────────────────────┘
```

- Height 52px, `--radius-sm`, `--color-border` border, `--color-surface` background.
- On focus: border `--color-primary-500`, `outline: 2px solid --color-focus-ring; outline-offset: 0`.
- On error: border `--color-danger-500`, helper text replaces with `--color-danger-700` error copy.
- Padding inline: `--space-4`.
- Text is right-aligned in RTL for Farsi values. **For numeric inputs (phone, OTP, license key), the input itself uses `dir="ltr"` and `text-align: left`** so that typed Latin digits appear in natural left-to-right order. See §6.4.

### 6.4 Numeric input (phone, OTP, license key)

This is a special case and worth spelling out.

```html
<input
  type="tel"
  inputmode="numeric"
  dir="ltr"
  autocomplete="tel"
  class="input input--numeric"
  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
/>
```

Rules:

- `dir="ltr"` on the input — typing `0912...` appears left-to-right, which is what the user expects from a phone keyboard.
- **Placeholder text** uses Farsi digits (`۰۹۱۲...`) so it reads correctly in the surrounding RTL page.
- The label above the input is `dir="rtl"` and right-aligned.
- After typing, if the value is displayed elsewhere (e.g. confirmation), convert to Farsi digits.
- Input mask: `۰۹۱۲ ۳۴۵ ۶۷۸۹` with spaces for readability — visual only, spaces stripped before send.

**OTP input:** six individual `dir="ltr"` boxes, tab order left-to-right (this is a universal convention for numeric code entry and overrides the RTL reading order — the user is not reading Persian text, they are typing a code). This is the **only** place in the funnel where tab order goes left-to-right.

**License key input:** `dir="ltr"`, monospace font, auto-insert dashes every 4 characters as the user types. Placeholder: `XXXX-XXXX-XXXX-XXXX`.

### 6.5 Progress indicator

```
سؤال ۳ از ۶
████████████░░░░░░░░░░░░
←  fill grows from right edge toward left
```

- Label `--text-body-sm`, `--color-text-secondary`, aligned to `start` (right).
- Bar height 6px, `--radius-full`.
- Track background `--color-neutral-200`.
- Fill `--color-primary-500`.
- Transition on width: `--duration-normal --ease-standard`. If the denominator increases mid-flow (currency branch added), animate the fill down to the new ratio with `--duration-slow`.
- **Never show the denominator if it would confuse.** On the first node, showing «سؤال ۱ از ۸» is fine. Showing it jump from 8 to 7 is a bug — if the branch shortens, keep the original denominator until the next node, then recalculate at the next node transition.

### 6.6 Alert (inline)

```
┌─────────────────────────────────────────────┐
│  [icon]  [Message text]          [Dismiss ×]│
└─────────────────────────────────────────────┘
```

Four semantic variants: `info`, `success`, `warning`, `danger`. Icon color matches variant. Background is the 50-tint of the variant. Border is the 500-tint at 20% opacity. Text is `--color-text-primary` for readability.

Placed inline above the form field or below the CTA. **Never a toast for form errors** — the user must see the error next to the field that caused it.

### 6.7 Toast

Reserved for non-blocking system messages («نشست شما منقضی شد»). Never for validation errors.

- Position: top-center on mobile, top-right on desktop.
- Auto-dismiss after 5s (with a pause on hover).
- Enter animation: slide in from top + fade.
- Exit: fade out.
- Max one toast visible at a time. Queue additional ones.

### 6.8 Modal

Used on `RESULT` for lead capture (§7.3). Not used elsewhere in v1.

- Full-screen on mobile (slide up from bottom).
- Centered with `--shadow-4` on desktop, max-width 480px.
- Backdrop: `rgba(15, 23, 42, 0.5)` with `backdrop-filter: blur(2px)`.
- Focus trap: focus moves to the first focusable element on open, Tab cycles within, Escape closes.
- Return focus to the trigger on close.

### 6.9 Skeleton

Used during `PROVISIONING` polling and any async content load.

- Background `--color-neutral-100`.
- Shimmer animation: a `--color-neutral-200` gradient sweeps left-to-right every 1400ms. **Directional shimmer follows the reading direction** — in RTL, sweep right-to-left.
- Skeleton shapes must match the eventual content's footprint — no skeleton box that is a different size than the loaded content.

### 6.10 Divider

1px `--color-border`, full width of container. Optional center label (e.g. «یا») in `--text-body-sm`, muted, with `--space-4` inline padding.

### 6.11 Chip / pill

Used on `RESULT` to show enabled modules.

- Height 32px, `--radius-full`, padding `--space-3` inline.
- Default: `--color-surface-alt` background, `--color-text-secondary` text.
- Active (the "enabled" list): `--color-primary-50` background, `--color-primary-700` text, subtle `--color-primary-200` border.
- No interactivity in v1 — display only.

### 6.12 Step list (for PROVISIONING)

```
┌─────────────────────────────────────────────┐
│  ●  ساخت حسابها                    ✓         │
│  ●  تنظیم انبار                    ✓         │
│  ◐  آمادهسازی فاکتورها             …         │
│  ○  تنظیمات نهایی                             │
└─────────────────────────────────────────────┘
```

- Done: filled circle, checkmark, `--color-success-500`.
- In progress: half-filled circle, spinner.
- Pending: outline circle, `--color-text-muted`.
- Labels right-aligned.
- Only render steps the backend actually reports (File 04 §5.5). Do not invent steps.

---

## 7. Screen specifications

Wireframes below are **structural** and RTL-aware. Content is illustrative, not final copy — final copy comes from File 02 and File 01.

### 7.1 `LANDING`

```
┌───────────────────────────────────────────────┐
│  [Logo]                            [ورود]     │  ← 64px header
├───────────────────────────────────────────────┤
│                                               │
│        ┌───────────────────────────┐          │
│        │  نرمافزار حسابداری         │          │  ← display, bold
│        │  متناسب با کسبوکار شما    │          │
│        └───────────────────────────┘          │
│                                               │
│        چند سؤال کوتاه جواب بدهید؛             │  ← body-lg, secondary
│        نرمافزار را دقیقاً بر اساس              │
│        نیاز کسبوکارتان تنظیم میکنیم.          │
│                                               │
│                                               │
│        ┌───────────────────────────┐          │
│        │       شروع    ←           │          │  ← primary lg, full width
│        └───────────────────────────┘          │
│                                               │
│        قبلاً لایسنس دارید؟ فعالسازی           │  ← link, caption
│                                               │
│                                               │
│        ✓  بدون نیاز به دانش حسابداری          │  ← trust bullets, caption
│        ✓  در کمتر از ۲ دقیقه                   │
│        ✓  فقط با چند سؤال ساده                 │
│                                               │
├───────────────────────────────────────────────┤
│  [قوانین]  [حریم خصوصی]  [تماس]              │  ← footer, caption
└───────────────────────────────────────────────┘
```

**Layout notes:**

- Header: logo at `inset-inline-start`, login link at `inset-inline-end`. Height 64px on mobile, 72px on desktop. `--color-surface` background with `--shadow-1` on scroll.
- Hero block vertically centered in available space, not top-aligned. On mobile, aim for the CTA to sit in the bottom third of the viewport.
- Body copy line length is capped at ~40 Persian characters for readability.
- Trust bullets sit below the CTA, centered, with muted text. 3 bullets maximum.

**States:**

- On revisit with a `qsid` cookie that has ≥1 answer: a small banner appears above the hero — «شما یک پرسشنامهٔ نیمهکاره دارید. ادامه میدهید؟» with two links: «ادامه» (primary) and «شروع از نو» (tertiary).

### 7.2 `IN_PROGRESS`

```
┌───────────────────────────────────────────────┐
│  →  بازگشت                          [Logo]    │  ← 56px header
├───────────────────────────────────────────────┤
│                                               │
│  سؤال ۳ از ۶                                   │  ← caption, secondary
│  ██████████████░░░░░░░░░░░░░░░░░              │  ← progress, right-to-left
│                                               │
│                                               │
│  کسبوکار شما بیشتر چه چیزی میفروشد؟           │  ← h2, bold
│                                               │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │  ○   کالای فیزیکی (مغازه، عمدهفروشی…)    │ │  ← option card
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  ○   خدمات (مشاوره، تعمیر، فنی)          │ │
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  ○   محصولی که خودتان تولید میکنید       │ │
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  ○   پیمانکاری / پروژهای                 │ │
│  └─────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────┐ │
│  │  ○   هم کالا هم خدمات                     │ │
│  └─────────────────────────────────────────┘ │
│                                               │
│                                               │
└───────────────────────────────────────────────┘
```

**Layout notes:**

- No "Next" button. Selecting an option advances after 220ms.
- Back arrow at `inset-inline-start` of the header, points right (→) with label «بازگشت». On mobile, icon-only with `aria-label="بازگشت"`.
- Question text is `--text-h2`, `--weight-semibold`, aligned start, max 2 lines.
- Options stack vertically with `--space-3` gaps. On desktop, at most 2 columns only if a node has 4+ options of very short labels — otherwise single column always. In v1, single column on all viewports.
- Content is left-aligned in the source but renders right-aligned in RTL — that is expected.

**States:**

- On the first node, the back button is hidden (nothing to go back to).
- Selected option shows the selection animation for 220ms before advancing.
- If the user goes back to a previously answered node, the answer is pre-selected and the option cards show the hover-on-tap effect once on mount (a 400ms highlight) so the user sees what they chose.

### 7.3 `RESULT`

The densest screen in the funnel. Its job is to justify its own length.

```
┌───────────────────────────────────────────────┐
│  [Logo]                                       │
├───────────────────────────────────────────────┤
│                                               │
│  بستهٔ پیشنهادی برای شما:                       │  ← body-sm, secondary
│  ┌─────────────────────────────────────────┐ │
│  │  فروشگاهی (سبک)                          │ │  ← h1, bold, primary-700
│  └─────────────────────────────────────────┘ │
│                                               │
│  ─── چرا این بسته مناسب کسبوکار شماست؟ ───   │  ← divider
│                                               │
│  • فروش عمدتاً حضوری و خردهفروشی است؛          │  ← body, bullet list
│    صندوق فروش فعال شد.                        │
│  • یک انبار دارید؛ انبارداری ساده تنظیم شد.     │
│  • بخش حقوق و دستمزد خاموش ماند تا              │
│    نرمافزار سادهتر بماند.                     │
│                                               │
│  ─── چه چیزی برای شما روشن میشود ───         │
│                                               │
│  [صندوق فروش] [فاکتور فروش] [انبار ساده]      │  ← chips
│  [خرید]                                       │
│                                               │
│  ─── چه چیزی خاموش میماند ───                │
│  حقوق و دستمزد · چند ارزی · چک                │  ← muted caption
│                                               │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │      ایجاد حساب و ادامه    ←              │ │  ← primary lg
│  └─────────────────────────────────────────┘ │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │      قبلاً لایسنس دارید؟ فعالسازی         │ │  ← secondary
│  └─────────────────────────────────────────┘ │
│                                               │
│       تغییر بسته   ·    شروع مجدد             │  ← tertiary links
│                                               │
└───────────────────────────────────────────────┘
```

**Layout notes:**

- `--content-max-width-wide` (960px) on desktop, `--content-max-width` on mobile.
- Rationale is a bullet list, max 3 items, each ≤ 90 Persian characters. Copy comes from File 02 §7 with the selection rule applied.
- Enabled modules render as a horizontal wrap of chips.
- Disabled modules render as a single muted line with `·` separators — never as the same chips in muted colors (that creates visual clutter and reads as "something is wrong").
- Two CTAs stacked vertically on mobile. On desktop ≥ 768px, primary CTA full width, secondary CTA is a text button below it.
- The «تغییر بسته» link opens a small modal with the three tiers and one-line descriptions. Selecting a different tier updates the headline and the module lists in place (no reload), and sets `tier_chosen` in the profile.
- The smallest link «شروع مجدد» sits at the very bottom, muted, with a confirm dialog.

**Lead capture modal (optional, per File 01 §9):**

Triggered by a soft link above the primary CTA: «دریافت گزارش کامل (PDF)». Modal content:

```
┌─────────────────────────────────────┐
│  دریافت گزارش کامل                  │
│                                     │
│  شماره موبایل خود را وارد کنید      │
│  تا لینک گزارش برایتان پیامک شود.    │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ ۰۹۱۲۳۴۵۶۷۸۹                  │  │
│  └───────────────────────────────┘  │
│                                     │
│  ☐ مایلم از پیشنهادها مطلع شوم      │
│                                     │
│  [ارسال]  [بیخیال]                 │
└─────────────────────────────────────┘
```

### 7.4 `SIGNUP`

```
┌───────────────────────────────────────────────┐
│  →  بازگشت                                    │
├───────────────────────────────────────────────┤
│                                               │
│  ایجاد حساب                                    │  ← h1
│  برای ذخیرهٔ تنظیمات و ادامه                   │  ← body-sm, secondary
│                                               │
│                                               │
│  شماره موبایل                                  │  ← label
│  ┌─────────────────────────────────────────┐ │
│  │ ۰۹۱۲ ۳۴۵ ۶۷۸۹                           │ │  ← numeric input, LTR
│  └─────────────────────────────────────────┘ │
│                                               │
│  نام و نام خانوادگی                            │
│  ┌─────────────────────────────────────────┐ │
│  │ علی رضایی                                │ │  ← text input, RTL
│  └─────────────────────────────────────────┘ │
│                                               │
│  نام کسبوکار (اختیاری)                        │
│  ┌─────────────────────────────────────────┐ │
│  │ فروشگاه رضایی                            │ │
│  └─────────────────────────────────────────┘ │
│                                               │
│  ☐ قوانین و شرایط را میپذیرم                   │  ← checkbox
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │       دریافت کد تأیید    ←               │ │  ← primary lg
│  └─────────────────────────────────────────┘ │
│                                               │
│  حساب دارید؟ وارد شوید                         │  ← link, caption
│                                               │
└───────────────────────────────────────────────┘
```

**Layout notes:**

- The back button returns to `RESULT`. If the user navigates back from `RESULT` and comes forward again, the form is empty — do not persist form fields across sessions (only phone number may be prefilled on return from `OTP` via «تغییر شماره»).
- Field vertical spacing: `--space-5` between groups.
- Error message appears directly under the offending field, not at the top of the form.
- If `PHONE_ALREADY_REGISTERED`, show an inline alert above the phone field with a link to `/login?phone=...`.

### 7.5 `OTP`

```
┌───────────────────────────────────────────────┐
│  →  تغییر شماره                                │
├───────────────────────────────────────────────┤
│                                               │
│  کد تأیید                                     │  ← h1
│  کد ۶ رقمی به شمارهٔ ۰۹۱۲ ۳۴۵ ۶۷۸۹ ارسال شد. │  ← body-sm, secondary
│                                               │
│                                               │
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐         │
│  │ ۱ │ │ ۲ │ │ ۳ │ │   │ │   │ │   │         │  ← 6 OTP boxes, LTR order
│  └───┘ └───┘ └───┘ └───┘ └───┘ └───┘         │
│                                               │
│                                               │
│  کد را دریافت نکردید؟  ارسال مجدد (۰:۵۹)      │  ← link with countdown
│                                               │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │       تأیید و ادامه    ←                 │ │  ← primary lg
│  └─────────────────────────────────────────┘ │
│                                               │
└───────────────────────────────────────────────┘
```

**Layout notes:**

- OTP boxes are 44×52px, gap `--space-2`, direction LTR within the container, **centered in the page**.
- Auto-advance on digit entry, auto-backspace on empty.
- Paste of a 6-digit code fills all boxes.
- «ارسال مجدد» is disabled until the countdown ends; the countdown text is the disabled label (not a separate element).
- The verify button is enabled as soon as 6 digits are entered; pressing Enter submits.
- If `OTP_ATTEMPTS_EXCEEDED`, clear all boxes, focus the first, and show inline error.

### 7.6 `LICENSE_ENTRY`

```
┌───────────────────────────────────────────────┐
│                                               │
│  فعالسازی لایسنس                               │  ← h1
│  کلید لایسنس را از فروشنده یا ایمیل خرید      │  ← body-sm, secondary
│  دریافت کردهاید.                              │
│                                               │
│                                               │
│  کلید لایسنس                                   │  ← label
│  ┌─────────────────────────────────────────┐ │
│  │ AB12-CD34-EF56-GH78                     │ │  ← LTR, mono, auto-dash
│  └─────────────────────────────────────────┘ │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │       فعالسازی    ←                     │ │  ← primary lg
│  └─────────────────────────────────────────┘ │
│                                               │
│  کلید ندارید؟ با ما تماس بگیرید              │  ← link
│                                               │
└───────────────────────────────────────────────┘
```

**Layout notes:**

- Input is `dir="ltr"`, `font-family: var(--font-family-mono)` (Vazirmatn is fine for Latin too, but tabular digits help), `letter-spacing: 0.05em` — **this is the only place letter-spacing is allowed**, because the content is Latin-ASCII, not Persian.
- Auto-format: as the user types, insert a `-` every 4 characters. Store the unformatted value.
- Paste of a key with spaces or lowercase works — the server normalizes (§File 04 §6.3).
- If arriving with `?license=` in the URL, the field is pre-filled and `فعالسازی` is auto-clicked after 500ms. Show a loading state on the button during validation.
- «با ما تماس بگیرید» opens a bottom sheet on mobile with a phone number, WhatsApp link, and email.

### 7.7 `PROVISIONING`

```
┌───────────────────────────────────────────────┐
│                                               │
│                                               │
│                                               │
│                                               │
│              [spinner / pulse]                │  ← centered
│                                               │
│         در حال آمادهسازی فضای کاری شما…        │  ← h2
│                                               │
│                                               │
│  ┌─────────────────────────────────────────┐ │
│  │  ✓  ساخت حسابها                         │ │
│  │  ✓  تنظیم انبار                         │ │
│  │  ◐  آمادهسازی فاکتورها                  │ │  ← step list
│  │  ○  تنظیمات نهایی                        │ │
│  └─────────────────────────────────────────┘ │
│                                               │
│         معمولاً کمتر از ۳۰ ثانیه طول میکشد.   │  ← caption, muted
│                                               │
│                                               │
└───────────────────────────────────────────────┘
```

**Layout notes:**

- No navigation away. If the user closes the tab and returns, they re-enter at this screen (or at `/app` if provisioning completed).
- Steps come from `GET /workspace/status` polling. Do not invent steps the backend does not report.
- After 30 seconds without completion, the caption text changes to «این مرحله کمی بیشتر از معمول طول کشیده. در حال تلاش مجدد…» and a support link appears.
- On failure: replace the spinner with a danger icon, show the error, and offer a «تلاش مجدد» button (calls `POST /workspace/provision`).

### 7.8 `APP` first view (post-provisioning)

```
┌───────────────┬───────────────────────────────┐
│  [Logo]       │  [نام کسبوکار]     [avatar]   │
│               ├───────────────────────────────┤
│  ▸ داشبورد    │                               │
│  ▸ فروش       │  خوش آمدید، علی.              │  ← h1
│  ▸ خرید       │  فضای کاری شما آماده است.      │  ← body, secondary
│  ▸ انبار      │                               │
│  ▸ مشتریان    │  ─── قدمهای بعدی ───          │  ← h3
│  ▸ گزارشها   │                               │
│               │  ┌─────────────────────────┐  │
│               │  │ ☐ اطلاعات کسبوکار…      │  │  ← onboarding
│               │  │ ☐ کالاها و خدمات…       │  │     checklist
│               │  │ ☐ موجودی اولیه…         │  │
│               │  │ ☐ تنظیم صندوق فروش      │  │
│               │  └─────────────────────────┘  │
│               │                               │
└───────────────┴───────────────────────────────┘
```

**Layout notes:**

- Sidebar on desktop (≥1024px), collapsible drawer on mobile.
- Sidebar items exactly match the enabled modules of the profile. **Nothing greyed out, nothing disabled, nothing hidden with a lock icon.** If a module is not enabled, it does not appear. This is the entire promise of the funnel — the user's first view should feel custom, not truncated.
- The welcome banner is one dismissible line, not a hero. Dismissal is stored per user.
- The onboarding checklist is the primary content. Each task is a card with a checkbox, a title, and (on expand) a one-line description and a CTA.
- If `tier_chosen` differs from `tier_recommended`, a single dismissible banner appears at the top of the dashboard: «شما بستهٔ X را انتخاب کردید. پیشنهاد ما Y بود.» with a link «مشاهدهٔ پیشنهاد».
- If `upgrade_suggested`, a similar banner with «ارتقا».

**Note:** The full application UI is out of scope for this document. This is only the first view. The app's design system will be its own document.

---

## 8. Motion and animation

Motion exists to explain transitions, not to decorate. Every animation must answer "what changed?" for the user.

### 8.1 Principles

1. **Fast by default.** 180–260ms for most transitions. Anything over 400ms is reserved for deliberate reveals (e.g. result screen content staggering).
2. **Ease-out for enters, ease-in for exits.** Content that appears decelerates into place; content that leaves accelerates away.
3. **No parallax, no bounce, no spring physics.** Persian UI in business contexts reads better without playful motion. Reserve spring for nothing.
4. **Reduced-motion is a first-class state, not an afterthought.** See §8.5.

### 8.2 Screen transitions

Advancing to a new question:

- Current content: `transform: translateX(0)` → `translateX(-16px)`, `opacity: 1` → `0`, `--duration-fast --ease-accelerate`.
- New content: `translateX(16px)` → `translateX(0)`, `opacity: 0` → `1`, `--duration-normal --ease-decelerate`, delayed 40ms.

Going back: reverse the directions.

The movement in RTL is **right-to-left** for forward navigation. A forward transition moves the old screen left and the new screen enters from the right. This matches how a Persian reader's eye travels across the page.

### 8.3 Micro-interactions

| Interaction            | Animation                                                                                     |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| Option card tap        | Background fades to `--color-selected-bg`, border color to primary, radio fill animates 120ms |
| Option card hover      | Elevation `--shadow-1` → `--shadow-2`, 120ms                                                  |
| Button press           | Scale 1 → 0.98, 80ms, back to 1 on release                                                    |
| Button loading         | Label fades out, spinner fades in, 100ms                                                      |
| Input focus            | Border color transition 120ms, focus ring fades in 120ms                                      |
| Progress bar fill      | Width transition `--duration-slow --ease-standard`                                            |
| Chip entering (RESULT) | Staggered fade-up, 40ms between chips                                                         |
| Toast entering         | Slide down 8px + fade, 180ms                                                                  |
| Modal entering         | Backdrop fade 180ms, content scale 0.96 → 1 + fade, 240ms                                     |

### 8.4 Loading states

- **Skeleton** over spinner for any content area that takes > 500ms and has a predictable shape.
- **Spinner** for actions without a predictable shape (button submissions).
- **Never show a loading state shorter than 200ms** — a flash of spinner is worse than no spinner. Delay the spinner's appearance by 200ms; if the operation completes first, no spinner appears.

### 8.5 Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Every transition must still leave the user in a comprehensible state when it happens instantly. Test with reduced-motion enabled on every screen.

---

## 9. Accessibility

Baseline is **WCAG 2.1 AA**. Not a stretch goal.

### 9.1 Language and direction

```html
<html lang="fa" dir="rtl"></html>
```

Set on every page. Do not rely on the browser default. `lang="fa"` is what allows screen readers to switch to Persian phoneme rules — without it, VoiceOver reads Persian text with English pronunciation and the flow becomes unintelligible.

For sections of Latin-only content (e.g. a license key):

```html
<span lang="en" dir="ltr">AB12-CD34-EF56-GH78</span>
```

### 9.2 Focus

- Every interactive element must have a visible focus state (`:focus-visible`).
- Focus order follows DOM order, which in RTL is right-to-left.
- The first focusable element on a new screen receives focus automatically **only if** the screen change is triggered by user action (SPA navigation). On page load, do not steal focus.
- Focus rings are 2px `--color-focus-ring` with 2px offset — visible against every surface.

### 9.3 Screen reader notes for Persian

- Test with **NVDA + Firefox** (best Persian support) and **VoiceOver + Safari** (as backup).
- Icons that have meaning must have `aria-label`. Icons that are decorative must have `aria-hidden="true"`.
- The progress indicator must announce as: `aria-label="پیشرفت: سؤال ۳ از ۶"`, and the bar itself is `aria-hidden="true"` (the text carries the meaning).
- Option cards use native radio input semantics — do not reimplement with divs and ARIA.
- Errors must be announced: use `role="alert"` on the inline error, and `aria-invalid="true"` + `aria-describedby` pointing to the error on the field.

### 9.4 Color and contrast

- All text meets AA. Critical text (primary CTA labels, error messages) meets AAA where feasible.
- **Color is never the only indicator.** The option card's selected state changes border color, background, and radio fill — three signals, one of which is structural.
- Focus rings are not color-only — the ring is a 2px stroke with an offset, which is a shape change.

### 9.5 Touch and pointer

- Minimum 44×44 CSS pixels for all tappable elements.
- Minimum 8px gap between adjacent tappable elements.
- Hover states must have touch equivalents — do not rely on hover to reveal critical information.

### 9.6 Forms

- Every input has a visible label. Placeholder is not a label.
- Autofill is supported via correct `autocomplete` values: `tel` for phone, `one-time-code` for OTP, `name` for full name, `organization` for business name.
- `inputmode="numeric"` on the phone and OTP inputs — this triggers the numeric keyboard on mobile, which materially improves completion rates.
- `autocapitalize="off"` and `spellcheck="false"` on the license key input.

### 9.7 Testing checklist

Before any screen ships:

- [ ] Navigable entirely by keyboard
- [ ] Focus visible on every interactive element
- [ ] Announced correctly by NVDA at least
- [ ] Works at 200% zoom without horizontal scroll
- [ ] Works with `prefers-reduced-motion: reduce`
- [ ] Passes axe-core or Lighthouse accessibility audit at ≥ 95
- [ ] Tested on a real mobile device, not just an emulator

---

## 10. Persian-specific typography and copy checklist

This is a review checklist for anyone shipping Farsi UI. Treat failures as bugs, not style preferences.

### 10.1 Arabic vs Persian characters

Persian and Arabic share most of the Unicode block but differ in three letters. Using the wrong character is a common copy-paste bug and breaks search:

| Wrong (Arabic) | Right (Persian) | Codepoint        |
| -------------- | --------------- | ---------------- |
| ي              | ی               | U+064A vs U+06CC |
| ك              | ک               | U+0643 vs U+06A9 |
| ة              | ه (usually)     | U+0629 vs U+0647 |

Enforce via a lint rule on all Farsi string resources.

### 10.2 Half-space (نیمفاصله)

Persian uses a **zero-width non-joiner (ZWNJ, U+200C)** to break the joining of letters within a compound word: «میشود» is correct, «میشود» is wrong. The ZWNJ is the Persian half-space.

Rules:

- Compounds with prefixes (`می`, `نمی`, `ب`) use ZWNJ: `میرود`, `نمیداند`, `بخوانید`.
- Plurals attached to words ending in silent `ه`: `خانهها` not `خانه ها`.
- Compound nouns: `صندوقفروش` (one concept) vs `صندوق فروش` — the current project prefers a **regular space** for multi-word concepts and ZWNJ only for grammatical compounds. Document the choice and apply consistently.

The input utility layer must accept ` ` (space) from users typing on mobile keyboards and normalize obvious cases, but the copy itself is authored with ZWNJ in the string resources.

### 10.3 Punctuation

- Persian question mark `؟` (U+061F), never Latin `?`.
- Persian comma `،` (U+060C), never Latin `,`.
- Persian semicolon `؛` (U+061B) in formal contexts.
- Double angle quotes `«...»` for quoted text, never `"..."`.
- Ellipsis `…` (U+2026), not three periods.
- **Never** use Latin `:` in Persian text — use `：`? No — Persian uses the same `:` shape but rendered in a Persian font, which is fine. The character is U+003A; the font determines the shape. Do not force a different codepoint.

### 10.4 Numbers and dates

- Displayed numbers use Persian digits (`۰۱۲۳...`).
- Dates use Jalali via `Intl` with `fa-IR-u-ca-persian`.
- Times use 24-hour format by default («۱۴:۳۰»). If 12-hour is required, use «۲:۳۰ بعدازظهر».
- Currency is Rial by default, displayed as `۱۲۳٬۴۵۶ ریال` with a thin space before the unit. Toman is optional and, if supported, must be a labeled toggle in settings — never silently switch.

### 10.5 Copy review checklist

Before any Farsi copy ships, review against this list:

- [ ] No Latin punctuation (`, ? ;`) inside Farsi strings
- [ ] Persian `ی` and `ک` used, not Arabic `ي` and `ك`
- [ ] ZWNJ applied in grammatical compounds (`میشود`, `نمیخواهد`, `کتابها`)
- [ ] No English word inside a Farsi string unless it is a proper noun or a term with no established Persian equivalent
- [ ] No forbidden terms from File 02 §12 («سند حسابداری»، «دفتر روزنامه»، «بدهکار»، «بستانکار»، «ترازنامه»)
- [ ] Numbers displayed with Persian digits
- [ ] Every string is ≤ its length budget on mobile without truncation
- [ ] Second-person plural (`شما`) throughout — no `تو`
- [ ] No exclamation marks (`!`) in business UI copy
- [ ] No emoji in error messages, CTA labels, or system notifications
- [ ] Ambiguous pronouns are replaced with nouns («آن» → «این تنظیمات»)

### 10.6 Microcopy tone

Briefly, for whoever writes the final strings:

- **Verb-first for CTAs:** «شروع کنید», «ادامه بدهید», «تلاش مجدد». Not «شروع» or «ادامه» alone (those read as commands, not invitations).
- **Confirm, then explain.** «حساب شما ساخته شد. اکنون فضای کاری آماده میشود.» Not «در حال ساخت حساب و آمادهسازی فضای کاری…».
- **Errors say what happened and what to do next.** «این شماره قبلاً ثبت شده است. وارد شوید؟» Not «خطا: شماره تکراری».
- **Never blame the user.** «کد وارد شده صحیح نیست» not «شما کد اشتباه وارد کردید».
- **Never use exclamation marks.** They read as shouting.

---

## 11. Performance budgets

These are acceptance criteria, not aspirations. Fail the budget, fix the page.

| Metric                                     | Budget          | Measurement           |
| ------------------------------------------ | --------------- | --------------------- |
| First Contentful Paint (mobile, 4G)        | ≤ 1.8s          | Lighthouse, throttled |
| Largest Contentful Paint (mobile, 4G)      | ≤ 2.5s          | Lighthouse            |
| Cumulative Layout Shift                    | ≤ 0.1           | Lighthouse            |
| Total Blocking Time                        | ≤ 200ms         | Lighthouse            |
| JS bundle (landing + questionnaire routes) | ≤ 180KB gzipped | `source-map-explorer` |
| Font weight (subset, variable)             | ≤ 80KB woff2    |                       |
| Total page weight (landing, cold cache)    | ≤ 400KB         |                       |

### 11.1 Implementation notes

- **Route splitting.** `LANDING` + `IN_PROGRESS` are one bundle (the funnel). `RESULT` + `SIGNUP` + `OTP` + `LICENSE_ENTRY` + `PROVISIONING` are a second bundle loaded on first completion of the questionnaire. `APP` is a third bundle, never loaded on the public pages.
- **Font loading.** Preload the variable woff2 with `<link rel="preload" as="font" type="font/woff2" crossorigin>`. Use `font-display: swap`. There is no acceptable alternative — a Farsi page rendering in Tahoma for 500ms on load is visibly broken.
- **Images.** No hero images on the landing page. The design is typography and color. If illustrations are later added, they must be inline SVG or AVIF/WebP.
- **Third-party scripts.** None on the funnel except the SMS provider (server-side only) and the analytics beacon (deferred, ≤ 15KB). No Google Fonts CDN — self-host.
- **Cold-load on Iranian ISPs.** Test on Irancell and MCI mobile data, not only on a fast office connection. Budgets above are for a reasonable mobile connection; on degraded networks, the page must remain functional, not pretty.

---

## 12. Handoff and implementation notes

### 12.1 Framework

Non-binding recommendation: **React + TypeScript + Vite** with **Tailwind CSS** configured to consume the design tokens as CSS custom properties. Tailwind's logical-property utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) align directly with the RTL rules in §4. If the team prefers CSS Modules or a different library, the token contract is the same.

### 12.2 Tokens as a JS object

Mirror §3 into `src/theme/tokens.ts` so component libraries and any canvas/SVG code can read the same values.

### 12.3 Component library

The twelve components in §6 should be built as a small internal library (`src/components/ui/`) with Storybook stories covering every state. This is the only way to keep the RTL rules honest across a growing team.

### 12.4 RTL test harness

Add a dev-only route `/rtl-debug` that renders every component with Latin content replaced by a Farsi equivalent of similar length, so reviewers can spot layout breaks without running real flows. A CI screenshot test against this route catches most RTL regressions.

### 12.5 Copy as data

All Farsi strings live in `src/i18n/fa/*.json`, keyed by component, not hardcoded in JSX. This is required for the ZWNJ and Persian-character lint rules (§10.1, §10.2) to run on the strings.

### 12.6 Accessibility CI

Run `axe-core` on each route in CI. Fail the build on any new violation at `serious` or `critical` level.

---

## 13. What is out of scope for v1

For clarity, so nobody expects it:

- Dark mode (light only in v1)
- Full application UI (this document covers the app's first view only)
- Multi-language switcher (Persian only)
- Custom illustration system
- Logo design
- Native mobile apps
- Email templates (only SMS is specified, in File 04 §8)
- Marketing pages beyond the landing page
- A/B testing infrastructure (specified in File 06 as a _future_ plan, not built in v1)

---

## 14. Changelog

| Version | Date | Change                                                                                                       |
| ------- | ---- | ------------------------------------------------------------------------------------------------------------ |
| 0.1     | —    | Initial design system, RTL rules, component library, screen specs, motion, accessibility, Persian typography |
