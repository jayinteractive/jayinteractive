import Anthropic from "@anthropic-ai/sdk";
import { format, subDays } from "date-fns";
import { loadConfig } from "../config.js";
import { GoogleDriveClient, categorizeDocuments } from "../gdrive/index.js";
import { MemoryStore, analyzePatterns } from "../memory/index.js";
import { generateSuggestions } from "../suggestions/index.js";
import type { DailyReport } from "../types.js";

/**
 * Main daily run: fetch docs, update memory, analyze patterns, generate report.
 */
export async function runDaily(): Promise<DailyReport> {
  const config = loadConfig();
  const today = format(new Date(), "yyyy-MM-dd");

  console.log(`[${today}] Starting daily document tracker...`);

  // 1. Fetch today's documents from Google Drive
  const driveClient = new GoogleDriveClient(config);
  const todaysDocs = await driveClient.getTodaysDocuments();
  console.log(`  Found ${todaysDocs.length} documents viewed today.`);

  // 2. Categorize documents
  const categorized = categorizeDocuments(todaysDocs);

  // 3. Store today's snapshot
  const store = new MemoryStore(config.memoryPath);
  const snapshot = await store.addSnapshot(today, categorized);
  console.log(`  Snapshot saved. Category breakdown:`, snapshot.categoryBreakdown);

  // 4. Load history and analyze patterns
  const windowStart = format(
    subDays(new Date(), config.analysisWindowDays),
    "yyyy-MM-dd"
  );
  const allSnapshots = await store.getSnapshotsInRange(windowStart, today);
  const patterns = analyzePatterns(allSnapshots, config.analysisWindowDays);

  // 5. Generate suggestions
  const suggestions = generateSuggestions(patterns, allSnapshots);

  // 6. Use Claude to synthesize a human-friendly summary
  const summary = await generateSummary(config.anthropicApiKey, {
    date: today,
    snapshot,
    patterns,
    suggestions,
  });

  const report: DailyReport = {
    date: today,
    snapshot,
    patterns,
    suggestions,
    summary,
  };

  console.log("\n=== Daily Document Report ===\n");
  console.log(summary);
  console.log("\n=============================\n");

  // 7. Persist the updated patterns back to memory
  const memory = await store.load();
  memory.patterns = patterns;
  await store.save(memory);

  return report;
}

async function generateSummary(
  apiKey: string,
  reportData: Omit<DailyReport, "summary">
): Promise<string> {
  const client = new Anthropic({ apiKey });

  const systemPrompt = `You are a personal productivity assistant that analyzes document reading patterns.
You receive daily data about which Google Drive documents a user has viewed, categorized by type.
Your job is to provide a concise, actionable daily briefing that:
1. Summarizes what they read today
2. Highlights notable patterns (what's trending up/down)
3. Makes specific suggestions about where to spend more or less reading time
4. Keeps a friendly but direct tone -- be honest about potential time sinks

Keep the summary under 300 words. Use bullet points for clarity.`;

  const userMessage = `Here is today's document reading data:

**Date:** ${reportData.date}

**Documents viewed today:** ${reportData.snapshot.totalDocumentsViewed}

**Category breakdown:**
${Object.entries(reportData.snapshot.categoryBreakdown)
  .filter(([_, count]) => count > 0)
  .map(([cat, count]) => `- ${cat}: ${count}`)
  .join("\n")}

**Reading patterns (${reportData.patterns.length} categories tracked):**
${reportData.patterns
  .map(
    (p) =>
      `- ${p.category}: avg ${p.averageDaily.toFixed(1)}/day, trend: ${p.trend}, last 7 days: ${p.recentCount}`
  )
  .join("\n")}

**Time allocation suggestions:**
${reportData.suggestions
  .map(
    (s) =>
      `- ${s.category} (${s.currentAllocation}%): ${s.suggestedAction} — ${s.reasoning}`
  )
  .join("\n")}

**Top documents by category:**
${reportData.patterns
  .filter((p) => p.topDocuments.length > 0)
  .map(
    (p) =>
      `${p.category}: ${p.topDocuments.map((d) => `${d.name} (${d.viewCount}x)`).join(", ")}`
  )
  .join("\n")}

Please provide a concise daily briefing based on this data.`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  return textBlock?.text || "Unable to generate summary.";
}

// Run if executed directly
runDaily().catch((err) => {
  console.error("Daily run failed:", err);
  process.exit(1);
});
