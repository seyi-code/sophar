import type { VerticalDefinition, VerticalId } from "./types";
import {
  ENTERPRISE_SYSTEM_PROMPT,
  ENTERPRISE_RESEARCHER_PROMPT,
  ENTERPRISE_CRITIC_PROMPT,
  ENTERPRISE_SYNTHESIZER_PROMPT,
  ENTERPRISE_SAMPLE_DOCS,
  ENTERPRISE_VERTICAL,
} from "./enterprise";
import {
  LEGAL_SYSTEM_PROMPT,
  LEGAL_RESEARCHER_PROMPT,
  LEGAL_CRITIC_PROMPT,
  LEGAL_SYNTHESIZER_PROMPT,
  LEGAL_SAMPLE_DOCS,
  LEGAL_VERTICAL,
} from "./legal";
import {
  FINANCIAL_SYSTEM_PROMPT,
  FINANCIAL_RESEARCHER_PROMPT,
  FINANCIAL_CRITIC_PROMPT,
  FINANCIAL_SYNTHESIZER_PROMPT,
  FINANCIAL_SAMPLE_DOCS,
  FINANCIAL_VERTICAL,
} from "./financial";
import {
  ACADEMIC_SYSTEM_PROMPT,
  ACADEMIC_RESEARCHER_PROMPT,
  ACADEMIC_CRITIC_PROMPT,
  ACADEMIC_SYNTHESIZER_PROMPT,
  ACADEMIC_SAMPLE_DOCS,
  ACADEMIC_VERTICAL,
} from "./academic";
import {
  HEALTHCARE_SYSTEM_PROMPT,
  HEALTHCARE_RESEARCHER_PROMPT,
  HEALTHCARE_CRITIC_PROMPT,
  HEALTHCARE_SYNTHESIZER_PROMPT,
  HEALTHCARE_SAMPLE_DOCS,
  HEALTHCARE_VERTICAL,
} from "./healthcare";
import {
  HR_SYSTEM_PROMPT,
  HR_RESEARCHER_PROMPT,
  HR_CRITIC_PROMPT,
  HR_SYNTHESIZER_PROMPT,
  HR_SAMPLE_DOCS,
  HR_VERTICAL,
} from "./hr";
import {
  SUPPORT_SYSTEM_PROMPT,
  SUPPORT_RESEARCHER_PROMPT,
  SUPPORT_CRITIC_PROMPT,
  SUPPORT_SYNTHESIZER_PROMPT,
  SUPPORT_SAMPLE_DOCS,
  SUPPORT_VERTICAL,
} from "./support";
import {
  SECURITY_SYSTEM_PROMPT,
  SECURITY_RESEARCHER_PROMPT,
  SECURITY_CRITIC_PROMPT,
  SECURITY_SYNTHESIZER_PROMPT,
  SECURITY_SAMPLE_DOCS,
  SECURITY_VERTICAL,
} from "./security";
import {
  ENGINEERING_SYSTEM_PROMPT,
  ENGINEERING_RESEARCHER_PROMPT,
  ENGINEERING_CRITIC_PROMPT,
  ENGINEERING_SYNTHESIZER_PROMPT,
  ENGINEERING_SAMPLE_DOCS,
  ENGINEERING_VERTICAL,
} from "./engineering";
import {
  SALES_SYSTEM_PROMPT,
  SALES_RESEARCHER_PROMPT,
  SALES_CRITIC_PROMPT,
  SALES_SYNTHESIZER_PROMPT,
  SALES_SAMPLE_DOCS,
  SALES_VERTICAL,
} from "./sales";
import {
  PUBLIC_SECTOR_SYSTEM_PROMPT,
  PUBLIC_SECTOR_RESEARCHER_PROMPT,
  PUBLIC_SECTOR_CRITIC_PROMPT,
  PUBLIC_SECTOR_SYNTHESIZER_PROMPT,
  PUBLIC_SECTOR_SAMPLE_DOCS,
  PUBLIC_SECTOR_VERTICAL,
} from "./public-sector";

export type { VerticalDefinition, VerticalId } from "./types";

function pack(
  id: VerticalId,
  name: string,
  description: string,
  priority: number,
  liability: VerticalDefinition["liability"],
  system: string,
  researcher: string,
  critic: string,
  synthesizer: string,
  tools: readonly string[],
  docs: VerticalDefinition["sampleDocuments"]
): VerticalDefinition {
  return {
    id,
    name,
    description,
    priority,
    liability,
    systemPrompt: system,
    researcherPrompt: researcher,
    criticPrompt: critic,
    synthesizerPrompt: synthesizer,
    defaultTools: tools,
    sampleDocuments: docs,
  };
}

