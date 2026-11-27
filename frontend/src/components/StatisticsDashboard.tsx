import { AlertTriangle, Leaf, Recycle, ScanLine, Sprout } from "lucide-react";
import { Link } from "react-router-dom";

import { categoryMeta } from "../data/categories";
import type { ScanHistoryEntry, WasteCategory } from "../types";
import { formatDateTime } from "../utils/format";
import { WasteCategoryBadge } from "./WasteCategoryBadge";

interface StatisticsDashboardProps {
  entries: ScanHistoryEntry[];
}

export function StatisticsDashboard({ entries }: StatisticsDashboardProps) {
  const total = entries.length;

  const recyclable = entries.filter(
    (entry) =>
      entry.analysis.recyclability === "recyclable" ||
      entry.analysis.recyclability === "potentially_recyclable",
  ).length;
  const organic = entries.filter((entry) => entry.analysis.waste_category === "organic").length;
  const hazardous = entries.filter(
    (entry) => entry.analysis.hazardous || entry.analysis.hazard_status !== "none",
  ).length;

  const counts = new Map<WasteCategory, number>();
  for (const entry of entries) {
    counts.set(entry.analysis.waste_category, (counts.get(entry.analysis.waste_category) ?? 0) + 1);
  }
  const distribution = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const maxCount = distribution[0]?.[1] ?? 1;
  const recent = entries.slice(0, 5);

  const stats = [
    { label: "Total scans", value: total, icon: ScanLine, tone: "bg-sage text-pine" },
    { label: "Recyclable / potentially", value: recyclable, icon: Recycle, tone: "bg-sky-50 text-sky-600" },
    { label: "Organic waste", value: organic, icon: Sprout, tone: "bg-lime/30 text-pine" },
    { label: "Hazardous items", value: hazardous, icon: AlertTriangle, tone: "bg-red-50 text-red-600" },
  ];

  if (total === 0) {
    return (
      <div className="card flex flex-col items-center px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage text-pine">
          <Leaf className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Your insights will appear here</h2>
        <p className="mt-1 max-w-sm text-sm text-ink/60">
          Statistics are calculated from the scans you save in this browser. No data leaves your
          device and no numbers are invented.
        </p>
        <Link to="/scan" className="btn-primary mt-5">
          Scan an item
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
              <stat.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-3 font-display text-3xl font-semibold text-forest">{stat.value}</p>
            <p className="text-xs font-medium text-ink/55">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5 sm:p-6" aria-labelledby="distribution-heading">
          <h2 id="distribution-heading" className="text-base font-semibold">
            Category distribution
          </h2>
          <p className="mt-0.5 text-xs text-ink/55">Based on {total} saved scans.</p>

          <ul className="mt-4 space-y-3">
            {distribution.map(([category, count]) => (
              <li key={category}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-ink/70">{categoryMeta(category).label}</span>
                  <span className="font-semibold text-ink/50">{count}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-jade"
                    style={{ width: `${Math.max(6, (count / maxCount) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 sm:p-6" aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-base font-semibold">
            Recent scans
          </h2>
          <p className="mt-0.5 text-xs text-ink/55">Your latest saved items.</p>

          <ul className="mt-4 space-y-3">
            {recent.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 border-b border-line/60 pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{entry.analysis.item_name}</p>
                  <p className="text-[11px] text-ink/45">{formatDateTime(entry.createdAt)}</p>
                </div>
                <WasteCategoryBadge category={entry.analysis.waste_category} />
              </li>
            ))}
          </ul>

          <Link
            to="/history"
            className="mt-4 inline-flex text-xs font-semibold text-jade underline-offset-2 hover:underline"
          >
            View full history
          </Link>
        </section>
      </div>
    </div>
  );
}
