import {
  profile,
  projects,
  products,
  skills,
  experience,
  education,
} from "@/data";
import type { KnowledgeChunk } from "@/types/rag";

export const SKILLS_OVERVIEW_ID = "skills-overview";

/**
 * Builds a deterministic corpus of knowledge chunks from verified portfolio data.
 */
export function buildKnowledgeCorpus(): KnowledgeChunk[] {
  const corpus: KnowledgeChunk[] = [];

  // 1. Profile & Biography Chunks
  corpus.push({
    id: "profile-overview",
    sourceId: "src/data/profile.json#overview",
    title: "About Azeem Ahmad",
    category: "biography",
    content: `${profile.name}, ${profile.headline}. ${profile.fullBio} Primary focus areas: ${profile.focusAreas.join(", ")}.`,
    keywords: [
      "azeem",
      "ahmad",
      "bio",
      "about",
      "background",
      "student",
      "developer",
      "overview",
      "focus",
      "learning",
      "computer science",
    ],
    url: profile.website,
  });

  const contactLines = [
    profile.email && `- **Email:** [${profile.email}](mailto:${profile.email})`,
    profile.phone && `- **Phone:** ${profile.phone}`,
    profile.linkedin && `- **LinkedIn:** ${profile.linkedin}`,
    `- **GitHub:** ${profile.github}`,
    ...(profile.socials ?? []).map(({ label, url }) => `- **${label}:** ${url}`),
    `- **Website:** ${profile.website}`,
  ].filter(Boolean);

  corpus.push({
    id: "profile-contact",
    sourceId: "src/data/profile.json#contact",
    title: "Contact & Online Profiles",
    category: "contact",
    content: contactLines.join("\n"),
    keywords: [
      "contact",
      "email",
      "phone",
      "linkedin",
      "instagram",
      "youtube",
      "twitter",
      "reach",
      "hire",
      "opportunity",
      "message",
      "github",
      "website",
      "social",
      "collaborate",
      "links",
    ],
    url: profile.website,
  });

  // 2. Project Chunks: one overview, then one per project
  corpus.push({
    id: "projects-overview",
    sourceId: "src/data/projects.json",
    title: "Projects Overview",
    category: "projects",
    content: projects
      .map((proj) => `**${proj.name}**: ${proj.problem} ${proj.summary}`)
      .join("\n\n"),
    keywords: ["project", "projects", "software", "built", "build", "portfolio", "work"],
    url: profile.github,
  });

  projects.forEach((proj) => {
    const techStr = proj.technologies.join(", ");
    const outcomesStr = proj.outcomes ? proj.outcomes.join("; ") : "";
    const links = [
      proj.repository && `[Code](${proj.repository})`,
      proj.demo && `[Live site](${proj.demo})`,
    ]
      .filter(Boolean)
      .join(" · ");

    corpus.push({
      id: `proj-${proj.id}`,
      sourceId: `src/data/projects.json#${proj.id}`,
      title: `Project: ${proj.name}`,
      category: "projects",
      content: `${proj.problem}\n\n${proj.summary}\n\n- **How it works:** ${proj.solution}\n- **Role:** ${proj.role}\n- **Technologies:** ${techStr}\n- **Key outcomes:** ${outcomesStr}\n- **Links:** ${links}`,
      names: [proj.name, ...(proj.aliases ?? [])],
      keywords: [
        "project",
        "portfolio",
        proj.name.toLowerCase(),
        ...proj.technologies.map((t) => t.toLowerCase()),
        "architecture",
        "implementation",
        "demo",
        "repository",
        "code",
      ],
      url: proj.demo || proj.repository,
    });
  });

  // 3. Product Chunks
  products.forEach((prod) => {
    const featStr = prod.features.join(", ");
    corpus.push({
      id: `prod-${prod.id}`,
      sourceId: `src/data/products.json#${prod.id}`,
      title: `Product: ${prod.name}`,
      category: "products",
      content: `**${prod.name}**: ${prod.description}\n- Target Audience: ${prod.audience}\n- Contribution: ${prod.contribution}\n- Features: ${featStr}\n- Status: ${prod.status}`,
      keywords: [
        "product",
        "platform",
        prod.name.toLowerCase(),
        ...prod.features.map((f) => f.toLowerCase()),
        "open source",
        "template",
        "engine",
      ],
      url: prod.website || prod.documentation,
    });
  });

  // 4. Skills Chunks: one overview, then one per group
  corpus.push({
    id: SKILLS_OVERVIEW_ID,
    sourceId: "src/data/skills.json",
    title: "Technical Skills & Stack",
    category: "skills",
    content: skills
      .map((group) => `- **${group.category}**: ${group.skills.map((s) => s.name).join(", ")}`)
      .join("\n"),
    keywords: ["skill", "skills", "stack", "tech", "technology", "technologies", "tools"],
    url: profile.website,
  });

  skills.forEach((category) => {
    const skillList = category.skills
      .map((s) => `${s.name}${s.evidence ? ` (${s.evidence})` : ""}`)
      .join("; ");

    const tags = category.skills.flatMap((s) => s.tags || []);

    corpus.push({
      id: `skills-${category.id}`,
      sourceId: `src/data/skills.json#${category.id}`,
      title: category.category,
      category: "skills",
      content: `**${category.category}**: ${skillList}`,
      keywords: [
        category.category.toLowerCase(),
        ...category.skills.map((s) => s.name.toLowerCase()),
        ...tags,
      ],
      url: profile.website,
    });
  });

  // 5. Experience Chunks
  experience.forEach((exp) => {
    const respStr = exp.responsibilities.join("; ");
    const techStr = exp.technologies.join(", ");
    const outcomesStr = exp.outcomes ? exp.outcomes.join("; ") : "";

    corpus.push({
      id: `exp-${exp.id}`,
      sourceId: `src/data/experience.json#${exp.id}`,
      title: `Experience: ${exp.role} at ${exp.organization}`,
      category: "experience",
      content: `**${exp.role}** at **${exp.organization}** (${exp.startDate} - ${exp.endDate}):\n- Responsibilities: ${respStr}\n- Technologies: ${techStr}\n- Outcomes: ${outcomesStr}`,
      keywords: [
        "experience",
        "work",
        "job",
        "role",
        "history",
        exp.role.toLowerCase(),
        exp.organization.toLowerCase(),
        ...exp.technologies.map((t) => t.toLowerCase()),
      ],
      url: exp.referenceUrl,
    });
  });

  // 6. Education Chunks
  education.forEach((edu) => {
    corpus.push({
      id: `edu-${edu.id}`,
      sourceId: `src/data/education.json#${edu.id}`,
      title: `Education: ${edu.qualification}`,
      category: "education",
      content: `**${edu.qualification}** — ${edu.institution} (${edu.startDate} - ${edu.endDate}):\n${edu.details}`,
      keywords: [
        "education",
        "degree",
        "university",
        "college",
        "coursework",
        "study",
        "computer science",
        edu.qualification.toLowerCase(),
      ],
      url: edu.referenceUrl,
    });
  });

  return corpus;
}
