import { MapPin } from "lucide-react";

import type { RegionSelection } from "../types";
import { COUNTRIES, citiesFor, statesFor } from "../utils/regions";

interface RegionSelectorProps {
  value: RegionSelection;
  onChange: (region: RegionSelection) => void;
  compact?: boolean;
}

export function RegionSelector({ value, onChange, compact = false }: RegionSelectorProps) {
  const states = statesFor(value.country);
  const cities = citiesFor(value.country, value.state);

  const handleCountry = (country: string) => onChange({ country, state: "", city: "" });
  const handleState = (state: string) => onChange({ ...value, state, city: "" });
  const handleCity = (city: string) => onChange({ ...value, city });

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      {!compact && (
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink/55">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Disposal region (optional)
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="region-country">
            Country
          </label>
          <select
            id="region-country"
            className="field-select"
            value={value.country}
            onChange={(event) => handleCountry(event.target.value)}
          >
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="region-state">
            State / region
          </label>
          <select
            id="region-state"
            className="field-select"
            value={value.state}
            onChange={(event) => handleState(event.target.value)}
          >
            <option value="">Not specified</option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label" htmlFor="region-city">
            City
          </label>
          <select
            id="region-city"
            className="field-select"
            value={value.city}
            onChange={(event) => handleCity(event.target.value)}
            disabled={cities.length === 0}
          >
            <option value="">Not specified</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-ink/50">
        Selected manually — we never access your GPS. Used only as context for general guidance;
        local rules must still be confirmed with your municipality.
      </p>
    </div>
  );
}
