# CourtNotes independent review

Reviewed November 20, 2026, against `SPEC.md`, at commit `025a682` (`Raw agentic build output`). This review changes no application code or specification.

## Method and evidence limits

Inspected every application source file, tests, configuration, README, prompt log, and commit sequence. References below use repository-relative paths and one-based line numbers. `[PASS]` means the stated inspection or automated check supports the implementation; it does **not** imply a phone test. `[WARN]` means an acceptance requirement still needs runtime verification or has a concrete risk. `[FAIL]` would mean a demonstrated implementation defect. No confirmed application defect was found in the checks performed; this is not full device acceptance.

Executed in this checkout with Node v24.15.0 and npm 11.12.1:

- `npm run lint`: passed, exit 0, no diagnostics.
- `npm run typecheck`: passed, exit 0, no diagnostics.
- `npm test`: passed, all 13 tests, zero failures/skips. Tests execute the real model/store with injected in-memory storage, not AsyncStorage or mounted screens (`tests/journal.test.cjs:13`, `scripts/register-typescript.cjs:6`).
- `EXPO_OFFLINE=1 CI=1 npx --no-install expo start --go --port 8091`: Metro reached “Waiting on http://localhost:8091”; then stopped. No client connected and no native bundle was requested. This is a development-server smoke test only, using existing dependencies.
- `npx --no-install expo install --check`: could not complete; network access failed with `AggregateError [EACCES]`. This is an environment limitation, not evidence of incompatible dependencies.

Did not perform a clean-clone install, native export, Expo Doctor, dependency audit, browser rendering, simulator testing, or physical-phone testing. README's earlier results (`README.md:57`) are historical claims, not checks rerun here. No iPhone, keyboard, VoiceOver, native alert, gesture, offline-device, or force-close/reopen behavior was actually tested.

