import { describe, expect, it } from "vitest";

import { mapCameraError } from "../cameraErrors";

describe("mapCameraError", () => {
  it("explains a denied permission", () => {
    const issue = mapCameraError(new DOMException("Permission denied", "NotAllowedError"));
    expect(issue.code).toBe("denied");
    expect(issue.message).toMatch(/camera permission/i);
    expect(issue.hint).toMatch(/upload/i);
  });

  it("explains a missing camera", () => {
    const issue = mapCameraError(new DOMException("Not found", "NotFoundError"));
    expect(issue.code).toBe("not_found");
  });

  it("explains a camera that is already in use", () => {
    const issue = mapCameraError(new DOMException("Busy", "NotReadableError"));
    expect(issue.code).toBe("in_use");
  });

  it("falls back to a friendly message for unknown failures", () => {
    const issue = mapCameraError(new Error("boom"));
    expect(["unknown", "insecure", "unsupported"]).toContain(issue.code);
    expect(issue.message.length).toBeGreaterThan(10);
  });
});
