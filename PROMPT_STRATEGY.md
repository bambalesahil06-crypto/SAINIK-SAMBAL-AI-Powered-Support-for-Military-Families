# SAINIK SAMBAL — Prompt Engineering Strategy & Hack2Skill PromptWars Blueprint

## 1. Alignment with PromptWars Evaluation Criteria

| Pillar | Weight | How SAINIK SAMBAL Delivers 99-Level Craft |
| :--- | :---: | :--- |
| **Innovation & Creativity** | 25% | Combines **Life-Event Guided Journeys**, a **Multimodal Notice/Circular Analyzer**, **Pre-Inference PII Redaction + OPSEC Firewall**, **Interactive Document Checklists**, **Voice Input/Read-Aloud**, and **Printable/Downloadable ZSB Action Plans** into one civic companion. |
| **Problem-Solving & Impact** | 25% | Bridges 12 fragmented Indian Defence Welfare portals (`ksb.gov.in`, `echs.gov.in`, `sparsh.defencepension.gov.in`, `desw.gov.in`, `dgrindia.gov.in`, `awesindia.com`, `awhosena.in`, `csdindia.gov.in`, `telemanas.mohfw.gov.in`) into plain-language guidance in **7 Indian languages**. |
| **AI & Prompting Strategy** | 20% | Uses `gemini-3.8-flash` via `@google/genai` `client.interactions.create` with structured JSON `response_format`, multi-turn `previous_interaction_id`, multimodal image/PDF circular parsing, grounded RAG scoring, and a live **Inspect Prompt Engineering & Safety Trace** panel on every response. |
| **Functionality & Execution** | 20% | Full-stack Next.js 16 TypeScript app with Zod-validated API routes, zero-latency **Verified Local RAG Fallback Mode** when no API key is set, native `<dialog>` accessibility, and automated API + safety tests. |
| **Presentation & UX** | 10% | WCAG-focused `Atkinson Hyperlegible` + `Noto Sans Devanagari`, Light/Dark modes, 1-click sample circular presets, and dedicated **Prompt Architecture** modal for judges. |

---

## 2. Five-Stage AI & Safety Pipeline

```text
User Query (+ Optional Circular Image/PDF)
   │
   ▼
[Stage 1] PII & OPSEC Pre-Flight Firewall (`src/lib/safety.ts`)
   ├─ Masks accidental Aadhaar, PAN, Mobile, Service IDs (`[REDACTED_*]`)
   ├─ Blocks operational/deployment/convoy/classified queries (`blocked_opsec`)
   └─ Escalates acute distress/medical keywords to `112` & Tele-MANAS `14416`
   │
   ▼
[Stage 2] Multilingual Profile-Aware RAG Retriever (`src/lib/rag.ts`)
   ├─ Scores 14 verified schemes by Family Role, Branch, Category, & EN/HI keywords
   └─ Extracts top 4 official scheme records into structured prompt `[SOURCE N]` blocks
   │
   ▼
[Stage 3] Gemini 3.8 Flash Interactions API (`src/lib/gemini.ts`)
   ├─ `system_instruction`: Role framing, Grounding-only rule, Multimodal reader, OPSEC rule
   ├─ `input`: Text prompt + optional `{ type: 'image' | 'document', data, mime_type }`
   └─ `response_format`: Enforced `application/json` schema (validated with Zod)
   │
   ▼
[Stage 4] Post-Inference Verification Gate
   ├─ Verifies every cited URL against official `.gov.in` / `.nic.in` / `.org.in` whitelist
   └─ Attaches transparent `PromptEngineeringTrace` (RAG scores, pillars, PII/OPSEC audit)
   │
   ▼
[Stage 5] Family-Ready Action Output
   └─ Action Plan Table + Document Readiness Checklist + Audio Read-Aloud + `.txt` / Print Export
```

---

## 3. Core System Prompt Design (`src/lib/gemini.ts`)

Our system instruction applies five deliberate prompt-engineering constraints:
1. **Strict Grounding Closure:** Model may only state amounts, documents, helplines, and URLs present inside `[SOURCE 1..N]`. Missing rules trigger an explicit instruction to verify at the local Zila Sainik Board (`ZSB`) or official portal.
2. **Multimodal Circular Triage:** Attached notices/objection slips are mapped to exact official schemes and missing document fixes.
3. **Civilian-Only & Privacy Boundary:** Refuses deployment/unit-location requests and never asks for Aadhaar, PAN, or service numbers.
4. **No Official Authority Impersonation:** Explicitly clarifies informational status—never claims approval power or binding medical/legal/financial advice.
5. **Multilingual Native-Script Output:** Generates responses in English, Hindi (`हिन्दी`), Punjabi (`ਪੰਜਾਬੀ`), Marathi (`मराठी`), Tamil (`தமிழ்`), Telugu (`తెలుగు`), or Bengali (`বাংলা`) using empathetic, jargon-free phrasing.

---

## 4. Two-Minute Live Demo Script for Hack2Skill Judges

1. **0:00 – 0:25 | The Problem & Life Journeys:** Open the home screen, point to the **5 Life-Event Journeys** (`Station Transfer`, `College PMSS`, `Retirement Transition`, `Veer Nari Care`, `Hospital Emergency`) and click **College Admission & Scholarships**.
2. **0:25 – 0:55 | Structured AI Grounding + Prompt Trace:** Show the structured **Step-by-Step Action Plan table**, matched cards (`ksb.gov.in`), interactive checklist modal, and open **"Inspect AI Prompt Engineering, RAG Grounding & Safety Trace"** to reveal live RAG scores and schema validation.
3. **0:55 – 1:25 | Multimodal Notice Analyzer & Action Export:** Click **"Sample PMSS Objection Notice"** (or upload an image/PDF) and click **Download Action Plan (.txt)** or **Listen Aloud**.
4. **1:25 – 1:50 | PII Masking & OPSEC Shield:** Click **"Demo PII Masking"** (shows `[REDACTED_AADHAAR]` / `[REDACTED_SERVICE_ID]` protection) and **"Demo OPSEC Block"** (blocks deployment/convoy queries).
5. **1:50 – 2:00 | Inclusive Multilingual Access:** Switch the top bar to **हिन्दी** or **தமிழ்** / **ਪੰਜਾਬੀ** and open **"Prompt Architecture"** modal to wrap up.
