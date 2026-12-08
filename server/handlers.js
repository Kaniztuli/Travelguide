// Route handlers: the functions that answer each API request.
// "store" talks to the database, "config" holds the settings.

import { verifyPassword, signToken, verifyToken } from "./auth.js";
import { validateDestination, validateMessage } from "./validation.js";
import { getReply } from "./chatbotLogic.js";
import { askAi, isAiEnabled, cleanHistory, createAiLimiter } from "./ai.js";
import { sendContactEmail, isMailEnabled, createWindowLimiter } from "./mailer.js";

// Used to waste the same time when a username does not exist (hides which part was wrong)
const DUMMY_HASH = "scrypt$" + "00".repeat(16) + "$" + "00".repeat(64);

// Login protection: 5 wrong tries lock login for 5 minutes
const MAX_FAILS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const LOCK_MS = 5 * 60 * 1000;

export function createHandlers({ store, config, ask = askAi, sendMail = sendContactEmail }) {
  const failures = new Map();
  const aiAllowed = createAiLimiter({ perMinute: 10, perDay: config.openai.dailyLimit });
  // Contact form protection: 5 messages per visitor in 10 minutes
  const contactAllowed = createWindowLimiter(5, 10 * 60 * 1000);
  // Email protection: at most MAIL_DAILY_LIMIT emails a day for the whole website
  const mailLimit = (config.mail && config.mail.dailyLimit) || 50;
  let mailDay = new Date().toDateString();
  let mailCount = 0;

  // Wraps a handler so any unexpected error becomes a clean 500 answer
  const safe = (fn) => async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      console.error("Server error:", error.message);
      if (!res.headersSent) {
        res.status(500).json({
          error: "Something went wrong on the server. Is MySQL running and set up?",
        });
      }
    }
  };

  // Parses ids from the web address, like /api/destinations/4
  const parseId = (value) => {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
  };

  // ---------- Middleware: only logged-in admins may continue ----------
  function requireAdmin(req, res, next) {
    const header = req.headers && req.headers.authorization
      ? String(req.headers.authorization)
      : "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    const payload = verifyToken(token, config.jwtSecret);

    if (!payload || payload.role !== "admin") {
      return res.status(401).json({ error: "Please log in as admin." });
    }
    req.admin = payload;
    next();
  }

  return {
    requireAdmin,

    // GET /api/health
    health: safe(async (req, res) => {
      const connected = await store.ping();
      res.json({
        status: "ok",
        database: connected ? "connected" : "not connected",
      });
    }),

    // ---------- Public: destinations ----------
    // GET /api/destinations  or  /api/destinations?search=syl
    listDestinations: safe(async (req, res) => {
      const search = typeof req.query.search === "string" ? req.query.search : "";
      res.json(await store.listDestinations(search));
    }),

    // GET /api/destinations/4
    getDestination: safe(async (req, res) => {
      const id = parseId(req.params.id);
      const destination = id ? await store.getDestination(id) : null;
      if (!destination) {
        return res.status(404).json({ error: "Destination not found" });
      }
      res.json(destination);
    }),

    // ---------- Public: chatbot ----------
    // POST /api/chat  { "message": "Best time for Sylhet", "history": [ ... ] }
    // Uses the OpenAI AI when OPENAI_API_KEY is set. Otherwise (or if the AI
    // fails) it uses the simple keyword chatbot, so the chat always answers.
    chat: safe(async (req, res) => {
      const message =
        req.body && typeof req.body.message === "string" ? req.body.message.trim() : "";

      if (!message) {
        return res.status(400).json({ error: "Please send a message." });
      }
      if (message.length > 300) {
        return res
          .status(400)
          .json({ error: "Message is too long (maximum 300 characters)." });
      }

      const list = await store.listDestinations();

      // Main AI first, then the backup AI (both optional)
      const providers = [config.openai, config.openaiBackup].filter(isAiEnabled);

      if (providers.length > 0) {
        const permission = aiAllowed(req.ip);
        if (!permission.ok) {
          return res.status(429).json({
            error:
              permission.reason === "daily"
                ? "The AI assistant has reached its daily limit. Please try again tomorrow."
                : "You are asking too fast. Please wait a minute and try again.",
          });
        }

        for (const provider of providers) {
          try {
            const reply = await ask({
              openai: provider,
              message,
              history: cleanHistory(req.body.history),
              list,
            });
            return res.json({ reply, source: "ai" });
          } catch (error) {
            console.error("AI chatbot problem:", error.message);
            // Try the next AI, or the keyword chatbot below
          }
        }
      }

      res.json({ reply: getReply(message, list), source: "keyword" });
    }),

    // ---------- Public: contact form ----------
    // POST /api/messages  { name, email, message }
    createMessage: safe(async (req, res) => {
      if (!contactAllowed(req.ip || "unknown")) {
        return res.status(429).json({
          error: "You sent several messages in a short time. Please wait a few minutes and try again.",
        });
      }

      const { errors, value } = validateMessage(req.body);
      if (errors.length) {
        return res.status(400).json({ error: errors.join(" ") });
      }

      // 1. Save the message in the database (this always happens)
      await store.createMessage(value);

      // 2. Send an email to the owner (a problem here never breaks the form)
      if (isMailEnabled(config.mail)) {
        const today = new Date().toDateString();
        if (today !== mailDay) {
          mailDay = today;
          mailCount = 0;
        }

        if (mailCount < mailLimit) {
          mailCount += 1;
          sendMail({ mail: config.mail, message: value }).catch((error) => {
            console.error("Contact email problem:", error.message);
          });
        } else {
          console.error("Contact email skipped: the daily email limit was reached.");
        }
      }

      res.status(201).json({ ok: true });
    }),

    // ---------- Admin login ----------
    // POST /api/admin/login  { username, password }
    login: safe(async (req, res) => {
      const key = req.ip || "unknown";
      const now = Date.now();
      const record = failures.get(key);

      if (record && record.lockedUntil > now) {
        return res.status(429).json({
          error: "Too many wrong attempts. Please wait a few minutes and try again.",
        });
      }

      const username =
        req.body && typeof req.body.username === "string" ? req.body.username.trim() : "";
      const password =
        req.body && typeof req.body.password === "string" ? req.body.password : "";

      if (!username || !password) {
        return res.status(400).json({ error: "Please enter username and password." });
      }

      const admin = await store.findAdminByUsername(username);
      const passwordOk = await verifyPassword(
        password,
        admin ? admin.passwordHash : DUMMY_HASH
      );

      if (!admin || !passwordOk) {
        const fresh = !record || now - record.first > WINDOW_MS;
        const next = fresh
          ? { count: 1, first: now, lockedUntil: 0 }
          : { ...record, count: record.count + 1 };
        if (next.count >= MAX_FAILS) {
          next.lockedUntil = now + LOCK_MS;
          next.count = 0;
          next.first = now;
        }
        failures.set(key, next);
        return res.status(401).json({ error: "Wrong username or password." });
      }

      failures.delete(key);
      const token = signToken(
        { sub: admin.id, username: admin.username, role: "admin" },
        config.jwtSecret,
        config.tokenHours * 3600
      );
      res.json({ token, username: admin.username });
    }),

    // ---------- Admin only: manage destinations ----------
    // POST /api/destinations
    createDestination: safe(async (req, res) => {
      const { errors, value } = validateDestination(req.body);
      if (errors.length) {
        return res.status(400).json({ error: errors.join(" ") });
      }
      res.status(201).json(await store.createDestination(value));
    }),

    // PUT /api/destinations/4
    updateDestination: safe(async (req, res) => {
      const id = parseId(req.params.id);
      if (!id || !(await store.getDestination(id))) {
        return res.status(404).json({ error: "Destination not found" });
      }
      const { errors, value } = validateDestination(req.body);
      if (errors.length) {
        return res.status(400).json({ error: errors.join(" ") });
      }
      res.json(await store.updateDestination(id, value));
    }),

    // DELETE /api/destinations/4
    deleteDestination: safe(async (req, res) => {
      const id = parseId(req.params.id);
      if (!id || !(await store.getDestination(id))) {
        return res.status(404).json({ error: "Destination not found" });
      }
      await store.deleteDestination(id);
      res.json({ ok: true });
    }),

    // ---------- Admin only: contact messages ----------
    // GET /api/admin/messages
    listMessages: safe(async (req, res) => {
      res.json(await store.listMessages());
    }),

    // DELETE /api/admin/messages/3
    deleteMessage: safe(async (req, res) => {
      const id = parseId(req.params.id);
      if (!id || !(await store.deleteMessage(id))) {
        return res.status(404).json({ error: "Message not found" });
      }
      res.json({ ok: true });
    }),
  };
}
