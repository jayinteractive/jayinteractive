import { subDays, format } from "date-fns";
import type {
  DailySnapshot,
  ReadingPattern,
  DocumentCategory,
} from "../types.js";

const ALL_CATEGORIES: DocumentCategory[] = [
  "spreadsheet",
  "presentation",
  "document",
  "pdf",
  "image",
  "video",
  "code",
  "form",
  "other",
];

/**
 * Analyze snapshots to detect reading patterns for each document category.
 */
export function analyzePatterns(
  snapshots: DailySnapshot[],
  windowDays: number = 30
): ReadingPattern[] {
  if (snapshots.length === 0) return [];

  const now = new Date();
  const recentCutoff = subDays(now, 7);
  const windowCutoff = subDays(now, windowDays);

  const windowSnapshots = snapshots.filter(
    (s) => new Date(s.date) >= windowCutoff
  );
  const recentSnapshots = snapshots.filter(
    (s) => new Date(s.date) >= recentCutoff
  );

  return ALL_CATEGORIES.map((category) =>
    buildPatternForCategory(category, windowSnapshots, recentSnapshots)
  ).filter((p) => p.totalCount > 0);
}

function buildPatternForCategory(
  category: DocumentCategory,
  windowSnapshots: DailySnapshot[],
  recentSnapshots: DailySnapshot[]
): ReadingPattern {
  const totalCount = windowSnapshots.reduce(
    (sum, s) => sum + (s.categoryBreakdown[category] || 0),
    0
  );

  const recentCount = recentSnapshots.reduce(
    (sum, s) => sum + (s.categoryBreakdown[category] || 0),
    0
  );

  const daysInWindow = Math.max(windowSnapshots.length, 1);
  const daysInRecent = Math.max(recentSnapshots.length, 1);

  const averageDaily = totalCount / daysInWindow;
  const recentAvgDaily = recentCount / daysInRecent;

  const trend = determineTrend(averageDaily, recentAvgDaily);

  // Collect top document names for this category
  const docCounts = new Map<string, number>();
  for (const snapshot of windowSnapshots) {
    for (const doc of snapshot.documents) {
      if (doc.category === category) {
        const count = docCounts.get(doc.activity.name) || 0;
        docCounts.set(doc.activity.name, count + 1);
      }
    }
  }

  const topDocuments = [...docCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, viewCount]) => ({ name, viewCount }));

  return {
    category,
    averageDaily,
    trend,
    recentCount,
    totalCount,
    topDocuments,
  };
}

function determineTrend(
  overallAvg: number,
  recentAvg: number
): "increasing" | "decreasing" | "stable" {
  if (overallAvg === 0 && recentAvg === 0) return "stable";
  if (overallAvg === 0) return "increasing";

  const changeRatio = recentAvg / overallAvg;

  if (changeRatio > 1.25) return "increasing";
  if (changeRatio < 0.75) return "decreasing";
  return "stable";
}
