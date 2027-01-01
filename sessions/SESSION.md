# sessions/SESSION.md — S-174: fix `onboarding_complete_setup` businessName contract

## Status

Fixed and verified. The hook now sends camelCase `businessName`/`fiscalYearStart`/`coaTemplate`/`securityAnswers`, the fake backend enforces the Tauri contract, and the UI shows a clean Persian message for Tauri serialization failures while logging the raw error. Onboarding is 41/41 and the build passes. Commit `6e54e77`.

## Objective

- Fix the runtime error `missing required key businessName` when creating a profile.
- Ensure `onboarding_complete_setup` is invoked with camelCase `businessName` (and the other
  camelCase command args) and a non-empty trimmed value.
- Keep the Business Name input, RTL label, empty validation, and state binding in the form.
- Log the raw IPC error and show a clean Persian error for Tauri serialization/contract failures.
- Add regression tests that enforce the camelCase contract and the empty/filled validation cases.
- Commit locally; do not tag/release unless the user asks.

## Constraints / do-not-touch

- Keep backend `business_name: String` required; the data model requires a business name and the
  form collects it. Do not make the backend optional or silently default it.
- Do not change migrations, backend logic, dependencies, or the macOS-inspired profile selection UI.
- The mock handler accepts both key styles, but the fake backend/test contract must mimic real Tauri camelCase.
- No new dependencies. No build artifacts committed.
- `npm run verify:full` remains red from pre-existing god-module/ESLint/cargo debt; use targeted
  onboarding tests, build, and project checks as the S-174 gates.

## Context files read in order

1. `sessions/SESSION.md` (S-173)
2. `docs/STATE.md`
3. `docs/MAP.md` (L1/L4 onboarding rows/header)
4. `docs/BACKEND_DATA_PIPELINES.md` (onboarding/data-flow rows)
5. `docs/DECISIONS.md` (D-118/D-123/index)
6. `docs/LESSONS.md` (index/L-035)
7. `docs/CONVENTIONS.md` (commands, typing, tests)
8. `docs/PROJECT.md` (release/constraints)
9. `docs/ROADMAP.md` (onboarding row/changelog)
10. `src-tauri/src/commands/onboarding.rs` (`onboarding_complete_setup`/`complete_setup_inner`)
11. `src/onboarding/hooks/useCreateProfile.ts` + test
12. `src/onboarding/screens/CreateProfileScreen.tsx` + test
13. `src/onboarding/utils/errors.ts` + test
14. `src/lib/mock/onboardingHandlers.ts`

## Acceptance criteria

| # | Criterion | Result | Evidence |
|---|-----------|--------|----------|
| 1 | `createProfile` invokes `onboarding_complete_setup` with camelCase `businessName`, `fiscalYearStart`, `coaTemplate`, `securityAnswers`, and the other expected keys | ✅ | Hook test exact camelCase object; fake backend enforces all 7 keys (9/9 hook, 41/41 onboarding) |
| 2 | Filled form invokes with non-empty trimmed Business Name and succeeds; no `missing required key` error | ✅ | Clean-run integration test; fake backend would throw the original error on snake_case keys |
| 3 | Empty Business Name shows Persian validation and does not invoke the command | ✅ | New UI test asserts validation text and zero invokes |
| 4 | Tauri missing-key/serialization error logs raw and shows a clean Persian message, not the raw key error | ✅ | New UI test asserts raw console error and clean alert without `missing required key` |
| 5 | Onboarding suite/build/project checks pass; macOS profile selection UI untouched | ✅ | 41/41 onboarding; build passes; full suite 149/163 with 14 pre-existing failures; checks pass; LandingScreen untouched |
| 6 | S-174 records/decision/lesson appended and commit created | ✅ | This commit + clean status after push/commit |

## Notes

- `onboarding_complete_setup` signature: `business_name: String, currency: String, fiscal_year_start: String, coa_template: String, username: String, password: String, security_answers: Option<Value>`.
- Tauri v2 converts Rust snake_case parameters to camelCase command arguments unless `rename_all = "snake_case"` is used; the command has no rename attribute, so `businessName`/`fiscalYearStart`/`coaTemplate`/`securityAnswers` are required. The old hook used snake_case keys; Tauri reported the first missing key (`businessName`), and the other snake_case keys would also be wrong.
- The form's `validate()` rejects empty `businessName` with a Persian message; the new test locks this down and proves no IPC call occurs.
- `getErrorMessage` handles string/object/JSON errors; `getOnboardingErrorMessage`/`isTauriContractError` add a focused clean Persian message for Tauri contract/serialization failures while preserving raw console logging.
- Fake backend now enforces the 7 camelCase keys and throws a Tauri-style missing-key error; the old permissive both-styles mock masked this bug.
- Full suite: 14 failed / 149 passed (163) across the same 5 pre-existing files; baseline `586f83c` run of those files had 14 failed / 13 passed (27), so no S-174 regressions.

## Final status

Fixed and verified; committed as `6e54e77` (`S-174: fix onboarding_complete_setup camelCase contract`). The fix is frontend-only (camelCase payload + clean error mapping), with backend `business_name` kept required. No release/tag/push was requested; commit locally and report.