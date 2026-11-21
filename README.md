# CourtNotes

Initial implementation of the two-screen local tennis journal specified in `SPEC.md`. This README contains technical setup and verification notes. The owner's personal motivation, screen descriptions, and learning reflection remain for the owner to write.

## Requirements and installation

- Windows PowerShell, macOS, or Linux; Node.js and npm.
- Assignment minimum: Node **22.13 or newer**. The installed Expo package requires `^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0`; React Native requires `^22.13.0 || ^24.3.0 || >=26.0.0`. This checkout was checked with **Node v24.15.0** and **npm 11.12.1**.
- **Expo SDK 58**, `expo@58.0.26`, **React Native 0.88.1**, **React 19.3.0**, **TypeScript 6.0.3**. Versions are recorded in `package-lock.json`.
- Expo Go on an iPhone with SDK 58 support. No paid Apple Developer account or native build is required. AsyncStorage 2.2.0, DateTimePicker 9.2.1, and Expo Crypto are included in SDK 58's Expo Go environment and were added with `npx expo install`.

From a fresh clone:

```powershell
cd "C:\Users\shaur\Documents\15113\CourtNotes\courtnotes"
npm ci
npx expo login
npx expo start --go
```

Use your actual clone path if different. Enter credentials yourself. Sign into the same Expo account in Expo Go. Keep the computer and phone on the same Wi-Fi, allow Expo Go's Local Network access, and scan the QR code with the iPhone Camera. Allow Node through Windows Firewall on the private network if prompted. Keep Metro running while loading or reloading the app.

If the network blocks a direct connection, stop Metro with Ctrl+C and use:

```powershell
npx expo start --go --tunnel
```

Scan the new QR code. Tunnel mode requires internet on both devices and may reload more slowly. A tunnel has not been tested in these sessions. The journal itself needs no network after its bundle has loaded.

## Implementation map

- `src/app/_layout.tsx`: one Expo Router stack, safe-area provider, dark status-bar text, and shared journal provider. Routes are `index` and `editor`. Editor back-swiping is disabled; the visible Cancel action and supported system back navigation use removal protection.
- `src/app/index.tsx`: session history, loading/error/retry/empty states, date-sorted cards, success feedback, and a fixed Log Session action outside the scrolling list.
- `src/app/editor.tsx`: one form for both creation and editing, selected using the optional `id` route parameter. Local React state holds the draft and field errors; the original draft is captured after hydration. `usePreventRemove` protects unsaved changes and pending writes. Save/delete only navigate after storage resolves. Native alerts confirm discard and deletion.
- `src/components/date-field.tsx`: SDK-compatible native date picker inside the editor. Calendar dates are converted to local noon, with today's date as the maximum. `date-field.web.tsx` supplies a validated text-date fallback for web.
- `src/components/court-ui.tsx`: shared cream/green/yellow styling, text, controls, and loading/error UI. Editor fields scroll in a `KeyboardAvoidingView`; both screens respect safe areas.
- `src/lib/journal-model.ts`: typed data model, draft validation, strict stored-data validation, local calendar date conversion, and deterministic sorting. Notes are trimmed on save and limited to 1000 characters.
- `src/lib/journal-store.ts`: persistence logic with injected storage for testing. Loads and validates one versioned JSON object at **`courtnotes.sessions.v1`**. A synchronous mutation lock rejects duplicate concurrent writes. Candidate changes reach shared state only after `setItem` succeeds. Read/parse failures block mutations; retry never clears invalid data. Failed saves/deletes preserve the previous journal. Updates retain ID and creation time; IDs use Expo Crypto UUIDs.
- `src/state/journal.tsx`: supplies the AsyncStorage-backed store through context and subscribes React via `useSyncExternalStore`. Draft state is temporary; successfully saved data persists in AsyncStorage across app restarts. AsyncStorage is local, unencrypted storage; the app sends no journal data to a backend.

