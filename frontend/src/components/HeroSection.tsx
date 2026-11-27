import { ArrowRight, Camera, ImageUp, Recycle, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-32 -top-24 h-80 w-80 rounded-full bg-lime/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-40 h-72 w-72 rounded-full bg-sage/70 blur-3xl" />

      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="animate-fade-up">
          <span className="pill bg-white text-pine shadow-ring">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI waste identification with Google Gemini
          </span>

          <h1 className="mt-5 text-4xl leading-[1.1] sm:text-5xl lg:text-[3.4rem]">
            Know Your Waste.
            <br />
            <span className="text-jade">Make the Right Choice.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink/65 sm:text-lg">
            Use AI to identify waste materials, understand their environmental impact, and discover
            the right way to dispose of them.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/scan" className="btn-primary">
              <Camera className="h-4 w-4" aria-hidden="true" />
              Scan Waste
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/scan" className="btn-secondary">
              <ImageUp className="h-4 w-4" aria-hidden="true" />
              Upload Image
            </Link>
          </div>

          <ul className="mt-8 grid gap-2.5 text-sm text-ink/60 sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-jade" aria-hidden="true" />
              No images stored by default
            </li>
            <li className="flex items-center gap-2">
              <Recycle className="h-4 w-4 text-jade" aria-hidden="true" />
              Structured disposal guidance
            </li>
            <li className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-jade" aria-hidden="true" />
              Works with your phone camera
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-jade" aria-hidden="true" />
              Uncertain results are flagged
            </li>
          </ul>
        </div>

        {/* Illustrative preview — not live data */}
        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-sage/70 blur-2xl" />
          <div className="card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line/70 px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-line" />
              <span className="h-2 w-2 rounded-full bg-line" />
              <span className="h-2 w-2 rounded-full bg-line" />
              <span className="pill ml-auto bg-sage text-pine">
                <ScanLine className="h-3 w-3" aria-hidden="true" />
                Scanner preview
              </span>
            </div>

            <div className="bg-forest p-4">
              <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-br from-forest to-pine">
                <div className="absolute inset-6 rounded-xl border border-white/25">
                  <span className="absolute -left-0.5 -top-0.5 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 border-lime" />
                  <span className="absolute -right-0.5 -top-0.5 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 border-lime" />
                  <span className="absolute -bottom-0.5 -left-0.5 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 border-lime" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-6 w-6 rounded-br-lg border-b-2 border-r-2 border-lime" />
                </div>
                <ScanLine className="h-10 w-10 text-lime/80" aria-hidden="true" />
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/70">
                  Point at one item
                </p>
              </div>
            </div>

            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-ink/40">
                    Example result
                  </p>
                  <p className="text-sm font-semibold text-forest">Plastic water bottle</p>
                </div>
                <span className="pill bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200">
                  Plastic
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="pill bg-sage/70 text-pine">Likely PET plastic</span>
                <span className="pill bg-sage/70 text-pine">Potentially recyclable</span>
              </div>
              <p className="text-[11px] text-ink/45">
                Illustration of the report layout — your results come from Gemini analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
