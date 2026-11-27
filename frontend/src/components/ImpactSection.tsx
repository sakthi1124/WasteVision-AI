import { ArrowRight, Leaf, Recycle, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

const POINTS = [
  {
    icon: Recycle,
    title: "Cleaner recycling streams",
    body: "Rinsing and separating correctly keeps recyclable material usable instead of contaminating a whole batch.",
  },
  {
    icon: ShieldAlert,
    title: "Hazardous items out of bins",
    body: "Batteries, chemicals and medical waste need dedicated drop-off points. Knowing that up front prevents harm.",
  },
  {
    icon: Leaf,
    title: "Less waste to landfill",
    body: "Reusing or composting a single item keeps it out of landfill, where it may persist for a very long time.",
  },
];

export function ImpactSection() {
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="impact-heading">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-jade">
            Environmental impact
          </span>
          <h2 id="impact-heading" className="section-title mt-2">
            Small decisions, measurable difference
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink/60">
            Most waste mistakes are not careless — they are uncertain. A quick, clear answer is often
            all it takes to sort something correctly.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink/45">
            We show qualitative context instead of invented statistics. Your own saved-scan insights
            are the only numbers in this app.
          </p>
          <Link to="/scan" className="btn-primary mt-6">
            Start scanning
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-3">
          {POINTS.map((point) => (
            <li key={point.title} className="card flex items-start gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lime/30 text-pine">
                <point.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-semibold">{point.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/60">{point.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
