/* Generated with the assistance of Codex */

import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { exchangeCodeAsync, fetchUserInfoAsync } from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { auth } from "./firebase";

// Closes the sign-in browser window when it redirects back (needed on web, harmless elsewhere).
WebBrowser.maybeCompleteAuthSession();

// Only UW–Madison Google accounts may use NetID sign-in.
const UW_DOMAIN = "wisc.edu";

// Email pre-filled on Google's sign-in page so it skips straight to the UW NetID login.
// Google only redirects to UW for a real wisc.edu account, so this has to be an existing one.
// It does not decide who signs in: the account the user logs in to on the NetID page does.
const NETID_LOGIN_HINT = "oshcherbyna@wisc.edu";

// OAuth client IDs from Google Cloud (see .env.example). Empty when not set up.
const googleClientIds = {
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "",
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? "",
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
};

/** An error whose message is already fit to show the user. */
export class AuthMessageError extends Error {}

/**
 * NetID sign-in: Google sign-in limited to wisc.edu accounts, which Google hands off to the
 * UW NetID login page. `signIn` resolves true once Firebase has signed the user in (App.tsx then
 * shows the home screen), false if the user closed the window, and throws on failure.
 */
export function useNetIdSignIn() {
  // The Expo hook throws during render when the client ID is undefined, so empty strings are
  // passed instead and `signIn` reports the missing setup.
  const [request, , promptAsync] = Google.useAuthRequest({
    ...googleClientIds,
    loginHint: NETID_LOGIN_HINT,
    extraParams: { hd: UW_DOMAIN },
    // The code is exchanged in signIn below so a failed exchange can be reported.
    shouldAutoExchangeCode: false,
  });

  async function signIn(): Promise<boolean> {
    if (!request?.clientId) {
      throw new AuthMessageError("NetID sign-in isn't set up in this build yet. Please use your email for now.");
    }

    const result = await promptAsync();
    if (result.type === "error") throw new AuthMessageError("NetID sign-in failed. Please try again.");
    if (result.type !== "success") return false;

    const tokens = await exchangeCodeAsync(
      {
        clientId: request.clientId,
        redirectUri: request.redirectUri,
        code: result.params.code,
        extraParams: { code_verifier: request.codeVerifier ?? "" },
      },
      Google.discovery
    );
    if (!tokens.idToken) throw new AuthMessageError("NetID sign-in failed. Please try again.");

    // Check the account before creating a Firebase user for it.
    const info = await fetchUserInfoAsync(tokens, Google.discovery);
    const email = String(info.email ?? "").toLowerCase();
    if (info.hd !== UW_DOMAIN || !email.endsWith(`@${UW_DOMAIN}`)) {
      throw new AuthMessageError("Please sign in with your UW–Madison NetID.");
    }

    await signInWithCredential(auth, GoogleAuthProvider.credential(tokens.idToken, tokens.accessToken));
    return true;
  }

  return { ready: request !== null, signIn };
}

export async function signUp(email: string, password: string, displayName?: string): Promise<User> {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName) {
    await updateProfile(user, { displayName: displayName.trim() });
  }
  return user;
}

export async function logIn(email: string, password: string): Promise<User> {
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  return user;
}

export function logOut(): Promise<void> {
  return signOut(auth);
}

export function resetPassword(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email.trim());
}

/**
 * Current signed-in user. `undefined` while Firebase is still restoring the session
 * (show a loading state), `null` when signed out.
 */
export function useAuthUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return user;
}

/** Turns Firebase auth errors into messages that can be shown on the login/sign-up screens. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof AuthMessageError) return error.message;
  if (!(error instanceof FirebaseError)) return "Something went wrong. Please try again.";
  switch (error.code) {
    case "auth/invalid-email":
      return "That email address isn't valid.";
    case "auth/missing-password":
      return "Please enter a password.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/email-already-in-use":
      return "An account with that email already exists.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/account-exists-with-different-credential":
      return "An account with that email already exists. Log in with your email and password instead.";
    case "auth/operation-not-allowed":
      return "NetID sign-in isn't enabled for this app yet. Please use your email for now.";
    case "auth/network-request-failed":
      return "Network error. Check your connection.";
    default:
      return error.message;
  }
}
