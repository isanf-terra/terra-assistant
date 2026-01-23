import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
dotenv.config();

// Default to Gemini Pro, or use env var
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-pro';

export interface TranslationResult {
    original: string;
    translated: string;
    sourceLang: 'ja' | 'en';
    targetLang: 'ja' | 'en';
}

export class TerraAgent {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor(modelName?: string) {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.warn('[TerraAgent] GEMINI_API_KEY is missing. AI features will fail.');
        }
        this.genAI = new GoogleGenerativeAI(apiKey || '');

        // Use provided model, or env var, or valid default
        const targetModel = modelName || process.env.GEMINI_MODEL || 'gemini-2.0-flash';
        this.model = this.genAI.getGenerativeModel({ model: targetModel });
    }

    /**
     * Translates text between Japanese and English.
     */
    async translate(text: string): Promise<TranslationResult> {
        const prompt = `
        You are a professional translator bridging the gap between Japanese Business Stakeholders and International Developers.
        
        TASK: Translate the following text.
        
        RULES:
        1. If text is distinctively Japanese, translate to English.
        2. If text is distinctively English, translate to Japanese.
        3. Preserve technical terms (e.g., API, PR, deploy, build).
        4. Maintain the tone (Polite Business Japanese <-> Professional English).
        5. Output ONLY the valid JSON format below.

        TEXT TO TRANSLATE:
        "${text}"

        OUTPUT FORMAT (JSON ONLY):
        {
            "original": "${text}",
            "translated": "...",
            "sourceLang": "ja|en",
            "targetLang": "en|ja"
        }
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const textOutput = response.text();

            // Clean markdown json blocks if present
            const cleanJson = textOutput.replace(/```json/g, '').replace(/```/g, '').trim();

            return JSON.parse(cleanJson) as TranslationResult;
        } catch (error) {
            console.error('[TerraAgent] Translation Error:', error);
            return {
                original: text,
                translated: "[Translation Error] please check logs.",
                sourceLang: 'en',
                targetLang: 'ja'
            };
        }
    }

    /**
     * Summarizes a thread of conversation.
     * Output: Bilingual Markdown (JP for Business, EN for Devs).
     */
    async summarize(messages: Array<{ user: string, text: string }>): Promise<string> {
        const conversationText = messages.map(m => `${m.user}: ${m.text}`).join('\n');

        const prompt = `
        You are an intelligent project manager assistant named "Terra Assistant".
        
        TASK: Summarize the conversation between Business (Japanese/English) and Developers (English).
        
        CONVERSATION:
        ${conversationText}

        INSTRUCTIONS:
        1. Analyze the issue, actions taken, and final result.
        2. Output a Bilingual Report in Markdown format exactly as shown below.
        
        OUTPUT FORMAT:
        
        ## 📝 Incident / Thread Summary

        ### 🇯🇵 ビジネス向け (Business Context)
        *   **課題 (Issue):** [Brief description in Japanese]
        *   **対応 (Action):** [What was done in Japanese]
        *   **結果 (Result):** [Final status in Japanese]

        ### 🇺🇸 For Developers (Technical Context)
        *   **Root Cause:** [Technical explanation in English]
        *   **Decisions:** [Any agreements made]
        *   **Action Items:** [Who needs to do what]
        *   **Status:** [Resolved / Pending / Monitoring]
        `;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('[TerraAgent] Summarize Error:', error);
            return "❌ Failed to generate summary. Please try again.";
        }
    }
}

export const agent = new TerraAgent();
