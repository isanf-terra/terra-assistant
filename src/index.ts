import { App } from '@slack/bolt';
import * as dotenv from 'dotenv';
import { agent } from './agent';

dotenv.config();

// Initialize Slack Bolt App (Socket Mode)
const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    signingSecret: process.env.SLACK_SIGNING_SECRET,
    socketMode: true,
});

function extractTranslateInput(rawText: string): string {
    const withoutMentions = rawText.replace(/<@[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const withoutPrefix = withoutMentions.replace(
        /^(tolong\s+)?(please\s+)?(translate|terjemahkan)(\s+(this|ini))?\s*:?\s*/i,
        ''
    ).trim();

    return withoutPrefix || withoutMentions;
}

// ============================================
// Slash Commands
// ============================================

// /translate <text>
app.command('/translate', async ({ command, ack, say }) => {
    await ack();
    if (!command.text) {
        await say(`Usage: \`/translate <text>\``);
        return;
    }

    // Temporary loading message (optional, might require chat.postMessage for thread support)
    // await say(`🔄 Translating...`);

    const result = await agent.translate(command.text);
    const flag = result.targetLang === 'ja' ? '🇯🇵' : '🇺🇸';
    await say(`[${flag}] ${result.translated}`);
});

// /summarize
app.command('/summarize', async ({ command, ack, say, client }) => {
    await ack();
    if (!command.thread_ts) {
        await say(`❌ Please usage this command inside a thread.`);
        return;
    }

    await say({ text: `📝 Reading thread and summarizing...`, thread_ts: command.thread_ts });

    try {
        const history = await client.conversations.replies({
            channel: command.channel_id,
            ts: command.thread_ts
        });

        if (!history.messages) {
            await say({ text: `❌ Could not fetch thread messages.`, thread_ts: command.thread_ts });
            return;
        }

        const messages = history.messages.map((m: any) => ({
            user: m.user || 'Unknown',
            text: m.text || ''
        }));

        const summary = await agent.summarize(messages);
        await say({ text: summary, thread_ts: command.thread_ts });

    } catch (error: any) {
        console.error('Summarize error:', error);
        await say({ text: `❌ Error: ${error.message}`, thread_ts: command.thread_ts });
    }
});

// ============================================
// Mention Handler (Translate on demand)
// ============================================

app.event('app_mention', async ({ event, say }) => {
    const mention = event as any;
    if (mention.bot_id) {
        return;
    }

    const threadTs = mention.thread_ts || mention.ts;
    const input = extractTranslateInput(mention.text || '');
    if (!input) {
        await say({
            text: 'Please mention me with text to translate. Example: `@Terra Assistant tolong translate ini: 施工会社より...`',
            thread_ts: threadTs
        });
        return;
    }

    try {
        const result = await agent.translate(input);
        const flag = result.targetLang === 'ja' ? '🇯🇵' : '🇺🇸';
        await say({
            text: `[${flag}] ${result.translated}`,
            thread_ts: threadTs
        });
    } catch (error: any) {
        console.error('Mention translation error:', error);
        await say({
            text: `❌ Translation failed: ${error.message || 'unknown error'}`,
            thread_ts: threadTs
        });
    }
});

// ============================================
// Start App
// ============================================

(async () => {
    await app.start(process.env.PORT || 3000);
    console.log('⚡️ Terra Assistant is running!');
})();
