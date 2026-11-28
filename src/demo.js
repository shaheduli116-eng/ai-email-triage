import "dotenv/config";
import { readFile } from "node:fs/promises";
import { triageEmail } from "./triage.js";

// Triage the sample inbox and print a small report
const emails = JSON.parse(await readFile("./samples/emails.json", "utf8"));

const icons = { urgent: "🔴", high: "🟠", normal: "🟢", low: "⚪" };

for (const email of emails) {
  const r = await triageEmail(email);
  console.log(`\n${icons[r.priority]} [${r.priority.toUpperCase()}] ${email.subject}`);
  console.log(`   Category : ${r.category}  |  Sentiment: ${r.sentiment}`);
  console.log(`   Summary  : ${r.summary}`);
  if (r.action_items.length) {
    console.log(`   To do    : ${r.action_items.join(" • ")}`);
  }
}
