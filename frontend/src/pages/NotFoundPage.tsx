import { Compass } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="container-page flex flex-col items-center py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-sage text-pine">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-3xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink/60">
        That page does not exist. Head back to the scanner to analyse a waste item.
      </p>
      <div className="mt-6 flex gap-2">
        <Link to="/" className="btn-secondary">
          Home
        </Link>
        <Link to="/scan" className="btn-primary">
          Open scanner
        </Link>
      </div>
    </div>
  );
}
