import { useCallback, useEffect, useState } from "react";

import type { ScanHistoryEntry, WasteAnalysis } from "../types";
import {
  addHistoryEntry,
  clearHistory,
  readHistory,
  removeHistoryEntry,
} from "../utils/storage";

export function useScanHistory() {
  const [entries, setEntries] = useState<ScanHistoryEntry[]>(() => readHistory());

  const refresh = useCallback(() => setEntries(readHistory()), []);

  const add = useCallback((analysis: WasteAnalysis, region?: string): ScanHistoryEntry => {
    const entry = addHistoryEntry(analysis, region);
    setEntries(readHistory());
    return entry;
  }, []);

  const remove = useCallback((id: string) => {
    setEntries(removeHistoryEntry(id));
  }, []);

  const clear = useCallback(() => {
    clearHistory();
    setEntries([]);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith("wastevision:history")) refresh();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [refresh]);

  return { entries, add, remove, clear, refresh };
}
