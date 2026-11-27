import {
  Apple,
  BatteryCharging,
  Box,
  Cpu,
  FileText,
  FlaskConical,
  HardHat,
  HeartPulse,
  Package,
  Shirt,
  Wine,
  Wrench,
} from "lucide-react";

import { CATEGORY_META, LANDING_CATEGORIES } from "../data/categories";

const ICONS = [Package, FileText, Box, Wine, Wrench, Apple, Cpu, BatteryCharging, Shirt, FlaskConical, HeartPulse, HardHat];

export function CategoryGrid() {
  return (
    <section className="bg-white/60 py-16 sm:py-20" aria-labelledby="categories-heading">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-jade">
              Supported categories
            </span>
            <h2 id="categories-heading" className="section-title mt-2">
              Built for the waste you actually handle
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink/60">
              Gemini can name a very specific item — PET bottle, lithium-ion battery, aluminium can —
              and WasteVision maps it into a clear disposal category.
            </p>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-ink/45">
            Categories describe the likely material. The AI never assumes a material is recyclable
            just because of its group.
          </p>
        </div>

        <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LANDING_CATEGORIES.map((category, index) => {
            const Icon = ICONS[index % ICONS.length];
            const meta = CATEGORY_META[category];
            return (
              <li
                key={category}
                className="flex items-start gap-3 rounded-2xl border border-line/70 bg-white p-4 transition hover:border-jade/40 hover:shadow-card"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.badgeClass}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-forest">{meta.label}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink/55">{meta.blurb}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
