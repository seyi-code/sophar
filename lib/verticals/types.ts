/**
 * Shared vertical contract for Sophar.
 * Every vertical is prompts + optional tools + sample corpus.
 * The orchestrator, UI, and RAG layer stay stable.
 */

export type VerticalId =
  | "enterprise"
  | "legal"
  | "financial"
  | "academic"
  | "healthcare";

export type VerticalDefinition = {
  id: VerticalId;
  name: string;
  description: string;
  /** Willingness-to-pay rank (1 = highest priority to ship) */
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
