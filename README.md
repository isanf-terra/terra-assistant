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

### 🌉 Bridge Mode (Auto-Translation)
-   **Turn On**: `/bridge on`
-   **Turn Off**: `/bridge off`
-   **Usage**: Once on, any message in the channel is auto-translated (JA <-> EN) and reposted by the bot with a flag (🇯🇵/🇺🇸).

### 🔄 Instant Translation
-   Command: `/translate <text>`
-   Usage: Quickly translate any text without enabling bridge mode.

### 📝 Thread Summarization
-   Command: `/summarize` (in a thread)
-   Usage: Bot reads the thread history and posts a summary including Decisions and Action Items in English (clarifying business intent).

## Tech Stack
-   Node.js & TypeScript
-   @slack/bolt (Socket Mode)
-   Google Gemini 1.5 Flash (via @google/generative-ai)
