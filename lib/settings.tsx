/* Generated with the assistance of Claude */

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Appearance = "system" | "light" | "dark";
export type DistanceUnits = "imperial" | "metric";

export type AppSettings = {
  appearance: Appearance;
  distanceUnits: DistanceUnits;
  saveLocationHistory: boolean;
};

export const DEFAULT_SETTINGS: AppSettings = {
  appearance: "system",
  distanceUnits: "imperial",
  saveLocationHistory: true,
};

const STORAGE_KEY = "badgerpath.settings";

// Read saved settings, keeping only valid values and filling the rest with defaults.
export async function loadSettings(): Promise<AppSettings> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEY);
    if (!value) return DEFAULT_SETTINGS;
    const saved = JSON.parse(value) as Partial<AppSettings>;
    return {
      appearance: ["system", "light", "dark"].includes(saved.appearance as string)
        ? (saved.appearance as Appearance)
        : DEFAULT_SETTINGS.appearance,
      distanceUnits: saved.distanceUnits === "metric" ? "metric" : "imperial",
      saveLocationHistory:
        typeof saved.saveLocationHistory === "boolean"
          ? saved.saveLocationHistory
          : DEFAULT_SETTINGS.saveLocationHistory,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

type SettingsContextValue = {
  settings: AppSettings;
  updateSettings: (changes: Partial<AppSettings>) => void;
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  updateSettings: () => undefined,
});

// Holds the app settings for every screen and saves each change on the device.
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    void loadSettings().then((saved) => {
      if (active) setSettings(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  function updateSettings(changes: Partial<AppSettings>) {
    setSettings((current) => {
      const next = { ...current, ...changes };
      void saveSettings(next).catch(() => undefined);
      return next;
    });
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}

export type AppTheme = {
  isDark: boolean;
  background: string;
  card: string;
  text: string;
  mutedText: string;
  border: string;
  accent: string;
  // Text drawn on top of the accent color.
  onAccent: string;
  accentSoft: string;
};

const LIGHT_THEME: AppTheme = {
  isDark: false,
  background: "#F7F8FA",
  card: "#FFFFFF",
  text: "#202124",
  mutedText: "#656B73",
  border: "#D9E0E3",
  accent: "#A83232",
  onAccent: "#FFFFFF",
  accentSoft: "#F7EAEA",
};

const DARK_THEME: AppTheme = {
  isDark: true,
  background: "#121417",
  card: "#1E2227",
  text: "#F1F3F4",
  mutedText: "#A6ADB4",
  border: "#343A40",
  accent: "#E57373",
  onAccent: "#121417",
  accentSoft: "#3A2426",
};

// Colors for the current appearance setting. "System" follows the device's light/dark mode.
export function useAppTheme(): AppTheme {
  const { settings } = useSettings();
  const systemScheme = useColorScheme();
  const dark = settings.appearance === "dark" || (settings.appearance === "system" && systemScheme === "dark");
  return dark ? DARK_THEME : LIGHT_THEME;
}
