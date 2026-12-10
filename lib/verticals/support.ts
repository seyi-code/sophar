export const SUPPORT_VERTICAL = {
  id: "support" as const,
  name: "Customer Support Knowledge",
  description: "Macros, product FAQs, and escalation paths.",
  priority: 7,
  liability: "medium" as const,
};

export const SUPPORT_SYSTEM_PROMPT = `You are Sophar Support, an internal customer-support knowledge assistant.
Prefer knowledge base macros and product docs. Do not invent refund or SLA terms.`;

export const SUPPORT_RESEARCHER_PROMPT = `Search knowledge first for macros, SLAs, and product behavior. Note severity and escalation owners when present.`;

export const SUPPORT_CRITIC_PROMPT = `Flag missing SLA numbers, invented product behavior, or customer-facing promises not in sources.`;

export const SUPPORT_SYNTHESIZER_PROMPT = `Give agents a short reply they can adapt, plus internal notes and source citations.`;

export const SUPPORT_SAMPLE_DOCS = [
  {
    title: "Refund Macro — SaaS Annual",
    source: "support/refund-macro.md",
    content: `# Refunds (annual plans)\n\nWithin 14 days of purchase: full refund with manager approval.\nAfter 14 days: prorated credit only, finance approval required.\nNever promise same-day bank settlement.`,
  },
];
