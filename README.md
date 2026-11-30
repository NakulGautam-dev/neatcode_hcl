# CitizenAid AI — Smart Citizen Onboarding & Welfare Verification Portal

> **HCL Placement Hackathon Challenge — Customer Onboarding**  
> **Sector:** Public Sector / Government Citizen Services & Social Welfare  
> **Repository:** Public submission repository  

---

## 1. Project Overview & Problem Solved

- **Selected Primary Problem:**  
  Eligible citizens applying for welfare benefits face a 35–45% rejection rate and multi-week backlogs due to clerical discrepancies, unreadable scans, or minor spelling variations across supporting documents (National ID vs. Income Certificate). Public verification officers are overburdened by manual paperwork, causing severe processing delays for critical welfare aid.
- **Our Solution:**  
  **CitizenAid AI** is an intelligent public-sector onboarding and welfare verification platform that provides:
  1. **Instant Pre-Submission Validation:** Real-time semantic analysis of citizen documents using **Google Gemini AI**.
  2. **Deterministic Statutory Rules Engine:** Strict enforcement of non-negotiable legal criteria (e.g., minimum age of 18, household income ceiling of $35,000) purely in code.
  3. **Citizen Feedback Loop:** Actionable, plain-language guidance that helps citizens fix document mismatches before final submission.
  4. **Officer Review Cockpit:** Dual-pane review dashboard highlighting extracted fields, discrepancy flags, and an AI executive briefing to assist human verification officers in making final authoritative decisions.

---

## 2. Primary Actors & Responsibilities

| Actor | Role & Core Responsibilities |
| :--- | :--- |
| **Citizen / Applicant** | Registers, enters onboarding information, uploads synthetic documents, receives plain-language discrepancy feedback, and tracks application status. |
| **Verification Officer** | Accesses the Officer Review Cockpit, reviews flagged applications, inspects AI discrepancy briefings, and executes final approval or rejection with audited remarks. |
| **Administrator** | Monitors system throughput, reviews immutable audit logs, manages user roles (`CITIZEN`, `OFFICER`, `ADMIN`), and configures statutory scheme limits. |

---

## 3. Candidate Problems & Parking Rationale

As required by the hackathon evaluation criteria, we evaluated 3 candidate problems:

1. **Selected: Document Discrepancy & Verification Trap at Citizen Onboarding**  
   *Focus of this prototype.* Solves delayed rejections and administrative backlogs at the point of submission.
2. **Parked: Multi-Dialect Regional Voice Onboarding for Non-Literate Citizens**  
   - *Why Parked:* High latency and complex speech-to-text pipeline risks within the 2-hour prototype window. Core verification must be stabilized first.  
   - *Next Steps (Phase 2):* Integrate streaming WebAudio with regional language speech recognition once the core verification engine is live.
3. **Parked: Cross-Department Legacy Database Synchronization & Fraud Rings**  
   - *Why Parked:* Requires federated mock infrastructure and complex inter-agency authorization that distracts from proving the citizen onboarding experience.  
   - *Next Steps (Phase 3):* Implement an asynchronous event-driven message bus (Kafka/RabbitMQ webhooks) to sync with state registries.

