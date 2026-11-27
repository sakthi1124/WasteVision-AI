import { BarChart3 } from "lucide-react";

import { StatisticsDashboard } from "../components/StatisticsDashboard";
import { useScanHistory } from "../hooks/useScanHistory";

export default function DashboardPage() {
  const { entries } = useScanHistory();

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-jade">
            Insights
          </span>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Your waste patterns</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/60">
            Everything here is calculated from scans you saved locally. Nothing is uploaded and no
            figures are fabricated.
          </p>
        </div>
        <span className="pill bg-white text-ink/60 shadow-ring">
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          Local only
        </span>
      </div>

      <div className="mt-6">
        <StatisticsDashboard entries={entries} />
      </div>
    </div>
  );
}
