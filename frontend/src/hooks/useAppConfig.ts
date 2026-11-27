import { useEffect, useState } from "react";

import { api } from "../services/api";
import type { AppConfig } from "../types";

export const FALLBACK_CONFIG: AppConfig = {
  app_name: "WasteVision AI",
  version: "1.0.0",
  supported_formats: ["image/jpeg", "image/png", "image/webp"],
  max_upload_size_mb: 10,
  max_upload_size_bytes: 10 * 1024 * 1024,
  max_image_dimension: 1600,
  default_region: "India",
  enabled_features: {
    camera_scan: true,
    image_upload: true,
    scan_history: true,
    statistics_dashboard: true,
    region_selection: true,
  },
  disclaimer:
    "AI waste identification is a best-effort estimate, not an official ruling. Always follow your local municipality's disposal guidelines.",
};

export function useAppConfig() {
  const [config, setConfig] = useState<AppConfig>(FALLBACK_CONFIG);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false);

  useEffect(() => {
    let active = true;

    api
      .getConfig()
      .then((remote) => {
        if (!active) return;
        setConfig({ ...FALLBACK_CONFIG, ...remote });
        setUnreachable(false);
      })
      .catch(() => {
        if (active) setUnreachable(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { config, loading, unreachable };
}
