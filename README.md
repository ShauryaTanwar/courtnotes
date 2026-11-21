# CourtNotes: Expo starter preparation

This repository is ready for the owner's first iPhone test of the default Expo starter. CourtNotes has not been implemented. The generated Home and Explore screens, components, assets, and navigation are unchanged. Do not run `reset-project` before testing these examples.

`SPEC.md` is preserved byte for byte. The original Git repository and specification commit remain in the history. The actual preparation prompt is in `prompt_log.md`, identifying Codex as the tool used. App motivation, CourtNotes screen descriptions, and the assignment learning reflection remain for the owner to write in their own words.

## Environment and scaffold

Prepared on Windows with PowerShell on November 20, 2026:

- Node.js: **v24.15.0**; npm: **11.12.1**.
- The assignment requires Node **22.13 or newer**. SDK 58's documented minimum is **22.13.x**. The installed `expo@58.0.26` declares `^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0`; `react-native@0.88.1` declares `^22.13.0 || ^24.3.0 || >=26.0.0`. Node 24.15.0 satisfies both. See the [SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/).
- `create-expo-app@latest` resolved to **5.0.0** and selected its default SDK 58 starter. Installed: **Expo 58.0.26**, **React Native 0.88.1**, **React 19.3.0**, **TypeScript 6.0.3**.

The scaffold command, run from this repository, was:

```powershell
npx --yes create-expo-app@latest ..\courtnotes-expo-starter-temp-20261120 --no-install --yes
```

No template flag was supplied. The generated `AGENTS.md` was read before continuing. The sibling's contents were copied into this root without its `.git`, and without overwriting existing documents. `npm install` installed dependencies here. The generated temporary project name remains in `package.json` and `app.json` to preserve the starter metadata. Running `npm run lint` installed Expo's standard ESLint dependencies and generated `eslint.config.js`; those tooling additions and the lockfile are committed.

## Test on your iPhone

Install or update **Expo Go** from the iPhone App Store. Create a free Expo account if needed. Enter credentials yourself in your terminal and sign in to the **same account** in Expo Go.

Open PowerShell and run:

```powershell
cd "C:\Users\shaur\Documents\15113\CourtNotes\courtnotes"
npx expo login
npx expo start --go
```

Dependencies are already installed in this checkout. For a fresh clone, run `npm ci` in the project root before the Expo commands.

Keep the computer and iPhone on the **same Wi-Fi**. Allow Expo Go's Local Network permission and allow Node through Windows Firewall on your private network if prompted. Keep the terminal running, scan its QR code with the iPhone Camera app, and tap the link to open Expo Go. You should see the starter's Home and Explore tabs. Expo's [device setup instructions](https://docs.expo.dev/get-started/start-developing/) describe the account and network requirements.

If Wi-Fi routing, client isolation, or a firewall blocks the direct connection, stop the server with **Ctrl+C**, then run:

```powershell
npx expo start --go --tunnel
```

Scan the **new** QR code. A tunnel exposes Metro through an internet connection, so both devices need internet but do not need to share Wi-Fi; reloads can be slower. Follow any tunnel setup prompt from the CLI. Tunnel connectivity has **not** been tested in this session.

## Checks and known starter issues

Run the available checks with:

```powershell
npx tsc --noEmit
npm run lint
npx expo install --check
```

Results from this preparation:

- **Dependency installation succeeded.** The lockfile records the installed versions.
- **Metro startup succeeded** using `npx expo start --go --localhost --port 8081`; it printed an Expo Go URL and was then stopped. This was a computer-only startup check, not a phone or simulator test, and does not establish that the screens run on iOS.
- **Typecheck failed** with one remaining starter error: `src/components/app-tabs.web.tsx:38`, TS2322, because the spread tab-trigger props' `ref` type is incompatible with `Pressable`'s ref type. The source is unchanged.
- Before Expo's first startup, typecheck also reported missing CSS declarations in `src/components/animated-icon.web.tsx:5` and `src/constants/theme.ts:6`. Starting Expo generated the ignored `expo-env.d.ts` and `.expo` type files; those two errors disappeared. On a fresh clone, start Expo once before reproducing the final typecheck result.
- **Lint failed** with one starter error: `src/hooks/use-color-scheme.web.ts:11`, `react-hooks/set-state-in-effect`, for `setHasHydrated(true)` inside `useEffect`. No rules were disabled and the source is unchanged. The initial ESLint setup process also emitted an ESLint version error immediately after installation; a fresh `npm run lint` invocation successfully ran ESLint and reported the source error above.
- **Expo dependency compatibility passed:** `npx expo install --check` reported `Dependencies are up to date`.
- **npm audit reported three moderate findings** in the `expo` → `@expo/fingerprint` → `minimatch` dependency chain, associated with [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249). No high or critical findings were reported. The audit's proposed forced fix would downgrade Expo to 52.0.49, so it was not applied to this default SDK 58 starter. Expo's chosen ESLint 9.39.5 also emitted a support/deprecation warning during installation.

**iPhone, simulator, LAN connectivity, and tunnel testing are pending the owner's test.** No CourtNotes acceptance criteria have been marked as passed and no independent implementation review has been created.

## Understanding the starter

React Native uses React components to create native iOS and Android views, such as `View`, `Text`, and `Pressable`. A website normally renders HTML elements in a browser with CSS. React Native styles are JavaScript objects with many CSS-like properties, and mobile development also needs to handle touch, safe areas, keyboards, and platform behavior. This starter includes a separate web rendering path. See [React Native core components](https://reactnative.dev/docs/intro-react-native-components).

Expo Router maps files in `src/app` to routes: `index.tsx` is Home (`/`), and `explore.tsx` is Explore (`/explore`). `_layout.tsx` wraps those routes with the light/dark theme, an animated splash overlay, and `AppTabs`. `src/components/app-tabs.tsx` defines native Home and Explore tabs; `app-tabs.web.tsx` supplies the web version. The examples demonstrate themed UI, images, links, and expandable help sections.

**State** is a component's memory between renders. React's `useState` returns a current value and a setter that schedules an update and re-render. In `src/components/ui/collapsible.tsx`, `const [isOpen, setIsOpen] = useState(false)` starts a section closed; tapping it runs `setIsOpen(value => !value)` to toggle it. This memory does not itself persist after closing the app. See [React's useState reference](https://react.dev/reference/react/useState).

---

The original generated README follows.

# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
