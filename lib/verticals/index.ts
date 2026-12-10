import type { VerticalDefinition, VerticalId } from "./types";
import {
  ENTERPRISE_VERTICAL,
  ENTERPRISE_SYSTEM_PROMPT,
  ENTERPRISE_RESEARCHER_PROMPT,
  ENTERPRISE_CRITIC_PROMPT,
  ENTERPRISE_SYNTHESIZER_PROMPT,
  ENTERPRISE_SAMPLE_DOCS,
} from "./enterprise";
import {
  LEGAL_VERTICAL,
  LEGAL_SYSTEM_PROMPT,
  LEGAL_RESEARCHER_PROMPT,
  LEGAL_CRITIC_PROMPT,
  LEGAL_SYNTHESIZER_PROMPT,
  LEGAL_SAMPLE_DOCS,
} from "./legal";
import {
  FINANCIAL_VERTICAL,
  FINANCIAL_SYSTEM_PROMPT,
  FINANCIAL_RESEARCHER_PROMPT,
  FINANCIAL_CRITIC_PROMPT,
  FINANCIAL_SYNTHESIZER_PROMPT,
  FINANCIAL_SAMPLE_DOCS,
} from "./financial";
import {
  ACADEMIC_VERTICAL,
  ACADEMIC_SYSTEM_PROMPT,
  ACADEMIC_RESEARCHER_PROMPT,
  ACADEMIC_CRITIC_PROMPT,
  ACADEMIC_SYNTHESIZER_PROMPT,
  ACADEMIC_SAMPLE_DOCS,
} from "./academic";
import {
  HEALTHCARE_VERTICAL,
  HEALTHCARE_SYSTEM_PROMPT,
  HEALTHCARE_RESEARCHER_PROMPT,
  HEALTHCARE_CRITIC_PROMPT,
  HEALTHCARE_SYNTHESIZER_PROMPT,
  HEALTHCARE_SAMPLE_DOCS,
} from "./healthcare";

export type { VerticalDefinition, VerticalId } from "./types";

export const VERTICALS: Record<VerticalId, VerticalDefinition> = {
  enterprise: {
    id: "enterprise",
    name: ENTERPRISE_VERTICAL.name,
    description: ENTERPRISE_VERTICAL.description,
    priority: 1,
    liability: "low",
    systemPrompt: ENTERPRISE_SYSTEM_PROMPT,
    researcherPrompt: ENTERPRISE_RESEARCHER_PROMPT,
    criticPrompt: ENTERPRISE_CRITIC_PROMPT,
    synthesizerPrompt: ENTERPRISE_SYNTHESIZER_PROMPT,
    defaultTools: ["knowledge_search", "web_search", "code_interpreter"],
    sampleDocuments: ENTERPRISE_SAMPLE_DOCS,
  },
  legal: {
    id: "legal",
    name: LEGAL_VERTICAL.name,
    description: LEGAL_VERTICAL.description,
    priority: 2,
    liability: "high",
    systemPrompt: LEGAL_SYSTEM_PROMPT,
    researcherPrompt: LEGAL_RESEARCHER_PROMPT,
    criticPrompt: LEGAL_CRITIC_PROMPT,
    synthesizerPrompt: LEGAL_SYNTHESIZER_PROMPT,
    defaultTools: ["knowledge_search", "web_search"],
    sampleDocuments: LEGAL_SAMPLE_DOCS,
  },
  financial: {
    id: "financial",
    name: FINANCIAL_VERTICAL.name,
    description: FINANCIAL_VERTICAL.description,
    priority: 3,
    liability: "high",
    systemPrompt: FINANCIAL_SYSTEM_PROMPT,
    researcherPrompt: FINANCIAL_RESEARCHER_PROMPT,
    criticPrompt: FINANCIAL_CRITIC_PROMPT,
    synthesizerPrompt: FINANCIAL_SYNTHESIZER_PROMPT,
    defaultTools: ["knowledge_search", "web_search", "code_interpreter"],
    sampleDocuments: FINANCIAL_SAMPLE_DOCS,
  },
  academic: {
    id: "academic",
    name: ACADEMIC_VERTICAL.name,
    description: ACADEMIC_VERTICAL.description,
    priority: 4,
    liability: "medium",
    systemPrompt: ACADEMIC_SYSTEM_PROMPT,
    researcherPrompt: ACADEMIC_RESEARCHER_PROMPT,
    criticPrompt: ACADEMIC_CRITIC_PROMPT,
    synthesizerPrompt: ACADEMIC_SYNTHESIZER_PROMPT,
    defaultTools: ["knowledge_search", "web_search"],
    sampleDocuments: ACADEMIC_SAMPLE_DOCS,
  },
  healthcare: {
    id: "healthcare",
    name: HEALTHCARE_VERTICAL.name,
    description: HEALTHCARE_VERTICAL.description,
    priority: 5,
    liability: "critical",
    systemPrompt: HEALTHCARE_SYSTEM_PROMPT,
    researcherPrompt: HEALTHCARE_RESEARCHER_PROMPT,
    criticPrompt: HEALTHCARE_CRITIC_PROMPT,
    synthesizerPrompt: HEALTHCARE_SYNTHESIZER_PROMPT,
    defaultTools: ["knowledge_search"],
    sampleDocuments: HEALTHCARE_SAMPLE_DOCS,
  },
};

export function getVertical(id?: string): VerticalDefinition {
  if (id && id in VERTICALS) {
    return VERTICALS[id as VerticalId];
  }
  return VERTICALS.enterprise;
}

export function listVerticals(): VerticalDefinition[] {
  return Object.values(VERTICALS).sort((a, b) => a.priority - b.priority);
}
