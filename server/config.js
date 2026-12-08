// Reads the settings from the .env file (see .env.example).

import "dotenv/config";
import crypto from "node:crypto";

const secretFromEnv = process.env.JWT_SECRET || "";
export const jwtSecretIsRandom = secretFromEnv.length < 16;

// Removes spaces, quotes and brackets that are pasted around a value by mistake
const clean = (value) => String(value || "").trim().replace(/^["'(\s]+|["')\s]+$/g, "");

export const config = {
  port: Number(process.env.PORT) || 5000,
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    name: process.env.DB_NAME || "bd_travel_guide",
    // Online databases (TiDB Cloud, Aiven ...) need a secure connection: DB_SSL=true
    ssl: String(process.env.DB_SSL || "").toLowerCase() === "true",
  },
  // Websites (besides localhost) that may call this API, comma separated.
  // Example:  FRONTEND_URL=https://my-site.netlify.app
  allowedOrigins: String(process.env.FRONTEND_URL || "")
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean),
  // If no secret is given, make a random one (safe, but tokens end on restart)
  jwtSecret: jwtSecretIsRandom
    ? crypto.randomBytes(32).toString("hex")
    : secretFromEnv,
  // AI chatbot. Leave the key empty to use the keyword chatbot.
  // Works with OpenAI (paid) or FREE services (Google Gemini, Groq, OpenRouter).
  // The old names OPENAI_API_KEY / OPENAI_MODEL still work.
  openai: {
    apiKey: clean(process.env.AI_API_KEY || process.env.OPENAI_API_KEY),
    model: clean(process.env.AI_MODEL || process.env.OPENAI_MODEL) || "gpt-4o-mini",
    baseUrl: clean(process.env.AI_BASE_URL) || "https://api.openai.com/v1",
    dailyLimit: Number(process.env.AI_DAILY_LIMIT) || 500,
  },
  // Optional BACKUP AI (used when the first one is busy or out of free limit)
  openaiBackup: {
    apiKey: clean(process.env.AI2_API_KEY),
    model: clean(process.env.AI2_MODEL) || "gpt-4o-mini",
    baseUrl: clean(process.env.AI2_BASE_URL) || "https://api.openai.com/v1",
  },
  // Email to the owner when a visitor sends a contact message (Resend service).
  // Leave RESEND_API_KEY empty to switch it off (messages are still saved).
  mail: {
    apiKey: clean(process.env.RESEND_API_KEY),
    to: clean(process.env.CONTACT_TO_EMAIL),
    from: clean(process.env.MAIL_FROM) || "Bangladesh Travel Guide <onboarding@resend.dev>",
    dailyLimit: Number(process.env.MAIL_DAILY_LIMIT) || 50,
  },
  tokenHours: 2,
  admin: {
    username: (process.env.ADMIN_USERNAME || "admin").trim(),
    password: process.env.ADMIN_PASSWORD || "",
  },
};
