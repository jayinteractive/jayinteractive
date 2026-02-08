import type {
  DocumentActivity,
  DocumentCategory,
  CategorizedDocument,
} from "../types.js";

const MIME_TYPE_CATEGORIES: Record<string, DocumentCategory> = {
  "application/vnd.google-apps.spreadsheet": "spreadsheet",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
    "spreadsheet",
  "application/vnd.ms-excel": "spreadsheet",
  "text/csv": "spreadsheet",

  "application/vnd.google-apps.presentation": "presentation",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "presentation",
  "application/vnd.ms-powerpoint": "presentation",

  "application/vnd.google-apps.document": "document",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "document",
  "application/msword": "document",
  "text/plain": "document",
  "text/markdown": "document",

  "application/pdf": "pdf",

  "application/vnd.google-apps.form": "form",

  "image/png": "image",
  "image/jpeg": "image",
  "image/gif": "image",
  "image/svg+xml": "image",
  "image/webp": "image",
  "application/vnd.google-apps.drawing": "image",

  "video/mp4": "video",
  "video/quicktime": "video",
  "video/webm": "video",
  "application/vnd.google-apps.video": "video",

  "application/json": "code",
  "text/html": "code",
  "text/css": "code",
  "text/javascript": "code",
  "application/javascript": "code",
  "application/vnd.google-apps.script": "code",
};

function categorizeByMimeType(mimeType: string): DocumentCategory {
  return MIME_TYPE_CATEGORIES[mimeType] || "other";
}

function extractTags(doc: DocumentActivity): string[] {
  const tags: string[] = [];
  const name = doc.name.toLowerCase();

  if (name.includes("budget") || name.includes("finance") || name.includes("revenue"))
    tags.push("finance");
  if (name.includes("meeting") || name.includes("notes") || name.includes("minutes"))
    tags.push("meetings");
  if (name.includes("project") || name.includes("plan") || name.includes("roadmap"))
    tags.push("planning");
  if (name.includes("report") || name.includes("analysis") || name.includes("metric"))
    tags.push("analytics");
  if (name.includes("design") || name.includes("mockup") || name.includes("wireframe"))
    tags.push("design");
  if (name.includes("contract") || name.includes("legal") || name.includes("agreement"))
    tags.push("legal");
  if (name.includes("onboard") || name.includes("training") || name.includes("guide"))
    tags.push("training");
  if (doc.shared) tags.push("shared");
  if (doc.owners && doc.owners.length > 0) tags.push("has-owner");

  return tags;
}

export function categorizeDocument(
  doc: DocumentActivity
): CategorizedDocument {
  return {
    activity: doc,
    category: categorizeByMimeType(doc.mimeType),
    tags: extractTags(doc),
  };
}

export function categorizeDocuments(
  docs: DocumentActivity[]
): CategorizedDocument[] {
  return docs.map(categorizeDocument);
}
