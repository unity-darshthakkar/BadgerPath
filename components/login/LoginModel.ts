/* Generated with the assistance of Claude */

import { authErrorMessage, logIn, signUp } from "../../lib/auth";

// NetID sign-in (Google sign-in limited to wisc.edu, which hands off to the UW NetID login page).
export { useNetIdSignIn } from "../../lib/auth";

export type LoginMode = "signUp" | "logIn";

// Minimum password length for new accounts.
export const MIN_PASSWORD_LENGTH = 8;

// Create an account or sign in with Firebase. On success, App.tsx sees the signed-in user
// and switches to the home screen, so nothing is returned.
export async function submitCredentials(mode: LoginMode, email: string, password: string): Promise<void> {
  if (mode === "signUp") await signUp(email, password);
  else await logIn(email, password);
}

// Turn a Firebase error into a message the login screen can show.
export function loginErrorMessage(error: unknown): string {
  return authErrorMessage(error);
}

// Check the form before contacting Firebase. Returns an error message, or null when valid.
export function validateCredentials(mode: LoginMode, email: string, password: string, confirm: string): string | null {
  if (!email.trim()) return "Please enter your email.";
  if (!password) return "Please enter a password.";
  if (mode === "signUp") {
    if (password.length < MIN_PASSWORD_LENGTH) return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    if (password !== confirm) return "Passwords don't match.";
  }
  return null;
}
