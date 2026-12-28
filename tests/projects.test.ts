import { projects } from "../src/data/index.ts";
import { retrieveRelevantChunks } from "../src/lib/rag/retrievalEngine.ts";
import { generateGroundedResponse } from "../src/lib/rag/groundedResponder.ts";

console.log("=== Running Project Answer Tests ===");

const failures: string[] = [];

function check(condition: boolean, description: string): void {
  console.log(`${condition ? "✓ PASS" : "✗ FAIL"}: ${description}`);
  if (!condition) failures.push(description);
}

const broadQueries = [
  "What projects has Azeem built?",
  "Tell me about the software projects Azeem has built",
  "Show me his projects",
];

for (const query of broadQueries) {
  const { content } = generateGroundedResponse(query);
  const missing = projects.filter((p) => !content.includes(p.name)).map((p) => p.name);
  check(missing.length === 0, `"${query}" lists every project (missing: ${missing.join(", ") || "none"})`);
}

const namedQueries: [query: string, projectId: string][] = [
  ["Tell me about ClientFlow SaaS", "clientflow"],
  ["What does Webhook Guard do?", "webhookguard"],
  ["How does WebhookGuard work?", "webhookguard"],
  ["What is WebOS?", "dvalin-os"],
  ["How does Dvalin OS run Linux?", "dvalin-os"],
  ["Explain the Semantic-Cache-Guardrail-Proxy", "semantic-cache-guardrail-proxy"],
  ["What problem does the semantic cache project solve?", "semantic-cache-guardrail-proxy"],
  ["What tech stack was used to build the conversational AI portfolio?", "ai-portfolio"],
];

for (const [query, projectId] of namedQueries) {
  const [top] = retrieveRelevantChunks(query, 3);
  const project = projects.find((p) => p.id === projectId);
  const { content } = generateGroundedResponse(query);
  check(top?.chunk.id === `proj-${projectId}`, `"${query}" retrieves ${projectId} first`);
  check(!!project && content.includes(project.problem), `"${query}" answers with that project's problem`);
}

const otherTopics: [query: string, expected: string][] = [
  ["Who is Azeem Ahmad?", "About Azeem Ahmad"],
  ["How can I contact or email Azeem?", "How to Connect"],
  ["What experience does Azeem have with React and TypeScript?", "Professional Experience"],
];

for (const [query, expected] of otherTopics) {
  const { content } = generateGroundedResponse(query);
  check(content.includes(expected), `"${query}" is not answered with a project`);
}

check(!JSON.stringify(projects).includes("[PLACEHOLDER"), "Project data has no placeholder text");

if (failures.length > 0) {
  console.error(`\n${failures.length} project answer test(s) failed.`);
  process.exit(1);
}
console.log("\nAll project answer tests passed.");
