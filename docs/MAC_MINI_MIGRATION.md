# Terra Assistant Migration to Mac mini

## Goal
Move Terra Assistant runtime from current machine to a dedicated Mac mini with minimal downtime.

## 1. Pre-Migration Checklist

1. Confirm Slack app tokens are valid and stored securely:
- `SLACK_BOT_TOKEN`
- `SLACK_APP_TOKEN`
- `SLACK_SIGNING_SECRET`

2. Confirm Gemini token:
- `GEMINI_API_KEY`

3. Prepare repository access on Mac mini (SSH key / Git credentials).

## 2. Mac mini Setup

1. Install runtime dependencies:
```bash
brew install node
node -v
npm -v
```

2. Clone repository and install dependencies:
```bash
git clone <repo-url>
cd Agnostic-MCP/modules/terra-assistant
npm install
```

3. Create env file:
```bash
cp .env.example .env
```

Fill all required values in `.env`.

## 3. Validation Before Cutover

1. Build:
```bash
npm run build
```

2. Start locally:
```bash
npm run dev
```

3. In Slack:
- Test mention-based translation: `@Terra Assistant tolong translate ini: ...`
- Test slash command: `/translate <text>`
- Test summary command in thread: `/summarize`

## 4. Cutover

1. Stop old runtime.
2. Start service on Mac mini.
3. Re-test all 3 functions above.

## 5. Recommended Production Run (PM2)

```bash
npm install -g pm2
pm2 start dist/index.js --name terra-assistant
pm2 save
pm2 startup
```

## 6. Rollback Plan

1. Keep old host ready until Mac mini passes validation.
2. If failure occurs, stop Mac mini process and restart old host process.

