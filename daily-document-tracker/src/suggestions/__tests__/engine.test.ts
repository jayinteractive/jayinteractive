import { describe, it, expect } from "vitest";
import { generateSuggestions } from "../engine.js";
import type {
  ReadingPattern,
  DailySnapshot,
  DocumentCategory,
} from "../../types.js";

function makePattern(
  overrides: Partial<ReadingPattern> & { category: DocumentCategory }
): ReadingPattern {
  return {
    averageDaily: 2,
    trend: "stable",
    recentCount: 14,
    totalCount: 60,
    topDocuments: [],
    ...overrides,
  };
}

function makeSnapshot(date: string): DailySnapshot {
  return {
    date,
    documents: [],
    totalDocumentsViewed: 0,
    categoryBreakdown: {
      spreadsheet: 0,
      presentation: 0,
      document: 0,
      pdf: 0,
      image: 0,
      video: 0,
      code: 0,
      form: 0,
      other: 0,
    },
  };
}

describe("generateSuggestions", () => {
  it("returns empty for no patterns", () => {
    expect(generateSuggestions([], [])).toEqual([]);
  });

  it("suggests spend-less for high-allocation increasing category", () => {
    const patterns = [
      makePattern({
        category: "spreadsheet",
        totalCount: 80,
        trend: "increasing",
      }),
      makePattern({ category: "document", totalCount: 20, trend: "stable" }),
    ];

    const snapshots = Array.from({ length: 20 }, (_, i) =>
      makeSnapshot(`2026-01-${String(i + 1).padStart(2, "0")}`)
    );

    const suggestions = generateSuggestions(patterns, snapshots);
    const spreadsheetSugg = suggestions.find(
      (s) => s.category === "spreadsheet"
    );

    expect(spreadsheetSugg?.suggestedAction).toBe("spend-less");
  });

  it("suggests spend-more for low-allocation decreasing category", () => {
    const patterns = [
      makePattern({
        category: "pdf",
        totalCount: 5,
        trend: "decreasing",
        recentCount: 1,
      }),
      makePattern({ category: "document", totalCount: 95, trend: "stable" }),
    ];

    const snapshots = Array.from({ length: 20 }, (_, i) =>
      makeSnapshot(`2026-01-${String(i + 1).padStart(2, "0")}`)
    );

    const suggestions = generateSuggestions(patterns, snapshots);
    const pdfSugg = suggestions.find((s) => s.category === "pdf");

    expect(pdfSugg?.suggestedAction).toBe("spend-more");
  });

  it("has higher confidence with more data points", () => {
    const patterns = [
      makePattern({ category: "document", totalCount: 50, trend: "stable" }),
    ];

    const fewSnapshots = [makeSnapshot("2026-02-08")];
    const manySnapshots = Array.from({ length: 30 }, (_, i) =>
      makeSnapshot(`2026-01-${String(i + 1).padStart(2, "0")}`)
    );

    const fewResult = generateSuggestions(patterns, fewSnapshots);
    const manyResult = generateSuggestions(patterns, manySnapshots);

    expect(manyResult[0].confidence).toBeGreaterThan(fewResult[0].confidence);
  });
});
