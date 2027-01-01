# sessions/RECON.md — S-174: fix `onboarding_complete_setup` businessName contract

## Session ID and baseline

- Session: S-174
- Baseline commit: `93a1c60` (S-173 records; `origin/main` after push)
- researchRequired: [none]

## Files inspected

- `src-tauri/src/commands/onboarding.rs` (`onboarding_complete_setup` signature and `complete_setup_inner`)
- `src/onboarding/hooks/useCreateProfile.ts` and `useCreateProfile.test.ts`
- `src/onboarding/screens/CreateProfileScreen.tsx` and `CreateProfileScreen.test.tsx`
- `src/onboarding/utils/errors.ts` and `errors.test.ts`
- `src/lib/mock/onboardingHandlers.ts` and `src/lib/ipc/onboarding.ts`
- `docs/MAP.md` (L1/L4 onboarding rows), `docs/ROADMAP.md` (onboarding row/changelog),
  `docs/DECISIONS.md` (D-118/D-123/index), `docs/LESSONS.md` (index/L-035),
  `docs/CONVENTIONS.md`, `docs/PROJECT.md`, `docs/STATE.md`, `sessions/SESSION.md` (S-173)
- `src/onboarding/screens/LandingScreen.tsx` / `ProfileBubble.tsx` (profile-selection UI context)

## Root cause

`onboarding_complete_setup` is declared with Rust parameters:

```rust
business_name: String,
currency: String,
fiscal_year_start: String,
coa_template: String,
username: String,
password: String,
security_answers: Option<serde_json::Value>,
```

Tauri v2 exposes these snake_case Rust parameters to the frontend as camelCase command
arguments: `businessName`, `currency`, `fiscalYearStart`, `coaTemplate`, `username`,
`password`, `securityAnswers`.

`createProfile` currently passes `business_name`, `fiscal_year_start`, `coa_template`, and
`security_answers`. Tauri therefore reports the first missing required key
(`businessName`); after fixing that key, the other snake_case keys would also be missing.
The form already has a Business Name input, `formData.businessName`, trimming/validation,
and a Persian empty-field error, so the UI is not the primary defect. The backend contract
correctly requires a business name (the data model has `business_name` on users/workspaces);
the fix is frontend key alignment, not making the backend optional.

## Assumptions

- Tauri v2 uses camelCase for these command arguments; the reported `missing required key businessName`
  confirms the expected key.
- The Business Name field is part of the required onboarding data model and should stay required.
- The mock handler accepting both key styles is permissive; the test fake should enforce camelCase like Tauri.
- A clean contract-error mapper should not swallow real backend/database/duplicate errors.

## Risks and fragile areas

- Changing payload keys requires updating the hook test and the screen fake backend; otherwise
  tests will keep asserting the buggy snake_case contract.
- The fake backend must mimic Tauri's missing-key behavior or the regression can return.
- The clean-error mapping must target only Tauri serialization/contract strings, not real
  `AppError` messages or duplicate-username recovery.
- No backend/migration/dependency changes; the profile-selection UI should remain untouched.

## Proposed blast radius

- `src/onboarding/hooks/useCreateProfile.ts` (camelCase payload + comment).
- `src/onboarding/utils/errors.ts` / `errors.test.ts` (contract-error detection/friendly mapper + tests).
- `src/onboarding/screens/CreateProfileScreen.tsx` (use friendly mapper; log raw).
- `src/onboarding/CreateProfileScreen.test.tsx` / `useCreateProfile.test.ts` (camelCase contract,
  empty validation, clean missing-key error).
- SESSION/RECON/STATE/ROADMAP/DECISIONS/LESSONS records.
- No backend, migration, dependency, mock production behavior, or profile-selection UI changes.

## Open questions

None. The data model and form both require Business Name; keep it required.

## 7. Web Research Performed

| Trigger | Query | Sources | Findings | Decision impact |
|---|---|---|---|---|
| R3 | "Tauri v2 invoke argument naming camelCase Rust snake_case" | Tauri docs, "Calling Rust from the Frontend" (https://tauri.app/develop/calling-rust/, accessed 2027-01-01) | Arguments are passed as a JSON object with camelCase keys by default; snake_case requires `#[tauri::command(rename_all = "snake_case")]`. This command has no `rename_all`, so `businessName`/`fiscalYearStart`/`coaTemplate`/`securityAnswers` are the expected keys. | Confirms the frontend camelCase fix and the decision to keep the backend required; no backend rename is needed. |

## Gap Analysis

| # | Gap | Category | Severity | Why it matters | Recommendation | Needs human decision? |
|---|---|---|---|---|---|---|
| 1 | Test fake accepted snake_case keys, so the contract mismatch was not caught | Test coverage | high (repeatable) | The runtime error would regress silently. | Make the fake backend enforce camelCase/Tauri missing-key behavior and add hook/UI contract tests. | no |
| 2 | Tauri serialization errors were shown raw to users | UX / error handling | medium | Users saw technical key/serialization text instead of a clean message. | Add a focused contract-error mapper and test; keep raw logging. | no |
| 3 | `verify:full` remains red from pre-existing debt | Verification / build | high (pre-existing) | Full verify cannot be the S-174 gate. | Use targeted onboarding tests/build/checks; record pre-existing debt. | no — pre-existing |

## 11. Recon self-check

- [x] Baseline commit recorded
- [x] Root cause identified from backend signature + frontend payload
- [x] Files inspected listed
- [x] Assumptions stated
- [x] Risks/fragile areas stated
- [x] Proposed blast radius stated
- [x] Open questions stated
- [x] No web research required
- [x] Gap Analysis block present with required columns
- [x] No `<...>` or `{{...}}` placeholders remaining

## Final status

Root cause confirmed and fixed in commit `6e54e77` (`S-174: fix onboarding_complete_setup camelCase contract`). Onboarding 41/41, build green, full suite 14 pre-existing failures/149 passed. No release/tag/push requested.