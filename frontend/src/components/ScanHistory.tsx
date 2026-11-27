import { ChevronRight, Clock, ScanLine, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import type { ScanHistoryEntry } from "../types";
import { RECYCLABILITY_LABEL, disposalSummary, formatDateTime } from "../utils/format";
import { WasteCategoryBadge } from "./WasteCategoryBadge";

interface ScanHistoryProps {
  entries: ScanHistoryEntry[];
  onOpen: (entry: ScanHistoryEntry) => void;
  onDelete: (entry: ScanHistoryEntry) => void;
  onClear: () => void;
}

export function ScanHistory({ entries, onOpen, onDelete, onClear }: ScanHistoryProps) {
  if (entries.length === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage text-pine">
          <ScanLine className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">No saved scans yet</h2>
        <p className="mt-1 max-w-sm text-sm text-ink/60">
          Analyse an item and choose &ldquo;Save to history&rdquo; to keep its disposal summary here.
        </p>
        <Link to="/scan" className="btn-primary mt-5">
          Scan your first item
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/60">
          {entries.length} saved {entries.length === 1 ? "scan" : "scans"} · stored locally in this browser
        </p>
        <button type="button" onClick={onClear} className="btn-danger !px-4 !py-2 text-xs">
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear all history
        </button>
      </div>

      <ul className="space-y-3">
        {entries.map((entry) => (
          <li key={entry.id}>
            <div className="card flex items-start gap-3 p-4 transition hover:border-jade/40 hover:shadow-soft sm:p-5">
              <button
                type="button"
                onClick={() => onOpen(entry)}
                className="min-w-0 flex-1 text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <WasteCategoryBadge category={entry.analysis.waste_category} />
                  <span className="pill bg-surface text-ink/60">
                    {RECYCLABILITY_LABEL[entry.analysis.recyclability]}
                  </span>
                  {entry.analysis.hazardous && (
                    <span className="pill bg-red-100 text-red-700">Hazard</span>
                  )}
                </div>
                <h2 className="mt-2 truncate text-base font-semibold">{entry.analysis.item_name}</h2>
                <p className="mt-0.5 line-clamp-2 text-sm text-ink/60">{disposalSummary(entry.analysis)}</p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-ink/45">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatDateTime(entry.createdAt)}
                  </span>
                  {entry.region && <span>· {entry.region}</span>}
                </p>
              </button>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <button
                  type="button"
                  onClick={() => onOpen(entry)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink/40 transition hover:bg-sage hover:text-pine"
                  aria-label={`Open scan for ${entry.analysis.item_name}`}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink/30 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete scan for ${entry.analysis.item_name}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
