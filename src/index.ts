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

// State
const bridgeChannels = new Set<string>();

// ============================================
// Slash Commands
// ============================================

// /bridge [on|off]
app.command('/bridge', async ({ command, ack, say }) => {
    await ack();
    const arg = command.text.trim().toLowerCase();

    if (arg === 'on') {
        bridgeChannels.add(command.channel_id);
        await say(`🌉 *Terra Bridge Activated!* I will now translate Japanese <-> English in this channel.`);
    } else if (arg === 'off') {
        bridgeChannels.delete(command.channel_id);
        await say(`🌉 *Terra Bridge Deactivated.*`);
    } else {
        const status = bridgeChannels.has(command.channel_id) ? 'ON' : 'OFF';
        await say(`Bridge is currently *${status}*. Use \`/bridge on\` or \`/bridge off\` to toggle.`);
    }
});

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
// Message Handler (Bridge)
// ============================================

app.message(async ({ message, say }) => {
    const msg = message as any;

    // Ignore bot messages
    if (msg.bot_id) return;

    // Check if bridge is active in this channel
    if (!bridgeChannels.has(msg.channel)) return;

    // NOISE CONTROL:
    // 1. Ignore short messages (e.g. "ok", "done", "wait")
    if (!msg.text || msg.text.length < 10) return;

    // 2. Ignore code blocks (likely logs or snippets)
    if (msg.text.includes('```')) return;

    try {
        const result = await agent.translate(msg.text);

        // Only post if translated text is significantly different (and not error)
        if (result.translated !== msg.text && !result.translated.includes("[Translation Error]")) {
            const flag = result.targetLang === 'ja' ? '🇯🇵' : '🇺🇸';
            await say({
                text: `[${flag}] ${result.translated}`,
                thread_ts: msg.thread_ts || msg.ts // Always reply in thread (if already in thread use thread_ts, else start new thread with msg.ts)
            });
        }
    } catch (error) {
        console.error('Bridge translation error:', error);
    }
});

// ============================================
// Start App
// ============================================

(async () => {
    await app.start(process.env.PORT || 3000);
    console.log('⚡️ Terra Assistant is running!');
})();
