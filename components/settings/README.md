/* Generated with the assistance of Codex */

# Settings

- `SettingsView.tsx` renders the Settings screen, opened from the Settings entry in the Menu (hamburger button on Home). It has no storage logic.
- `SettingsViewModel.ts` exposes the current settings and the actions that change them.
- `SettingsModel.ts` holds the options shown for each setting and the distance-units example text.

The settings themselves live in `lib/settings.tsx`: `SettingsProvider` (wrapped around the app in `App.tsx`) loads them from AsyncStorage and saves every change, `useSettings` reads and updates them from any screen, and `useAppTheme` returns light or dark colors.

| Setting | Options | Where it takes effect |
|---------|---------|-----------------------|
| Appearance | System (default), Light, Dark | Settings, Navigation options, 2D Navigation overlays, and the status bar |
| Distance units | Feet / miles (default), Meters / km | 2D Navigation directions and remaining distance (`formatDistance` in `lib/geo.ts`) |
| Save location history | On (default), Off | Whether picked destinations are added to Location History (`AppViewModel.ts`) |
