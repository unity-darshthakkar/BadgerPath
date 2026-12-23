/* Generated with the assistance of Codex */

import type { RoutePoint } from "./Navigation3DModel";
import type { CameraPose } from "./Navigation3DCalibration";

export interface RouteProgress {
  nextWaypointIndex: number;
  distanceToNext: number;
  remainingDistance: number;
  arrived: boolean;
}

export function calculateProgress(
  route: RoutePoint[],
  camera: CameraPose,
  currentIndex: number,
  arrivalRadius = 0.8
): RouteProgress {
  if (route.length === 0) {
    return {
      nextWaypointIndex: 0,
      distanceToNext: 0,
      remainingDistance: 0,
      arrived: false,
    };
  }

  const userX = camera.position[0];
  const userZ = camera.position[2];

  let index = Math.max(
    0,
    Math.min(currentIndex, route.length - 1)
  );

  let distance = Math.hypot(
    route[index].x - userX,
    route[index].z - userZ
  );

  // Advance when the next waypoint is reached.
  while (
    distance <= arrivalRadius &&
    index < route.length - 1
  ) {
    index += 1;

    distance = Math.hypot(
      route[index].x - userX,
      route[index].z - userZ
    );
  }

  const arrived =
    index === route.length - 1 &&
    distance <= arrivalRadius;

  let remaining = distance;

  // Add the remaining route segments.
  for (let i = index; i < route.length - 1; i++) {
    remaining += Math.hypot(
      route[i + 1].x - route[i].x,
      route[i + 1].z - route[i].z
    );
  }

  return {
    nextWaypointIndex: index,
    distanceToNext: arrived ? 0 : distance,
    remainingDistance: arrived ? 0 : remaining,
    arrived,
  };
}

export function getRelativeHeading(
  camera: CameraPose,
  target: RoutePoint
): number {
  const dx = target.x - camera.position[0];
  const dz = target.z - camera.position[2];

  const forwardX = camera.forward[0];
  const forwardZ = camera.forward[2];

  if (Math.hypot(forwardX, forwardZ) < 0.2) {
    return NaN;
  }

  const targetAngle = Math.atan2(dx, -dz);

  const cameraAngle = Math.atan2(
    forwardX,
    -forwardZ
  );

  const angle =
    (targetAngle - cameraAngle) * 180 / Math.PI;

  return ((angle + 540) % 360) - 180;
}

export function getNavigationInstruction(
  angle: number
): string {
  if (!Number.isFinite(angle)) {
    return "Hold your phone facing forward";
  }

  const absolute = Math.abs(angle);

  if (absolute <= 20) {
    return "Walk straight";
  }

  if (absolute >= 150) {
    return "Turn around";
  }

  if (angle > 0) {
    return absolute < 60
      ? "Bear right"
      : "Turn right";
  }

  return absolute < 60
    ? "Bear left"
    : "Turn left";
}
