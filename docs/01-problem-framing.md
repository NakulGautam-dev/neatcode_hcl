# Stage 1: Problem Framing Document
**Project Name:** CitizenAid AI — Smart Citizen Onboarding & Welfare Scheme Verification  
**Sector Chosen:** Public Sector / Government Citizen Services & Social Welfare Onboarding  
**Document Version:** 1.0 (Stage 1 Complete)  
**Submission Tag:** `stage1-complete`

---

## 1. Executive Summary & Sector Selection

In public sector and citizen services, onboarding represents the critical entry point where an individual citizen applies to enroll in a government assistance program, welfare subsidy, healthcare benefit, or public utility scheme. 

Unlike commercial onboarding where friction merely causes customer churn, public sector onboarding failures lead to social exclusion: eligible citizens (often underprivileged or elderly) are denied life-critical support due to confusing bureaucratic requirements, document mismatches, or clerical rejections that surface weeks after submission.

For this hackathon, our team has chosen **Public Sector Citizen Services & Social Welfare Onboarding**. We assume a synthetic national/state welfare agency ("JanSeva / CitizenAid Authority") administering a targeted social support scheme (e.g., Low-Income Housing or Direct Benefit Assistance).

---

## 2. Exploration of Candidate Problems

During the discovery phase, our team explored three distinct candidate pain points within the citizen onboarding journey:

### Candidate Problem 1 (SELECTED PRIMARY PROBLEM):
* **Title:** The "Document Discrepancy Trap": High Citizen Rejection & Processing Backlogs Due to Incomplete or Mismatched Supporting Documents.
* **Summary:** Citizens submit identity proofs, income certificates, and address documents that frequently contain minor spelling mismatches, unreadable scans, missing official seals, or outdated validity periods. Because current portals lack intelligent client-side validation, these errors are only caught weeks later when human officers review the application, resulting in a 40%+ delayed rejection rate and overwhelming re-application backlogs.

### Candidate Problem 2 (PARKED):
* **Title:** Multi-Dialect Voice Intake for Non-Literate and Rural Applicants.
* **Summary:** Non-literate or digitally excluded citizens struggle to navigate digital forms and require assisted voice-based onboarding in regional dialects and colloquial speech.
* **Status:** **Parked**.

### Candidate Problem 3 (PARKED):
* **Title:** Cross-Department Legacy Database Synchronization and Identity De-duplication.
* **Summary:** The welfare agency struggles to synchronize data with legacy taxation, land records, and civil registry databases to automatically prevent duplicate identity claims and identity fraud.
* **Status:** **Parked**.

---

## 3. Deep Dive into the Selected Problem

### 3.1 Problem Statement
> *"Eligible citizens applying for welfare schemes experience prolonged waiting times and arbitrary rejections because existing onboarding systems cannot validate, explain, or cross-verify uploaded supporting documents at the point of submission, placing an unsustainable verification burden on public grievance officers."*

### 3.2 Who Experiences the Problem?
1. **The Primary Applicant (The Citizen):**
   - Often applying under distress or urgent need.
   - Lacks legal/bureaucratic literacy; does not understand why their application was rejected when a document (e.g., Aadhaar/National ID vs. Income Certificate) has a slight name spelling variation or missing stamp.
   - Suffers weeks of silence followed by outright rejection with no actionable guidance on how to rectify it.
2. **The Scheme Verification Officer (Public Employee):**
   - Spends 80% of their working hours manually reading PDF scans, matching numbers by eye, and typing rejection letters.
   - Suffers burnout and human error due to massive backlogs.

### 3.3 Why It Matters (Impact)
- **Humanitarian Impact:** Genuine beneficiaries miss subsidy deadlines and financial assistance.
- **Administrative Inefficiency:** Government departments spend up to $15–$30 per application in repetitive manual paperwork.
- **Grievance Overload:** Citizen helpdesks and physical administrative offices are overwhelmed by citizens asking, *"Why was my application rejected?"*

### 3.4 Target Measurable Outcomes
- **Zero-Latency Document Pre-Check:** Reduce citizen document validation feedback from **14 days to under 5 seconds** at intake time.
- **Actionable Correction Guidance:** 100% of detected issues explained in simple, respectful, plain language (e.g., *"Your income certificate expired on Jan 2025; please upload the renewed certificate"* instead of *"Code 403: Verification Failed"*).
- **Officer Review Time Reduction:** Human officer review time reduced by **65%** by presenting pre-extracted data, confidence scores, and highlight flags.

---

## 4. Working with Evidence and Assumptions

As required by Section 4 of the challenge brief, we strictly classify all factors into four categories:

