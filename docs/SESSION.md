# docs/SESSION.md — S-120 Complete

> S-120 Persian digits option + separators wiring is complete and verified.
> `currency-display:persian_digits` setting now consumed by `SettingsMoneyText` wrapper;
> `MoneyText` stays pure presentational.

## Objective (completed)

Wire `currency-display:persian_digits` setting so MoneyText respects the user's toggle choice in `/profile` → Currency Display.

## Acceptance criteria (all met)

- `SettingsMoneyText` wrapper reads `currency-display:persian_digits` via `useSetting`, maps `true`→`digits='fa'`, `false`→`digits='en'`, passes to inner `MoneyText` ✅
- `MoneyText` stays pure presentational (no settings/Tauri calls) ✅
- Tests: default→Persian, 'true'→Persian, 'false'→Latin, toggle changes output ✅ (5 tests)
- `npm run verify:full` frontend checks green; `cargo test` 326 passed ✅
- D-098 recorded; MAP.md/STATE.md/ROADMAP.md updated ✅

## Baseline

- `7801daf` (S-119 close; verify green); recon commit `c78ae9a`

## What NOT to touch

- `posting.rs`, invoice/repair subsystems, `currency.rs`, `fx.rs`, `domain/account.rs`, `account_repo.rs`, migrations, Cargo.toml, package.json
- No Rust/backend changes; no new dependencies

## Proposed next-session tasks (TBD by human)

1. Wire existing callers (KpiCard, CalendarDayView, CalendarSummaryBar, CalendarDayPanel) to SettingsMoneyText so /profile toggle takes effect globally.
2. Real-time re-read of setting after save without remount.
3. Rial/Toman conversion Tauri command + UI usage (roadmap Phase 1 Iran-foundations).
4. Iranian COA template + fiscal year derivation from `fiscal:year_start`.

(End of file)
