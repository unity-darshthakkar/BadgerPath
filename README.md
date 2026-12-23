/* Generated with the assistance of Codex */

# BadgerPath

Minimal Expo React Native app for the BadgerPath home screen.

```sh
npm install
npm start
```

Use the Expo CLI to open the app on Android, iOS, or web.

## Firebase setup

Firebase Authentication (email/password, plus Google for NetID sign-in) is set up in `lib/firebase.ts`. Use the helpers in `lib/auth.ts` (`signUp`, `logIn`, `logOut`, `resetPassword`, `useNetIdSignIn`, `useAuthUser`, `authErrorMessage`) from screens.

Each teammate needs a local `.env` file with the Firebase config (it is gitignored):

1. Ask the project owner to add you to the Firebase project (Project settings → Users and permissions).
2. Copy `.env.example` to `.env`.
3. Fill in the values from Firebase console → Project settings → General → Your apps → Web app → Config.
4. Restart `npm start`.

## NetID sign-in setup

"Continue with NetID" is Google sign-in through Firebase, limited to `wisc.edu` accounts. UW–Madison's Google accounts hand sign-in off to the UW NetID login page, so the user logs in there and Google returns them to the app. It uses `expo-auth-session`, which needs a development build (`npx expo run:android` / `npx expo run:ios`). It does not work in Expo Go.

The Google page is pre-filled with an existing `wisc.edu` address (`NETID_LOGIN_HINT` in `lib/auth.ts`) so it skips straight to the NetID page. Google only redirects real accounts, so a made-up address doesn't work. The address doesn't decide who signs in: whoever logs in on the NetID page does.

The project's Google sign-in is already set up. Teammates only need the three client IDs: ask Alex for them and add them to `.env` (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`), then rebuild. Your `@wisc.edu` address must also be on the Google Auth Platform **Test users** list (see step 3 below), or Google shows "Access blocked".

Without the IDs, the button shows "NetID sign-in isn't set up in this build yet" and email login still works.

How it was set up, for reference:

1. Firebase console → Authentication → Sign-in method → enable **Google**. Copy the **Web client ID** shown there.
2. Google Cloud console → Google Auth Platform → Clients → Create client:
   - **iOS**, bundle ID `com.badgerpath.app`.
   - **Android**, package `com.badgerpath.app` and the SHA-1 of the keystore you build with (`cd android && ./gradlew signingReport`; the default React Native debug key is `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`). Then open the client → Advanced settings → turn on **Custom URI scheme**, or Google rejects sign-in with "Error 400: invalid_request".
   - If these clients are in a different Google Cloud project than Firebase, add both client IDs under Firebase → Authentication → Sign-in method → Google → **Safelist client IDs from external projects**.
3. Google Auth Platform → **Audience**: the app is in Testing mode, so add each person who signs in under **Test users**.
4. Put the three IDs in `.env` and rebuild.

Building with `./gradlew` directly skips `expo prebuild`, so after changing `app.config.js` run `npx expo prebuild --platform android --no-install` first. Otherwise the `com.badgerpath.app` redirect scheme is missing and sign-in ends on google.com instead of returning to the app.

## Google Maps setup

Ask the project owner for these keys and add them to your `.env` (see `.env.example`). Never commit them.

| Variable | Needed for | Google Cloud restriction |
|----------|------------|--------------------------|
| `GOOGLE_MAPS_ANDROID_API_KEY` | The map on Android. `app.config.js` writes it into the Android manifest at build time. | Maps SDK for Android |
| `EXPO_PUBLIC_GOOGLE_ROUTES_API_KEY` | Walking directions in 2D Navigation (`api/directions.ts`). Without it, 2D Navigation shows "Couldn't get directions". | Routes API |
| `EXPO_PUBLIC_GOOGLE_MAPS_IOS_API_KEY` | Optional. Google Maps on iOS; without it, iOS uses Apple Maps. | Maps SDK for iOS, bundle ID `com.badgerpath.app` |

`EXPO_PUBLIC_` values are built into the app's JavaScript, so restart with `npx expo start -c` after changing them. The Android and iOS keys need a rebuild (`npx expo run:android` / `npx expo run:ios`).

Location permission (foreground only) is configured through the `expo-location` plugin in `app.config.js`. Native config like the Maps key and permissions only takes effect in a development build (`npx expo run:android`), not in Expo Go.
