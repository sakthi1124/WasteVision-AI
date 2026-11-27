import type { ApiErrorBody, AppConfig, WasteAnalysis } from "../types";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8001"
).replace(/\/+$/, "");

const CONFIG_TIMEOUT_MS = 12_000;
const ANALYZE_TIMEOUT_MS = 120_000;

export class ApiError extends Error {
  code: string;
  status: number;
  retryable: boolean;

  constructor(
    message: string,
    options: { code?: string; status?: number; retryable?: boolean } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.code = options.code ?? "unknown_error";
    this.status = options.status ?? 0;
    this.retryable = options.retryable ?? true;
  }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<ApiErrorBody>;
  return !!body.error && typeof body.error.message === "string";
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (isApiErrorBody(body)) {
    return new ApiError(body.error.message, {
      code: body.error.code,
      status: response.status,
      retryable: body.error.retryable,
    });
  }

  if (response.status >= 500) {
    return new ApiError(
      "The WasteVision service is temporarily unavailable. Please try again shortly.",
      { code: "backend_unavailable", status: response.status, retryable: true },
    );
  }

  return new ApiError("The request could not be completed. Please try again.", {
    code: "request_failed",
    status: response.status,
    retryable: response.status >= 500,
  });
}

function networkError(): ApiError {
  return new ApiError(
    "We could not reach the WasteVision service. Check that the backend is running and your connection is online.",
    { code: "network_error", status: 0, retryable: true },
  );
}

export interface AnalyzeOptions {
  region?: string;
  signal?: AbortSignal;
}

export const api = {
  async getConfig(): Promise<AppConfig> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG_TIMEOUT_MS);
    try {
      const response = await fetch(`${API_BASE_URL}/api/config`, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw await parseErrorResponse(response);
      return (await response.json()) as AppConfig;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw networkError();
    } finally {
      clearTimeout(timer);
    }
  },

  async getHealth(): Promise<{ status: string }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG_TIMEOUT_MS);
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw await parseErrorResponse(response);
      return (await response.json()) as { status: string };
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw networkError();
    } finally {
      clearTimeout(timer);
    }
  },

  async analyze(
    file: File,
    options: AnalyzeOptions = {},
  ): Promise<WasteAnalysis> {
    const form = new FormData();
    form.append("image", file, file.name || "scan.jpg");
    if (options.region) form.append("region", options.region);

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, ANALYZE_TIMEOUT_MS);

    const forwardAbort = () => controller.abort();
    options.signal?.addEventListener("abort", forwardAbort, { once: true });

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: "POST",
        body: form,
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw await parseErrorResponse(response);

      const body = (await response.json()) as { success?: boolean; analysis?: WasteAnalysis };
      if (!body.success || !body.analysis) {
        throw new ApiError("The analysis response was incomplete. Please try again.", {
          code: "invalid_ai_response",
          status: response.status,
          retryable: true,
        });
      }
      return body.analysis;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof DOMException && error.name === "AbortError") {
        if (timedOut) {
          throw new ApiError(
            "The analysis took too long. Please check your connection and try again.",
            { code: "ai_timeout", status: 0, retryable: true },
          );
        }
        throw new ApiError("Analysis cancelled.", { code: "cancelled", retryable: false });
      }
      throw networkError();
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", forwardAbort);
    }
  },
};
