/* Generated with the assistance of Claude */

import { useCallback, useEffect, useRef, useState } from "react";
import { formatDistance } from "../../../lib/geo";
import { useSettings } from "../../../lib/settings";
import {
  FLOOR_PLAN_METADATA,
  getAdjacentFloor,
  resolveFloorPlanLevel,
  type FloorPlanLevel,
} from "./IndoorFloorPlanModel";
import {
  BUILDINGS,
  REROUTE_COOLDOWN_MS,
  currentStepIndex,
  getWalkingRoute,
  hasArrived,
  isOffRoute,
  requestLocationPermission,
  resolveBuilding,
  routeRemainingMeters,
  stepRemainingMeters,
  walkingSeconds,
  watchUserLocation,
  type Building,
  type LatLng,
  type WalkingRoute,
} from "./Navigation2DModel";

type NavigationStatus =
  | "idle" // no supported building selected
  | "permission-denied"
  | "locating"
  | "routing"
  | "navigating"
  | "arrived"
  | "error";

// What the instruction card at the top of the map shows.
export type Navigation2DBanner = {
  title: string;
  detail?: string;
  isLoading: boolean;
  showRetry: boolean;
};

// What the summary bar at the bottom of the map shows while navigating.
export type Navigation2DSummary = { time: string; distance: string };