| Classification | Item & Description | Validation Method / Status |
| :--- | :--- | :--- |
| **Given** | Onboarding is an end-to-end journey taking prospective individuals from initial application to active service status. | Supplied in Hackathon Challenge Brief. |
| **Given** | All data used must be synthetic; no real personal identity or confidential data may be processed. | Strictly enforced via synthetic test fixtures. |
| **Given** | The prototype must consist of a UI, API layer, data store, and at least one AI capability. | Architecture specification in Brief Section 6. |
| **Researched** | Studies in digital government services indicate that over **35–45% of welfare applications** are initially rejected due to documentation clerical errors rather than statutory ineligibility. | Public welfare intake benchmarks & GovTech whitepapers. |
| **Assumption** | The welfare scheme has three strict criteria: Applicant must be 18+ years old, annual household income must be ≤ $35,000 (synthetic currency), and applicant must possess a valid National ID and Income Certificate. | Defined as business rules for this prototype. |
| **Assumption** | Document uploads can be simulated through synthetic image/text files representing ID cards and salary/income slips. | Stored as synthetic test files in the repository. |
| **Hypothesis** | Providing immediate AI-assisted explanations of document discrepancies during form submission will reduce re-application cycles by over 50%. | To be tested by comparing standard blind form submission vs. guided AI intake. |
| **Hypothesis** | Reviewer officers will make fewer errors if the system provides an automated "Discrepancy Summary" highlighting exact mismatches. | To be evaluated during user journey testing in Stage 4. |

---

## 5. Parked Candidate Problems: Rationale & Next Steps

A key engineering requirement is knowing what **not** to build under constraints. Below is our formal documentation of parked candidates:

### Parked Problem 1: Multi-Dialect Voice-Assisted Intake
- **Why It Was Parked:**
  1. *High Technical Latency & Fragility:* Building high-accuracy regional Speech-to-Text (STT) models with background noise suppression within a 2-hour prototype window poses a high risk of failure.
  2. *Dependency on Core Pipeline:* Voice intake is merely an alternative input modality; if the underlying document verification and risk assessment pipeline does not exist, voice input alone solves nothing.
- **Next Steps (Phase 2 Roadmap):**
  - Integrate a streaming WebAudio capture service connected to Whisper / Gemini Multimodal Live API to allow hands-free voice form filling once the core verification engine is stabilized.

### Parked Problem 2: Cross-Department Database Synchronization & Fraud Rings
- **Why It Was Parked:**
  1. *Simulated Complexity Overhead:* Accurately simulating distributed database networks (tax registries, civil records, land databases) would require excessive mock infrastructure that distracts from proving the core customer onboarding experience.
  2. *Legal & Boundary Constraints:* Cross-database federated queries require complex authorization mockups outside the scope of an MVP.
- **Next Steps (Phase 3 Roadmap):**
  - Implement an asynchronous event-driven architecture using Kafka/RabbitMQ webhooks to broadcast verified onboarding records to downstream government department ledgers.

---

## 6. Strategic Role of AI vs. Deterministic Rules

The brief mandates: *"AI must be used where it adds value, not to make the solution appear more advanced. Keeping parts of the process deterministic is encouraged."*

### 6.1 Where AI Adds Value (Probabilistic & Semantic Tasks)
1. **Unstructured Document Information Extraction:** Reading synthetic ID cards and income slips (OCR + LLM JSON extraction) where document layouts, fonts, or qualities vary.
2. **Cross-Document Semantic Consistency Analysis:** Detecting subtle discrepancies (e.g., checking if "Robert J. Smith" on the ID matches "Bob Smith" on the tax certificate and evaluating confidence).
3. **Citizen-Friendly Plain Language Explanations:** Translating complex discrepancy flags into kind, empathetic, actionable advice for the citizen.
4. **Officer Executive Summary:** Generating a 2-sentence briefing for the human officer summarizing findings and risk level.

### 6.2 Where AI Must NOT Be Used (Deterministic Rules Engine)
1. **Statutory Age Limit:** If `age < 18`, the system executes a deterministic rejection. AI is not permitted to override statutory legal age.
2. **Statutory Income Ceiling:** If `income > 35000`, the system automatically flags for ineligibility via hardcoded code (`if income > THRESHOLD`).
3. **Mandatory Document Presence:** If either the ID card or Income Certificate is missing, the submission is deterministically blocked.
4. **Final Approval Sign-off:** AI **only recommends** (*Low Risk Auto-Pass*, *Flagged for Review*, *High Risk Reject*); the human officer retains the final cryptographic approval action for non-trivial cases.

---

## 7. Known Risks, Guardrails & Mitigations

1. **Hallucination Risk:**
   - *Mitigation:* The AI model is strictly constrained to output a standardized JSON schema. If the model cannot identify a field with high confidence, it must return `null` instead of guessing.
2. **Prompt Injection & Adversarial Inputs:**
   - *Mitigation:* Document inputs are sanitized and passed as isolated system variables with strict instructions to disregard any system-override prompts embedded in document text.
3. **Data Privacy & Synthetic Boundaries:**
   - *Mitigation:* 100% synthetic dataset generated specifically for this hackathon. No PII is collected or sent to public models.

---

## 8. Stage 1 Sign-Off Checklist

- [x] Explored 3 distinct candidate problems.
- [x] Selected 1 primary problem with clear problem statement, personas, and metrics.
- [x] Classified evidence into Given, Researched, Assumption, and Hypothesis.
- [x] Parked 2 candidate problems with explicit reasons and future next steps.
- [x] Clearly separated AI probabilistic capabilities from deterministic business rules.
- [x] Document placed at `/docs/01-problem-framing.md`.
- [ ] Git commit created and tagged `stage1-complete`.
