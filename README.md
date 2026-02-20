# Terra Assistant

AI-powered Slack Bot for bridging Japanese-English communication and thread summarization.
Built with Slack Bolt and Google Gemini 1.5 Flash.

## Setup

1.  **Clone/Move this folder** to a new repository.
    ```bash
    git init
    git add .
    git commit -m "Initial commit"
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Copy `.env.example` to `.env` and fill in:
    -   `SLACK_BOT_TOKEN`: From Slack Developer Portal (OAuth & Permissions).
    -   `SLACK_APP_TOKEN`: From Slack Developer Portal (Basic Information > App-Level Tokens).
    -   `GEMINI_API_KEY`: From Google AI Studio.

4.  **Run Locally**
    ```bash
    npm run dev
    ```

5.  **Build for Production**
    ```bash
    npm run build
    npm start
    ```

## Features

### @Mention Translation (Primary)
-   Mention the bot and ask for translation directly.
-   Example: `@Terra Assistant tolong translate ini: 施工会社より...`
-   Bot replies in thread with translated output (🇯🇵/🇺🇸).

### 🔄 Instant Translation (Slash Command)
-   Command: `/translate <text>`
-   Usage: Quick manual translation when needed.

### 📝 Thread Summarization
-   Command: `/summarize` (in a thread)
-   Usage: Bot reads the thread history and posts a summary including Decisions and Action Items in English (clarifying business intent).

## Tech Stack
-   Node.js & TypeScript
-   @slack/bolt (Socket Mode)
-   Google Gemini 1.5 Flash (via @google/generative-ai)

## Mac Mini Migration
-   Use the runbook: `docs/MAC_MINI_MIGRATION.md`
