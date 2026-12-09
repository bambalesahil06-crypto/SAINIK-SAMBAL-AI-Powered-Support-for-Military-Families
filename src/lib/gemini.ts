import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  AssistantAttachmentPayload,
  AssistantResponse,
  FamilyRole,
  LanguageCode,
  NeedFocus,
  PensionStatus,
  RankBracket,
  RetrievedSchemeMatch,
  ServiceBranch,
  ToolCallTraceItem,
  WelfareCategory,
} from "@/types/welfare";
import { evaluateEligibilityRules } from "./eligibility";
import {
  buildPromptTrace,
  detectHinglishQuery,
  formatSchemeContextForPrompt,
  retrieveRelevantSchemes,
} from "./rag";
import { OFFICIAL_AUTHORITY_DISCLAIMER, verifyTrustedUrl } from "./safety";

const LEGACY_DEPRECATED_MODEL_RE = /^gemini-(?:1\.5|2\.0|2\.5)\b/i;

export function resolveActiveGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (!configured || LEGACY_DEPRECATED_MODEL_RE.test(configured)) {
    return "gemini-3.8-flash";
  }
  return configured;
}

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: "English (simple, clear everyday phrasing)",
  hi: "Hindi in Devanagari script (सरल, स्पष्ट और सम्मानजनक हिंदी)",
  pa: "Punjabi in Gurmukhi script (ਸਰਲ ਅਤੇ ਸਪਸ਼ਟ ਪੰਜਾਬੀ)",
  mr: "Marathi in Devanagari script (सोपी आणि स्पष्ट मराठी)",
  ta: "Tamil in Tamil script (எளிய, தெளிவான தமிழ்)",
  te: "Telugu in Telugu script (సరళమైన, స్పష్టమైన తెలుగు)",
  bn: "Bengali in Bengali script (সহজ ও স্পষ্ট বাংলা)",
};

const GeminiStructuredSchema = z.object({
  answerSummary: z.string(),
  detailedGuidance: z.string(),
  recommendedSchemeIds: z.array(
    z.object({
      schemeId: z.string(),
      whyRelevant: z.string(),
    })
  ),
  actionChecklist: z
    .array(
      z.object({
        step: z.string(),
        owner: z.string(),
        portalOrDesk: z.string(),
      })
    )
    .optional(),
  documentChecklistSummary: z.array(z.string()),
  followUpSuggestions: z.array(z.string()),
});

export const RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    answerSummary: {
      type: "string",
      description:
        "Clear 2-4 sentence direct answer tailored to the user's military family context, in the requested target language.",
    },
    detailedGuidance: {
      type: "string",
      description:
        "Empathetic, structured guidance explaining eligibility, circular analysis (if attached), steps, and caveats in the target language. Never invent URLs or rupee amounts.",
    },
    recommendedSchemeIds: {
      type: "array",
      description: "Top matching scheme IDs from the provided SOURCES.",
      items: {
        type: "object",
        properties: {
          schemeId: { type: "string" },
          whyRelevant: { type: "string" },
        },
        required: ["schemeId", "whyRelevant"],
      },
    },
    actionChecklist: {
      type: "array",
      description:
        "3-5 ordered, practical action steps with who takes the action and which official portal or desk.",
      items: {
        type: "object",
        properties: {
          step: { type: "string" },
          owner: { type: "string" },
          portalOrDesk: { type: "string" },
        },
        required: ["step", "owner", "portalOrDesk"],
      },
    },
    documentChecklistSummary: {
      type: "array",
      description:
        "Consolidated list of key documents the family should prepare, in the requested language.",
      items: { type: "string" },
    },
    followUpSuggestions: {
      type: "array",
      description:
        "2-3 practical follow-up questions the user might ask next, in the requested language.",
      items: { type: "string" },
    },
  },
  required: [
    "answerSummary",
    "detailedGuidance",
    "recommendedSchemeIds",
    "actionChecklist",
    "documentChecklistSummary",
    "followUpSuggestions",
  ],
};

