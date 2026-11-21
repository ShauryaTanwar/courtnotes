# CourtNotes 🎾

CourtNotes is a mobile tennis practice journal built with React Native and Expo. It lets players record practice sessions and keep track of what to improve next.

## Why I Chose This Idea

I chose CourtNotes because tennis has been a big part of my life, and I wanted to build something I could actually use after practice. Recording a quick note on my phone would help me remember what went well and what I should focus on during my next session.

## Screens

### Session History

The home screen displays saved practice sessions, with the most recent practice dates first. Each session card shows its date, practice focus, duration, performance rating, and a short preview of any notes.

Users can tap **Log Session** to create an entry or tap an existing session to open it for editing. An empty journal displays a message encouraging the user to record their first practice.

### Session Editor

The editor supports creating and editing practice entries. Users enter:

- Practice date
- Duration in minutes
- Practice focus: Serving, Groundstrokes, Volleys, Footwork, or Match Play
- Performance rating from 1 to 5
- Optional notes about what went well and what to improve

Saving returns to the history screen. Existing sessions can also be deleted after confirmation. Leaving a modified form prompts the user to keep editing or discard the changes.

## Design

CourtNotes uses a cream background, deep green primary elements, and tennis yellow accents. The design emphasizes readable session cards, clear form labels, and large controls that are convenient to use on a phone.

## Technology

- React Native
- Expo
- TypeScript
- Expo Router
- Local persistent storage

The generated starter used **Expo SDK 58**. The final installed Expo version can be checked with:

```bash
npm list expo
```

## Setup and Running

### Requirements

- Node.js 22.13 or newer, subject to the installed Expo SDK's requirements
- npm
- A free Expo account
- Expo Go on an iPhone for the intended demonstration

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/ShauryaTanwar/courtnotes.git
cd courtnotes
npm install
```

Sign into Expo:

```bash
npx expo login
```

Start the development server:

```bash
npx expo start
```

Sign into the same Expo account in Expo Go. Connect the iPhone and computer to the same Wi-Fi network, then scan the terminal's QR code using the iPhone Camera app.

If a direct connection does not work, restart using tunnel mode:

```bash
npx expo start --tunnel
```

Keep the development server running while using the app through Expo Go.

## Demo Platform

The intended demo platform is a physical iPhone running Expo Go. A simulator is an alternative if the phone connection is unavailable. Actual device testing is separate from generating and inspecting the code.

## Data Persistence

Saved practice sessions are intended to remain available after closing and reopening the app. Journal features use local storage rather than a backend or account system.

Persistence can be demonstrated by saving a session, completely closing Expo Go, reopening the same project, and checking that the session still appears with the same values.

Local storage does not provide cloud backup or synchronization between devices.

## Verification

The main verification steps are:

1. Create a valid session and confirm it appears in history.
2. Edit a session and confirm it updates without creating a duplicate.
3. Check required fields and invalid duration values.
4. Confirm that canceling edits preserves the previously saved session.
5. Cancel a deletion, then confirm a deletion.
6. Close and reopen Expo Go to check persistence.
7. Check that all controls remain accessible with the keyboard open.

This checklist describes the intended verification procedure; it is not a claim that every check has passed.

## Development and AI Use

Codex assisted with project setup and implementation. The project specification is documented in `SPEC.md`.

The assignment's independent review belongs in `REVIEW.md`, and the actual prompts used during development belong in the prompt log. Review findings and runtime testing should be assessed separately: code inspection alone cannot confirm behavior on an iPhone.

## What Surprised Me

The most surprising concept was the difference between screen state and persistent storage. A session can appear on the screen because it exists in memory, but keeping it after an app restart requires a separate storage operation. That made me think more carefully about when an entry should count as successfully saved.

I also found file-based navigation interesting. Organizing screens as routes makes the structure easier to follow, while shared layouts control how users move between those screens.

## Scope

CourtNotes focuses on recording and reviewing tennis practice. Cloud synchronization, social features, AI coaching, and App Store publishing are outside the scope of this version.