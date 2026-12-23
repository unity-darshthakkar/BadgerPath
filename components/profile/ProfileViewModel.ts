/* Generated with the assistance of Codex */

import {
  profileErrorMessage,
  signOutAccount,
  updateAccount,
  type ProfileAction,
} from "./ProfileModel";

// Check the form values before the view asks the model to update the account.
export function validateProfileChange(
  action: ProfileAction | null,
  currentPassword: string,
  newValue: string,
  confirmPassword: string
) {
  // All account changes require the user's current password.
  if (!currentPassword) {
    return "Enter your current password to continue.";
  }

  // Email and password changes need a new value. Deletion does not.
  if (action !== "delete" && !newValue.trim()) {
    if (action === "email") {
      return "Enter your new email address.";
    }

    return "Enter a new password.";
  }

  // Passwords must meet the minimum length and match their confirmation.
  if (action === "password" && newValue.length < 6) {
    return "Password must be at least 6 characters.";
  }

  if (action === "password" && newValue !== confirmPassword) {
    return "The new passwords don't match.";
  }

  return null;
}

// Ask the model to save a change and return any failure as displayable text.
export async function saveProfileChange(
  action: ProfileAction,
  currentPassword: string,
  newValue: string
) {
  try {
    await updateAccount(action, currentPassword, newValue);
    return null;
  } catch (error) {
    // Convert Firebase errors into messages the view can show.
    return profileErrorMessage(error);
  }
}

// Ask the model to sign out and return any failure as displayable text.
export async function signOutFromProfile() {
  try {
    await signOutAccount();
    return null;
  } catch (error) {
    // Use the same error message handling as account changes.
    return profileErrorMessage(error);
  }
}
