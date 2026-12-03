This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## MIS workspace

Part of the `mis` project (owner: a.baladon@qstrike.com). The student/parent app: login (Sanctum token), attendance, and push notifications on RFID attendance scans, sent by mis-backend through the Expo push service.

- Layer chain (build order): types → api-client → hooks/store → component → screen(route) → test? (no test runner yet)
- Rules: `.claude/rules/rules-common.md` + `.claude/rules/rules-mobile.md` (this file wins on conflict)
- Agents: `mobile-developer` (implements) · `mobile-auditor` (audits staged changes)
- Plans: `.claude/common/plans/active/<slug>/plan-mobile.md`
- Checks: `npx expo lint` · `npx tsc --noEmit`
- App structure (mis-34): routes login, change-password, (tabs)/index (Home), (tabs)/grades (Grades), (tabs)/profile, guarded by Stack.Protected in src/app/_layout.tsx; API client src/api/client.ts; session context src/hooks/use-auth.tsx (token in expo-secure-store).
- Attendance (mis-36): tab (tabs)/attendance → useAttendance → GET /mis/mobile/attendance?month=YYYY-MM (stored rows + present/late/absent summary; absent excludes today); status chip colours are the status* tokens in src/constants/theme.ts.
- Redesign (mis-37): dark/light palettes + size tokens in src/constants/theme.ts (only home of hex); Appearance preference (system/light/dark) in AppearanceProvider (src/hooks/use-appearance.tsx, expo-secure-store key mis.appearance) drives useColorScheme/useTheme; UI kit in src/components/ui/; floating icon-only tab bar on expo-router/ui (app-tabs.tsx, all platforms).
- Parents (mis-38): login takes username (LRN or 09XXXXXXXXX); parent sessions load GET /mis/mobile/children into ChildrenProvider (src/hooks/use-children.tsx, mounted in (tabs)/_layout.tsx); Home/Grades/Attendance follow the selected child via ?student_id= and remount per child (selectionKey); Profile shows ParentProfileBlock.
- Notifications (mis-39): after login + password change, useNotifications/NotificationsProvider (src/hooks/use-notifications.tsx, keyed per session in src/app/_layout.tsx) loads GET /mis/mobile/notifications (15/page, unread_count) and usePushNotifications registers the Expo push token (POST /mis/mobile/push-tokens; DELETE on signOut); bell in every tab header opens the notifications stack route; a tapped push/row opens /attendance?student_id&date&opened_at (child selected, month shown, day highlighted). Push needs a development build (eas.json development profile, expo-dev-client) and the user's EAS projectId + FCM V1 key.
- Retheme (mis-41): Lagoon & Gold palettes (cream light / lagoon-950 dark) in src/constants/theme.ts; Fraunces + Plus Jakarta Sans via useFonts in src/app/_layout.tsx; brand kit SchoolEmblem / PlaidBand / HeroCard (react-native-svg); photo-hero Login (login-hero, login-sheet); splash + adaptive icon lagoon-800 (#12514F, synced with SplashBackground).
- Env: `EXPO_PUBLIC_API_URL` (mis-backend base URL; in `.env`, template `.env.example`)
