/* Generated with the assistance of Codex */
import { useEffect, useState } from "react";
import { clearLocationHistory, loadLocationHistory, type LocationHistoryEntry } from "../../lib/locationHistory";

export function useLocationHistoryViewModel() {
  const [entries, setEntries] = useState<LocationHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let current = true;
    loadLocationHistory().then((value) => { if (current) setEntries(value); })
      .catch(() => { if (current) setMessage("We couldn't load your recent locations."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  function clearHistory() {
    return clearLocationHistory().then(() => { setEntries([]); setMessage(""); })
      .catch(() => setMessage("We couldn't clear your history. Please try again."));
  }

  return { entries, loading, message, clearHistory };
}
