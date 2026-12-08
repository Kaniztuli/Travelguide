// Builds the Express app: which address calls which handler.

import express from "express";
import cors from "cors";

export function createApp(h, allowedOrigins = []) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // online hosts put a proxy in front (needed for the real visitor IP)

  // Only localhost and the websites listed in FRONTEND_URL may call the API
  app.use(
    cors({
      origin(origin, callback) {
        const allowed =
          !origin ||
          /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
          allowedOrigins.includes(origin);
        callback(allowed ? null : new Error("Not allowed by CORS"), allowed);
      },
    })
  );

  // Lets the server read JSON sent by the website (small size limit)
  app.use(express.json({ limit: "20kb" }));

  // ----- Public routes -----
  app.get("/api/health", h.health);
  app.get("/api/destinations", h.listDestinations);
  app.get("/api/destinations/:id", h.getDestination);
  app.post("/api/chat", h.chat);
  app.post("/api/messages", h.createMessage);
  app.post("/api/admin/login", h.login);

  // ----- Admin routes (a valid login token is required) -----
  app.post("/api/destinations", h.requireAdmin, h.createDestination);
  app.put("/api/destinations/:id", h.requireAdmin, h.updateDestination);
  app.delete("/api/destinations/:id", h.requireAdmin, h.deleteDestination);
  app.get("/api/admin/messages", h.requireAdmin, h.listMessages);
  app.delete("/api/admin/messages/:id", h.requireAdmin, h.deleteMessage);

  // Unknown address
  app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Errors (for example broken JSON)
  app.use((error, req, res, next) => {
    if (error && error.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON." });
    }
    if (error && error.message === "Not allowed by CORS") {
      return res.status(403).json({ error: "Not allowed." });
    }
    console.error("Server error:", error && error.message);
    res.status(500).json({ error: "Something went wrong on the server." });
  });

  return app;
}
