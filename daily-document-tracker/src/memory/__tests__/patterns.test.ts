import { describe, it, expect } from "vitest";
import { analyzePatterns } from "../patterns.js";
import type { DailySnapshot, DocumentCategory } from "../../types.js";

function makeSnapshot(
  date: string,
  counts: Partial<Record<DocumentCategory, number>>
): DailySnapshot {
  const categoryBreakdown: Record<DocumentCategory, number> = {
    spreadsheet: 0,
    presentation: 0,
    document: 0,
    pdf: 0,
    image: 0,
    video: 0,
    code: 0,
    form: 0,
    other: 0,
    ...counts,
  };

  const documents = Object.entries(counts).flatMap(([cat, count]) =>
    Array.from({ length: count || 0 }, (_, i) => ({
      activity: {
        id: `${cat}-${i}`,
        name: `${cat} doc ${i}`,
        mimeType: "application/octet-stream",
        viewedByMeTime: date,
      },
      category: cat as DocumentCategory,
      tags: [],
    }))
  );

  return {
    date,
    documents,
    totalDocumentsViewed: documents.length,
    categoryBreakdown,
  };
}

describe("analyzePatterns", () => {
  it("returns empty array for no snapshots", () => {
    expect(analyzePatterns([])).toEqual([]);
  });

  it("detects categories present in snapshots", () => {
    const snapshots = [
      makeSnapshot("2026-02-08", { document: 5, spreadsheet: 3 }),
    ];

    const patterns = analyzePatterns(snapshots);

    const categories = patterns.map((p) => p.category);
    expect(categories).toContain("document");
    expect(categories).toContain("spreadsheet");
    expect(categories).not.toContain("video");
  });

  it("calculates total counts correctly", () => {
    const snapshots = [
      makeSnapshot("2026-02-07", { document: 3 }),
      makeSnapshot("2026-02-08", { document: 5 }),
    ];

    const patterns = analyzePatterns(snapshots);
    const docPattern = patterns.find((p) => p.category === "document");

    expect(docPattern?.totalCount).toBe(8);
  });

  it("tracks top documents by name", () => {
    const snapshots = [
      makeSnapshot("2026-02-08", { pdf: 3 }),
    ];

    const patterns = analyzePatterns(snapshots);
    const pdfPattern = patterns.find((p) => p.category === "pdf");

    expect(pdfPattern?.topDocuments.length).toBeGreaterThan(0);
  });
});
