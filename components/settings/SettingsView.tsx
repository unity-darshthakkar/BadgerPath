/* Generated with the assistance of Claude */

import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import type { AppTheme } from "../../lib/settings";
import type { SettingOption } from "./SettingsModel";
import { useSettingsViewModel } from "./SettingsViewModel";

type SegmentedProps<T extends string> = {
  label: string;
  options: SettingOption<T>[];
  value: T;
  onChange: (value: T) => void;
  theme: AppTheme;
};

// A row of buttons where exactly one option is selected.
function Segmented<T extends string>({ label, options, value, onChange, theme }: SegmentedProps<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.segmented, { backgroundColor: theme.background, borderColor: theme.border }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${option.label}`}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && { backgroundColor: theme.accent }]}
          >
            <Text style={[styles.segmentText, { color: selected ? theme.onAccent : theme.text }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function SettingsView({ onBack }: { onBack: () => void }) {
  const {
    theme,
    appearance,
    appearanceOptions,
    setAppearance,
    distanceUnits,
    distanceUnitOptions,
    distanceExample,
    setDistanceUnits,
    saveLocationHistory,
    setSaveLocationHistory,
  } = useSettingsViewModel();

  const cardStyle = [styles.card, { backgroundColor: theme.card, borderColor: theme.border }];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {/* Screen header and navigation */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to menu"
          onPress={onBack}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text accessibilityRole="header" style={[styles.headerTitle, { color: theme.text }]}>
          Settings
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Light / dark appearance */}
        <View style={cardStyle}>
          <View style={styles.titleRow}>
            <Ionicons name="contrast-outline" size={20} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>
          </View>
          <Text style={[styles.description, { color: theme.mutedText }]}>
            System follows your phone's light or dark mode.
          </Text>
          <Segmented
            label="Appearance"
            options={appearanceOptions}
            value={appearance}
            onChange={setAppearance}
            theme={theme}
          />
        </View>

        {/* Units used in walking directions */}
        <View style={cardStyle}>
          <View style={styles.titleRow}>
            <Ionicons name="walk-outline" size={20} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Distance units</Text>
          </View>
          <Text style={[styles.description, { color: theme.mutedText }]}>{distanceExample}</Text>
          <Segmented
            label="Distance units"
            options={distanceUnitOptions}
            value={distanceUnits}
            onChange={setDistanceUnits}
            theme={theme}
          />
        </View>

        {/* Whether picked destinations are added to Location History */}
        <View style={cardStyle}>
          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <View style={styles.titleRow}>
                <Ionicons name="time-outline" size={20} color={theme.accent} />
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Save location history</Text>
              </View>
              <Text style={[styles.description, { color: theme.mutedText }]}>
                {saveLocationHistory
                  ? "Destinations you navigate to are added to Location History."
                  : "New destinations won't be added to Location History."}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Save location history"
              value={saveLocationHistory}
              onValueChange={setSaveLocationHistory}
              trackColor={{ false: theme.border, true: theme.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Layout
  safeArea: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 16,
  },

  // Header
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
    fontSize: 20,
    fontWeight: "800",
  },
  headerSpacer: {
    width: 42,
  },

  // Setting cards
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  description: {
    fontSize: 14,
    lineHeight: 19,
  },

  // Segmented control
  segmented: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: "700",
  },

  // Switch row
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  switchCopy: {
    flex: 1,
    gap: 6,
  },
});