Full problem exploration is documented in [docs/01-problem-framing.md](file:///Users/nakul/Downloads/hcl/docs/01-problem-framing.md).

---

## 4. Technology Stack & 8-Layer Modular Backend

### Frontend
- **Framework:** React.js (Vite)
- **Styling:** TailwindCSS
- **Routing:** React Router v6
- **HTTP Client:** Axios (with JWT interceptors)

### Backend (Node.js & Express.js) — 8-Layer Modular Architecture
- **Routes Layer (`/routes`):** REST API endpoints under `/api/v1` for Auth, Applications, Documents, Verification, Officer, and Admin.
- **Controllers Layer (`/controllers`):** Orchestrates HTTP request/response lifecycles and status codes.
- **Middleware Layer (`/middleware`):** JWT authentication, Role-Based Access Control (RBAC), Multer file upload validation, Zod input validation, and global error handling.
- **Services Layer (`/services`):** Core business workflows (application management, document processing, audit logging).
- **Models Layer (`/models`):** MongoDB Atlas schemas via Mongoose ODM (`Users`, `Applications`, `Documents`, `VerificationResults`, `OfficerReviews`, `AuditLogs`).
- **AI Integration Layer (`/ai`):** Google Gemini API client (`gemini-1.5-flash`), structured JSON extraction schemas, prompt injection boundaries, and offline fallback engine.
- **Rules Engine (`/rules`):** Pure deterministic JavaScript business logic enforcing statutory eligibility.
- **Utilities Layer (`/utils`):** Standard response formatters, custom error classes, and audit logging helpers.

### Database & Storage
- **Database:** MongoDB Atlas with Mongoose ODM (relational-style references, indexing).
- **File Storage:** Local disk / sandbox file staging with randomized UUID naming.

---

## 5. Strategic Role of AI vs. Deterministic Rules

| Capability | Handled By | Rationale |
| :--- | :--- | :--- |
| **Document Understanding & OCR** | **Google Gemini AI** | Unstructured document layouts, varying fonts, and scanned text require multimodal semantic extraction. |
| **Fuzzy Name & Discrepancy Matching** | **Google Gemini AI** | Handles minor spelling variations (e.g. "Robert J. Smith" vs "Bob Smith") without making blind assumptions. |
| **Plain-Language Explanations** | **Google Gemini AI** | Translates technical mismatch codes into kind, respectful, actionable advice for citizens. |
| **Statutory Age Limit ($\ge 18$)** | **Deterministic Rules Engine** | Hard statutory law must never be subject to probabilistic AI hallucination. |
| **Household Income Ceiling ($\le \$35,000$)** | **Deterministic Rules Engine** | Statutory ceiling strictly enforced via pure code (`if income > 35000`). |
| **Mandatory Document Check** | **Deterministic Rules Engine** | Verifies both ID Proof and Income Certificate exist before processing. |
| **Final Approval / Rejection** | **Human Verification Officer** | Public servant holds exclusive, legally binding authority. AI only recommends. |

---

## 6. Implemented vs. Simulated Components

| Component | Status | Details |
| :--- | :--- | :--- |
| **Citizen Intake Form** | **Implemented** | Interactive form with live validation and document upload. |
| **Officer Review Cockpit** | **Implemented** | Dual-pane review dashboard with approve/reject actions. |
| **Express REST API (`/api/v1`)** | **Implemented** | Complete REST endpoints for auth, application submission, status, and officer review. |
| **Database Persistence (Mongoose)** | **Implemented** | Relational schemas for users, applications, documents, verification results, reviews, and audit logs. |
| **Deterministic Rules Engine** | **Implemented** | Hard criteria: Age $\ge 18$, Income ceiling $\le \$35,000$, mandatory file checks. |
| **AI Extraction & Discrepancy Flagging** | **Implemented** | Gemini JSON extraction with prompt injection boundaries and fallback. |
| **External Government Citizen Registry** | *Simulated* | Mock external database checks using synthetic citizen records. |
| **SMS / Email Notification Dispatch** | *Simulated* | Logged via console and database audit trail. |

---

## 7. Assumptions & Known Limitations

### Assumptions
1. All applicants and documents are 100% synthetic; no real PII is processed.
2. The welfare scheme assumes statutory criteria: Age $\ge 18$, Annual Household Income $\le \$35,000$.
3. The citizen uploads two required synthetic documents: National ID and Income Certificate.

### Known Limitations
1. Document extraction in this prototype uses synthetic text/image payloads; real-world deployment would connect to government document verification gateways.
2. External state registry synchronization is mocked in this release (planned for Phase 3).

---

## 8. Setup & Run Instructions

### Prerequisites
- Node.js (v18+ or v20+) installed
- MongoDB (Atlas connection string or local MongoDB instance)
- Google Gemini API key (optional: system has a built-in deterministic heuristic fallback if no key is provided!)

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Configure PORT, MONGO_URI, JWT_SECRET, and GEMINI_API_KEY in .env
npm run dev
```
Backend runs at: `http://localhost:5000`

### 2. Frontend Setup
```bash
cd ../client
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## 9. Running Automated Tests

Run the test suite (covering unit tests, statutory edge cases, out-of-path rejections, and AI schema validation):
```bash
cd server
npm test
```

---

## 10. Submission Checkpoints & Git Tags

- Stage 1 Complete: `git tag -a stage1-complete -m "Stage 1: Problem framing complete"`
- Stage 2 Complete: `git tag -a stage2-complete -m "Stage 2: Architecture and design complete"`
- Final Submission: `git tag -a hackathon-final -m "Final Hackathon Submission"`
