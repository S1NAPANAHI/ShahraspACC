# docs/STATE.md

## Current phase

S-172 implementation and verification complete. Implementation commit `1c839ea`. S-171 is closed (`50df6be` implementation, `71cf6bf` audit, `586f83c` close).

## Active work

S-172: profile-creation error UX, full-screen control, and removal of duplicate vertical scroll bars. Implementation/tests/build/commit are complete (`1c839ea`); docs/records are finalized.

## Blockers

- `npm run verify:full` is not green: it stops at pre-existing god-module/ESLint debt (24 violations, none in S-172 files); cargo has 6 pre-existing document-numbering failures; full suite has 14 pre-existing failures.
- No local Windows clean-VM/installed build; no browser/Tauri GUI capture for full-screen or scrollbar visuals.
- The original profile-creation rejection object/string was not captured; root cause remains unconfirmed. The fix now surfaces/logs the real error and recovers duplicate/lost-response cases.
- S-170 clean-VM, S-157 pages, the deferred restore picker, and the pre-existing full-suite failures remain separate.

## Last known green

- Implementation commit `1c839ea` (`S-172: fix profile error display, add full-screen toggle, remove scrollbars`).
- Targeted checks green: `check:doc-freshness`, `check:research`, `check:session`.
- `pnpm vitest run src/onboarding` — 7 files / 37 tests passed.
- `pnpm build` — passes (chunk-size warning only).
- `cargo fmt --check` / `cargo clippy -- -D warnings` / `cargo test` — 478 passed / 6 pre-existing document failures; clippy/fmt exit 0 with pre-existing test warnings.
- `npm run verify:full` stops at `check:god-modules` (24 pre-existing violations, none S-172); not green.

## Test notes

- New/updated: `errors.test.ts` 9/9, `FullscreenToggle.test.tsx` 2/2, `useCreateProfile.test.ts` 9/9, `CreateProfileScreen.test.tsx` 4/4, `LandingScreen.test.tsx` 8/8.
- Full suite: 14 failed / 145 passed (159) across 5 unrelated files; baseline `586f83c` run of the same 5 files: 14 failed / 13 passed (27), identical failures.
- `pnpm lint` blocked by missing `eslint-plugin-react` (pre-existing environment/dependency gap; not run by `verify:full`).
- Cargo: 478 passed / 6 pre-existing document-numbering sequence failures.

## S-172 files

- `src/onboarding/utils/errors.ts`, `src/onboarding/utils/errors.test.ts`
- `src/onboarding/hooks/useCreateProfile.ts`, `src/onboarding/hooks/useCreateProfile.test.ts`
- `src/onboarding/screens/CreateProfileScreen.tsx`, `src/onboarding/CreateProfileScreen.test.tsx`
- `src/onboarding/App.tsx`, `src/onboarding/components/ProfileLoginScreen.tsx`
- `src/onboarding/components/ForgotPasswordModal.tsx`, `ResetPasswordModal.tsx`
- `src/components/ui/FullscreenToggle.tsx`, `FullscreenToggle.test.tsx`
- `src/components/shell/TopBar.tsx`, `src/onboarding/screens/LandingScreen.tsx`
- `src/index.css`
- `sessions/SESSION.md`, `sessions/RECON.md`, `sessions/HANDOFF.md`, `docs/STATE.md`
- `docs/DECISIONS.md` (D-121/D-122), `docs/LESSONS.md` (L-035)
- Targeted `docs/MAP.md`, `docs/ROADMAP.md`

## Pending

- Windows rebuild/repack and installed-app retest (profile creation, full-screen, scrollbars).
- Capture the real Tauri rejection if profile creation still fails; update `errors.test.ts`/HANDOFF if needed.
- Pre-existing debt: god-module/ESLint, 6 cargo document failures, 14 full-suite failures, S-170 clean-VM, S-157 pages, restore picker.

## New decisions

- D-121: shared IPC error extraction + broad duplicate recovery.
- D-122: full-screen toggle + hidden visual scrollbars with one internal scroll container.

## Palette

No new palette tokens. Global CSS hides scrollbars and enforces the workspace/onboarding scroll invariants; `--topbar-height` remains 64px.