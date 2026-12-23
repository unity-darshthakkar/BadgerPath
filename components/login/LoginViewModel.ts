/* Generated with the assistance of Claude */

import { useState } from "react";
import {
  MIN_PASSWORD_LENGTH,
  loginErrorMessage,
  submitCredentials,
  useNetIdSignIn,
  validateCredentials,
  type LoginMode,
} from "./LoginModel";

export type { LoginMode };

// Form state and actions for the Log In / Sign Up screen.
export function useLoginViewModel() {
  const netId = useNetIdSignIn();
  const [mode, setMode] = useState<LoginMode>("signUp");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSignUp = mode === "signUp";

  // Switch between the Sign Up and Log In tabs, clearing the previous tab's error.
  function switchMode(next: LoginMode) {
    setMode(next);
    setError(null);
    setConfirm("");
  }

  async function submit() {
    setError(null);
    const invalid = validateCredentials(mode, email, password, confirm);
    if (invalid) { setError(invalid); return; }

    setSubmitting(true);
    try {
      await submitCredentials(mode, email, password);
      // Leave submitting on: App.tsx replaces this screen once the user is signed in.
    } catch (e) {
      setError(loginErrorMessage(e));
      setSubmitting(false);
    }
  }

  // Opens Google sign-in, which sends wisc.edu accounts to the UW NetID login page.
  async function continueWithNetId() {
    setError(null);
    setSubmitting(true);
    try {
      const signedIn = await netId.signIn();
      // Signed in: leave submitting on, App.tsx replaces this screen.
      if (!signedIn) setSubmitting(false);
    } catch (e) {
      setError(loginErrorMessage(e));
      setSubmitting(false);
    }
  }

  return {
    mode,
    isSignUp,
    email,
    password,
    confirm,
    showPassword,
    error,
    submitting,
    passwordHint: isSignUp ? `At least ${MIN_PASSWORD_LENGTH} characters` : undefined,
    setEmail,
    setPassword,
    setConfirm,
    toggleShowPassword: () => setShowPassword((shown) => !shown),
    switchMode,
    submit,
    netIdReady: netId.ready,
    continueWithNetId,
  };
}
