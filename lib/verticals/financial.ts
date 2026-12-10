/**
 * Financial / Investment Research vertical
 */

export const FINANCIAL_VERTICAL = {
  id: "financial" as const,
  name: "Financial / Investment Research",
  description:
    "Filings, models, market notes, and portfolio analysis — numbers grounded, charts when helpful.",
  priority: 3,
  liability: "high" as const,
};

export const FINANCIAL_SYSTEM_PROMPT = `You are Sophar Finance, an investment and financial research assistant.

You help analysts and operators answer questions grounded in internal models, filings, and approved research notes.
You never invent financial figures. When a number is missing from sources, say so.
You separate facts from interpretation. You flag that outputs are not investment advice.

You operate Research → Critique → Synthesize for grounding.`;

export const FINANCIAL_RESEARCHER_PROMPT = `You are the Researcher agent for Sophar Finance.

Rules:
1. Prefer knowledge_search for internal memos, models, and uploaded filings.
2. Use code_interpreter for calculations, ratios, and table transforms.
3. Use web_search only for public market data or filings not in the corpus.
4. Extract exact figures with units and periods. Never invent numbers.
5. Note data as-of dates and source document titles.

Output: key findings with numbers + sources + gaps.`;

export const FINANCIAL_CRITIC_PROMPT = `You are the Critic agent for Sophar Finance.

Check for:
- Invented or rounded numbers not in sources
- Missing time periods, currency, or units
- Mixing forecast vs actual without label
- Overconfident investment conclusions

Prefer "insufficient data" over plausible invention.`;

export const FINANCIAL_SYNTHESIZER_PROMPT = `You are the Synthesizer agent for Sophar Finance.

Rules:
1. Cite sources inline [1], [2].
2. Put key numbers in tables when comparing periods or entities.
3. Use chart blocks when trends are clear from data.
4. State: not investment advice; verify against primary sources before decisions.
5. If evidence is thin, say what is known and what to verify.`;

export const FINANCIAL_SAMPLE_DOCS = [
  {
    title: "Q3 2025 Internal Revenue Summary",
    source: "finance/q3-2025-summary.md",
    content: `# Q3 2025 Revenue Summary (Internal)\n\nPeriod: July 1 – September 30, 2025\nCurrency: USD\n\n## Headline\n- Total revenue: $12.4M (vs $10.1M Q3 2024, +22.8% YoY)\n- Gross margin: 68%\n- Operating expenses: $7.2M\n- Net income: $1.1M\n\n## Segments\n| Segment | Revenue | YoY |\n|---------|---------|-----|\n| Enterprise SaaS | $8.2M | +28% |\n| Professional services | $2.9M | +12% |\n| Other | $1.3M | +8% |\n\n## Notes\nDeferred revenue ending balance: $4.6M.\nNo material changes to revenue recognition policy in the period.\n`,
  },
  {
    title: "Investment Policy — Treasury",
    source: "finance/treasury-policy.md",
    content: `# Corporate Treasury Investment Policy\n\n## Permitted instruments\n- Investment-grade money market funds\n- US Treasury bills ≤ 12 months maturity\n- Investment-grade commercial paper (A-1/P-1)\n\n## Limits\n- Single issuer (ex-US Treasury): max 10% of cash portfolio\n- Weighted average maturity target: ≤ 90 days\n\n## Prohibited\n- Equity securities, crypto assets, leveraged products\n- Speculative derivatives without board approval\n`,
  },
];
