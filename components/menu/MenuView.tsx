/* Generated with the assistance of Codex and Claude */

import { Fragment } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMenuViewModel } from "./MenuViewModel";

type MenuViewProps = {
  onHome: () => void;
  onSettings: () => void;
};

export default function MenuView({ onHome, onSettings }: MenuViewProps) {
  const { theme, content, items, returnHome } = useMenuViewModel({ onHome, onSettings });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {/* Screen header and navigation */}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={content.homeLabel}
          onPress={returnHome}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
        <Text accessibilityRole="header" style={[styles.headerTitle, { color: theme.text }]}>
          {content.title}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* One row per menu entry */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {items.map((item, index) => (
            <Fragment key={item.id}>
              {index > 0 && <View style={[styles.separator, { backgroundColor: theme.border }]} />}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.title.toLowerCase()}`}
                onPress={item.onPress}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={[styles.rowIcon, { backgroundColor: theme.accentSoft }]}>
                  <Ionicons name={item.icon} size={20} color={theme.accent} />
                </View>
                <View style={styles.rowCopy}>
                  <Text style={[styles.rowTitle, { color: theme.text }]}>{item.title}</Text>
                  <Text style={[styles.rowSubtitle, { color: theme.mutedText }]}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={theme.mutedText} />
              </Pressable>
            </Fragment>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
  content: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 32,
  },

  // Menu card and rows
  card: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 8,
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
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  rowSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  separator: {
    height: 1,
    marginLeft: 5,
  },
  pressed: {
    opacity: 0.78,
  },
});
