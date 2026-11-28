import Anthropic from "@anthropic-ai/sdk";

// Reads ANTHROPIC_API_KEY from the environment
const client = new Anthropic();
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

export const CATEGORIES = [
  "sales_lead",
  "support",
  "billing",
  "partnership",
  "spam",
  "other",
];

// JSON schema Claude's answer must follow (structured outputs)
const TRIAGE_SCHEMA = {
  type: "object",
  properties: {
    category: { type: "string", enum: CATEGORIES },
    priority: { type: "string", enum: ["urgent", "high", "normal", "low"] },
    sentiment: { type: "string", enum: ["positive", "neutral", "negative"] },
    summary: { type: "string", description: "One-sentence summary" },
    action_items: { type: "array", items: { type: "string" } },
    suggested_reply: {
      type: "string",
      description: "Polite draft reply, empty string for spam",
    },
  },
  required: [
    "category",
    "priority",
    "sentiment",
    "summary",
    "action_items",
    "suggested_reply",
  ],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `You triage incoming business emails for a small company.
Classify each email, judge how urgent it is, summarize it in one sentence,
list concrete action items, and draft a short, professional reply in the
sender's language. Mark obvious marketing blasts and scams as spam.`;

/**
 * Triage one email with Claude.
 * @param {{from: string, subject: string, body: string}} email
 */
export async function triageEmail(email) {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `From: ${email.from}\nSubject: ${email.subject}\n\n${email.body}`,
      },
    ],
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema: TRIAGE_SCHEMA },
    },
    // If a request is declined, the API retries it on a fallback model
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  if (response.stop_reason === "refusal") {
    throw new Error("Claude declined to process this email");
  }

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  return JSON.parse(text);
}
