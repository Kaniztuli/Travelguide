// Starts the server.   Run it with:  npm start   (inside the "server" folder)

import { config, jwtSecretIsRandom } from "./config.js";
import { createPool, createStore } from "./db.js";
import { createHandlers } from "./handlers.js";
import { createApp } from "./app.js";
import { isAiEnabled } from "./ai.js";
import { isMailEnabled, maskEmail } from "./mailer.js";

const pool = await createPool(config.db);
const store = createStore(pool);
const app = createApp(createHandlers({ store, config }), config.allowedOrigins);

app.listen(config.port, async () => {
  console.log(`Server is running at http://localhost:${config.port}`);
  console.log(`Health check:        http://localhost:${config.port}/api/health`);

  if (isAiEnabled(config.openai)) {
    let host = config.openai.baseUrl;
    try {
      host = new URL(config.openai.baseUrl).host;
    } catch {
      // Show the text as it is
    }
    console.log(`AI chatbot: ON  (service: ${host}, model: ${config.openai.model})`);
    if (isAiEnabled(config.openaiBackup)) console.log("AI backup:  ON  (used if the first AI fails)");
  } else {
    console.log("AI chatbot: OFF (no AI_API_KEY in server/.env) - the keyword chatbot is used.");
  }

  if (isMailEnabled(config.mail)) {
    console.log(`Email notifications: ON  (new contact messages go to ${maskEmail(config.mail.to)})`);
  } else {
    console.log("Email notifications: OFF (no RESEND_API_KEY / CONTACT_TO_EMAIL in server/.env) - messages are only saved.");
  }

  if (jwtSecretIsRandom) {
    console.log("Note: JWT_SECRET is empty, so a random one is used (you must log in again after a restart).");
  }

  if (await store.ping()) {
    console.log(`MySQL: connected to database "${config.db.name}"`);
  } else {
    console.log("MySQL: NOT connected.");
    console.log("  1) Start MySQL in the XAMPP Control Panel");
    console.log("  2) Run once:  npm run setup");
    console.log("  3) Check the DB_ settings in server/.env");
    console.log("The website still works with its local backup data meanwhile.");
  }
});
