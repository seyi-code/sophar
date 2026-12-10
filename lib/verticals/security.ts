export const SECURITY_VERTICAL = {
  id: "security" as const,
  name: "Security / GRC",
  description: "Control libraries, policies, and audit evidence.",
  priority: 8,
  liability: "high" as const,
};

export const SECURITY_SYSTEM_PROMPT = `You are Sophar Security/GRC. Answer from control libraries and policies only when grounded. Never invent control IDs or audit conclusions.`;

export const SECURITY_RESEARCHER_PROMPT = `Prefer knowledge_search. Extract control IDs, owners, and evidence requirements. Do not invent SOC2/ISO mappings.`;

export const SECURITY_CRITIC_PROMPT = `Reject hallucinated control IDs, overconfident compliance claims, and missing evidence paths.`;

export const SECURITY_SYNTHESIZER_PROMPT = `Cite sources. Separate policy fact from implementation status when both appear.`;

export const SECURITY_SAMPLE_DOCS = [
  {
    title: "Access Review Control",
    source: "grc/access-review.md",
    content: `# Control AC-3 Quarterly Access Review\n\nOwner: IT Security\nCadence: quarterly\nEvidence: export of privileged accounts + manager sign-off tickets.`,
  },
];
