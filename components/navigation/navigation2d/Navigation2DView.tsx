/* Generated with assistance of Codex */

import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CampusMap from "./CampusMap";
import IndoorFloorPlanView from "./IndoorFloorPlanView";
import { useNavigation2DViewModel } from "./Navigation2DViewModel";
import { useAppTheme } from "../../../lib/settings";

type Navigation2DViewProps = {
  onBack: () => void;
  destination?: string;
};

export default function Navigation2DView({ onBack, destination }: Navigation2DViewProps) {
  const {
    building,
    path,
    userPosition,
    showsUserLocation,
    hasArrivedAtBuilding,
    banner,
    summary,
    retry,
    showFloorPlan,
    toggleFloorPlan,
    floorPlanLevel,
    lowerFloorName,
    upperFloorName,
    canGoDownOneFloor,
    canGoUpOneFloor,
    goDownOneFloor,
    goUpOneFloor,
  } = useNavigation2DViewModel(destination);
  // Dark appearance adds the overrides in darkStyles; light keeps the original colors.
  const dark = useAppTheme().isDark;

  return (
    <SafeAreaView style={[styles.safeArea, dark && darkStyles.safeArea]}>
      <View style={styles.page}>
        {/* Return to the navigation options. */}
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
          <Text style={[styles.backText, dark && darkStyles.accent]}>{"‹  Navigation Options"}</Text>
        </Pressable>

        {/* Keep the selected destination visible while switching map views. */}
        {destination && (
          <Text
            accessibilityLabel={`Selected destination: ${destination}`}
            style={[styles.destination, dark && darkStyles.text]}
          >
            Destination: {destination}
          </Text>
        )}

        <View style={[styles.mapContainer, dark && darkStyles.mapContainer]}>
          {showFloorPlan ? (
            <View style={styles.floorPlanContent}>
              <IndoorFloorPlanView
                key={floorPlanLevel}
                destination={destination}
                level={floorPlanLevel}
                userPosition={userPosition}
              />
            </View>
          ) : (
            <CampusMap showsUserLocation={showsUserLocation} destination={building} path={path} />
          )}

          {/* Show the indoor handoff prompt after outdoor navigation reaches the building. */}
          {!showFloorPlan && (
            <View accessibilityLiveRegion="polite" style={[styles.card, dark && darkStyles.card, styles.banner]}>
              <View style={styles.bannerRow}>
                {banner.isLoading && <ActivityIndicator color="#A83232" style={styles.spinner} />}
                <Text style={[styles.bannerTitle, dark && darkStyles.text]}>
                  {hasArrivedAtBuilding ? "Are you inside?" : banner.title}
                </Text>
              </View>

              {banner.detail && <Text style={[styles.bannerDetail, dark && darkStyles.muted]}>{banner.detail}</Text>}

              {hasArrivedAtBuilding ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={toggleFloorPlan}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                >
                  <Text style={styles.actionText}>Yes, I’m inside</Text>
                </Pressable>
              ) : banner.showRetry ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={retry}
                  style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                >
                  <Text style={styles.actionText}>Try again</Text>
                </Pressable>
              ) : null}
            </View>
          )}

          {/* Show remaining time and distance only for the outdoor route. */}
          {!showFloorPlan && summary && (
            <View style={[styles.card, dark && darkStyles.card, styles.summary]}>
              <Text style={[styles.summaryTime, dark && darkStyles.text]}>{summary.time}</Text>
              <Text style={[styles.summaryDistance, dark && darkStyles.muted]}>{summary.distance}</Text>
            </View>
          )}
        </View>

        {/* Show floor controls around the indoor/outdoor switch while indoors. */}
        {showFloorPlan ? (
          <View style={styles.floorControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                lowerFloorName
                  ? `Go downstairs to ${lowerFloorName}`
                  : "No lower floor available"
              }
              disabled={!canGoDownOneFloor}
              onPress={goDownOneFloor}
              style={({ pressed }) => [
                styles.floorButton,
                dark && darkStyles.floorButton,
                !canGoDownOneFloor && styles.disabledFloorButton,
                !canGoDownOneFloor && dark && darkStyles.disabledFloorButton,
                pressed && canGoDownOneFloor && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.floorButtonText,
                  dark && darkStyles.accent,
                  !canGoDownOneFloor && styles.disabledFloorButtonText,
                ]}
              >
                Down
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={toggleFloorPlan}
              style={[styles.modeButton, styles.floorModeButton]}
            >
              <Text style={styles.modeButtonText}>Step outside</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                upperFloorName
                  ? `Go upstairs to ${upperFloorName}`
                  : "No upper floor available"
              }
              disabled={!canGoUpOneFloor}
              onPress={goUpOneFloor}
              style={({ pressed }) => [
                styles.floorButton,
                dark && darkStyles.floorButton,
                !canGoUpOneFloor && styles.disabledFloorButton,
                !canGoUpOneFloor && dark && darkStyles.disabledFloorButton,
                pressed && canGoUpOneFloor && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.floorButtonText,
                  dark && darkStyles.accent,
                  !canGoUpOneFloor && styles.disabledFloorButtonText,
                ]}
              >
                Up
              </Text>
            </Pressable>
          </View>
        ) : destination ? (
          <Pressable
            accessibilityRole="button"
            onPress={toggleFloorPlan}
            style={styles.modeButton}
          >
            <Text style={styles.modeButtonText}>
              {`Step inside ${building?.name ?? "the building"}`}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },
  page: {
    flex: 1,
    paddingHorizontal: 24,
  },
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
  destination: {
    marginTop: 12,
    color: "#30343A",
    fontSize: 16,
    fontWeight: "700",
  },
  mapContainer: {
    flex: 1,
    marginTop: 16,
    marginBottom: 12,
    borderRadius: 22,
    backgroundColor: "#E9EEF0",
    borderWidth: 1,
    borderColor: "#D9E0E3",
    overflow: "hidden",
  },
  floorPlanContent: {
    flex: 1,
  },
  card: {
    position: "absolute",
    left: 12,
    right: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  banner: {
    top: 12,
  },
  bannerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  spinner: {
    marginRight: 10,
  },
  bannerTitle: {
    flex: 1,
    color: "#202124",
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "800",
  },
  bannerDetail: {
    marginTop: 4,
    color: "#656B73",
    fontSize: 14,
    lineHeight: 19,
  },
  actionButton: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: "#A83232",
  },
  actionText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
  summary: {
    bottom: 12,
    flexDirection: "row",
    alignItems: "baseline",
    gap: 10,
  },
  summaryTime: {
    color: "#202124",
    fontSize: 20,
    fontWeight: "800",
  },
  summaryDistance: {
    color: "#656B73",
    fontSize: 15,
  },
  modeButton: {
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#A83232",
  },
  modeButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  floorControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
  },
  floorModeButton: {
    flex: 1,
  },
  floorButton: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9E0E3",
  },
  floorButtonText: {
    color: "#A83232",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  disabledFloorButton: {
    backgroundColor: "#E9EEF0",
  },
  disabledFloorButtonText: {
    color: "#899097",
  },
});

// Dark appearance overrides (colors match DARK_THEME in lib/settings.tsx).
const darkStyles = StyleSheet.create({
  safeArea: { backgroundColor: "#121417" },
  mapContainer: { backgroundColor: "#1E2227", borderColor: "#343A40" },
  card: { backgroundColor: "#1E2227" },
  floorButton: { backgroundColor: "#1E2227", borderColor: "#343A40" },
  disabledFloorButton: { backgroundColor: "#181B1F" },
  text: { color: "#F1F3F4" },
  muted: { color: "#A6ADB4" },
  accent: { color: "#E57373" },
});
