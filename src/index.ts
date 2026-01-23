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

// Cache for user titles (TTL: 1 hour)
interface CachedUser {
    title: string;
    timestamp: number;
}
const userTitleCache = new Map<string, CachedUser>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

/**
 * Checks if a user is a CS user based on their Slack profile title.
 * Caches the result to avoid simple API rate limits.
 */
async function isCSUser(userId: string, client: any): Promise<boolean> {
    const now = Date.now();
    const cached = userTitleCache.get(userId);

    // Return cached value if valid
    if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
        return cached.title.toLowerCase().includes('cs');
    }

    try {
        // Fetch user info from Slack
        const userInfo = await client.users.info({ user: userId });
        const userTitle = userInfo.user?.profile?.title || "";

        // Update cache
        userTitleCache.set(userId, {
            title: userTitle,
            timestamp: now
        });

        return userTitle.toLowerCase().includes('cs');
    } catch (error) {
        console.error(`Error fetching user info for ${userId}:`, error);
        // Default to false on error to be safe (or true if we want to default allow, but req says restrict)
        return false;
    }
}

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
    console.log(`[DEBUG] Received message in channel ${msg.channel} from ${msg.user}: "${msg.text?.substring(0, 20)}..."`);

    // Ignore bot messages
    if (msg.bot_id) {
        console.log(`[DEBUG] Ignoring bot message`);
        return;
    }

    // Check if bridge is active in this channel
    if (!bridgeChannels.has(msg.channel)) {
        console.log(`[DEBUG] Bridge not active for channel ${msg.channel}. Active channels: ${Array.from(bridgeChannels).join(', ')}`);
        return;
    }

    // Check if user is a CS user
    const isCS = await isCSUser(msg.user, app.client);
    if (!isCS) {
        // Get the title for logging purposes (might check cache again or just log 'non-cs')
        const cached = userTitleCache.get(msg.user);
        console.log(`Skipping translation for user ${msg.user} - title: ${cached?.title || 'Unknown'}`);
        return;
    }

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
