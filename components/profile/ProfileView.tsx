/* Generated with the assistance of Codex */

import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { getProfileUser } from "./ProfileModel";
import { saveProfileChange, signOutFromProfile, validateProfileChange } from "./ProfileViewModel";

const badgerRed = "#A83232";

type ProfileViewProps = {
  onHome: () => void;
};

export default function ProfileView({ onHome }: ProfileViewProps) {
  const user = getProfileUser();

  // Track which account action is open.
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Store the current password and new email.
  const [currentPassword, setCurrentPassword] = useState("");
  const [email, setEmail] = useState("");

  // Store the new password and its confirmation.
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Show validation errors and prevent duplicate submissions.
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function openAction(next: "email" | "password" | "delete") {
    // Open the selected form.
    setIsChangingEmail(next === "email");
    setIsChangingPassword(next === "password");
    setIsDeletingAccount(next === "delete");

    // Clear values and errors from the previous form.
    setCurrentPassword("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
  }

  function closeAction() {
    // Hide all action forms.
    setIsChangingEmail(false);
    setIsChangingPassword(false);
    setIsDeletingAccount(false);
    setError("");
  }

  async function saveChange() {
    // Submit the account action selected in the profile form.
    let action: "email" | "password" | "delete" | null = null;

    // Identify the action currently being submitted.
    if (isChangingEmail) action = "email";
    if (isChangingPassword) action = "password";
    if (isDeletingAccount) action = "delete";

    let newValue = password;

    if (isChangingEmail) newValue = email;

    // Validate the form before asking the view model to save it.
    const validationError = validateProfileChange(action, currentPassword, newValue, confirmPassword);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!action) return;

    setBusy(true);
    setError("");

    // Save through the view model and show any returned error in the form.
    const saveError = await saveProfileChange(action, currentPassword, newValue);
    setBusy(false);

    if (saveError) {
      setError(saveError);
      return;
    }

    const completedAction = action;
    closeAction();

    // Confirm successful email or password changes to the user.
    if (completedAction !== "delete") {
      let message = "Your password has been changed.";

      if (completedAction === "email") {
        message = "Your email address has been changed.";
      }

      Alert.alert("Account updated", message);
    }
  }

  async function signOut() {
    // Delegate sign-out and report a failure with a native alert.
    const message = await signOutFromProfile();

    if (message) {
      Alert.alert("Couldn't sign out", message);
    }
  }

  function confirmSignOut() {
    // Ask for confirmation before signing the user out.
    Alert.alert(
      "Sign out?",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Sign out", style: "destructive", onPress: signOut },
      ]
    );
  }

  function confirmDeleteAccount() {
    // Warn that deletion is permanent before opening its password form.
    Alert.alert(
      "Delete account?",
      "This permanently deletes your account and cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Continue", style: "destructive", onPress: () => openAction("delete") },
      ]
    );
  }

  // Match the form heading to the account action that is open.
  let actionTitle = "Change password";

  if (isChangingEmail) actionTitle = "Change email";
  if (isDeletingAccount) actionTitle = "Delete account";

  const isActionOpen = isChangingEmail || isChangingPassword || isDeletingAccount;

  return (
    <ImageBackground
      source={require("../../public/home_screen_background.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Screen header and navigation */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            onPress={onHome}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#292929" />
          </Pressable>
          <Text style={styles.headerTitle}>Your Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Keep the screen usable when the keyboard is open. */}
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {/* Signed-in user's profile summary */}
            <View style={styles.hero}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={36} color={badgerRed} />
              </View>
              <Text style={styles.eyebrow}>SIGNED IN AS</Text>
              <Text style={styles.email}>{user?.email ?? "Unknown account"}</Text>
              {user?.displayName ? (
                <Text style={styles.name}>{user.displayName}</Text>
              ) : null}
            </View>

            {/* Entry points for account settings */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Account settings</Text>

              {/* Open the email change form. */}
              <Pressable
                accessibilityRole="button"
                onPress={() => openAction("email")}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={styles.rowIcon}>
                  <Ionicons name="mail-outline" size={20} color={badgerRed} />
                </View>
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>Change email</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#8A8A8A" />
              </Pressable>

              <View style={styles.separator} />

              {/* Open the password change form. */}
              <Pressable
                accessibilityRole="button"
                onPress={() => openAction("password")}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={styles.rowIcon}>
                  <Ionicons name="lock-closed-outline" size={20} color={badgerRed} />
                </View>
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>Change password</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#8A8A8A" />
              </Pressable>
            </View>

            {/* Show the form for the selected account action. */}
            {isActionOpen ? (
              <View style={styles.card}>
                <View style={styles.formHeading}>
                  <Text style={styles.sectionTitle}>{actionTitle}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                    onPress={closeAction}
                    hitSlop={10}
                  >
                    <Ionicons name="close" size={22} color="#666" />
                  </Pressable>
                </View>

                {/* Confirm identity before changing or deleting the account. */}
                <TextInput
                  style={styles.input}
                  placeholder="Current password"
                  placeholderTextColor="#8B8B8B"
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  textContentType="password"
                  accessibilityLabel="Current password"
                />

                {/* New email address */}
                {isChangingEmail && (
                  <TextInput
                    style={styles.input}
                    placeholder="New email address"
                    placeholderTextColor="#8B8B8B"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    accessibilityLabel="New email address"
                  />
                )}

                {/* New password */}
                {isChangingPassword && (
                  <TextInput
                    style={styles.input}
                    placeholder="New password"
                    placeholderTextColor="#8B8B8B"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    textContentType="newPassword"
                    accessibilityLabel="New password"
                  />
                )}

                {/* Password changes require a matching confirmation. */}
                {isChangingPassword && (
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm new password"
                    placeholderTextColor="#8B8B8B"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoCapitalize="none"
                    textContentType="newPassword"
                    accessibilityLabel="Confirm new password"
                  />
                )}

                {/* Display validation or save errors beside the form. */}
                {error && (
                  <Text style={styles.error} accessibilityLiveRegion="polite">
                    {error}
                  </Text>
                )}

                {/* Disable repeat submissions while the save is in progress. */}
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={saveChange}
                  style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
                >
                  {busy ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.saveText}>
                      {isDeletingAccount ? "Permanently delete account" : "Save changes"}
                    </Text>
                  )}
                </Pressable>
              </View>
            ) : null}

            {/* Account actions that do not use the settings form. */}
            <Pressable
              accessibilityRole="button"
              onPress={confirmSignOut}
              style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
            >
              <Ionicons name="log-out-outline" size={20} color={badgerRed} />
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={confirmDeleteAccount}
              style={({ pressed }) => [styles.deleteAccount, pressed && styles.pressed]}
            >
              <Ionicons name="trash-outline" size={19} color="#fff" />
              <Text style={styles.deleteText}>Delete account</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  // Layout containers
  flex: {
    flex: 1,
  },
  background: {
    flex: 1,
    backgroundColor: "#eaf6ff",
  },
  safeArea: {
    flex: 1,
  },

  // Header and scrolling content
  header: {
    height: 56,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: "center",
  },
  headerTitle: {
    color: "#252525",
    fontSize: 20,
    fontWeight: "800",
  },
  headerSpacer: {
    width: 42,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 32,
    gap: 18,
  },

  // Profile summary
  hero: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 18,
    backgroundColor: "rgba(255,255,255,0.78)",
    borderRadius: 26,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#F7EAEA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  eyebrow: {
    color: "#777",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  email: {
    color: "#252525",
    fontSize: 19,
    fontWeight: "800",
    marginTop: 7,
    textAlign: "center",
  },
  name: {
    color: "#696969",
    fontSize: 14,
    marginTop: 5,
  },

  // Cards and account setting rows
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
  },
  sectionTitle: {
    color: "#262626",
    fontSize: 18,
    fontWeight: "800",
  },
  row: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#F7EAEA",
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: {
    flex: 1,
  },
  rowTitle: {
    color: "#292929",
    fontSize: 16,
    fontWeight: "700",
  },
  separator: {
    height: 1,
    backgroundColor: "#ECECEC",
    marginLeft: 5,
  },

  // Account action form
  formHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 13,
    backgroundColor: "#F8F8F8",
    paddingHorizontal: 14,
    color: "#252525",
    fontSize: 15,
    marginTop: 10,
  },
  error: {
    color: "#9B0000",
    fontSize: 13,
    marginTop: 10,
  },
  saveButton: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: badgerRed,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
  },
  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },

  // Sign-out and account deletion actions
  signOut: {
    minHeight: 58,
    backgroundColor: "#fff",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    elevation: 3,
  },
  signOutText: {
    color: badgerRed,
    fontSize: 16,
    fontWeight: "800",
  },
  deleteAccount: {
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    borderRadius: 18,
    backgroundColor: badgerRed,
  },
  deleteText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },

  // Shared pressed state for tappable controls
  pressed: {
    opacity: 0.78,
  },
});

