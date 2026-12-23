/* Generated with the assistance of Codex */

import type { CameraPose } from "./Navigation3DCalibration";
import type { RoutePoint } from "./Navigation3DModel";

export function createTestRoute(
  camera: CameraPose,
  forwardDistance = 2,
  rightDistance = 1.5
): RoutePoint[] {
  const startX = camera.position[0];
  const startZ = camera.position[2];

  const length = Math.hypot(
    camera.forward[0],
    camera.forward[2]
  );

  if (length < 0.2) {
    throw new Error(
      "Hold your phone facing forward."
    );
  }

  // Normalize the horizontal forward direction.
  const fx = camera.forward[0] / length;
  const fz = camera.forward[2] / length;

  // Calculate the right-facing direction.
  const rx = -fz;
  const rz = fx;

  const turn: RoutePoint = {
    x: startX + fx * forwardDistance,
    z: startZ + fz * forwardDistance,
  };

  const destination: RoutePoint = {
    x: turn.x + rx * rightDistance,
    z: turn.z + rz * rightDistance,
  };

  return [
    { x: startX, z: startZ },
    turn,
    destination,
  ];
}
