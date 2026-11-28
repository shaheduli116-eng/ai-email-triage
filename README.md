# 📬 AI Email Triage

> A small **Node.js webhook service** that reads incoming emails and uses **Claude AI** to **classify, prioritize, summarize and draft a reply** for each one. Plug it into **n8n, Make or Zapier** to automate any inbox.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Claude](https://img.shields.io/badge/Claude%20AI-D97757?style=for-the-badge&logo=anthropic&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)

---

## 💡 Why

Inboxes mix sales leads, urgent support issues, invoices and spam. Reading and sorting them by hand wastes hours, and urgent emails get buried.

## ⚡ What it does

For every email it returns clean JSON:

```json
{
  "category": "support",
  "priority": "urgent",
  "sentiment": "negative",
  "summary": "Client's invoice workflow stopped this morning and customers are complaining.",
  "action_items": ["Check the invoice workflow logs", "Reply to the client with an ETA"],
  "suggested_reply": "Hi, thanks for letting us know. We're looking into it right now…"
}
```

Categories: `sales_lead` · `support` · `billing` · `partnership` · `spam` · `other`
Priorities: `urgent` · `high` · `normal` · `low`

## 🔄 Typical automation

```text
 Gmail / Outlook ──▶ n8n / Make / Zapier ──▶ POST /triage ──▶ Claude AI
                                                   │
          ┌────────────────────────────────────────┘
          ▼
   🔴 urgent  → Slack alert + Gmail label "Urgent"
   💰 sales   → add to CRM + save draft reply
   🗑️ spam    → archive
```

## 🚀 Quick start

```bash
git clone https://github.com/shaheduli116-eng/ai-email-triage.git
cd ai-email-triage
npm install
cp .env.example .env     # add your Anthropic API key
npm run demo             # triage the sample inbox in samples/emails.json
npm start                # start the webhook on http://localhost:3000
```

Test the webhook:

```bash
curl -X POST http://localhost:3000/triage \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: YOUR_SECRET" \
  -d '{"from":"client@acme.example","subject":"Invoices not sending","body":"None of our invoices went out today!"}'
```

## 🧠 Under the hood

- **Structured outputs** (`output_config.format` with a JSON schema): Claude's answer always matches the schema, so automations never break on messy text.
- **Low effort** for fast, cheap classification.
- Automatic **model fallbacks** if a request is declined, and refusals are checked explicitly.
- Typed SDK errors (rate limits vs. API errors) map to proper HTTP status codes, so n8n / Make can retry correctly.
- Shared-secret header (`x-webhook-secret`) protects the endpoint.

## 📁 Project structure

```text
src/
  triage.js   → Claude call + JSON schema
  server.js   → Express webhook (POST /triage, GET /health)
  demo.js     → runs the sample inbox from the terminal
samples/
  emails.json → example emails
```

---

Built by **[Shahedul Islam](https://github.com/shaheduli116-eng)**, AI Automation Builder 🤖
