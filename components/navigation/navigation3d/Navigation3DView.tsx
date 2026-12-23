/* Generated with the assistance of Codex */

import React, { useEffect, useState } from "react";

import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { ViroARSceneNavigator } from "@reactvision/react-viro";

import Navigation3DARScene from "./Navigation3DARScene";
import WaypointRecorder from "./WaypointRecorder";

import { useNavigation3DViewModel } from "./Navigation3DViewModel";
import { PILOT_ENTRANCES, useAutomaticARNavigation } from "./useAutomaticARNavigation";

import {
  getCameraPose,
  getFloorHeight,
  setActiveARRoute,
} from "./Navigation3DARBridge";

import {
  resolveClassroomNumber,
} from "./MorgridgeARRoute";

import EntranceConfirmation from "./EntranceConfirmation";
import { suggestEntrance, type OutdoorFix } from "./MorgridgeEntranceGPS";
import type { MeasuredEntranceId } from "./MorgridgeMeasuredRoutes";

const INITIAL_SCENE = {
  scene: Navigation3DARScene,
};

type Navigation3DViewProps = {
  onBack: () => void;
  destination?: string;
  outdoorFix?: OutdoorFix | null;
};

export default function Navigation3DView({
  onBack,
  destination,
  outdoorFix,
}: Navigation3DViewProps) {
  const vm = useNavigation3DViewModel(destination);

  const trackingReady =
    vm.state.tracking === "tracking";

  const floorReady =
    vm.state.floor === "detected";

  const navigation = useAutomaticARNavigation(
    vm.state.tracking,
    floorReady
  );

  const [mode, setMode] = useState<"classroom" | "test" | "mapping">("classroom");
  const [selectedEntrance, setSelectedEntrance] = useState<MeasuredEntranceId | null>(null);
  const [suggestedEntrance] = useState(() => suggestEntrance(outdoorFix ?? null));
  const classroomNumber = resolveClassroomNumber(destination);
  const classroomSupported = classroomNumber === "1570";
  const changeMode = (nextMode: "classroom" | "test" | "mapping") => {
    if (nextMode === mode) return;
    const apply = () => { navigation.stopNavigation(); setMode(nextMode); setShowDiagnostics(false); };
    if (mode === "mapping") Alert.alert("Leave Mapping Mode?", "Export first. Unsaved measurements will be lost.", [{text: "Cancel", style: "cancel"}, {text: "Leave", onPress: apply}]);
    else apply();
  };

  useEffect(() => {
    if (mode !== "test" && !navigation.active && !navigation.arrived) {
      setActiveARRoute({ points: [], floorY: 0, nextWaypointIndex: 0 });
    }
  }, [mode, navigation.active, navigation.arrived, selectedEntrance]);

  const [pose, setPose] = useState(getCameraPose);

  const [showDiagnostics, setShowDiagnostics] =
    useState(false);

  const [referencePosition, setReferencePosition] =
    useState<number[] | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setPose(getCameraPose());
    }, 250);

    return () => clearInterval(timer);
  }, []);

  const displacement =
    pose && referencePosition
      ? Math.hypot(
          pose.position[0] - referencePosition[0],
          pose.position[2] - referencePosition[2]
        )
      : 0;

  const resetMeasurement = () => {
    const currentPose = getCameraPose();

    if (currentPose) {
      setReferencePosition([...currentPose.position]);
    }
  };

  const ready =
    trackingReady &&
    floorReady &&
    pose !== null;

  // Classroom playback is a supervised developer trial, not production guidance.
  const pilotSupported = classroomSupported && selectedEntrance !== null && PILOT_ENTRANCES.includes(selectedEntrance);
  const canStart = ready && (mode === "test" || (mode === "classroom" && pilotSupported));

  const floorY = getFloorHeight();

  const cameraHeight =
    pose && floorY !== null
      ? pose.position[1] - floorY
      : null;

  const heading = navigation.heading;

  const arrowSymbol = navigation.interrupted ? "!" : navigation.arrived
    ? "\u2713"
    : !Number.isFinite(heading)
      ? "\u2014"
      : Math.abs(heading) >= 150
        ? "\u21BB"
        : heading > 60
          ? "\u2192"
          : heading > 20
            ? "\u2197"
            : heading < -60
              ? "\u2190"
              : heading < -20
                ? "\u2196"
                : "\u2191";

  const progress = navigation.arrived
  ? 100
  : navigation.totalDistance > 0
    ? Math.max(
        0,
        Math.min(
          100,
          (
            1 -
            navigation.remainingDistance /
              navigation.totalDistance
          ) * 100
        )
      )
    : 0;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.page}>

        {/* Full-screen AR camera */}
        <ViroARSceneNavigator
          autofocus
          initialScene={INITIAL_SCENE}
          style={s.ar}
        />

        {/* Compact top navigation panel */}
        <View style={s.topOverlay}>
          <Pressable
            onPress={() => {
              const leave = () => { navigation.stopNavigation(); onBack(); };
              if (mode === "mapping") Alert.alert("Leave Mapping Mode?", "Export first. Unsaved measurements will be lost.", [{text: "Cancel", style: "cancel"}, {text: "Leave", onPress: leave}]);
              else leave();
            }}
          >
            <Text style={s.back}>
              {"\u2039"} Navigation Options
            </Text>
          </Pressable>

          <Text style={s.title}>
            3D AR Navigation
          </Text>

          <Text
            style={s.destination}
            numberOfLines={2}
          >
            {destination || "No destination selected"}
          </Text>

          <View style={s.statusRow}>
            <View
              style={[
                s.statusDot,
                {
                  backgroundColor: (mode === "mapping" ? trackingReady : ready)
                    ? "#4ade80"
                    : "#fbbf24",
                },
              ]}
            />

            <Text style={s.status}>
              {navigation.interrupted ? "Route trial stopped" : navigation.active && mode === "classroom" && trackingReady && !floorReady ? "Camera tracking active - retaining floor estimate" : mode === "mapping" && trackingReady ? "Camera tracking active - floor optional" : ready
                ? "Floor detected - tracking active"
                : vm.state.statusMessage}
            </Text>
          </View>

          <Text style={s.testLabel}>
            {mode === "mapping" ? "Physical waypoint recording" : mode === "test" ? "Automatic test route" : "Morgridge indoor navigation — trial"}
          </Text>
        </View>

        {/* Automatic navigation controls */}
        <View style={s.bottomOverlay}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator>
          {!navigation.active && (
            <>
              <View style={s.modeRow}>
                {(["classroom", "test", "mapping"] as const).map((item) => (
                  <Pressable key={item} onPress={() => changeMode(item)}
                    accessibilityRole="button" accessibilityState={{ selected: mode === item }}
                    style={[s.modeButton, mode === item && s.modeActive]}>
                    <Text style={s.buttonText}>{item === "classroom" ? "Classroom" : item === "test" ? "Test Mode" : "Mapping"}</Text>
                  </Pressable>
                ))}
              </View>
              {mode === "classroom" && (
                <View style={s.entranceSection}>
                  {classroomSupported ? <>
                    <EntranceConfirmation suggested={suggestedEntrance} confirmed={selectedEntrance} onConfirm={setSelectedEntrance}/>
                    <Text style={s.warning}>{selectedEntrance === "C" ? "Entrance C is preview-only: steps require elevation-aware guidance." : "Developer trial only. Check the physical path; the app cannot detect obstacles."}</Text>
                  </> : <Text style={s.warning}>Measured routes are currently available only for Morgridge 1570.</Text>}
                </View>
              )}
            </>
          )}

          {mode === "mapping" ? (
            <WaypointRecorder trackingReady={trackingReady} />
          ) : (<>
          <View style={s.instructionRow}>
            <View style={s.instructionIcon}>
              <Text style={s.arrow}>
                {arrowSymbol}
              </Text>
            </View>

            <View style={s.instructionCopy}>
              <Text style={s.instruction}>
                {navigation.instruction}
              </Text>

              <Text style={s.caption}>
                {navigation.interrupted
                  ? "Arrows hidden — end the trial"
                  : navigation.arrived
                  ? (navigation.navigationMode === "classroom" ? "Check the classroom sign" : "Test route completed")
                  : navigation.active
                    ? `${navigation.distanceToNext.toFixed(1)} m to next waypoint`
                    : mode === "test" ? "Face a clear, unobstructed path" : "Match the entrance photo at P1"}
              </Text>
            </View>
          </View>

          {/* Live distance and route progress */}
          {(navigation.active ||
            navigation.arrived) && (
            <View style={s.progressSection}>
              <View style={s.progressRow}>
                <Text style={s.caption}>
                  Remaining distance
                </Text>

                <Text style={s.remainingDistance}>
                  {navigation.remainingDistance.toFixed(1)} m
                </Text>
              </View>

              <View style={s.progressTrack}>
                <View
                  style={[
                    s.progressFill,
                    {
                      width: `${progress}%`,
                    },
                  ]}
                />
              </View>
            </View>
          )}

          {/* Start or stop automatic navigation */}
          {navigation.active ? (
            <Pressable
              onPress={navigation.stopNavigation}
              style={s.stopButton}
            >
              <Text style={s.buttonText}>
                {navigation.interrupted ? "End Trial" : "Stop Navigation"}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => {
                setShowDiagnostics(false);
                if (mode === "test") navigation.startTestNavigation();
                else if (mode === "classroom" && selectedEntrance && pilotSupported) {
                  const entrance = selectedEntrance;
                  Alert.alert("Start supervised route trial?", "Stand exactly at the photographed P1, face the same direction, and check that the route is level and clear. Stop if arrows disagree with the real hallway. The app cannot detect obstacles.", [
                    {text: "Cancel", style: "cancel"},
                    {text: "Start trial", onPress: () => navigation.startClassroomNavigation(entrance, destination)},
                  ]);
                }
              }}
              disabled={!canStart}
              style={[
                s.startButton,
                !canStart && s.disabled,
              ]}
            >
              <Text style={s.buttonText}>
                {mode === "test"
                  ? (navigation.arrived ? "Start Another Test" : "Start Test Navigation")
                  : !classroomSupported ? "No Mapped Route"
                  : !selectedEntrance ? "Confirm Entrance First"
                  : !pilotSupported ? "Elevation Calibration Required"
                  : !ready ? "Waiting for Tracking"
                  : "Start Supervised Route Trial"}
              </Text>
            </Pressable>
          )}

          {mode === "test" && !navigation.active &&
            !navigation.arrived && (
              <Text style={s.testDescription}>
                Test route: 2 m forward, then
                1.5 m right. Make sure both
                segments are clear before starting.
              </Text>
            )}

          {/* Expandable camera diagnostics */}
          <Pressable
            onPress={() =>
              setShowDiagnostics(
                (current) => !current
              )
            }
            style={s.diagnosticToggle}
            accessibilityRole="button"
            accessibilityState={{
              expanded: showDiagnostics,
            }}
          >
            <Text style={s.diagnosticToggleText}>
              Camera diagnostics
            </Text>

            <Text style={s.diagnosticToggleText}>
              {showDiagnostics ? "\u25B2" : "\u25BC"}
            </Text>
          </Pressable>

          {showDiagnostics && (
            <View style={s.diagnostics}>
              {pose ? (
                <>
                  <Text style={s.coordinateText}>
                    X: {pose.position[0].toFixed(2)} m
                    {"  |  "}
                    Y: {pose.position[1].toFixed(2)} m
                    {"  |  "}
                    Z: {pose.position[2].toFixed(2)} m
                  </Text>

                  <Text style={s.caption}>
                    Forward:{" "}
                    {pose.forward[0].toFixed(2)},{" "}
                    {pose.forward[1].toFixed(2)},{" "}
                    {pose.forward[2].toFixed(2)}
                  </Text>

                  <Text style={s.caption}>
                    Floor Y:{" "}
                    {floorY !== null
                      ? `${floorY.toFixed(2)} m`
                      : "Unknown"}
                  </Text>

                  <Text style={s.caption}>
                    Camera height above floor:{" "}
                    {cameraHeight !== null
                      ? `${cameraHeight.toFixed(2)} m`
                      : "Unknown"}
                  </Text>

                  <Text style={s.distance}>
                    {referencePosition
                      ? `${displacement.toFixed(2)} m`
                      : "Not calibrated"}
                  </Text>

                  <Text style={s.caption}>
                    Horizontal displacement
                  </Text>

                  <Pressable
                    onPress={resetMeasurement}
                    disabled={!trackingReady}
                    style={[
                      s.measureButton,
                      !trackingReady && s.disabled,
                    ]}
                  >
                    <Text style={s.buttonText}>
                      {referencePosition
                        ? "Reset Measurement"
                        : "Set Starting Position"}
                    </Text>
                  </Pressable>
                </>
              ) : (
                <Text style={s.caption}>
                  Waiting for camera tracking...
                </Text>
              )}
            </View>
          )}
          </>)}
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#000",
  },

  page: {
    flex: 1,
  },

  ar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  topOverlay: {
    position: "absolute",
    top: 8,
    left: 12,
    right: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "rgba(15,22,18,0.84)",
  },

  back: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 7,
  },

  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
  },

  destination: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  status: {
    color: "#8dffb1",
    fontSize: 12,
    flex: 1,
  },

  testLabel: {
    color: "#fbbf24",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 5,
  },

  bottomOverlay: {
    maxHeight: "48%",
    position: "absolute",
    bottom: 10,
    left: 12,
    right: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(15,22,18,0.88)",
  },

  instructionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  instructionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#203e2b",
    alignItems: "center",
    justifyContent: "center",
  },

  arrow: {
    fontSize: 32,
    color: "#8dffb1",
    fontWeight: "800",
  },

  instructionCopy: {
    flex: 1,
  },

  instruction: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },

  caption: {
    fontSize: 12,
    color: "#b5d8c2",
    marginTop: 3,
  },

  progressSection: {
    marginTop: 12,
  },

  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  remainingDistance: {
    color: "#8dffb1",
    fontSize: 18,
    fontWeight: "800",
  },

  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "#38473d",
    marginTop: 7,
    overflow: "hidden",
  },

  progressFill: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "#4ade80",
  },

  startButton: {
    backgroundColor: "#007a45",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  stopButton: {
    backgroundColor: "#a83232",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12,
  },

  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },

  testDescription: {
    color: "#b5d8c2",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 7,
  },

  diagnosticToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#405448",
    paddingTop: 10,
    marginTop: 12,
  },

  diagnosticToggleText: {
    color: "#b5d8c2",
    fontSize: 12,
    fontWeight: "600",
  },

  diagnostics: {
    paddingTop: 12,
  },

  coordinateText: {
    color: "#8dffb1",
    fontSize: 12,
    fontWeight: "600",
  },

  distance: {
    color: "#8dffb1",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 8,
  },

  measureButton: {
    backgroundColor: "#007a45",
    padding: 9,
    marginTop: 8,
    borderRadius: 8,
    alignItems: "center",
  },

  modeRow: { flexDirection: "row", gap: 6, marginBottom: 8 },
  modeButton: { flex: 1, backgroundColor: "#303b35", paddingVertical: 9, borderRadius: 8, alignItems: "center" },
  modeActive: { backgroundColor: "#007a45" },
  entranceSection: { marginBottom: 8 },
  sectionTitle: { color: "#fff", fontSize: 13, fontWeight: "700", marginBottom: 8 },
  routeDoor: { color: "#8dffb1", fontSize: 14, fontWeight: "700", marginTop: 4 },
  warning: { color: "#fbbf24", fontSize: 12, marginTop: 6 },
  disabled: {
    opacity: 0.5,
  },
});
