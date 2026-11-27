import type { RegionSelection, ScanHistoryEntry, WasteAnalysis } from "../types";

const HISTORY_KEY = "wastevision:history:v1";
const REGION_KEY = "wastevision:region:v1";

export const HISTORY_LIMIT = 50;
export const DEFAULT_REGION: RegionSelection = { country: "India", state: "", city: "" };

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable — nothing to clean up */
  }
}

function isHistoryEntry(value: unknown): value is ScanHistoryEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<ScanHistoryEntry>;
  return (
    typeof entry.id === "string" &&
    typeof entry.createdAt === "string" &&
    !!entry.analysis &&
    typeof entry.analysis.item_name === "string"
  );
}

export function readHistory(): ScanHistoryEntry[] {
  const raw = safeGet(HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isHistoryEntry).slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function writeHistory(entries: ScanHistoryEntry[]): void {
  safeSet(HISTORY_KEY, JSON.stringify(entries.slice(0, HISTORY_LIMIT)));
}

export function createHistoryEntry(
  analysis: WasteAnalysis,
  region?: string,
): ScanHistoryEntry {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `scan-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  return {
    id,
    createdAt: new Date().toISOString(),
    region: region || undefined,
    analysis,
  };
}

export function addHistoryEntry(
  analysis: WasteAnalysis,
  region?: string,
): ScanHistoryEntry {
  const entry = createHistoryEntry(analysis, region);
  writeHistory([entry, ...readHistory()]);
  return entry;
}

export function removeHistoryEntry(id: string): ScanHistoryEntry[] {
  const next = readHistory().filter((entry) => entry.id !== id);
  writeHistory(next);
  return next;
}

export function clearHistory(): void {
  safeRemove(HISTORY_KEY);
}

export function readRegion(): RegionSelection {
  const raw = safeGet(REGION_KEY);
  if (!raw) return { ...DEFAULT_REGION };
  try {
    const parsed = JSON.parse(raw) as Partial<RegionSelection>;
    return {
      country: typeof parsed.country === "string" ? parsed.country : DEFAULT_REGION.country,
      state: typeof parsed.state === "string" ? parsed.state : "",
      city: typeof parsed.city === "string" ? parsed.city : "",
    };
  } catch {
    return { ...DEFAULT_REGION };
  }
}

export function writeRegion(region: RegionSelection): void {
  safeSet(REGION_KEY, JSON.stringify(region));
}

export function regionLabel(region: RegionSelection): string {
  return [region.city, region.state, region.country].filter(Boolean).join(", ");
}
