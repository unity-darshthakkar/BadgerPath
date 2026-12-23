/* Generated with the assistance of Codex */

import {
  getIndoorNode,
} from "./MorgridgeIndoorGraph";

import {
  findRouteToRoom,
} from "./IndoorPathfinding";

import {
  createCalibration,
  convertRouteToAR,
  type CameraPose,
  type ARCalibration,
} from "./Navigation3DCalibration";

import type { RoutePoint } from "./Navigation3DModel";
import { resolveBuilding } from "../../../data/buildings";

export type EntranceId = "A" | "B" | "C";

// Map coordinates must be verified physically before
// classroom guidance is enabled.
export const MORGRIDGE_CALIBRATION = {
  verified: false,
  metersPerPixel: 0.05,
};

export const ENTRANCES: Array<{
  id: EntranceId;
  label: string;
  facingNode: string;
}> = [
  {
    id: "A",
    label: "Entrance A",
    facingNode: "W1",
  },
  {
    id: "B",
    label: "Entrance B",
    facingNode: "W3",
  },
  {
    id: "C",
    label: "Entrance C",
    facingNode: "W6",
  },
];

export interface ClassroomARRoute {
  room: string;
  entrance: EntranceId;
  points: RoutePoint[];
  distanceMeters: number;
  destinationDoor: string;
  calibration: ARCalibration;
}

// Extract a classroom number from a selected course.
// Example: "CS 407 · 1570, Morgridge"
export function resolveClassroomNumber(
  destination?: string
): string | null {
  if (!destination) return null;

  if (
    resolveBuilding(destination)?.id !== "morgridge"
  ) {
    return null;
  }

  const match = destination.match(
    /\u00B7\s*(\d+)\s*,/
  );

  return match?.[1] ?? null;
}

// Return a classroom route in floor-plan coordinates.
// Can be tested without being inside Morgridge Hall.
export function previewClassroomRoute(
  entranceId: EntranceId,
  destination?: string
) {
  const room = resolveClassroomNumber(destination);

  if (!room) return null;

  return findRouteToRoom(entranceId, room);
}

// Convert a calculated classroom route into
// calibrated AR world coordinates.
export function createClassroomARRoute(
  entranceId: EntranceId,
  destination: string | undefined,
  camera: CameraPose,
  floorY: number
): ClassroomARRoute {
  const room = resolveClassroomNumber(destination);

  if (!room) {
    throw new Error(
      "Select a supported Morgridge classroom."
    );
  }

  const entrance = ENTRANCES.find(
    (item) => item.id === entranceId
  );

  if (!entrance) {
    throw new Error("Invalid entrance.");
  }

  const start = getIndoorNode(entranceId);

  const facing = getIndoorNode(
    entrance.facingNode
  );

  if (!start || !facing) {
    throw new Error(
      "Entrance calibration data is missing."
    );
  }

  const route = findRouteToRoom(
    entranceId,
    room
  );

  if (!route || route.points.length < 2) {
    throw new Error(
      "No indoor route is available for this classroom."
    );
  }

  if (!MORGRIDGE_CALIBRATION.verified) {
    throw new Error(
      "Physical route calibration is not verified yet. Use Test mode."
    );
  }

  const calibration = createCalibration(
    start,
    facing,
    camera,
    MORGRIDGE_CALIBRATION.metersPerPixel,
    floorY
  );

  const points = convertRouteToAR(
    route.points,
    calibration
  );

  return {
    room,
    entrance: entranceId,
    points,
    distanceMeters:
      route.distancePixels *
      calibration.metersPerPixel,
    destinationDoor:
      route.destinationDoor.label,
    calibration,
  };
}
