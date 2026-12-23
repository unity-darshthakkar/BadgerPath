/* Generated with the assistance of Codex */

import { useEffect, useState } from "react";
import { useAuthUser } from "./lib/auth";
import { addLocationHistory } from "./lib/locationHistory";
import { useSettings } from "./lib/settings";

export function useAppViewModel() {
  const user = useAuthUser();
  const { settings } = useSettings();
  const [route, setRoute] = useState("home");
  const [selectedDestination, setSelectedDestination] = useState("");

  // Return to Home after the user signs out.
  useEffect(() => {
    if (user === null) {
      setRoute("home");
    }
  }, [user]);

  function selectDestination(destination: string) {
    // Record the destination unless the user turned off "Save location history" in Settings.
    if (settings.saveLocationHistory) {
      void addLocationHistory(destination).catch(() => undefined);
    }
    setSelectedDestination(destination);
    setRoute("navigation");
  }

  return { user, route, setRoute, selectedDestination, setSelectedDestination, selectDestination };
}
