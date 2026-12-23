/* Generated with the assistance of Codex */

import AsyncStorage from "@react-native-async-storage/async-storage";

export type LocationHistoryEntry = { id: string; destination: string; selectedAt: string };

const STORAGE_KEY = "badgerpath.location-history";
const MAX_ENTRIES = 20;

export async function loadLocationHistory(): Promise<LocationHistoryEntry[]> {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  if (!value) return [];
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is LocationHistoryEntry => !!item && typeof item.id === "string" && typeof item.destination === "string" && typeof item.selectedAt === "string");
}

export async function addLocationHistory(destination: string): Promise<LocationHistoryEntry[]> {
  const existing = await loadLocationHistory();
  const trimmed = destination.trim();
  if (!trimmed) return existing;
  const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, destination: trimmed, selectedAt: new Date().toISOString() };
  const next = [entry, ...existing.filter((item) => item.destination.toLowerCase() !== trimmed.toLowerCase())].slice(0, MAX_ENTRIES);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export async function clearLocationHistory(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