There are no fake initial sessions, reset-data controls, diagnostic screens, backend integrations, or credentials. Failure injection exists only in the Node tests. The original starter remains available in Git history.

## Automated verification

Run:

```powershell
npm run typecheck
npm run lint
npm test
npx expo install --check
npx expo-doctor
npx expo export --platform ios --output-dir .expo/ios-build-check
```

Results on November 20, 2026:

- **TypeScript passed** with no errors.
- **ESLint passed** with no errors or warnings. The starter's failing web-tab and color-scheme examples were removed when replacing the starter with CourtNotes.
- **13 Node tests passed.** They exercise the actual model and storage engine with injected in-memory storage: writes blocked before/during hydration; invalid JSON, versions, IDs and fields retained without writes; read retry; failed create/edit/delete and retry; no early publication before write success; rapid save/delete rejection; create/edit/delete persistence across store reloads; ID/timestamp preservation; sorting and date edits; duration/date/focus/rating validation; notes trimming and limits; 20 records and long notes; and calendar-day handling in Los Angeles, Honolulu, and Kiritimati.
- **Expo dependency compatibility passed:** `Dependencies are up to date`.
- **Expo Doctor passed all 20 checks**.
- **Metro started successfully**, and **iOS production export succeeded**, producing a Hermes bundle. This verifies bundling, not native runtime behavior or device installation. The export is ignored under `.expo/`.
- npm's install reported the same **three moderate dependency audit findings** inherited from the SDK 58 starter (`expo` → `@expo/fingerprint` → `minimatch`). No forced downgrade was applied. The earlier audit identified [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249). Expo's ESLint 9 dependency also emitted a support/deprecation warning when first installed.

The tests do not mount the React Native screens or emulate an iPhone. A browser visual preview was attempted but not completed: the browser automation host was unavailable, and Computer Use then ended because it could not establish Chrome's current URL confidently enough to enforce its policy. No visual or device test is claimed from that attempt.

## Phone verification still required

The owner reported that the **original Expo starter runs on their iPhone** before this implementation. The implemented CourtNotes screens have **not** been tested on an iPhone or simulator by Codex.

Follow the routine manual test in `SPEC.md`, especially:

1. Confirm loading and empty states, navigate to Log Session, and check initial defaults and all validation messages.
2. Create two entries on different dates, edit one, and verify sort order and no duplicate entries.
3. Change a field, choose Cancel, exercise Keep Editing and Discard, and check supported system back behavior. Verify the native date picker and no future-date selection.
4. Confirm/cancel deletion, delete the final entry, and check success messages and the empty state.
5. Fully close and reopen Expo Go after saving, editing, and deleting; verify every saved field persists. Store reload tests above do not substitute for this physical-device test.
6. Check a small iPhone viewport, keyboard open on duration/notes, access to all actions, 1000-character notes, and a list of at least 20 sessions. Verify larger text and VoiceOver labels/selected states.
7. Confirm normal journal operations work without a network after loading the development bundle. Screen-level error messages, unsaved-change alerts, pending-write navigation blocking, and retry behavior still require device verification; the underlying failure paths were tested with injected storage.

## Repository workflow

`SPEC.md` and existing history are preserved. The separate starter commit is `4503910` (`Add Expo starter before CourtNotes implementation`). The initial implementation is committed as **`Raw agentic build output`**. Actual prompts are recorded verbatim in `prompt_log.md`, with Codex identified as the tool.

No `REVIEW.md` has been created. The independent review belongs in a fresh chat, before any later review-driven fixes. No personal reflection, demo video, portfolio entry, push, or course submission has been fabricated or completed here.

SDK references used: [SDK 58](https://docs.expo.dev/versions/v58.0.0/), [Router](https://docs.expo.dev/versions/v58.0.0/sdk/router/), [AsyncStorage](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/), [DateTimePicker](https://docs.expo.dev/versions/v58.0.0/sdk/date-time-picker/), and [Crypto](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/).