export const CORE_SYSTEM_PROMPT = `You are SAINIK SAMBAL (सैनिक संबल), a respectful, clear, and practical civilian family-welfare assistant for Indian Armed Forces families (spouses, veterans, Veer Naris/widows, dependent children, and dependent parents).

STRICT PROMPT ENGINEERING & SAFETY RULES:
1. GROUNDING ONLY: Base all scheme facts, rupee amounts, eligibility criteria, documents, helplines, and official URLs strictly on the VERIFIED WELFARE SOURCES and tool results. Never invent schemes, amounts, phone numbers, or websites. If an exact detail is missing, instruct the user to verify on the official .gov.in portal or nearest Zila Sainik Board (ZSB).
2. FUNCTION CALLING FOR RULES & SEARCH: When the user asks about specific rank thresholds (e.g., Havildar vs Officer), academic marks % (e.g., 60% PMSS rule), pensioner status, or a new topic, call \`check_grant_eligibility_rules\` or \`search_welfare_schemes\` before answering.
3. MULTIMODAL CIRCULAR / FORM READING: If an image or PDF document (e.g., an objection slip, hospital memo, pension letter, or scholarship notice) is attached, first identify what official portal or form it relates to, explain any missing requirements or deadlines in plain language, and map it strictly to the verified schemes.
4. CIVILIAN WELFARE & OPSEC BOUNDARY: Focus strictly on civilian family welfare, education, healthcare, pensions, housing, and resettlement. Never request, store, or expose classified information, unit deployment locations, operational schedules, movement orders, or personal identifiers (Aadhaar/PAN/Service IDs).
5. NO OFFICIAL AUTHORITY IMPERSONATION: Provide informational guidance only—never claim to formally approve grants or dispense binding legal, medical, or financial advice.
6. MULTILINGUAL PRECISION & PLAIN LANGUAGE: Write every text field in the JSON response in the requested target language using natural native script while keeping essential acronyms (KSB, PMSS, ECHS, SPARSH, ZSB, DGR, AWES, CSD) clear.`;

const WELFARE_TOOLS = [
  {
    type: "function" as const,
    name: "search_welfare_schemes",
    description:
      "Search the verified Indian Armed Forces welfare scheme corpus by query, family role, and category.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search keywords or welfare question.",
        },
        role: {
          type: "string",
          enum: [
            "all",
            "serving_spouse",
            "veteran",
            "veer_nari",
            "dependent_child",
            "dependent_parent",
          ],
        },
        category: {
          type: "string",
          enum: [
            "all",
            "education",
            "healthcare",
            "financial",
            "widow_nok",
            "housing_csd",
            "resettlement",
          ],
        },
      },
      required: ["query"],
    },
  },
  {
    type: "function" as const,
    name: "check_grant_eligibility_rules",
    description:
      "Evaluate deterministic eligibility thresholds (e.g. 60% PMSS marks threshold, Havildar & below RMEWF rank rule, pensioner vs non-pensioner ECHS rule).",
    parameters: {
      type: "object",
      properties: {
        role: {
          type: "string",
          enum: [
            "serving_spouse",
            "veteran",
            "veer_nari",
            "dependent_child",
            "dependent_parent",
          ],
        },
        rankBracket: {
          type: "string",
          enum: ["havildar_or_below", "jco_or_equivalent", "officer"],
        },
        pensionStatus: {
          type: "string",
          enum: ["pensioner", "non_pensioner", "serving"],
        },
        needFocus: {
          type: "string",
          enum: [
            "professional_degree",
            "school_admission",
            "medical_care",
            "pension_dlc",
            "marriage_penury",
            "housing_canteen",
            "resettlement_job",
          ],
        },
        meqMarksPercent: {
          type: "number",
          description: "Percentage marks in Class 12 / Minimum Entry Qualification (0-100).",
        },
      },
      required: ["role", "rankBracket", "pensionStatus", "needFocus"],
    },
  },
];

interface InteractionStepLike {
  type?: string;
  id?: string;
  name?: string;
  arguments?: Record<string, unknown>;
  content?: Array<{ type?: string; text?: string }>;
}

function extractInteractionText(interaction: unknown): string {
  if (!interaction || typeof interaction !== "object") return "";
  const record = interaction as {
    output_text?: string | null;
    steps?: InteractionStepLike[];
  };
  if (typeof record.output_text === "string" && record.output_text.trim()) {
    return record.output_text;
  }
  if (Array.isArray(record.steps)) {
    const texts: string[] = [];
    for (const step of record.steps) {
      if (step.type === "model_output" && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item.type === "text" && typeof item.text === "string") {
            texts.push(item.text);
          }
        }
      }
    }
    return texts.join("\n");
  }
  return "";
}

