/* Generated with the assistance of Claude */

import * as Location from "expo-location";
import { fetchWalkingRoute, type WalkingRoute } from "../../../api/directions";
import { BUILDINGS, resolveBuilding, type Building } from "../../../data/buildings";
import { distanceMeters, distanceToPathMeters, type LatLng } from "../../../lib/geo";

export type { Building, LatLng, WalkingRoute };
export { BUILDINGS, resolveBuilding };

// Navigation rules, in meters.
const ARRIVAL_RADIUS_M = 20;
const OFF_ROUTE_M = 40;
// How close the user must be to a later step's path before navigation moves on to that step.
const STEP_MATCH_M = 20;
const WALKING_SPEED_MPS = 1.4;

// Minimum time between re-route requests, to limit Routes API usage.
export const REROUTE_COOLDOWN_MS = 15000;

// Ask for "while using the app" location access. Resolves true when granted.
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === "granted";
}

// Report the user's position as they move. Call remove() on the result to stop.
export function watchUserLocation(
  onChange: (position: LatLng & { accuracy: number | null }) => void,
): Promise<Location.LocationSubscription> {
  return Location.watchPositionAsync(
    { accuracy: Location.Accuracy.High, distanceInterval: 3, timeInterval: 2000 },
    ({ coords }) => onChange({
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: coords.accuracy,
    }),
  );
}

// Walking route from the user's position to the building's entrance.
export function getWalkingRoute(from: LatLng, building: Building): Promise<WalkingRoute> {
  return fetchWalkingRoute(from, building.entrance);
}

export function hasArrived(position: LatLng, building: Building): boolean {
  return distanceMeters(position, building.entrance) <= ARRIVAL_RADIUS_M;
}

export function isOffRoute(position: LatLng, route: WalkingRoute): boolean {
  return distanceToPathMeters(position, route.path) > OFF_ROUTE_M;
}

// The step the user is on: the latest later step whose path they are near. Never moves
// backward, so a route that doubles back on itself does not jump to an earlier step.
export function currentStepIndex(position: LatLng, route: WalkingRoute, previous: number): number {
  for (let i = route.steps.length - 1; i > previous; i--) {
    if (distanceToPathMeters(position, route.steps[i].path) <= STEP_MATCH_M) return i;
  }
  return previous;
}

// Distance to the end of the current step, i.e. to the next maneuver.
export function stepRemainingMeters(position: LatLng, route: WalkingRoute, stepIndex: number): number {
  return distanceMeters(position, route.steps[stepIndex].end);
}

// Distance left on the whole route: the rest of this step plus every later step.
export function routeRemainingMeters(position: LatLng, route: WalkingRoute, stepIndex: number): number {
  const later = route.steps.slice(stepIndex + 1).reduce((sum, step) => sum + step.distanceMeters, 0);
  return stepRemainingMeters(position, route, stepIndex) + later;
}

export function walkingSeconds(meters: number): number {
  return Math.round(meters / WALKING_SPEED_MPS);
}
