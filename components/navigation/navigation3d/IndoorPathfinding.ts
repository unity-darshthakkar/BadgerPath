/* Generated with the assistance of Codex */

import {
  INDOOR_NODES,
  INDOOR_EDGES,
  getIndoorNode,
  getRoomDoors,
  pixelDistance,
  type IndoorNode,
} from "./MorgridgeIndoorGraph";

export interface IndoorRoute {
  points: IndoorNode[];
  distancePixels: number;
  destinationDoor: IndoorNode;
}

export function findShortestPath(
  startId: string,
  endId: string
): IndoorRoute | null {
  const start = getIndoorNode(startId);
  const end = getIndoorNode(endId);

  if (!start || !end) return null;

  const distances = new Map<string, number>();
  const previous = new Map<string, string>();
  const unvisited = new Set<string>();

  for (const node of INDOOR_NODES) {
    distances.set(node.id, Infinity);
    unvisited.add(node.id);
  }

  distances.set(startId, 0);

  while (unvisited.size > 0) {
    let current: string | undefined;
    let smallest = Infinity;

    for (const id of unvisited) {
      const distance =
        distances.get(id) ?? Infinity;

      if (distance < smallest) {
        smallest = distance;
        current = id;
      }
    }

    if (!current) break;

    if (current === endId) break;

    unvisited.delete(current);

    const currentNode = getIndoorNode(current)!;

    for (const [a, b] of INDOOR_EDGES) {
      const neighborId =
        a === current
          ? b
          : b === current
            ? a
            : null;

      if (!neighborId) continue;
      if (!unvisited.has(neighborId)) continue;

      const neighbor = getIndoorNode(neighborId);

      if (!neighbor) continue;

      const candidate =
        smallest +
        pixelDistance(currentNode, neighbor);

      if (
        candidate <
        (distances.get(neighborId) ?? Infinity)
      ) {
        distances.set(neighborId, candidate);
        previous.set(neighborId, current);
      }
    }
  }

  const total =
    distances.get(endId) ?? Infinity;

  if (!Number.isFinite(total)) return null;

  const points: IndoorNode[] = [];
  let cursor: string | undefined = endId;

  while (cursor) {
    const node = getIndoorNode(cursor);

    if (!node) return null;

    points.unshift(node);

    if (cursor === startId) break;

    cursor = previous.get(cursor);
  }

  if (points[0]?.id !== startId) return null;

  return {
    points,
    distancePixels: total,
    destinationDoor: end,
  };
}

export function findRouteToRoom(
  entranceId: string,
  room: string
): IndoorRoute | null {
  const entrance = getIndoorNode(entranceId);

  if (entrance?.type !== "entrance") return null;

  const doors = getRoomDoors(room);
  let bestRoute: IndoorRoute | null = null;

  for (const door of doors) {
    const route = findShortestPath(
      entranceId,
      door.id
    );

    if (
      route &&
      (!bestRoute ||
        route.distancePixels <
          bestRoute.distancePixels)
    ) {
      bestRoute = route;
    }
  }

  return bestRoute;
}
