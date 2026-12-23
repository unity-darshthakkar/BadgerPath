/* Generated with the assistance of Codex */

import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useHomeViewModel } from "./HomeViewModel";

const badgerRed = "#A83232";

type HomeButtonProps = {
  title: string;
  primary?: boolean;
  onPress: () => void;
};

type HomeViewProps = {
  onMenu: () => void;
  onProfile: () => void;
  onNavigate: () => void;
  onSchedule: () => void;
  onHistory: () => void;
};

function HomeButton({ title, primary = false, onPress }: HomeButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.homeButton,
        primary ? styles.primaryButton : styles.secondaryButton,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonTitle, primary && styles.primaryButtonTitle]}>{title}</Text>
      <Text style={[styles.chevron, primary && styles.primaryButtonTitle]}>›</Text>
    </Pressable>
  );
}

export default function HomeView({ onMenu, onProfile, onNavigate, onSchedule, onHistory }: HomeViewProps) {
  // Let the view model map each home action to the route callback from App.tsx.
  const viewModel = useHomeViewModel({
    menu: onMenu,
    profile: onProfile,
    navigate: onNavigate,
    schedule: onSchedule,
    history: onHistory,
  });

  return (
    <ImageBackground
      source={require("../../public/home_screen_background.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Open the menu or account profile from anywhere on the home screen. */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            onPress={viewModel.openMenu}
            style={styles.menuButton}
          >
            <View style={styles.menuGlyph}>
              <View style={styles.menuLine} />
              <View style={styles.menuLine} />
              <View style={styles.menuLine} />
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile"
            onPress={viewModel.openProfile}
            style={styles.profileButton}
          >
            <View style={styles.personHead} />
            <View style={styles.personBody} />
          </Pressable>
        </View>

        {/* Introduce BadgerPath and summarize its campus planning features. */}
        <View style={styles.intro}>
          <Text style={styles.welcome}>{viewModel.content.welcome}</Text>
          <Text style={styles.tagline}>{viewModel.content.tagline}</Text>
        </View>

        {/* Render the model-defined actions and route each tap through the view model. */}
        <View style={styles.actions}>
          {viewModel.content.actions.map((action) => (
            <HomeButton
              key={action.key}
              title={action.title}
              primary={action.primary}
              onPress={() => viewModel.activate(action.key)}
            />
          ))}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  // Screen background and safe-area layout.
  background: { flex: 1, backgroundColor: "#eaf6ff" },
  safeArea: { flex: 1 },

  // Header shortcuts.
  header: {
    height: 62,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuButton: { width: 46, height: 46, justifyContent: "center" },
  menuGlyph: { gap: 6, width: 28 },
  menuLine: { height: 3, borderRadius: 2, backgroundColor: "#303030" },

  // Profile shortcut icon.
  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#F7EAEA",
    alignItems: "center",
    justifyContent: "center",
  },
  personHead: { width: 11, height: 11, borderRadius: 6, backgroundColor: badgerRed, marginBottom: 3 },
  personBody: { width: 20, height: 11, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: badgerRed },

  // Welcome copy.
  intro: { alignItems: "center", paddingTop: 10 },
  welcome: {
    color: "#fff",
    backgroundColor: badgerRed,
    borderRadius: 10,
    overflow: "hidden",
    paddingHorizontal: 14,
    paddingVertical: 7,
    fontSize: 22,
    fontWeight: "700",
  },
  tagline: {
    marginTop: 12,
    color: "#858585",
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
  },

  // Home navigation actions.
  actions: { marginTop: "auto", paddingHorizontal: 28, paddingBottom: 28, gap: 14 },
  homeButton: {
    height: 70,
    borderRadius: 22,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
  primaryButton: { backgroundColor: badgerRed },
  secondaryButton: { backgroundColor: "#fff" },

  // Shared button text and pressed state.
  pressed: { opacity: 0.82 },
  buttonTitle: { flex: 1, textAlign: "center", color: "#202020", fontSize: 21, fontWeight: "700" },
  primaryButtonTitle: { color: "#fff" },
  chevron: { position: "absolute", right: 18, color: "#202020", fontSize: 30, lineHeight: 38 },
});
