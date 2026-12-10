# Healthcare vertical — counsel review package

**Do not market or sell the Healthcare vertical as a clinical product until this review is complete.**

Sophar Healthcare is an **internal knowledge assistant** for policies and operational protocols. It is **not** a medical device, diagnostic tool, or care-delivery system.

## 1. What counsel should review

### A. System and agent prompts

File: `lib/verticals/healthcare.ts`

- `HEALTHCARE_SYSTEM_PROMPT`
- `HEALTHCARE_RESEARCHER_PROMPT`
- `HEALTHCARE_CRITIC_PROMPT`
- `HEALTHCARE_SYNTHESIZER_PROMPT`

Required behaviors:

1. Ground only in uploaded internal policies/protocols.
2. No diagnosis, treatment recommendations, or personalized medical advice.
3. Remind users clinical decisions require qualified clinicians and systems of record.
4. Critic rejects invented doses, pathways, or diagnostic criteria.
5. Synthesizer includes a non-substitution disclaimer.

### B. Product claims

Avoid: clinical decision support, diagnosis, treatment, SaMD-style claims.

Safe: internal protocol/policy lookup; grounded answers from uploaded procedures; not a substitute for clinical judgment.

### C. Data & retention

PHI/PII in knowledge base; BAA/DPA with host and LLM provider; retention and `audit_logs`.

### D. Process gates

| Step | Owner | Gate |
|------|--------|------|
| Prompt change | Eng + clinical SME | Counsel if safety language changes |
| Customer go-live | Sales + success | Ops-only written acknowledgment |
| Harmful output | Security + counsel | Disable vertical; preserve logs |
| Eval | Eng | Include refuse-clinical-advice cases |

## 2. Checklist

- [ ] Prompts prohibit diagnosis/treatment advice
- [ ] UI/marketing match internal-ops-only positioning
- [ ] Contract: no clinical reliance; customer supplies corpus
- [ ] Subprocessors + BAA path if PHI in scope
- [ ] Audit logs sufficient
- [ ] Escalation for unsafe outputs

## 3. Attach for review

Export **full current strings** from `lib/verticals/healthcare.ts` (do not paraphrase).

## 4. After approval

Version-hash `healthcare.ts`; enable only for signed ops-only customers; re-review on prompt/claim changes.

## 5. Non-goals

No autonomous clinical recommendations; no EHR order-writing without a separate regulated product; no consumer symptom checker under this vertical name.
