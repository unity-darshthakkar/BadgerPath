/* Generated with the assistance of Codex */

# Login

- `LoginView.tsx` renders the Sign Up / Log In screen and the "Continue with NetID" button. It has no auth logic.
- `LoginViewModel.ts` holds the form state (tab, email, password, confirmation, errors, submitting) and handles switching tabs, submitting, and NetID sign-in.
- `LoginModel.ts` validates the form and signs up or logs in through Firebase (`lib/auth.ts`). NetID sign-in comes from `useNetIdSignIn` in `lib/auth.ts`.

"Continue with NetID" opens Google sign-in limited to `wisc.edu` accounts, which Google hands off to the UW NetID login page. Setup is in the [app README](../../README.md#netid-sign-in-setup).

On success, `App.tsx` sees the signed-in user and switches to the home screen.
