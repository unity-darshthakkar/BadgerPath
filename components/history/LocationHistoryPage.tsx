/* Generated with the assistance of Codex */
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocationHistoryViewModel } from "./LocationHistoryViewModel";

type Props = { onHome: () => void; onNavigate: (destination: string) => void };

export default function LocationHistoryPage({ onHome, onNavigate }: Props) {
  const dark = useColorScheme() === "dark";
  const colors = dark ? { background: "#17191D", surface: "#23262C", text: "#F4F5F7", muted: "#B7BDC7", border: "#414751", accent: "#E36A70" } : { background: "#F8EAEA", surface: "#FFFFFF", text: "#202124", muted: "#656B73", border: "#F3D6D6", accent: "#A83232" };
  const { entries, loading, message, clearHistory } = useLocationHistoryViewModel();

  function confirmClear() {
    const clear = () => { void clearHistory(); };
    if (Platform.OS === "web") { if (typeof window !== "undefined" && window.confirm("Clear all recent locations?")) clear(); return; }
    Alert.alert("Clear history?", "All recent locations will be removed from this device.", [{ text: "Cancel", style: "cancel" }, { text: "Clear", style: "destructive", onPress: clear }]);
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <Pressable accessibilityRole="button" accessibilityLabel="Return to Home" onPress={onHome} style={styles.backButton}><Text style={[styles.backText, { color: colors.accent }]}>‹  Home</Text></Pressable>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headingRow}><View style={styles.headingCopy}><Text style={[styles.title, { color: colors.text }]}>Location History</Text><Text style={[styles.subtitle, { color: colors.muted }]}>Your recent destinations stay on this device.</Text></View>
            {entries.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Clear location history" onPress={confirmClear} style={styles.clearButton}><Text style={[styles.clearText, { color: colors.accent }]}>Clear</Text></Pressable>}
          </View>
          {loading ? <Text style={[styles.empty, { color: colors.muted }]}>Loading recent locations…</Text>
            : entries.length === 0 ? <Text style={[styles.empty, { color: colors.muted }]}>No locations yet. Destinations you choose from your schedule will appear here.</Text>
              : entries.map((entry) => <View key={entry.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.copy}><Text style={[styles.destination, { color: colors.text }]}>{entry.destination}</Text><Text style={[styles.date, { color: colors.muted }]}>{new Date(entry.selectedAt).toLocaleString()}</Text></View>
                <Pressable accessibilityRole="button" accessibilityLabel={"Navigate to " + entry.destination} onPress={() => onNavigate(entry.destination)} style={[styles.button, { backgroundColor: colors.accent }]}><Text style={styles.buttonText}>Go</Text></Pressable>
              </View>)}
          {!!message && <Text accessibilityRole="alert" style={[styles.message, { color: colors.accent }]}>{message}</Text>}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, page: { flex: 1, paddingHorizontal: 24 }, backButton: { alignSelf: "flex-start", paddingVertical: 14, paddingRight: 12 }, backText: { fontSize: 16, fontWeight: "600" }, content: { paddingBottom: 32 }, headingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }, headingCopy: { flex: 1 },
  title: { marginTop: 4, fontSize: 30, lineHeight: 36, fontWeight: "800" }, subtitle: { marginTop: 6, fontSize: 15, lineHeight: 21 }, clearButton: { padding: 10 }, clearText: { fontSize: 15, fontWeight: "700" }, empty: { paddingVertical: 22, fontSize: 15, lineHeight: 22 },
  card: { marginTop: 14, padding: 15, borderWidth: 1, borderRadius: 16, flexDirection: "row", alignItems: "center", gap: 12 }, copy: { flex: 1 }, destination: { fontSize: 16, fontWeight: "700" }, date: { marginTop: 5, fontSize: 12 }, button: { minWidth: 64, minHeight: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 }, buttonText: { color: "#FFFFFF", fontWeight: "700" }, message: { marginTop: 14, fontSize: 14 },
});
