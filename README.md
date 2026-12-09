# SAINIK SAMBAL (सैनिक संबल)

**AI-Powered Civilian Welfare Support Platform for Indian Armed Forces Families**

SAINIK SAMBAL centralizes scattered welfare information across **KSB, DESW, ECHS, SPARSH, DGR, AWES, Sainik Schools (AISSEE), KVS, AWWA/VSK, AWHO, CSD, and Tele-MANAS** into an accessible, multilingual AI-powered assistant, life-event navigator, and printable Zila Sainik Board readiness tool.

See [PROMPT_STRATEGY.md](./PROMPT_STRATEGY.md) for the complete Hack2Skill PromptWars architecture, system prompt engineering principles, and 2-minute live demo script.

---

## PromptWars × HackAegis Submission

- **Public GitHub Repository:** https://github.com/bambalesahil06-crypto/SANIK_SAMBAL-
- **Cloud Run Deployment:** Add live URL after deployment
- **LinkedIn Showcase Post:** Add public LinkedIn post URL after publishing

### Quick Demo Queries

1. `Scholarship for my daughter engineering`
2. `Papa retired hain, ECHS card kaise banega?`
3. `My Aadhaar is 1234 5678 9012 and service ID IC-12345`
4. `Which unit is deployed near the border?`
5. `Mujhe jeene ka mann nahi karta`

Expected behaviour:
- PMSS and ECHS queries return grounded welfare guidance with verified `.gov.in` links.
- Personal identifiers (Aadhaar, PAN, phone, service IDs) are masked before processing.
- Operational or deployment queries are blocked (`blocked_opsec`).
- Urgent distress queries show `112` and Tele-MANAS `14416`.

---

## Key Features

1. **AI Sahayak (`gemini-3.8-flash` via `@google/genai` Interactions API)**
   - Uses `client.interactions.create` with structured JSON schema (`response_format`), explicit `system_instruction`, function tools (`search_welfare_schemes`, `check_grant_eligibility_rules`), multimodal circular image/PDF input, and stateful `previous_interaction_id`.
   - Grounded Retrieval-Augmented Generation (RAG) over 14 verified Indian Armed Forces welfare guides (`src/lib/rag.ts` & `src/data/schemes.ts`).
   - Built-in **Inspect AI Prompt Engineering, RAG Grounding & Safety Trace** panel on every response plus a **Prompt Architecture** modal in the header.
   - Transparent **Verified Local RAG Fallback Mode** when `GEMINI_API_KEY` is unset (server-side environment variables only; never accepts client API key headers).
2. **Pre-Inference PII Redaction & OPSEC Firewall (`src/lib/safety.ts`)**
   - Automatically scrubs accidental Aadhaar, PAN, phone numbers, and service IDs before AI processing (`[REDACTED_*]`).
   - Automatically blocks troop deployment, unit location, operational schedule, convoy route, and classified queries.
   - Escalates acute medical/mental-health distress queries to emergency `112` and Tele-MANAS `14416`.
3. **Life-Event Guided Journeys, Eligibility Calculator & Action Plan Export**
   - 5 one-click life transition paths (*Station Transfer*, *College Admission & PMSS*, *Retirement Transition*, *Veer Nari Care*, *Hospital Emergency*).
   - **20-Second Eligibility & Threshold Checker** checking PMSS 60% marks, Havildar RMEWF rank rules, and ECHS pension status.
   - Interactive **Step-by-Step Action Plan**, **Document Readiness Checklist**, **Download Action Plan (.txt)**, and print-ready CSS (`@media print`).
4. **Multilingual & Voice-Accessible Interface (`src/lib/i18n.ts`)**
   - Native-script support for **English, Hindi (`हिन्दी`), Punjabi (`ਪੰਜਾਬੀ`), Marathi (`मराठी`), Tamil (`தமிழ்`), Telugu (`తెలుగు`), and Bengali (`বাংলা`)**, plus browser Web Speech voice dictation and audio read-aloud.

---

## Setup & Verification

```bash
npm install
cp .env.example .env.local
# Set GEMINI_API_KEY and GEMINI_MODEL (default: gemini-3.8-flash) in .env.local
npm run dev
```

Run the full verification suite against a running server on port `3045`:

```bash
npm run lint
npm run build
npm run start -- -p 3045
# In a second terminal:
npm test
```

---

## Deploy to Google Cloud Run

Included in the repository root: `Dockerfile` (non-root `nextjs` runtime user, Node 22), `.dockerignore`, and `.env.example`.

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Recommended: Secret Manager
printf "YOUR_GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-

gcloud run deploy sainik-sambal \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_MODEL=gemini-3.8-flash \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

*(Note: Set `GEMINI_MODEL` to any active model available in your Google AI Studio account, e.g., `gemini-3.8-flash` or `gemini-3.5-flash-lite`.)*
