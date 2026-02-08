import { readFile, writeFile, mkdir } from "fs/promises";
import { dirname } from "path";
import type {
  DocumentMemory,
  DailySnapshot,
  CategorizedDocument,
  DocumentCategory,
} from "../types.js";

const EMPTY_MEMORY: DocumentMemory = {
  snapshots: [],
  patterns: [],
  lastUpdated: new Date().toISOString(),
};

export class MemoryStore {
  constructor(private filePath: string) {}

  async load(): Promise<DocumentMemory> {
    try {
      const raw = await readFile(this.filePath, "utf-8");
      return JSON.parse(raw) as DocumentMemory;
    } catch {
      return { ...EMPTY_MEMORY };
    }
  }

  async save(memory: DocumentMemory): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    memory.lastUpdated = new Date().toISOString();
    await writeFile(this.filePath, JSON.stringify(memory, null, 2), "utf-8");
  }

  /**
   * Add today's snapshot to memory. If a snapshot for today already exists,
   * it gets replaced (idempotent daily runs).
   */
  async addSnapshot(
    date: string,
    documents: CategorizedDocument[]
  ): Promise<DailySnapshot> {
    const memory = await this.load();

    const categoryBreakdown = buildCategoryBreakdown(documents);
    const snapshot: DailySnapshot = {
      date,
      documents,
      totalDocumentsViewed: documents.length,
      categoryBreakdown,
    };

    // Replace existing snapshot for same date, or append
    const existingIndex = memory.snapshots.findIndex((s) => s.date === date);
    if (existingIndex >= 0) {
      memory.snapshots[existingIndex] = snapshot;
    } else {
      memory.snapshots.push(snapshot);
    }

    // Keep only the last 90 days of snapshots to avoid unbounded growth
    memory.snapshots.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    memory.snapshots = memory.snapshots.slice(0, 90);

    await this.save(memory);
    return snapshot;
  }

  /**
   * Get snapshots within a date range (inclusive).
   */
  async getSnapshotsInRange(
    startDate: string,
    endDate: string
  ): Promise<DailySnapshot[]> {
    const memory = await this.load();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    return memory.snapshots.filter((s) => {
      const t = new Date(s.date).getTime();
      return t >= start && t <= end;
    });
  }
}

function buildCategoryBreakdown(
  documents: CategorizedDocument[]
): Record<DocumentCategory, number> {
  const breakdown: Record<DocumentCategory, number> = {
    spreadsheet: 0,
    presentation: 0,
    document: 0,
    pdf: 0,
    image: 0,
    video: 0,
    code: 0,
    form: 0,
    other: 0,
  };

  for (const doc of documents) {
    breakdown[doc.category]++;
  }

  return breakdown;
}
