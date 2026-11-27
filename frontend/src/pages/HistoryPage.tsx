import { ArrowLeft, History as HistoryIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { AnalysisResult } from "../components/AnalysisResult";
import { ScanHistory } from "../components/ScanHistory";
import { ConfirmationDialog } from "../components/ui/ConfirmationDialog";
import { useScanHistory } from "../hooks/useScanHistory";
import type { ScanHistoryEntry } from "../types";

export default function HistoryPage() {
  const { entries, remove, clear } = useScanHistory();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<ScanHistoryEntry | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ScanHistoryEntry | null>(null);
  const [clearOpen, setClearOpen] = useState(false);

  if (selected) {
    return (
      <div className="container-page py-8 sm:py-12">
        <button type="button" onClick={() => setSelected(null)} className="btn-ghost !px-3">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to history
        </button>
        <div className="mt-4">
          <AnalysisResult
            analysis={selected.analysis}
            region={selected.region}
            saved
            onScanAnother={() => navigate("/scan")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-jade">
            Scan history
          </span>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Your saved scans</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/60">
            History is stored locally in this browser. No images are kept — only the report details.
          </p>
        </div>
        <span className="pill bg-white text-ink/60 shadow-ring">
          <HistoryIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {entries.length} saved
        </span>
      </div>

      <div className="mt-6">
        <ScanHistory
          entries={entries}
          onOpen={setSelected}
          onDelete={setPendingDelete}
          onClear={() => setClearOpen(true)}
        />
      </div>

      <ConfirmationDialog
        open={!!pendingDelete}
        title="Delete this scan?"
        description={
          pendingDelete
            ? `"${pendingDelete.analysis.item_name}" will be removed from this browser's history. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete scan"
        onConfirm={() => {
          if (pendingDelete) remove(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmationDialog
        open={clearOpen}
        title="Clear all scan history?"
        description="Every saved scan in this browser will be deleted. This cannot be undone."
        confirmLabel="Clear everything"
        onConfirm={() => {
          clear();
          setClearOpen(false);
        }}
        onCancel={() => setClearOpen(false)}
      />
    </div>
  );
}
