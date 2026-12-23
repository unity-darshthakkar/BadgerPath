/* Generated with assistance of Codex */

import basementPlan from "../../../data/morgridge-hall-coordinates/basement-level.json";
import firstFloorPlan from "../../../data/morgridge-hall-coordinates/level-one.json";
import { resolveBuilding } from "../../../data/buildings";

export type FloorPlanRoom = {
  id: string;
  label: string;
  polygon: [number, number][];
};

export type FloorPlanLevel =
  | "basement"
  | "level-one"
  | "level-two"
  | "level-three"
  | "level-four"
  | "level-five"
  | "level-six"
  | "level-seven";

type GeographicPosition = { latitude: number; longitude: number };

// Project WGS84 location updates into the first-floor image using its three registered anchors.
export function projectLocationToFirstFloor(position: GeographicPosition) {
  const [origin, eastAnchor, northAnchor] = firstFloorPlan.georeferencing.registrationAnchors;
  const [originX, originY] = origin.pixel;
  const [eastX, eastY] = eastAnchor.pixel;
  const [northX, northY] = northAnchor.pixel;

  const longitude0 = origin.lonlat[0];
  const latitude0 = origin.lonlat[1];

  const metersPerDegreeLatitude = 111320;
  const metersPerDegreeLongitude = metersPerDegreeLatitude * Math.cos((latitude0 * Math.PI) / 180);

  const toLocalMeters = (longitude: number, latitude: number) => ({
    east: (longitude - longitude0) * metersPerDegreeLongitude,
    north: (latitude - latitude0) * metersPerDegreeLatitude,
  });

  const eastVector = toLocalMeters(eastAnchor.lonlat[0], eastAnchor.lonlat[1]);
  const northVector = toLocalMeters(northAnchor.lonlat[0], northAnchor.lonlat[1]);
  const userVector = toLocalMeters(position.longitude, position.latitude);

  const determinant = eastVector.east * northVector.north - northVector.east * eastVector.north;

  if (!Number.isFinite(determinant) || Math.abs(determinant) < 1e-8) return null;

  const eastWeight = (userVector.east * northVector.north - northVector.east * userVector.north) / determinant;
  const northWeight = (eastVector.east * userVector.north - userVector.east * eastVector.north) / determinant;

  return {
    x: originX + eastWeight * (eastX - originX) + northWeight * (northX - originX),
    y: originY + eastWeight * (eastY - originY) + northWeight * (northY - originY),
  };
}

// Convert the device's reported horizontal accuracy into a conservative image-space radius.
export function projectAccuracyRadiusToFirstFloor(
  position: GeographicPosition,
  accuracyMeters: number,
): number | null {
  if (!Number.isFinite(accuracyMeters) || accuracyMeters < 0) return null;

  const center = projectLocationToFirstFloor(position);
  const latitudeOffset = accuracyMeters / 111320;
  const longitudeOffset = latitudeOffset / Math.cos((position.latitude * Math.PI) / 180);
  const eastPoint = projectLocationToFirstFloor({
    latitude: position.latitude,
    longitude: position.longitude + longitudeOffset,
  });
  const northPoint = projectLocationToFirstFloor({
    latitude: position.latitude + latitudeOffset,
    longitude: position.longitude,
  });

  if (!center || !eastPoint || !northPoint) return null;

  return Math.max(
    Math.hypot(eastPoint.x - center.x, eastPoint.y - center.y),
    Math.hypot(northPoint.x - center.x, northPoint.y - center.y),
  );
}

const FLOOR_PLAN_ORDER: FloorPlanLevel[] = [
  "basement",
  "level-one",
  "level-two",
  "level-three",
  "level-four",
  "level-five",
  "level-six",
  "level-seven",
];

export const FLOOR_PLAN_METADATA: Record<
  FloorPlanLevel,
  { label: string; width: number; height: number }
> = {
  basement: {
    label: "Basement",
    width: basementPlan.image.width,
    height: basementPlan.image.height,
  },
  "level-one": {
    label: "First floor",
    width: firstFloorPlan.image.width,
    height: firstFloorPlan.image.height,
  },
  "level-two": { label: "Second floor", width: 1147, height: 937 },
  "level-three": { label: "Third floor", width: 1014, height: 976 },
  "level-four": { label: "Fourth floor", width: 892, height: 965 },
  "level-five": { label: "Fifth floor", width: 878, height: 978 },
  "level-six": { label: "Sixth floor", width: 892, height: 975 },
  "level-seven": { label: "Seventh floor", width: 925, height: 985 },
};

// Keep mapped room outlines grouped by floor for destination lookup and rendering.
export const FLOOR_PLAN_ROOMS_BY_LEVEL: Partial<Record<FloorPlanLevel, FloorPlanRoom[]>> = {
  basement: basementPlan.rooms.map((room) => ({
    ...room,
    polygon: room.polygon.map(([x, y]) => [x, y] as [number, number]),
  })),
  "level-one": firstFloorPlan.rooms.map((room) => ({
    ...room,
    polygon: room.polygon.map(([x, y]) => [x, y] as [number, number]),
  })),
};

// Resolve the room from Schedule's "course · room, building" destination format.
function resolveDestinationRoomNumber(destination: string | undefined): string | null {
  if (!destination || resolveBuilding(destination)?.id !== "morgridge") return null;

  const roomSeparator = destination.lastIndexOf("\u00B7");
  const buildingSeparator = destination.indexOf(",", roomSeparator + 1);
  if (roomSeparator < 0 || buildingSeparator < 0) return null;

  return destination.slice(roomSeparator + 1, buildingSeparator).trim();
}

// Resolve mapped destinations by their room data, then infer unmapped rooms by prefix.
export function resolveFloorPlanLevel(destination: string | undefined): FloorPlanLevel | null {
  const roomNumber = resolveDestinationRoomNumber(destination);
  if (!roomNumber) return null;

  const mappedFloor = Object.entries(FLOOR_PLAN_ROOMS_BY_LEVEL).find(([, rooms]) =>
    rooms?.some((room) => room.id === roomNumber),
  )?.[0] as FloorPlanLevel | undefined;
  if (mappedFloor) return mappedFloor;
  if (/^B/i.test(roomNumber)) return "basement";

  const floorByRoomPrefix: Record<string, FloorPlanLevel> = {
    "1": "level-one",
    "2": "level-two",
    "3": "level-three",
    "4": "level-four",
    "5": "level-five",
    "6": "level-six",
    "7": "level-seven",
  };
  return floorByRoomPrefix[roomNumber[0]] ?? null;
}

// Return the mapped room outline for the destination on the selected floor.
export function resolveFloorPlanRoom(
  destination: string | undefined,
  level: FloorPlanLevel,
): string | null {
  const roomNumber = resolveDestinationRoomNumber(destination);
  return FLOOR_PLAN_ROOMS_BY_LEVEL[level]?.find((room) => room.id === roomNumber)?.id ?? null;
}

// Return the adjacent floor in the ordered Morgridge Hall blueprint set.
export function getAdjacentFloor(level: FloorPlanLevel, direction: -1 | 1): FloorPlanLevel | null {
  const currentIndex = FLOOR_PLAN_ORDER.indexOf(level);
  const adjacentFloor = FLOOR_PLAN_ORDER[currentIndex + direction];

  return adjacentFloor ?? null;
}
