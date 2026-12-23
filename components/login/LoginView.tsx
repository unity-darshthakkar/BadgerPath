/* Generated with the assistance of Codex and Claude */

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLoginViewModel } from "./LoginViewModel";

const uwRed = "#C5050C";
const uwRedDark = "#9B0000";

type FieldProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  hint?: string;
  trailing?: React.ReactNode;
} & TextInputProps;

function Field({ label, icon, hint, trailing, ...inputProps }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <Ionicons name={icon} size={18} color="#6B6B6B" />
        <TextInput
          style={styles.input}
          placeholderTextColor="#9A9A9A"
          accessibilityLabel={label}
          {...inputProps}
        />
        {trailing}
      </View>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export default function LoginView() {
  const {
    mode,
    isSignUp,
    email,
    password,
    confirm,
    showPassword,
    error,
    submitting,
    passwordHint,
    setEmail,
    setPassword,
    setConfirm,
    toggleShowPassword,
    switchMode,
    submit,
    netIdReady,
    continueWithNetId,
  } = useLoginViewModel();

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        {/* Decorative map lines */}
        <View style={[styles.mapLine, { top: 40, left: -20, width: 260, transform: [{ rotate: "-14deg" }] }]} />
        <View style={[styles.mapLine, { top: 150, left: 120, width: 320, transform: [{ rotate: "-22deg" }] }]} />
        <View style={[styles.mapLine, { top: 60, left: 200, width: 220, transform: [{ rotate: "70deg" }] }]} />
        <View style={[styles.mapBlock, { top: 50, left: 130 }]} />
        <View style={[styles.mapBlock, { top: 155, right: 30 }]} />

        <SafeAreaView edges={["top"]}>
          <View style={styles.brandRow}>
            <View style={styles.logo}>
              <Ionicons name="location" size={26} color={uwRed} />
            </View>
            <Text style={styles.brand} accessibilityRole="header">
              BadgerPath
            </Text>
          </View>
          <Text style={styles.tagline}>Navigate your campus. Plan your day.{"\n"}Go further.</Text>
        </SafeAreaView>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <View style={styles.tabs} accessibilityRole="tablist">
              {(["signUp", "logIn"] as const).map((m) => {
                const selected = mode === m;
                return (
                  <Pressable
                    key={m}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    onPress={() => switchMode(m)}
                    style={[styles.tab, selected && styles.tabSelected]}
                  >
                    <Text style={[styles.tabText, selected && styles.tabTextSelected]}>
                      {m === "signUp" ? "Sign Up" : "Log In"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: submitting || !netIdReady }}
              disabled={submitting || !netIdReady}
              onPress={continueWithNetId}
              style={({ pressed }) => [styles.netIdButton, (pressed || submitting) && styles.pressed]}
            >
              <View style={styles.netIdBadge}>
                <Text style={styles.netIdBadgeText}>W</Text>
              </View>
              <Text style={styles.netIdText}>Continue with NetID</Text>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or use your email</Text>
              <View style={styles.dividerLine} />
            </View>

            <Field
              label="Email"
              icon="mail-outline"
              placeholder="you@wisc.edu"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
            />

            <Field
              label="Password"
              icon="lock-closed-outline"
              placeholder={isSignUp ? "Create a password" : "Enter your password"}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              textContentType={isSignUp ? "newPassword" : "password"}
              hint={passwordHint}
              returnKeyType={isSignUp ? "next" : "done"}
              onSubmitEditing={isSignUp ? undefined : submit}
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  onPress={toggleShowPassword}
                  hitSlop={12}
                >
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color="#6B6B6B" />
                </Pressable>
              }
            />

            {isSignUp && (
              <Field
                label="Confirm password"
                icon="lock-closed-outline"
                placeholder="Re-enter password"
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={submit}
              />
            )}

            {error ? (
              <View style={styles.errorBox} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle-outline" size={18} color={uwRed} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: submitting, busy: submitting }}
              disabled={submitting}
              onPress={submit}
              style={({ pressed }) => [styles.submit, (pressed || submitting) && styles.pressed]}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>{isSignUp ? "Create Account" : "Log In"}</Text>
              )}
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                {isSignUp ? "Already have an account? " : "New to BadgerPath? "}
              </Text>
              <Pressable accessibilityRole="button" onPress={() => switchMode(isSignUp ? "logIn" : "signUp")} hitSlop={8}>
                <Text style={styles.footerLink}>{isSignUp ? "Log In" : "Create one"}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: "#F4F4F4" },
  hero: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    backgroundColor: uwRed,
    overflow: "hidden",
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  mapLine: { position: "absolute", height: 1.5, backgroundColor: "rgba(255,255,255,0.18)" },
  mapBlock: {
    position: "absolute",
    width: 56,
    height: 36,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.18)",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 12 },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { color: "#fff", fontSize: 32, fontWeight: "800" },
  tagline: { color: "rgba(255,255,255,0.92)", fontSize: 16, lineHeight: 22, marginTop: 12 },

  scrollContent: { paddingTop: 200, paddingHorizontal: 20, paddingBottom: 32 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },

  tabs: { flexDirection: "row", backgroundColor: "#EDEDED", borderRadius: 14, padding: 4 },
  tab: { flex: 1, minHeight: 48, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  tabSelected: { backgroundColor: uwRed },
  tabText: { fontSize: 16, fontWeight: "600", color: "#6B6B6B" },
  tabTextSelected: { color: "#fff" },

  netIdButton: {
    marginTop: 16,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: uwRed,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  netIdBadge: {
    width: 26,
    height: 26,
    borderRadius: 5,
    backgroundColor: uwRed,
    alignItems: "center",
    justifyContent: "center",
  },
  netIdBadgeText: { color: "#fff", fontWeight: "800", fontSize: 15, fontFamily: Platform.select({ ios: "Georgia", default: "serif" }) },
  netIdText: { color: uwRed, fontSize: 16, fontWeight: "700" },

  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#E2E2E2" },
  dividerText: { color: "#7A7A7A", fontSize: 13 },

  field: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: "600", color: "#222", marginBottom: 6 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DCDCDC",
    backgroundColor: "#F4F4F4",
  },
  input: { flex: 1, fontSize: 16, color: "#222", paddingVertical: 12 },
  hint: { fontSize: 12, color: "#6B6B6B", marginTop: 5 },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FDECEC",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { flex: 1, color: uwRedDark, fontSize: 14 },

  submit: {
    marginTop: 4,
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: uwRed,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: uwRed,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  submitText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  pressed: { opacity: 0.8 },

  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 16 },
  footerText: { color: "#555", fontSize: 14 },
  footerLink: { color: uwRed, fontSize: 14, fontWeight: "700" },
});
