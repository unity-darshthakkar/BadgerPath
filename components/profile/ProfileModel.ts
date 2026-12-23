/* Generated with the assistance of Codex */

import {
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateEmail,
  updatePassword,
  type User,
} from "firebase/auth";
import { auth } from "../../lib/firebase";
import { authErrorMessage, logOut } from "../../lib/auth";

export type ProfileAction = "email" | "password" | "delete";

// Read the Firebase user currently signed in on this device.
export function getProfileUser() {
  return auth.currentUser;
}

// Reauthenticate the user before changing or deleting account information.
export async function updateAccount(
  action: ProfileAction,
  currentPassword: string,
  newValue: string
) {
  const user = auth.currentUser;

  // Firebase requires a signed-in user with an email for reauthentication.
  if (!user?.email) {
    throw new Error("Please sign in again before changing account details.");
  }

  // Verify the current password before applying the requested account change.
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);

  // Apply only the account operation selected by the view model.
  if (action === "email") {
    await updateEmail(user, newValue.trim());
  } else if (action === "password") {
    await updatePassword(user, newValue);
  } else {
    await deleteUser(user);
  }
}

// Sign out through the shared authentication module.
export function signOutAccount() {
  return logOut();
}

// Convert model errors into messages that the profile view can display.
export function profileErrorMessage(error: unknown) {
  if (
    error instanceof Error &&
    error.message === "Please sign in again before changing account details."
  ) {
    return error.message;
  }

  return authErrorMessage(error);
}
