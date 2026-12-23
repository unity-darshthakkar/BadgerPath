/* Generated with the assistance of Codex */
import type { RoutePoint } from "./Navigation3DModel";

// Project the current horizontal camera position onto one finite route segment.
export function projectOntoSegment(
  point: RoutePoint,
  start: RoutePoint,
  end: RoutePoint
) {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const length = Math.hypot(dx, dz);

  const t =
    length > 0
      ? Math.max(
          0,
          Math.min(
            1,
            (
              (point.x - start.x) * dx +
              (point.z - start.z) * dz
            ) / (length * length)
          )
        )
      : 0;

  const nearest = {
    x: start.x + dx * t,
    z: start.z + dz * t,
  };

  return {
    length,
    along: t * length,
    distance: Math.hypot(
      point.x - nearest.x,
      point.z - nearest.z
    ),
  };
}

/**
 * Generate a forward-looking route preview across multiple
 * segments, including upcoming turns.
 *
 * segmentEndIndex identifies the endpoint of the segment
 * currently being followed.
 *
 * along is the camera's projected distance along that segment.
 *
 * The returned route starts slightly ahead of the user and
 * continues through upcoming waypoints up to lookAhead metres.
 */
export function upcomingRoute(
  route: RoutePoint[],
  segmentEndIndex: number,
  along: number,
  lookAhead = 4,
  startOffset = 0.35
): RoutePoint[] {
  if (route.length < 2) return [];

  if (
    !Number.isFinite(along) ||
    !Number.isFinite(lookAhead) ||
    !Number.isFinite(startOffset) ||
    lookAhead <= 0 ||
    startOffset < 0
  ) {
    return [];
  }

  const endIndex = Math.max(
    1,
    Math.min(segmentEndIndex, route.length - 1)
  );

  // Calculate cumulative distance along the complete route.
  const cumulative: number[] = [0];

  for (let i = 1; i < route.length; i++) {
    const segmentLength = Math.hypot(
      route[i].x - route[i - 1].x,
      route[i].z - route[i - 1].z
    );

    cumulative.push(
      cumulative[i - 1] + segmentLength
    );
  }

  const totalLength = cumulative[cumulative.length - 1];

  if (totalLength <= 0) return [];

  const currentSegmentLength =
    cumulative[endIndex] - cumulative[endIndex - 1];

  // Clamp the camera projection to the current segment.
  const safeAlong = Math.max(
    0,
    Math.min(along, currentSegmentLength)
  );

  // Start slightly ahead of the camera.
  const startDistance =
    cumulative[endIndex - 1] +
    safeAlong +
    startOffset;

  if (startDistance >= totalLength) return [];

  // Limit the preview to the requested forward distance.
  const endDistance = Math.min(
    totalLength,
    startDistance + lookAhead
  );

  // Find an interpolated position at any distance along the route.
  const pointAtDistance = (distance: number): RoutePoint => {
    for (let i = 1; i < cumulative.length; i++) {
      if (cumulative[i] >= distance) {
        const segmentLength =
          cumulative[i] - cumulative[i - 1];

        if (segmentLength <= 0) {
          continue;
        }

        const t =
          (distance - cumulative[i - 1]) /
          segmentLength;

        return {
          x:
            route[i - 1].x +
            (route[i].x - route[i - 1].x) * t,
          z:
            route[i - 1].z +
            (route[i].z - route[i - 1].z) * t,
        };
      }
    }

    return { ...route[route.length - 1] };
  };

  const preview: RoutePoint[] = [
    pointAtDistance(startDistance),
  ];

  // Preserve every upcoming waypoint inside the preview.
  // This is what allows the arrows to follow turns.
  for (let i = 1; i < route.length - 1; i++) {
    if (
      cumulative[i] > startDistance + 0.001 &&
      cumulative[i] < endDistance - 0.001
    ) {
      preview.push({ ...route[i] });
    }
  }

  // Include the final preview endpoint.
  const finalPoint = pointAtDistance(endDistance);
  const previousPoint = preview[preview.length - 1];

  if (
    Math.hypot(
      finalPoint.x - previousPoint.x,
      finalPoint.z - previousPoint.z
    ) > 0.001
  ) {
    preview.push(finalPoint);
  }

  return preview.length >= 2 ? preview : [];
}

// Retained for compatibility with any other existing callers.
// Only renders the upcoming portion of one segment.
export function upcomingSegment(
  start: RoutePoint,
  end: RoutePoint,
  along: number,
  lookAhead = 4
): RoutePoint[] {
  const length = Math.hypot(
    end.x - start.x,
    end.z - start.z
  );

  if (length <= 0) return [];

  const first = Math.min(
    length,
    Math.max(0, along) + 0.35
  );

  const last = Math.min(
    length,
    Math.max(0, along) + lookAhead
  );

  if (last - first < 0.15) return [];

  return [first, last].map((distance) => ({
    x:
      start.x +
      ((end.x - start.x) * distance) / length,
    z:
      start.z +
      ((end.z - start.z) * distance) / length,
  }));
}
