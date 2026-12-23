/* Generated with the assistance of Codex */
import { useEffect, useState } from "react";
import { classDestination, createClassEntry, loadClasses, saveClasses as persistClasses, type ClassEntry } from "./ScheduleModel";

export type { ClassEntry } from "./ScheduleModel";

export function useScheduleViewModel(onNavigate: (destination: string) => void) {
  const [classes, setClasses] = useState<ClassEntry[]>([]);
  const [course, setCourse] = useState("");
  const [building, setBuilding] = useState("");
  const [room, setRoom] = useState("");
  const [days, setDays] = useState("");
  const [time, setTime] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;
    loadClasses()
      .then((stored) => {
        if (!isCurrent || !stored) return;
        setClasses(stored);
      })
      .catch(() => {
        if (isCurrent) setMessage("We couldn't load your saved classes. Try reopening the schedule.");
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => { isCurrent = false; };
  }, []);

  async function saveClasses(next: ClassEntry[]) {
    setIsSaving(true);
    setMessage("");
    try {
      await persistClasses(next);
      setClasses(next);
      return true;
    } catch {
      setMessage("We couldn't save that change. Please try again.");
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function addClass() {
    const entry = createClassEntry({ course, building, room, days, time });
    if (!entry) {
      setMessage("Add the course, building, room, meeting days, and time before saving.");
      return;
    }
    const next = [...classes, entry];
    if (await saveClasses(next)) {
      setCourse(""); setBuilding(""); setRoom(""); setDays(""); setTime("");
    }
  }

  function removeClass(id: string) {
    return saveClasses(classes.filter((item) => item.id !== id));
  }

  function navigateToClass(entry: ClassEntry) {
    onNavigate(classDestination(entry));
  }

  return {
    classes, course, building, room, days, time, isLoading, isSaving, message,
    setCourse, setBuilding, setRoom, setDays, setTime, addClass, removeClass, navigateToClass,
  };
}
