# sessions/RECON.md — S-172: profile creation error UX, full-screen control, and scrollbar cleanup

## Session ID and baseline

- Session: S-172
- Baseline commit: `586f83c` (S-171 close)
- researchRequired: [R3]

## Files inspected

- `sessions/SESSION.md` (S-171), `docs/STATE.md`, `docs/MAP.md` (L1/L2/L4 onboarding,
  shell, test rows), `docs/BACKEND_DATA_PIPELINES.md` (onboarding rows),
  `docs/DECISIONS.md` (index/last entries), `docs/LESSONS.md` (index/last entries),
  `docs/CONVENTIONS.md`, `docs/PROJECT.md`, `docs/ROADMAP.md` (onboarding row/changelog),
  `docs/GAPS.md`
- `src/onboarding/utils/errors.ts` (new), `src/onboarding/utils/errors.test.ts` (new)
- `src/onboarding/hooks/useCreateProfile.ts`, `useCreateProfile.test.ts`
- `src/onboarding/screens/CreateProfileScreen.tsx`, `CreateProfileScreen.test.tsx`
- `src/onboarding/App.tsx`, `ProfileLoginScreen.tsx`, `ForgotPasswordModal.tsx`,
  `ResetPasswordModal.tsx`, `LandingScreen.tsx`
- `src/components/shell/TopBar.tsx`, `src/components/ui/FullscreenToggle.tsx`,
  `FullscreenToggle.test.tsx`, `src/index.css`
- `src-tauri/src/commands/onboarding.rs` (`onboarding_complete_setup`/`complete_setup_inner`),
  `src-tauri/src/error.rs` (`AppError` serialization), `src-tauri/src/lib.rs` (command
  registration), `src-tauri/tauri.conf.json` (window/fullscreen context)
- `docs/MAP.md` registry rows for the new modules

## Assumptions

- Tauri v2 can reject with an `AppError` object, a plain string, an `Error`, or a
  JSON-serialized payload; the UI must not assume `Error`.
- A lost IPC response can leave the profile committed while the client sees an error;
  retrying with the same stable username must recover, not duplicate.
- The installed Windows build is not available in this Linux environment; source build
  and jsdom tests are the verification boundary.
- No browser/pixel tool is available; CSS was verified in the built bundle and layout
  reasoned from the DOM/structure.
- Hiding scrollbars visually is acceptable per the user; wheel/keyboard scrolling must
  remain functional via internal scroll containers.

## Risks and fragile areas

- Broad duplicate matching could misclassify an unrelated error; narrowed to
  `username already exists`, `duplicate username`, and the exact SQLite
  `UNIQUE constraint failed: users.username` text, with a false-positive test.
- Global `html, body { overflow: hidden }` is safe only because the shell `main` and
  onboarding roots are internal scroll containers. A future surface relying on body
  scroll must add its own scroller.
- `[data-workspace]>div` uses `100dvh - var(--topbar-height)` and `min-height: 0`;
  `--topbar-height` is defined in `tokens.css` (64px). Browser/zoom differences remain
  unverified without a GUI run.
- Full-screen is hidden outside Tauri (intended); the dynamic import keeps the Tauri
  window API out of the initial bundle.
- The actual profile-creation rejection remains unconfirmed; the fix surfaces it and
  recovers duplicates, but does not prove the original cause is gone.

## Proposed blast radius

- Primary: onboarding create/profile/login error paths (`CreateProfileScreen`,
  `App`, modals), `useCreateProfile`, new `utils/errors.ts`.
- UI: `TopBar`, `LandingScreen`, new `FullscreenToggle`, global `index.css`.
- No backend/migrations/command/config/dependencies.
- Verification: onboarding suite 37/37, build, built-CSS grep, full-suite baseline
  comparison, targeted checks; full GUI/Tauri retest deferred.

## Open questions

- If profile creation still fails after this build, what is the exact Tauri rejection
  object/string (and whether a profile row was committed)? The UI now shows it.
