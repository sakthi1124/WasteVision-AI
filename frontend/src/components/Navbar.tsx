import { Menu, ScanLine, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import { Logo } from "./ui/Logo";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/scan", label: "Scanner" },
  { to: "/history", label: "History" },
  { to: "/dashboard", label: "Insights" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/85 backdrop-blur-md">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive ? "bg-sage text-forest" : "text-ink/60 hover:bg-sage/60 hover:text-forest"
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <NavLink to="/scan" className="btn-primary !px-4 !py-2.5 text-sm">
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            Scan waste
          </NavLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-forest md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line/70 bg-surface px-5 pb-5 pt-3 md:hidden">
          <ul className="space-y-1">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `block rounded-2xl px-4 py-2.5 text-sm font-medium ${
                      isActive ? "bg-sage text-forest" : "text-ink/70 hover:bg-sage/60"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <NavLink to="/scan" className="btn-primary mt-3 w-full">
            <ScanLine className="h-4 w-4" aria-hidden="true" />
            Scan waste
          </NavLink>
        </div>
      )}
    </header>
  );
}
