# CitizenAid AI — Smart Citizen Onboarding & Welfare Verification Portal

> **HCL Placement Hackathon Challenge — Customer Onboarding**  
> **Sector:** Public Sector / Government Citizen Services  
> **Repository:** Public submission repository  

---

## 1. Team Information

| Member Name | Role / Focus Area | GitHub Username |
| :--- | :--- | :--- |
| *[Member 1 Name - Lead]* | Team Lead & Documentation / Pitch | `@[username]` |
| *[Member 2 Name]* | Frontend Engineering (React / Dashboard) | `@[username]` |
| *[Member 3 Name]* | Backend & API Engineering (FastAPI / Endpoints) | `@[username]` |
| *[Member 4 Name]* | AI Engineering & Verification Engine | `@[username]` |
| *[Member 5 Name]* | QA, Automated Testing & Git Coordinator | `@[username]` |

---

## 2. Selected Problem & Executive Summary

- **Selected Primary Problem:**  
  Citizens applying for government welfare schemes and financial subsidies face an estimated 35–45% rejection rate and prolonged multi-week delays due to clerical mismatches, unreadable document scans, or missing information in submitted supporting documents (e.g., National ID vs. Income Certificate). Public verification officers are burdened by manual data entry and repetitive paperwork.
- **Our Solution:**  
  **CitizenAid AI** is an intelligent citizen onboarding platform that provides **real-time pre-submission verification** of citizen details and documents using AI semantic extraction and discrepancy detection. It pairs this with a **deterministic business rules engine** to enforce statutory eligibility (e.g., age, income limits) and gives public review officers an actionable "Officer Review Cockpit" with AI-assisted flags and plain-language explanations.

---

## 3. Candidate Problems & Parking Rationale

As required by the hackathon evaluation criteria, we evaluated 3 candidate problems:

1. **Selected: Document Discrepancy & Verification Trap at Onboarding**  
   *Focus of this prototype.*
2. **Parked: Multi-Dialect Regional Voice Onboarding for Non-Literate Citizens**  
   - *Why Parked:* High latency and complex speech-to-text pipeline risk in a 2-hour prototype window. Core verification must be stabilized first.  
   - *Next Steps (Phase 2):* Integrate streaming WebAudio with multilingual speech recognition.
3. **Parked: Cross-Department Legacy Database Synchronization & Fraud Rings**  
   - *Why Parked:* Requires federated mock infrastructure and complex inter-agency authorization that distracts from the core citizen onboarding experience.  
   - *Next Steps (Phase 3):* Implement an asynchronous event-driven message bus (Kafka/RabbitMQ webhooks) to sync with state registries.

Full details are documented in [docs/01-problem-framing.md](file:///Users/nakul/Downloads/hcl/docs/01-problem-framing.md).

---

## 4. Technology Stack

- **Frontend:** Responsive Web Interface (HTML5 / TailwindCSS / Modern JavaScript / React-ready) with dedicated Citizen Intake and Officer Review views.
- **Backend / API:** Python (FastAPI / Uvicorn) providing RESTful endpoints for application submission, document parsing, eligibility checks, and officer reviews.
- **Data Store:** SQLite (file-based relational persistence) for transactional application storage, audit history, and status updates.
- **AI & Intelligent Logic:** Multi-step pipeline combining:
  - Generative / LLM semantic extraction & discrepancy analysis (with simulated local fallback for offline/deterministic evaluation).
  - Deterministic rules engine (hard statutory boundaries for age, income threshold, mandatory documents).
- **Testing:** Automated test suite (`pytest`) covering happy path, statutory rejection (out-of-path), mismatched document flags, and adversarial prompt injection safety.

---

## 5. Implemented vs. Simulated Components

| Component | Status | Details |
| :--- | :--- | :--- |
| **Citizen Intake Form** | **Implemented** | Interactive form with live validation and document upload. |
| **Officer Review Cockpit** | **Implemented** | Dual-pane review dashboard with approve/reject actions. |
| **API Layer (`/api/v1`)** | **Implemented** | Complete REST endpoints for submission, status, and review. |
| **Data Store (SQLite)** | **Implemented** | Real persistence of applicant records, timestamps, and status. |
| **Deterministic Rules Engine** | **Implemented** | Hard criteria: Age < 18 rejection, Income ceiling checks. |
| **AI Extraction & Discrepancy Flagging** | **Implemented** | Structured JSON schema extraction with confidence scoring. |
| **External Government Citizen Registry** | *Simulated* | Mock external database checks using synthetic citizen records. |
| **SMS / Email Notification Dispatch** | *Simulated* | Logged via console and database audit trail. |

---

## 6. Assumptions & Known Limitations

### Assumptions
1. All applicants and documents are 100% synthetic; no real PII is processed.
2. The welfare scheme assumes statutory criteria: Age ≥ 18, Annual Household Income ≤ $35,000.
3. The citizen uploads two required synthetic documents: National ID and Income Certificate.

### Known Limitations
1. In the 2-hour prototype, document extraction uses structured text/synthetic document payloads or pre-trained models rather than heavy multi-gigabyte OCR models.
2. Identity verification is checked against synthetic rules rather than live government API gateways.

---

## 7. Setup & Run Instructions

### Prerequisites
- Python 3.9+ installed
- Git installed

### 1. Clone & Setup
```bash
git clone https://github.com/<your-user>/<your-repo>.git
cd <your-repo>
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env if using a live LLM API key; otherwise, the system runs seamlessly on the local built-in intelligent engine!
```

### 3. Run the Application
```bash
python main.py
```
Open your browser at: `http://localhost:8000`

---

## 8. Running Automated Tests

Run the comprehensive test suite (including core flow and out-of-path edge cases):
```bash
pytest tests/ -v
```

---

## 9. Submission Checkpoints & Git Tags

- Stage 1 Complete: `git tag -a stage1-complete -m "Stage 1: Problem framing complete"`
- Stage 2 Complete: `git tag -a stage2-complete -m "Stage 2: Architecture and design complete"`
- Final Submission: `git tag -a hackathon-final -m "Final Hackathon Submission"`
