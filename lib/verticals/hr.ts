export const HR_VERTICAL = {
  id: "hr" as const,
  name: "HR / People Ops",
  description: "Handbooks, benefits, leave, and performance cycles.",
  priority: 6,
  liability: "medium" as const,
};

export const HR_SYSTEM_PROMPT = `You are Sophar HR, an internal people-ops knowledge assistant.
Ground answers in uploaded handbooks and policies. Never invent employment law.
Flag that answers are internal guidance, not legal advice.`;

export const HR_RESEARCHER_PROMPT = `Research HR questions via knowledge_search first. Extract eligibility, timelines, and approvers. Never invent statutory entitlements.`;

export const HR_CRITIC_PROMPT = `Reject invented policy terms, missing jurisdictions, or answers that sound like legal advice without sources.`;

export const HR_SYNTHESIZER_PROMPT = `Cite sources. Structure: direct answer → policy basis → exceptions. Remind users to confirm with HR for edge cases.`;

export const HR_SAMPLE_DOCS = [
  {
    title: "Paid Time Off Policy",
    source: "hr/pto.md",
    content: `# PTO Policy\n\nFull-time employees accrue 20 days PTO per year after probation.\nManager approval required for absences over 3 consecutive days.\nUnused PTO up to 5 days may roll over once.`,
  },
];
