/* Generated with the assistance of Codex */

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Navigation3DState, RouteDirection, TrackingState, ARSceneCallbacks } from "./Navigation3DModel";
import { requestFloorReset, setARSceneCallbacks } from "./Navigation3DARBridge";
let activeDirection: RouteDirection = "forward";
const listeners = new Set<() => void>();
export function setActiveDirection(direction: RouteDirection) { activeDirection = direction; listeners.forEach((listener) => listener()); }
export function subscribeToDirection(listener: () => void) { listeners.add(listener); return () => listeners.delete(listener); }
export function getActiveDirection() { return activeDirection; }
export function useNavigation3DViewModel(destination?: string) {
  const [state, setState] = useState<Navigation3DState>({ destination, direction: activeDirection, tracking: "initializing", floor: "searching", anchor: "unanchored", calibration: "ready", status: "locating", statusMessage: "Locating floor..." });
  useEffect(() => setState((current) => ({ ...current, destination })), [destination]);
  const selectDirection = useCallback((direction: RouteDirection) => { setActiveDirection(direction); setState((current) => ({ ...current, direction })); }, []);
  const onTracking = useCallback((tracking: TrackingState) => setState((current) => ({ ...current, tracking, status: tracking === "lost" ? "recovering" : current.anchor === "anchored" ? "ready" : "locating", statusMessage: tracking === "lost" ? "Tracking lost - point toward the floor and move slowly" : current.statusMessage })), []);
  const onAnchorFound = useCallback(() => setState((current) => ({ ...current, floor: "detected", anchor: "anchored", status: "ready", statusMessage: "Floor located - arrows anchored" })), []);
  const onAnchorRemoved = useCallback(() => setState((current) => ({ ...current, floor: "lost", anchor: "removed", status: "recovering", statusMessage: "Floor tracking lost - point toward the floor and move slowly" })), []);
  const recalibrate = useCallback(() => { requestFloorReset(); setState((current) => ({ ...current, floor: "searching", anchor: "unanchored", calibration: "requested", status: "locating", statusMessage: "Locating floor..." })); }, []);
  const callbacks = useMemo<ARSceneCallbacks>(() => ({ onTracking, onAnchorFound, onAnchorUpdated: onAnchorFound, onAnchorRemoved }), [onTracking, onAnchorFound, onAnchorRemoved]);
  useEffect(() => { setARSceneCallbacks(callbacks); }, [callbacks]);
  return { state, selectDirection, recalibrate };
}
