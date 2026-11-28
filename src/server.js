import "dotenv/config";
import express from "express";
import Anthropic from "@anthropic-ai/sdk";
import { triageEmail } from "./triage.js";

const app = express();
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

// Simple shared-secret check so only your n8n / Make / Zapier can call it
app.use("/triage", (req, res, next) => {
  if (WEBHOOK_SECRET && req.get("x-webhook-secret") !== WEBHOOK_SECRET) {
    return res.status(401).json({ error: "unauthorized" });
  }
  next();
});

app.get("/health", (_req, res) => res.json({ ok: true }));

// POST /triage  { from, subject, body }
app.post("/triage", async (req, res) => {
  const { from = "", subject = "", body = "" } = req.body || {};
  if (!body.trim()) {
    return res.status(400).json({ error: "email body is required" });
  }

  try {
    const result = await triageEmail({ from, subject, body });
    res.json({ from, subject, ...result });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "rate limited, retry shortly" });
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Claude API error:", err.status, err.message);
      return res.status(502).json({ error: "AI service error" });
    }
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`📬 AI Email Triage running on http://localhost:${PORT}`);
});