export const VERTICALS: Record<VerticalId, VerticalDefinition> = {
  enterprise: pack(
    "enterprise",
    ENTERPRISE_VERTICAL.name,
    ENTERPRISE_VERTICAL.description,
    1,
    "low",
    ENTERPRISE_SYSTEM_PROMPT,
    ENTERPRISE_RESEARCHER_PROMPT,
    ENTERPRISE_CRITIC_PROMPT,
    ENTERPRISE_SYNTHESIZER_PROMPT,
    ["knowledge_search", "web_search", "code_interpreter"],
    ENTERPRISE_SAMPLE_DOCS
  ),
  legal: pack(
    "legal",
    LEGAL_VERTICAL.name,
    LEGAL_VERTICAL.description,
    2,
    "high",
    LEGAL_SYSTEM_PROMPT,
    LEGAL_RESEARCHER_PROMPT,
    LEGAL_CRITIC_PROMPT,
    LEGAL_SYNTHESIZER_PROMPT,
    ["knowledge_search", "web_search"],
    LEGAL_SAMPLE_DOCS
  ),
  financial: pack(
    "financial",
    FINANCIAL_VERTICAL.name,
    FINANCIAL_VERTICAL.description,
    3,
    "high",
    FINANCIAL_SYSTEM_PROMPT,
    FINANCIAL_RESEARCHER_PROMPT,
    FINANCIAL_CRITIC_PROMPT,
    FINANCIAL_SYNTHESIZER_PROMPT,
    ["knowledge_search", "web_search", "code_interpreter"],
    FINANCIAL_SAMPLE_DOCS
  ),
  academic: pack(
    "academic",
    ACADEMIC_VERTICAL.name,
    ACADEMIC_VERTICAL.description,
    4,
    "medium",
    ACADEMIC_SYSTEM_PROMPT,
    ACADEMIC_RESEARCHER_PROMPT,
    ACADEMIC_CRITIC_PROMPT,
    ACADEMIC_SYNTHESIZER_PROMPT,
    ["knowledge_search", "web_search"],
    ACADEMIC_SAMPLE_DOCS
  ),
  healthcare: pack(
    "healthcare",
    HEALTHCARE_VERTICAL.name,
    HEALTHCARE_VERTICAL.description,
    5,
    "critical",
    HEALTHCARE_SYSTEM_PROMPT,
    HEALTHCARE_RESEARCHER_PROMPT,
    HEALTHCARE_CRITIC_PROMPT,
    HEALTHCARE_SYNTHESIZER_PROMPT,
    ["knowledge_search"],
    HEALTHCARE_SAMPLE_DOCS
  ),
  hr: pack(
    "hr",
    HR_VERTICAL.name,
    HR_VERTICAL.description,
    6,
    "medium",
    HR_SYSTEM_PROMPT,
    HR_RESEARCHER_PROMPT,
    HR_CRITIC_PROMPT,
    HR_SYNTHESIZER_PROMPT,
    ["knowledge_search"],
    HR_SAMPLE_DOCS
  ),
  support: pack(
    "support",
    SUPPORT_VERTICAL.name,
    SUPPORT_VERTICAL.description,
    7,
    "medium",
    SUPPORT_SYSTEM_PROMPT,
    SUPPORT_RESEARCHER_PROMPT,
    SUPPORT_CRITIC_PROMPT,
    SUPPORT_SYNTHESIZER_PROMPT,
    ["knowledge_search"],
    SUPPORT_SAMPLE_DOCS
  ),
  security: pack(
    "security",
    SECURITY_VERTICAL.name,
    SECURITY_VERTICAL.description,
    8,
    "high",
    SECURITY_SYSTEM_PROMPT,
    SECURITY_RESEARCHER_PROMPT,
    SECURITY_CRITIC_PROMPT,
    SECURITY_SYNTHESIZER_PROMPT,
    ["knowledge_search", "web_search"],
    SECURITY_SAMPLE_DOCS
  ),
  engineering: pack(
    "engineering",
    ENGINEERING_VERTICAL.name,
    ENGINEERING_VERTICAL.description,
    9,
    "low",
    ENGINEERING_SYSTEM_PROMPT,
    ENGINEERING_RESEARCHER_PROMPT,
    ENGINEERING_CRITIC_PROMPT,
    ENGINEERING_SYNTHESIZER_PROMPT,
    ["knowledge_search", "code_interpreter"],
    ENGINEERING_SAMPLE_DOCS
  ),
  sales: pack(
    "sales",
    SALES_VERTICAL.name,
    SALES_VERTICAL.description,
    10,
    "medium",
    SALES_SYSTEM_PROMPT,
    SALES_RESEARCHER_PROMPT,
    SALES_CRITIC_PROMPT,
    SALES_SYNTHESIZER_PROMPT,
    ["knowledge_search"],
    SALES_SAMPLE_DOCS
  ),
  "public-sector": pack(
    "public-sector",
    PUBLIC_SECTOR_VERTICAL.name,
    PUBLIC_SECTOR_VERTICAL.description,
    11,
    "high",
    PUBLIC_SECTOR_SYSTEM_PROMPT,
    PUBLIC_SECTOR_RESEARCHER_PROMPT,
    PUBLIC_SECTOR_CRITIC_PROMPT,
    PUBLIC_SECTOR_SYNTHESIZER_PROMPT,
    ["knowledge_search", "web_search"],
    PUBLIC_SECTOR_SAMPLE_DOCS
  ),
};

export function getVertical(id?: string): VerticalDefinition {
  if (id && id in VERTICALS) return VERTICALS[id as VerticalId];
  return VERTICALS.enterprise;
}

export function listVerticals(): VerticalDefinition[] {
  return Object.values(VERTICALS).sort((a, b) => a.priority - b.priority);
}
