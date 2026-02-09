import dotenv from "dotenv";
import path from "path";

// Load .env.local manually
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const apiKey = process.env.GEMINI_API_KEY;

console.log("--- GEMINI MODEL LIST TEST ---");
console.log("API Key present:", !!apiKey);
if (apiKey) console.log("API Key prefix:", apiKey.substring(0, 5) + "...");

async function listModels() {
    if (!apiKey) {
        console.error("ERROR: No GEMINI_API_KEY found in .env.local");
        return;
    }

    try {
        console.log("Fetching available models via raw REST API...");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);

        if (!response.ok) {
            console.error(`HTTP Error: ${response.status} ${response.statusText}`);
            const text = await response.text();
            console.error(text);
            return;
        }

        const data = await response.json();
        console.log("--- AVAILABLE MODELS ---");
        if (data.models) {
            data.models.forEach(m => {
                console.log(`- ${m.name} (ver: ${m.version})`);
                console.log(`  Methods: ${JSON.stringify(m.supportedGenerationMethods)}`);
            });
        } else {
            console.log("No models found in response:", data);
        }
    } catch (e) {
        console.error("--- TEST FAILED ---");
        console.error(e);
    }
}

listModels();
