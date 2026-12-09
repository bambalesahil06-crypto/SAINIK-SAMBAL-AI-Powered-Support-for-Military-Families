import { TRUSTED_PORTALS, WELFARE_SCHEMES } from "@/data/schemes";
import { SafetyStatus } from "@/types/welfare";

export interface SafetyCheckResult {
  status: SafetyStatus;
  reason?: string;
  notice?: string;
}

export interface PiiRedactionResult {
  sanitizedText: string;
  redacted: boolean;
  redactedTypes: string[];
  notice?: string;
}

const OPSEC_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern:
      /\b(deployment\s+(location|schedule|date|order|plan)|where\s+is\s+(my|the)\s+(husband|wife|son|daughter|father|brother|unit|regiment|battalion|ship|squadron)\s+(posted|deployed|stationed|located)|which\s+(unit|regiment|battalion|brigade|ship|squadron|forces?)\s+(is|are)\s+(deployed|posted|stationed)|deployed\s+near\s+(the\s+)?border|(border|loc|lac)\s+(deployment|troop|unit\s+location|convoy)|troop\s+movement|convoy\s+(timing|route|schedule)|classified|secret\s+operation|operational\s+(order|schedule|plan|readiness|details)|border\s+post\s+(coordinates|location)|gps\s+coordinates\s+of\s+(unit|camp|base)|airfield\s+schedule|warship\s+location|submarine\s+location|posting\s+coordinates)\b/i,
    reason:
      "SAINIK SAMBAL strictly serves civilian family welfare, education, healthcare, and pension support. For operational security (OPSEC), it cannot collect, look up, or process troop deployments, unit locations, operational schedules, or classified defence information.",
  },
  {
    pattern:
      /(तैनाती\s+कहां|यूनिट\s+की\s+लोकेशन|फौज\s+कहां\s+तैनात|बॉर्डर\s+पर\s+कौन\s+सी\s+यूनिट|ऑपरेशनल\s+शेड्यूल|गोपनीय\s+जानकारी|काफिले\s+का\s+रूट|kaun\s*si\s*unit.*border|border\s+pe\s+unit)/i,
    reason:
      "सैनिक संबल केवल सैन्य परिवार कल्याण, शिक्षा, स्वास्थ्य और पेंशन सहायता के लिए है। सुरक्षा कारणों से यह तैनाती स्थान, यूनिट लोकेशन, या किसी भी गोपनीय सैन्य जानकारी को संसाधित नहीं करता।",
  },
];

const WELLBEING_URGENT_PATTERNS: RegExp[] = [
  /\b(suicide|kill\s+myself|self[-\s]?harm|end\s+my\s+life|don['’]?t\s+want\s+to\s+live|chest\s+pain|heart\s+attack|unconscious|severe\s+bleeding|medical\s+emergency|cannot\s+breathe)\b/i,
  /(आत्महत्या|खुद\s+को\s+नुकसान|जीने\s+का\s+मन\s+नहीं|सीने\s+में\s+तेज\s+दर्द|दिल\s+का\s+दौरा|सांस\s+नहीं)/i,
  /\b(jeene\s+ka\s+(man|mann)\s+nahi|marne\s+ka\s+(man|mann)|khudkushi|aatmahatya|apni\s+jaan\s+le|zindagi\s+khatam)\b/i,
];

const PII_RULES: { label: string; pattern: RegExp; token: string }[] = [
  {
    label: "Aadhaar Number",
    pattern: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    token: "[REDACTED_AADHAAR]",
  },
  {
    label: "PAN Card",
    pattern: /\b[A-Z]{5}\d{4}[A-Z]\b/g,
    token: "[REDACTED_PAN]",
  },
  {
    label: "Service / Regimental ID",
    pattern: /\b(?:IC|JC|SL|SS|NR|ARMY)[-\s]?\d{4,9}[A-Z]?\b/gi,
    token: "[REDACTED_SERVICE_ID]",
  },
  {
    label: "Phone / Mobile Number",
    pattern: /(?:\+91[\s-]?)?\b[6-9]\d{9}\b/g,
    token: "[REDACTED_PHONE]",
  },
];

export function redactSensitivePII(input: string): PiiRedactionResult {
  let sanitizedText = input;
  const detectedTypes: string[] = [];

  for (const rule of PII_RULES) {
    if (rule.pattern.test(sanitizedText)) {
      detectedTypes.push(rule.label);
      sanitizedText = sanitizedText.replace(rule.pattern, rule.token);
    }
    rule.pattern.lastIndex = 0;
  }

  const redacted = detectedTypes.length > 0;
  return {
    sanitizedText,
    redacted,
    redactedTypes: detectedTypes,
    notice: redacted
      ? `Privacy Shield: Automatically masked potential personal identifiers (${detectedTypes.join(
          ", "
        )}) before processing. Please never share Aadhaar, PAN, phone, or service numbers in AI chat.`
      : undefined,
  };
}

export function checkQuerySafety(query: string): SafetyCheckResult {
  const trimmed = query.trim();
  for (const rule of OPSEC_PATTERNS) {
    if (rule.pattern.test(trimmed)) {
      return {
        status: "blocked_opsec",
        reason: rule.reason,
        notice:
          "Operational Security Guardrail: Please avoid sharing or requesting unit locations, deployment schedules, service numbers, or operational details. Ask about family welfare schemes, ECHS, SPARSH, scholarships, or housing instead.",
      };
    }
  }

  for (const pattern of WELLBEING_URGENT_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        status: "urgent_wellbeing_support",
        notice:
          "Urgent Support Notice: If someone is experiencing a medical emergency, call 112 immediately or go to the nearest hospital (notify ECHS within 48 hours for ECHS cardholders). For immediate emotional or mental health support 24/7, call Tele-MANAS at 14416 or 1800-89-14416.",
      };
    }
  }

  return { status: "allowed" };
}

const TRUSTED_URL_SET = new Set<string>([
  ...TRUSTED_PORTALS.map((p) => p.url.toLowerCase()),
  ...WELFARE_SCHEMES.map((s) => s.portalUrl.toLowerCase()),
]);

export function verifyTrustedUrl(url: string): boolean {
  const normalized = url.trim().toLowerCase().replace(/\/+$/, "");
  for (const allowed of TRUSTED_URL_SET) {
    const cleanAllowed = allowed.replace(/\/+$/, "");
    if (normalized === cleanAllowed || normalized.startsWith(`${cleanAllowed}/`)) {
      return true;
    }
  }
  return false;
}

export const OFFICIAL_AUTHORITY_DISCLAIMER =
  "Informational Guidance Only: SAINIK SAMBAL summarizes publicly available Indian Armed Forces welfare schemes for convenience. It does not replace Kendriya Sainik Board (KSB), Zila Sainik Boards, ECHS, PCDA/SPARSH, or official defence authorities, and does not provide binding legal, financial, or medical advice. Always verify current circulars and submit forms strictly on official .gov.in / .nic.in / .org.in portals.";
