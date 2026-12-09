# SAINIK SAMBAL (सैनिक संबल)

**AI-Powered Civilian Welfare Support Platform for Indian Armed Forces Families**

SAINIK SAMBAL centralizes scattered welfare information across **KSB, DESW, ECHS, SPARSH, DGR, AWES, Sainik Schools (AISSEE), KVS, AWWA/VSK, AWHO, CSD, and Tele-MANAS** into an accessible, multilingual AI-powered assistant, life-event navigator, and printable Zila Sainik Board readiness tool.

See [PROMPT_STRATEGY.md](./PROMPT_STRATEGY.md) for the complete Hack2Skill PromptWars architecture, system prompt engineering principles, and 2-minute live demo script.

---

## Key Features

1. **AI Sahayak (`gemini-3.8-flash` via `@google/genai` Interactions API)**
   - Uses `client.interactions.create` with structured JSON schema (`response_format`), explicit `system_instruction`, multimodal notice/circular image & PDF input, and stateful `previous_interaction_id` across turns.
   - Grounded Retrieval-Augmented Generation (RAG) over 14 verified Indian Armed Forces welfare guides (`src/lib/rag.ts` & `src/data/schemes.ts`).
   - Built-in **Inspect AI Prompt Engineering, RAG Grounding & Safety Trace** panel on every response plus a **Prompt Architecture** modal in the header.
   - Transparent **Verified Local RAG Fallback Mode** when `GEMINI_API_KEY` is unset (clearly labeled in the UI).
2. **Pre-Inference PII Redaction & OPSEC Firewall (`src/lib/safety.ts`)**
   - Automatically scrubs accidental Aadhaar, PAN, phone numbers, and service IDs before AI processing (`[REDACTED_*]`).
   - Automatically blocks troop deployment, unit location, operational schedule, convoy route, and classified queries.
   - Escalates acute medical/mental-health distress queries to emergency `112` and Tele-MANAS `14416`.
3. **Life-Event Guided Journeys & Action Plan Export**
   - 5 one-click life transition paths (*Station Transfer*, *College Admission & PMSS*, *Retirement Transition*, *Veer Nari Care*, *Hospital Emergency*).
   - Interactive **Step-by-Step Action Plan** table, **Document Readiness Checklist**, **Download Action Plan (.txt)**, and print-ready CSS (`@media print`).
4. **Multilingual & Voice-Accessible Interface (`src/lib/i18n.ts`)**
   - Native-script support for **English, Hindi (`हिन्दी`), Punjabi (`ਪੰਜਾਬੀ`), Marathi (`मराठी`), Tamil (`தமிழ்`), Telugu (`తెలుగు`), and Bengali (`বাংলা`)**, plus browser Web Speech voice dictation and audio read-aloud.

---

## Setup & Verification

```bash
npm install
cp .env.example .env.local
# Optionally set GEMINI_API_KEY in .env.local (or enter a session key in the UI "AI Mode & Key" dialog)
npm run dev
```

Run automated verification suite against a built server:

```bash
npm run build
npm run start -- -p 3045
node tests/verify-api.mjs
```

---

## Deploy to Google Cloud Run

Included in the repository root: `Dockerfile`, `.dockerignore`, and `.env.example`.

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Option A: Direct environment variable
gcloud run deploy sainik-sambal \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_MODEL=gemini-3.8-flash \
  --set-env-vars GEMINI_API_KEY=YOUR_GEMINI_API_KEY

# Option B: Secret Manager (Recommended)
printf "YOUR_GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-
gcloud run deploy sainik-sambal \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_MODEL=gemini-3.8-flash \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```
