import { describe, it, expect } from "vitest";
import { categorizeDocument, categorizeDocuments } from "../categorize.js";
import type { DocumentActivity } from "../../types.js";

function makeDoc(overrides: Partial<DocumentActivity> = {}): DocumentActivity {
  return {
    id: "test-id",
    name: "Test Document",
    mimeType: "application/vnd.google-apps.document",
    viewedByMeTime: "2026-02-08T10:00:00Z",
    ...overrides,
  };
}

describe("categorizeDocument", () => {
  it("categorizes Google Docs as document", () => {
    const result = categorizeDocument(
      makeDoc({ mimeType: "application/vnd.google-apps.document" })
    );
    expect(result.category).toBe("document");
  });

  it("categorizes Google Sheets as spreadsheet", () => {
    const result = categorizeDocument(
      makeDoc({ mimeType: "application/vnd.google-apps.spreadsheet" })
    );
    expect(result.category).toBe("spreadsheet");
  });

  it("categorizes Google Slides as presentation", () => {
    const result = categorizeDocument(
      makeDoc({ mimeType: "application/vnd.google-apps.presentation" })
    );
    expect(result.category).toBe("presentation");
  });

  it("categorizes PDF files", () => {
    const result = categorizeDocument(
      makeDoc({ mimeType: "application/pdf" })
    );
    expect(result.category).toBe("pdf");
  });

  it("falls back to other for unknown MIME types", () => {
    const result = categorizeDocument(
      makeDoc({ mimeType: "application/x-something-weird" })
    );
    expect(result.category).toBe("other");
  });

  it("extracts finance tag from document name", () => {
    const result = categorizeDocument(makeDoc({ name: "Q4 Budget Report" }));
    expect(result.tags).toContain("finance");
  });

  it("extracts meeting tag from document name", () => {
    const result = categorizeDocument(
      makeDoc({ name: "Weekly Meeting Notes" })
    );
    expect(result.tags).toContain("meetings");
  });

  it("adds shared tag for shared documents", () => {
    const result = categorizeDocument(makeDoc({ shared: true }));
    expect(result.tags).toContain("shared");
  });
});

describe("categorizeDocuments", () => {
  it("categorizes multiple documents", () => {
    const docs = [
      makeDoc({ mimeType: "application/pdf" }),
      makeDoc({ mimeType: "application/vnd.google-apps.spreadsheet" }),
    ];

    const results = categorizeDocuments(docs);
    expect(results).toHaveLength(2);
    expect(results[0].category).toBe("pdf");
    expect(results[1].category).toBe("spreadsheet");
  });
});
