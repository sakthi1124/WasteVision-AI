import { describe, expect, it } from "vitest";

import { makeAnalysis } from "../../test/fixtures";
import {
  addHistoryEntry,
  clearHistory,
  readHistory,
  readRegion,
  removeHistoryEntry,
  writeRegion,
} from "../storage";

describe("scan history storage", () => {
  it("adds entries newest first and reads them back", () => {
    addHistoryEntry(makeAnalysis({ item_name: "Glass jar" }));
    addHistoryEntry(makeAnalysis({ item_name: "Cardboard box", waste_category: "cardboard" }));

    const entries = readHistory();
    expect(entries).toHaveLength(2);
    expect(entries[0].analysis.item_name).toBe("Cardboard box");
    expect(entries[1].analysis.item_name).toBe("Glass jar");
    expect(entries[0].id).toBeTruthy();
    expect(new Date(entries[0].createdAt).getTime()).not.toBeNaN();
  });

  it("removes a single entry by id", () => {
    const first = addHistoryEntry(makeAnalysis({ item_name: "Tin can", waste_category: "metal" }));
    addHistoryEntry(makeAnalysis({ item_name: "Newspaper", waste_category: "paper" }));

    const remaining = removeHistoryEntry(first.id);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].analysis.item_name).toBe("Newspaper");
  });

  it("clears all entries", () => {
    addHistoryEntry(makeAnalysis());
    clearHistory();
    expect(readHistory()).toEqual([]);
  });

  it("ignores corrupted history payloads instead of throwing", () => {
    window.localStorage.setItem("wastevision:history:v1", "{not json");
    expect(readHistory()).toEqual([]);
  });

  it("persists the selected region", () => {
    writeRegion({ country: "India", state: "Tamil Nadu", city: "Chennai" });
    expect(readRegion()).toEqual({ country: "India", state: "Tamil Nadu", city: "Chennai" });
  });
});
