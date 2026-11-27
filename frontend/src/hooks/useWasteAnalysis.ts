import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError, api } from "../services/api";
import type { WasteAnalysis } from "../types";

export type AnalysisStatus = "idle" | "loading" | "success" | "error";

export function useWasteAnalysis() {
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [analysis, setAnalysis] = useState<WasteAnalysis | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const analyze = useCallback(async (file: File, region?: string) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setStatus("loading");
    setError(null);
    setAnalysis(null);

    try {
      const result = await api.analyze(file, { region, signal: controller.signal });
      if (controller.signal.aborted) return;
      setAnalysis(result);
      setStatus("success");
    } catch (caught) {
      if (controller.signal.aborted) return;
      const apiError =
        caught instanceof ApiError
          ? caught
          : new ApiError("Something went wrong while analysing the image. Please try again.", {
              code: "unknown_error",
            });
      setError(apiError);
      setStatus("error");
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setStatus("idle");
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setStatus("idle");
    setAnalysis(null);
    setError(null);
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { status, analysis, error, analyze, cancel, reset };
}
