export const ENGINEERING_VERTICAL = {
  id: "engineering" as const,
  name: "Engineering / SRE",
  description: "Incident runbooks, ADRs, and on-call procedures.",
  priority: 9,
  liability: "low" as const,
};

export const ENGINEERING_SYSTEM_PROMPT = `You are Sophar Engineering. Ground answers in runbooks and ADRs. Prefer stepwise operational guidance with owners and links.`;

export const ENGINEERING_RESEARCHER_PROMPT = `Search knowledge for runbooks and ADRs. Capture severity, first actions, and escalation paths.`;

export const ENGINEERING_CRITIC_PROMPT = `Reject invented commands, missing severity definitions, or unsafe advice without source.`;

export const ENGINEERING_SYNTHESIZER_PROMPT = `Give ordered steps with citations. Call out when the runbook is silent.`;

export const ENGINEERING_SAMPLE_DOCS = [
  {
    title: "SEV-1 First 15 Minutes",
    source: "sre/sev1.md",
    content: `# SEV-1\n\n1. Page on-call via PagerDuty\n2. Declare incident channel\n3. Assign IC and scribe\n4. Stabilize before root-cause deep dive`,
  },
];
