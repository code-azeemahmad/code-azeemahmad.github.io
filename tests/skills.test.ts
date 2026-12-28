import { skills, getFeaturedChatById } from "../src/data/index.ts";
import { generateGroundedResponse } from "../src/lib/rag/groundedResponder.ts";

console.log("=== Running Skills Tests ===");

const failures: string[] = [];

function check(condition: boolean, description: string): void {
  console.log(`${condition ? "✓ PASS" : "✗ FAIL"}: ${description}`);
  if (!condition) failures.push(description);
}

const expectedSkills = [
  "React", "Next.js", "Redux Toolkit", "Tailwind CSS", "Node.js", "Express.js", "FastAPI",
  "PostgreSQL", "MongoDB", "MySQL", "Qdrant",
  "LangChain", "LangGraph", "LlamaIndex", "RAG", "AI agents",
  "Linux", "Docker", "Kubernetes", "AWS", "GitHub Actions", "CI/CD", "Prometheus", "Grafana",
  "Redis", "Nginx", "Caching", "Rate limiting", "Load balancing", "Celery", "CDN",
];

const names = skills.flatMap((group) => group.skills.map((skill) => skill.name));
check(expectedSkills.every((name) => names.includes(name)), "Skills data has every listed skill");

const answers: [source: string, content: string][] = [
  ["Skills topic", getFeaturedChatById("skills")?.messages[1].content ?? ""],
  ...["What are his skills?", "What is Azeem's tech stack?", "What technologies does he know?", "What programming languages, frameworks, and skills does he have?"].map(
    (query): [string, string] => [`"${query}"`, generateGroundedResponse(query).content]
  ),
];
for (const [source, content] of answers) {
  const missing = names.filter((name) => !content.includes(name));
  check(missing.length === 0, `${source} lists every skill (missing: ${missing.join(", ") || "none"})`);
}

for (const skill of ["Kubernetes", "LangGraph", "MongoDB", "AWS", "Docker", "Python"]) {
  const { content } = generateGroundedResponse(`Does he know ${skill}?`);
  check(content.includes(skill), `"Does he know ${skill}?" is answered with ${skill}`);
  check(content.startsWith("### Technical Skills"), `"Does he know ${skill}?" gets a skills answer`);
}

if (failures.length > 0) {
  console.error(`\n${failures.length} skills test(s) failed.`);
  process.exit(1);
}
