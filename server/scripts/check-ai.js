
// check-ai.js: tests your AI settings (server/.env) with one tiny question.
// Run:   npm run check-ai
// It tells you if the key, the service address and the model name are correct.

import { config } from "../config.js";
import { askAi, isAiEnabled, listModels } from "../ai.js";

const providers = [
  { title: "Main AI", openai: config.openai },
  { title: "Backup AI", openai: config.openaiBackup },
].filter((item) => isAiEnabled(item.openai));

if (providers.length === 0) {
  console.log("No AI key found in server/.env.");
  console.log("Add these 3 lines (free Groq key from https://console.groq.com/keys):");
  console.log("  AI_API_KEY=your-key");
  console.log("  AI_BASE_URL=https://api.groq.com/openai/v1");
  console.log("  AI_MODEL=llama-3.3-70b-versatile");
  console.log("The website still works without AI (basic chatbot).");
  process.exit(0);
}

let allGood = true;

for (const { title, openai } of providers) {
  console.log(`\n${title}: ${openai.baseUrl}  model: ${openai.model}`);
  try {
    const reply = await askAi({
      openai,
      message: "Say hello in one short sentence.",
      list: [],
    });
    console.log(`  OK. The AI answered: ${reply}`);
  } catch (error) {
    allGood = false;
    console.log(`  PROBLEM: ${error.message}`);
    try {
      const models = await listModels({ openai });
      if (models.length > 0) {
        console.log("  Model names this service offers (copy one into AI_MODEL):");
        console.log("   " + models.slice(0, 25).join(", "));
      }
    } catch {
      // The list is only a help
    }
  }
}

console.log(allGood ? "\nAll good. Start the server with: npm start" : "\nFix the PROBLEM above, then run npm run check-ai again.");