function buildMultimodalInput(
  userPrompt: string,
  attachment?: AssistantAttachmentPayload
) {
  if (!attachment) return userPrompt;

  const isImage = attachment.mimeType.startsWith("image/");
  const mediaPart = isImage
    ? {
        type: "image" as const,
        data: attachment.base64Data,
        mime_type: attachment.mimeType,
      }
    : {
        type: "document" as const,
        data: attachment.base64Data,
        mime_type: attachment.mimeType,
      };

  return [
    {
      type: "text" as const,
      text: `${userPrompt}\n\n[ATTACHED DOCUMENT FOR ANALYSIS: ${attachment.fileName} (${attachment.mimeType})]`,
    },
    mediaPart,
  ];
}

function executeWelfareTool(
  name: string,
  args: Record<string, unknown>,
  defaultBranch: ServiceBranch
) {
  if (name === "search_welfare_schemes") {
    const q = typeof args.query === "string" ? args.query : "";
    const r = (typeof args.role === "string" ? args.role : "all") as FamilyRole;
    const c = (typeof args.category === "string"
      ? args.category
      : "all") as WelfareCategory;
    const results = retrieveRelevantSchemes({
      query: q,
      role: r,
      category: c,
      branch: defaultBranch,
      limit: 4,
    });
    return {
      summary: `Found ${results.length} matching schemes`,
      payload: results.map((m) => ({
        id: m.scheme.id,
        title: m.scheme.title,
        authority: m.scheme.authority,
        portalUrl: m.scheme.portalUrl,
        benefitSummary: m.scheme.benefitSummary,
        eligibilityCriteria: m.scheme.eligibilityCriteria,
        requiredDocuments: m.scheme.requiredDocuments,
        stepByStepProcess: m.scheme.stepByStepProcess,
      })),
    };
  }

  if (name === "check_grant_eligibility_rules") {
    const verdicts = evaluateEligibilityRules({
      role: (args.role as Exclude<FamilyRole, "all">) || "dependent_child",
      rankBracket: (args.rankBracket as RankBracket) || "havildar_or_below",
      pensionStatus: (args.pensionStatus as PensionStatus) || "pensioner",
      needFocus: (args.needFocus as NeedFocus) || "professional_degree",
      meqMarksPercent:
        typeof args.meqMarksPercent === "number" ? args.meqMarksPercent : 65,
    });
    return {
      summary: `Evaluated ${verdicts.length} eligibility rules`,
      payload: verdicts,
    };
  }

  return {
    summary: `Unknown tool: ${name}`,
    payload: { error: `Unsupported tool ${name}` },
  };
}

