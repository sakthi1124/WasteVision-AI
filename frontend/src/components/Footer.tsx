import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "./ui/Logo";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line/70 bg-white/60">
      <div className="container-page grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/60">
            An AI assistant that helps you identify waste materials and dispose of them responsibly.
            Photos are analysed by Google Gemini through a secure backend.
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink/45">
            <Leaf className="h-3.5 w-3.5 text-jade" aria-hidden="true" />
            Built for everyday sustainability habits.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink/45">Product</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink/65">
            <li>
              <Link to="/scan" className="hover:text-forest">
                Waste scanner
              </Link>
            </li>
            <li>
              <Link to="/history" className="hover:text-forest">
                Scan history
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-forest">
                Insights
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink/45">Good to know</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink/65">
            <li>History stays in your browser</li>
            <li>Images are not stored by default</li>
            <li>Local rules always take priority</li>
          </ul>
        </div>
      </div>

      <div className="container-page border-t border-line/70 py-5">
        <p className="text-xs leading-relaxed text-ink/45">
          © {new Date().getFullYear()} WasteVision AI. AI results are best-effort estimates and may
          be wrong. Never put batteries, chemicals or medical waste in ordinary household bins —
          follow your municipality&apos;s official disposal instructions.
        </p>
      </div>
    </footer>
  );
}
