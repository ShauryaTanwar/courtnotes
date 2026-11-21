# CourtNotes 🎾

CourtNotes is a mobile tennis practice journal built with React Native, Expo, and TypeScript. Players can record practice sessions, review their history, and keep notes about what to improve next.

Repository: https://github.com/ShauryaTanwar/courtnotes

## Purpose

CourtNotes connects tennis practice with a simple reflection habit. Recording the practice focus, duration, performance rating, and a short note makes it easier to remember what to work on during the next session.

## Features and Screens

### Session History

The home screen displays practice sessions sorted by practice date, newest first. Each card includes the date, practice focus, duration, performance rating, and a short notes preview.

Users can select **Log Session** to create an entry or tap an existing card to edit it. Loading, empty-journal, and storage-error states provide clear feedback.

### Session Editor

The editor supports creating and updating sessions with:

- Practice date
- Duration from 1 to 1440 whole minutes
- Practice focus: Serving, Groundstrokes, Volleys, Footwork, or Match Play
- Performance rating from 1 to 5
- Optional notes of up to 1000 characters

The form validates required fields and rejects invalid dates and durations. Saving updates the journal and returns to history. Editing preserves the session’s identity rather than creating a duplicate.

Leaving a modified form requests confirmation before discarding changes. Existing sessions can be deleted after confirmation.

## Design

CourtNotes uses a warm cream background, deep green primary elements, and tennis yellow accents. Rounded cards, readable labels, visible selection indicators, and large controls support quick use on a phone.

## Technology

- Expo SDK 58 (`expo ~58.0.26`)
- React Native 0.88.1
- React 19.3
- TypeScript
- Expo Router
- AsyncStorage 2.2.0
- React Native Community DateTimePicker 9.2.1
- Expo Crypto for unique session identifiers

The application uses local storage and does not require an application backend, API key, or user account for journal features. Expo development access uses a free Expo account.

## Installation

Install a Node.js version compatible with the project’s Expo SDK. The assignment specifies Node.js 22.13 or newer; the independent review ran its checks using Node.js 24.15.0.

Clone the repository and install dependencies:

```bash
git clone https://github.com/ShauryaTanwar/courtnotes.git
cd courtnotes
npm install
```

The repository is private, so cloning requires an authorized GitHub account.

## Running on an iPhone

Install Expo Go on the iPhone and sign into a free Expo account.

From the project directory, sign into the same account and start the development server:

```bash
npx expo login
npx expo start
```

Connect the computer and iPhone to the same Wi-Fi network. Scan the terminal’s QR code using the iPhone Camera app and open the project in Expo Go.

If the network blocks the direct connection, use:

```bash
npx expo start --tunnel
```

Keep the development server running while opening or reloading the project. The project’s SDK must match the version supported by the installed Expo Go app.

The target demonstration platform is a physical iPhone running Expo Go. No App Store publication or paid Apple Developer Program subscription is part of this project.

## Local Storage and Reliability

Journal entries are saved under the versioned storage key:

```text
courtnotes.sessions.v1
```

Each record contains a stable ID, practice date, duration, focus, rating, notes, and creation/update timestamps.

The implementation:

- Loads existing data before permitting changes.
- Validates stored data before displaying it.
- Waits for storage writes before reporting success.
- Prevents overlapping mutations and repeated submissions.
- Retains previously saved sessions if a write fails.
- Preserves form input when saving fails.
- Supports retrying failed operations.
- Avoids automatically deleting malformed or unsupported stored data.
- Treats practice dates as calendar dates to avoid UTC date shifts.

Journal operations use local storage rather than an external service. Once the development bundle is loaded, journal operations do not require a backend connection. Opening or reloading the project in Expo Go still requires access to its development bundle.

Local storage does not provide cloud backup or synchronization between devices.

## Automated Verification

Run the project checks with:

```bash
npm run lint
npm run typecheck
npm test
```

The independent review recorded:

| Check | Recorded result |
| --- | --- |
| ESLint | Passed |
| TypeScript | Passed |
| Automated tests | All 13 passed |
| Expo development-server smoke test | Metro started successfully |
| Online dependency compatibility check | Blocked by the review environment’s network permissions |

The tests exercise the actual journal model and store using injected in-memory storage. They cover validation, loading protection, persistence through store reloads, editing, deletion, failed operations, concurrent mutations, sorting, and calendar-date behavior.

These results are recorded in `REVIEW.md`. In-memory storage tests and a running development server do not establish successful native rendering or physical-device persistence.

## Independent Review and Remaining Verification

`REVIEW.md` preserves the independent agent’s original review against the numbered acceptance criteria in `SPEC.md`.

The review found no confirmed application defect in the checks it performed. It identified remaining verification work involving:

- Actual AsyncStorage persistence after fully closing and reopening Expo Go.
- Native navigation, discard confirmations, and date-picker interactions.
- Small-screen layouts with the keyboard open.
- Larger system text and VoiceOver behavior.
- Long lists and full-length notes.
- Screen-level storage failures and retry feedback.
- A clean-clone installation and online dependency checks.

The review also identified a potential large-text layout issue because fixed history-screen regions may reduce the space available for the scrolling list. This remains a verification concern rather than a confirmed rendering failure.

No claim is made here that these device checks have passed. The original review is preserved so its findings remain distinguishable from later testing and fixes.

## Phone Acceptance Test

The following sequence verifies the main user workflow:

1. Open the app and confirm the history screen loads.
2. Attempt to save a blank session and inspect the validation messages.
3. Add a valid session and verify its displayed values.
4. Add a session with an earlier practice date and check the sorting.
5. Edit a session and verify the entry updates without duplication.
6. Change a field, cancel, and test both Keep Editing and Discard.
7. Fully close Expo Go, reopen the project, and verify saved values.
8. Cancel a deletion, then confirm a deletion.
9. Restart again and verify the deleted session remains absent.
10. Delete the final session and verify the empty state.
11. Check keyboard visibility, scrolling, larger text, and long notes.

This is an acceptance procedure, not a completed test report.

## Project Structure

```text
src/
  app/            Screens and navigation layout
  components/     Shared interface components and date input
  lib/            Validation, journal model, storage logic, confirmations
  state/          React journal provider
tests/            Model and storage tests
scripts/          Test support
SPEC.md           Specification and acceptance criteria
REVIEW.md         Preserved independent review
prompt_log.md     Recorded AI prompts
```

## Development Process

The repository history separates the specification, Expo starter, and initial application implementation:

1. `c245650` — Specification before implementation.
2. `4503910` — Expo starter.
3. `025a682` — Raw agentic build output.

## Learning

An important distinction in this project is the difference between React state and persistent storage. State controls what appears on screen during a running session; persistent storage is what allows journal entries to remain available after restarting the app.

Expo Router also demonstrates file-based navigation: route files define screens, while layout files organize their shared navigation structure.

## Limitations

- Data is stored on one device without cloud synchronization.
- Removing application data can remove the journal.
- Device-specific behavior requires testing on the demonstration phone.
- AI coaching, social features, notifications, and App Store distribution are outside this version’s scope.

## Portfolio

CourtNotes is featured on the project portfolio:

https://shauryatanwar.github.io/Personal-Website/