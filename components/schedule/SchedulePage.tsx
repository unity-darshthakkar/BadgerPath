/* Generated with the assistance of Codex */
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useScheduleViewModel, type ClassEntry } from "./ScheduleViewModel";

type Props = { onHome: () => void; onNavigate: (destination: string) => void };

export default function SchedulePage({ onHome, onNavigate }: Props) {
  const isDark = useColorScheme() === "dark";
  const colors = isDark
    ? { background: "#17191D", surface: "#23262C", text: "#F4F5F7", muted: "#B7BDC7", border: "#414751", input: "#2B3038", accent: "#E36A70", buttonText: "#FFFFFF", danger: "#F28B82" }
    : { background: "#F8EAEA", surface: "#FFFFFF", text: "#202124", muted: "#656B73", border: "#F3D6D6", input: "#FFFFFF", accent: "#A83232", buttonText: "#FFFFFF", danger: "#A83232" };
  const {
    classes, course, building, room, days, time, isLoading, isSaving, message,
    setCourse, setBuilding, setRoom, setDays, setTime, addClass, removeClass, navigateToClass,
  } = useScheduleViewModel(onNavigate);

  function confirmRemove(entry: ClassEntry) {
    const message = entry.course + " will be removed from your schedule.";
    const remove = () => {
      void removeClass(entry.id);
    };

    // React Native Web does not display Alert.alert dialogs.
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm("Remove this class? " + message)) {
        remove();
      }
      return;
    }

    Alert.alert("Remove this class?", message, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: remove },
    ]);
  }

  function inputStyle() {
    return [styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }];
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <Pressable accessibilityRole="button" accessibilityLabel="Return to Home" onPress={onHome} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.accent }]}>‹  Home</Text>
        </Pressable>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: colors.text }]}>My Schedule</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>Keep your classes and campus locations together.</Text>

          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Add a class</Text>
            <TextInput accessibilityLabel="Course name" placeholder="Course name (e.g., CS 407)" placeholderTextColor={colors.muted} value={course} onChangeText={setCourse} style={inputStyle()} returnKeyType="next" />
            <View style={styles.fieldRow}>
              <TextInput accessibilityLabel="Building" placeholder="Building" placeholderTextColor={colors.muted} value={building} onChangeText={setBuilding} style={[inputStyle(), styles.halfInput]} returnKeyType="next" />
              <TextInput accessibilityLabel="Room" placeholder="Room" placeholderTextColor={colors.muted} value={room} onChangeText={setRoom} style={[inputStyle(), styles.halfInput]} returnKeyType="next" />
            </View>
            <View style={styles.fieldRow}>
              <TextInput accessibilityLabel="Meeting days" placeholder="Days (e.g., Mon, Wed)" placeholderTextColor={colors.muted} value={days} onChangeText={setDays} style={[inputStyle(), styles.halfInput]} returnKeyType="next" />
              <TextInput accessibilityLabel="Meeting time" placeholder="Time (e.g., 9:30 AM)" placeholderTextColor={colors.muted} value={time} onChangeText={setTime} style={[inputStyle(), styles.halfInput]} returnKeyType="done" />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Save class to schedule" disabled={isSaving} onPress={() => { void addClass(); }} style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.accent }, pressed && styles.pressed, isSaving && styles.disabled]}>
              <Text style={[styles.primaryButtonText, { color: colors.buttonText }]}>{isSaving ? "Saving…" : "Add to schedule"}</Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionTitle, styles.listHeading, { color: colors.text }]}>Your classes</Text>
          {isLoading ? (
            <Text style={[styles.emptyText, { color: colors.muted }]}>Loading your schedule…</Text>
          ) : classes.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.muted }]}>No classes yet. Add one above to get started.</Text>
          ) : classes.map((entry) => (
            <View key={entry.id} style={[styles.classCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.classTitle, { color: colors.text }]}>{entry.course}</Text>
              <Text style={[styles.classMeta, { color: colors.muted }]}>{entry.days} · {entry.time}</Text>
              <Text style={[styles.classMeta, { color: colors.muted }]}>{entry.room} · {entry.building}</Text>
              <View style={styles.actions}>
                <Pressable accessibilityRole="button" accessibilityLabel={"Navigate to " + entry.course + " in " + entry.building + " " + entry.room} onPress={() => navigateToClass(entry)} style={({ pressed }) => [styles.primaryButton, styles.actionButton, { backgroundColor: colors.accent }, pressed && styles.pressed]}>
                  <Text style={[styles.primaryButtonText, { color: colors.buttonText }]}>Navigate</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={"Remove " + entry.course + " from schedule"} disabled={isSaving} onPress={() => confirmRemove(entry)} style={({ pressed }) => [styles.secondaryButton, { borderColor: colors.border }, pressed && styles.pressed]}>
                  <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ))}
          {!!message && <Text accessibilityRole="alert" style={[styles.message, { color: colors.danger }]}>{message}</Text>}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, paddingHorizontal: 24 },
  backButton: { alignSelf: "flex-start", paddingVertical: 14, paddingRight: 12 },
  backText: { fontSize: 16, fontWeight: "600" },
  content: { paddingBottom: 32 },
  title: { marginTop: 4, fontSize: 30, lineHeight: 36, fontWeight: "800" },
  subtitle: { marginTop: 6, fontSize: 15, lineHeight: 21 },
  formCard: { marginTop: 22, padding: 16, gap: 10, borderWidth: 1, borderRadius: 20 },
  sectionTitle: { fontSize: 19, fontWeight: "700" },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, fontSize: 15 },
  fieldRow: { flexDirection: "row", gap: 10 },
  halfInput: { flex: 1, minWidth: 0 },
  primaryButton: { minHeight: 48, borderRadius: 13, paddingHorizontal: 16, alignItems: "center", justifyContent: "center" },
  actionButton: { flex: 1 },
  primaryButtonText: { fontSize: 15, fontWeight: "700" },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.6 },
  listHeading: { marginTop: 26, marginBottom: 12 },
  emptyText: { paddingVertical: 18, fontSize: 15, lineHeight: 22 },
  classCard: { marginBottom: 12, padding: 16, borderWidth: 1, borderRadius: 18 },
  classTitle: { fontSize: 17, fontWeight: "700" },
  classMeta: { marginTop: 5, fontSize: 14 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  secondaryButton: { minHeight: 48, flex: 1, borderWidth: 1, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  secondaryButtonText: { fontSize: 14, fontWeight: "600" },
  message: { marginTop: 14, fontSize: 14, lineHeight: 20 },
});
