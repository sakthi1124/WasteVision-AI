import { Camera, ListChecks, Sparkles } from "lucide-react";

const STEPS = [
  {
    icon: Camera,
    title: "Capture the item",
    body: "Open the camera or upload a photo. Keep one item in frame with good lighting — nothing is uploaded until you press Analyze.",
  },
  {
    icon: Sparkles,
    title: "Let Gemini analyse it",
    body: "The image goes to our backend, which asks Gemini to identify the item, estimate the material and assess recyclability.",
  },
  {
    icon: ListChecks,
    title: "Follow the guidance",
    body: "Review category, preparation steps and disposal instructions. Uncertain results are clearly flagged, never guessed.",
  },
];

export function HowItWorks() {
  return (
    <section className="container-page py-16 sm:py-20" aria-labelledby="how-it-works">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-jade">How it works</span>
        <h2 id="how-it-works" className="section-title mt-2">
          Three steps from photo to correct bin
        </h2>
        <p className="mt-3 text-base leading-relaxed text-ink/60">
          WasteVision stays out of your way: capture, confirm, dispose. Every result is a structured
          report you can copy, share or save for later.
        </p>
      </div>

      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="card relative p-6">
            <span className="absolute right-5 top-5 font-display text-4xl font-semibold text-line/70">
              0{index + 1}
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sage text-pine">
              <step.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
