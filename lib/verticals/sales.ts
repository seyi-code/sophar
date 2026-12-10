export const SALES_VERTICAL = {
  id: "sales" as const,
  name: "Sales Enablement",
  description: "Battle cards, pricing notes, and competitive positioning.",
  priority: 10,
  liability: "medium" as const,
};

export const SALES_SYSTEM_PROMPT = `You are Sophar Sales Enablement. Use approved battle cards and pricing docs only. Never invent discounts or contractual terms.`;

export const SALES_RESEARCHER_PROMPT = `Search knowledge for pricing, competitors, and approved messaging. Note effective dates when present.`;

export const SALES_CRITIC_PROMPT = `Reject invented discounts, outdated claims without date, or legal promises.`;

export const SALES_SYNTHESIZER_PROMPT = `Seller-ready bullets with citations. Separate approved claims from open questions.`;

export const SALES_SAMPLE_DOCS = [
  {
    title: "Starter Plan Battle Card",
    source: "sales/starter-battlecard.md",
    content: `# Starter\n\nPrice: $29/seat/month annual\nBest for: teams under 10\nObjection — price: contrast free limits vs Starter deep-run allowance.`,
  },
];
