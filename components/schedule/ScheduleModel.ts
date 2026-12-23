/* Generated with the assistance of Codex */
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ClassEntry = { id: string; course: string; building: string; room: string; days: string; time: string };
export type ClassDraft = Omit<ClassEntry, "id">;
const STORAGE_KEY = "badgerpath.schedule.classes";

export async function loadClasses(): Promise<ClassEntry[] | null> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  const parsed: unknown = JSON.parse(stored);
  return Array.isArray(parsed) ? parsed as ClassEntry[] : null;
}

export async function saveClasses(next: ClassEntry[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function createClassEntry({ course, building, room, days, time }: ClassDraft): ClassEntry | null {
  const values = [course, building, room, days, time].map((value) => value.trim());
  if (values.some((value) => !value)) return null;
  return {
    id: String(Date.now()),
    course: values[0], building: values[1], room: values[2], days: values[3], time: values[4],
  };
}

export function classDestination(entry: ClassEntry): string {
  return entry.course + " · " + entry.room + ", " + entry.building;
}
