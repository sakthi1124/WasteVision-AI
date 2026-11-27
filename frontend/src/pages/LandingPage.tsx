import { Camera } from "lucide-react";
import { Link } from "react-router-dom";

import { CategoryGrid } from "../components/CategoryGrid";
import { HeroSection } from "../components/HeroSection";
import { HowItWorks } from "../components/HowItWorks";
import { ImpactSection } from "../components/ImpactSection";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <HowItWorks />
      <CategoryGrid />
      <ImpactSection />

      <section className="container-page pb-6">
        <div className="relative overflow-hidden rounded-4xl bg-forest px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-jade/20 blur-2xl" />

          <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold text-white sm:text-4xl">
            Ready to stop guessing which bin?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
            Point your camera at a waste item and get a structured disposal report in seconds.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/scan" className="btn-lime">
              <Camera className="h-4 w-4" aria-hidden="true" />
              Scan Waste
            </Link>
            <Link
              to="/history"
              className="btn border border-white/20 text-white hover:bg-white/10"
            >
              View scan history
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
