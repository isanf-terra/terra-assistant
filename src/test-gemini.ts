import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
dotenv.config();

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('❌ No GEMINI_API_KEY found in .env');
        process.exit(1);
    }

    console.log(`🔑 Using API Key: ${apiKey.substring(0, 5)}...`);
    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        console.log('Attempting to generate content with gemini-1.5-flash...');
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent('Hello');
        console.log('✅ gemini-1.5-flash works! Response:', result.response.text());

    } catch (error: any) {
        console.error('❌ Error:', error.message);
    }
}

listModels();