- Should the Windows rebuild/repack be done on a Windows machine or CI, and who signs
  the installer?
- Are the two pre-existing full-suite failures (product store/form, e2e selectors,
  trial-balance undefined component, dashboard metrics) to be fixed in a separate session?

## 7. Web Research Performed

| Trigger | Query | Sources | Findings | Decision impact |
|---|---|---|---|---|
| R3 | "CSS scrollbar-width none accessibility keyboard scrolling" + "CSS overflow hidden scroll container keyboard" | MDN `scrollbar-width` (https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-width, accessed 2027-01-01); MDN `overflow` (https://developer.mozilla.org/en-US/docs/Web/CSS/overflow, accessed 2027-01-01) | `scrollbar-width: none` hides the bar but the element remains scrollable; MDN warns it can make content hard/impossible to scroll without an alternative and ties it to WCAG 2.1.1 keyboard access. `overflow: hidden` creates a scroll container when content overflows (focusable content scrolls into view), while `overflow: clip` does not; `overflow-y: auto` keeps wheel/keyboard scrolling and a visual bar that can then be hidden. | Use internal `overflow-y: auto` scrollers (`main`, onboarding roots) and hide only the visual bar; do not rely on `overflow: hidden`/`clip` as the app's sole scroll container. Full-screen uses Tauri's existing `setFullscreen`, not a new API/dependency. |

Note: `websearch` returned HTTP 403; `webfetch` was used for the two MDN pages.

## Gap Analysis

| # | Gap | Category | Severity | Why it matters | Recommendation | Needs human decision? |
|---|---|---|---|---|---|---|
| 1 | Original Tauri rejection object/string behind `undefined` not captured; root cause unconfirmed | Data integrity / verification | medium (mitigated) | The UI no longer lies and duplicates recover, but if the failure has another cause it will surface as a real error; the exact cause remains unknown. | Display/log the full error via `getErrorMessage`; recover duplicate/lost responses; ask for the exact rejection if it recurs. | no — mitigation chosen; capture if it recurs |
| 2 | No browser/Tauri-installed GUI capture for full-screen/scrollbars | Verification / non-functional | medium | Built CSS/tests pass, but visual behavior and Windows WebView2 behavior are not observed. | Retest in the installed Windows build; add a browser/OS screenshot if a tool becomes available. | no — deferred to installed-app run |
| 3 | `npm run verify:full` blocked by 24 pre-existing god-module violations; cargo test has 6 pre-existing document failures; full suite has 14 pre-existing failures | Scope realism / build | high (unrelated) | Full verify cannot go green in S-172; the debt predates S-172. | Out of scope; record deferred; do not fix adjacent files. Verify the remaining gates individually. | no — pre-existing debt, not a S-172 gap |
| 4 | Global scrollbar hiding is a global CSS invariant; future surfaces relying on body scroll could break | Accessibility / non-functional | medium | Hiding bars is visual-only, but `html, body { overflow: hidden }` can remove the only scroller if a page lacks an internal container. | Keep all scrollable surfaces as internal `overflow-y: auto` containers; document the invariant; review new pages. | no — documented invariant |

## 11. Recon self-check

- [x] Baseline commit recorded
- [x] Files inspected listed (paths only)
- [x] Assumptions stated
- [x] Risks/fragile areas stated
- [x] Proposed blast radius stated
- [x] Open questions stated
- [x] Web research performed for applicable trigger (R3; two MDN sources)
- [x] Gap Analysis block present with required columns
- [x] No `<...>` or `{{...}}` placeholders remaining

## Final status

- S-172 implementation and verification complete; code/tests/docs committed with
  `S-172:` prefixes.
- Onboarding 37/37; build green; targeted checks green; full-suite failures proven
  pre-existing at `586f83c`.
- `verify:full` blocked by pre-existing god-module debt, not S-172.
- Installed-app GUI/Windows rebuild deferred; actual profile-creation root cause still
  unconfirmed but the user now sees the real error and duplicates recover.