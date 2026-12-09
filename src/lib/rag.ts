import { WELFARE_SCHEMES } from "@/data/schemes";
import {
  ActionStepItem,
  AssistantResponse,
  FamilyRole,
  LanguageCode,
  PromptEngineeringTrace,
  RecommendedSchemeCard,
  RetrievedSchemeMatch,
  ServiceBranch,
  WelfareCategory,
  WelfareScheme,
} from "@/types/welfare";
import { OFFICIAL_AUTHORITY_DISCLAIMER, verifyTrustedUrl } from "./safety";

export interface RetrievalParams {
  query: string;
  role?: FamilyRole;
  category?: WelfareCategory;
  branch?: ServiceBranch;
  limit?: number;
}

const STOP_WORDS = new Set([
  "the",
  "is",
  "are",
  "for",
  "and",
  "with",
  "how",
  "what",
  "which",
  "can",
  "get",
  "apply",
  "about",
  "my",
  "i",
  "am",
  "a",
  "an",
  "in",
  "to",
  "of",
  "on",
  "me",
  "please",
  "help",
  "need",
  "want",
  "tell",
  "does",
  "do",
  "की",
  "के",
  "लिए",
  "क्या",
  "कैसे",
  "है",
  "हैं",
  "में",
  "मुझे",
  "बताएं",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

export function retrieveRelevantSchemes({
  query,
  role = "all",
  category = "all",
  branch = "tri_service",
  limit = 4,
}: RetrievalParams): RetrievedSchemeMatch[] {
  const queryTokens = tokenize(query);
  const lowerQuery = query.toLowerCase();

  const scored = WELFARE_SCHEMES.map((scheme) => {
    let score = 0;
    const reasons: string[] = [];

    if (role !== "all") {
      if (scheme.roles.includes(role)) {
        score += 4;
        reasons.push(`Matches family profile (${role.replace("_", " ")})`);
      } else {
        score -= 2;
      }
    }

    if (category !== "all") {
      if (scheme.category === category) {
        score += 6;
        reasons.push(`Matches category (${category.replace("_", " ")})`);
      } else {
        score -= 3;
      }
    }

    if (
      branch !== "tri_service" &&
      (scheme.branches.includes(branch) || scheme.branches.includes("tri_service"))
    ) {
      score += 1.5;
    }

    for (const kw of scheme.keywords) {
      const lowerKw = kw.toLowerCase();
      if (lowerQuery.includes(lowerKw)) {
        score += 7;
        reasons.push(`Keyword match: "${kw}"`);
      }
    }

    const titleLower = `${scheme.title} ${scheme.titleHi}`.toLowerCase();
    const bodyLower = [
      scheme.shortSummary,
      scheme.benefitSummary,
      scheme.authority,
      ...scheme.eligibilityCriteria,
      ...scheme.requiredDocuments,
    ]
      .join(" ")
      .toLowerCase();

    for (const token of queryTokens) {
      if (titleLower.includes(token)) {
        score += 4.5;
        if (!reasons.some((r) => r.includes(token))) {
          reasons.push(`Title match: "${token}"`);
        }
      } else if (bodyLower.includes(token)) {
        score += 2;
      }
    }

    return {
      scheme,
      score,
      matchedReasons: Array.from(new Set(reasons)).slice(0, 3),
    };
  });

  const sorted = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (sorted.length > 0) {
    return sorted.slice(0, limit);
  }

  const fallbackPool = WELFARE_SCHEMES.filter((scheme) =>
    role === "all" ? true : scheme.roles.includes(role)
  ).slice(0, limit);

  return fallbackPool.map((scheme) => ({
    scheme,
    score: 1,
    matchedReasons: ["Core recommended welfare scheme for your profile"],
  }));
}

export function formatSchemeContextForPrompt(matches: RetrievedSchemeMatch[]): string {
  return matches
    .map(({ scheme }, index) => {
      return [
        `[SOURCE ${index + 1}] ID: ${scheme.id}`,
        `Title: ${scheme.title} (${scheme.titleHi})`,
        `Category: ${scheme.category} | Authority: ${scheme.authority}`,
        `Official Portal: ${scheme.portalUrl} | Helpline: ${scheme.helpline}`,
        `Summary: ${scheme.shortSummary}`,
        `Benefit: ${scheme.benefitSummary}`,
        `Eligibility:\n- ${scheme.eligibilityCriteria.join("\n- ")}`,
        `Required Documents:\n- ${scheme.requiredDocuments.join("\n- ")}`,
        `Application Process:\n${scheme.stepByStepProcess
          .map((s, i) => `${i + 1}. ${s}`)
          .join("\n")}`,
        `Notes: ${scheme.importantNotes}`,
      ].join("\n");
    })
    .join("\n\n---\n\n");
}

function toCard(scheme: WelfareScheme, reason: string): RecommendedSchemeCard {
  return {
    schemeId: scheme.id,
    title: scheme.title,
    authority: scheme.authority,
    whyRelevant: reason,
    keyEligibility: scheme.eligibilityCriteria.slice(0, 3),
    requiredDocuments: scheme.requiredDocuments,
    nextSteps: scheme.stepByStepProcess,
    officialUrl: scheme.portalUrl,
    helpline: scheme.helpline,
  };
}

export function buildPromptTrace(params: {
  matches: RetrievedSchemeMatch[];
  schemaEnforced: boolean;
  urlsVerified: boolean;
  multimodalAttachmentUsed: boolean;
  piiScrubbed: boolean;
  opsecCheck: string;
}): PromptEngineeringTrace {
  return {
    retrievalScores: params.matches.map((m) => ({
      schemeId: m.scheme.id,
      title: m.scheme.title,
      score: Math.round(m.score * 10) / 10,
      matchedReasons: m.matchedReasons,
    })),
    promptPillars: [
      "Role-Aware & Empathetic Family Framing",
      "Strict Grounding Only (Zero Hallucinated URLs/Amounts)",
      "OPSEC & Civilian-Only Boundary Enforcement",
      "Pre-Inference PII Redaction Shield (Aadhaar/PAN/Service ID)",
      "Structured JSON Schema + Native-Language Synthesis",
    ],
    schemaEnforced: params.schemaEnforced,
    urlVerificationPassed: params.urlsVerified,
    multimodalAttachmentUsed: params.multimodalAttachmentUsed,
    piiScrubbed: params.piiScrubbed,
    opsecCheck: params.opsecCheck,
  };
}

const LANGUAGE_BANNERS: Record<
  LanguageCode,
  {
    intro: string;
    note: string;
    followUps: string[];
  }
> = {
  en: {
    intro:
      "Based on verified Indian Armed Forces welfare portals, here are the most relevant schemes and step-by-step requirements for your query:",
    note: "",
    followUps: [
      "What documents should I verify at the Zila Sainik Board first?",
      "How do I check eligibility for PMSS or RMEWF grants?",
      "Explain the 48-hour emergency hospital rule under ECHS.",
    ],
  },
  hi: {
    intro:
      "आधिकारिक रक्षा कल्याण पोर्टल (KSB, ECHS, SPARSH, DESW) के आधार पर आपके प्रश्न से जुड़ी प्रमुख योजनाएं, पात्रता और आवश्यक दस्तावेज़ नीचे दिए गए हैं:",
    note:
      "यह मार्गदर्शन सत्यापित सरकारी स्रोतों से प्राप्त है (ऑफलाइन ग्राउंडेड मोड)। लाइव जेमिनी (Gemini) संवाद के लिए API कुंजी जोड़ें।",
    followUps: [
      "जिला सैनिक बोर्ड (ZSB) में सत्यापन के लिए कौन से दस्तावेज़ ले जाएं?",
      "PMSS छात्रवृत्ति और RMEWF अनुदान में क्या अंतर है?",
      "SPARSH पर फैमिली पेंशन या जीवन प्रमाण कैसे अपडेट करें?",
    ],
  },
  pa: {
    intro:
      "ਅਧਿਕਾਰਤ ਭਾਰਤੀ ਸੈਨਾ ਭਲਾਈ ਪੋਰਟਲਾਂ (KSB, ECHS, SPARSH, DESW) ਦੇ ਆਧਾਰ 'ਤੇ ਤੁਹਾਡੇ ਸਵਾਲ ਲਈ ਸਭ ਤੋਂ ਢੁਕਵੀਆਂ ਯੋਜਨਾਵਾਂ ਅਤੇ ਦਸਤਾਵੇਜ਼ ਹੇਠਾਂ ਦਿੱਤੇ ਗਏ ਹਨ:",
    note:
      "ਇਹ ਜਾਣਕਾਰੀ ਪ੍ਰਮਾਣਿਤ ਸਰਕਾਰੀ ਸਰੋਤਾਂ 'ਤੇ ਅਧਾਰਤ ਹੈ (ਆਫਲਾਈਨ RAG ਮੋਡ)।",
    followUps: [
      "ਜ਼ਿਲ੍ਹਾ ਸੈਨਿਕ ਬੋਰਡ (ZSB) ਵਿੱਚ ਕਿਹੜੇ ਦਸਤਾਵੇਜ਼ ਚਾਹੀਦੇ ਹਨ?",
      "ECHS ਸਮਾਰਟ ਕਾਰਡ ਅਤੇ ਰੈਫਰਲ ਪ੍ਰਕਿਰਿਆ ਕੀ ਹੈ?",
      "SPARSH ਪੈਨਸ਼ਨ ਅਤੇ ਜੀਵਨ ਪ੍ਰਮਾਣ ਕਿਵੇਂ ਅੱਪਡੇਟ ਕਰੀਏ?",
    ],
  },
  mr: {
    intro:
      "अधिकृत भारतीय सशस्त्र दल कल्याण पोर्टल (KSB, ECHS, SPARSH, DESW) नुसार आपल्या प्रश्नाशी संबंधित योजना, पात्रता आणि कागदपत्रे खालीलप्रमाणे आहेत:",
    note:
      "ही माहिती सत्यापित सरकारी पोर्टल्सवरून संकलित केली आहे (ऑफलाइन ग्राउंडेड मोड).",
    followUps: [
      "जिल्हा सैनिक बोर्डाकडे कोणती कागदपत्रे सादर करावीत?",
      "ECHS स्मार्ट कार्ड व आपत्कालीन नियम समजावून सांगा.",
      "SPARSH वर फॅमिली पेन्शन किंवा जीवन प्रमाण कसे अद्ययावत करावे?",
    ],
  },
  ta: {
    intro:
      "அதிகாரப்பூர்வ இந்திய பாதுகாப்பு நல இணையதளங்களின் (KSB, ECHS, SPARSH, DESW) அடிப்படையில் உங்களுக்கான நலத்திட்டங்கள் மற்றும் ஆவண விவரங்கள்:",
    note:
      "இந்த தகவல் சரிபார்க்கப்பட்ட அரசு ஆதாரங்களில் இருந்து எடுக்கப்பட்டது (ஆஃப்லைன் RAG முறை).",
    followUps: [
      "ஜில்லா சைனிக் வாரியத்தில் (ZSB) என்ன ஆவணங்கள் தேவை?",
      "ECHS மருத்துவ அட்டை மற்றும் அவசர சிகிச்சை விதிகள் என்ன?",
      "SPARSH ஓய்வூதியம் மற்றும் டிஜிட்டல் ஆயுள் சான்றிதழ் எப்படி சமர்ப்பிப்பது?",
    ],
  },
  te: {
    intro:
      "అధికారిక భారత రక్షణ సంక్షేమ పోర్టల్స్ (KSB, ECHS, SPARSH, DESW) ఆధారంగా మీ ప్రశ్నకు సంబంధించిన పథకాలు మరియు అవసరమైన పత్రాలు:",
    note:
      "ఈ సమాచారం ధృవీకరించబడిన అధికారిక ప్రభుత్వ వనరుల నుండి తీసుకోబడింది (ఆఫ్‌లైన్ RAG మోడ్).",
    followUps: [
      "జిల్లా సైనిక్ బోర్డులో ఏ పత్రాలు సమర్పించాలి?",
      "SPARSH ఫ్యామిలీ పెన్షన్ మరియు DLC ప్రక్రియ వివరించండి.",
      "ECHS 48 గంటల అత్యవసర ఆసుపత్రి నియమం ఏమిటి?",
    ],
  },
  bn: {
    intro:
      "সরকারি প্রতিরক্ষা কল্যাণ পোর্টাল (KSB, ECHS, SPARSH, DESW) অনুযায়ী আপনার প্রশ্নের সাথে সম্পর্কিত প্রকল্প, যোগ্যতা ও নথিপত্রের তালিকা নিচে দেওয়া হলো:",
    note:
      "এই তথ্য যাচাইকৃত সরকারি পোর্টাল থেকে সংগৃহীত (অফলাইন গ্রাউন্ডেড মোড)।",
    followUps: [
      "জেলা সৈনিক বোর্ডে (ZSB) যাচাইয়ের জন্য কোন নথিপত্র লাগবে?",
      "ECHS স্মার্ট কার্ড ও জরুরি চিকিৎসা নিয়মাবলী কী?",
      "SPARSH-এ ফ্যামিলি পেনশন বা জীবন প্রমাণ কীভাবে আপডেট করবেন?",
    ],
  },
};

const HINGLISH_QUERY_PATTERN =
  /\b(kaise|banega|milega|kahan|mujhe|papa|mummy|pati|patni|beti|beta|chahiye|batao|bataiye|madad|hain|karta|nahi|karna|karein|kaun)\b/i;

export function detectHinglishQuery(text: string): boolean {
  return HINGLISH_QUERY_PATTERN.test(text);
}

export function buildGroundedFallbackResponse(params: {
  query: string;
  matches: RetrievedSchemeMatch[];
  language: LanguageCode;
  safetyNotice?: string;
  piiRedacted?: boolean;
  piiNotice?: string;
  attachmentName?: string;
}): AssistantResponse {
  const {
    query,
    matches,
    language,
    safetyNotice,
    piiRedacted,
    piiNotice,
    attachmentName,
  } = params;
  const effectiveLang: LanguageCode =
    language === "en" && detectHinglishQuery(query) ? "hi" : language;
  const langPack = LANGUAGE_BANNERS[effectiveLang] || LANGUAGE_BANNERS.en;
  const top = matches[0]?.scheme;

  const cards = matches.map((m) =>
    toCard(
      m.scheme,
      m.matchedReasons[0] || `Relevant official scheme under ${m.scheme.authority}`
    )
  );

  const uniqueDocs = Array.from(
    new Set(matches.flatMap((m) => m.scheme.requiredDocuments.slice(0, 4)))
  ).slice(0, 8);

  const uniqueSources = Array.from(
    new Map(
      matches
        .filter((m) => verifyTrustedUrl(m.scheme.portalUrl))
        .map((m) => [
          m.scheme.portalUrl,
          {
            label: `${m.scheme.portalName} (${m.scheme.authority})`,
            url: m.scheme.portalUrl,
          },
        ])
    ).values()
  );

  const actionChecklist: ActionStepItem[] = matches.slice(0, 3).map((m) => ({
    step: m.scheme.stepByStepProcess[0],
    owner: "Applicant / Family Member",
    portalOrDesk: `${m.scheme.portalName} (${m.scheme.portalUrl.replace("https://", "")})`,
  }));

  const attachmentLine = attachmentName
    ? `Attached document (${attachmentName}) matched against verified scheme workflows below. (Add a Gemini API key in AI Settings to run deep visual/PDF OCR on uploaded notices.)\n\n`
    : "";

  const summary = top
    ? `${langPack.intro} ${
        effectiveLang === "hi" ? top.titleHi : top.title
      } (${top.authority}) — ${top.benefitSummary}`
    : langPack.intro;

  const detailedGuidance = `${attachmentLine}${
    langPack.note ? `${langPack.note}\n\n` : ""
  }${matches
    .map(
      (m, idx) =>
        `${idx + 1}. ${effectiveLang === "hi" ? m.scheme.titleHi : m.scheme.title}\n• Benefit: ${
          m.scheme.benefitSummary
        }\n• Portal: ${m.scheme.portalUrl} (Helpline: ${
          m.scheme.helpline
        })\n• Key Step: ${m.scheme.stepByStepProcess[0]}`
    )
    .join("\n\n")}`;

  return {
    answerSummary: summary,
    detailedGuidance,
    safetyStatus: safetyNotice ? "urgent_wellbeing_support" : "allowed",
    safetyNotice,
    piiRedacted,
    piiNotice,
    eligibleSchemes: cards,
    actionChecklist,
    documentChecklistSummary: uniqueDocs,
    sourcesCited: uniqueSources,
    followUpSuggestions: langPack.followUps,
    disclaimer: OFFICIAL_AUTHORITY_DISCLAIMER,
    engineMode: "local-rag-fallback",
    language: effectiveLang,
    retrievedCount: matches.length,
    attachmentAnalyzed: attachmentName,
    promptTrace: buildPromptTrace({
      matches,
      schemaEnforced: true,
      urlsVerified: uniqueSources.length > 0,
      multimodalAttachmentUsed: Boolean(attachmentName),
      piiScrubbed: Boolean(piiRedacted),
      opsecCheck: "Passed civilian-welfare & OPSEC pre-flight filter",
    }),
  };
}
