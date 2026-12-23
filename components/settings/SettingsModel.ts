/* Generated with the assistance of Claude */

import { formatDistance } from "../../lib/geo";
import type { Appearance, DistanceUnits } from "../../lib/settings";

export type { Appearance, DistanceUnits };

export type SettingOption<T> = { value: T; label: string };

export const APPEARANCE_OPTIONS: SettingOption<Appearance>[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export const DISTANCE_UNIT_OPTIONS: SettingOption<DistanceUnits>[] = [
  { value: "imperial", label: "Feet / miles" },
  { value: "metric", label: "Meters / km" },
];

// A short sample of how directions read with the chosen units.
export function distanceExample(units: DistanceUnits): string {
  return `Directions show "In ${formatDistance(120, units)}" and "${formatDistance(1600, units)} · walking".`;
}
