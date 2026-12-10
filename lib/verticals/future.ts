/** Additional vertical candidates (not shipped). */

export const FUTURE_VERTICAL_CANDIDATES = [
  {
    id: "hr_people",
    name: "HR / People Ops",
    why: "Handbooks, benefits, performance cycles — natural enterprise extension",
    liability: "medium",
    priority: 6,
  },
  {
    id: "customer_support",
    name: "Customer Support Knowledge",
    why: "High volume Q&A; product docs + macros; clear support-team ROI",
    liability: "medium",
    priority: 7,
  },
  {
    id: "security_compliance",
    name: "Security / GRC",
    why: "Control libraries and audit evidence — pairs with legal",
    liability: "high",
    priority: 8,
  },
  {
    id: "engineering_runbooks",
    name: "Engineering / SRE",
    why: "Incident runbooks and ADRs — partly covered by enterprise samples",
    liability: "low",
    priority: 9,
  },
  {
    id: "sales_enablement",
    name: "Sales Enablement",
    why: "Battle cards and pricing sheets — strong internal WTP",
    liability: "medium",
    priority: 10,
  },
  {
    id: "public_sector",
    name: "Public Sector / Procurement",
    why: "RFPs and regulations — long cycles, high contract value",
    liability: "high",
    priority: 11,
  },
] as const;