// Run outdoor walking navigation to the building named in the destination, and turn the
// result into text the 2D navigation view can show as-is.
export function useNavigation2DViewModel(destination: string | undefined) {
  const building = resolveBuilding(destination);
  // Distances follow the units chosen in Settings.
  const { distanceUnits } = useSettings().settings;

  const [status, setStatus] = useState<NavigationStatus>(building ? "locating" : "idle");
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState<(LatLng & { accuracy: number | null }) | null>(null);
  const [route, setRoute] = useState<WalkingRoute | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [showFloorPlan, setShowFloorPlan] = useState(false);
  const [floorPlanLevel, setFloorPlanLevel] = useState<FloorPlanLevel>(
    () => resolveFloorPlanLevel(destination) ?? "level-one",
  );

  const isFetchingRef = useRef(false);
  const lastFetchRef = useRef(0);
  const hasArrivedRef = useRef(false);

  // Start on the destination's floor whenever the selected destination changes.
  useEffect(() => {
    setFloorPlanLevel(resolveFloorPlanLevel(destination) ?? "level-one");
  }, [destination]);

  // Watch the user's location while a supported building is selected.
  useEffect(() => {
    if (!building) { setStatus("idle"); return; }
    let subscription: { remove: () => void } | null = null;
    let isViewOpen = true;
    hasArrivedRef.current = false;
    setRoute(null);
    setStepIndex(0);
    setError(null);
    setStatus("locating");

    (async () => {
      const granted = await requestLocationPermission();
      if (!isViewOpen) return;
      if (!granted) { setStatus("permission-denied"); return; }
      subscription = await watchUserLocation(setPosition);
      if (!isViewOpen) subscription.remove();
    })().catch(() => {
      if (isViewOpen) { setError("Could not read your location."); setStatus("error"); }
    });

    return () => { isViewOpen = false; subscription?.remove(); };
  }, [building, retryCount]);

  const requestRoute = useCallback(async (from: LatLng, to: Building) => {
    isFetchingRef.current = true;
    lastFetchRef.current = Date.now();
    setStatus((current) => (current === "navigating" ? current : "routing"));
    try {
      setRoute(await getWalkingRoute(from, to));
      setStepIndex(0);
      setError(null);
      setStatus("navigating");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not get directions.");
      setStatus("error");
    } finally {
      isFetchingRef.current = false;
    }
  }, []);

  // React to each new position: arrival, first route, re-routing, and step progress.
  useEffect(() => {
    if (!building || !position || hasArrivedRef.current || isFetchingRef.current) return;
    if (status === "error" || status === "permission-denied") return;

    if (hasArrived(position, building)) {
      hasArrivedRef.current = true;
      setStatus("arrived");
      return;
    }
    if (!route) { void requestRoute(position, building); return; }

    if (isOffRoute(position, route)) {
      if (Date.now() - lastFetchRef.current > REROUTE_COOLDOWN_MS) void requestRoute(position, building);
      return;
    }
    const next = currentStepIndex(position, route, stepIndex);
    if (next !== stepIndex) setStepIndex(next);
  }, [building, position, route, stepIndex, status, requestRoute]);

  const retry = useCallback(() => {
    setError(null);
    setRetryCount((count) => count + 1);
  }, []);

  // Switch between outdoor campus directions and the indoor floor-plan preview.
  const toggleFloorPlan = useCallback(() => {
    if (showFloorPlan) {
      setFloorPlanLevel(resolveFloorPlanLevel(destination) ?? "level-one");
    }
    setShowFloorPlan((visible) => !visible);
  }, [destination, showFloorPlan]);

  // Move between the floor images currently available for Morgridge Hall.
  const goDownOneFloor = useCallback(() => {
    setFloorPlanLevel((current) => getAdjacentFloor(current, -1) ?? current);
  }, []);
  const goUpOneFloor = useCallback(() => {
    setFloorPlanLevel((current) => getAdjacentFloor(current, 1) ?? current);
  }, []);
  const lowerFloor = getAdjacentFloor(floorPlanLevel, -1);
  const upperFloor = getAdjacentFloor(floorPlanLevel, 1);

  return {
    building,
    path: route?.path,
    userPosition: position,
    showsUserLocation: position !== null,
    hasArrivedAtBuilding: status === "arrived",
    banner: buildBanner(),
    summary: buildSummary(),
    retry,
    showFloorPlan,
    toggleFloorPlan,
    floorPlanLevel,
    lowerFloorName: lowerFloor ? FLOOR_PLAN_METADATA[lowerFloor].label : null,
    upperFloorName: upperFloor ? FLOOR_PLAN_METADATA[upperFloor].label : null,
    canGoDownOneFloor: lowerFloor !== null,
    canGoUpOneFloor: upperFloor !== null,
    goDownOneFloor,
    goUpOneFloor,
  };

  function buildBanner(): Navigation2DBanner {
    const message = (title: string, detail?: string, extra: Partial<Navigation2DBanner> = {}) =>
      ({ title, detail, isLoading: false, showRetry: false, ...extra });

    if (!destination) return message("No destination selected", "Pick a class from your schedule or a recent location.");
    if (!building) {
      return message("Building not supported yet", "Outdoor directions are available for " + BUILDINGS.map((b) => b.name).join(" and ") + ".");
    }
    if (status === "permission-denied") {
      return message("Location access is off", "Allow location access in Settings to get walking directions.", { showRetry: true });
    }
    if (status === "error") return message("Couldn't get directions", error ?? undefined, { showRetry: true });
    if (status === "arrived") return message("You've arrived at " + building.name, "Head inside to find your room.");
    if (!route || !position) {
      return message(status === "routing" ? "Finding a walking route…" : "Finding your location…", undefined, { isLoading: true });
    }

    // Show the upcoming maneuver and how far away it is; on the last step, the arrival.
    const distance = "In " + formatDistance(stepRemainingMeters(position, route, stepIndex), distanceUnits);
    const next = route.steps[stepIndex + 1];
    const after = route.steps[stepIndex + 2];
    if (!next) return message("Arrive at " + building.name, distance);
    return message(next.instruction, distance + (after ? " · then " + after.instruction : ""));
  }

  function buildSummary(): Navigation2DSummary | null {
    if (status !== "navigating" || !route || !position) return null;
    const meters = routeRemainingMeters(position, route, stepIndex);
    return {
      time: Math.max(1, Math.round(walkingSeconds(meters) / 60)) + " min",
      distance: formatDistance(meters, distanceUnits) + " · walking",
    };
  }
}
