/* Generated with the assistance of Codex */

// Provisional floor-plan coordinates.
// Verify all nodes and edges physically before enabling guidance.

export interface IndoorNode {
  id: string;
  x: number;
  y: number;
  floor: number;
  type: "entrance" | "waypoint" | "door";
  label: string;
  room?: string;
}

export const MAP_WIDTH = 985;
export const MAP_HEIGHT = 925;

// Pixel coordinates from the first-floor image.
export const INDOOR_NODES: IndoorNode[] = [
  {
    id: "A",
    x: 100,
    y: 205,
    floor: 1,
    type: "entrance",
    label: "Entrance A",
  },
  {
    id: "B",
    x: 463,
    y: 441,
    floor: 1,
    type: "entrance",
    label: "Entrance B",
  },
  {
    id: "C",
    x: 544,
    y: 894,
    floor: 1,
    type: "entrance",
    label: "Entrance C",
  },
  {
    id: "W1",
    x: 143,
    y: 290,
    floor: 1,
    type: "waypoint",
    label: "Upper hallway",
  },
  {
    id: "W2",
    x: 205,
    y: 407,
    floor: 1,
    type: "waypoint",
    label: "Staircase hallway",
  },
  {
    id: "W3",
    x: 365,
    y: 472,
    floor: 1,
    type: "waypoint",
    label: "Central intersection",
  },
  {
    id: "W4",
    x: 406,
    y: 622,
    floor: 1,
    type: "waypoint",
    label: "Central hallway",
  },
  {
    id: "W5",
    x: 485,
    y: 749,
    floor: 1,
    type: "waypoint",
    label: "Lower hallway",
  },
  {
    id: "W6",
    x: 617,
    y: 782,
    floor: 1,
    type: "waypoint",
    label: "Bottom lobby",
  },
  {
    id: "D1",
    x: 414,
    y: 742,
    floor: 1,
    type: "door",
    label: "1570 Main Door",
    room: "1570",
  },
  {
    id: "D2",
    x: 253,
    y: 517,
    floor: 1,
    type: "door",
    label: "1570 Staircase Door",
    room: "1570",
  },
  {
    id: "D3",
    x: 752,
    y: 780,
    floor: 1,
    type: "door",
    label: "1524 Door",
    room: "1524",
  },
];

export const INDOOR_EDGES: [string, string][] = [
  ["A", "W1"],
  ["W1", "W2"],
  ["W2", "W3"],
  ["B", "W3"],
  ["W3", "W4"],
  ["W4", "W5"],
  ["W5", "W6"],
  ["C", "W6"],
  ["W5", "D1"],
  ["W2", "D2"],
  ["W6", "D3"],
];

export function getIndoorNode(
  id: string
): IndoorNode | undefined {
  return INDOOR_NODES.find(
    (node) => node.id === id
  );
}

export function getRoomDoors(
  room: string
): IndoorNode[] {
  return INDOOR_NODES.filter(
    (node) =>
      node.type === "door" &&
      node.room === room
  );
}

export function getEntrances(): IndoorNode[] {
  return INDOOR_NODES.filter(
    (node) => node.type === "entrance"
  );
}

export function pixelDistance(
  a: IndoorNode,
  b: IndoorNode
): number {
  return Math.hypot(
    b.x - a.x,
    b.y - a.y
  );
}
