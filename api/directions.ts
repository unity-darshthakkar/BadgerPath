/* Generated with the assistance of Claude */

import { decodePolyline, type LatLng } from "../lib/geo";

export type RouteStep = {
  instruction: string;
  maneuver?: string;
  distanceMeters: number;
  path: LatLng[];
  end: LatLng;
};

export type WalkingRoute = {
  path: LatLng[];
  steps: RouteStep[];
  distanceMeters: number;
  durationSec: number;
};

const ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes";
// Only request the fields the app uses; the Routes API requires a field mask and bills by it.
const FIELD_MASK = [
  "routes.distanceMeters",
  "routes.duration",
  "routes.polyline.encodedPolyline",
  "routes.legs.steps.distanceMeters",
  "routes.legs.steps.navigationInstruction",
  "routes.legs.steps.endLocation",
  "routes.legs.steps.polyline.encodedPolyline",
].join(",");

type ApiLatLng = { latLng: LatLng };
type ApiStep = {
  distanceMeters?: number;
  navigationInstruction?: { maneuver?: string; instructions?: string };
  endLocation: ApiLatLng;
  polyline: { encodedPolyline: string };
};
type ApiResponse = {
  routes?: { distanceMeters?: number; duration?: string; polyline: { encodedPolyline: string }; legs: { steps?: ApiStep[] }[] }[];
  error?: { message?: string };
};

const waypoint = (point: LatLng) => ({ location: { latLng: point } });

// Asks the Google Routes API for a walking route. Throws an Error with a user-readable message on failure.
export async function fetchWalkingRoute(origin: LatLng, destination: LatLng): Promise<WalkingRoute> {
  // EXPO_PUBLIC_ variables are inlined into the JS bundle. Restrict this key to the Routes API only.
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_ROUTES_API_KEY;
  if (!apiKey) throw new Error("Directions are not configured: EXPO_PUBLIC_GOOGLE_ROUTES_API_KEY is missing from .env.");

  const response = await fetch(ROUTES_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": apiKey, "X-Goog-FieldMask": FIELD_MASK },
    body: JSON.stringify({
      origin: waypoint(origin),
      destination: waypoint(destination),
      travelMode: "WALK",
      languageCode: "en-US",
      units: "IMPERIAL",
    }),
  });
  const data = (await response.json().catch(() => ({}))) as ApiResponse;
  if (!response.ok) throw new Error(data.error?.message ?? `Directions request failed (${response.status}).`);

  const route = data.routes?.[0];
  if (!route) throw new Error("No walking route was found to this building.");

  const steps: RouteStep[] = route.legs.flatMap((leg) => leg.steps ?? []).map((step) => ({
    instruction: step.navigationInstruction?.instructions ?? "Continue",
    maneuver: step.navigationInstruction?.maneuver,
    distanceMeters: step.distanceMeters ?? 0,
    path: decodePolyline(step.polyline.encodedPolyline),
    end: step.endLocation.latLng,
  }));

  return {
    path: decodePolyline(route.polyline.encodedPolyline),
    steps,
    distanceMeters: route.distanceMeters ?? 0,
    // Durations come back as strings like "420s".
    durationSec: parseInt(route.duration ?? "0", 10) || 0,
  };
}