Checked SDK 58 documentation matching `package.json:11`: [SDK reference](https://docs.expo.dev/versions/v58.0.0/), [Router](https://docs.expo.dev/versions/v58.0.0/sdk/router/), [DateTimePicker](https://docs.expo.dev/versions/v58.0.0/sdk/date-time-picker/), and [AsyncStorage](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/). The latter two document Expo Go inclusion and the installed recommended versions, 9.2.1 and 2.2.0. Also checked the installed Router removal-hook contract in `node_modules/expo-router/build/react-navigation/core/usePreventRemove.d.ts:10`; the code uses this SDK's `repeat` callback and returned disable function correctly by inspection.

## Numbered acceptance criteria

1. **[WARN] Launch and runtime.** Setup commands and supported engine ranges are documented (`README.md:8`, `README.md:12`); SDK and entry point are recorded (`package.json:5`, `package.json:11`). Metro starts in this checkout. A clean install and opening the implemented home screen in Expo Go were not tested. The reported starter phone test is explicitly distinguished from CourtNotes testing (`README.md:71`).

2. **[PASS] Two screens — code inspection.** One stack declares history and editor (`src/app/_layout.tsx:15`); create and edit links target the same route (`src/app/index.tsx:11`, `src/app/index.tsx:42`). The optional ID selects title, original record, and save mode (`src/app/editor.tsx:13`, `src/app/editor.tsx:25`, `src/app/editor.tsx:131`). Navigation was not exercised on a device.

3. **[PASS] Empty journal — inspection and store test.** A missing key produces an empty journal (`src/lib/journal-model.ts:87`), without seeds. History supplies the exact empty sentence and Log Session action (`src/app/index.tsx:34`). The empty-store/hydration test passed (`tests/journal.test.cjs:38`). Button interaction is inspected only.

4. **[PASS] Loading protection — inspection and automated test.** Initial status is loading; history/editor render loading instead of the form/list (`src/lib/journal-store.ts:18`, `src/app/index.tsx:26`, `src/app/editor.tsx:17`). Loading copy/spinner exist (`src/components/court-ui.tsx:32`). Mutations reject until ready (`src/lib/journal-store.ts:55`), tested before and during hydration (`tests/journal.test.cjs:38`). Visual absence of an empty-state flash was not observed on a phone.

5. **[PASS] Create defaults — inspection and model test.** New drafts use local calendar components and blank duration/notes with null focus/rating (`src/lib/journal-model.ts:22`, `src/lib/journal-model.ts:43`). Editor captures this after hydration (`src/app/editor.tsx:18`, `src/app/editor.tsx:26`). Default/prefill test passed (`tests/journal.test.cjs:57`).

6. **[PASS] Required fields — inspection and validation test.** Validator supplies duration/focus/rating errors (`src/lib/journal-model.ts:54`); invalid submission returns without mutation, retains draft, announces the first error and scrolls to its field (`src/app/editor.tsx:66`). Inline errors render at `src/app/editor.tsx:193`. Required-field test passed (`tests/journal.test.cjs:64`); actual scrolling remains untested.

7. **[PASS] Duration boundaries — automated and inspected.** Whole-number validation enforces 1–1440 (`src/lib/journal-model.ts:54`). Tests cover both valid endpoints and blank, zero, negative, decimal, text and 1441 (`tests/journal.test.cjs:64`). Numeric keyboard is an input convenience, with validation still authoritative (`src/app/editor.tsx:145`).

8. **[PASS] Date validation — automated and inspected.** Calendar validation handles leap years and impossible days, and submission rejects dates after local today (`src/lib/journal-model.ts:26`, `src/lib/journal-model.ts:52`). Tests cover past/today, future and invalid dates (`tests/journal.test.cjs:73`). Native picker sets a maximum date (`src/components/date-field.tsx:20`); native selection itself is untested.

9. **[PASS] Focus selection — inspection and validator test.** Exactly the five specified focuses are defined (`src/lib/journal-model.ts:1`), rendered as single-value radio choices with checked state and a visible check mark (`src/app/editor.tsx:149`). All values pass validation (`tests/journal.test.cjs:80`). Taps were not run on a device.

10. **[PASS] Rating selection — inspection and validator test.** Buttons 1–5 replace one draft value, expose checked state and show “Selected: N / 5” beyond color (`src/app/editor.tsx:159`). Validator and tests enforce integer values (`src/lib/journal-model.ts:59`, `tests/journal.test.cjs:80`). Native interaction is untested.

11. **[PASS] Notes — inspection and automated test.** Multiline input, `maxLength={1000}`, prompt, count and full draft content are present (`src/app/editor.tsx:170`). Save trims whitespace (`src/lib/journal-model.ts:64`); tests cover optional/whitespace notes, 1000 and 1001 characters (`tests/journal.test.cjs:80`). Phone multiline editing and paste behavior are untested.

12. **[PASS] Successful creation — inspection and store tests.** Creation appends one UUID-backed record, awaits storage before publishing success, and editor awaits save before returning (`src/state/journal.tsx:10`, `src/lib/journal-store.ts:60`, `src/lib/journal-store.ts:82`, `src/app/editor.tsx:83`). History renders notice and requested card values (`src/app/index.tsx:48`, `src/app/index.tsx:58`). Store creation and pending-write tests passed (`tests/journal.test.cjs:126`, `tests/journal.test.cjs:174`). Screen transition/feedback is not runtime-verified.

13. **[PASS] Sort order — automated and inspected.** Sort uses descending date, parsed creation timestamp, then stable ID (`src/lib/journal-model.ts:98`); every mutation re-sorts (`src/lib/journal-store.ts:60`). Tie order and date edits are tested (`tests/journal.test.cjs:198`, `tests/journal.test.cjs:215`).

14. **[PASS] Edit prefill — inspection and model test.** Card passes ID; hydrated editor captures the matching session (`src/app/index.tsx:44`, `src/app/editor.tsx:25`). Draft copies all values including the entire note (`src/lib/journal-model.ts:43`), covered by `tests/journal.test.cjs:57`. No rendered-form test was performed.

15. **[WARN] Successful editing and restart.** Edit replaces the matching record, preserves ID/createdAt and publishes updatedAt only after the write (`src/lib/journal-store.ts:75`). Independent store reload tests verify unchanged count and edited values (`tests/journal.test.cjs:126`). These use memory storage; persistence through a full Expo Go restart remains unverified.

16. **[PASS] Unchanged cancel — code inspection only.** Dirty comparison is against the initial captured draft; unchanged, idle forms have no removal prevention (`src/app/editor.tsx:26`, `src/app/editor.tsx:36`). Cancel navigates without a storage call (`src/app/editor.tsx:48`, `src/app/editor.tsx:126`). Native navigation was not exercised.

17. **[WARN] Unsaved changes and supported back.** Removal protection requests the exact discard actions and retains draft on Keep Editing; confirmed discard repeats navigation (`src/app/editor.tsx:39`, `src/lib/confirm.ts:6`). iOS editor gesture is disabled (`src/app/_layout.tsx:17`), which the spec permits. The implementation matches the installed SDK hook contract, but Cancel/system-back/native-alert integration has no mounted or phone test. Verify both Keep Editing and Discard on the demo device.

18. **[PASS] Deletion confirmation — inspection and store test.** Delete exists only for an ID, uses the specified confirmation and exits only after remove succeeds (`src/app/editor.tsx:96`, `src/app/editor.tsx:184`). Cancel returns before mutation. Store removal is covered (`tests/journal.test.cjs:147`). Native confirmation-button behavior was not tested.

19. **[WARN] Last-session deletion and restart.** Removing the final entry stores an empty sessions array and history's empty component will render (`src/lib/journal-store.ts:87`, `src/app/index.tsx:34`). Empty reload is automated in memory (`tests/journal.test.cjs:147`). Force-closing and reopening Expo Go after deletion is still required.

20. **[WARN] Create persistence on phone.** AsyncStorage is wired directly into the store (`src/state/journal.tsx:1`, `src/state/journal.tsx:10`); successful persistence precedes success (`src/lib/journal-store.ts:61`). Memory-store reload tests pass (`tests/journal.test.cjs:126`), but no actual AsyncStorage or complete Expo Go close/reopen test was performed. Do not count this criterion as device-accepted yet.

21. **[PASS] Read failure — automated store tests and UI inspection.** Malformed/unsupported/duplicate/invalid records throw (`src/lib/journal-model.ts:87`); failure publishes error without writing and blocks mutations (`src/lib/journal-store.ts:35`, `src/lib/journal-store.ts:55`). Exact error copy and Retry are implemented (`src/components/court-ui.tsx:36`). Fault-injected reads and preserved raw contents pass (`tests/journal.test.cjs:90`). Error-screen taps remain untested.

22. **[PASS] Save failure — automated store tests and UI inspection.** Failed writes never publish candidate sessions or success (`src/lib/journal-store.ts:59`). Editor catch preserves draft, shows exact error and releases submission state for retry (`src/app/editor.tsx:80`). Failure/retry tests pass (`tests/journal.test.cjs:155`); draft preservation/error visibility are inspection findings, not mounted UI results.

23. **[PASS] Delete failure — automated store tests and UI inspection.** Failure retains saved sessions and no success notice; editor stays open with useful error and re-enables actions (`src/lib/journal-store.ts:59`, `src/app/editor.tsx:106`). Injected deletion failure/retry is covered (`tests/journal.test.cjs:155`). Native alert and retry interaction remain untested.

24. **[PASS] Rapid input — automated locking tests and UI inspection.** Synchronous store lock rejects overlapping operations (`src/lib/journal-store.ts:54`). Submission refs close the pre-render gap; actions disable and show Saving/Deleting state (`src/app/editor.tsx:67`, `src/app/editor.tsx:97`, `src/app/editor.tsx:179`). Gated pending-write tests pass for save and delete (`tests/journal.test.cjs:174`). Real rapid taps and pending navigation blocking were not tested on hardware.

25. **[PASS] Calendar dates — automated Node time-zone tests and inspection.** Display parses local noon, not UTC midnight (`src/lib/journal-model.ts:34`). Tests verify November 20 in Los Angeles, Honolulu and Kiritimati (`tests/journal.test.cjs:226`). Hydration accepts valid dates independently of today (`src/lib/journal-model.ts:79`, `tests/journal.test.cjs:116`). iPhone locale/Hermes rendering was not tested.

26. **[WARN] Long list and notes on screen.** FlatList virtualizes cards; preview is limited to two lines, and editor retains full notes (`src/app/index.tsx:28`, `src/app/index.tsx:73`, `src/app/editor.tsx:172`). Twenty records and 1000-character notes persist in store tests (`tests/journal.test.cjs:215`). Actual browsing, wrapping, editing and scrolling with these contents have not been observed.

27. **[WARN] iPhone layout.** SafeAreaProvider/SafeAreaView, scrolling editor and KeyboardAvoidingView are present (`src/app/_layout.tsx:12`, `src/app/editor.tsx:16`, `src/app/editor.tsx:124`). No 375×667 iPhone/simulator, notch/home-indicator, numeric keyboard or multiline keyboard test was run. Reachability of every control cannot be certified from static code.

28. **[WARN] Accessibility and styling.** Palette matches exactly; base text is 16, titles 28, controls generally have 44–52 point minimum dimensions (`src/components/court-ui.tsx:4`, `src/components/court-ui.tsx:43`, `src/app/editor.tsx:203`). Labels, checked states and non-color selection cues exist (`src/app/editor.tsx:145`, `src/app/editor.tsx:153`, `src/app/editor.tsx:163`). Text scaling is not disabled. VoiceOver order/announcements, contrast in rendered native controls and larger-text reachability remain untested; see finding 31.

29. **[PASS] Offline journal architecture — code inspection only.** Journal CRUD uses local AsyncStorage and UUID generation, with no application network client/backend calls (`src/state/journal.tsx:1`, `src/lib/journal-store.ts:35`, `src/lib/journal-store.ts:61`). README correctly distinguishes bundle availability from journal operation (`README.md:29`). Airplane-mode CRUD on an already-loaded phone was not tested.

30. **[PASS] Build integrity — executed checks and repository inspection.** Lint/typecheck pass and 13 tests pass; scripts are defined at `package.json:43`. Inspected tracked application/config files contain no apparent credentials, API keys, fabricated runtime tests or unrelated production integrations. README explicitly limits its runtime claims (`README.md:67`, `README.md:71`). This is not a full historical secret scan or dependency security audit. Dependency online compatibility check was blocked by network permissions as recorded above.

## Additional numbered findings: bugs, robustness, quality and workflow

31. **[WARN] Medium: large-text/small-screen history layout needs targeted verification.** History header and footer sit outside the FlatList (`src/app/index.tsx:18`, `src/app/index.tsx:47`), while content/notice/buttons grow with system text (`src/components/court-ui.tsx:46`, `src/components/court-ui.tsx:52`). At accessibility text sizes these fixed regions can consume most or all of a short viewport; only the list scrolls. Loading/error layouts also use a non-scrolling centered View (`src/components/court-ui.tsx:33`, `src/components/court-ui.tsx:37`, `src/components/court-ui.tsx:58`). This is a concrete layout risk, not an observed clipping failure. Test 375×667 with larger text, both success notices, empty/history/error states, and keyboard-open editor; verify every action and message is reachable before accepting criteria 27–28.

32. **[WARN] Medium: UI integration coverage is absent.** All automated tests import only model/store modules (`tests/journal.test.cjs:5`); no test mounts the provider, editor, date picker, confirmation helper or Router. Thus correct model behavior does not prove draft preservation on screen, first-error visibility, navigation prevention, disabled controls or success feedback. Prioritize device checks for Cancel/Keep Editing/Discard, native date picker, errors/retry and pending writes (`src/app/editor.tsx:39`, `src/app/editor.tsx:66`, `src/lib/confirm.ts:3`). No temporary fault controls were added during review.

33. **[PASS] Persistence/error-handling design is sound within one mounted provider.** Version/shape/duplicate-ID validation, hydration gating, synchronous single-writer rejection, write-before-publication, preserved edit identity, and non-destructive retry are clearly separated and tested (`src/lib/journal-model.ts:76`, `src/lib/journal-store.ts:35`, `src/lib/journal-store.ts:54`, `src/lib/journal-store.ts:76`). Missing session IDs show a safe not-found screen (`src/app/editor.tsx:119`). No automatic reset, empty-state persistence effect or optimistic data-loss path was found. Store reload tests are appropriately described as memory tests, rather than physical persistence tests.

34. **[PASS] React Native structure and performance are appropriate for this scope.** Non-route logic stays outside `src/app`, one provider owns stable store identity, and useSyncExternalStore provides consistent snapshots (`src/state/journal.tsx:9`, `src/state/journal.tsx:18`). FlatList uses stable IDs, notes previews are bounded, and model/store have no native dependency, enabling fault tests (`src/app/index.tsx:28`, `src/app/index.tsx:73`, `src/lib/journal-store.ts:23`). Whole-journal JSON writes and sorting are reasonable for the specified 20-entry scenario; no large-dataset performance claim is made. Shared UI components and typed draft/model keep duplication low.

35. **[WARN] Low: verification and dependency claims require reproducible follow-up.** README records three moderate inherited audit findings (`README.md:65`). This review did not rerun the audit or verify their present exploitability; do not treat them as newly confirmed vulnerabilities or as resolved. Online dependency checking was blocked here. Rerun the documented dependency/Doctor checks in a network-enabled environment; no forced upgrade is justified from this review alone (`README.md:46`). A clean-clone installation still needs verification for criterion 1.

36. **[PASS] Required build-history separation is visible.** Git history shows specification commit `c245650`, separate starter `4503910`, then raw implementation `025a682`, in that order, consistent with SPEC section 10. Prompt log identifies Codex and preserves earlier prompts (`prompt_log.md:3`, `prompt_log.md:53`). This session only writes REVIEW.md; code, SPEC.md and existing history remain unchanged.

37. **[WARN] Assignment completion remains outside application acceptance.** README explicitly leaves personal motivation, screen descriptions and reflection to the owner (`README.md:3`) and says video/portfolio/submission have not been completed (`README.md:87`). Its statement that REVIEW.md does not exist becomes historically stale when this review is saved; it has deliberately not been edited. These are documentation/submission follow-ups, not demonstrated app runtime bugs. No push, video, portfolio or course submission was performed or claimed by this review.

## Remaining acceptance work

Run SPEC section 8's full manual sequence on the documented demo iPhone or small iPhone simulator. In particular, physically force-close/reopen after create, edit and final deletion; exercise native confirmation/back behavior; browse 20 entries; edit a full-length note; test safe areas, keyboard-open controls, larger text and VoiceOver; and verify offline CRUD after the bundle loads. Exercise screen-level failure/retry and pending-navigation behavior with a development-only storage mock or test harness, without shipping diagnostic controls. Record observed results separately from this preserved review.
