import { z } from "zod";

export const DocumentActivitySchema = z.object({
  id: z.string(),
  name: z.string(),
  mimeType: z.string(),
  viewedByMeTime: z.string(),
  modifiedTime: z.string().optional(),
  owners: z
    .array(z.object({ displayName: z.string(), emailAddress: z.string() }))
    .optional(),
  shared: z.boolean().optional(),
  webViewLink: z.string().optional(),
});

export type DocumentActivity = z.infer<typeof DocumentActivitySchema>;

export const DocumentCategorySchema = z.enum([
  "spreadsheet",
  "presentation",
  "document",
  "pdf",
  "image",
  "video",
  "code",
  "form",
  "other",
]);

export type DocumentCategory = z.infer<typeof DocumentCategorySchema>;

export interface CategorizedDocument {
  activity: DocumentActivity;
  category: DocumentCategory;
  tags: string[];
}

export interface DailySnapshot {
  date: string; // ISO date string
  documents: CategorizedDocument[];
  totalDocumentsViewed: number;
  categoryBreakdown: Record<DocumentCategory, number>;
}

export interface DocumentMemory {
  snapshots: DailySnapshot[];
  patterns: ReadingPattern[];
  lastUpdated: string;
}

export interface ReadingPattern {
  category: DocumentCategory;
  averageDaily: number;
  trend: "increasing" | "decreasing" | "stable";
  recentCount: number; // last 7 days
  totalCount: number; // full window
  topDocuments: { name: string; viewCount: number }[];
}

export interface TimeSuggestion {
  category: DocumentCategory;
  currentAllocation: number; // percentage of total reading time
  suggestedAction: "spend-more" | "spend-less" | "maintain";
  reasoning: string;
  confidence: number; // 0-1
}

export interface DailyReport {
  date: string;
  snapshot: DailySnapshot;
  patterns: ReadingPattern[];
  suggestions: TimeSuggestion[];
  summary: string;
}
