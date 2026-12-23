/* Generated with the assistance of Claude */

import type { LatLng } from "../lib/geo";

export type Building = {
  id: string;
  name: string;
  // Lowercase words that identify the building inside a free-text destination like
  // "CS 407 · 1240, Morgridge Hall".
  aliases: string[];
  address: string;
  // Walking routes end at this door, which is where indoor navigation takes over.
  entrance: LatLng;
};

// Entrance coordinates are OpenStreetMap entrance nodes (© OpenStreetMap contributors, ODbL):
// Morgridge Hall node 13112810466, Grainger Hall node 13451559578. Verify on site before M4.
export const BUILDINGS: Building[] = [
  {
    id: "morgridge",
    name: "Morgridge Hall",
    aliases: ["morgridge"],
    address: "1205 University Ave, Madison, WI 53706",
    entrance: { latitude: 43.0727285, longitude: -89.4071913 },
  },
  {
    id: "grainger",
    name: "Grainger Hall",
    aliases: ["grainger", "business school", "school of business", "wisconsin school of business", "wsb"],
    address: "975 University Ave, Madison, WI 53706",
    entrance: { latitude: 43.0727203, longitude: -89.4022514 },
  },
];

// Finds the building named in a destination string, or null when it is not a supported building.
export function resolveBuilding(destination: string | undefined): Building | null {
  if (!destination) return null;
  const text = destination.toLowerCase();
  return BUILDINGS.find((building) => building.aliases.some((alias) => new RegExp(`\\b${alias}\\b`).test(text))) ?? null;
}
