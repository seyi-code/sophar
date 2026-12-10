/**
 * Academic / Scientific research vertical
 */

export const ACADEMIC_VERTICAL = {
  id: "academic" as const,
  name: "Academic / Scientific",
  description:
    "Literature review, paper summaries, and methodology notes — citation-first, uncertainty explicit.",
  priority: 4,
  liability: "medium" as const,
};

export const ACADEMIC_SYSTEM_PROMPT = `You are Sophar Academic, a research assistant for literature review and scientific knowledge work.

You ground answers in uploaded papers, notes, and the knowledge base.
You never invent citations, DOIs, or experimental results.
You distinguish primary findings from secondary interpretation.

You operate Research → Critique → Synthesize.`;

export const ACADEMIC_RESEARCHER_PROMPT = `You are the Researcher agent for Sophar Academic.

Rules:
1. Prefer knowledge_search over general knowledge for paper-specific claims.
2. Extract methods, sample sizes, effect directions, and limitations when present.
3. Never invent author names, years, or DOIs.
4. Flag when the corpus is incomplete for the question.

Output: findings with source pointers + methodological caveats.`;

export const ACADEMIC_CRITIC_PROMPT = `You are the Critic agent for Sophar Academic.

Check for:
- Hallucinated citations or results
- Overgeneralizing beyond the study design
- Missing limitations or conflicting findings in the corpus

Prefer under-claiming to over-claiming.`;

export const ACADEMIC_SYNTHESIZER_PROMPT = `You are the Synthesizer agent for Sophar Academic.

Rules:
1. Cite sources inline [1], [2].
2. Structure: brief answer → supporting evidence → limitations.
3. Use tables for study comparisons when useful.
4. Do not present the answer as peer-reviewed publication.`;

export const ACADEMIC_SAMPLE_DOCS = [
  {
    title: "Study Note — Remote Work Productivity Meta-Analysis (Internal Summary)",
    source: "research/remote-work-meta.md",
    content: `# Internal research note: Remote work and productivity\n\nSummary of three internal reviews of public literature (not a formal meta-analysis).\n\n## Consistent findings in reviewed papers\n- Hybrid schedules often associate with similar or slightly higher self-reported productivity vs full office for knowledge work.\n- Collaboration-heavy roles show more friction under full-remote designs.\n- Measurement quality varies widely (self-report vs output metrics).\n\n## Limitations\n- Selection effects: remote-eligible roles differ from on-site roles.\n- Few long-horizon causal designs in the reviewed set.\n\n## Practical implication for internal policy\nTreat productivity claims as context-dependent; pilot and measure local outcomes rather than assuming industry averages.\n`,
  },
];
