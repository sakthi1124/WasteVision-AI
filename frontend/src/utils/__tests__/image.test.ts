import { describe, expect, it } from "vitest";

import { formatBytes, validateImageFile } from "../image";

function makeFile(name: string, type: string, size: number): File {
  const file = new File([new Uint8Array(1)], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

const MB = 1024 * 1024;

describe("validateImageFile", () => {
  it("accepts supported image types under the limit", () => {
    expect(validateImageFile(makeFile("scan.jpg", "image/jpeg", 800 * 1024), 10 * MB).ok).toBe(true);
    expect(validateImageFile(makeFile("scan.png", "image/png", 2 * MB), 10 * MB).ok).toBe(true);
    expect(validateImageFile(makeFile("scan.webp", "image/webp", 1 * MB), 10 * MB).ok).toBe(true);
  });

  it("rejects unsupported file types with a clear message", () => {
    const result = validateImageFile(makeFile("notes.txt", "text/plain", 1024), 10 * MB);
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/Unsupported file type/i);
  });

  it("rejects files that exceed the size limit", () => {
    const result = validateImageFile(makeFile("huge.jpg", "image/jpeg", 12 * MB), 10 * MB);
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/under/i);
  });

  it("rejects empty files", () => {
    const result = validateImageFile(makeFile("empty.jpg", "image/jpeg", 0), 10 * MB);
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/empty/i);
  });

  it("formats byte sizes for humans", () => {
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(2 * MB)).toBe("2.0 MB");
    expect(formatBytes(0)).toBe("0 KB");
  });
});
