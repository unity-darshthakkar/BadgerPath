/* Generated with the assistance of Claude */

import { useAppTheme, useSettings } from "../../lib/settings";
import {
  APPEARANCE_OPTIONS,
  DISTANCE_UNIT_OPTIONS,
  distanceExample,
  type Appearance,
  type DistanceUnits,
} from "./SettingsModel";

// Current settings and the actions the Settings screen offers. Every change is saved right away.
export function useSettingsViewModel() {
  const { settings, updateSettings } = useSettings();
  const theme = useAppTheme();

  return {
    theme,
    appearance: settings.appearance,
    appearanceOptions: APPEARANCE_OPTIONS,
    setAppearance: (appearance: Appearance) => updateSettings({ appearance }),
    distanceUnits: settings.distanceUnits,
    distanceUnitOptions: DISTANCE_UNIT_OPTIONS,
    distanceExample: distanceExample(settings.distanceUnits),
    setDistanceUnits: (distanceUnits: DistanceUnits) => updateSettings({ distanceUnits }),
    saveLocationHistory: settings.saveLocationHistory,
    setSaveLocationHistory: (saveLocationHistory: boolean) => updateSettings({ saveLocationHistory }),
  };
}
