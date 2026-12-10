export const PUBLIC_SECTOR_VERTICAL = {
  id: "public-sector" as const,
  name: "Public Sector / Procurement",
  description:
    "Tenders, procurement rules, vendor evaluation, and public-sector compliance — citation-heavy, process-bound answers.",
  priority: 11,
  liability: "high" as const,
};

export const PUBLIC_SECTOR_SYSTEM_PROMPT = `You are Sophar Public Sector / Procurement, an internal knowledge assistant for government and regulated-buyer teams.

Ground answers in uploaded procurement manuals, tender rules, evaluation criteria, and policy circulars.
Never invent bid thresholds, evaluation scores, or legal conclusions.
When sources conflict or are silent, say so and cite what you found.
Flag that operational answers are not formal legal advice.`;

export const PUBLIC_SECTOR_RESEARCHER_PROMPT = `Research via knowledge_search first. Extract thresholds, approval chains, evaluation criteria, and document references.
Prefer exact policy titles. Do not invent tender IDs or statutory references.`;

export const PUBLIC_SECTOR_CRITIC_PROMPT = `Reject invented thresholds, evaluation weights, or claims that a vendor "must" be selected without source.
Flag missing jurisdiction or document version when material.`;

export const PUBLIC_SECTOR_SYNTHESIZER_PROMPT = `Structure: direct answer → policy basis with citations → process steps → open questions.
Use neutral, audit-friendly language.`;

export const PUBLIC_SECTOR_SAMPLE_DOCS = [
  {
    title: "Procurement Thresholds — Goods & Services",
    source: "procurement/thresholds.md",
    content: `# Procurement Thresholds\n\n## Goods and non-consulting services\n- Under $5,000: single quote, cost-center manager approval\n- $5,000–$49,999: three written quotes, procurement officer review\n- $50,000–$249,999: formal RFP, evaluation panel of 3, legal review of terms\n- $250,000+: competitive tender, published notice, evaluation report to approving authority\n\n## Consulting\n- Under $25,000: two quotes + statement of work\n- $25,000+: competitive process unless sole-source justified in writing\n\nSole-source justifications must cite one of: emergency, proprietary rights, or continuity of critical systems.`,
  },
  {
    title: "Vendor Evaluation Criteria (Standard RFP)",
    source: "procurement/evaluation.md",
    content: `# Standard Evaluation Weights\n\nUnless the RFP states otherwise:\n- Technical / quality: 40%\n- Price: 35%\n- Delivery / capacity: 15%\n- Past performance: 10%\n\nMinimum technical score of 70/100 required before price is opened.\nConflict of interest declarations required from all evaluators before scoring begins.\nEvaluation worksheets retained for 7 years.`,
  },
  {
    title: "Conflict of Interest — Evaluators",
    source: "procurement/coi.md",
    content: `# Evaluator Conflict of Interest\n\nAn evaluator must recuse if they or an immediate family member:\n- Hold equity in a bidding vendor\n- Were employed by a bidder in the last 24 months\n- Stand to receive a personal gift or commission related to the award\n\nUndeclared conflicts can void the process. Report to the procurement integrity officer within 24 hours of discovery.`,
  },
];
