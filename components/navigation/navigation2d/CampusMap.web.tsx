/* Generated with the assistance of Codex and Claude */

import { StyleSheet, Text, View } from "react-native";
import type { CampusMapProps } from "./CampusMap";

// react-native-maps has no web support, so the web build shows a placeholder instead.
// It accepts the same props as the native map so callers do not need a platform check.
export default function CampusMap(_props: CampusMapProps) {
  return (
    <View style={styles.fallback}>
      <Text style={styles.text}>The map is available in the Android and iOS apps.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  text: { color: "#656B73", fontSize: 15, textAlign: "center" },
});
