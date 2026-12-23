/* Generated with the assistance of Codex */

import type { IndoorNode } from "./MorgridgeIndoorGraph";
import type { RoutePoint } from "./Navigation3DModel";

export interface CameraPose {
  position: number[];
  forward: number[];
}

export interface ARCalibration {
  mapOrigin: { x: number; y: number };
  worldOrigin: RoutePoint;
  metersPerPixel: number;
  rotation: number;
  floorY: number;
}

export function createCalibration(
  start: IndoorNode,
  facing: IndoorNode,
  camera: CameraPose,
  metersPerPixel: number,
  floorY: number
): ARCalibration {
  const mapDx = facing.x - start.x;
  const mapDz = facing.y - start.y;

  const worldDx = camera.forward[0];
  const worldDz = camera.forward[2];

  if (
    !Number.isFinite(metersPerPixel) ||
    metersPerPixel <= 0
  ) {
    throw new Error("Invalid map scale");
  }

  if (
    Math.hypot(mapDx, mapDz) < 0.001 ||
    Math.hypot(worldDx, worldDz) < 0.2
  ) {
    throw new Error(
      "Face forward along the hallway before calibrating"
    );
  }

  const mapAngle = Math.atan2(mapDz, mapDx);
  const worldAngle = Math.atan2(worldDz, worldDx);

  return {
    mapOrigin: {
      x: start.x,
      y: start.y,
    },
    worldOrigin: {
      x: camera.position[0],
      z: camera.position[2],
    },
    metersPerPixel,
    rotation: worldAngle - mapAngle,
    floorY,
  };
}

export function mapToAR(
  point: { x: number; y: number },
  calibration: ARCalibration
): RoutePoint {
  const dx =
    (point.x - calibration.mapOrigin.x) *
    calibration.metersPerPixel;

  const dz =
    (point.y - calibration.mapOrigin.y) *
    calibration.metersPerPixel;

  const cos = Math.cos(calibration.rotation);
  const sin = Math.sin(calibration.rotation);

  return {
    x: calibration.worldOrigin.x +
      dx * cos - dz * sin,
    z: calibration.worldOrigin.z +
      dx * sin + dz * cos,
  };
}

export function convertRouteToAR(
  points: IndoorNode[],
  calibration: ARCalibration
): RoutePoint[] {
  return points.map((point) =>
    mapToAR(point, calibration)
  );
}

export function distanceToWaypoint(
  camera: CameraPose,
  target: RoutePoint
): number {
  return Math.hypot(
    target.x - camera.position[0],
    target.z - camera.position[2]
  );
}
