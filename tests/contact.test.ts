import { profile, getFeaturedChatById } from "../src/data/index.ts";
import { generateGroundedResponse } from "../src/lib/rag/groundedResponder.ts";

console.log("=== Running Contact Details Tests ===");

const expected = [
  "azeemahmadd9@gmail.com",
  "+92 311 4454017",
  "https://www.linkedin.com/in/azeemahmadd/",
  "https://github.com/code-azeemahmad",
  "https://x.com/azeemnadeemy",
  "https://www.instagram.com/azeemahmad.me/",
  "https://www.youtube.com/@AzeemAhmad-v7o",
];

const contactChat = getFeaturedChatById("contact")?.messages[1].content ?? "";
const answers: [source: string, content: string][] = [
  ["Contact topic", contactChat],
  ...[
    "How can I contact or email Azeem?",
    "What is his phone number?",
    "Is he on Instagram or YouTube?",
    "What are his social media links?",
  ].map((query): [string, string] => [`"${query}"`, generateGroundedResponse(query).content]),
];

const failures: string[] = [];
for (const [source, content] of answers) {
  const missing = expected.filter((detail) => !content.includes(detail));
  const passed = missing.length === 0 && !content.includes("[PLACEHOLDER");
  console.log(`${passed ? "✓ PASS" : "✗ FAIL"}: ${source} gives every contact detail`);
  if (!passed) failures.push(`${source} (missing: ${missing.join(", ") || "none"})`);
}
if (JSON.stringify(profile).includes("[PLACEHOLDER")) failures.push("Profile contains placeholder text");

if (failures.length > 0) {
  console.error(`✗ Contact tests failed:\n${failures.join("\n")}`);
  process.exit(1);
}