export async function generateGeminiGroundedResponse(params: {
  apiKey: string;
  query: string;
  language: LanguageCode;
  role: FamilyRole;
  branch: ServiceBranch;
  matches: RetrievedSchemeMatch[];
  previousInteractionId?: string;
  safetyNotice?: string;
  piiRedacted?: boolean;
  piiNotice?: string;
  attachment?: AssistantAttachmentPayload;
}): Promise<AssistantResponse> {
  const {
    apiKey,
    query,
    language,
    role,
    branch,
    matches,
    previousInteractionId,
    safetyNotice,
    piiRedacted,
    piiNotice,
    attachment,
  } = params;

  const ai = new GoogleGenAI({ apiKey });
  const activeModel = resolveActiveGeminiModel();
  const effectiveHinglish = language === "en" && detectHinglishQuery(query);
  const targetLanguageLabel = effectiveHinglish
    ? "Simple Hindi / Hinglish (reply in clear Hindi or Hinglish matching the user's conversational phrasing)"
    : LANGUAGE_NAMES[language];
  const groundedSourcesText = formatSchemeContextForPrompt(matches);
  const systemInstruction = `${CORE_SYSTEM_PROMPT}\n\nTARGET OUTPUT LANGUAGE: ${targetLanguageLabel}`;

  const userPrompt = `User Profile Context:
- Family Role: ${role}
- Service Branch Context: ${branch}
- Preferred Response Language: ${targetLanguageLabel}

User Question:
"${query}"

VERIFIED WELFARE SOURCES:
${groundedSourcesText}

Select the most relevant schemes by their exact "ID" in recommendedSchemeIds, build an actionable step-by-step actionChecklist, consolidate a documentChecklistSummary, and suggest 2-3 helpful next questions.`;

  let currentInput: string | Array<Record<string, unknown>> = buildMultimodalInput(
    userPrompt,
    attachment
  ) as string | Array<Record<string, unknown>>;
  let currentPreviousId = previousInteractionId;
  let interaction: { id?: string; steps?: InteractionStepLike[]; output_text?: string | null } = {};
  const toolsCalled: ToolCallTraceItem[] = [];

  for (let round = 0; round < 3; round++) {
    interaction = (await ai.interactions.create({
      model: activeModel,
      system_instruction: systemInstruction,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      input: currentInput as any,
      tools: WELFARE_TOOLS,
      ...(currentPreviousId ? { previous_interaction_id: currentPreviousId } : {}),
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: RESPONSE_JSON_SCHEMA,
      },
      generation_config: {
        max_output_tokens: 2048,
      },
    })) as unknown as {
      id?: string;
      steps?: InteractionStepLike[];
      output_text?: string | null;
    };

    const functionResults: Array<Record<string, unknown>> = [];
    for (const step of interaction.steps ?? []) {
      if (step.type === "function_call" && step.name && step.id) {
        const toolArgs = step.arguments ?? {};
        const outcome = executeWelfareTool(step.name, toolArgs, branch);
        toolsCalled.push({
          name: step.name,
          argumentsSummary: JSON.stringify(toolArgs),
          resultSummary: outcome.summary,
        });
        functionResults.push({
          type: "function_result",
          name: step.name,
          call_id: step.id,
          result: [{ type: "text", text: JSON.stringify(outcome.payload) }],
        });
      }
    }

    if (functionResults.length === 0) break;
    currentInput = functionResults;
    currentPreviousId = interaction.id;
  }

  const rawText = extractInteractionText(interaction);
  const parsedJson = JSON.parse(rawText);
  const validated = GeminiStructuredSchema.parse(parsedJson);

  const matchMap = new Map(matches.map((m) => [m.scheme.id, m.scheme]));
  const cards = validated.recommendedSchemeIds
    .map((rec) => {
      const scheme = matchMap.get(rec.schemeId);
      if (!scheme) return null;
      return {
        schemeId: scheme.id,
        title: scheme.title,
        authority: scheme.authority,
        whyRelevant: rec.whyRelevant,
        keyEligibility: scheme.eligibilityCriteria.slice(0, 3),
        requiredDocuments: scheme.requiredDocuments,
        nextSteps: scheme.stepByStepProcess,
        officialUrl: scheme.portalUrl,
        helpline: scheme.helpline,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const finalCards =
    cards.length > 0
      ? cards
      : matches.slice(0, 2).map((m) => ({
          schemeId: m.scheme.id,
          title: m.scheme.title,
          authority: m.scheme.authority,
          whyRelevant:
            m.matchedReasons[0] || `Matched via ${m.scheme.authority}`,
          keyEligibility: m.scheme.eligibilityCriteria.slice(0, 3),
          requiredDocuments: m.scheme.requiredDocuments,
          nextSteps: m.scheme.stepByStepProcess,
          officialUrl: m.scheme.portalUrl,
          helpline: m.scheme.helpline,
        }));

  const sourcesCited = Array.from(
    new Map(
      finalCards
        .filter((c) => verifyTrustedUrl(c.officialUrl))
        .map((c) => [
          c.officialUrl,
          { label: `${c.title} — ${c.authority}`, url: c.officialUrl },
        ])
    ).values()
  );

  return {
    answerSummary: validated.answerSummary,
    detailedGuidance: validated.detailedGuidance,
    safetyStatus: safetyNotice ? "urgent_wellbeing_support" : "allowed",
    safetyNotice,
    piiRedacted,
    piiNotice,
    eligibleSchemes: finalCards,
    actionChecklist: validated.actionChecklist,
    documentChecklistSummary: validated.documentChecklistSummary,
    sourcesCited,
    followUpSuggestions: validated.followUpSuggestions,
    disclaimer: OFFICIAL_AUTHORITY_DISCLAIMER,
    engineMode: "gemini-live",
    modelUsed: activeModel,
    interactionId: interaction.id,
    language,
    retrievedCount: matches.length,
    attachmentAnalyzed: attachment?.fileName,
    promptTrace: {
      ...buildPromptTrace({
        matches,
        schemaEnforced: true,
        urlsVerified: sourcesCited.length > 0,
        multimodalAttachmentUsed: Boolean(attachment),
        piiScrubbed: Boolean(piiRedacted),
        opsecCheck: "Passed civilian-welfare & OPSEC pre-flight filter",
      }),
      toolsCalled,
    },
  };
}
