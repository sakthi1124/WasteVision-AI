import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useImageUpload } from "../useImageUpload";

const MAX_BYTES = 10 * 1024 * 1024;

function makeFile(name: string, type: string, bytes = 1024): File {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe("useImageUpload", () => {
  beforeEach(() => {
    Object.defineProperty(URL, "createObjectURL", {
      value: vi.fn(() => "blob:wastevision-preview"),
      writable: true,
      configurable: true,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      value: vi.fn(),
      writable: true,
      configurable: true,
    });
  });

  it("accepts a supported image and exposes a preview", () => {
    const { result } = renderHook(() => useImageUpload(MAX_BYTES));

    let accepted = false;
    act(() => {
      accepted = result.current.select(makeFile("bottle.jpg", "image/jpeg"));
    });

    expect(accepted).toBe(true);
    expect(result.current.file?.name).toBe("bottle.jpg");
    expect(result.current.previewUrl).toBe("blob:wastevision-preview");
    expect(result.current.error).toBeNull();
  });

  it("rejects an unsupported file and explains why", () => {
    const { result } = renderHook(() => useImageUpload(MAX_BYTES));

    let accepted = true;
    act(() => {
      accepted = result.current.select(makeFile("notes.txt", "text/plain"));
    });

    expect(accepted).toBe(false);
    expect(result.current.file).toBeNull();
    expect(result.current.error).toMatch(/unsupported file type/i);
  });

  it("clears the selection and revokes the preview URL", () => {
    const { result } = renderHook(() => useImageUpload(MAX_BYTES));

    act(() => {
      result.current.select(makeFile("can.png", "image/png"));
    });
    act(() => {
      result.current.clear();
    });

    expect(result.current.file).toBeNull();
    expect(result.current.previewUrl).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalled();
  });
});
