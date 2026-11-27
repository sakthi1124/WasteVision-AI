import { useCallback, useEffect, useRef, useState } from "react";

import { previewUrlFor, validateImageFile } from "../utils/image";

export function useImageUpload(maxBytes: number) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const revoke = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const clear = useCallback(() => {
    revoke();
    setFile(null);
    setPreviewUrl(null);
    setError(null);
  }, [revoke]);

  const select = useCallback(
    (candidate: File): boolean => {
      const result = validateImageFile(candidate, maxBytes);
      if (!result.ok) {
        setError(result.message ?? "That image could not be used.");
        return false;
      }
      revoke();
      const url = previewUrlFor(candidate);
      urlRef.current = url;
      setFile(candidate);
      setPreviewUrl(url);
      setError(null);
      return true;
    },
    [maxBytes, revoke],
  );

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => revoke, [revoke]);

  return { file, previewUrl, error, select, clear, clearError };
}
