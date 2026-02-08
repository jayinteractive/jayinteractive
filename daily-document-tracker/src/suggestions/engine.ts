import type {
  ReadingPattern,
  TimeSuggestion,
  DailySnapshot,
  DocumentCategory,
} from "../types.js";

/**
 * Generate time-allocation suggestions based on reading patterns.
 *
 * Heuristics:
 * - If a category is trending up and dominates reading time, suggest spending less
 * - If a category is trending down but was historically significant, suggest spending more
 * - Categories with stable, balanced allocation get "maintain"
 * - Confidence is based on data volume (more snapshots = higher confidence)
 */
export function generateSuggestions(
  patterns: ReadingPattern[],
  snapshots: DailySnapshot[]
): TimeSuggestion[] {
  const totalDocuments = patterns.reduce((sum, p) => sum + p.totalCount, 0);
  if (totalDocuments === 0) return [];

  const dataConfidence = Math.min(snapshots.length / 14, 1); // ramp up over 2 weeks

  return patterns.map((pattern) => {
    const allocation = pattern.totalCount / totalDocuments;
    const { action, reasoning, confidence } = evaluatePattern(
      pattern,
      allocation,
      dataConfidence
    );

    return {
      category: pattern.category,
      currentAllocation: Math.round(allocation * 100),
      suggestedAction: action,
      reasoning,
      confidence: Math.round(confidence * 100) / 100,
    };
  });
}

interface Evaluation {
  action: TimeSuggestion["suggestedAction"];
  reasoning: string;
  confidence: number;
}

function evaluatePattern(
  pattern: ReadingPattern,
  allocation: number,
  dataConfidence: number
): Evaluation {
  const { category, trend, averageDaily, recentCount, topDocuments } = pattern;

  // High allocation + increasing trend = possibly over-investing
  if (allocation > 0.35 && trend === "increasing") {
    return {
      action: "spend-less",
      reasoning:
        `${category} documents make up ${pct(allocation)} of your reading and are trending up. ` +
        `You're averaging ${averageDaily.toFixed(1)}/day. Consider if all of this is high-value, ` +
        `especially: ${topDocuments.slice(0, 2).map((d) => d.name).join(", ")}.`,
      confidence: 0.6 * dataConfidence,
    };
  }

  // Low allocation + decreasing trend = might be neglecting something important
  if (allocation < 0.1 && trend === "decreasing" && pattern.totalCount > 3) {
    return {
      action: "spend-more",
      reasoning:
        `${category} documents have dropped to ${pct(allocation)} of your reading (only ${recentCount} in the last week). ` +
        `This was higher before. Check if you're missing important updates in this area.`,
      confidence: 0.5 * dataConfidence,
    };
  }

  // Moderate allocation + increasing = might be creeping up
  if (allocation > 0.2 && allocation <= 0.35 && trend === "increasing") {
    return {
      action: "spend-less",
      reasoning:
        `${category} is growing as a share of your attention (${pct(allocation)}). ` +
        `Review whether the increase is intentional or if you're getting pulled in.`,
      confidence: 0.4 * dataConfidence,
    };
  }

  // Was significant, now decreasing
  if (allocation > 0.1 && trend === "decreasing") {
    return {
      action: "spend-more",
      reasoning:
        `Your ${category} reading is declining (${pct(allocation)} overall, trending down). ` +
        `Make sure this is deliberate and not an oversight.`,
      confidence: 0.4 * dataConfidence,
    };
  }

  return {
    action: "maintain",
    reasoning:
      `${category} reading looks stable at ${pct(allocation)} of your time ` +
      `(~${averageDaily.toFixed(1)} docs/day).`,
    confidence: 0.3 * dataConfidence,
  };
}

function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}
