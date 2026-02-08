# Daily Document Tracker

A sub-agent that runs daily to analyze your Google Drive reading patterns and suggest where you should spend more or less time.

## How it works

1. **Fetches** your recently viewed Google Drive documents via the Drive API
2. **Categorizes** each document (spreadsheet, presentation, document, PDF, etc.) and extracts tags from names
3. **Stores** a daily snapshot in a local JSON memory file
4. **Analyzes** reading patterns over a configurable window (default 30 days) — tracking trends, averages, and top documents per category
5. **Generates suggestions** about where to spend more or less time based on allocation shifts and trend direction
6. **Synthesizes** a human-friendly daily briefing using Claude

## Setup

### 1. Google Drive API credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create an OAuth 2.0 client (Desktop app type)
3. Enable the Google Drive API
4. Generate a refresh token using the OAuth playground or a local auth flow

### 2. Environment variables

```bash
cp .env.example .env
# Fill in your credentials
```

### 3. Install and run

```bash
npm install
npm run daily
```

### Running on a schedule

Use cron, launchd, or any scheduler:

```bash
# crontab example: run at 9pm daily
0 21 * * * cd /path/to/daily-document-tracker && npm run daily
```

## Development

```bash
npm test          # run tests
npm run test:watch # watch mode
npm run dev       # run with file watching
```

## Project structure

```
src/
  gdrive/        # Google Drive API client and document categorization
  memory/        # Persistent storage and pattern analysis
  suggestions/   # Time-allocation suggestion engine
  agent/         # Daily runner that orchestrates everything + Claude summary
  types.ts       # Shared type definitions
  config.ts      # Environment configuration
```
