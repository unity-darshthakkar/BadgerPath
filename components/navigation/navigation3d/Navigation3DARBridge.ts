/* Generated with the assistance of Codex */

import type { ARSceneCallbacks } from "./Navigation3DModel";
import type { CameraPose } from "./Navigation3DCalibration";
import type { RoutePoint } from "./Navigation3DModel";

let callbacks: ARSceneCallbacks | undefined;
let resetVersion = 0;

const resetListeners = new Set<() => void>();

export function setARSceneCallbacks(
  next: ARSceneCallbacks
) {
  callbacks = next;
}

export function getARSceneCallbacks() {
  return callbacks;
}

export function requestFloorReset() {
  resetVersion += 1;
  resetListeners.forEach((listener) => listener());
}

export function getFloorResetVersion() {
  return resetVersion;
}

export function subscribeToFloorReset(
  listener: () => void
) {
  resetListeners.add(listener);

  return () => {
    resetListeners.delete(listener);
  };
}

// Live camera tracking
let cameraPose: CameraPose | null = null;

const cameraListeners = new Set<() => void>();

export function setCameraPose(pose: CameraPose) {
  cameraPose = pose;
  cameraListeners.forEach((listener) => listener());
}

export function getCameraPose() {
  return cameraPose;
}

export function subscribeToCameraPose(
  listener: () => void
) {
  cameraListeners.add(listener);

  return () => {
    cameraListeners.delete(listener);
  };
}

// Detected floor height in AR world coordinates
let floorHeight: number | null = null;

export function setFloorHeight(height: number | null) {
  floorHeight = height;
}

export function getFloorHeight() {
  return floorHeight;
}

export function clearCameraPose() {
  cameraPose = null;
  floorHeight = null;
  cameraListeners.forEach((listener) => listener());
}



// Active world-space navigation route.
export interface ActiveARRoute {
  points: RoutePoint[];
  floorY: number;
  nextWaypointIndex: number;
}

let activeRoute: ActiveARRoute | null = null;

const routeListeners = new Set<() => void>();

export function setActiveARRoute(
  route: ActiveARRoute | null
) {
  activeRoute = route;

  routeListeners.forEach((listener) => listener());
}

export function getActiveARRoute() {
  return activeRoute;
}

export function subscribeToARRoute(
  listener: () => void
) {
  routeListeners.add(listener);

  return () => {
    routeListeners.delete(listener);
  };
}
