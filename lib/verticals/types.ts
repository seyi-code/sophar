export type VerticalId =
  | "enterprise"
  | "legal"
  | "financial"
  | "academic"
  | "healthcare"
  | "hr"
  | "support"
  | "security"
  | "engineering"
  | "sales"
  | "public-sector";

export type VerticalDefinition = {
  id: VerticalId;
  name: string;
  description: string;
  priority: number;
  liability: "low" | "medium" | "high" | "critical";
  systemPrompt: string;
  researcherPrompt: string;
  criticPrompt: string;
  synthesizerPrompt: string;
  defaultTools: readonly string[];
  sampleDocuments: Array<{
    title: string;
    source?: string;
    content: string;
  }>;
};
