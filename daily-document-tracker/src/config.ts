import { resolve } from "path";

export interface Config {
  google: {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
  };
  anthropicApiKey: string;
  memoryPath: string;
  analysisWindowDays: number;
}

export function loadConfig(): Config {
  const required = (key: string): string => {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
  };

  return {
    google: {
      clientId: required("GOOGLE_CLIENT_ID"),
      clientSecret: required("GOOGLE_CLIENT_SECRET"),
      refreshToken: required("GOOGLE_REFRESH_TOKEN"),
    },
    anthropicApiKey: required("ANTHROPIC_API_KEY"),
    memoryPath: resolve(
      process.env.MEMORY_PATH || "./data/memory.json"
    ),
    analysisWindowDays: parseInt(
      process.env.ANALYSIS_WINDOW_DAYS || "30",
      10
    ),
  };
}
