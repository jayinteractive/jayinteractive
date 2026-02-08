import { google, drive_v3 } from "googleapis";
import type { Config } from "../config.js";
import type { DocumentActivity } from "../types.js";

export class GoogleDriveClient {
  private drive: drive_v3.Drive;

  constructor(config: Config) {
    const oauth2Client = new google.auth.OAuth2(
      config.google.clientId,
      config.google.clientSecret
    );

    oauth2Client.setCredentials({
      refresh_token: config.google.refreshToken,
    });

    this.drive = google.drive({ version: "v3", auth: oauth2Client });
  }

  /**
   * Fetch the most recently viewed documents from Google Drive.
   * Uses the `viewedByMeTime` field to determine recency.
   */
  async getRecentlyViewedDocuments(
    maxResults: number = 50
  ): Promise<DocumentActivity[]> {
    const response = await this.drive.files.list({
      q: "viewedByMeTime is not null",
      orderBy: "viewedByMeTime desc",
      pageSize: maxResults,
      fields:
        "files(id,name,mimeType,viewedByMeTime,modifiedTime,owners,shared,webViewLink)",
    });

    const files = response.data.files || [];

    return files.map((file) => ({
      id: file.id || "",
      name: file.name || "Untitled",
      mimeType: file.mimeType || "application/octet-stream",
      viewedByMeTime: file.viewedByMeTime || new Date().toISOString(),
      modifiedTime: file.modifiedTime || undefined,
      owners: file.owners?.map((o) => ({
        displayName: o.displayName || "",
        emailAddress: o.emailAddress || "",
      })),
      shared: file.shared || false,
      webViewLink: file.webViewLink || undefined,
    }));
  }

  /**
   * Fetch documents viewed today (since midnight).
   */
  async getTodaysDocuments(): Promise<DocumentActivity[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const response = await this.drive.files.list({
      q: `viewedByMeTime > '${today.toISOString()}'`,
      orderBy: "viewedByMeTime desc",
      pageSize: 100,
      fields:
        "files(id,name,mimeType,viewedByMeTime,modifiedTime,owners,shared,webViewLink)",
    });

    const files = response.data.files || [];

    return files.map((file) => ({
      id: file.id || "",
      name: file.name || "Untitled",
      mimeType: file.mimeType || "application/octet-stream",
      viewedByMeTime: file.viewedByMeTime || new Date().toISOString(),
      modifiedTime: file.modifiedTime || undefined,
      owners: file.owners?.map((o) => ({
        displayName: o.displayName || "",
        emailAddress: o.emailAddress || "",
      })),
      shared: file.shared || false,
      webViewLink: file.webViewLink || undefined,
    }));
  }

  /**
   * Get the single most recently viewed document.
   */
  async getLastViewedDocument(): Promise<DocumentActivity | null> {
    const docs = await this.getRecentlyViewedDocuments(1);
    return docs[0] || null;
  }
}
