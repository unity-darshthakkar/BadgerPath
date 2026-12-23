/* Generated with the assistance of Codex */

import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../../lib/settings";

type NavigationViewProps = {
  onHome: () => void;
  onSelect2D: () => void;
  onSelect3D: () => void;
  destination?: string;
};

export default function NavigationView({
  onHome,
  onSelect2D,
  onSelect3D,
  destination,
}: NavigationViewProps) {
  // Dark appearance adds the overrides in darkStyles; light keeps the original colors.
  const dark = useAppTheme().isDark;

  return (
    <SafeAreaView style={[styles.safeArea, dark && darkStyles.safeArea]}>
      <View style={styles.page}>
        {/* Return to the home screen. */}
        <Pressable
          accessibilityRole="button"
          onPress={onHome}
          style={styles.backButton}
        >
          <Text style={[styles.backText, dark && darkStyles.accent]}>{"\u2039  Home"}</Text>
        </Pressable>

        <ScrollView
          style={styles.optionsScroll}
          contentContainerStyle={styles.options}
          showsVerticalScrollIndicator={false}
        >
          {/* Show the class destination when one was selected. */}
          {destination && (
            <View
              accessibilityLabel={`Selected class destination: ${destination}`}
              style={[styles.destinationCard, dark && darkStyles.card]}
            >
              <Text style={[styles.destinationLabel, dark && darkStyles.muted]}>Class destination</Text>
              <Text style={[styles.destinationValue, dark && darkStyles.text]}>{destination}</Text>
            </View>
          )}

          {/* Select 2D campus map navigation. */}
          <Pressable
            accessibilityRole="button"
            onPress={onSelect2D}
            style={({ pressed }) => [styles.card, dark && darkStyles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardCopy}>
              <View style={styles.titleRow}>
                <Text style={[styles.cardTitle, dark && darkStyles.accent]}>2D Navigation</Text>
                <Text accessibilityElementsHidden style={[styles.chevron, dark && darkStyles.accent]}>
                  {"\u203A"}
                </Text>
              </View>
              <Text style={[styles.cardDescription, dark && darkStyles.muted]}>
                {"1. Follow Google Maps to the building\n2. Follow BadgerPath to the classroom"}
              </Text>
            </View>
          </Pressable>

          {/* Select 3D augmented reality navigation. */}
          <Pressable
            accessibilityRole="button"
            onPress={onSelect3D}
            style={({ pressed }) => [styles.card, dark && darkStyles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardCopy}>
              <View style={styles.titleRow}>
                <Text style={[styles.cardTitle, dark && darkStyles.accent]}>3D AR Navigation</Text>
                <Text accessibilityElementsHidden style={[styles.chevron, dark && darkStyles.accent]}>
                  {"\u203A"}
                </Text>
              </View>
              <Text style={[styles.cardDescription, dark && darkStyles.muted]}>
                {"1. Follow the route in AR to the building\n2. Follow the route in AR to the classroom"}
              </Text>
            </View>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Page layout
  safeArea: {
    flex: 1,
    backgroundColor: "#F8EAEA",
  },
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
  optionsScroll: {
    flex: 1,
  },
  options: {
    gap: 16,
    paddingBottom: 24,
  },

  // Back button
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: 14,
    paddingRight: 12,
  },
  backText: {
    color: "#A83232",
    fontSize: 16,
    fontWeight: "600",
  },

  // Selected destination
  destinationCard: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F3D6D6",
  },
  destinationLabel: {
    color: "#656B73",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  destinationValue: {
    marginTop: 5,
    color: "#202124",
    fontSize: 17,
    fontWeight: "700",
  },

  // Navigation mode cards
  card: {
    aspectRatio: 1,
    width: "100%",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F3D6D6",
    shadowColor: "#17202A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardCopy: {
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  cardTitle: {
    color: "#A83232",
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  cardDescription: {
    marginTop: 7,
    color: "#656B73",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  chevron: {
    color: "#A83232",
    fontSize: 27,
    lineHeight: 30,
    fontWeight: "500",
  },

  // Shared pressed state
  pressed: {
    opacity: 0.78,
  },
});

// Dark appearance overrides (colors match DARK_THEME in lib/settings.tsx).
const darkStyles = StyleSheet.create({
  safeArea: { backgroundColor: "#121417" },
  card: { backgroundColor: "#1E2227", borderColor: "#343A40" },
  text: { color: "#F1F3F4" },
  muted: { color: "#A6ADB4" },
  accent: { color: "#E57373" },
});
